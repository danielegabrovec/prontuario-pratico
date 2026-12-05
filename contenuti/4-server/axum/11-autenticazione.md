---
argomento: autenticazione
titolo: Autenticazione
intro: Token Bearer, risposte 401 e 403, rotte protette, chiavi API e cookie. Qui il controllo del token è di prova: in un’app vera verifichi una firma o cerchi la sessione.
---

## Leggere un token Bearer con un estrattore {#auth-bearer}
sintassi: impl FromRequestParts<S> for Token · Authorization: Bearer <token>
cosa: Un estrattore proprio legge `Authorization: Bearer …`, toglie il prefisso e rifiuta con 401 se manca. I gestori che lo chiedono sono protetti per costruzione.
cerca: bearer token authorization intestazione estrattore jwt api accesso strip_prefix 401
concetto: rete.verifica-token
livello: base
prova: esegui
vedi: axum.auth-401, axum.estr-personalizzato, axum.estr-typedheader, aspnet.auth-jwt-configura

Questo esempio non controlla che il token sia valido: leggilo e poi confrontalo con la tua fonte (database, firma JWT).

```rust
use axum::{Router, body::Body, extract::FromRequestParts, http::{Request, StatusCode, header::AUTHORIZATION, request::Parts}, routing::get};
use tower::ServiceExt;
struct Token(String);
impl<S: Send + Sync> FromRequestParts<S> for Token {
    type Rejection = StatusCode;
    async fn from_request_parts(parti: &mut Parts, _: &S) -> Result<Self, StatusCode> {
        let valore = parti.headers.get(AUTHORIZATION).and_then(|v| v.to_str().ok());
        valore.and_then(|v| v.strip_prefix("Bearer ")).map(|t| Token(t.to_string())).ok_or(StatusCode::UNAUTHORIZED)
    }
}
#[tokio::main]
async fn main() {
    let app = Router::new().route("/", get(|Token(t): Token| async move { println!("token {t}") }));
    app.oneshot(Request::get("/").header(AUTHORIZATION, "Bearer abc123").body(Body::empty()).unwrap()).await.unwrap();
}
```

```uscita
token abc123
```

## Rispondere 401 con WWW-Authenticate {#auth-401}
sintassi: (StatusCode::UNAUTHORIZED, [(WWW_AUTHENTICATE, "Bearer")], corpo)
cosa: Un 401 corretto dice anche come autenticarsi, con l’intestazione `WWW-Authenticate`. Metti la risposta in un tipo che implementa `IntoResponse` e usalo come rifiuto.
cerca: 401 unauthorized www-authenticate rifiuto rejection autenticazione risposta intestazione bearer
livello: base
prova: esegui
vedi: axum.auth-bearer, axum.auth-ruolo

401 significa «non so chi sei»; 403 significa «so chi sei, ma non puoi».

```rust
use axum::{http::{StatusCode, header::WWW_AUTHENTICATE}, response::{IntoResponse, Response}};
struct NonAutenticato;
impl IntoResponse for NonAutenticato {
    fn into_response(self) -> Response {
        (StatusCode::UNAUTHORIZED, [(WWW_AUTHENTICATE, "Bearer")], "token mancante o non valido").into_response()
    }
}
fn main() {
    let risposta = NonAutenticato.into_response();
    println!("{} {:?}", risposta.status(), risposta.headers()[WWW_AUTHENTICATE]);
}
```

```uscita
401 Unauthorized "Bearer"
```

## Proteggere un gruppo di rotte con un middleware {#auth-route-layer}
sintassi: Router::new().route(…).route_layer(middleware::from_fn(controlla)).merge(…)
cosa: Le rotte private stanno in un router a parte con `route_layer`; si uniscono con `merge` a quelle pubbliche, che non vengono toccate.
cerca: route_layer merge rotte private pubbliche middleware protezione gruppo autenticazione from_fn
concetto: rete.verifica-token
livello: medio
prova: esegui
vedi: axum.mw-route-layer, axum.rotte-merge

Con `route_layer` un percorso inesistente risponde 404 e non 401: da fuori non si capisce quali rotte private esistono.

```rust
use axum::{Router, body::Body, extract::Request, http::{StatusCode, header::AUTHORIZATION}, middleware::{self, Next}, response::Response, routing::get};
use tower::ServiceExt;
async fn controlla(r: Request, prossimo: Next) -> Result<Response, StatusCode> {
    let valido = r.headers().get(AUTHORIZATION).is_some_and(|v| v == "Bearer segreto123");
    if valido { Ok(prossimo.run(r).await) } else { Err(StatusCode::UNAUTHORIZED) }
}
#[tokio::main]
async fn main() {
    let privato = Router::new().route("/privato", get(|| async { "dati" })).route_layer(middleware::from_fn(controlla));
    let app = Router::new().route("/", get(|| async { "pubblico" })).merge(privato);
    for token in ["", "Bearer segreto123"] {
        let richiesta = Request::get("/privato").header(AUTHORIZATION, token).body(Body::empty()).unwrap();
        println!("{}", app.clone().oneshot(richiesta).await.unwrap().status());
    }
}
```

