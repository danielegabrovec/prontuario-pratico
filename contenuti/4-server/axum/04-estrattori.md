---
argomento: estrattori
titolo: Estrattori
intro: Gli argomenti dei gestori: Axum li riempie leggendo percorso, query, intestazioni, corpo e stato.
---

## Leggere i parametri del percorso in una struct {#estr-path}
sintassi: Path(p): Path<Struttura>
cosa: Con `Path<Struttura>` i segmenti del percorso si leggono per nome: i campi della struct devono avere gli stessi nomi dei parametri.
cerca: path struct deserialize serde parametri nome campi percorso segmenti
livello: medio
prova: esegui
vedi: axum.rotta-parametro, axum.rotta-parametri-tupla

La tupla va bene per uno o due parametri; la struct è più leggibile quando sono tre o più.

```rust
use axum::{Router, body::Body, extract::Path, http::Request, routing::get};
use serde::Deserialize;
use tower::ServiceExt;

#[derive(Deserialize)]
struct Percorso {
    citta: String,
    id: u32,
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/{citta}/{id}", get(|Path(p): Path<Percorso>| async move { println!("{} {}", p.citta, p.id) }));
    app.oneshot(Request::get("/Roma/3").body(Body::empty()).unwrap()).await.unwrap();
}
```

```uscita
Roma 3
```

## Leggere la query string {#estr-query}
sintassi: Query(r): Query<Struttura>
cosa: `Query` converte i parametri dopo il `?` in una struct. I campi `Option` sono facoltativi; un valore del tipo sbagliato dà 400.
cerca: query string parametri ricerca filtro paginazione serde deserialize url punto interrogativo
concetto: rete.query-richiesta
livello: base
prova: esegui
vedi: axum.estr-option, axum.ricetta-query, node.express-parametri, aspnet.rotte-query

Per un valore predefinito usa `#[serde(default)]` sul campo, che evita di scrivere `unwrap_or` nel gestore.

```rust
use axum::{Router, body::Body, extract::Query, http::Request, routing::get};
use serde::Deserialize;
use tower::ServiceExt;

#[derive(Deserialize)]
struct Ricerca {
    citta: Option<String>,
    pagina: Option<u32>,
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/", get(|Query(r): Query<Ricerca>| async move { println!("{:?} {:?}", r.citta, r.pagina) }));
    app.oneshot(Request::get("/?citta=Roma").body(Body::empty()).unwrap()).await.unwrap();
}
```

```uscita
Some("Roma") None
```

## Leggere il corpo JSON {#estr-json}
sintassi: Json(dati): Json<Struttura>
cosa: `Json<T>` legge il corpo e lo converte con serde nel tipo `T`. Serve l’intestazione `Content-Type: application/json`, altrimenti risponde 415.
cerca: json body corpo post deserialize serde struct content-type 415 422 leggere
concetto: rete.json-entrata
livello: base
prova: esegui
vedi: axum.estr-ordine, axum.estr-result, axum.risp-json, aspnet.ric-json-corpo

Se il JSON è valido ma mancano campi della struct la risposta è 422; se è sintatticamente rotto, 400.

```rust
use axum::{Json, Router, body::Body, http::Request, routing::post};
use serde::Deserialize;
use tower::ServiceExt;
#[derive(Deserialize)]
struct Contatto {
    nome: String,
}
#[tokio::main]
async fn main() {
    let app = Router::new().route("/contatti", post(|Json(c): Json<Contatto>| async move { println!("nuovo: {}", c.nome) }));
    let corpo = Body::from(r#"{"nome":"Anna Bianchi"}"#);
    let richiesta = Request::post("/contatti").header("content-type", "application/json").body(corpo).unwrap();
    app.oneshot(richiesta).await.unwrap();
}
```

```uscita
nuovo: Anna Bianchi
```

## Leggere un modulo HTML {#estr-form}
sintassi: Form(modulo): Form<Struttura>
cosa: `Form<T>` legge un corpo `application/x-www-form-urlencoded`, quello di un `<form method="post">`, e lo converte in una struct.
cerca: form modulo html post urlencoded input campi submit browser pagina
livello: base
prova: esegui
vedi: axum.estr-json, axum.ricetta-form, aspnet.ric-form

Con il metodo GET il modulo finisce nella query string e si legge con `Query`, non con `Form`.

