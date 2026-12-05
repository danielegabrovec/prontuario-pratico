---
argomento: plugin-sistema
titolo: Plugin di sistema
intro: Programmi esterni, informazioni sul sistema, scorciatoie globali, avvio automatico, deep link, stato delle finestre, log e posizionamento.
---

## Leggere l’output di un programma mentre gira {#shell-spawn-ts}
sintassi: Command.create(nome, argomenti).spawn()
cosa: `execute` aspetta la fine; con `spawn` ricevi le righe di `stdout` man mano che arrivano e l’evento `close` con il codice di uscita. `spawn` restituisce un `Child` su cui puoi chiamare `kill`.
cerca: plugin-shell spawn stdout on data close child kill processo lungo output
concetto: processo.cattura-output
livello: avanzato
vedi: tauri.shell-comando-ts, tauri.shell-rust

```ts
// src/main.ts
import { Command } from '@tauri-apps/plugin-shell'

const comando = Command.create('git', ['log', '--oneline', '-5'])
comando.stdout.on('data', (riga) => console.log('riga:', riga))
comando.on('close', (esito) => console.log('uscito con codice', esito.code))

const figlio = await comando.spawn()
console.log('pid', figlio.pid)
```

## Eseguire un programma incluso nell’app (sidecar) {#shell-sidecar-ts}
sintassi: Command.sidecar('binaries/nome', argomenti)
cosa: Un sidecar è un eseguibile distribuito con l’app e dichiarato in `bundle.externalBin`. Lo scope della capability deve avere `"sidecar": true` per quel nome.
cerca: plugin-shell sidecar externalBin eseguibile incluso binario esterno convertitore python pyinstaller
concetto: web.programma-incluso
livello: avanzato
vedi: tauri.sidecar-config, tauri.shell-comando-ts

```ts
// src/main.ts
import { Command } from '@tauri-apps/plugin-shell'

const esito = await Command.sidecar('binaries/convertitore', ['--da', 'rubrica.csv']).execute()
console.log(esito.code, esito.stdout)
```

## Eseguire un programma dal Rust {#shell-rust}
sintassi: app.shell().command(programma).args([…]).output().await
cosa: Con il trait `ShellExt` il backend lancia programmi senza passare dagli scope della capability, che valgono solo per la pagina. `output` restituisce stato, `stdout` e `stderr` come byte.
cerca: ShellExt shell command args output status spawn CommandEvent Rust eseguire programma esterno
concetto: processo.esegui-comando
livello: medio
vedi: tauri.shell-spawn-ts, tauri.valida-argomenti

```rust
// src-tauri/src/lib.rs
use tauri::AppHandle;
use tauri_plugin_shell::ShellExt;

#[tauri::command]
async fn versione_git(app: AppHandle) -> Result<String, String> {
    let uscita = app
        .shell()
        .command("git")
        .args(["--version"])
        .output()
        .await
        .map_err(|e| e.to_string())?;
    Ok(String::from_utf8_lossy(&uscita.stdout).trim().to_string())
}
```

## Leggere lingua, nome del computer e fine riga {#os-info-ts}
sintassi: locale() · hostname() · eol() · family() · exeExtension()
cosa: Oltre a `platform` e `arch`, il plugin `os` dà la lingua del sistema (`it-IT`), il nome del computer, il fine riga (`\r\n` su Windows) e l’estensione degli eseguibili (`exe` o vuota).
cerca: plugin-os locale hostname eol family type exeExtension lingua nome computer fine riga
concetto: processo.sistema
livello: base
vedi: tauri.os-ts

`locale` e `hostname` sono asincrone e possono restituire `null`.

```ts
// src/main.ts
import { eol, exeExtension, family, hostname, locale, type } from '@tauri-apps/plugin-os'

console.log(await locale(), await hostname())
console.log(type(), family(), JSON.stringify(eol()), exeExtension())
```

