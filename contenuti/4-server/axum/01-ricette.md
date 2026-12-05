---
argomento: ricette
titolo: Ricette pronte
intro: Le cose più cercate con Axum, ognuna completa e da copiare. Negli esempi le richieste sono fatte al Router con oneshot, quindi i programmi terminano da soli.
---

## Creare un’API JSON per la rubrica {#ricetta-crud}
tipo: ricetta
cosa: Elenca, mostra, crea, modifica ed elimina contatti con rotte REST. I dati stanno in memoria, in un `Arc<Mutex<…>>` (`Mutex` di `std`) condiviso fra le richieste.
cerca: crud rest api json rubrica memoria arc mutex get post put delete
concetto: rete.rotta
livello: base
prova: esegui
vedi: axum.stato-mutex, axum.rotta-metodi, axum.test-stato-condiviso

### 1. Definire i dati e lo stato
cosa: `Contatto` si converte da e verso JSON con serde. Lo stato è una `Rubrica` dentro `Arc<Mutex<…>>`: i gestori ricevono una copia economica del puntatore.

```rust
type Stato = Arc<Mutex<Rubrica>>;

#[derive(Default)]
struct Rubrica {
    contatti: Vec<Contatto>,
    prossimo_id: u32,
}
```

### 2. Scrivere un gestore per operazione
cosa: Ogni gestore chiede `State` e, se serve, `Path` e `Json` (il corpo per ultimo). Un contatto assente diventa 404 con `ok_or`.

```rust
async fn mostra_contatto(State(stato): State<Stato>, Path(id): Path<u32>) -> Result<Json<Contatto>, StatusCode> {
    let rubrica = stato.lock().unwrap();
    rubrica.contatti.iter().find(|c| c.id == id).cloned().map(Json).ok_or(StatusCode::NOT_FOUND)
}
```

### 3. Collegare i gestori alle rotte
cosa: `get(…).post(…)` raggruppa i metodi dello stesso percorso; `with_state` consegna lo stato a tutte le rotte.

```rust
Router::new()
    .route("/contatti", get(elenca_contatti).post(crea_contatto))
    .route("/contatti/{id}", get(mostra_contatto).put(modifica_contatto).delete(elimina_contatto))
    .with_state(Stato::default())
```

### Completo

```rust
use axum::{
    Json, Router,
    body::{Body, to_bytes},
    extract::{Path, State},
    http::{Request, StatusCode},
    routing::get,
};
use serde::{Deserialize, Serialize};
use std::sync::{Arc, Mutex};
use tower::ServiceExt;

#[derive(Clone, Serialize)]
struct Contatto {
    id: u32,
    nome: String,
    citta: String,
}

#[derive(Deserialize)]
struct DatiContatto {
    nome: String,
    citta: String,
}

#[derive(Default)]
struct Rubrica {
    contatti: Vec<Contatto>,
    prossimo_id: u32,
}

type Stato = Arc<Mutex<Rubrica>>;

async fn elenca_contatti(State(stato): State<Stato>) -> Json<Vec<Contatto>> {
    Json(stato.lock().unwrap().contatti.clone())
}

async fn mostra_contatto(State(stato): State<Stato>, Path(id): Path<u32>) -> Result<Json<Contatto>, StatusCode> {
    let rubrica = stato.lock().unwrap();
    rubrica.contatti.iter().find(|c| c.id == id).cloned().map(Json).ok_or(StatusCode::NOT_FOUND)
}

async fn crea_contatto(State(stato): State<Stato>, Json(dati): Json<DatiContatto>) -> (StatusCode, Json<Contatto>) {
    let mut rubrica = stato.lock().unwrap();
    rubrica.prossimo_id += 1;
    let contatto = Contatto { id: rubrica.prossimo_id, nome: dati.nome, citta: dati.citta };
    rubrica.contatti.push(contatto.clone());
    (StatusCode::CREATED, Json(contatto))
}

async fn modifica_contatto(
    State(stato): State<Stato>,
    Path(id): Path<u32>,
    Json(dati): Json<DatiContatto>,
) -> Result<Json<Contatto>, StatusCode> {
    let mut rubrica = stato.lock().unwrap();
    let contatto = rubrica.contatti.iter_mut().find(|c| c.id == id).ok_or(StatusCode::NOT_FOUND)?;
    contatto.nome = dati.nome;
    contatto.citta = dati.citta;
    Ok(Json(contatto.clone()))
}

async fn elimina_contatto(State(stato): State<Stato>, Path(id): Path<u32>) -> StatusCode {
    let mut rubrica = stato.lock().unwrap();
    let prima = rubrica.contatti.len();
    rubrica.contatti.retain(|c| c.id != id);
    if rubrica.contatti.len() < prima { StatusCode::NO_CONTENT } else { StatusCode::NOT_FOUND }
}

fn costruisci_app() -> Router {
    Router::new()
        .route("/contatti", get(elenca_contatti).post(crea_contatto))
        .route("/contatti/{id}", get(mostra_contatto).put(modifica_contatto).delete(elimina_contatto))
        .with_state(Stato::default())
}

#[tokio::main]
async fn main() {
    let app = costruisci_app();
    let anna = r#"{"nome":"Anna Bianchi","citta":"Roma"}"#;
    let anna_a_torino = r#"{"nome":"Anna Bianchi","citta":"Torino"}"#;
    let prove = [
        ("POST", "/contatti", Some(anna)),
        ("GET", "/contatti", None),
        ("PUT", "/contatti/1", Some(anna_a_torino)),
        ("DELETE", "/contatti/1", None),
        ("GET", "/contatti/1", None),
    ];
    for (metodo, percorso, corpo) in prove {
        let richiesta = Request::builder().method(metodo).uri(percorso).header("content-type", "application/json");
        let richiesta = richiesta.body(corpo.map_or(Body::empty(), Body::from)).unwrap();
        let risposta = app.clone().oneshot(richiesta).await.unwrap();
        let stato = risposta.status().as_u16();
        let byte = to_bytes(risposta.into_body(), usize::MAX).await.unwrap();
        println!("{metodo} {percorso} -> {stato} {}", String::from_utf8_lossy(&byte).trim_end());
    }
}
```

