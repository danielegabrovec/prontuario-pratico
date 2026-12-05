---
argomento: risposte
titolo: Risposte
intro: Tutto quello che un gestore può restituire: testo, HTML, JSON, stati, intestazioni, reindirizzamenti e tipi propri.
---

## Rispondere con un testo {#risp-testo}
sintassi: async fn gestore() -> &'static str · -> String
cosa: Un `&str` o una `String` diventano una risposta 200 con `Content-Type: text/plain; charset=utf-8`.
cerca: testo stringa plain text str string risposta semplice content-type
livello: base
prova: esegui
vedi: axum.risp-html, axum.risp-json

```rust
use axum::{Router, body::Body, http::{Request, header::CONTENT_TYPE}, routing::get};
use tower::ServiceExt;

#[tokio::main]
async fn main() {
    let app = Router::new().route("/", get(|| async { "Rubrica attiva" }));
    let risposta = app.oneshot(Request::get("/").body(Body::empty()).unwrap()).await.unwrap();
    println!("{} {:?}", risposta.status(), risposta.headers()[CONTENT_TYPE]);
}
```

```uscita
200 OK "text/plain; charset=utf-8"
```

## Rispondere con una pagina HTML {#risp-html}
sintassi: Html("<h1>…</h1>")
cosa: `Html` imposta `Content-Type: text/html; charset=utf-8`, così il browser mostra la pagina invece del testo.
cerca: html pagina web browser markup content-type template response
livello: base
prova: esegui
vedi: axum.stat-include-str, axum.risp-testo

Per pagine con parti variabili converti i caratteri speciali (`<`, `>`, `&`, `"`) dei dati dell’utente in entità HTML: altrimenti apri la porta all’XSS.

```rust
use axum::{Router, body::Body, http::{Request, header::CONTENT_TYPE}, response::Html, routing::get};
use tower::ServiceExt;

#[tokio::main]
async fn main() {
    let app = Router::new().route("/", get(|| async { Html("<h1>Rubrica</h1>") }));
    let risposta = app.oneshot(Request::get("/").body(Body::empty()).unwrap()).await.unwrap();
    println!("{:?}", risposta.headers()[CONTENT_TYPE]);
}
```

```uscita
"text/html; charset=utf-8"
```

## Rispondere con JSON {#risp-json}
sintassi: Json(valore)
cosa: `Json<T>` converte con serde un valore che implementa `Serialize` e imposta `Content-Type: application/json`.
cerca: json serialize serde struct risposta api rest content-type oggetto
concetto: rete.risposta-json
livello: base
prova: esegui
vedi: axum.risp-stato-json, axum.estr-json, node.server-risposta-json, aspnet.ris-oggetto-json

`Json` serve sia per leggere (estrattore) sia per rispondere: il ruolo dipende da dove lo scrivi.

```rust
use axum::{Json, Router, body::{Body, to_bytes}, http::Request, routing::get};
use serde::Serialize;
use tower::ServiceExt;
#[derive(Serialize)]
struct Contatto {
    id: u32,
    nome: &'static str,
}
#[tokio::main]
async fn main() {
    let app = Router::new().route("/", get(|| async { Json(Contatto { id: 1, nome: "Anna Bianchi" }) }));
    let risposta = app.oneshot(Request::get("/").body(Body::empty()).unwrap()).await.unwrap();
    println!("{}", String::from_utf8_lossy(&to_bytes(risposta.into_body(), usize::MAX).await.unwrap()));
}
```

```uscita
{"id":1,"nome":"Anna Bianchi"}
```

## Rispondere con stato e JSON {#risp-stato-json}
sintassi: (StatusCode::CREATED, Json(valore))
cosa: Una tupla `(StatusCode, corpo)` imposta il codice di stato e il corpo insieme. Il codice sta sempre per primo.
cerca: statuscode tupla created 201 json codice stato risposta insieme
livello: base
prova: esegui
vedi: axum.risp-json, axum.risp-senza-corpo

`StatusCode` ha costanti come `CREATED`, `NOT_FOUND`, `BAD_REQUEST`; per un numero qualsiasi usa `StatusCode::from_u16`.

