//! Servizio locale per il magazzino. La vista non conosce il database.
pub mod archivio;
use axum::{
    Json, Router,
    extract::{DefaultBodyLimit, Path, Query, Request, State},
    http::{StatusCode, header},
    middleware::{self, Next},
    response::{IntoResponse, Response},
    routing::{get, post},
};
use nucleo::Prodotto;
use serde::Deserialize;
use serde_json::{Value, json};
use sqlx::AnyPool;
use std::time::Duration;

struct Errore(StatusCode, &'static str);

impl IntoResponse for Errore {
    fn into_response(self) -> Response {
        (self.0, Json(json!({"errore":self.1}))).into_response()
    }
}
impl From<sqlx::Error> for Errore {
    fn from(e: sqlx::Error) -> Self {
        if e.as_database_error().is_some_and(|db| db.is_unique_violation()) {
            Self(StatusCode::CONFLICT, "Codice o nome già presente")
        } else {
            Self(StatusCode::INTERNAL_SERVER_ERROR, "Archivio non disponibile")
        }
    }
}
fn valida(p: Prodotto) -> Result<Prodotto, Errore> {
    p.valida().map_err(|m| Errore(StatusCode::UNPROCESSABLE_ENTITY, m))
}
fn assente() -> Errore {
    Errore(StatusCode::NOT_FOUND, "Prodotto assente")
}

#[derive(Deserialize, Default)]
struct Filtro {
    #[serde(default)]
    q: String,
    minimo: Option<i64>,
}

async fn lista(
    State(pool): State<AnyPool>,
    Query(f): Query<Filtro>,
) -> Result<Json<Vec<Prodotto>>, Errore> {
    let query = f.q.trim().to_lowercase();
    let mut righe = archivio::elenco(&pool).await?;
    righe.retain(|p| p.nome.to_lowercase().contains(&query) && f.minimo.is_none_or(|n| p.pezzi >= n));
    Ok(Json(righe))
}

async fn dettaglio(State(pool): State<AnyPool>, Path(id): Path<i64>) -> Result<Json<Prodotto>, Errore> {
    archivio::cerca(&pool, id).await?.map(Json).ok_or_else(assente)
}

async fn crea(State(pool): State<AnyPool>, Json(p): Json<Prodotto>) -> Result<impl IntoResponse, Errore> {
    let p = valida(p)?;
    archivio::inserisci(&pool, &p).await?;
    Ok((StatusCode::CREATED, Json(p)))
}

async fn modifica(
    State(pool): State<AnyPool>,
    Path(id): Path<i64>,
    Json(p): Json<Prodotto>,
) -> Result<Json<Prodotto>, Errore> {
    if p.id != id {
        return Err(Errore(StatusCode::BAD_REQUEST, "Codici diversi"));
    }
    let p = valida(p)?;
    if !archivio::sostituisci(&pool, &p).await? {
        return Err(assente());
    }
    Ok(Json(p))
}

async fn rimuovi(State(pool): State<AnyPool>, Path(id): Path<i64>) -> Result<StatusCode, Errore> {
    if archivio::elimina(&pool, id).await? { Ok(StatusCode::NO_CONTENT) } else { Err(assente()) }
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct Prelievo {
    pezzi: i64,
}

async fn prelievo(
    State(pool): State<AnyPool>,
    Path(id): Path<i64>,
    Json(d): Json<Prelievo>,
) -> Result<Json<Prodotto>, Errore> {
    if d.pezzi <= 0 {
        return Err(Errore(StatusCode::UNPROCESSABLE_ENTITY, "Quantità non valida"));
    }
    if let Some(p) = archivio::preleva(&pool, id, d.pezzi).await? {
        return Ok(Json(p));
    }
    if archivio::cerca(&pool, id).await?.is_none() {
        return Err(assente());
    }
    Err(Errore(StatusCode::CONFLICT, "Scorta insufficiente"))
}

async fn importa(
    State(pool): State<AnyPool>,
    Json(items): Json<Vec<Prodotto>>,
) -> Result<impl IntoResponse, Errore> {
    if items.is_empty() || items.len() > 100 {
        return Err(Errore(StatusCode::BAD_REQUEST, "Inserisci da 1 a 100 prodotti"));
    }
    let validi = items.into_iter().map(valida).collect::<Result<Vec<_>, _>>()?;
    archivio::lotto(&pool, &validi).await?;
    Ok((StatusCode::CREATED, Json(json!({"inseriti":validi.len()}))))
}

async fn riepilogo(State(pool): State<AnyPool>) -> Result<Json<Value>, Errore> {
    let righe = archivio::elenco(&pool).await?;
    let pezzi: i128 = righe.iter().map(|p| i128::from(p.pezzi)).sum();
    let totale: i128 = righe.iter().map(Prodotto::importo).sum();
    Ok(Json(json!({"articoli":righe.len(),"pezzi":pezzi,"valore":nucleo::euro(totale)})))
}

async fn limiti(req: Request, next: Next) -> Response {
    let mut risposta = match tokio::time::timeout(Duration::from_secs(8), next.run(req)).await {
        Ok(r) => r,
        Err(_) => Errore(StatusCode::GATEWAY_TIMEOUT, "Tempo scaduto").into_response(),
    };
    risposta.headers_mut().insert(header::CACHE_CONTROL, header::HeaderValue::from_static("no-store"));
    risposta
}

pub fn router(pool: AnyPool) -> Router {
    Router::new()
        .route("/stato", get(|| async { Json(json!({"pronto":true})) }))
        .route("/prodotti", get(lista).post(crea))
        .route("/prodotti/{id}", get(dettaglio).put(modifica).delete(rimuovi))
        .route("/prodotti/{id}/prelievo", post(prelievo))
        .route("/importa", post(importa))
        .route("/riepilogo", get(riepilogo))
        .layer(DefaultBodyLimit::max(64 * 1024))
        .layer(middleware::from_fn(limiti))
        .with_state(pool)
}