```uscita
POST /contatti -> 201 {"id":1,"nome":"Anna Bianchi","citta":"Roma"}
GET /contatti -> 200 [{"id":1,"nome":"Anna Bianchi","citta":"Roma"}]
PUT /contatti/1 -> 200 {"id":1,"nome":"Anna Bianchi","citta":"Torino"}
DELETE /contatti/1 -> 204
GET /contatti/1 -> 404
```

## Mostrare un contatto dal suo id {#ricetta-parametro}
tipo: ricetta
cosa: Una rotta `/contatti/{id}` che legge il numero dal percorso, cerca il contatto e risponde 200 con il JSON oppure 404 con un messaggio.
cerca: parametro percorso id path 404 non trovato json errore dettaglio risorsa singola
concetto: rete.rotta-parametro
livello: base
prova: esegui
vedi: axum.rotta-parametro, axum.err-non-trovato

### 1. Leggere l’id con Path
cosa: `Path<u32>` converte il segmento. Se il testo non è un numero, Axum risponde 400 senza che il gestore parta.

```rust
async fn mostra_contatto(Path(id): Path<u32>) -> Result<Json<&'static Contatto>, (StatusCode, Json<Value>)> {
    // …
}
```

### 2. Trasformare l’assenza in 404
cosa: `find` restituisce un `Option`; `ok_or_else` lo converte in errore con stato e corpo JSON.

```rust
CONTATTI
    .iter()
    .find(|c| c.id == id)
    .map(Json)
    .ok_or_else(|| (StatusCode::NOT_FOUND, Json(json!({ "errore": format!("contatto {id} non trovato") }))))
```

### Completo

```rust
use axum::{
    Json, Router,
    body::{Body, to_bytes},
    extract::Path,
    http::{Request, StatusCode},
    routing::get,
};
use serde::Serialize;
use serde_json::{Value, json};
use tower::ServiceExt;

#[derive(Serialize)]
struct Contatto {
    id: u32,
    nome: &'static str,
    citta: &'static str,
}

static CONTATTI: [Contatto; 3] = [
    Contatto { id: 1, nome: "Anna Bianchi", citta: "Roma" },
    Contatto { id: 2, nome: "Marco Conti", citta: "Milano" },
    Contatto { id: 3, nome: "Giulia Amato", citta: "Torino" },
];

async fn mostra_contatto(Path(id): Path<u32>) -> Result<Json<&'static Contatto>, (StatusCode, Json<Value>)> {
    CONTATTI
        .iter()
        .find(|c| c.id == id)
        .map(Json)
        .ok_or_else(|| (StatusCode::NOT_FOUND, Json(json!({ "errore": format!("contatto {id} non trovato") }))))
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/contatti/{id}", get(mostra_contatto));
    for percorso in ["/contatti/2", "/contatti/99", "/contatti/abc"] {
        let richiesta = Request::get(percorso).body(Body::empty()).unwrap();
        let risposta = app.clone().oneshot(richiesta).await.unwrap();
        let stato = risposta.status().as_u16();
        let byte = to_bytes(risposta.into_body(), usize::MAX).await.unwrap();
        println!("{percorso} -> {stato} {}", String::from_utf8_lossy(&byte));
    }
}
```

```uscita
/contatti/2 -> 200 {"id":2,"nome":"Marco Conti","citta":"Milano"}
/contatti/99 -> 404 {"errore":"contatto 99 non trovato"}
/contatti/abc -> 400 Invalid URL: Cannot parse `abc` to a `u32`
```

## Cercare e paginare con la query string {#ricetta-query}
tipo: ricetta
cosa: Un elenco filtrabile per città e diviso in pagine: `?citta=Roma&pagina=2&per_pagina=3`. I valori mancanti prendono un valore predefinito.
cerca: query string filtro paginazione pagina per_pagina serde default ricerca parametri url elenco
concetto: rete.query-richiesta
livello: base
prova: esegui
vedi: axum.estr-query

### 1. Descrivere i parametri con una struct
cosa: I campi `Option` sono facoltativi; `#[serde(default = "funzione")]` assegna un valore quando il parametro non c’è.

```rust
#[derive(Deserialize)]
struct Ricerca {
    citta: Option<String>,
    #[serde(default = "prima_pagina")]
    pagina: usize,
    #[serde(default = "tre")]
    per_pagina: usize,
}
```

### 2. Filtrare e tagliare l’elenco
cosa: `filter` applica la città se c’è; `skip` e `take` scelgono la pagina. Un valore non numerico fa rispondere 400 prima del gestore.

```rust
.filter(|(_, citta)| ricerca.citta.as_deref().is_none_or(|filtro| Some(filtro) == *citta))
.skip((ricerca.pagina.max(1) - 1) * ricerca.per_pagina)
.take(ricerca.per_pagina)
```

### Completo

