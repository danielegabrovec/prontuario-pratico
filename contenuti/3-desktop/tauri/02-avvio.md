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

## Capire le cartelle di un progetto Tauri {#struttura}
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

## Usare lib.rs con run() e un main.rs sottile {#lib-run}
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

## Scrivere un tauri.conf.json minimo {#tauri-conf}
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

## Scrivere il Cargo.toml di un’app Tauri {#cargo-toml}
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

## Installare la riga di comando di Tauri {#cli-cargo}
sintassi: cargo install tauri-cli --version "^2"
cosa: `cargo tauri` è la versione Rust della stessa riga di comando di `npm run tauri`: serve se il progetto non usa Node. Con `cargo tauri init` aggiungi Tauri a un progetto esistente.
cerca: cargo install tauri-cli cargo tauri init cli senza node installare strumento
concetto: build.installa-strumento
livello: medio
prova: fermo
vedi: tauri.crea-progetto, tauri.dev

```bash
cargo install tauri-cli --version "^2" --locked
cargo tauri init
cargo tauri dev
```

## Controllare l’ambiente con tauri info {#tauri-info}
sintassi: npm run tauri info
cosa: Stampa le versioni di Rust, Node, WebView2, `tauri` e dei plugin e segnala ciò che manca. Incollane il risultato quando chiedi aiuto per un errore di compilazione.
cerca: tauri info diagnosi ambiente versioni webview2 rustc node prerequisiti errore build segnalazione
concetto: debug.ispeziona
livello: base
prova: fermo
vedi: tauri.dev

```bash
npm run tauri info
```

## Attivare le funzioni opzionali del crate tauri {#feature-crate}
sintassi: tauri = { version = "2", features = ["tray-icon", "devtools"] }
cosa: Alcune parti di `tauri` si attivano solo con una feature: `tray-icon` (tray), `devtools` (ispettore in release), `protocol-asset` (file locali), `image-png` e `image-ico`.
cerca: features Cargo.toml tray-icon devtools protocol-asset image-png image-ico unstable compile error feature
livello: medio
prova: sintassi
vedi: tauri.tray-cargo, tauri.asset-protocol

Se la configurazione dichiara qualcosa che richiede una feature, `tauri-build` si ferma con un errore che la nomina.

```toml
[dependencies]
tauri = { version = "2", features = ["tray-icon", "devtools", "protocol-asset", "image-png"] }
```

## Cambiare la configurazione per ogni sistema {#conf-piattaforma}
sintassi: tauri.windows.conf.json · --config percorso.json
cosa: Accanto a `tauri.conf.json` puoi creare `tauri.windows.conf.json`, `tauri.macos.conf.json` o `tauri.linux.conf.json`: sono uniti alla base solo su quel sistema. `--config` ne unisce uno in più.
cerca: tauri.windows.conf.json tauri.linux.conf.json macos config piattaforma unire merge --config override configurazione
concetto: build.configurazione
livello: medio
prova: sintassi
vedi: tauri.tauri-conf, tauri.bundle-targets

```json
{
  "bundle": {
    "targets": ["nsis"],
    "windows": { "webviewInstallMode": { "type": "embedBootstrapper" } }
  }
}
```

## Leggere le informazioni sull’app dal Rust {#info-app-rust}
sintassi: app.package_info() · app.config() · tauri::is_dev()
cosa: `package_info` dà nome e versione dell’app, `config` l’intera configurazione (identificatore compreso) e `is_dev` dice se l’app gira in sviluppo.
cerca: package_info config identifier version name is_dev PackageInfo versione app nome sviluppo produzione
livello: base
vedi: tauri.info-app-ts, tauri.versione, tauri.comando-app-handle

```rust
// src-tauri/src/lib.rs
use tauri::AppHandle;

#[tauri::command]
fn descrizione_app(app: AppHandle) -> String {
    let pacchetto = app.package_info();
    format!(
        "{} {} ({}), sviluppo: {}",
        pacchetto.name,
        pacchetto.version,
        app.config().identifier,
        tauri::is_dev()
    )
}
```

