---
argomento: errori
titolo: Errori
intro: Trasformare gli errori in risposte HTTP: tipi propri, conversioni con ?, 404 e rifiuti degli estrattori.
---

## Un errore proprio che diventa risposta HTTP {#err-apperror}
sintassi: impl IntoResponse for AppError · async fn gestore() -> Result<T, AppError>
cosa: Un gestore può restituire `Result<T, E>` se `E` implementa `IntoResponse`. L’errore diventa la risposta: lo stato e il corpo li scegli tu.
cerca: apperror error type result intoresponse errore applicazione stato 404 500 tipo proprio
concetto: errore.personalizzato
livello: base
prova: esegui
vedi: axum.err-from, axum.err-thiserror, axum.risp-into-response

```rust
use axum::{Router, body::Body, http::{Request, StatusCode}, response::{IntoResponse, Response}, routing::get};
use tower::ServiceExt;
struct AppError(StatusCode, String);
impl IntoResponse for AppError {
    fn into_response(self) -> Response { (self.0, self.1).into_response() }
}
async fn mostra() -> Result<&'static str, AppError> {
    Err(AppError(StatusCode::NOT_FOUND, "contatto non trovato".into()))
}
#[tokio::main]
async fn main() {
    let app = Router::new().route("/", get(mostra));
    println!("{}", app.oneshot(Request::get("/").body(Body::empty()).unwrap()).await.unwrap().status());
}
```

```uscita
404 Not Found
```

## Propagare gli errori con ? {#err-from}
sintassi: impl<E: Into<anyhow::Error>> From<E> for AppError
cosa: Con un `From` generico qualsiasi errore diventa `AppError` e nel gestore si usa l’operatore `?`. Niente `match` ripetuti.
cerca: from anyhow punto interrogativo propagare conversione errore operatore question mark generico
concetto: errore.propaga
livello: base
prova: esegui
vedi: axum.err-apperror, axum.err-thiserror

Così ogni errore diventa una risposta 400 senza distinzioni: per stati diversi usa un `enum` (vedi `thiserror`).

```rust
use axum::{http::StatusCode, response::{IntoResponse, Response}};
struct AppError(anyhow::Error);
impl IntoResponse for AppError {
    fn into_response(self) -> Response { (StatusCode::BAD_REQUEST, self.0.to_string()).into_response() }
}
impl<E: Into<anyhow::Error>> From<E> for AppError {
    fn from(errore: E) -> Self { AppError(errore.into()) }
}
async fn mostra(testo: String) -> Result<String, AppError> {
    Ok(format!("contatto {}", testo.parse::<u32>()?))
}
#[tokio::main]
async fn main() {
    println!("{}", mostra("abc".into()).await.into_response().status());
}
```

```uscita
400 Bad Request
```

## Rispondere 404 quando un dato non c’è {#err-non-trovato}
sintassi: opzione.ok_or(StatusCode::NOT_FOUND)?
cosa: `Option::ok_or` trasforma un `None` in un errore con il codice di stato giusto. Un `StatusCode` da solo è già una risposta valida.
cerca: option ok_or none non trovato 404 hashmap get ricerca assente result statuscode
livello: base
prova: esegui
vedi: axum.err-tupla, axum.err-apperror

```rust
use axum::{Json, extract::{Path, State}, http::StatusCode};
use std::{collections::HashMap, sync::Arc};

type Rubrica = Arc<HashMap<u32, &'static str>>;

async fn mostra(State(rubrica): State<Rubrica>, Path(id): Path<u32>) -> Result<Json<&'static str>, StatusCode> {
    rubrica.get(&id).map(|nome| Json(*nome)).ok_or(StatusCode::NOT_FOUND)
}

#[tokio::main]
async fn main() {
    let rubrica: Rubrica = Arc::new(HashMap::from([(1, "Anna Bianchi")]));
    println!("{:?}", mostra(State(rubrica.clone()), Path(1)).await);
    println!("{:?}", mostra(State(rubrica), Path(9)).await);
}
```

```uscita
Ok(Json("Anna Bianchi"))
Err(404)
```