```uscita
401 Unauthorized
200 OK
```

## Limitare una rotta agli amministratori {#auth-ruolo}
sintassi: Extension(ruolo): Extension<Ruolo> · StatusCode::FORBIDDEN
cosa: Il middleware di autenticazione mette il ruolo nelle `extensions`; il gestore lo legge e risponde 403 se il ruolo è insufficiente.
cerca: ruolo admin autorizzazione 403 forbidden permessi extension amministratore controllo accesso
livello: medio
prova: esegui
vedi: axum.auth-401, axum.mw-extensions

Controlla il ruolo nel gestore o in un estrattore, non solo nell’interfaccia: nascondere un pulsante non protegge niente.

```rust
use axum::{Extension, http::StatusCode};
#[derive(PartialEq)]
enum Ruolo {
    Utente,
    Admin,
}
async fn elimina(Extension(ruolo): Extension<Ruolo>) -> StatusCode {
    if ruolo == Ruolo::Admin { StatusCode::NO_CONTENT } else { StatusCode::FORBIDDEN }
}
#[tokio::main]
async fn main() {
    println!("{}", elimina(Extension(Ruolo::Utente)).await);
    println!("{}", elimina(Extension(Ruolo::Admin)).await);
}
```

```uscita
403 Forbidden
204 No Content
```

## Leggere un cookie dalla richiesta {#auth-cookie}
sintassi: intestazioni.get(COOKIE) · coppia.strip_prefix("nome=")
cosa: Il browser manda tutti i cookie in una sola intestazione `Cookie: a=1; b=2`. Una piccola funzione la divide e cerca il nome che ti serve.
cerca: cookie sessione header cookie jar sessione parse set-cookie browser nome valore
concetto: rete.cookie
livello: medio
prova: esegui
vedi: axum.estr-headermap, axum.risp-intestazioni

Per scrivere, firmare o cifrare i cookie in modo sicuro usa `CookieJar` del crate `axum-extra` (funzione `cookie`): evita di farlo a mano.

```rust
use axum::http::{HeaderMap, header::COOKIE};

fn leggi_cookie<'a>(intestazioni: &'a HeaderMap, nome: &str) -> Option<&'a str> {
    let cookie = intestazioni.get(COOKIE)?.to_str().ok()?;
    cookie.split("; ").find_map(|coppia| coppia.strip_prefix(nome)?.strip_prefix('='))
}

fn main() {
    let mut intestazioni = HeaderMap::new();
    intestazioni.insert(COOKIE, "tema=scuro; sessione=abc123".parse().unwrap());
    println!("{:?}", leggi_cookie(&intestazioni, "sessione"));
}
```

```uscita
Some("abc123")
```

## Verificare una chiave API in un’intestazione {#auth-chiave-api}
sintassi: impl FromRequestParts<Stato> for ChiaveValida
cosa: Un estrattore può leggere anche lo stato dell’app: qui confronta l’intestazione `X-Api-Key` con la chiave configurata e risponde 401 se non coincide.
cerca: api key chiave x-api-key estrattore stato confronto segreto intestazione servizio server-to-server
livello: avanzato
prova: esegui
vedi: axum.auth-bearer, axum.stato-with-state, aspnet.auth-api-key

Per confrontare segreti veri usa un confronto a tempo costante (crate `subtle`): `==` si ferma al primo byte diverso.

```rust
use axum::{Router, body::Body, extract::FromRequestParts, http::{Request, StatusCode, request::Parts}, routing::get};
use tower::ServiceExt;
struct ChiaveValida;
impl FromRequestParts<&'static str> for ChiaveValida {
    type Rejection = StatusCode;
    async fn from_request_parts(parti: &mut Parts, chiave: &&'static str) -> Result<Self, StatusCode> {
        parti.headers.get("x-api-key").filter(|v| **v == *chiave).map(|_| ChiaveValida).ok_or(StatusCode::UNAUTHORIZED)
    }
}
#[tokio::main]
async fn main() {
    let app = Router::new().route("/", get(|_: ChiaveValida| async { "ok" })).with_state("segreta");
    println!("{}", app.oneshot(Request::get("/").body(Body::empty()).unwrap()).await.unwrap().status());
}
```

```uscita
401 Unauthorized
```