## Chiudere o riavviare l’app dal Rust {#app-esci-rust}
sintassi: app.exit(codice) · app.restart()
cosa: `exit` termina l’app con un codice di uscita e chiude tutte le finestre; `restart` la rilancia con gli stessi argomenti. Entrambe passano da `RunEvent::ExitRequested`.
cerca: exit restart AppHandle chiudere riavviare uscire applicazione codice uscita ExitRequested
concetto: processo.esci
livello: base
vedi: tauri.comando-app-handle, tauri.processo-riavvia-ts

```rust
// src-tauri/src/lib.rs
use tauri::AppHandle;

#[tauri::command]
fn chiudi_app(app: AppHandle) {
    app.exit(0);
}

#[tauri::command]
fn riavvia_app(app: AppHandle) {
    app.restart();
}
```

## Reagire agli eventi dell’applicazione {#run-eventi-rust}
sintassi: Builder::build(contesto)?.run(|app, evento| …)
cosa: Con `build` al posto di `run` ottieni l’`App` e passi una closure che riceve i `RunEvent`: `Ready`, `ExitRequested`, `Exit`, `WindowEvent`. Con `api.prevent_exit()` l’app resta viva senza finestre.
cerca: RunEvent ExitRequested prevent_exit Builder build App run closure Ready Exit senza finestre
livello: medio
vedi: tauri.finestra-nascondi-rust, tauri.ricetta-tray

L’uscita richiesta con `app.exit` ha un codice (`Some`): lasciala passare, altrimenti l’app non si chiude più.

```rust
// src-tauri/src/lib.rs
use tauri::RunEvent;

pub fn run() {
    let app = tauri::Builder::default()
        .build(tauri::generate_context!())
        .expect("impossibile costruire l'app");
    app.run(|_app, evento| {
        if let RunEvent::ExitRequested { code: None, api, .. } = evento {
            api.prevent_exit();
        }
    });
}
```

## Scrivere codice diverso per desktop e mobile {#cfg-desktop-rust}
sintassi: #[cfg(desktop)] · #[cfg(mobile)]
cosa: `tauri` definisce gli attributi `desktop` e `mobile`: servono per registrare solo sui computer i plugin che non esistono su Android e iOS (tray, scorciatoie globali, istanza singola).
cerca: cfg desktop mobile plugin solo desktop android ios compilazione condizionale target_os windows
livello: medio
vedi: tauri.lib-run, tauri.capability-piattaforme

```rust
// src-tauri/src/lib.rs
pub fn run() {
    let mut app = tauri::Builder::default();
    #[cfg(desktop)]
    {
        app = app.plugin(tauri_plugin_single_instance::init(|_app, _args, _cwd| {}));
    }
    app.run(tauri::generate_context!())
        .expect("impossibile avviare l'app");
}
```

## Leggere nome e versione dell’app dalla pagina {#info-app-ts}
sintassi: getName() · getVersion() · getTauriVersion()
cosa: Il modulo `app` dell’API JavaScript restituisce nome, versione dell’app (da `tauri.conf.json`) e versione di Tauri: servono per una finestra «Informazioni» o per l’assistenza.
cerca: getVersion getName getTauriVersion getIdentifier versione app nome app about informazioni @tauri-apps/api/app frontend
livello: base
vedi: tauri.info-app-rust, tauri.versione

Sono funzioni asincrone e, con `core:default`, i permessi `core:app:allow-name` e `core:app:allow-version` sono già attivi.

```ts
// src/main.ts
import { getName, getTauriVersion, getVersion } from '@tauri-apps/api/app'

const nome = await getName()
const versione = await getVersion()
console.log(`${nome} ${versione} (Tauri ${await getTauriVersion()})`)
```