```rust
use axum::{
    Json, Router,
    body::{Body, to_bytes},
    extract::Query,
    http::Request,
    routing::get,
};
use serde::Deserialize;
use tower::ServiceExt;

const CONTATTI: [(&str, Option<&str>); 8] = [
    ("Anna Bianchi", Some("Roma")),
    ("Marco Conti", Some("Milano")),
    ("Giulia Amato", Some("Torino")),
    ("Luca Ferri", Some("Milano")),
    ("Sara Bruni", None),
    ("Paolo Galli", Some("Napoli")),
    ("Elena Costa", Some("Bologna")),
    ("Davide Marini", Some("Roma")),
];

#[derive(Deserialize)]
struct Ricerca {
    citta: Option<String>,
    #[serde(default = "prima_pagina")]
    pagina: usize,
    #[serde(default = "tre")]
    per_pagina: usize,
}

fn prima_pagina() -> usize {
    1
}

fn tre() -> usize {
    3
}

async fn elenca_contatti(Query(ricerca): Query<Ricerca>) -> Json<Vec<&'static str>> {
    let nomi = CONTATTI
        .iter()
        .filter(|(_, citta)| ricerca.citta.as_deref().is_none_or(|filtro| Some(filtro) == *citta))
        .skip((ricerca.pagina.max(1) - 1) * ricerca.per_pagina)
        .take(ricerca.per_pagina)
        .map(|(nome, _)| *nome)
        .collect();
    Json(nomi)
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/contatti", get(elenca_contatti));
    for indirizzo in ["/contatti", "/contatti?citta=Roma", "/contatti?pagina=3&per_pagina=3", "/contatti?pagina=x"] {
        let richiesta = Request::get(indirizzo).body(Body::empty()).unwrap();
        let risposta = app.clone().oneshot(richiesta).await.unwrap();
        let stato = risposta.status().as_u16();
        let byte = to_bytes(risposta.into_body(), usize::MAX).await.unwrap();
        println!("{indirizzo} -> {stato} {}", String::from_utf8_lossy(&byte));
    }
}
```

```uscita
/contatti -> 200 ["Anna Bianchi","Marco Conti","Giulia Amato"]
/contatti?citta=Roma -> 200 ["Anna Bianchi","Davide Marini"]
/contatti?pagina=3&per_pagina=3 -> 200 ["Elena Costa","Davide Marini"]
/contatti?pagina=x -> 400 Failed to deserialize query string: pagina: invalid digit found in string
```

## Gestire gli errori con un tipo proprio {#ricetta-errori}
tipo: ricetta
cosa: Un `enum` con `thiserror` descrive gli errori dell’API. Implementa `IntoResponse` una volta sola: ogni gestore usa `Result` e `?`.
cerca: errori enum thiserror intoresponse result from 404 json errore api uniforme
concetto: errore.personalizzato
livello: medio
prova: esegui
vedi: axum.err-apperror, axum.err-thiserror, axum.err-from

### 1. Elencare gli errori possibili
cosa: Ogni variante ha un messaggio con `#[error(…)]`. `#[from]` permette all’operatore `?` di convertire l’errore di `parse` in `ErroreApi`.

```rust
#[derive(Debug, Error)]
enum ErroreApi {
    #[error("contatto {0} non trovato")]
    NonTrovato(u32),
    #[error("numero non valido: {0}")]
    Numero(#[from] std::num::ParseIntError),
}
```

### 2. Trasformare l’errore in una risposta
cosa: `into_response` sceglie lo stato dalla variante e mette il messaggio in un oggetto JSON `{ "errore": … }`.

```rust
impl IntoResponse for ErroreApi {
    fn into_response(self) -> Response {
        let stato = match self {
            ErroreApi::NonTrovato(_) => StatusCode::NOT_FOUND,
            ErroreApi::Numero(_) => StatusCode::BAD_REQUEST,
        };
        (stato, Json(json!({ "errore": self.to_string() }))).into_response()
    }
}
```

### Completo

```rust
use axum::{
    Json, Router,
    body::{Body, to_bytes},
    extract::Path,
    http::{Request, StatusCode},
    response::{IntoResponse, Response},
    routing::get,
};
use serde_json::{Value, json};
use thiserror::Error;
use tower::ServiceExt;

#[derive(Debug, Error)]
enum ErroreApi {
    #[error("contatto {0} non trovato")]
    NonTrovato(u32),
    #[error("numero non valido: {0}")]
    Numero(#[from] std::num::ParseIntError),
}

impl IntoResponse for ErroreApi {
    fn into_response(self) -> Response {
        let stato = match self {
            ErroreApi::NonTrovato(_) => StatusCode::NOT_FOUND,
            ErroreApi::Numero(_) => StatusCode::BAD_REQUEST,
        };
        (stato, Json(json!({ "errore": self.to_string() }))).into_response()
    }
}

async fn mostra_contatto(Path(testo): Path<String>) -> Result<Json<Value>, ErroreApi> {
    let id: u32 = testo.parse()?;
    if id == 1 {
        Ok(Json(json!({ "id": 1, "nome": "Anna Bianchi" })))
    } else {
        Err(ErroreApi::NonTrovato(id))
    }
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/contatti/{id}", get(mostra_contatto));
    for percorso in ["/contatti/1", "/contatti/7", "/contatti/xyz"] {
        let richiesta = Request::get(percorso).body(Body::empty()).unwrap();
        let risposta = app.clone().oneshot(richiesta).await.unwrap();
        let stato = risposta.status().as_u16();
        let byte = to_bytes(risposta.into_body(), usize::MAX).await.unwrap();
        println!("{percorso} -> {stato} {}", String::from_utf8_lossy(&byte));
    }
}
```

```uscita
/contatti/1 -> 200 {"id":1,"nome":"Anna Bianchi"}
/contatti/7 -> 404 {"errore":"contatto 7 non trovato"}
/contatti/xyz -> 400 {"errore":"numero non valido: invalid digit found in string"}
```

