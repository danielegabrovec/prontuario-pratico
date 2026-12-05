---
argomento: avvio
titolo: Avvio del server
intro: Dipendenze, Router, porta, runtime Tokio e chiusura ordinata del server.
---

## Aggiungere Axum al progetto {#cargo-dipendenze}
sintassi: cargo add axum tokio --features tokio/full
cosa: Axum da solo non è completo: serve Tokio per eseguire il codice asincrono; `serde` e `serde_json` servono per il JSON.
cerca: cargo toml dependencies installare crate tokio serde dipendenze versione
concetto: build.aggiungi-dipendenza
livello: base
prova: sintassi
vedi: axum.router-minimo

Per i WebSocket attiva la funzione `ws`: `axum = { version = "0.8", features = ["ws"] }`.

```toml
[dependencies]
axum = "0.8"
tokio = { version = "1", features = ["full"] }
serde = { version = "1", features = ["derive"] }
serde_json = "1"
```

## Avviare un server minimo {#router-minimo}
sintassi: axum::serve(listener, app).await
cosa: Un `Router` con una rotta, un `TcpListener` che apre la porta e `axum::serve` che accetta le richieste.
cerca: hello world primo server router listener bind porta 3000 avviare minimo
concetto: rete.server
livello: base
vedi: axum.serve-prova, axum.indirizzo-porta

Nessun `listen` come in Express: l’ascolto lo apre `TcpListener::bind`, poi lo passi a `serve`.

```rust
use axum::{Router, routing::get};

async fn saluta() -> &'static str {
    "Rubrica attiva"
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/", get(saluta));
    let listener = tokio::net::TcpListener::bind("127.0.0.1:3000").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}
```

## Provare il server con una richiesta {#serve-prova}
sintassi: tokio::spawn(async move { axum::serve(listener, app).await })
cosa: Il server gira in un task a parte; il programma gli manda una richiesta HTTP vera su una porta libera (porta 0) e stampa la risposta.
cerca: spawn task richiesta tcp porta zero local_addr provare verificare risposta
livello: medio
prova: esegui
vedi: axum.router-minimo, axum.test-oneshot, axum.ricetta-server-reale

Con la porta 0 il sistema sceglie una porta libera: `local_addr` dice quale.

```rust
use axum::{Router, routing::get};
use tokio::{io::{AsyncReadExt, AsyncWriteExt}, net::{TcpListener, TcpStream}};
#[tokio::main]
async fn main() {
    let app = Router::new().route("/", get(|| async { "Rubrica attiva" }));
    let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
    let indirizzo = listener.local_addr().unwrap();
    tokio::spawn(async move { axum::serve(listener, app).await.unwrap() });
    let mut flusso = TcpStream::connect(indirizzo).await.unwrap();
    flusso.write_all(b"GET / HTTP/1.1\r\nHost: x\r\nConnection: close\r\n\r\n").await.unwrap();
    let mut risposta = String::new();
    flusso.read_to_string(&mut risposta).await.unwrap();
    println!("{}", risposta.lines().last().unwrap());
}
```

```uscita
Rubrica attiva
```

## Scegliere indirizzo e porta {#indirizzo-porta}
sintassi: TcpListener::bind("0.0.0.0:3000")
cosa: `127.0.0.1` accetta solo connessioni dal tuo computer, `0.0.0.0` anche dalla rete. La porta si può leggere da una variabile d’ambiente.
cerca: bind 0.0.0.0 127.0.0.1 localhost PORT env variabile ambiente docker rete
livello: base
vedi: axum.router-minimo, docker.rete-porte-loopback

In un contenitore Docker devi ascoltare su `0.0.0.0`, altrimenti da fuori non arriva niente.

```rust
use axum::{Router, routing::get};

#[tokio::main]
async fn main() {
    let app = Router::new().route("/", get(|| async { "ok" }));
    let porta = std::env::var("PORT").unwrap_or_else(|_| "3000".into());
    let listener = tokio::net::TcpListener::bind(format!("0.0.0.0:{porta}")).await.unwrap();
    println!("in ascolto su {}", listener.local_addr().unwrap());
    axum::serve(listener, app).await.unwrap();
}
```

## Scegliere il tipo di runtime Tokio {#main-async}
sintassi: #[tokio::main(flavor = "multi_thread", worker_threads = 4)]
cosa: `#[tokio::main]` trasforma `main` in una funzione asincrona e crea il runtime. Con `current_thread` il server usa un solo thread.
cerca: tokio::main runtime async main flavor current_thread worker_threads thread asincrono
livello: base
vedi: axum.router-minimo, tokio.flavor-multi-thread, tokio.flavor-un-thread

Il predefinito è `multi_thread` con un thread per ogni core: va bene per quasi tutti i server.

```rust
use axum::{Router, routing::get};

#[tokio::main(flavor = "multi_thread", worker_threads = 4)]
async fn main() {
    let app = Router::new().route("/", get(|| async { "ciao" }));
    let listener = tokio::net::TcpListener::bind("127.0.0.1:3000").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}
```

## Chiudere il server senza troncare le richieste {#arresto-ordinato}
sintassi: axum::serve(listener, app).with_graceful_shutdown(futuro)
cosa: Quando il futuro passato termina, il server smette di accettare nuove connessioni e finisce quelle in corso.
cerca: graceful shutdown arresto ordinato chiudere fermare server ctrl-c segnale oneshot
livello: medio
prova: esegui
vedi: axum.ricetta-ctrlc, tokio.spegni-ctrl-c

Di solito il futuro è `tokio::signal::ctrl_c()`; qui un canale `oneshot` rende l’esempio ripetibile.

```rust
use axum::{Router, routing::get};
use tokio::{net::TcpListener, sync::oneshot};

#[tokio::main]
async fn main() {
    let app = Router::new().route("/", get(|| async { "ok" }));
    let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
    let (ferma, attendi) = oneshot::channel::<()>();
    let chiusura = async { attendi.await.ok(); };
    let server = axum::serve(listener, app).with_graceful_shutdown(chiusura);
    ferma.send(()).unwrap();
    server.await.unwrap();
    println!("server chiuso");
}
```

```uscita
server chiuso
```

## Attivare i log con tracing {#avvio-tracing}
sintassi: tracing_subscriber::fmt::init()
cosa: Axum e Tower scrivono i log tramite `tracing`; senza un sottoscrittore non vedi niente. `fmt::init()` stampa sul terminale.
cerca: tracing subscriber log info debug RUST_LOG env-filter stampa messaggi
concetto: debug.log-livelli
livello: base
vedi: axum.mw-trace

Il livello si sceglie con la variabile `RUST_LOG`, per esempio `RUST_LOG=debug cargo run`: serve la funzione `env-filter` di `tracing-subscriber`.

```rust
use axum::{Router, routing::get};

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt::init();
    let app = Router::new().route("/", get(|| async { "ok" }));
    let listener = tokio::net::TcpListener::bind("127.0.0.1:3000").await.unwrap();
    tracing::info!("in ascolto su {}", listener.local_addr().unwrap());
    axum::serve(listener, app).await.unwrap();
}
```
