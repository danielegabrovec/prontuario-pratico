---
argomento: mag-api
titolo: Magazzino · API REST
intro: Laboratorio Rust del magazzino. Scarica il progetto Cargo per trovare il codice nel suo contesto e ripetere le verifiche.
---

## Costruire il router del magazzino {#mag-rotte}
sintassi: Router::new().route(...).with_state(pool)
cosa: Collega i metodi HTTP ai gestori, limita la dimensione del corpo e fornisci il pool a tutte le rotte.
cerca: axum rust magazzino api REST router percorsi CRUD
livello: medio
prova: compila

Apri /stato per controllare la disponibilità e /prodotti per leggere i dati. Il catalogo è locale e non richiede un servizio cloud.

```rust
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
```

## Leggere i parametri facoltativi {#mag-query}
sintassi: Query<Filtro>
cosa: Lascia vuoto il testo di ricerca se manca e usa Option per la soglia minima.
cerca: axum rust magazzino query filtro ricerca parametri
livello: medio
prova: compila

Con /prodotti?q=enn&minimo=2 ottieni Penna dai dati di esempio. Senza minimo non viene applicata la soglia.

```rust
#[derive(Deserialize, Default)]
struct Filtro {
    #[serde(default)]
    q: String,
    minimo: Option<i64>,
}
```

## Filtrare la risposta GET {#mag-lista}
sintassi: GET /prodotti?q=enn
cosa: Leggi le righe e mantieni soltanto i nomi che contengono il testo e le quantità che superano o eguagliano il minimo.
cerca: axum rust magazzino get filtro json stato elenco
livello: medio
prova: compila

Il laboratorio lavora su pochi dati. Per archivi grandi sposta filtro e paginazione in SQL.

```rust
async fn lista(
    State(pool): State<AnyPool>,
    Query(f): Query<Filtro>,
) -> Result<Json<Vec<Prodotto>>, Errore> {
    let query = f.q.trim().to_lowercase();
    let mut righe = archivio::elenco(&pool).await?;
    righe.retain(|p| p.nome.to_lowercase().contains(&query) && f.minimo.is_none_or(|n| p.pezzi >= n));
    Ok(Json(righe))
}
```

## Restituire una riga oppure 404 {#mag-cerca}
sintassi: GET /prodotti/{id}
cosa: Estrai la chiave numerica dal percorso e converti l’eventuale assenza della riga in una risposta HTTP.
cerca: axum rust magazzino get path id trovare 404
livello: medio
prova: compila

Confronta /prodotti/1 con /prodotti/999 sui dati di esempio. Un ID non numerico viene rifiutato prima del gestore.

```rust
async fn dettaglio(State(pool): State<AnyPool>, Path(id): Path<i64>) -> Result<Json<Prodotto>, Errore> {
    archivio::cerca(&pool, id).await?.map(Json).ok_or_else(assente)
}
```

## Creare un prodotto con POST {#mag-crea}
sintassi: POST /prodotti
cosa: Ricevi il corpo JSON, valida il modello e restituisci 201 insieme alla riga inserita.
cerca: axum rust magazzino post json inserire prodotto 201
livello: medio
prova: compila

Invia un codice positivo e un nome nuovo. Ripeti la richiesta per verificare il conflitto 409.

```rust
async fn crea(State(pool): State<AnyPool>, Json(p): Json<Prodotto>) -> Result<impl IntoResponse, Errore> {
    let p = valida(p)?;
    archivio::inserisci(&pool, &p).await?;
    Ok((StatusCode::CREATED, Json(p)))
}
```

## Sostituire il prodotto con PUT {#mag-modifica}
sintassi: PUT /prodotti/{id}
cosa: Confronta la chiave nell’URL con quella del corpo e aggiorna solo una riga esistente.
cerca: axum rust magazzino put update modificare risorsa id
livello: medio
prova: compila

Un codice incoerente produce 400. La sostituzione di un elemento assente produce 404.

```rust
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
```

## Eliminare una riga con DELETE {#mag-elimina}
sintassi: DELETE /prodotti/{id}
cosa: Restituisci 204 senza corpo quando la cancellazione ha effetto.
cerca: axum rust magazzino delete eliminare record 204
livello: medio
prova: compila

Prova il comando solo su dati dimostrativi. Alla seconda richiesta sullo stesso codice il server restituisce 404.