## Chiudere o riavviare l’app dalla pagina {#processo-riavvia-ts}
sintassi: exit(codice) · relaunch()
cosa: Il plugin `process` chiude l’applicazione con un codice di uscita oppure la riavvia: tipico dopo un aggiornamento. Servono i permessi `process:allow-exit` e `process:allow-restart`.
cerca: plugin-process exit relaunch riavviare chiudere app uscire restart codice uscita
concetto: processo.esci
livello: base
vedi: tauri.updater-ts, tauri.app-esci-rust

```ts
// src/main.ts
import { exit, relaunch } from '@tauri-apps/plugin-process'

const riavvia = true
if (riavvia) {
  await relaunch()
} else {
  await exit(0)
}
```

## Registrare una scorciatoia globale dalla pagina {#scorciatoia-ts}
sintassi: register('CommandOrControl+Shift+K', gestore)
cosa: Una scorciatoia globale funziona anche quando l’app non ha il focus. Il gestore riceve due eventi per tasto, `Pressed` e `Released`: controlla `evento.state` per non agire due volte.
cerca: plugin-global-shortcut register unregister scorciatoia globale hotkey tasti combinazione Pressed Released
concetto: web.scorciatoia-globale
livello: base
vedi: tauri.scorciatoia-rust, tauri.scorciatoia-libera-ts, electron.global-shortcut
prova: doc

Servono i permessi `global-shortcut:allow-register` e `global-shortcut:allow-unregister`.

```ts
// src/main.ts
import { register } from '@tauri-apps/plugin-global-shortcut'

await register('CommandOrControl+Shift+K', (evento) => {
  if (evento.state === 'Pressed') {
    console.log('apri la ricerca rapida')
  }
})
```

## Liberare una scorciatoia globale {#scorciatoia-libera-ts}
sintassi: unregister(scorciatoia) · isRegistered(scorciatoia) · unregisterAll()
cosa: Una scorciatoia già occupata da un’altra app o già registrata fa fallire `register`. `isRegistered` la controlla, `unregister` la libera e `unregisterAll` le libera tutte.
cerca: plugin-global-shortcut unregister isRegistered unregisterAll liberare scorciatoia occupata già registrata
concetto: web.scorciatoia-globale
livello: medio
vedi: tauri.scorciatoia-ts
prova: doc

```ts
// src/main.ts
import { isRegistered, unregister } from '@tauri-apps/plugin-global-shortcut'

const scorciatoia = 'CommandOrControl+Shift+K'
if (await isRegistered(scorciatoia)) {
  await unregister(scorciatoia)
}
```

## Registrare le scorciatoie globali dal Rust {#scorciatoia-rust}
sintassi: tauri_plugin_global_shortcut::Builder::new().with_shortcuts([…])?.with_handler(…).build()
cosa: Il `Builder` registra le scorciatoie all’avvio e le gestisce in un’unica closure: `shortcut.matches` riconosce la combinazione e `event.state` distingue pressione e rilascio.
cerca: global_shortcut Builder with_shortcuts with_handler ShortcutState Modifiers Code matches scorciatoia Rust desktop
concetto: web.scorciatoia-globale
livello: avanzato
vedi: tauri.scorciatoia-ts, tauri.emit-rust

```rust
// src-tauri/src/lib.rs
use tauri::Emitter;
use tauri_plugin_global_shortcut::{Builder, Code, Modifiers, ShortcutState};
fn plugin_scorciatoie<R: tauri::Runtime>() -> tauri::plugin::TauriPlugin<R> {
    Builder::new()
        .with_shortcuts(["ctrl+shift+k"])
        .expect("scorciatoia non valida")
        .with_handler(|app, scorciatoia, evento| {
            let combinazione = Modifiers::CONTROL | Modifiers::SHIFT;
            if evento.state == ShortcutState::Pressed && scorciatoia.matches(combinazione, Code::KeyK) {
                let _ = app.emit("ricerca-rapida", ());
            }
        })
        .build()
}
```

## Avviare l’app all’accensione del computer {#autostart-rust}
sintassi: tauri_plugin_autostart::init(MacosLauncher::LaunchAgent, Some(vec!["--nascosta"]))
cosa: Il plugin `autostart` registra l’app tra i programmi all’avvio. Gli argomenti dati a `init` arrivano all’app avviata: puoi usarli per partire a finestra nascosta.
cerca: autostart autolaunch enable disable is_enabled avvio automatico accensione login startup ManagerExt
concetto: web.avvio-automatico
livello: medio
vedi: tauri.plugin-registrare, tauri.tray-crea

