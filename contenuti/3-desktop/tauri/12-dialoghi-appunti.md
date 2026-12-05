---
argomento: dialoghi-appunti
titolo: Dialoghi, notifiche e appunti
intro: Finestre di scelta file e messaggi, notifiche di sistema e appunti di sistema, dalla pagina e dal Rust.
---

## Scegliere più file insieme {#dialog-multipli-ts}
sintassi: open({ multiple: true, filters })
cosa: Con `multiple: true` il dialogo restituisce un array di percorsi (o `null` se l’utente annulla). I percorsi scelti entrano nello scope del plugin `fs` fino alla chiusura dell’app.
cerca: plugin-dialog open multiple selezione multipla file array percorsi importare più file
concetto: web.dialogo-file
livello: base
vedi: tauri.dialog-apri-ts, tauri.dialog-cartella-ts

```ts
// src/main.ts
import { open } from '@tauri-apps/plugin-dialog'

const file = await open({
  multiple: true,
  filters: [{ name: 'Immagini', extensions: ['png', 'jpg'] }],
})
console.log(file?.length ?? 0, 'file scelti')
```

## Scegliere una cartella {#dialog-cartella-ts}
sintassi: open({ directory: true, recursive })
cosa: Con `directory: true` il dialogo sceglie una cartella. Con `recursive: true` anche le sottocartelle entrano nello scope del plugin `fs`.
cerca: plugin-dialog open directory cartella scegliere folder picker recursive percorso
concetto: web.dialogo-file
livello: base
vedi: tauri.dialog-multipli-ts, tauri.fs-scope-rust

```ts
// src/main.ts
import { open } from '@tauri-apps/plugin-dialog'

const cartella = await open({
  directory: true,
  recursive: true,
  title: 'Cartella delle foto',
})
console.log(cartella)
```

## Personalizzare i pulsanti di un messaggio {#dialog-pulsanti-ts}
sintassi: message(testo, { buttons: { yes, no, cancel } })
cosa: `buttons` accetta `'YesNo'`, `'OkCancel'` e simili, oppure un oggetto con le etichette dei pulsanti. La funzione restituisce l’etichetta premuta.
cerca: plugin-dialog message buttons etichette personalizzate salva non salvare annulla yes no cancel
concetto: web.messaggio-dialogo
livello: base
vedi: tauri.dialog-messaggio-ts

```ts
// src/main.ts
import { message } from '@tauri-apps/plugin-dialog'

const scelta = await message('Salvare le modifiche alla rubrica?', {
  title: 'Rubrica',
  kind: 'warning',
  buttons: { yes: 'Salva', no: 'Non salvare', cancel: 'Annulla' },
})
console.log(scelta)
```

## Scegliere dove salvare dal Rust {#dialog-salva-rust}
sintassi: app.dialog().file().set_file_name(nome).blocking_save_file()
cosa: Come `blocking_pick_file`, ma apre «Salva con nome». Restituisce `Option<FilePath>`: `None` se l’utente annulla. Chiamalo da un comando `async`.
cerca: blocking_save_file set_file_name add_filter DialogExt salva con nome Rust esportare
concetto: web.dialogo-salva
livello: base
vedi: tauri.dialog-rust, tauri.dialog-salva-ts

```rust
// src-tauri/src/lib.rs
use tauri::AppHandle;
use tauri_plugin_dialog::DialogExt;

#[tauri::command]
async fn scegli_destinazione(app: AppHandle) -> Option<String> {
    let scelto = app
        .dialog()
        .file()
        .set_file_name("rubrica.csv")
        .add_filter("CSV", &["csv"])
        .blocking_save_file()?;
    Some(scelto.into_path().ok()?.display().to_string())
}
```

## Aprire un dialogo dal Rust senza bloccare {#dialog-callback-rust}
sintassi: app.dialog().file().pick_file(|percorso| …)
cosa: Le versioni senza `blocking_` ritornano subito e chiamano la closure quando l’utente sceglie: vanno bene nel `setup` o in un comando normale, senza `async`.
cerca: pick_file pick_files pick_folder callback closure non bloccante dialogo Rust emit risultato
livello: medio
vedi: tauri.dialog-rust

```rust
// src-tauri/src/lib.rs
use tauri::{AppHandle, Emitter};
use tauri_plugin_dialog::DialogExt;

#[tauri::command]
fn scegli_in_secondo_piano(app: AppHandle) {
    let per_evento = app.clone();
    app.dialog().file().pick_file(move |scelto| {
        if let Some(percorso) = scelto.and_then(|p| p.into_path().ok()) {
            let _ = per_evento.emit("file-scelto", percorso.display().to_string());
        }
    });
}
```

## Mostrare un messaggio con pulsanti dal Rust {#dialog-messaggio-rust}
sintassi: app.dialog().message(testo).buttons(MessageDialogButtons::…).blocking_show()
cosa: `blocking_show` restituisce `true` se l’utente preme il pulsante di conferma. `kind` sceglie l’icona e `OkCancelCustom` personalizza le etichette.
cerca: MessageDialogButtons MessageDialogKind OkCancelCustom blocking_show conferma eliminare Rust avviso
concetto: web.messaggio-dialogo
livello: base
vedi: tauri.dialog-messaggio-ts