## Abilitare CORS per un frontend {#ricetta-cors}
tipo: ricetta
cosa: Il browser blocca le chiamate da un altro sito se il server non le autorizza. `CorsLayer` risponde alla verifica preliminare e aggiunge le intestazioni giuste.
cerca: cors frontend browser origin preflight options access-control corslayer react sito diverso fetch
concetto: rete.cors
livello: base
prova: esegui
vedi: axum.mw-cors, node.server-cors

### 1. Costruire il layer
cosa: Indica le origini ammesse (in un array), i metodi e le intestazioni che il frontend può inviare. Evita `Any` se la richiesta porta cookie o dati riservati.

```rust
let cors = CorsLayer::new()
    .allow_origin([HeaderValue::from_static("https://rubrica.example.com")])
    .allow_methods([Method::GET, Method::POST])
    .allow_headers([CONTENT_TYPE]);
```

### 2. Applicarlo al router
cosa: `layer` va dopo le rotte; il layer risponde da solo alle richieste `OPTIONS` di verifica.

```rust
Router::new().route("/contatti", get(elenca_contatti)).layer(cors)
```

### Completo

```rust
use axum::{
    Json, Router,
    body::Body,
    http::{HeaderValue, Method, Request, header::{CONTENT_TYPE, ORIGIN}},
    routing::get,
};
use serde_json::json;
use tower::ServiceExt;
use tower_http::cors::CorsLayer;

fn costruisci_app() -> Router {
    let cors = CorsLayer::new()
        .allow_origin([HeaderValue::from_static("https://rubrica.example.com")])
        .allow_methods([Method::GET, Method::POST])
        .allow_headers([CONTENT_TYPE]);
    Router::new().route("/contatti", get(|| async { Json(json!(["Anna Bianchi"])) })).layer(cors)
}

#[tokio::main]
async fn main() {
    let app = costruisci_app();

    let preliminare = Request::builder()
        .method("OPTIONS")
        .uri("/contatti")
        .header(ORIGIN, "https://rubrica.example.com")
        .header("access-control-request-method", "POST")
        .header("access-control-request-headers", "content-type")
        .body(Body::empty())
        .unwrap();
    let risposta = app.clone().oneshot(preliminare).await.unwrap();
    println!("verifica: {}", risposta.status());
    println!("origine: {:?}", risposta.headers()["access-control-allow-origin"]);
    println!("metodi: {:?}", risposta.headers()["access-control-allow-methods"]);

    let estranea = Request::get("/contatti").header(ORIGIN, "https://altro.example.org").body(Body::empty()).unwrap();
    let risposta = app.oneshot(estranea).await.unwrap();
    println!("sito estraneo: {}", risposta.headers().contains_key("access-control-allow-origin"));
}
```

```uscita
verifica: 200 OK
origine: "https://rubrica.example.com"
metodi: "GET,POST"
sito estraneo: false
```

## Servire un sito statico insieme a una API {#ricetta-statici}
tipo: ricetta
cosa: Le rotte `/api/…` rispondono con JSON; tutto il resto viene cercato come file nella cartella `pubblico`, con `index.html` per la pagina iniziale.
cerca: statici sito html css api servedir fallback_service public frontend insieme
concetto: rete.file-statici
livello: base
prova: esegui
vedi: axum.stat-servedir, axum.stat-spa

### 1. Preparare la cartella
cosa: Nei progetti veri la cartella `pubblico` esiste già; qui il programma la crea per poterla provare.

```rust
std::fs::create_dir_all("pubblico").unwrap();
std::fs::write("pubblico/index.html", "<h1>Rubrica</h1>").unwrap();
```

### 2. Unire API e file
cosa: Le rotte con `route` hanno la precedenza; `fallback_service` riceve tutto quello che non corrisponde e lo cerca fra i file.

```rust
Router::new()
    .route("/api/contatti", get(|| async { Json(json!(["Anna Bianchi"])) }))
    .fallback_service(ServeDir::new("pubblico"))
```

### Completo

```rust
use axum::{
    Json, Router,
    body::{Body, to_bytes},
    http::{Request, header::CONTENT_TYPE},
    routing::get,
};
use serde_json::json;
use tower::ServiceExt;
use tower_http::services::ServeDir;

#[tokio::main]
async fn main() {
    std::fs::create_dir_all("pubblico").unwrap();
    std::fs::write("pubblico/index.html", "<h1>Rubrica</h1>").unwrap();
    std::fs::write("pubblico/stile.css", "body { margin: 0 }").unwrap();

    let app = Router::new()
        .route("/api/contatti", get(|| async { Json(json!(["Anna Bianchi"])) }))
        .fallback_service(ServeDir::new("pubblico"));

    for percorso in ["/", "/stile.css", "/api/contatti", "/manca.png"] {
        let richiesta = Request::get(percorso).body(Body::empty()).unwrap();
        let risposta = app.clone().oneshot(richiesta).await.unwrap();
        let stato = risposta.status().as_u16();
        let tipo = risposta.headers().get(CONTENT_TYPE).map_or("-".to_string(), |v| v.to_str().unwrap().to_string());
        let byte = to_bytes(risposta.into_body(), usize::MAX).await.unwrap();
        println!("{percorso} -> {stato} {tipo} {} byte", byte.len());
    }
}
```

```uscita
/ -> 200 text/html 16 byte
/stile.css -> 200 text/css 18 byte
/api/contatti -> 200 application/json 16 byte
/manca.png -> 404 - 0 byte
```