```rust
use axum::{Form, Router, body::Body, http::Request, routing::post};
use serde::Deserialize;
use tower::ServiceExt;
#[derive(Deserialize)]
struct Modulo {
    nome: String,
    citta: String,
}
#[tokio::main]
async fn main() {
    let app = Router::new().route("/contatti", post(|Form(m): Form<Modulo>| async move { println!("{} da {}", m.nome, m.citta) }));
    let richiesta = Request::post("/contatti").header("content-type", "application/x-www-form-urlencoded");
    app.oneshot(richiesta.body(Body::from("nome=Marco+Conti&citta=Milano")).unwrap()).await.unwrap();
}
```

```uscita
Marco Conti da Milano
```

## Leggere lo stato condiviso {#estr-state}
sintassi: State(stato): State<Tipo>
cosa: `State<T>` consegna al gestore il valore passato a `with_state`. Il tipo deve essere `Clone`: di solito è un `Arc` o una struct di `Arc`.
cerca: state stato condiviso with_state arc dati applicazione configurazione globale
livello: base
prova: esegui
vedi: axum.stato-with-state, axum.stato-arc

```rust
use axum::{Router, body::Body, extract::State, http::Request, routing::get};
use std::sync::Arc;
use tower::ServiceExt;

async fn saluta(State(nome): State<Arc<String>>) {
    println!("rubrica di {nome}");
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/", get(saluta)).with_state(Arc::new("Anna".to_string()));
    app.oneshot(Request::get("/").body(Body::empty()).unwrap()).await.unwrap();
}
```

```uscita
rubrica di Anna
```

## Leggere le intestazioni della richiesta {#estr-headermap}
sintassi: intestazioni: HeaderMap · intestazioni.get(header::USER_AGENT)
cosa: `HeaderMap` dà accesso a tutte le intestazioni. `get` restituisce un `Option`: il valore è in byte, `to_str` lo converte in testo.
cerca: headermap header intestazioni user-agent get to_str accept lingua richiesta
livello: base
prova: esegui
vedi: axum.estr-typedheader, axum.estr-personalizzato

I nomi delle intestazioni sono insensibili alle maiuscole: `"User-Agent"` e `"user-agent"` sono lo stesso.

```rust
use axum::{Router, body::Body, http::{HeaderMap, Request, header::USER_AGENT}, routing::get};
use tower::ServiceExt;

async fn agente(intestazioni: HeaderMap) {
    let valore = intestazioni.get(USER_AGENT).and_then(|v| v.to_str().ok());
    println!("{}", valore.unwrap_or("sconosciuto"));
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/", get(agente));
    app.oneshot(Request::get("/").header(USER_AGENT, "prova/1.0").body(Body::empty()).unwrap()).await.unwrap();
}
```

```uscita
prova/1.0
```

## Leggere un’intestazione con un tipo preciso {#estr-typedheader}
sintassi: TypedHeader(agente): TypedHeader<UserAgent>
cosa: `TypedHeader` converte l’intestazione in un tipo del crate `headers` (UserAgent, Authorization, ContentType…). Non sta in `axum`: serve `axum-extra`.
cerca: typedheader axum-extra headers user-agent authorization contenttype tipizzata crate
livello: medio
vedi: axum.estr-headermap, axum.auth-bearer

Aggiungi `axum-extra = { version = "0.12", features = ["typed-header"] }`; il crate `headers` arriva come `axum_extra::headers`.

```rust
use axum::{Router, routing::get};
use axum_extra::{TypedHeader, headers::UserAgent};

async fn agente(TypedHeader(agente): TypedHeader<UserAgent>) -> String {
    format!("client: {}", agente.as_str())
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/", get(agente));
    let listener = tokio::net::TcpListener::bind("127.0.0.1:3000").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}
```

## Passare dati ai gestori con Extension {#estr-extension}
sintassi: Router::new().layer(Extension(valore)) · Extension(v): Extension<Tipo>
cosa: `Extension<T>` legge un valore aggiunto con `layer(Extension(...))` o inserito da un middleware. Il tipo deve essere `Clone`.
cerca: extension layer dati middleware request extensions inserire Missing request extension
livello: base
prova: esegui
vedi: axum.mw-extensions, axum.stato-with-state

Se il valore non c’è, l’estrattore risponde 500 a runtime: per dati globali `State` è controllato dal compilatore, quindi preferibile.

