---
argomento: websocket
titolo: WebSocket
intro: Connessioni bidirezionali con WebSocketUpgrade. Serve la funzione `ws` di axum, da attivare nel `Cargo.toml`.
---

## Accettare una connessione WebSocket {#ws-upgrade}
sintassi: ws.on_upgrade(|socket| async { … })
cosa: `WebSocketUpgrade` risponde alla richiesta di passaggio (HTTP 101) e `on_upgrade` consegna il `WebSocket` a una funzione asincrona che lo usa finché la connessione resta aperta.
cerca: websocket ws upgrade on_upgrade connessione socket handshake 101 tempo reale
concetto: rete.websocket
livello: base
vedi: axum.ws-eco, axum.ws-stato

Aggiungi la funzione: `axum = { version = "0.8", features = ["ws"] }`. Il gestore deve restituire la risposta di `on_upgrade`.

```rust
use axum::{Router, extract::ws::{WebSocket, WebSocketUpgrade}, response::Response, routing::get};
async fn ws_gestore(ws: WebSocketUpgrade) -> Response {
    ws.on_upgrade(connesso)
}

async fn connesso(mut socket: WebSocket) {
    let _ = socket.send("Benvenuto in rubrica".into()).await;
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/ws", get(ws_gestore));
    let listener = tokio::net::TcpListener::bind("127.0.0.1:3000").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}
```

## Rispondere a ogni messaggio {#ws-eco}
sintassi: while let Some(Ok(messaggio)) = socket.recv().await
cosa: `recv` restituisce `None` quando il client chiude. Il ciclo legge i messaggi uno per volta e risponde con `send`; se `send` fallisce il client se n’è andato.
cerca: recv send ciclo eco echo messaggi testo message text ricevere inviare chiusura
livello: base
vedi: axum.ws-upgrade, axum.ws-json, aspnet.ricetta-websocket

`Message::Text` contiene un `Utf8Bytes`: `as_str()` dà il testo. I messaggi Ping vengono risposti in automatico.

```rust
use axum::extract::ws::{Message, WebSocket};

async fn eco(mut socket: WebSocket) {
    while let Some(Ok(messaggio)) = socket.recv().await {
        if let Message::Text(testo) = messaggio {
            if socket.send(Message::text(format!("eco: {}", testo.as_str()))).await.is_err() {
                break;
            }
        }
    }
}
```

## Passare lo stato al gestore WebSocket {#ws-stato}
sintassi: ws.on_upgrade(move |socket| connesso(socket, stato))
cosa: Il gestore di `on_upgrade` non è un gestore Axum e non ha estrattori. Prendi lo stato prima, con `State`, e spostalo nella funzione con `move`.
cerca: websocket state stato on_upgrade move closure dati condivisi estrattori argomenti
livello: medio
vedi: axum.ws-upgrade, axum.estr-state

```rust
use axum::{Router, extract::{State, ws::{WebSocket, WebSocketUpgrade}}, response::Response, routing::get};

async fn ws_gestore(ws: WebSocketUpgrade, State(nome): State<String>) -> Response {
    ws.on_upgrade(move |socket| connesso(socket, nome))
}

async fn connesso(mut socket: WebSocket, nome: String) {
    let _ = socket.send(format!("Ciao da {nome}").into()).await;
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/ws", get(ws_gestore)).with_state("Rubrica".to_string());
    axum::serve(tokio::net::TcpListener::bind("127.0.0.1:3000").await.unwrap(), app).await.unwrap();
}
```

## Scambiare comandi in JSON {#ws-json}
sintassi: serde_json::from_str::<Tipo>(testo.as_str())
cosa: Ogni messaggio di testo può contenere un JSON: si legge con `serde_json` e si risponde con un altro messaggio. Un JSON sbagliato non chiude la connessione.
cerca: websocket json serde_json messaggio comando parse deserialize protocollo testo azione
livello: medio
vedi: axum.ws-eco

Definisci un `enum` con `#[serde(tag = "azione")]` quando i comandi sono diversi: ogni variante è un tipo di messaggio.

```rust
use axum::extract::ws::{Message, WebSocket};
use serde::Deserialize;
#[derive(Deserialize)]
struct Comando {
    azione: String,
}
async fn comandi(mut socket: WebSocket) {
    while let Some(Ok(Message::Text(testo))) = socket.recv().await {
        let risposta = match serde_json::from_str::<Comando>(testo.as_str()) {
            Ok(c) => format!("eseguo {}", c.azione),
            Err(e) => format!("comando non valido: {e}"),
        };
        socket.send(risposta.into()).await.ok();
    }
}
```

## Inviare lo stesso messaggio a tutti i client {#ws-broadcast}
sintassi: tokio::sync::broadcast::channel(capacità) · canale.subscribe() · socket.split()
cosa: Un canale `broadcast` copia ogni messaggio a tutti gli iscritti. `split` divide il socket in parte di invio e di ricezione, da usare in due task.
cerca: broadcast chat canale split stream sink futures sottoscrivere tutti client gruppo
livello: avanzato
vedi: axum.ws-stato, axum.stato-arc

Il `Sender` va nello stato dell’app (è `Clone`). Se un client è lento e il canale si riempie, `recv` restituisce `Lagged`: i messaggi vecchi sono persi.

```rust
use axum::extract::ws::{Message, WebSocket};
use futures::{SinkExt, StreamExt};
use tokio::sync::broadcast::Sender;
async fn partecipa(socket: WebSocket, canale: Sender<String>) {
    let (mut invio, mut ricezione) = socket.split();
    let mut ascolto = canale.subscribe();
    tokio::spawn(async move {
        while let Ok(testo) = ascolto.recv().await {
            if invio.send(Message::text(testo)).await.is_err() { break; }
        }
    });
    while let Some(Ok(Message::Text(testo))) = ricezione.next().await {
        let _ = canale.send(testo.as_str().to_string());
    }
}
```

## Chiudere la connessione con un codice {#ws-chiusura}
sintassi: Message::Close(Some(CloseFrame { code, reason }))
cosa: Per chiudere con garbo manda un messaggio `Close` con un codice (`close_code::NORMAL` è 1000) e un motivo. Il client risponde con il suo e la connessione si chiude.
cerca: close closeframe close_code chiudere disconnettere codice 1000 motivo terminare websocket
livello: avanzato
vedi: axum.ws-eco

Lasciare cadere il `WebSocket` chiude senza avvisare: meglio il messaggio `Close` quando il server decide di chiudere.

```rust
use axum::extract::ws::{CloseFrame, Message, WebSocket, close_code};

async fn saluta_e_chiudi(mut socket: WebSocket) {
    let chiusura = CloseFrame { code: close_code::NORMAL, reason: "arrivederci".into() };
    let _ = socket.send(Message::Close(Some(chiusura))).await;
}
```
