---
argomento: avvio
titolo: Avvio e struttura del progetto
intro: Creare il progetto, capire le cartelle, avviare l’app in sviluppo e configurare la finestra.
---

## Creare un progetto Tauri {#crea-progetto}
sintassi: npm create tauri-app@latest
cosa: La procedura guidata chiede nome, identificatore, linguaggio del frontend e modello (Vanilla, React, Vue, Svelte…) e crea l’intero progetto.
cerca: create-tauri-app nuovo progetto scaffold template iniziale inizializzare
concetto: build.crea-progetto
livello: base
prova: fermo
vedi: tauri.struttura, tauri.dev

Servono Node.js e la toolchain Rust (`rustup`); su Windows anche gli strumenti di compilazione C++ di Visual Studio e WebView2, già presente in Windows 11.

```bash
npm create tauri-app@latest rubrica
cd rubrica
npm install
```

## Cartelle di un progetto Tauri {#struttura}
cosa: Il frontend sta nella radice, tutto il codice Rust e la configurazione stanno in `src-tauri/`.
cerca: src-tauri cartelle struttura progetto lib.rs main.rs capabilities icons
livello: base
prova: doc
vedi: tauri.tauri-conf, tauri.lib-run

`main.rs` chiama solo `run()`: il vero codice sta in `lib.rs`, così la stessa app funziona anche su mobile.

```text
rubrica/
├─ src/                    pagina web (frontend)
├─ package.json
└─ src-tauri/
   ├─ Cargo.toml
   ├─ build.rs
   ├─ tauri.conf.json      configurazione dell’app
   ├─ capabilities/        permessi per finestre e plugin
   ├─ icons/
   └─ src/
      ├─ main.rs           punto di ingresso
      └─ lib.rs            Builder, comandi, plugin
```

## Avviare l’app in sviluppo {#dev}
sintassi: npm run tauri dev
cosa: Compila il Rust, avvia il server del frontend e apre la finestra; ogni modifica ricarica la pagina o ricompila il backend.
cerca: tauri dev cargo tauri dev hot reload sviluppo avviare finestra watch
concetto: web.server-sviluppo
livello: base
prova: fermo
vedi: tauri.frontend-vite, tauri.build-app

La prima compilazione dura qualche minuto; le successive sono incrementali.

```bash
npm run tauri dev
# oppure, con la CLI di Cargo:
cargo tauri dev
```

## Avviare l’app dal Rust {#builder-run}
sintassi: tauri::Builder::default().run(tauri::generate_context!())
cosa: `Builder` configura l’app; `generate_context!` legge `tauri.conf.json` a compilazione; `run` apre le finestre e resta in ascolto.
cerca: Builder default generate_context main punto ingresso expect avviare
concetto: avvio.punto-ingresso
livello: base
vedi: tauri.lib-run, tauri.setup-hook

```rust
// src-tauri/src/main.rs
fn main() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("impossibile avviare l'app");
}
```

## lib.rs con run() e main.rs sottile {#lib-run}
sintassi: pub fn run()
cosa: Il modello ufficiale mette `Builder` in `run()` dentro `lib.rs`; `main.rs` la chiama. L’attributo `mobile_entry_point` serve solo per Android e iOS.
cerca: lib.rs run mobile_entry_point main.rs crate-type app_lib struttura modello
livello: medio
vedi: tauri.builder-run, tauri.cargo-toml

In `main.rs` scrivi `fn main() { rubrica_lib::run() }`, con il nome dato a `[lib]` in `Cargo.toml`.

```rust
// src-tauri/src/lib.rs
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("impossibile avviare l'app");
}
```

## Eseguire codice all’avvio con setup {#setup-hook}
sintassi: Builder::setup(|app| { …; Ok(()) })
cosa: La chiusura riceve `&mut App` all’avvio, prima che parta il ciclo degli eventi: serve per creare stato, aprire finestre o leggere cartelle. Se restituisce `Err`, l’app non parte.
cerca: setup hook inizializzazione avvio App closure package_info
livello: base
vedi: tauri.stato-manage, tauri.finestra-builder