```rust
use axum::{Extension, Router, body::Body, http::Request, routing::get};
use tower::ServiceExt;

#[derive(Clone)]
struct Versione(&'static str);

async fn info(Extension(v): Extension<Versione>) {
    println!("versione {}", v.0);
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/", get(info)).layer(Extension(Versione("1.2")));
    app.oneshot(Request::get("/").body(Body::empty()).unwrap()).await.unwrap();
}
```

```uscita
versione 1.2
```

## Mettere il corpo per ultimo {#estr-ordine}
sintassi: async fn gestore(Path(..): Path<..>, Json(..): Json<..>)
cosa: Gli estrattori che consumano il corpo (`Json`, `Form`, `String`, `Bytes`, `Request`) devono essere l’ultimo argomento; gli altri possono stare in qualsiasi ordine.
cerca: ordine argomenti ultimo corpo errore Handler is not implemented debug_handler
livello: medio
prova: esegui
vedi: axum.estr-json

Se sbagli l’ordine l’errore dice solo che la funzione non implementa `Handler`: `#[debug_handler]` lo rende comprensibile.

```rust
use axum::{Json, Router, body::Body, debug_handler, extract::Path, http::Request, routing::put};
use serde_json::Value;
use tower::ServiceExt;
#[debug_handler]
async fn aggiorna(Path(id): Path<u32>, Json(dati): Json<Value>) {
    println!("contatto {id}: {dati}");
}
#[tokio::main]
async fn main() {
    let app = Router::new().route("/contatti/{id}", put(aggiorna));
    let corpo = Body::from(r#"{"citta":"Roma"}"#);
    let richiesta = Request::put("/contatti/7").header("content-type", "application/json").body(corpo).unwrap();
    app.oneshot(richiesta).await.unwrap();
}
```

```uscita
contatto 7: {"citta":"Roma"}
```

## Rendere facoltativo il corpo con Option {#estr-option}
sintassi: filtro: Option<Json<Tipo>>
cosa: `Option<Json<T>>` dà `None` se la richiesta non ha l’intestazione `Content-Type`. Un JSON presente ma sbagliato resta un errore.
cerca: option facoltativo opzionale assente none corpo vuoto optionalfromrequest content-type
livello: medio
prova: esegui
vedi: axum.estr-json, axum.estr-result

Dalla versione 0.8 `Option<E>` vale solo per gli estrattori che lo prevedono (`Json`, `Path`, `Extension`, `MatchedPath`). Per `Query` usa campi `Option` nella struct.

```rust
use axum::{Json, Router, body::Body, http::Request, routing::post};
use serde_json::Value;
use tower::ServiceExt;
async fn cerca(filtro: Option<Json<Value>>) {
    match filtro {
        Some(Json(valore)) => println!("filtro: {valore}"),
        None => println!("nessun filtro"),
    }
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/cerca", post(cerca));
    app.oneshot(Request::post("/cerca").body(Body::empty()).unwrap()).await.unwrap();
}
```

```uscita
nessun filtro
```

## Gestire l’errore di un estrattore con Result {#estr-result}
sintassi: dati: Result<Json<T>, JsonRejection>
cosa: Con `Result<E, E::Rejection>` il gestore riceve l’errore invece di far rispondere Axum, e può scegliere stato e messaggio.
cerca: result rejection jsonrejection errore estrattore 400 422 personalizzare messaggio body_text status
livello: medio
prova: esegui
vedi: axum.err-rifiuto-json, axum.err-rifiuto-derive

`rifiuto.status()` e `rifiuto.body_text()` danno lo stato e il messaggio che Axum avrebbe inviato.

```rust
use axum::{Json, Router, body::Body, extract::rejection::JsonRejection, http::Request, routing::post};
use serde_json::Value;
use tower::ServiceExt;
async fn crea(dati: Result<Json<Value>, JsonRejection>) {
    match dati {
        Ok(Json(valore)) => println!("ricevuto {valore}"),
        Err(rifiuto) => println!("rifiutato: {}", rifiuto.status()),
    }
}
#[tokio::main]
async fn main() {
    let app = Router::new().route("/contatti", post(crea));
    let richiesta = Request::post("/contatti").header("content-type", "application/json");
    app.oneshot(richiesta.body(Body::from(r#"{"nome":"#)).unwrap()).await.unwrap();
}
```

```uscita
rifiutato: 400 Bad Request
```