## Aggiungere un health check {#ricetta-salute}
tipo: ricetta
cosa: Due rotte per chi controlla il servizio: `/salute` dice che il processo vive, `/pronto` risponde 503 finché l’app non ha finito di prepararsi.
cerca: health check liveness readiness probe kubernetes docker monitoraggio 503 pronto
livello: base
prova: esegui
vedi: axum.stato-atomico, aspnet.dist-health

### 1. Tenere lo stato di prontezza
cosa: Un `AtomicBool` dentro `Arc` è sufficiente: il resto del programma lo imposta a `true` quando database e cache sono pronti.

```rust
#[derive(Clone)]
struct Stato {
    pronto: Arc<AtomicBool>,
}
```

### 2. Rispondere con lo stato giusto
cosa: La probe di prontezza usa il codice HTTP per dire sì o no: 200 oppure 503.

```rust
let codice = if stato.pronto.load(Ordering::Relaxed) { StatusCode::OK } else { StatusCode::SERVICE_UNAVAILABLE };
```

### Completo

```rust
use axum::{
    Json, Router,
    body::{Body, to_bytes},
    extract::State,
    http::{Request, StatusCode},
    routing::get,
};
use serde_json::{Value, json};
use std::sync::{
    Arc,
    atomic::{AtomicBool, Ordering},
};
use tower::ServiceExt;

#[derive(Clone)]
struct Stato {
    pronto: Arc<AtomicBool>,
}

async fn salute() -> Json<Value> {
    Json(json!({ "stato": "ok" }))
}

async fn pronto(State(stato): State<Stato>) -> (StatusCode, Json<Value>) {
    let pronto = stato.pronto.load(Ordering::Relaxed);
    let codice = if pronto { StatusCode::OK } else { StatusCode::SERVICE_UNAVAILABLE };
    (codice, Json(json!({ "pronto": pronto })))
}

async fn chiedi(app: &Router, percorso: &str) {
    let richiesta = Request::get(percorso).body(Body::empty()).unwrap();
    let risposta = app.clone().oneshot(richiesta).await.unwrap();
    let codice = risposta.status().as_u16();
    let byte = to_bytes(risposta.into_body(), usize::MAX).await.unwrap();
    println!("{percorso} -> {codice} {}", String::from_utf8_lossy(&byte));
}

#[tokio::main]
async fn main() {
    let stato = Stato { pronto: Arc::new(AtomicBool::new(false)) };
    let app = Router::new().route("/salute", get(salute)).route("/pronto", get(pronto)).with_state(stato.clone());

    chiedi(&app, "/salute").await;
    chiedi(&app, "/pronto").await;
    stato.pronto.store(true, Ordering::Relaxed);
    chiedi(&app, "/pronto").await;
}
```

```uscita
/salute -> 200 {"stato":"ok"}
/pronto -> 503 {"pronto":false}
/pronto -> 200 {"pronto":true}
```

## Avviare il server e chiamarlo come un client {#ricetta-server-reale}
tipo: ricetta
cosa: Un test di integrazione con una porta vera: il server parte su una porta libera, il programma gli manda richieste HTTP via TCP e poi lo chiude con ordine.
cerca: integrazione server reale tcp porta libera client spawn graceful shutdown test
livello: medio
prova: esegui
vedi: axum.serve-prova, axum.arresto-ordinato

### 1. Aprire una porta libera
cosa: La porta 0 lascia scegliere al sistema; `local_addr` dice quale porta è stata assegnata.

```rust
let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
let indirizzo = listener.local_addr().unwrap();
```

### 2. Avviare il server con una chiusura controllata
cosa: Il server gira in un task; quando arriva un messaggio dal canale `oneshot`, `with_graceful_shutdown` lo ferma.

```rust
let (ferma, attendi) = oneshot::channel::<()>();
let server = tokio::spawn(async move {
    axum::serve(listener, app).with_graceful_shutdown(async { attendi.await.ok(); }).await.unwrap();
});
```

### Completo

```rust
use axum::{Json, Router, routing::{get, post}};
use serde_json::{Value, json};
use std::net::SocketAddr;
use tokio::{
    io::{AsyncReadExt, AsyncWriteExt},
    net::{TcpListener, TcpStream},
    sync::oneshot,
};

async fn invia(indirizzo: SocketAddr, richiesta: String) -> String {
    let mut flusso = TcpStream::connect(indirizzo).await.unwrap();
    flusso.write_all(richiesta.as_bytes()).await.unwrap();
    let mut risposta = String::new();
    flusso.read_to_string(&mut risposta).await.unwrap();
    let (intestazioni, corpo) = risposta.split_once("\r\n\r\n").unwrap();
    format!("{} {corpo}", intestazioni.lines().next().unwrap())
}

#[tokio::main]
async fn main() {
    let app = Router::new()
        .route("/salute", get(|| async { Json(json!({ "stato": "ok" })) }))
        .route("/contatti", post(|Json(contatto): Json<Value>| async move { (axum::http::StatusCode::CREATED, Json(contatto)) }));
    let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
    let indirizzo = listener.local_addr().unwrap();
    let (ferma, attendi) = oneshot::channel::<()>();
    let server = tokio::spawn(async move {
        axum::serve(listener, app).with_graceful_shutdown(async { attendi.await.ok(); }).await.unwrap();
    });

    let get = "GET /salute HTTP/1.1\r\nHost: prova\r\nConnection: close\r\n\r\n".to_string();
    println!("{}", invia(indirizzo, get).await);

    let corpo = r#"{"nome":"Elena Costa"}"#;
    let post = format!(
        "POST /contatti HTTP/1.1\r\nHost: prova\r\nConnection: close\r\nContent-Type: application/json\r\nContent-Length: {}\r\n\r\n{corpo}",
        corpo.len()
    );
    println!("{}", invia(indirizzo, post).await);

    ferma.send(()).unwrap();
    server.await.unwrap();
    println!("server chiuso");
}
```

