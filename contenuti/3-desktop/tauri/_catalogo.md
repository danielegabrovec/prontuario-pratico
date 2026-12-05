---
catalogo: tauri
titolo: Tauri
descrizione: Framework per app desktop con interfaccia web e backend Rust: comandi, eventi, stato, finestre, plugin e permessi.
---

## Scheda

| Voce | Valore |
|---|---|
| Linguaggi | Rust per il backend, TypeScript o JavaScript per la pagina |
| Creare un progetto | `npm create tauri-app@latest` |
| Sviluppo | `npm run tauri dev` oppure `cargo tauri dev` |
| Pacchetto finale | `npm run tauri build` oppure `cargo tauri build` |
| Configurazione | `src-tauri/tauri.conf.json` e `src-tauri/capabilities/*.json` |
| Pacchetti | crate `tauri` (Rust) e `@tauri-apps/api` (JavaScript) |
| Versione collaudata | 2 (non 1: niente allowlist, i permessi sono in `capabilities`) |

## Fonti

- [Documentazione di Tauri 2](https://v2.tauri.app/)
- [Riferimento del crate tauri](https://docs.rs/tauri/latest/tauri/)
- [Riferimento dell’API JavaScript](https://v2.tauri.app/reference/javascript/api/)
- [Plugin ufficiali](https://v2.tauri.app/plugin/)
- [Permessi e capabilities](https://v2.tauri.app/security/capabilities/)
- [Repository di Tauri](https://github.com/tauri-apps/tauri)