## Scrivere un estrattore personalizzato {#estr-personalizzato}
sintassi: impl<S> FromRequestParts<S> for Tipo { async fn from_request_parts(parti, stato) }
cosa: Implementa `FromRequestParts` per leggere dati da intestazioni, cookie o percorso e riusarli come argomento in ogni gestore.
cerca: fromrequestparts extractor custom personalizzato parts rejection implementare trait
livello: avanzato
vedi: axum.auth-bearer, axum.estr-ordine

Un estrattore che consuma il corpo implementa invece `FromRequest` e deve stare per ultimo. In axum 0.8 non serve più `#[async_trait]`.

```rust
use axum::{Router, extract::FromRequestParts, http::{StatusCode, request::Parts}, routing::get};

struct Lingua(String);

impl<S: Send + Sync> FromRequestParts<S> for Lingua {
    type Rejection = StatusCode;
    async fn from_request_parts(parti: &mut Parts, _: &S) -> Result<Self, StatusCode> {
        let valore = parti.headers.get("accept-language").ok_or(StatusCode::BAD_REQUEST)?;
        Ok(Lingua(valore.to_str().unwrap_or("it").to_string()))
    }
}

fn main() {
    let _app: Router = Router::new().route("/", get(|Lingua(l): Lingua| async move { l }));
}
```

## Conoscere l’indirizzo del client {#estr-connectinfo}
sintassi: ConnectInfo(indirizzo): ConnectInfo<SocketAddr>
cosa: `ConnectInfo<SocketAddr>` dà indirizzo IP e porta di chi si è collegato. Il server va avviato con `into_make_service_with_connect_info`.
cerca: connectinfo ip client indirizzo remoto socketaddr peer make_service log
livello: medio
vedi: axum.router-minimo

Dietro un proxy inverso l’indirizzo è quello del proxy: l’IP originale sta nell’intestazione `X-Forwarded-For`.

```rust
use axum::{Router, extract::ConnectInfo, routing::get};
use std::net::SocketAddr;

async fn chi_sei(ConnectInfo(indirizzo): ConnectInfo<SocketAddr>) -> String {
    format!("ciao {}", indirizzo.ip())
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/", get(chi_sei));
    let listener = tokio::net::TcpListener::bind("127.0.0.1:3000").await.unwrap();
    axum::serve(listener, app.into_make_service_with_connect_info::<SocketAddr>()).await.unwrap();
}
```

## Leggere il corpo come testo o byte {#estr-corpo-testo}
sintassi: corpo: String · corpo: Bytes
cosa: `String` legge il corpo come testo UTF-8 (400 se non lo è); `Bytes` lo legge grezzo, utile per file e formati non JSON.
cerca: string bytes corpo testo grezzo raw body utf-8 binario upload richiesta
livello: base
prova: esegui
vedi: axum.estr-ordine, axum.ricetta-limite-corpo

Come `Json`, anche `String` e `Bytes` consumano il corpo e vanno per ultimi. Il limite predefinito è 2 MB.

```rust
use axum::{Router, body::Body, http::Request, routing::post};
use tower::ServiceExt;

async fn riceve(corpo: String) {
    println!("{} caratteri", corpo.chars().count());
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/note", post(riceve));
    let richiesta = Request::post("/note").body(Body::from("Richiamare Anna domani")).unwrap();
    app.oneshot(richiesta).await.unwrap();
}
```

```uscita
22 caratteri
```

## Sapere quale rotta ha risposto {#estr-matchedpath}
sintassi: percorso: MatchedPath · percorso.as_str()
cosa: `MatchedPath` restituisce il modello della rotta (`/contatti/{id}`), non l’indirizzo reale. Ottimo per log e metriche senza valori variabili.
cerca: matchedpath originaluri modello rotta pattern log metriche percorso trovato
livello: avanzato
prova: esegui
vedi: axum.mw-trace

Per l’indirizzo reale e completo usa `OriginalUri`.

```rust
use axum::{Router, body::Body, extract::MatchedPath, http::Request, routing::get};
use tower::ServiceExt;

async fn mostra(percorso: MatchedPath) {
    println!("rotta: {}", percorso.as_str());
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/contatti/{id}", get(mostra));
    app.oneshot(Request::get("/contatti/42").body(Body::empty()).unwrap()).await.unwrap();
}
```

```uscita
rotta: /contatti/{id}
```
