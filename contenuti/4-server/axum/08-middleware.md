---
argomento: middleware
titolo: Middleware e layer
intro: Codice che vede ogni richiesta prima e dopo il gestore: funzioni con from_fn, layer di Tower e tower-http.
---

## Scrivere un middleware con from_fn {#mw-from-fn}
sintassi: .layer(middleware::from_fn(funzione)) · async fn f(richiesta: Request, prossimo: Next) -> Response
cosa: Un middleware è una funzione asincrona che riceve la richiesta e `Next`. Con `prossimo.run(richiesta)` passa la mano al gestore e ottiene la risposta.
cerca: middleware from_fn next run log registrare richiesta funzione layer prima dopo
concetto: rete.middleware
livello: base
prova: esegui
vedi: axum.mw-layer, axum.mw-from-fn-stato, node.express-middleware, aspnet.mw-pipeline

Dopo `run` la risposta è già pronta: puoi modificarla prima di restituirla. Se non chiami `run`, il gestore non viene eseguito.

```rust
use axum::{Router, body::Body, extract::Request, middleware::{self, Next}, response::Response, routing::get};
use tower::ServiceExt;

async fn registra(richiesta: Request, prossimo: Next) -> Response {
    println!("{} {}", richiesta.method(), richiesta.uri());
    prossimo.run(richiesta).await
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/contatti", get(|| async { "elenco" })).layer(middleware::from_fn(registra));
    app.oneshot(Request::get("/contatti").body(Body::empty()).unwrap()).await.unwrap();
}
```

```uscita
GET /contatti
```

## Dare lo stato a un middleware {#mw-from-fn-stato}
sintassi: middleware::from_fn_with_state(stato, funzione)
cosa: `from_fn_with_state` passa lo stato come primo argomento del middleware, con `State<T>`, come in un gestore.
cerca: from_fn_with_state state middleware stato contatore condiviso arc atomic argomento
livello: base
prova: esegui
vedi: axum.mw-from-fn, axum.stato-atomico

Lo stato del middleware è quello che passi a `from_fn_with_state`, indipendente da `with_state` del router.

```rust
use axum::{Router, body::Body, extract::{Request, State}, middleware::{self, Next}, response::Response, routing::get};
use std::sync::{Arc, atomic::{AtomicUsize, Ordering}};
use tower::ServiceExt;
async fn conta(State(n): State<Arc<AtomicUsize>>, richiesta: Request, prossimo: Next) -> Response {
    n.fetch_add(1, Ordering::Relaxed);
    prossimo.run(richiesta).await
}
#[tokio::main]
async fn main() {
    let n = Arc::new(AtomicUsize::new(0));
    let app = Router::new().route("/", get(|| async { "ok" })).layer(middleware::from_fn_with_state(n.clone(), conta));
    app.oneshot(Request::get("/").body(Body::empty()).unwrap()).await.unwrap();
    println!("richieste: {}", n.load(Ordering::Relaxed));
}
```

```uscita
richieste: 1
```

## Applicare un layer a più rotte {#mw-layer}
sintassi: Router::new().route(...).layer(strato)
cosa: `layer` avvolge tutte le rotte già definite. Le rotte aggiunte dopo la chiamata a `layer` non lo ricevono.
cerca: layer ordine rotte dopo prima middleware applicare tutte le rotte router tower
livello: base
prova: esegui
vedi: axum.mw-route-layer, axum.mw-from-fn

È la trappola più comune: metti `layer` in fondo alla catena, dopo l’ultima `route`.

```rust
use axum::{Router, body::Body, extract::Request, middleware::{self, Next}, response::Response, routing::get};
use tower::ServiceExt;
async fn marca(richiesta: Request, prossimo: Next) -> Response {
    let mut risposta = prossimo.run(richiesta).await;
    risposta.headers_mut().insert("x-passato", "si".parse().unwrap());
    risposta
}
#[tokio::main]
async fn main() {
    let app = Router::new().route("/a", get(|| async {})).layer(middleware::from_fn(marca)).route("/b", get(|| async {}));
    for percorso in ["/a", "/b"] {
        let r = app.clone().oneshot(Request::get(percorso).body(Body::empty()).unwrap()).await.unwrap();
        println!("{percorso} {}", r.headers().contains_key("x-passato"));
    }
}
```

```uscita
/a true
/b false
```

## Proteggere solo le rotte che esistono {#mw-route-layer}
sintassi: Router::new().route(...).route_layer(strato)
cosa: `route_layer` agisce solo quando una rotta corrisponde. Con `layer` anche un percorso inesistente passerebbe dal middleware e riceverebbe 401 invece di 404.
cerca: route_layer 401 404 autenticazione middleware rotte esistenti fallback protezione
livello: base
prova: esegui
vedi: axum.mw-layer, axum.auth-route-layer