```rust
// src-tauri/src/lib.rs
use tauri::AppHandle;
use tauri_plugin_autostart::{MacosLauncher, ManagerExt};

fn plugin_avvio<R: tauri::Runtime>() -> tauri::plugin::TauriPlugin<R> {
    tauri_plugin_autostart::init(MacosLauncher::LaunchAgent, Some(vec!["--nascosta"]))
}

#[tauri::command]
fn avvio_automatico(app: AppHandle, attivo: bool) -> Result<bool, String> {
    let gestore = app.autolaunch();
    if attivo { gestore.enable() } else { gestore.disable() }.map_err(|e| e.to_string())?;
    gestore.is_enabled().map_err(|e| e.to_string())
}
```

## Dichiarare un protocollo personalizzato {#deeplink-config}
sintassi: plugins.deep-link.desktop.schemes: ["rubrica"]
cosa: Il deep link fa aprire la tua app da un indirizzo come `rubrica://contatto/12`. Lo schema si dichiara nella configurazione: l’installer lo registra nel sistema.
cerca: deep-link schemes protocollo personalizzato url scheme registrare indirizzo app tauri.conf plugins
concetto: web.deep-link
livello: medio
prova: sintassi
vedi: tauri.deeplink-rust, tauri.ricetta-istanza-singola, electron.protocollo-default

Durante lo sviluppo su Windows e Linux chiama `register_all()` nel `setup`: l’installer non è ancora passato.

```json
{
  "plugins": {
    "deep-link": {
      "desktop": { "schemes": ["rubrica"] }
    }
  }
}
```

## Ricevere l’indirizzo che apre l’app {#deeplink-rust}
sintassi: app.deep_link().on_open_url(|evento| …) · get_current()
cosa: `on_open_url` si attiva a ogni apertura mentre l’app gira; `get_current` restituisce gli indirizzi con cui l’app è stata avviata. Controlla sempre il formato prima di fidarti dell’URL.
cerca: DeepLinkExt on_open_url get_current register_all url scheme apertura link esterno Rust protocollo
concetto: web.deep-link
livello: avanzato
vedi: tauri.deeplink-config, tauri.valida-argomenti

```rust
// src-tauri/src/lib.rs
use tauri_plugin_deep_link::DeepLinkExt;

fn ascolta_link(app: &tauri::App) -> Result<(), Box<dyn std::error::Error>> {
    #[cfg(any(windows, target_os = "linux"))]
    app.deep_link().register_all()?;
    app.deep_link().on_open_url(|evento| {
        for url in evento.urls() {
            println!("aperto da {url}");
        }
    });
    Ok(())
}
```

## Ricordare dimensione e posizione delle finestre {#window-state-rust}
sintassi: tauri_plugin_window_state::Builder::default().with_state_flags(flags).build()
cosa: Il plugin salva a ogni chiusura dimensione, posizione e stato delle finestre in un file e le ripristina all’avvio. `with_denylist` esclude alcune finestre.
cerca: window-state StateFlags SIZE POSITION MAXIMIZED with_denylist ricordare posizione finestra ripristinare dimensioni
concetto: web.stato-finestra
livello: base
vedi: tauri.finestra-builder, tauri.plugin-registrare, electron.ricorda-finestra

Registra il plugin per primo, prima di creare altre finestre da codice.

```rust
// src-tauri/src/lib.rs
use tauri_plugin_window_state::{Builder, StateFlags};

fn plugin_stato<R: tauri::Runtime>() -> tauri::plugin::TauriPlugin<R> {
    Builder::default()
        .with_state_flags(StateFlags::SIZE | StateFlags::POSITION | StateFlags::MAXIMIZED)
        .with_denylist(&["splash"])
        .build()
}
```

