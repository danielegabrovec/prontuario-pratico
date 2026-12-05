---
argomento: rotte
titolo: Rotte e Router
intro: Collegare percorsi e metodi HTTP alle funzioni, con parametri, prefissi e rotte di riserva.
---

## Definire le rotte per i metodi HTTP {#rotta-metodi}
sintassi: Router::new().route("/percorso", get(gestore))
cosa: `route` collega un percorso a una funzione; `get`, `post`, `put`, `delete` scelgono il metodo HTTP a cui risponde.
cerca: route get post put delete patch metodi http crud router gestore handler
concetto: rete.rotta
livello: base
vedi: axum.rotta-stesso-percorso, axum.rotta-parametro, node.express-rotta, aspnet.rotte-metodi

Chiamare `route` due volte con lo stesso percorso e metodi diversi è permesso; con lo stesso metodo il programma va in panico all’avvio.

```rust
use axum::{Router, routing::{delete, get, post, put}};

#[tokio::main]
async fn main() {
    let app: Router = Router::new()
        .route("/contatti", get(|| async { "elenco" }))
        .route("/contatti", post(|| async { "creato" }))
        .route("/contatti/{id}", put(|| async { "modificato" }))
        .route("/contatti/{id}", delete(|| async { "eliminato" }));
    let listener = tokio::net::TcpListener::bind("127.0.0.1:3000").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}
```

## Più metodi sullo stesso percorso {#rotta-stesso-percorso}
sintassi: get(elenca).post(crea).delete(elimina)
cosa: `get(...)` restituisce un `MethodRouter` a cui concatenare altri metodi. Un metodo non previsto riceve da solo la risposta 405.
cerca: method router concatenare 405 method not allowed catena metodi stesso percorso
livello: base
prova: esegui
vedi: axum.rotta-metodi, axum.rotta-405

```rust
use axum::{Router, body::Body, http::Request, routing::get};
use tower::ServiceExt;

#[tokio::main]
async fn main() {
    let app = Router::new().route("/contatti", get(|| async { "elenco" }).post(|| async { "creato" }));
    for metodo in ["POST", "DELETE"] {
        let richiesta = Request::builder().method(metodo).uri("/contatti").body(Body::empty()).unwrap();
        println!("{metodo} {}", app.clone().oneshot(richiesta).await.unwrap().status());
    }
}
```

```uscita
POST 200 OK
DELETE 405 Method Not Allowed
```

## Leggere un parametro dal percorso {#rotta-parametro}
sintassi: .route("/contatti/{id}", get(mostra)) · Path(id): Path<u32>
cosa: `{id}` nel percorso diventa un valore che l’estrattore `Path` converte nel tipo che scrivi. Se la conversione fallisce, risponde 400.
cerca: path parametro percorso id segmento graffe due-punti 0.8 not start colon
concetto: rete.rotta-parametro
livello: base
prova: esegui
vedi: axum.rotta-parametri-tupla, axum.estr-path, node.express-parametri, aspnet.rotte-parametro

In axum 0.8 si scrive `/{id}`; la vecchia forma `/:id` di axum 0.7 non è più valida.

```rust
use axum::{Router, body::Body, extract::Path, http::Request, routing::get};
use tower::ServiceExt;

async fn mostra(Path(id): Path<u32>) -> String {
    format!("contatto {id}")
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/contatti/{id}", get(mostra));
    for percorso in ["/contatti/7", "/contatti/abc"] {
        let richiesta = Request::get(percorso).body(Body::empty()).unwrap();
        println!("{}", app.clone().oneshot(richiesta).await.unwrap().status());
    }
}
```

```uscita
200 OK
400 Bad Request
```

## Leggere più parametri insieme {#rotta-parametri-tupla}
sintassi: Path((citta, id)): Path<(String, u32)>
cosa: Con più segmenti variabili `Path` si legge come tupla, nell’ordine in cui compaiono nel percorso.
cerca: path tupla più parametri segmenti multipli destrutturare ordine citta id
livello: base
prova: esegui
vedi: axum.rotta-parametro, axum.estr-path

L’ordine della tupla è quello del percorso, non quello dei nomi: scambiare i tipi dà un errore 400 a runtime.

```rust
use axum::{Router, body::Body, extract::Path, http::Request, routing::get};
use tower::ServiceExt;

async fn mostra(Path((citta, id)): Path<(String, u32)>) {
    println!("città {citta}, contatto {id}");
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/citta/{citta}/contatti/{id}", get(mostra));
    let richiesta = Request::get("/citta/Roma/contatti/3").body(Body::empty()).unwrap();
    app.oneshot(richiesta).await.unwrap();
}
```

```uscita
città Roma, contatto 3
```

## Catturare il resto del percorso {#rotta-wildcard}
sintassi: .route("/file/{*percorso}", get(gestore))
cosa: `{*nome}` cattura tutto quello che segue, anche con più barre, senza la barra iniziale. Serve per file e percorsi annidati.
cerca: wildcard jolly asterisco catch-all splat resto percorso barre sottopercorso
livello: medio
prova: esegui
vedi: axum.rotta-parametro

Il jolly deve stare in fondo al percorso e non corrisponde al segmento vuoto: `/file/` da solo non lo attiva.

```rust
use axum::{Router, body::Body, extract::Path, http::Request, routing::get};
use tower::ServiceExt;

async fn file(Path(percorso): Path<String>) {
    println!("richiesto: {percorso}");
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/file/{*percorso}", get(file));
    let richiesta = Request::get("/file/foto/anna.png").body(Body::empty()).unwrap();
    app.oneshot(richiesta).await.unwrap();
}
```

```uscita
richiesto: foto/anna.png
```

