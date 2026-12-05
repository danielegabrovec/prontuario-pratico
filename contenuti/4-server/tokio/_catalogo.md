---
catalogo: tokio
titolo: Tokio
descrizione: Il runtime asincrono di Rust: task, timer, canali, file, rete e processi, con async e await.
---

## Scheda

| Voce | Valore |
|---|---|
| Linguaggio | Rust (il linguaggio è nel catalogo `rust`) |
| Che cos’è | runtime che esegue le funzioni `async` su un insieme di thread |
| Dipendenza | `tokio = { version = "1", features = ["full"] }` in `Cargo.toml` |
| Punto di ingresso | `#[tokio::main] async fn main()` |
| Eseguire | `cargo run` |
| Pacchetti collegati | `tokio-util` (CancellationToken), `tokio-stream`, `futures` |
| Versione collaudata | Tokio 1.54, Rust 1.100 (edizione 2024) |

## Fonti

- [Documentazione di Tokio](https://docs.rs/tokio/latest/tokio/)
- [Tutorial ufficiale di Tokio](https://tokio.rs/tokio/tutorial)
- [Libreria tokio-util](https://docs.rs/tokio-util/latest/tokio_util/)