## Restituire errori senza un tipo proprio {#err-tupla}
sintassi: Result<T, (StatusCode, String)>
cosa: La tupla `(StatusCode, String)` implementa già `IntoResponse`: per un’app piccola evita di scrivere un tipo di errore.
cerca: tupla statuscode string result errore semplice rapido senza tipo proprio messaggio
concetto: errore.risultato
livello: base
prova: esegui
vedi: axum.err-non-trovato, axum.err-apperror

Cresce male: quando gli errori diventano più di due o tre, passa a un `enum`.

```rust
use axum::{Json, extract::Path, http::StatusCode};
async fn mostra(Path(id): Path<u32>) -> Result<Json<&'static str>, (StatusCode, String)> {
    match id {
        1 => Ok(Json("Anna Bianchi")),
        _ => Err((StatusCode::NOT_FOUND, format!("contatto {id} non trovato"))),
    }
}
#[tokio::main]
async fn main() {
    println!("{:?}", mostra(Path(9)).await);
}
```

```uscita
Err((404, "contatto 9 non trovato"))
```

## Un 404 in JSON per le rotte sconosciute {#err-fallback-404}
sintassi: Router::new().fallback(non_trovato) · uri: Uri
cosa: Il gestore di `fallback` può usare gli estrattori come gli altri: qui legge l’indirizzo con `Uri` e risponde 404 con un oggetto JSON.
cerca: fallback 404 json uri indirizzo richiesto errore api rotta sconosciuta
livello: medio
prova: esegui
vedi: axum.rotta-fallback

Una API che risponde HTML a un 404 confonde i client: mantieni lo stesso formato di errore ovunque.

```rust
use axum::{Json, Router, body::{Body, to_bytes}, http::{Request, StatusCode, Uri}, routing::get};
use serde_json::{Value, json};
use tower::ServiceExt;
async fn non_trovato(uri: Uri) -> (StatusCode, Json<Value>) {
    (StatusCode::NOT_FOUND, Json(json!({ "errore": "non trovato", "percorso": uri.path() })))
}
#[tokio::main]
async fn main() {
    let app = Router::new().route("/", get(|| async { "home" })).fallback(non_trovato);
    let risposta = app.oneshot(Request::get("/manca?x=1").body(Body::empty()).unwrap()).await.unwrap();
    println!("{}", String::from_utf8_lossy(&to_bytes(risposta.into_body(), usize::MAX).await.unwrap()));
}
```

```uscita
{"errore":"non trovato","percorso":"/manca"}
```

## Distinguere i motivi di un rifiuto JSON {#err-rifiuto-json}
sintassi: match rifiuto { JsonRejection::JsonSyntaxError(_) => … }
cosa: `JsonRejection` ha una variante per motivo: sintassi rotta (400), tipo o campi sbagliati (422), `Content-Type` mancante (415).
cerca: jsonrejection varianti syntaxerror dataerror content-type 415 422 from_bytes validazione messaggio
livello: avanzato
prova: esegui
vedi: axum.estr-result, axum.err-rifiuto-derive

`Json::from_bytes` applica la stessa conversione dell’estrattore a dei byte qualsiasi: comodo per provare i messaggi.

```rust
use axum::{Json, extract::rejection::JsonRejection, http::StatusCode};
fn spiega(rifiuto: JsonRejection) -> (StatusCode, &'static str) {
    match rifiuto {
        JsonRejection::JsonSyntaxError(_) => (StatusCode::BAD_REQUEST, "JSON scritto male"),
        JsonRejection::JsonDataError(_) => (StatusCode::UNPROCESSABLE_ENTITY, "tipo o campi sbagliati"),
        _ => (StatusCode::BAD_REQUEST, "richiesta non valida"),
    }
}
fn main() {
    for corpo in ["[1,", "\"x\""] {
        println!("{:?}", spiega(Json::<Vec<u32>>::from_bytes(corpo.as_bytes()).err().unwrap()));
    }
}
```

```uscita
(400, "JSON scritto male")
(422, "tipo o campi sbagliati")
```

