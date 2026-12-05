---
argomento: test-diagnosi
titolo: Test e diagnosi
intro: Provare comandi e pagina senza aprire l’app, simulare Tauri nei test e capire che cosa è andato storto.
---

## Provare un comando come una funzione normale {#test-comando-diretto}
sintassi: assert_eq!(nome_comando(argomenti), atteso)
cosa: L’attributo `#[tauri::command]` lascia la funzione utilizzabile come le altre: per la logica che non usa `State` o `AppHandle` serve un test normale, senza app né finestra.
cerca: test unitario comando cargo test assert_eq funzione command senza app logica pura
concetto: test.uguale
livello: base
vedi: tauri.test-app-finta-rust, tauri.test-ipc-rust

Tieni la logica in funzioni semplici e usa il comando solo come involucro: si prova meglio.

```rust
// src-tauri/src/lib.rs
#[tauri::command]
fn saluta(nome: &str) -> String {
    format!("Ciao, {nome}!")
}

fn main() {
    assert_eq!(saluta("Anna"), "Ciao, Anna!");
    println!("comando provato");
}
```

## Creare un’app finta per i test {#test-app-finta-rust}
sintassi: tauri::test::mock_builder().build(mock_context(noop_assets()))
cosa: Con la feature `test` di `tauri`, `mock_builder` costruisce un’app che usa un runtime finto: nessuna finestra vera e nessun WebView, ma comandi, stato ed eventi funzionano come nell’app reale.
cerca: tauri::test mock_builder mock_context noop_assets MockRuntime feature test app finta WebviewWindowBuilder
concetto: test.finto
livello: avanzato
vedi: tauri.test-ipc-rust, tauri.comando-generico

Nel `Cargo.toml` serve `tauri = { version = "2", features = ["test"] }` tra le `dev-dependencies`.

```rust
use tauri::test::{mock_builder, mock_context, noop_assets};
use tauri::WebviewWindowBuilder;
#[tauri::command]
fn ping() -> &'static str {
    "pong"
}

fn main() {
    let app = mock_builder()
        .invoke_handler(tauri::generate_handler![ping])
        .build(mock_context(noop_assets()))
        .unwrap();
    let finestra = WebviewWindowBuilder::new(&app, "main", Default::default()).build();
    println!("{}", finestra.is_ok());
}
```

## Chiamare un comando nell’app finta {#test-ipc-rust}
sintassi: tauri::test::assert_ipc_response(&finestra, richiesta, Ok(atteso))
cosa: `assert_ipc_response` manda una richiesta IPC alla finestra finta e controlla la risposta; `get_ipc_response` restituisce il risultato da esaminare. `InvokeRequest` descrive comando e argomenti.
cerca: assert_ipc_response get_ipc_response InvokeRequest InvokeBody CallbackFn INVOKE_KEY test ipc risposta comando
concetto: test.uguale
livello: avanzato
vedi: tauri.test-app-finta-rust

```rust
use tauri::test::{assert_ipc_response, MockRuntime, INVOKE_KEY};
use tauri::{ipc::{CallbackFn, InvokeBody}, webview::InvokeRequest, WebviewWindow};

fn richiesta(cmd: &str) -> InvokeRequest {
    InvokeRequest {
        cmd: cmd.into(), callback: CallbackFn(0), error: CallbackFn(1),
        url: "http://tauri.localhost".parse().unwrap(),
        body: InvokeBody::default(), headers: Default::default(),
        invoke_key: INVOKE_KEY.to_string(),
    }
}

fn controlla(finestra: &WebviewWindow<MockRuntime>) {
    assert_ipc_response(finestra, richiesta("ping"), Ok("pong"));
}
```

## Provare la pagina senza avviare Tauri {#test-mockipc-ts}
sintassi: mockIPC((comando, argomenti) => risposta)
cosa: `mockIPC` sostituisce il ponte verso il Rust: ogni `invoke` chiama la tua funzione, che restituisce il valore da simulare. Così la pagina si prova con Vitest o Playwright senza finestra né backend.
cerca: mockIPC clearMocks @tauri-apps/api/mocks test frontend vitest jest invoke finto simulare backend
concetto: test.finto
livello: medio
vedi: tauri.listen-ts, tauri.invoke-ts

Chiama `clearMocks()` dopo ogni test per non far passare lo stato al successivo.

```ts
// src/prova.ts
import { invoke } from '@tauri-apps/api/core'
import { clearMocks, mockIPC } from '@tauri-apps/api/mocks'

mockIPC((comando, argomenti) => {
  if (comando === 'saluta') return `Ciao, ${(argomenti as { nome: string }).nome}!`
})

console.log(await invoke<string>('saluta', { nome: 'Anna' }))
clearMocks()
```

## Provare l’app intera con WebDriver {#test-webdriver}
sintassi: cargo install tauri-driver --locked
cosa: `tauri-driver` fa da ponte tra un test WebDriver (Selenium, WebdriverIO) e il WebView dell’app vera. Su Windows usa Microsoft Edge WebDriver; serve una build `--debug` dell’app.
cerca: tauri-driver webdriver selenium webdriverio test e2e end to end edge driver automazione
livello: avanzato
prova: fermo
vedi: tauri.build-debug, tauri.test-mockipc-ts

```bash
cargo install tauri-driver --locked
npm run tauri build -- --debug --no-bundle
tauri-driver
```

## Vedere dove va in panico il Rust {#debug-backtrace}
sintassi: $env:RUST_BACKTRACE = '1'
cosa: Un panic nel backend stampa solo il messaggio. Con `RUST_BACKTRACE=1` il terminale mostra anche la catena di chiamate; con `full` anche i dettagli interni. Usa `tauri dev` dallo stesso terminale.
cerca: RUST_BACKTRACE panic backtrace errore rust thread panicked unwrap debug terminale variabile ambiente
concetto: errore.traccia
livello: base
prova: fermo
vedi: tauri.dev, tauri.log-rust

```powershell
$env:RUST_BACKTRACE = '1'
npm run tauri dev
```