```rust
use axum::{Json, Router, body::{Body, to_bytes}, http::{Request, StatusCode}, routing::post};
use serde_json::json;
use tower::ServiceExt;

#[tokio::main]
async fn main() {
    let app = Router::new().route("/contatti", post(|| async { (StatusCode::CREATED, Json(json!({ "id": 9 }))) }));
    let risposta = app.oneshot(Request::post("/contatti").body(Body::empty()).unwrap()).await.unwrap();
    let stato = risposta.status();
    let corpo = to_bytes(risposta.into_body(), usize::MAX).await.unwrap();
    println!("{stato} {}", String::from_utf8_lossy(&corpo));
}
```

```uscita
201 Created {"id":9}
```

## Rispondere solo con un codice di stato {#risp-senza-corpo}
sintassi: StatusCode::NO_CONTENT
cosa: Un `StatusCode` da solo è una risposta senza corpo: 204 per un’eliminazione riuscita, 404 per una risorsa che non c’è.
cerca: statuscode no_content 204 delete senza corpo vuota codice risposta eliminare
livello: base
prova: esegui
vedi: axum.risp-stato-json

Anche `()` è una risposta valida: 200 con corpo vuoto.

```rust
use axum::{Router, body::Body, extract::Path, http::{Request, StatusCode}, routing::delete};
use tower::ServiceExt;

async fn elimina(Path(_id): Path<u32>) -> StatusCode {
    StatusCode::NO_CONTENT
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/contatti/{id}", delete(elimina));
    let richiesta = Request::delete("/contatti/3").body(Body::empty()).unwrap();
    println!("{}", app.oneshot(richiesta).await.unwrap().status());
}
```

```uscita
204 No Content
```

## Aggiungere intestazioni alla risposta {#risp-intestazioni}
sintassi: ([(header::CONTENT_TYPE, "text/csv")], corpo)
cosa: Un array di coppie `(nome, valore)` seguito dal corpo imposta le intestazioni. Si può anteporre anche lo `StatusCode`.
cerca: intestazioni header risposta cache-control content-type array tupla impostare headers
livello: base
prova: esegui
vedi: axum.risp-scarica, axum.risp-builder

Per ripetere la stessa intestazione (più `Set-Cookie`) usa `AppendHeaders` al posto dell’array.

```rust
use axum::{Router, body::Body, http::{Request, header::{CACHE_CONTROL, CONTENT_TYPE}}, response::IntoResponse, routing::get};
use tower::ServiceExt;

async fn esporta() -> impl IntoResponse {
    ([(CONTENT_TYPE, "text/csv"), (CACHE_CONTROL, "no-store")], "nome,citta\nAnna Bianchi,Roma\n")
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/rubrica.csv", get(esporta));
    let risposta = app.oneshot(Request::get("/rubrica.csv").body(Body::empty()).unwrap()).await.unwrap();
    println!("{:?} {:?}", risposta.headers()[CONTENT_TYPE], risposta.headers()[CACHE_CONTROL]);
}
```

```uscita
"text/csv" "no-store"
```

## Reindirizzare a un altro indirizzo {#risp-redirect}
sintassi: Redirect::to("/percorso") · Redirect::permanent("/percorso")
cosa: `Redirect` risponde con `Location`: `to` usa 303, `temporary` 307, `permanent` 308. Dopo un POST di un modulo si usa `to`.
cerca: redirect reindirizzare location 301 302 303 307 308 spostare pagina
livello: base
prova: esegui
vedi: axum.ricetta-form

Il 308 e il 307 mantengono il metodo della richiesta; il 303 trasforma il seguito in una GET.

```rust
use axum::{Router, body::Body, http::{Request, header::LOCATION}, response::Redirect, routing::get};
use tower::ServiceExt;

#[tokio::main]
async fn main() {
    let app = Router::new()
        .route("/vecchia", get(|| async { Redirect::permanent("/contatti") }))
        .route("/invia", get(|| async { Redirect::to("/grazie") }));
    for percorso in ["/vecchia", "/invia"] {
        let risposta = app.clone().oneshot(Request::get(percorso).body(Body::empty()).unwrap()).await.unwrap();
        println!("{} {:?}", risposta.status(), risposta.headers()[LOCATION]);
    }
}
```

```uscita
308 Permanent Redirect "/contatti"
303 See Other "/grazie"
```

