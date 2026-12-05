---
argomento: test
titolo: Test
intro: Provare le rotte senza aprire porte: si chiama il Router come un servizio con tower::ServiceExt::oneshot.
---

## Provare il Router senza aprire porte {#test-oneshot}
sintassi: app.oneshot(Request::get("/percorso").body(Body::empty()).unwrap()).await
cosa: `Router` è un servizio Tower: `oneshot` gli consegna una richiesta e restituisce la risposta, senza rete. I test sono veloci e non occupano porte.
cerca: oneshot serviceext tower test router richiesta senza server http integrazione request builder
livello: base
prova: esegui
vedi: axum.test-post-json, axum.test-tokio-test, aspnet.test-testserver

`oneshot` consuma il router: per più richieste di fila usa `app.clone().oneshot(…)` (il clone è economico).

```rust
use axum::{Router, body::Body, http::Request, routing::get};
use tower::ServiceExt;

#[tokio::main]
async fn main() {
    let app = Router::new().route("/salute", get(|| async { "ok" }));
    let richiesta = Request::get("/salute").body(Body::empty()).unwrap();
    let risposta = app.oneshot(richiesta).await.unwrap();
    println!("{}", risposta.status());
}
```

```uscita
200 OK
```

## Provare una rotta POST con JSON {#test-post-json}
sintassi: Request::post(percorso).header("content-type", "application/json").body(Body::from(testo))
cosa: Per un corpo JSON imposta `Content-Type` e passa il testo a `Body::from`. Senza l’intestazione l’estrattore `Json` risponde 415.
cerca: post json richiesta corpo body from content-type test serde_json json! created 201
livello: base
prova: esegui
vedi: axum.test-oneshot, axum.estr-json

```rust
use axum::{Json, Router, body::Body, http::{Request, StatusCode}, routing::post};
use serde_json::{Value, json};
use tower::ServiceExt;
#[tokio::main]
async fn main() {
    let app = Router::new().route("/contatti", post(|Json(c): Json<Value>| async move { (StatusCode::CREATED, Json(c)) }));
    let corpo = json!({ "nome": "Giulia Amato" }).to_string();
    let richiesta = Request::post("/contatti").header("content-type", "application/json").body(Body::from(corpo)).unwrap();
    println!("{}", app.oneshot(richiesta).await.unwrap().status());
}
```

```uscita
201 Created
```

## Leggere il corpo di una risposta {#test-corpo}
sintassi: to_bytes(risposta.into_body(), usize::MAX).await
cosa: Il corpo è uno stream: `axum::body::to_bytes` lo raccoglie tutto in `Bytes`, con un limite di dimensione. Poi lo confronti con `assert_eq!`.
cerca: to_bytes into_body corpo risposta bytes assert_eq leggere body limite usize max test
livello: base
prova: esegui
vedi: axum.test-oneshot, axum.test-json-risposta

`usize::MAX` toglie il limite: va bene nei test, non nel codice che legge richieste esterne.

```rust
use axum::{Router, body::{Body, to_bytes}, http::Request, routing::get};
use tower::ServiceExt;
#[tokio::main]
async fn main() {
    let app = Router::new().route("/", get(|| async { "Rubrica attiva" }));
    let risposta = app.oneshot(Request::get("/").body(Body::empty()).unwrap()).await.unwrap();
    let corpo = to_bytes(risposta.into_body(), usize::MAX).await.unwrap();
    assert_eq!(&corpo[..], b"Rubrica attiva");
    println!("corpo di {} byte", corpo.len());
}
```

```uscita
corpo di 14 byte
```

## Verificare il JSON di una risposta {#test-json-risposta}
sintassi: serde_json::from_slice::<Value>(&corpo)
cosa: Converti i byte in `serde_json::Value` e controlla i campi con l’indice: `valore["nome"]`. Più robusto di confrontare il testo, perché l’ordine dei campi non conta.
cerca: json value from_slice campo assert risposta api verificare oggetto serde_json indice
livello: medio
prova: esegui
vedi: axum.test-corpo