```rust
// src-tauri/src/lib.rs
use tauri::AppHandle;
use tauri_plugin_dialog::{DialogExt, MessageDialogButtons, MessageDialogKind};

#[tauri::command]
async fn conferma_elimina(app: AppHandle, nome: String) -> bool {
    app.dialog()
        .message(format!("Eliminare {nome}?"))
        .title("Rubrica")
        .kind(MessageDialogKind::Warning)
        .buttons(MessageDialogButtons::OkCancelCustom("Elimina".into(), "Annulla".into()))
        .blocking_show()
}
```

## Mostrare una notifica dal Rust {#notifica-rust}
sintassi: app.notification().builder().title(…).body(…).show()
cosa: Con il trait `NotificationExt` ogni `AppHandle` crea notifiche senza passare dalla pagina. Registra prima `tauri_plugin_notification::init()`.
cerca: NotificationExt notification builder show title body notifica Rust backend sistema
concetto: web.notifica
livello: base
vedi: tauri.notifica-ts, tauri.notifica-permesso-rust

```rust
// src-tauri/src/lib.rs
use tauri::AppHandle;
use tauri_plugin_notification::NotificationExt;

#[tauri::command]
fn avvisa_importazione(app: AppHandle, contatti: u32) -> Result<(), String> {
    app.notification()
        .builder()
        .title("Rubrica")
        .body(format!("Importati {contatti} contatti"))
        .show()
        .map_err(|e| e.to_string())
}
```

## Chiedere il permesso per le notifiche dal Rust {#notifica-permesso-rust}
sintassi: app.notification().permission_state() · request_permission()
cosa: Su desktop il permesso è quasi sempre concesso; su mobile va chiesto. `PermissionState` vale `Granted`, `Denied` o `Prompt`.
cerca: permission_state request_permission PermissionState Granted Denied Prompt notifiche permesso Rust
livello: medio
vedi: tauri.notifica-rust, tauri.notifica-ts

```rust
// src-tauri/src/lib.rs
use tauri::AppHandle;
use tauri_plugin_notification::{NotificationExt, PermissionState};

fn notifiche_consentite(app: &AppHandle) -> bool {
    let notifiche = app.notification();
    match notifiche.permission_state() {
        Ok(PermissionState::Granted) => true,
        Ok(_) => matches!(notifiche.request_permission(), Ok(PermissionState::Granted)),
        Err(_) => false,
    }
}
```

## Copiare un testo negli appunti {#appunti-scrivi-ts}
sintassi: writeText(testo)
cosa: Il plugin `clipboard-manager` scrive negli appunti di sistema anche quando la finestra non ha il focus. Serve il permesso `clipboard-manager:allow-write-text`.
cerca: plugin-clipboard-manager writeText copiare appunti clipboard testo copia negli appunti
concetto: web.copia-appunti
livello: base
vedi: tauri.appunti-leggi-ts, tauri.appunti-rust, electron.clipboard-scrivi
prova: doc

`navigator.clipboard.writeText` richiede un gesto dell’utente e un contesto sicuro: il plugin evita entrambi i vincoli.

```ts
// src/main.ts
import { writeText } from '@tauri-apps/plugin-clipboard-manager'

await writeText('anna@example.com')
```

## Leggere il testo negli appunti {#appunti-leggi-ts}
sintassi: readText()
cosa: Restituisce il testo copiato, oppure una stringa vuota se gli appunti non contengono testo. Serve il permesso `clipboard-manager:allow-read-text`.
cerca: plugin-clipboard-manager readText incollare appunti clipboard leggere testo paste
concetto: web.copia-appunti
livello: base
vedi: tauri.appunti-scrivi-ts
prova: doc

```ts
// src/main.ts
import { readText } from '@tauri-apps/plugin-clipboard-manager'

const incollato = await readText()
console.log(incollato.trim() === '' ? 'appunti vuoti' : incollato)
```

## Copiare e incollare dal Rust {#appunti-rust}
sintassi: app.clipboard().write_text(testo) · read_text()
cosa: Il trait `ClipboardExt` legge e scrive gli appunti dal backend, utile per il menu o le scorciatoie globali. `write_html` copia anche il formato HTML.
cerca: ClipboardExt clipboard write_text read_text write_html appunti Rust tauri_plugin_clipboard_manager
concetto: web.copia-appunti
livello: base
vedi: tauri.appunti-scrivi-ts

```rust
// src-tauri/src/lib.rs
use tauri::AppHandle;
use tauri_plugin_clipboard_manager::ClipboardExt;

#[tauri::command]
fn copia_email(app: AppHandle, email: String) -> Result<String, String> {
    app.clipboard().write_text(email).map_err(|e| e.to_string())?;
    app.clipboard().read_text().map_err(|e| e.to_string())
}
```
