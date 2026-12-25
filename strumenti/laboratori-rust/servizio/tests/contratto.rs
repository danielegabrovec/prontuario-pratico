// Il router è reale. Questo test non avvia un server e usa solo SQLite in memoria.
use axum::{
    Router,
    body::{Body, to_bytes},
    http::Request,
};
use serde_json::{Value, json};
use servizio::{archivio, router};
use tower::ServiceExt;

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

#[tokio::test]
async fn percorso_completo() {
    let pool = archivio::apri("sqlite::memory:").await.unwrap();
    let app = router(pool);
    let mut p = json!({"id":7,"nome":"  Penna  ","pezzi":3,"centesimi":120});
    let (stato, nuovo) = richiesta(&app, "POST", "/prodotti", p.clone()).await;
    assert_eq!(stato, 201);
    assert_eq!(nuovo["nome"], "Penna");
    assert_eq!(richiesta(&app, "GET", "/prodotti/7", Value::Null).await.1, nuovo);
    assert_eq!(richiesta(&app, "POST", "/prodotti", p.clone()).await.0, 409);
    p["pezzi"] = json!(2);
    assert_eq!(richiesta(&app, "PUT", "/prodotti/7", p.clone()).await.0, 200);
    assert_eq!(richiesta(&app, "PUT", "/prodotti/6", p.clone()).await.0, 400);
    assert_eq!(richiesta(&app, "GET", "/riepilogo", Value::Null).await.1["valore"], "2,40 EUR");
    assert_eq!(richiesta(&app, "DELETE", "/prodotti/7", Value::Null).await.0, 204);
    assert_eq!(richiesta(&app, "GET", "/prodotti/7", Value::Null).await.0, 404);
}

#[tokio::test]
async fn importazione_atomica() {
    let pool = archivio::apri("sqlite::memory:").await.unwrap();
    let app = router(pool.clone());
    let mut dati = nucleo::campione();
    dati[1].nome = dati[0].nome.clone();
    assert_eq!(richiesta(&app, "POST", "/importa", json!(dati)).await.0, 409);
    assert!(archivio::elenco(&pool).await.unwrap().is_empty());
    assert_eq!(richiesta(&app, "POST", "/importa", json!(nucleo::campione())).await.0, 201);
    let (_, r) = richiesta(&app, "GET", "/prodotti?q=ENN&minimo=2", Value::Null).await;
    assert_eq!(r.as_array().unwrap().len(), 1);
    assert_eq!(r[0]["nome"], "Penna");
}

#[tokio::test]
async fn prelievi_in_concorrenza() {
    let pool = archivio::apri("sqlite::memory:").await.unwrap();
    archivio::lotto(&pool, &nucleo::campione()).await.unwrap();
    let app = router(pool.clone());
    let preleva = || richiesta(&app, "POST", "/prodotti/1/prelievo", json!({"pezzi":3}));
    let (a, b) = tokio::join!(preleva(), preleva());
    let mut stati = [a.0, b.0];
    stati.sort();
    assert_eq!(stati, [200, 409]);
    assert_eq!(archivio::cerca(&pool, 1).await.unwrap().unwrap().pezzi, 1);
}

#[tokio::test]
async fn errori_di_input() {
    let app = router(archivio::apri("sqlite::memory:").await.unwrap());
    for riga in [
        json!({"id":1,"nome":" ","pezzi":1,"centesimi":10}),
        json!({"id":1,"nome":"X","pezzi":-1,"centesimi":10}),
        json!({"id":1,"nome":"X","pezzi":1,"centesimi":-10}),
        json!({"id":1,"nome":"X","pezzi":1,"centesimi":10,"extra":1}),
    ] {
        assert_eq!(richiesta(&app, "POST", "/prodotti", riga).await.0, 422);
    }
    assert_eq!(richiesta(&app, "POST", "/prodotti/7/prelievo", json!({"pezzi":0})).await.0, 422);
    assert_eq!(richiesta(&app, "GET", "/prodotti/non-numerico", Value::Null).await.0, 400);
    assert_eq!(richiesta(&app, "POST", "/importa", json!([])).await.0, 400);
    assert_eq!(richiesta(&app, "POST", "/prodotti", json!({"nome":"x".repeat(70000)})).await.0, 413);
}