```uscita
HTTP/1.1 200 OK {"stato":"ok"}
HTTP/1.1 201 Created {"nome":"Elena Costa"}
server chiuso
```

## Proteggere le rotte con un token Bearer {#ricetta-token}
tipo: ricetta
cosa: Le rotte pubbliche restano aperte; quelle private passano da un middleware che controlla `Authorization: Bearer …` e risponde 401 in JSON se il token manca o è sbagliato.
cerca: token bearer authorization middleware 401 protezione rotte private pubbliche route_layer from_fn_with_state api
concetto: rete.verifica-token
livello: medio
prova: esegui
vedi: axum.auth-bearer, axum.auth-route-layer, axum.mw-route-layer

### 1. Scrivere il middleware
cosa: Legge l’intestazione, toglie il prefisso `Bearer ` e confronta con il token atteso, che arriva dallo stato del middleware.

```rust
async fn controlla_token(State(atteso): State<Arc<String>>, richiesta: Request, prossimo: Next) -> Result<Response, (StatusCode, Json<Value>)> {
    // legge Authorization, toglie "Bearer " e confronta con atteso
}
```

### 2. Applicarlo solo alle rotte private
cosa: `route_layer` agisce solo sulle rotte del router privato; `merge` le unisce a quelle pubbliche.

```rust
let privato = Router::new()
    .route("/contatti", get(elenca_contatti))
    .route_layer(middleware::from_fn_with_state(atteso, controlla_token));
let app = Router::new().route("/pubblico", get(|| async { "ciao" })).merge(privato);
```

### Completo

```rust
use axum::{
    Json, Router,
    body::{Body, to_bytes},
    extract::{Request, State},
    http::{StatusCode, header::AUTHORIZATION},
    middleware::{self, Next},
    response::Response,
    routing::get,
};
use serde_json::{Value, json};
use std::sync::Arc;
use tower::ServiceExt;

async fn controlla_token(
    State(atteso): State<Arc<String>>,
    richiesta: Request,
    prossimo: Next,
) -> Result<Response, (StatusCode, Json<Value>)> {
    let ricevuto = richiesta
        .headers()
        .get(AUTHORIZATION)
        .and_then(|valore| valore.to_str().ok())
        .and_then(|valore| valore.strip_prefix("Bearer "));
    match ricevuto {
        Some(token) if token == atteso.as_str() => Ok(prossimo.run(richiesta).await),
        _ => Err((StatusCode::UNAUTHORIZED, Json(json!({ "errore": "token mancante o non valido" })))),
    }
}

fn costruisci_app(atteso: Arc<String>) -> Router {
    let privato = Router::new()
        .route("/contatti", get(|| async { Json(json!(["Anna Bianchi", "Marco Conti"])) }))
        .route_layer(middleware::from_fn_with_state(atteso, controlla_token));
    Router::new().route("/pubblico", get(|| async { "ciao" })).merge(privato)
}

#[tokio::main]
async fn main() {
    let app = costruisci_app(Arc::new("segreto123".to_string()));
    let prove = [("/pubblico", ""), ("/contatti", ""), ("/contatti", "Bearer sbagliato"), ("/contatti", "Bearer segreto123")];
    for (percorso, intestazione) in prove {
        let mut richiesta = Request::get(percorso);
        if !intestazione.is_empty() {
            richiesta = richiesta.header(AUTHORIZATION, intestazione);
        }
        let risposta = app.clone().oneshot(richiesta.body(Body::empty()).unwrap()).await.unwrap();
        let stato = risposta.status().as_u16();
        let byte = to_bytes(risposta.into_body(), usize::MAX).await.unwrap();
        println!("{percorso} [{intestazione}] -> {stato} {}", String::from_utf8_lossy(&byte));
    }
}
```

```uscita
/pubblico [] -> 200 ciao
/contatti [] -> 401 {"errore":"token mancante o non valido"}
/contatti [Bearer sbagliato] -> 401 {"errore":"token mancante o non valido"}
/contatti [Bearer segreto123] -> 200 ["Anna Bianchi","Marco Conti"]
```

## Registrare ogni richiesta con il tempo impiegato {#ricetta-log}
tipo: ricetta
cosa: Un middleware misura quanto dura ogni richiesta, scrive metodo, percorso e stato e aggiunge l’intestazione `X-Durata-Ms` alla risposta.
cerca: log richieste durata tempo instant middleware metodo percorso stato intestazione latenza misurare
livello: medio
prova: esegui
vedi: axum.mw-from-fn, axum.mw-trace

### 1. Misurare e registrare
cosa: `from_fn` accetta estrattori prima di `Request`: qui `Method` e `Uri`. Il tempo si prende prima e dopo `prossimo.run`.

```rust
let inizio = Instant::now();
let mut risposta = prossimo.run(richiesta).await;
let ms = inizio.elapsed().as_millis();
```

### 2. Aggiungere l’intestazione alla risposta
cosa: `headers_mut().insert` aggiunge `X-Durata-Ms`. Il valore deve essere un `HeaderValue`: `parse` lo costruisce dal testo.

```rust
risposta.headers_mut().insert("x-durata-ms", ms.to_string().parse().unwrap());
```

### Completo