## Personalizzare il rifiuto con derive(FromRequest) {#err-rifiuto-derive}
sintassi: #[derive(FromRequest)] #[from_request(via(Json), rejection(MioErrore))]
cosa: Il derive crea un estrattore che avvolge `Json` ma sostituisce l’errore con il tuo. Tutti i gestori che lo usano rispondono con lo stesso formato.
cerca: derive fromrequest from_request via rejection estrattore avvolgere errore uniforme macros json
livello: avanzato
prova: compila
vedi: axum.err-rifiuto-json, axum.estr-result

Serve la funzione `macros` di axum. Il tipo di errore deve implementare `From<JsonRejection>` e `IntoResponse`.

```rust
use axum::{Json, Router, extract::{FromRequest, rejection::JsonRejection}, http::StatusCode, response::{IntoResponse, Response}, routing::post};
use serde_json::{Value, json};
#[derive(FromRequest)]
#[from_request(via(Json), rejection(ErroreApi))]
struct JsonApi<T>(T);
struct ErroreApi(StatusCode, String);
impl From<JsonRejection> for ErroreApi {
    fn from(r: JsonRejection) -> Self { ErroreApi(r.status(), r.body_text()) }
}
impl IntoResponse for ErroreApi {
    fn into_response(self) -> Response { (self.0, Json(json!({ "errore": self.1 }))).into_response() }
}
async fn crea(JsonApi(dati): JsonApi<Value>) -> Json<Value> { Json(dati) }
fn main() { let _: Router = Router::new().route("/", post(crea)); }
```

## Definire gli errori con thiserror {#err-thiserror}
sintassi: #[derive(Debug, Error)] enum Errore { #[error("messaggio")] Variante }
cosa: `thiserror` scrive `Display` e `From` per te. Un `enum` con una variante per tipo di errore permette di scegliere lo stato HTTP in un solo punto.
cerca: thiserror error derive enum display from messaggio varianti errori applicazione
concetto: errore.personalizzato
livello: medio
prova: esegui
vedi: axum.err-apperror, axum.err-from

Con `#[from]` l’operatore `?` converte da solo l’errore originale nella variante.

```rust
use axum::{http::StatusCode, response::{IntoResponse, Response}};
use thiserror::Error;
#[derive(Debug, Error)]
enum ErroreRubrica {
    #[error("numero non valido: {0}")]
    Numero(#[from] std::num::ParseIntError),
}
impl IntoResponse for ErroreRubrica {
    fn into_response(self) -> Response { (StatusCode::BAD_REQUEST, self.to_string()).into_response() }
}
fn leggi_id(testo: &str) -> Result<u32, ErroreRubrica> { Ok(testo.parse()?) }
fn main() {
    println!("{}", leggi_id("x").unwrap_err());
}
```

```uscita
numero non valido: invalid digit found in string
```

## Gestire gli errori di un layer fallibile {#err-handle-error}
sintassi: HandleErrorLayer::new(|errore: BoxError| async { StatusCode::… })
cosa: Axum richiede che i layer non falliscano. I layer di Tower che possono fallire, come `timeout`, vanno avvolti con `HandleErrorLayer` che trasforma l’errore in una risposta.
cerca: handleerror error_handling boxerror timeout tower layer fallibile Infallible 408
livello: avanzato
prova: esegui
vedi: axum.mw-timeout, axum.mw-servicebuilder

`HandleErrorLayer` va messo prima (più all’esterno) del layer che può fallire.

```rust
use axum::{BoxError, Router, body::Body, error_handling::HandleErrorLayer, http::{Request, StatusCode}, routing::get};
use tokio::time::{Duration, sleep};
use tower::{ServiceBuilder, ServiceExt, timeout::TimeoutLayer};
#[tokio::main]
async fn main() {
    let gestore = HandleErrorLayer::new(|_: BoxError| async { StatusCode::REQUEST_TIMEOUT });
    let limite = ServiceBuilder::new().layer(gestore).layer(TimeoutLayer::new(Duration::from_millis(20)));
    let app = Router::new().route("/", get(|| async { sleep(Duration::from_millis(200)).await })).layer(limite);
    let risposta = app.oneshot(Request::get("/").body(Body::empty()).unwrap()).await.unwrap();
    println!("{}", risposta.status());
}
```

```uscita
408 Request Timeout
```