## Scrivere i log su file, terminale e console {#log-rust}
sintassi: tauri_plugin_log::Builder::new().targets([Target::new(TargetKind::…)]).build()
cosa: Il plugin `log` manda i messaggi a più destinazioni: terminale (`Stdout`), file nella cartella dei log dell’app (`LogDir`) e console degli strumenti di sviluppo (`Webview`). `level` imposta la soglia.
cerca: tauri_plugin_log Builder Target TargetKind LogDir Webview Stdout LevelFilter RotationStrategy log file rotazione
concetto: debug.log-file
livello: medio
vedi: tauri.log-ts, tauri.log-macro-rust

```rust
// src-tauri/src/lib.rs
use tauri_plugin_log::{Builder, RotationStrategy, Target, TargetKind};

fn plugin_log<R: tauri::Runtime>() -> tauri::plugin::TauriPlugin<R> {
    Builder::new()
        .level(tauri_plugin_log::log::LevelFilter::Info)
        .rotation_strategy(RotationStrategy::KeepSome(5))
        .max_file_size(1_000_000)
        .targets([
            Target::new(TargetKind::Stdout),
            Target::new(TargetKind::LogDir { file_name: Some("rubrica".into()) }),
            Target::new(TargetKind::Webview),
        ])
        .build()
}
```

## Scrivere un messaggio di log dal Rust {#log-macro-rust}
sintassi: log::info!("…") · log::warn! · log::error!
cosa: Dopo aver registrato il plugin, le macro del crate `log` finiscono in tutte le destinazioni scelte. Usa `error!` per i guasti e `debug!` per i dettagli che servono solo in sviluppo.
cerca: log info warn error debug trace macro livelli registro messaggi Rust tauri_plugin_log
concetto: debug.log-livelli
livello: base
vedi: tauri.log-rust

```rust
// src-tauri/src/lib.rs
use tauri_plugin_log::log;

#[tauri::command]
fn importa(nome_file: String) -> Result<u32, String> {
    log::info!("importazione di {nome_file}");
    if !nome_file.ends_with(".csv") {
        log::warn!("estensione non prevista: {nome_file}");
        return Err("serve un file CSV".into());
    }
    Ok(8)
}
```

## Scrivere i log dalla pagina {#log-ts}
sintassi: info(messaggio) · warn · error · attachConsole()
cosa: Le funzioni del plugin mandano i messaggi della pagina nello stesso file di log del Rust. `attachConsole` stampa nella console della pagina quelli che arrivano dal backend.
cerca: plugin-log info warn error debug trace attachConsole attachLogger log frontend pagina console
concetto: debug.log-livelli
livello: medio
vedi: tauri.log-rust
prova: doc

Serve il permesso `log:default`.

```ts
// src/main.ts
import { attachConsole, error, info } from '@tauri-apps/plugin-log'

const scollega = await attachConsole()
await info('rubrica caricata')
await error('importazione fallita: file non leggibile')
scollega()
```

## Posizionare la finestra accanto alla tray {#posizione-finestra-rust}
sintassi: finestra.move_window(Position::TrayCenter)
cosa: Il plugin `positioner` sposta una finestra negli angoli o al centro dello schermo, oppure sopra l’icona della tray: tipico dei piccoli pannelli a comparsa delle app che vivono nella barra.
cerca: positioner move_window Position TrayCenter TopRight on_tray_event popup pannello finestra tray angolo schermo
livello: medio
vedi: tauri.tray-eventi, tauri.window-state-rust

Registra il plugin con `.plugin(tauri_plugin_positioner::init())` e la funzione con `.on_tray_icon_event(sul_clic)`. Le posizioni `Tray…` richiedono la feature `tray-icon` del plugin e funzionano solo dopo che `on_tray_event` ha visto un evento dell’icona.

```rust
// src-tauri/src/lib.rs
use tauri::{tray::TrayIconEvent, AppHandle, Manager};
use tauri_plugin_positioner::{Position, WindowExt};

fn sul_clic(app: &AppHandle, evento: TrayIconEvent) {
    tauri_plugin_positioner::on_tray_event(app, &evento);
    if let TrayIconEvent::Click { .. } = evento
        && let Some(finestra) = app.get_webview_window("pannello")
    {
        let _ = finestra.move_window(Position::TrayCenter);
        let _ = finestra.show();
    }
}
```