```rust
use axum::{
    Router,
    body::Body,
    extract::Request,
    http::{Method, Uri},
    middleware::{self, Next},
    response::Response,
    routing::get,
};
use std::time::Instant;
use tower::ServiceExt;

async fn registra(metodo: Method, uri: Uri, richiesta: Request, prossimo: Next) -> Response {
    let inizio = Instant::now();
    let mut risposta = prossimo.run(richiesta).await;
    let ms = inizio.elapsed().as_millis();
    println!("{metodo} {} -> {}", uri.path(), risposta.status().as_u16());
    risposta.headers_mut().insert("x-durata-ms", ms.to_string().parse().unwrap());
    risposta
}

#[tokio::main]
async fn main() {
    let app = Router::new()
        .route("/contatti", get(|| async { "elenco" }))
        .layer(middleware::from_fn(registra));

    for percorso in ["/contatti", "/manca"] {
        let richiesta = Request::get(percorso).body(Body::empty()).unwrap();
        let risposta = app.clone().oneshot(richiesta).await.unwrap();
        println!("intestazione presente: {}", risposta.headers().contains_key("x-durata-ms"));
    }
}
```

```uscita
GET /contatti -> 200
intestazione presente: true
GET /manca -> 404
intestazione presente: true
```

## Limitare la dimensione del corpo di una richiesta {#ricetta-limite-corpo}
tipo: ricetta
cosa: Un limite sul corpo protegge il server da richieste enormi. `DefaultBodyLimit::max` lo imposta per i gestori che leggono il corpo; se è superato la risposta è 413.
cerca: limite corpo body limit 413 payload too large upload defaultbodylimit memoria
livello: medio
prova: esegui
vedi: axum.estr-corpo-testo, http.stato-413

### 1. Impostare il limite
cosa: Il valore è in byte. Il predefinito è 2 MB; `DefaultBodyLimit::disable()` lo toglie, ma espone il server a corpi enormi.

```rust
let app = Router::new().route("/note", post(salva_nota)).layer(DefaultBodyLimit::max(64));
```

### 2. Leggere il corpo come al solito
cosa: Il gestore non cambia: l’estrattore `String` si accorge del limite e restituisce 413 senza leggere oltre.

```rust
async fn salva_nota(nota: String) -> StatusCode {
    StatusCode::CREATED
}
```

### Completo

```rust
use axum::{
    Router,
    body::Body,
    extract::DefaultBodyLimit,
    http::{Request, StatusCode},
    routing::post,
};
use tower::ServiceExt;

async fn salva_nota(nota: String) -> StatusCode {
    println!("nota di {} caratteri", nota.chars().count());
    StatusCode::CREATED
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/note", post(salva_nota)).layer(DefaultBodyLimit::max(64));

    for lunghezza in [10, 200] {
        let richiesta = Request::post("/note").body(Body::from("a".repeat(lunghezza))).unwrap();
        let risposta = app.clone().oneshot(richiesta).await.unwrap();
        println!("{lunghezza} byte -> {}", risposta.status());
    }
}
```

```uscita
nota di 10 caratteri
10 byte -> 201 Created
200 byte -> 413 Payload Too Large
```

## Esporre due versioni dell’API {#ricetta-versioni}
tipo: ricetta
cosa: Ogni versione ha il suo `Router` e il suo prefisso (`/api/v1`, `/api/v2`). I vecchi client continuano a funzionare mentre i nuovi usano il formato aggiornato.
cerca: versioni api v1 v2 nest prefisso versionamento compatibilità router moduli retrocompatibilità
livello: medio
prova: esegui
vedi: axum.rotte-nest, axum.rotte-merge

### 1. Un router per versione
cosa: Ogni funzione restituisce un `Router` con le sue rotte, senza il prefisso. La versione 2 cambia la forma del JSON.

```rust
fn api_v1() -> Router {
    Router::new().route("/contatti", get(|| async { Json(json!(["Anna Bianchi"])) }))
}
```

### 2. Montarli con nest
cosa: `nest` aggiunge il prefisso a tutte le rotte del router. I percorsi di una versione che non esiste ricevono 404.

```rust
Router::new().nest("/api/v1", api_v1()).nest("/api/v2", api_v2())
```

### Completo

```rust
use axum::{
    Json, Router,
    body::{Body, to_bytes},
    http::Request,
    routing::get,
};
use serde_json::json;
use tower::ServiceExt;

fn api_v1() -> Router {
    Router::new().route("/contatti", get(|| async { Json(json!(["Anna Bianchi"])) }))
}

fn api_v2() -> Router {
    Router::new().route(
        "/contatti",
        get(|| async { Json(json!({ "totale": 1, "contatti": [{ "nome": "Anna Bianchi", "citta": "Roma" }] })) }),
    )
}

#[tokio::main]
async fn main() {
    let app = Router::new().nest("/api/v1", api_v1()).nest("/api/v2", api_v2());

    for percorso in ["/api/v1/contatti", "/api/v2/contatti", "/api/v3/contatti"] {
        let richiesta = Request::get(percorso).body(Body::empty()).unwrap();
        let risposta = app.clone().oneshot(richiesta).await.unwrap();
        let stato = risposta.status().as_u16();
        let byte = to_bytes(risposta.into_body(), usize::MAX).await.unwrap();
        println!("{percorso} -> {stato} {}", String::from_utf8_lossy(&byte));
    }
}
```

```uscita
/api/v1/contatti -> 200 ["Anna Bianchi"]
/api/v2/contatti -> 200 {"contatti":[{"citta":"Roma","nome":"Anna Bianchi"}],"totale":1}
/api/v3/contatti -> 404
```

## Creare una pagina HTML con un modulo {#ricetta-form}
tipo: ricetta
cosa: Una pagina mostra l’elenco dei nomi e un modulo per aggiungerne uno. Il POST salva il nome e reindirizza alla pagina (schema POST, redirect, GET).
cerca: form html modulo post redirect pagina elenco input submit escape xss
livello: base
prova: esegui
vedi: axum.estr-form, axum.risp-redirect, axum.risp-html