```rust
async fn rimuovi(State(pool): State<AnyPool>, Path(id): Path<i64>) -> Result<StatusCode, Errore> {
    if archivio::elimina(&pool, id).await? { Ok(StatusCode::NO_CONTENT) } else { Err(assente()) }
}
```

## Importare una lista JSON in blocco {#mag-lotto}
sintassi: POST /importa
cosa: Rifiuta un elenco vuoto o troppo lungo, convalida tutte le righe e richiama la transazione.
cerca: axum rust magazzino post batch json importazione atomica
livello: medio
prova: compila

Il corpo è un array di prodotti. Inserisci un duplicato in seconda posizione per verificare che la prima modifica non resti salvata.

```rust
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
```

## Calcolare il riepilogo sul server {#mag-riepilogo}
sintassi: GET /riepilogo
cosa: Somma le quantità e calcola il valore in centesimi prima di formattarlo in euro.
cerca: axum rust magazzino get somma valori riepilogo json
livello: medio
prova: compila

Il campione restituisce tre articoli, sei unità e 12,40 EUR. La stringa serve alla visualizzazione.

```rust
async fn riepilogo(State(pool): State<AnyPool>) -> Result<Json<Value>, Errore> {
    let righe = archivio::elenco(&pool).await?;
    let pezzi: i128 = righe.iter().map(|p| i128::from(p.pezzi)).sum();
    let totale: i128 = righe.iter().map(Prodotto::importo).sum();
    Ok(Json(json!({"articoli":righe.len(),"pezzi":pezzi,"valore":nucleo::euro(totale)})))
}
```

## Tradurre un vincolo univoco in HTTP 409 {#mag-conflitto}
sintassi: impl From<sqlx::Error> for Errore
cosa: Distingui la violazione di un vincolo di unicità dagli altri errori del database.
cerca: axum rust magazzino errore vincolo duplicato 409 sqlx
livello: medio
prova: compila

La risposta non include query o dettagli del driver. Un nome già presente e un codice duplicato seguono lo stesso ramo.

```rust
impl From<sqlx::Error> for Errore {
    fn from(e: sqlx::Error) -> Self {
        if e.as_database_error().is_some_and(|db| db.is_unique_violation()) {
            Self(StatusCode::CONFLICT, "Codice o nome già presente")
        } else {
            Self(StatusCode::INTERNAL_SERVER_ERROR, "Archivio non disponibile")
        }
    }
}
```

## Limitare la durata di una richiesta {#mag-middleware}
sintassi: middleware::from_fn(limiti)
cosa: Imponi un limite di tempo e aggiungi l’intestazione no-store anche alle risposte di errore.
cerca: axum rust magazzino middleware tempo timeout cache header
livello: medio
prova: compila

La scadenza del tempo non dimostra che una scrittura sia stata annullata. Evita di ripetere automaticamente le modifiche.

```rust
async fn limiti(req: Request, next: Next) -> Response {
    let mut risposta = match tokio::time::timeout(Duration::from_secs(8), next.run(req)).await {
        Ok(r) => r,
        Err(_) => Errore(StatusCode::GATEWAY_TIMEOUT, "Tempo scaduto").into_response(),
    };
    risposta.headers_mut().insert(header::CACHE_CONTROL, header::HeaderValue::from_static("no-store"));
    risposta
}
```

## Inviare una richiesta al router in memoria {#mag-test}
sintassi: ServiceExt::oneshot
cosa: Costruisci la richiesta con metodo, percorso e corpo. Leggi il codice HTTP e il JSON senza aprire una porta.
cerca: axum rust magazzino test tower oneshot router body json
livello: medio
prova: compila

L’helper usa il router effettivo e controlla la politica di cache. La prova in rete è separata.

```rust
async fn richiesta(app: &Router, metodo: &str, path: &str, dati: Value) -> (u16, Value) {
    let req = Request::builder()
        .method(metodo)
        .uri(path)
        .header("content-type", "application/json")
        .body(Body::from(dati.to_string()))
        .unwrap();
    let risposta = app.clone().oneshot(req).await.unwrap();
    let stato = risposta.status().as_u16();
    assert_eq!(risposta.headers()["cache-control"], "no-store");
    let bytes = to_bytes(risposta.into_body(), 1024 * 1024).await.unwrap();
    (stato, serde_json::from_slice(&bytes).unwrap_or(Value::Null))
}
```