## Restituire un tipo tuo con IntoResponse {#risp-into-response}
sintassi: impl IntoResponse for Tipo { fn into_response(self) -> Response }
cosa: Implementa `IntoResponse` e il tuo tipo può essere restituito da qualsiasi gestore. Di solito si compone una tupla già pronta.
cerca: intoresponse trait tipo proprio into_response risposta personalizzata response implementare
livello: medio
prova: esegui
vedi: axum.err-apperror

È lo stesso meccanismo che userai per far diventare un errore applicativo una risposta HTTP.

```rust
use axum::{Json, http::StatusCode, response::{IntoResponse, Response}};
use serde_json::json;

struct Creato(u32);

impl IntoResponse for Creato {
    fn into_response(self) -> Response {
        (StatusCode::CREATED, Json(json!({ "id": self.0 }))).into_response()
    }
}

fn main() {
    println!("{}", Creato(7).into_response().status());
}
```

```uscita
201 Created
```

## Costruire una risposta a mano {#risp-builder}
sintassi: Response::builder().status(codice).header(nome, valore).body(Body::from(testo))
cosa: Il builder della crate `http` dà il controllo totale su stato, intestazioni e corpo. `body` restituisce un `Result`.
cerca: response builder status header body costruire manuale http crate controllo totale
livello: avanzato
prova: esegui
vedi: axum.risp-intestazioni

Le tuple e `IntoResponse` coprono quasi tutti i casi: il builder serve quando i valori sono calcolati o possono essere non validi.

```rust
use axum::{body::Body, http::{Response, StatusCode, header::CONTENT_TYPE}};

fn main() {
    let risposta = Response::builder()
        .status(StatusCode::ACCEPTED)
        .header(CONTENT_TYPE, "text/plain")
        .body(Body::from("preso in carico"))
        .unwrap();
    println!("{} {:?}", risposta.status(), risposta.headers()[CONTENT_TYPE]);
}
```

```uscita
202 Accepted "text/plain"
```

## Far scaricare un file al browser {#risp-scarica}
sintassi: (CONTENT_DISPOSITION, "attachment; filename=\"nome.csv\"")
cosa: L’intestazione `Content-Disposition: attachment` fa salvare la risposta come file invece di mostrarla nella pagina.
cerca: download scaricare allegato attachment content-disposition filename file csv salva
livello: medio
prova: esegui
vedi: axum.risp-intestazioni

Il nome nel `filename` non deve contenere virgolette né barre: se viene dall’utente, ripulisci prima.

```rust
use axum::{Router, body::Body, http::{Request, header::{CONTENT_DISPOSITION, CONTENT_TYPE}}, routing::get};
use tower::ServiceExt;

#[tokio::main]
async fn main() {
    let intestazioni = [(CONTENT_TYPE, "text/csv"), (CONTENT_DISPOSITION, "attachment; filename=\"rubrica.csv\"")];
    let app = Router::new().route("/scarica", get(move || async move { (intestazioni, "nome\nAnna Bianchi\n") }));
    let risposta = app.oneshot(Request::get("/scarica").body(Body::empty()).unwrap()).await.unwrap();
    println!("{}", risposta.headers()[CONTENT_DISPOSITION].to_str().unwrap());
}
```

```uscita
attachment; filename="rubrica.csv"
```

## Inviare una risposta a pezzi {#risp-stream}
sintassi: Body::from_stream(flusso)
cosa: `Body::from_stream` trasmette il corpo man mano che i pezzi sono pronti, senza tenerlo tutto in memoria. Utile per file grandi ed esportazioni.
cerca: stream streaming body from_stream chunk flusso pezzi futures grande esportazione
livello: avanzato
prova: esegui
vedi: axum.risp-scarica

Ogni elemento del flusso è un `Result`: un errore a metà interrompe la connessione, perché lo stato 200 è già partito.

```rust
use axum::{Router, body::{Body, to_bytes}, http::Request, routing::get};
use std::convert::Infallible;
use tower::ServiceExt;

#[tokio::main]
async fn main() {
    let righe = ["Anna Bianchi\n", "Marco Conti\n"].map(Ok::<_, Infallible>);
    let app = Router::new().route("/", get(move || async move { Body::from_stream(futures::stream::iter(righe)) }));
    let risposta = app.oneshot(Request::get("/").body(Body::empty()).unwrap()).await.unwrap();
    print!("{}", String::from_utf8_lossy(&to_bytes(risposta.into_body(), usize::MAX).await.unwrap()));
}
```

```uscita
Anna Bianchi
Marco Conti
```
