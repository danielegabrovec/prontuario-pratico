---
catalogo: axum
titolo: Axum
descrizione: Framework web di Rust costruito su Tokio, Hyper e Tower: rotte, estrattori tipizzati e risposte come valori.
---

## Scheda

| Voce | Valore |
|---|---|
| Linguaggio | Rust (il linguaggio è nel catalogo `rust`), edizione 2024 |
| Base | Tokio per l’asincronia, Hyper per HTTP, Tower per i middleware |
| Aggiungere al progetto | `cargo add axum tokio --features tokio/full` |
| Eseguire il server | `cargo run` |
| Estensione dei file | `.rs` |
| Funzioni facoltative | `macros`, `ws`, `multipart`, `http2` (si attivano nel `Cargo.toml`) |
| Versione collaudata | 0.8 (i parametri di percorso si scrivono `/{id}`) |

## Fonti

- [Documentazione di Axum](https://docs.rs/axum/latest/axum/)
- [Esempi ufficiali](https://github.com/tokio-rs/axum/tree/main/examples)
- [Documentazione di tower-http](https://docs.rs/tower-http/latest/tower_http/)
- [Documentazione di Tower](https://docs.rs/tower/latest/tower/)
- [Tokio](https://tokio.rs/)