## Raggruppare le rotte sotto un prefisso {#rotte-nest}
sintassi: Router::new().nest("/prefisso", router)
cosa: `nest` monta un router sotto un prefisso comune: dentro il router i percorsi sono relativi, come per `express.Router`.
cerca: nest prefisso sottorouter api v1 organizzare modulo montare raggruppare
livello: base
prova: esegui
vedi: axum.rotte-merge, axum.ricetta-versioni, aspnet.rotte-gruppi

Il prefisso non fa parte del percorso che vedono i middleware annidati: `Request::uri()` lì è già accorciato (usa `OriginalUri` per l’indirizzo intero).

```rust
use axum::{Router, body::Body, http::Request, routing::get};
use tower::ServiceExt;

#[tokio::main]
async fn main() {
    let contatti = Router::new()
        .route("/", get(|| async { "elenco" }))
        .route("/{id}", get(|| async { "uno" }));
    let app = Router::new().nest("/contatti", contatti);
    for percorso in ["/contatti", "/contatti/7", "/7"] {
        let richiesta = Request::get(percorso).body(Body::empty()).unwrap();
        println!("{percorso} {}", app.clone().oneshot(richiesta).await.unwrap().status());
    }
}
```

```uscita
/contatti 200 OK
/contatti/7 200 OK
/7 404 Not Found
```

## Unire due router {#rotte-merge}
sintassi: router_a.merge(router_b)
cosa: `merge` combina le rotte di due router allo stesso livello, senza prefisso. Utile per tenere ogni tema in un modulo.
cerca: merge unire combinare router moduli file separati stesso livello fusione
livello: base
prova: esegui
vedi: axum.rotte-nest

Se i due router definiscono la stessa rotta con lo stesso metodo, `merge` va in panico.

```rust
use axum::{Router, body::Body, http::Request, routing::get};
use tower::ServiceExt;

#[tokio::main]
async fn main() {
    let contatti = Router::new().route("/contatti", get(|| async { "contatti" }));
    let gruppi = Router::new().route("/gruppi", get(|| async { "gruppi" }));
    let app = contatti.merge(gruppi);
    for percorso in ["/contatti", "/gruppi"] {
        let richiesta = Request::get(percorso).body(Body::empty()).unwrap();
        println!("{}", app.clone().oneshot(richiesta).await.unwrap().status());
    }
}
```

```uscita
200 OK
200 OK
```

## Rispondere alle rotte sconosciute {#rotta-fallback}
sintassi: Router::new().fallback(gestore)
cosa: `fallback` registra la funzione chiamata quando nessuna rotta corrisponde. Di solito restituisce 404 con un messaggio tuo.
cerca: fallback 404 not found rotta sconosciuta default pagina non trovata
livello: base
prova: esegui
vedi: axum.err-fallback-404, aspnet.rotte-fallback

Senza `fallback` Axum risponde 404 con corpo vuoto.

```rust
use axum::{Router, body::Body, http::{Request, StatusCode}, routing::get};
use tower::ServiceExt;

async fn non_trovato() -> (StatusCode, &'static str) {
    (StatusCode::NOT_FOUND, "Pagina non trovata")
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/", get(|| async { "home" })).fallback(non_trovato);
    let richiesta = Request::get("/manca").body(Body::empty()).unwrap();
    println!("{}", app.oneshot(richiesta).await.unwrap().status());
}
```

```uscita
404 Not Found
```

## Personalizzare la risposta 405 {#rotta-405}
sintassi: Router::new().method_not_allowed_fallback(gestore)
cosa: Quando il percorso esiste ma il metodo no, Axum risponde 405. `method_not_allowed_fallback` sostituisce quella risposta con la tua.
cerca: 405 method not allowed metodo non consentito errore personalizzato allow
livello: base
prova: esegui
vedi: axum.rotta-stesso-percorso

```rust
use axum::{Router, body::Body, http::{Request, StatusCode}, routing::get};
use tower::ServiceExt;

async fn non_consentito() -> (StatusCode, &'static str) {
    (StatusCode::METHOD_NOT_ALLOWED, "Metodo non consentito")
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/", get(|| async { "home" })).method_not_allowed_fallback(non_consentito);
    let richiesta = Request::post("/").body(Body::empty()).unwrap();
    println!("{}", app.oneshot(richiesta).await.unwrap().status());
}
```

```uscita
405 Method Not Allowed
```

## Rispondere a metodi scelti con un solo gestore {#rotta-qualsiasi-metodo}
sintassi: any(gestore) · on(MethodFilter::GET.or(MethodFilter::HEAD), gestore)
cosa: `any` accetta ogni metodo; `on` con un `MethodFilter` accetta solo quelli elencati. Dentro il gestore leggi il metodo con l’estrattore `Method`.
cerca: any on methodfilter qualsiasi metodo head options get or filtro
livello: avanzato
prova: esegui
vedi: axum.rotta-metodi

```rust
use axum::{Router, body::Body, http::{Method, Request}, routing::{MethodFilter, any, on}};
use tower::ServiceExt;

#[tokio::main]
async fn main() {
    let ping = |metodo: Method| async move { format!("ping {metodo}") };
    let solo_lettura = on(MethodFilter::GET.or(MethodFilter::HEAD), || async { "lettura" });
    let app = Router::new().route("/ping", any(ping)).route("/dati", solo_lettura);
    for (metodo, percorso) in [("PATCH", "/ping"), ("POST", "/dati")] {
        let richiesta = Request::builder().method(metodo).uri(percorso).body(Body::empty()).unwrap();
        println!("{}", app.clone().oneshot(richiesta).await.unwrap().status());
    }
}
```

```uscita
200 OK
405 Method Not Allowed
```