```rust
use axum::{Json, Router, body::{Body, to_bytes}, http::Request, routing::get};
use serde_json::{Value, json};
use tower::ServiceExt;
#[tokio::main]
async fn main() {
    let app = Router::new().route("/contatti/1", get(|| async { Json(json!({ "id": 1, "nome": "Anna Bianchi" })) }));
    let risposta = app.oneshot(Request::get("/contatti/1").body(Body::empty()).unwrap()).await.unwrap();
    let valore: Value = serde_json::from_slice(&to_bytes(risposta.into_body(), usize::MAX).await.unwrap()).unwrap();
    assert_eq!(valore["nome"], "Anna Bianchi");
    println!("id {}", valore["id"]);
}
```

```uscita
id 1
```

## Provare più richieste sullo stesso stato {#test-stato-condiviso}
sintassi: app.clone().oneshot(richiesta)
cosa: Il clone del router condivide lo stato: le richieste in sequenza vedono le modifiche delle precedenti, come in un server vero.
cerca: stato condiviso clone più richieste sequenza arc mutex test integrazione crud memoria
livello: medio
prova: esegui
vedi: axum.test-oneshot, axum.stato-mutex

Per test indipendenti crea un router nuovo, con uno stato nuovo, in ogni test.

```rust
use axum::{Router, body::Body, extract::State, http::Request, routing::post};
use std::sync::{Arc, Mutex};
use tower::ServiceExt;
type Nomi = Arc<Mutex<Vec<String>>>;
#[tokio::main]
async fn main() {
    let aggiungi = |State(n): State<Nomi>| async move { n.lock().unwrap().push("Anna".into()) };
    let conta = |State(n): State<Nomi>| async move { println!("{} nomi", n.lock().unwrap().len()) };
    let app = Router::new().route("/", post(aggiungi).get(conta)).with_state(Nomi::default());
    for metodo in ["POST", "POST", "GET"] {
        let richiesta = Request::builder().method(metodo).uri("/").body(Body::empty()).unwrap();
        app.clone().oneshot(richiesta).await.unwrap();
    }
}
```

```uscita
2 nomi
```

## Scrivere un test con #[tokio::test] {#test-tokio-test}
sintassi: #[tokio::test] async fn nome() { … }
cosa: `#[tokio::test]` crea un runtime per il test asincrono. Metti la funzione che costruisce il `Router` fuori dal `main`, così il test e il programma la condividono.
cerca: tokio::test cargo test assert_eq modulo cfg(test) test asincrono router app funzione integrazione
concetto: test.asincrono
livello: base
prova: compila
vedi: axum.test-oneshot, axum.test-tabella

Si esegue con `cargo test`. Il modulo `#[cfg(test)]` esiste solo durante i test: `cargo run` non lo compila.

```rust
use axum::{Router, routing::get};
fn app() -> Router {
    Router::new().route("/salute", get(|| async { "ok" }))
}
fn main() { let _ = app(); }
#[cfg(test)]
mod prove {
    use axum::{body::Body, http::Request};
    use tower::ServiceExt;
    #[tokio::test]
    async fn salute_risponde_200() {
        let risposta = super::app().oneshot(Request::get("/salute").body(Body::empty()).unwrap()).await.unwrap();
        assert_eq!(risposta.status(), 200);
    }
}
```

## Provare molti casi con una tabella {#test-tabella}
sintassi: for (metodo, percorso, atteso) in casi { assert_eq!(…) }
cosa: Un array di tuple `(metodo, percorso, stato atteso)` e un ciclo provano molti casi con lo stesso codice. Il messaggio dell’`assert_eq!` dice quale caso fallisce.
cerca: tabella casi parametrici ciclo assert_eq 404 405 stato atteso array tuple
concetto: test.parametrici
livello: medio
prova: esegui
vedi: axum.test-oneshot, axum.rotta-405

```rust
use axum::{Router, body::Body, http::{Request, StatusCode}, routing::get};
use tower::ServiceExt;
#[tokio::main]
async fn main() {
    let app = Router::new().route("/contatti", get(|| async { "elenco" }));
    let casi = [("GET", "/contatti", 200), ("POST", "/contatti", 405), ("GET", "/manca", 404)];
    for (metodo, percorso, atteso) in casi {
        let richiesta = Request::builder().method(metodo).uri(percorso).body(Body::empty()).unwrap();
        let stato = app.clone().oneshot(richiesta).await.unwrap().status();
        assert_eq!(stato, StatusCode::from_u16(atteso).unwrap(), "{metodo} {percorso}");
    }
    println!("tutti i casi sono corretti");
}
```

```uscita
tutti i casi sono corretti
```