```rust
// src-tauri/src/main.rs
fn main() {
    tauri::Builder::default()
        .setup(|app| {
            let info = app.package_info();
            println!("{} versione {}", info.name, info.version);
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("impossibile avviare l'app");
}
```

## tauri.conf.json minimo {#tauri-conf}
sintassi: src-tauri/tauri.conf.json
cosa: Il file dichiara nome, versione, identificatore univoco, finestre iniziali, cartella del frontend e opzioni del pacchetto finale.
cerca: tauri.conf.json configurazione productName identifier windows bundle schema
concetto: build.configurazione
livello: base
prova: sintassi
vedi: tauri.frontend-vite, tauri.finestre-config

L’identificatore (`it.example.rubrica`) deve essere unico e non può finire con `.app`.

```json
{
  "$schema": "https://schema.tauri.app/config/2",
  "productName": "rubrica",
  "version": "0.1.0",
  "identifier": "it.example.rubrica",
  "build": { "frontendDist": "../dist" },
  "app": {
    "windows": [{ "title": "Rubrica", "width": 900, "height": 600 }]
  },
  "bundle": { "active": true, "icon": ["icons/icon.ico", "icons/icon.png"] }
}
```

## Collegare un frontend con Vite {#frontend-vite}
sintassi: build.devUrl, build.frontendDist
cosa: In sviluppo la finestra carica `devUrl`; nel pacchetto finale usa i file di `frontendDist`. I due comandi lanciano il server di Vite e la build.
cerca: vite devUrl frontendDist beforeDevCommand beforeBuildCommand localhost 5173
concetto: web.avvio-app
livello: base
prova: sintassi
vedi: tauri.tauri-conf, tauri.dev

Il percorso di `frontendDist` è relativo a `src-tauri/`, quindi di solito comincia con `../`.

```json
{
  "build": {
    "beforeDevCommand": "npm run dev",
    "devUrl": "http://localhost:5173",
    "beforeBuildCommand": "npm run build",
    "frontendDist": "../dist"
  }
}
```

## Cargo.toml di un’app Tauri {#cargo-toml}
sintassi: [dependencies] tauri = { version = "2" }
cosa: Servono il crate `tauri`, `tauri-build` come dipendenza di compilazione e `serde` per i dati dei comandi. `[lib]` con tre `crate-type` abilita anche il mobile.
cerca: Cargo.toml dipendenze tauri-build serde crate-type cdylib staticlib rlib
concetto: build.aggiungi-dipendenza
livello: medio
prova: sintassi
vedi: tauri.lib-run

```toml
# src-tauri/Cargo.toml
[package]
name = "rubrica"
edition = "2024"

[lib]
name = "rubrica_lib"
crate-type = ["staticlib", "cdylib", "rlib"]

[build-dependencies]
tauri-build = { version = "2", features = [] }

[dependencies]
tauri = { version = "2", features = [] }
serde = { version = "1", features = ["derive"] }
```

## Nascondere la console su Windows {#nascondi-console}
sintassi: #![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
cosa: Nelle build di rilascio evita che Windows apra una finestra di terminale dietro l’app. In sviluppo la console resta utile per i messaggi.
cerca: windows_subsystem console nera terminale release nascondere cfg_attr debug_assertions
concetto: build.nascondi-console
livello: base
vedi: tauri.builder-run, tauri.build-app

L’attributo va in cima a `main.rs`, prima di qualsiasi altro elemento.

```rust
// src-tauri/src/main.rs
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("impossibile avviare l'app");
}
```

## Aprire gli strumenti di sviluppo {#devtools}
sintassi: finestra.open_devtools()
cosa: Apre l’ispettore della pagina (console, rete, elementi) dal Rust; nelle build di rilascio è disponibile solo con la funzione `devtools` di `tauri`.
cerca: devtools ispettore console debug F12 open_devtools webview
livello: medio
vedi: tauri.dev

Nelle build di sviluppo il clic destro sulla pagina offre già «Inspect».

```rust
// src-tauri/src/main.rs
use tauri::Manager;

fn main() {
    tauri::Builder::default()
        .setup(|app| {
            #[cfg(debug_assertions)]
            app.get_webview_window("main").unwrap().open_devtools();
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("impossibile avviare l'app");
}
```