```rust
use axum::{Router, body::Body, extract::Request, http::StatusCode, middleware::{self, Next}, response::Response, routing::get};
use tower::ServiceExt;
async fn chiedi_token(r: Request, prossimo: Next) -> Result<Response, StatusCode> {
    if !r.headers().contains_key("authorization") { return Err(StatusCode::UNAUTHORIZED); }
    Ok(prossimo.run(r).await)
}
#[tokio::main]
async fn main() {
    let app = Router::new().route("/privato", get(|| async { "segreto" })).route_layer(middleware::from_fn(chiedi_token));
    for percorso in ["/privato", "/manca"] {
        let r = app.clone().oneshot(Request::get(percorso).body(Body::empty()).unwrap()).await.unwrap();
        println!("{percorso} {}", r.status());
    }
}
```

```uscita
/privato 401 Unauthorized
/manca 404 Not Found
```

## Combinare più layer con ServiceBuilder {#mw-servicebuilder}
sintassi: ServiceBuilder::new().layer(primo).layer(secondo)
cosa: `ServiceBuilder` elenca i layer dall’alto in basso nell’ordine in cui agiscono sulla richiesta: il primo è il più esterno.
cerca: servicebuilder tower ordine layer più layer catena esterno interno stack composizione
livello: medio
prova: esegui
vedi: axum.mw-layer, axum.err-handle-error

Con più chiamate a `.layer(...)` direttamente sul router l’ordine è invertito: l’ultimo aggiunto è il più esterno.

```rust
use axum::{Router, body::Body, extract::{Request, State}, middleware::{self, Next}, response::Response, routing::get};
use tower::{ServiceBuilder, ServiceExt};
async fn segna(State(nome): State<&'static str>, richiesta: Request, prossimo: Next) -> Response {
    println!("{nome}");
    prossimo.run(richiesta).await
}
#[tokio::main]
async fn main() {
    let strati = ServiceBuilder::new()
        .layer(middleware::from_fn_with_state("primo", segna))
        .layer(middleware::from_fn_with_state("secondo", segna));
    let app = Router::new().route("/", get(|| async { println!("gestore") })).layer(strati);
    app.oneshot(Request::get("/").body(Body::empty()).unwrap()).await.unwrap();
}
```

```uscita
primo
secondo
gestore
```

## Passare un dato dal middleware al gestore {#mw-extensions}
sintassi: richiesta.extensions_mut().insert(valore) · Extension<Tipo>
cosa: Il middleware inserisce un valore nelle `extensions` della richiesta; il gestore lo legge con l’estrattore `Extension`. Tipico per l’utente autenticato.
cerca: extensions insert extension utente autenticato middleware passare dato richiesta mut
livello: medio
prova: esegui
vedi: axum.estr-extension, axum.auth-bearer

```rust
use axum::{Extension, Router, body::Body, extract::Request, middleware::{self, Next}, response::Response, routing::get};
use tower::ServiceExt;
#[derive(Clone)]
struct Utente(&'static str);
async fn identifica(mut richiesta: Request, prossimo: Next) -> Response {
    richiesta.extensions_mut().insert(Utente("Anna Bianchi"));
    prossimo.run(richiesta).await
}
#[tokio::main]
async fn main() {
    let app = Router::new().route("/", get(|Extension(u): Extension<Utente>| async move { println!("utente {}", u.0) }));
    let app = app.layer(middleware::from_fn(identifica));
    app.oneshot(Request::get("/").body(Body::empty()).unwrap()).await.unwrap();
}
```

```uscita
utente Anna Bianchi
```

## Aggiungere un’intestazione a ogni risposta {#mw-intestazione-risposta}
sintassi: SetResponseHeaderLayer::overriding(nome, valore)
cosa: `SetResponseHeaderLayer` di `tower-http` imposta la stessa intestazione su tutte le risposte, senza scrivere un middleware.
cerca: setresponseheaderlayer tower-http set-header cache-control intestazione fissa overriding if_not_present
livello: medio
prova: esegui
vedi: axum.risp-intestazioni

`overriding` sostituisce l’intestazione se c’è già; `if_not_present` la lascia com’è.

```rust
use axum::{Router, body::Body, http::{HeaderValue, Request, header::CACHE_CONTROL}, routing::get};
use tower::ServiceExt;
use tower_http::set_header::SetResponseHeaderLayer;
#[tokio::main]
async fn main() {
    let cache = SetResponseHeaderLayer::overriding(CACHE_CONTROL, HeaderValue::from_static("no-store"));
    let app = Router::new().route("/", get(|| async { "ok" })).layer(cache);
    let risposta = app.oneshot(Request::get("/").body(Body::empty()).unwrap()).await.unwrap();
    println!("{:?}", risposta.headers()[CACHE_CONTROL]);
}
```

```uscita
"no-store"
```