### 1. Mostrare la pagina
cosa: Il gestore costruisce l’HTML con i nomi dello stato. I testi inseriti dagli utenti vanno ripuliti dai caratteri speciali, altrimenti si apre la porta all’XSS.

```rust
fn proteggi(testo: &str) -> String {
    testo.replace('&', "&amp;").replace('<', "&lt;").replace('>', "&gt;").replace('"', "&quot;")
}
```

### 2. Ricevere il modulo e reindirizzare
cosa: `Form` legge il corpo; `Redirect::to` risponde 303 verso la pagina, così ricaricare non reinvia il modulo.

```rust
async fn aggiungi(State(stato): State<Stato>, Form(modulo): Form<Modulo>) -> Redirect {
    stato.nomi.lock().unwrap().push(modulo.nome);
    Redirect::to("/")
}
```

### Completo

```rust
use axum::{
    Form, Router,
    body::{Body, to_bytes},
    extract::State,
    http::{Request, header::{CONTENT_TYPE, LOCATION}},
    response::{Html, Redirect},
    routing::{get, post},
};
use serde::Deserialize;
use std::sync::{Arc, Mutex};
use tower::ServiceExt;

#[derive(Clone, Default)]
struct Stato {
    nomi: Arc<Mutex<Vec<String>>>,
}

#[derive(Deserialize)]
struct Modulo {
    nome: String,
}

fn proteggi(testo: &str) -> String {
    testo.replace('&', "&amp;").replace('<', "&lt;").replace('>', "&gt;").replace('"', "&quot;")
}

async fn pagina(State(stato): State<Stato>) -> Html<String> {
    let elenco: String = stato.nomi.lock().unwrap().iter().map(|nome| format!("<li>{}</li>", proteggi(nome))).collect();
    Html(format!(
        "<h1>Rubrica</h1><ul>{elenco}</ul><form method=\"post\" action=\"/contatti\"><input name=\"nome\"><button>Aggiungi</button></form>"
    ))
}

async fn aggiungi(State(stato): State<Stato>, Form(modulo): Form<Modulo>) -> Redirect {
    stato.nomi.lock().unwrap().push(modulo.nome);
    Redirect::to("/")
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/", get(pagina)).route("/contatti", post(aggiungi)).with_state(Stato::default());

    for nome in ["Marco+Conti", "Sara+%3CBruni%3E"] {
        let corpo = format!("nome={nome}");
        let richiesta = Request::post("/contatti").header(CONTENT_TYPE, "application/x-www-form-urlencoded");
        let risposta = app.clone().oneshot(richiesta.body(Body::from(corpo)).unwrap()).await.unwrap();
        println!("POST {nome} -> {} verso {:?}", risposta.status().as_u16(), risposta.headers()[LOCATION]);
    }

    let risposta = app.oneshot(Request::get("/").body(Body::empty()).unwrap()).await.unwrap();
    let byte = to_bytes(risposta.into_body(), usize::MAX).await.unwrap();
    println!("{}", String::from_utf8_lossy(&byte).split("</ul>").next().unwrap());
}
```

```uscita
POST Marco+Conti -> 303 verso "/"
POST Sara+%3CBruni%3E -> 303 verso "/"
<h1>Rubrica</h1><ul><li>Marco Conti</li><li>Sara &lt;Bruni&gt;</li>
```

## Chiudere il server con Ctrl+C {#ricetta-ctrlc}
tipo: ricetta
cosa: Il server smette di accettare nuove connessioni quando riceve Ctrl+C o, su Linux e macOS, il segnale di terminazione di Docker e systemd, e finisce le richieste in corso.
cerca: ctrl-c sigterm segnale shutdown signal graceful docker systemd terminazione chiusura tokio select
concetto: processo.segnale
livello: medio
prova: compila
vedi: axum.arresto-ordinato, tokio.spegni-sigterm, tokio.ric-ctrl-c

### 1. Aspettare il segnale
cosa: `tokio::signal::ctrl_c` termina al primo Ctrl+C. Su sistemi Unix si ascolta anche `SIGTERM`; su Windows quel ramo non esiste e resta in attesa per sempre.

```rust
let ctrl_c = async { signal::ctrl_c().await.expect("impossibile ascoltare Ctrl+C") };
```

### 2. Passarlo al server
cosa: `with_graceful_shutdown` riceve il futuro che sceglie il momento di fermarsi: il primo dei due segnali che arriva.

```rust
axum::serve(listener, app).with_graceful_shutdown(segnale_di_chiusura()).await.unwrap();
```

### Completo

```rust
use axum::{Router, routing::get};
use tokio::{net::TcpListener, signal};

async fn segnale_di_chiusura() {
    let ctrl_c = async { signal::ctrl_c().await.expect("impossibile ascoltare Ctrl+C") };

    #[cfg(unix)]
    let terminazione = async {
        signal::unix::signal(signal::unix::SignalKind::terminate())
            .expect("impossibile ascoltare SIGTERM")
            .recv()
            .await;
    };

    #[cfg(not(unix))]
    let terminazione = std::future::pending::<()>();

    tokio::select! {
        _ = ctrl_c => {},
        _ = terminazione => {},
    }
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/", get(|| async { "Rubrica attiva" }));
    let listener = TcpListener::bind("127.0.0.1:3000").await.unwrap();
    println!("in ascolto su {}", listener.local_addr().unwrap());
    axum::serve(listener, app).with_graceful_shutdown(segnale_di_chiusura()).await.unwrap();
    println!("server chiuso");
}
```
