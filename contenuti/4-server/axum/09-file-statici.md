---
argomento: file-statici
titolo: File statici
intro: Servire pagine, fogli di stile e immagini da una cartella con tower-http, oppure incorporare una pagina nel programma.
---

## Servire una cartella di file {#stat-servedir}
sintassi: Router::new().fallback_service(ServeDir::new("cartella"))
cosa: `ServeDir` di `tower-http` risponde con i file di una cartella, imposta il tipo di contenuto dall’estensione e gestisce 404, `Range` e `If-Modified-Since`.
cerca: servedir tower-http fs cartella pubblica public html css immagini fallback_service statici
concetto: rete.file-statici
livello: base
prova: esegui
vedi: axum.stat-nest-service, node.express-statici, aspnet.mw-file-statici

`ServeDir` non permette di uscire dalla cartella con `..`. Il percorso relativo dipende da dove lanci il programma.

```rust
use axum::{Router, body::Body, http::{Request, header::CONTENT_TYPE}};
use tower::ServiceExt;
use tower_http::services::ServeDir;
#[tokio::main]
async fn main() {
    std::fs::create_dir_all("pubblico").unwrap();
    std::fs::write("pubblico/stile.css", "body { margin: 0 }").unwrap();
    let app: Router = Router::new().fallback_service(ServeDir::new("pubblico"));
    let risposta = app.oneshot(Request::get("/stile.css").body(Body::empty()).unwrap()).await.unwrap();
    println!("{} {:?}", risposta.status(), risposta.headers()[CONTENT_TYPE]);
}
```

```uscita
200 OK "text/css"
```

## Montare una cartella sotto un prefisso {#stat-nest-service}
sintassi: Router::new().nest_service("/prefisso", ServeDir::new("cartella"))
cosa: `nest_service` monta un servizio sotto un prefisso: `/statici/stile.css` cerca `stile.css` nella cartella. Le altre rotte restano libere.
cerca: nest_service prefisso statici assets servizio montare cartella percorso route_service
livello: base
prova: esegui
vedi: axum.stat-servedir, axum.rotte-nest

Un servizio non si monta con `route("/x", get(servizio))`: servono `route_service`, `nest_service` o `fallback_service`.

```rust
use axum::{Router, body::Body, http::Request, routing::get};
use tower::ServiceExt;
use tower_http::services::ServeDir;
#[tokio::main]
async fn main() {
    std::fs::create_dir_all("pubblico").unwrap();
    std::fs::write("pubblico/logo.txt", "Rubrica").unwrap();
    let statici = ServeDir::new("pubblico");
    let app: Router = Router::new().route("/", get(|| async { "home" })).nest_service("/statici", statici);
    let risposta = app.oneshot(Request::get("/statici/logo.txt").body(Body::empty()).unwrap()).await.unwrap();
    println!("{}", risposta.status());
}
```

```uscita
200 OK
```

## Servire un solo file {#stat-servefile}
sintassi: Router::new().route_service("/", ServeFile::new("file.html"))
cosa: `ServeFile` risponde sempre con lo stesso file: utile per la pagina iniziale, `robots.txt` o `favicon.ico`.
cerca: servefile file singolo index.html favicon robots route_service pagina iniziale tower-http
livello: base
prova: esegui
vedi: axum.stat-servedir

```rust
use axum::{Router, body::Body, http::{Request, header::CONTENT_TYPE}};
use tower::ServiceExt;
use tower_http::services::ServeFile;
#[tokio::main]
async fn main() {
    std::fs::write("index.html", "<h1>Rubrica</h1>").unwrap();
    let app: Router = Router::new().route_service("/", ServeFile::new("index.html"));
    let risposta = app.oneshot(Request::get("/").body(Body::empty()).unwrap()).await.unwrap();
    println!("{} {:?}", risposta.status(), risposta.headers()[CONTENT_TYPE]);
}
```

```uscita
200 OK "text/html"
```

## Pagina di riserva per le app a pagina singola {#stat-spa}
sintassi: ServeDir::new("cartella").fallback(ServeFile::new("cartella/index.html"))
cosa: Se il file richiesto non esiste, `fallback` risponde con `index.html` e stato 200: il router del lato client decide cosa mostrare.
cerca: spa single page app react vue router fallback index.html 404 deep link
livello: medio
prova: esegui
vedi: axum.stat-servedir

`not_found_service` invece mantiene il 404: va bene per un sito normale, non per una SPA.

```rust
use axum::{Router, body::{Body, to_bytes}, http::Request};
use tower::ServiceExt;
use tower_http::services::{ServeDir, ServeFile};
#[tokio::main]
async fn main() {
    std::fs::create_dir_all("pubblico").unwrap();
    std::fs::write("pubblico/index.html", "<h1>App</h1>").unwrap();
    let cartella = ServeDir::new("pubblico").fallback(ServeFile::new("pubblico/index.html"));
    let app: Router = Router::new().fallback_service(cartella);
    let risposta = app.oneshot(Request::get("/contatti/7").body(Body::empty()).unwrap()).await.unwrap();
    println!("{} {}", risposta.status(), String::from_utf8_lossy(&to_bytes(risposta.into_body(), usize::MAX).await.unwrap()));
}
```

```uscita
200 OK <h1>App</h1>
```

## Includere una pagina HTML nel programma {#stat-include-str}
sintassi: Html(include_str!("pagina.html"))
cosa: `include_str!` copia il file nel binario in fase di compilazione: niente cartelle da distribuire, la pagina viaggia con l’eseguibile.
cerca: include_str include_bytes html incorporare binario embed pagina compilazione file singolo eseguibile
livello: medio
prova: fermo
vedi: axum.stat-servedir, axum.risp-html

Il percorso è relativo al file sorgente, non alla cartella da cui lanci il programma. Se modifichi la pagina devi ricompilare.

```rust
use axum::{Router, response::Html, routing::get};

async fn pagina() -> Html<&'static str> {
    Html(include_str!("pagina.html"))
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/", get(pagina));
    let listener = tokio::net::TcpListener::bind("127.0.0.1:3000").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}
```

## Servire i file già compressi {#stat-precompresso}
sintassi: ServeDir::new("cartella").precompressed_gzip()
cosa: Con `precompressed_gzip` `ServeDir` cerca `file.js.gz` accanto a `file.js` e lo invia ai client che accettano gzip, senza comprimere a ogni richiesta.
cerca: precompressed gzip brotli compressione file .gz accept-encoding content-encoding statici cpu
livello: avanzato
prova: esegui
vedi: axum.mw-compressione

Il file compresso va preparato prima, per esempio in fase di build.

```rust
use axum::{Router, body::Body, http::{Request, header::{ACCEPT_ENCODING, CONTENT_ENCODING}}};
use tower::ServiceExt;
use tower_http::services::ServeDir;
#[tokio::main]
async fn main() {
    std::fs::create_dir_all("pubblico").unwrap();
    std::fs::write("pubblico/app.js", "console.log(1)").unwrap();
    std::fs::write("pubblico/app.js.gz", [0x1f, 0x8b]).unwrap();
    let app: Router = Router::new().fallback_service(ServeDir::new("pubblico").precompressed_gzip());
    let richiesta = Request::get("/app.js").header(ACCEPT_ENCODING, "gzip").body(Body::empty()).unwrap();
    println!("{:?}", app.oneshot(richiesta).await.unwrap().headers()[CONTENT_ENCODING]);
}
```

```uscita
"gzip"
```
