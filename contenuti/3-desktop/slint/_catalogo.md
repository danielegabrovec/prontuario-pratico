---
catalogo: slint
titolo: Slint
descrizione: Toolkit per interfacce grafiche native con un linguaggio dichiarativo proprio (.slint) e codice di logica in Rust.
---

## Scheda

| Voce | Valore |
|---|---|
| Linguaggi | `.slint` per l’interfaccia, Rust per la logica |
| Dipendenza | crate `slint` (e `slint-build` in `[build-dependencies]` se l’interfaccia sta in file `.slint`) |
| Interfaccia nel codice | macro `slint::slint!{ … }` dentro un file `.rs` |
| Interfaccia in un file | `slint_build::compile("ui/app.slint")` in `build.rs`, poi `slint::include_modules!()` |
| Avvio | `cargo run` |
| Stili dei controlli | `fluent`, `material`, `cupertino`, `cosmic`, `qt`, `native` (si sceglie con `SLINT_STYLE` o nel `build.rs`) |
| Versione collaudata | 1.19 (nella macro serve `#[edition = "1.19"]`) |
| Esempi del libro | Il laboratorio Magazzino usa un file .slint separato e callback Rust. Gli esempi iniziali usano anche la macro `slint!`. |

## Fonti

- [Documentazione di Slint](https://docs.slint.dev/latest/docs/slint/)
- [Riferimento della libreria Rust](https://docs.slint.dev/latest/docs/rust/slint/)
- [Controlli standard (std-widgets)](https://docs.slint.dev/latest/docs/slint/reference/std-widgets/overview/)
- [Crate slint su docs.rs](https://docs.rs/slint/)
- [Repository di Slint](https://github.com/slint-ui/slint)
