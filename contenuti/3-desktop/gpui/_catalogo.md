---
catalogo: gpui
titolo: GPUI
descrizione: Vista Rust a elementi, gestione dei clic, finestra, lettura dello stato e test GPUI, con confronto diretto con Slint.
---

## Scheda

| Voce | Valore |
|---|---|
| Ambiente | Rust 1.100.1, gpui e gpui_platform 0.3.0 |
| Avvio | `cargo run --locked -p vista-gpui -- --caso scarico` dalla radice del laboratorio |
| Verifica | `cargo test --locked -p vista-gpui` simula i clic nel backend di test. |
| Copertura | 20 confronti nel progetto più una scheda di avvio. Il riferimento API è parziale. |

## Fonti

- [Piattaforma di esecuzione](https://docs.rs/gpui_platform/0.3.0/gpui_platform/)
- [Documentazione di GPUI](https://docs.rs/gpui/latest/gpui/)