## Registrare le richieste con TraceLayer {#mw-trace}
sintassi: .layer(TraceLayer::new_for_http())
cosa: `TraceLayer` di `tower-http` scrive con `tracing` metodo, indirizzo, stato e durata di ogni richiesta.
cerca: tracelayer tower-http tracing log richieste http durata latenza stato RUST_LOG debug
concetto: debug.log-livelli
livello: base
prova: compila
vedi: axum.avvio-tracing

Per vedere i messaggi avvia con `RUST_LOG=tower_http=debug cargo run`.

```rust
use axum::{Router, routing::get};
use tower_http::trace::TraceLayer;

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt::init();
    let app = Router::new().route("/", get(|| async { "ok" })).layer(TraceLayer::new_for_http());
    let listener = tokio::net::TcpListener::bind("127.0.0.1:3000").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}
```

## Consentire richieste da altri siti con CorsLayer {#mw-cors}
sintassi: CorsLayer::new().allow_origin(origine).allow_methods([Method::GET])
cosa: `CorsLayer` risponde alla verifica preliminare e aggiunge le intestazioni `Access-Control-*` giuste: il browser lascia passare le richieste dal sito indicato.
cerca: corslayer tower-http cors origin access-control-allow-origin preflight browser sito diverso
concetto: rete.cors
livello: base
prova: esegui
vedi: axum.ricetta-cors, node.server-cors, aspnet.mw-cors

`CorsLayer::permissive()` apre tutto: va bene per provare in locale, non per un server pubblico con cookie o dati riservati.

```rust
use axum::{Router, body::Body, http::{HeaderValue, Method, Request, header::ORIGIN}, routing::get};
use tower::ServiceExt;
use tower_http::cors::CorsLayer;
#[tokio::main]
async fn main() {
    let origine = HeaderValue::from_static("https://rubrica.example.com");
    let cors = CorsLayer::new().allow_origin(origine).allow_methods([Method::GET, Method::POST]);
    let app = Router::new().route("/", get(|| async { "ok" })).layer(cors);
    let richiesta = Request::get("/").header(ORIGIN, "https://rubrica.example.com").body(Body::empty()).unwrap();
    let risposta = app.oneshot(richiesta).await.unwrap();
    println!("{:?}", risposta.headers()["access-control-allow-origin"]);
}
```

```uscita
"https://rubrica.example.com"
```

## Interrompere le richieste troppo lente {#mw-timeout}
sintassi: TimeoutLayer::with_status_code(StatusCode::REQUEST_TIMEOUT, durata)
cosa: Il `TimeoutLayer` di `tower-http` interrompe il gestore se supera il tempo e risponde con lo stato scelto. Non richiede `HandleErrorLayer`.
cerca: timeoutlayer tower-http timeout tempo massimo lento 408 durata interrompere richiesta
concetto: asincrono.timeout
livello: base
prova: esegui
vedi: axum.err-handle-error

`TimeoutLayer::new` è deprecato dalla versione 0.6.7 di `tower-http`: usa `with_status_code`.

```rust
use axum::{Router, body::Body, http::{Request, StatusCode}, routing::get};
use tokio::time::{Duration, sleep};
use tower::ServiceExt;
use tower_http::timeout::TimeoutLayer;
#[tokio::main]
async fn main() {
    let limite = TimeoutLayer::with_status_code(StatusCode::REQUEST_TIMEOUT, Duration::from_millis(20));
    let app = Router::new().route("/", get(|| async { sleep(Duration::from_millis(200)).await })).layer(limite);
    let risposta = app.oneshot(Request::get("/").body(Body::empty()).unwrap()).await.unwrap();
    println!("{}", risposta.status());
}
```

```uscita
408 Request Timeout
```

## Comprimere le risposte con CompressionLayer {#mw-compressione}
sintassi: .layer(CompressionLayer::new())
cosa: `CompressionLayer` comprime il corpo (gzip) quando il client lo accetta con `Accept-Encoding`. Salta le risposte troppo piccole.
cerca: compressionlayer gzip compressione accept-encoding content-encoding tower-http banda dimensione
livello: avanzato
prova: esegui
vedi: axum.mw-layer

Le risposte sotto i 32 byte non vengono compresse: non converrebbe.

```rust
use axum::{Router, body::Body, http::{Request, header::{ACCEPT_ENCODING, CONTENT_ENCODING}}, routing::get};
use tower::ServiceExt;
use tower_http::compression::CompressionLayer;
#[tokio::main]
async fn main() {
    let testo = "Anna Bianchi, Marco Conti, Giulia Amato, Luca Ferri, Sara Bruni".repeat(4);
    let app = Router::new().route("/", get(move || async move { testo })).layer(CompressionLayer::new());
    let richiesta = Request::get("/").header(ACCEPT_ENCODING, "gzip").body(Body::empty()).unwrap();
    let risposta = app.oneshot(richiesta).await.unwrap();
    println!("{:?}", risposta.headers()[CONTENT_ENCODING]);
}
```

```uscita
"gzip"
```
