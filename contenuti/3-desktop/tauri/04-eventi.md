---
argomento: eventi
titolo: Eventi e canali
intro: Messaggi tra Rust e pagina in entrambe le direzioni con emit e listen, e canali per inviare dati in sequenza.
---

## Inviare un evento dal Rust alla pagina {#emit-rust}
sintassi: app.emit("nome-evento", payload)
cosa: Con il trait `Emitter` ogni `AppHandle`, `App` o finestra può mandare un evento con un payload serializzabile, che la pagina riceve con `listen`.
cerca: emit Emitter evento payload backend frontend notificare aggiornamento push
concetto: web.evento-nativo
livello: base
vedi: tauri.listen-ts, tauri.emit-finestra

Il payload deve implementare `Serialize` e `Clone`.

```rust
// src-tauri/src/lib.rs
use serde::Serialize;
use tauri::{AppHandle, Emitter};

#[derive(Clone, Serialize)]
struct Avanzamento {
    fatti: u32,
}

#[tauri::command]
fn importa(app: AppHandle) -> Result<(), String> {
    app.emit("avanzamento", Avanzamento { fatti: 3 }).map_err(|e| e.to_string())
}
```

## Ascoltare un evento nella pagina {#listen-ts}
sintassi: listen<Payload>('nome-evento', (evento) => …)
cosa: `listen` registra una funzione chiamata a ogni evento con quel nome. Il dato inviato dal Rust sta in `evento.payload`.
cerca: listen evento ascoltare handler payload @tauri-apps/api/event sottoscrivere
concetto: web.evento-nativo
livello: base
vedi: tauri.emit-rust, tauri.unlisten-ts

```ts
// src/main.ts
import { listen } from '@tauri-apps/api/event'

interface Avanzamento {
  fatti: number
}

await listen<Avanzamento>('avanzamento', (evento) => {
  console.log(`importati ${evento.payload.fatti} contatti`)
})
```

## Smettere di ascoltare un evento {#unlisten-ts}
sintassi: const smetti = await listen(…); smetti()
cosa: `listen` restituisce una promessa con una funzione: chiamala quando la pagina o il componente non ha più bisogno dell’evento.
cerca: unlisten UnlistenFn smettere annullare listener cleanup unmount duplicati
livello: base
vedi: tauri.listen-ts, tauri.once-ts

Se non annulli l’ascolto, dopo un ricaricamento o un nuovo montaggio del componente la funzione viene chiamata più volte.

```ts
// src/main.ts
import { listen } from '@tauri-apps/api/event'

const smetti = await listen<string>('stato', (evento) => {
  console.log(evento.payload)
})

// quando non serve più
smetti()
```

## Ascoltare un evento una volta sola {#once-ts}
sintassi: once<Payload>('nome-evento', (evento) => …)
cosa: `once` funziona come `listen`, ma si disattiva da solo dopo il primo evento ricevuto.
cerca: once una volta sola primo evento ready pronto avvio handler singolo
livello: base
vedi: tauri.listen-ts, tauri.unlisten-ts

```ts
// src/main.ts
import { once } from '@tauri-apps/api/event'

await once<string>('pronto', (evento) => {
  console.log('backend pronto:', evento.payload)
})
```

## Inviare un evento dalla pagina {#emit-ts}
sintassi: emit('nome-evento', payload)
cosa: `emit` manda un evento a tutti gli ascoltatori: quelli della pagina, delle altre finestre e quelli registrati nel Rust.
cerca: emit evento pagina frontend inviare broadcast payload tutti ascoltatori
concetto: web.evento-nativo
livello: base
vedi: tauri.listen-rust, tauri.emit-to-ts

```ts
// src/main.ts
import { emit } from '@tauri-apps/api/event'

await emit('tema-cambiato', { tema: 'scuro' })
```

## Ascoltare un evento nel Rust {#listen-rust}
sintassi: app.listen("nome-evento", |evento| …)
cosa: Con il trait `Listener` il backend reagisce agli eventi della pagina. `evento.payload()` è una stringa JSON da interpretare con `serde_json`.
cerca: Listener listen evento Rust ascoltare payload JSON setup unlisten EventId
livello: medio
vedi: tauri.emit-ts, tauri.setup-hook

`listen` restituisce un `EventId`: passalo a `unlisten` per disattivare la funzione.

```rust
// src-tauri/src/lib.rs
use tauri::Listener;

pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            app.listen("tema-cambiato", |evento| {
                println!("payload: {}", evento.payload());
            });
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("impossibile avviare l'app");
}
```

## Inviare un evento a una sola finestra {#emit-finestra}
sintassi: app.emit_to("etichetta", "nome-evento", payload)
cosa: `emit_to` consegna l’evento solo alla finestra con quell’etichetta; `emit` lo manda a tutti, anche se lo chiami su una finestra.
cerca: emit_to emit_filter etichetta label finestra bersaglio destinatario evento mirato
livello: medio
vedi: tauri.emit-rust, tauri.emit-to-ts

In Tauri 2 `finestra.emit(...)` non limita l’evento a quella finestra: per farlo serve `emit_to`.

```rust
// src-tauri/src/lib.rs
use tauri::{AppHandle, Emitter};

#[tauri::command]
fn avvisa_impostazioni(app: AppHandle) -> Result<(), String> {
    app.emit_to("impostazioni", "dati-aggiornati", "ok")
        .map_err(|e| e.to_string())
}
```

## Inviare un evento a una finestra dalla pagina {#emit-to-ts}
sintassi: emitTo('etichetta', 'nome-evento', payload)
cosa: `emitTo` manda l’evento solo alla finestra o webview con l’etichetta indicata, per esempio dalla finestra principale a quella delle impostazioni.
cerca: emitTo finestra etichetta label bersaglio evento tra finestre comunicazione
livello: medio
vedi: tauri.emit-finestra, tauri.finestra-ts-nuova

```ts
// src/main.ts
import { emitTo } from '@tauri-apps/api/event'

await emitTo('impostazioni', 'dati-aggiornati', { origine: 'principale' })
```

## Ascoltare solo gli eventi di una finestra {#ascolta-finestra-ts}
sintassi: getCurrentWebviewWindow().listen('evento', gestore)
cosa: `listen` chiamato su una finestra riceve gli eventi mandati a quella finestra e quelli globali, ma non quelli indirizzati ad altre finestre.
cerca: webviewWindow listen finestra corrente eventi mirati label target getCurrentWebviewWindow
livello: medio
vedi: tauri.emit-to-ts, tauri.listen-ts

```ts
// src/main.ts
import { getCurrentWebviewWindow } from '@tauri-apps/api/webviewWindow'

const finestra = getCurrentWebviewWindow()
await finestra.listen<string>('messaggio', (evento) => {
  console.log(evento.payload)
})
```

## Inviare dati in sequenza con un canale {#canale-progressi}
sintassi: fn comando(su_evento: tauri::ipc::Channel<Tipo>)
cosa: Un `Channel` è un flusso dal Rust alla pagina legato a una sola chiamata: adatto a progressi e dati continui. È più veloce e ordinato degli eventi.
cerca: Channel ipc streaming flusso progressi download invio continuo send
livello: avanzato
vedi: tauri.canale-ts, tauri.emit-rust

Ogni `send` arriva alla pagina nello stesso ordine in cui è stato eseguito.

```rust
// src-tauri/src/lib.rs
use serde::Serialize;
use tauri::ipc::Channel;

#[derive(Clone, Serialize)]
struct Avanzamento {
    percentuale: u8,
}

#[tauri::command]
fn scarica(su_avanzamento: Channel<Avanzamento>) {
    for percentuale in [25, 50, 100] {
        su_avanzamento.send(Avanzamento { percentuale }).unwrap();
    }
}
```

## Ricevere un canale nella pagina {#canale-ts}
sintassi: const canale = new Channel<Tipo>(); canale.onmessage = …
cosa: Si crea un `Channel`, si assegna `onmessage` e si passa il canale come argomento di `invoke`: ogni `send` del Rust richiama la funzione.
cerca: Channel onmessage new Channel invoke canale progressi streaming frontend
livello: avanzato
vedi: tauri.canale-progressi

Assegna `onmessage` prima di chiamare `invoke`: i messaggi arrivati prima non vengono recuperati.

```ts
// src/main.ts
import { Channel, invoke } from '@tauri-apps/api/core'

interface Avanzamento {
  percentuale: number
}

const canale = new Channel<Avanzamento>()
canale.onmessage = (messaggio) => console.log(`${messaggio.percentuale}%`)

await invoke('scarica', { suAvanzamento: canale })
```

## Scegliere un nome valido per un evento {#evento-nomi}
sintassi: app.emit("contatti:aggiornati", payload)
cosa: Il nome di un evento può contenere solo lettere, cifre e i simboli `-`, `/`, `:` e `_`. Un punto o uno spazio fanno fallire `emit` e `listen` con l’errore «invalid event name».
cerca: invalid event name nome evento caratteri validi punto spazio errore due punti
livello: base
vedi: tauri.emit-rust, tauri.listen-ts

Un prefisso con i due punti (`contatti:aggiornati`) aiuta a raggruppare gli eventi dell’app.

```rust
// src-tauri/src/lib.rs
use tauri::{AppHandle, Emitter};

#[tauri::command]
fn aggiorna(app: AppHandle) -> Result<(), String> {
    app.emit("contatti:aggiornati", 8).map_err(|e| e.to_string())?;
    // «contatti.aggiornati» (con il punto) darebbe errore
    Ok(())
}
```

## Ascoltare un evento una volta dal Rust {#once-rust}
sintassi: app.once("evento", |evento| …)
cosa: `once` registra un gestore che si disattiva da solo dopo il primo evento. Restituisce un `EventId` per annullarlo prima, con `app.unlisten(id)`.
cerca: Listener once EventId unlisten primo evento una sola volta Rust FnOnce
livello: medio
vedi: tauri.listen-rust, tauri.once-ts

```rust
// src-tauri/src/lib.rs
use tauri::Listener;

fn attendi_pagina(app: &tauri::App) {
    let id = app.once("pagina-pronta", |evento| {
        println!("la pagina è pronta: {}", evento.payload());
    });
    // se non serve più
    app.unlisten(id);
}
```

## Ascoltare gli eventi di sistema di Tauri {#eventi-sistema-ts}
sintassi: listen(TauriEvent.WINDOW_FOCUS, gestore)
cosa: L’enumerazione `TauriEvent` elenca gli eventi generati da Tauri (`tauri://focus`, `tauri://resize`, `tauri://close-requested`…). Si ascoltano con `listen` come gli altri.
cerca: TauriEvent tauri://focus resize close-requested theme-changed WINDOW_FOCUS eventi sistema finestra enum
livello: medio
vedi: tauri.finestra-ridimensiona-ts, tauri.listen-ts

Per le finestre spesso è più comodo `onFocusChanged` e simili.

```ts
// src/main.ts
import { listen, TauriEvent } from '@tauri-apps/api/event'

await listen<boolean>(TauriEvent.WINDOW_FOCUS, () => console.log('finestra in primo piano'))
await listen<{ width: number; height: number }>(TauriEvent.WINDOW_RESIZED, (evento) => {
  console.log(evento.payload.width, evento.payload.height)
})
```

## Trascinare file sulla finestra {#drag-drop-ts}
sintassi: getCurrentWebview().onDragDropEvent((evento) => …)
cosa: Quando l’utente trascina file dal sistema sulla finestra, l’evento `drop` porta i percorsi. Gli altri tipi (`enter`, `over`, `leave`) servono per evidenziare la zona di rilascio.
cerca: onDragDropEvent drag drop trascinare file rilasciare percorsi paths finestra importare drop zone
concetto: web.trascina-file
livello: medio
vedi: tauri.drag-drop-rust, tauri.dragdrop-config, electron.drag-drop-ricevi

```ts
// src/main.ts
import { getCurrentWebview } from '@tauri-apps/api/webview'

await getCurrentWebview().onDragDropEvent((evento) => {
  if (evento.payload.type === 'drop') {
    console.log('file trascinati:', evento.payload.paths)
  }
})
```

## Riconoscere il trascinamento di file dal Rust {#drag-drop-rust}
sintassi: WindowEvent::DragDrop(DragDropEvent::Drop { paths, .. })
cosa: Anche il backend vede i file rilasciati sulla finestra, tramite `on_window_event`. I percorsi sono completi e dal Rust si possono leggere senza scope del plugin `fs`.
cerca: on_window_event WindowEvent DragDrop DragDropEvent Drop paths Rust file trascinati importare
concetto: web.trascina-file
livello: medio
vedi: tauri.drag-drop-ts, tauri.finestra-nascondi-rust

```rust
// src-tauri/src/lib.rs
use tauri::{DragDropEvent, WindowEvent};

pub fn run() {
    tauri::Builder::default()
        .on_window_event(|_finestra, evento| {
            if let WindowEvent::DragDrop(DragDropEvent::Drop { paths, .. }) = evento {
                println!("{} file rilasciati", paths.len());
            }
        })
        .run(tauri::generate_context!())
        .expect("impossibile avviare l'app");
}
```

## Mandare messaggi di tipi diversi su un canale {#canale-enum-rust}
sintassi: #[serde(tag = "evento", content = "dati")] enum Messaggio { … }
cosa: Un canale può portare più tipi di messaggio se usi un `enum` serializzato con `tag`: la pagina riconosce il tipo dal campo `evento` e gestisce ognuno con un `switch`.
cerca: Channel enum serde tag content messaggi tipi diversi progresso download streaming
livello: avanzato
vedi: tauri.canale-progressi, tauri.canale-enum-ts

```rust
// src-tauri/src/lib.rs
use serde::Serialize;
use tauri::ipc::Channel;

#[derive(Clone, Serialize)]
#[serde(tag = "evento", content = "dati", rename_all = "camelCase")]
enum Messaggio { Iniziato { totale: u32 }, Avanzato { fatti: u32 }, Finito }

#[tauri::command]
fn importa(canale: Channel<Messaggio>) {
    let _ = canale.send(Messaggio::Iniziato { totale: 2 });
    let _ = canale.send(Messaggio::Avanzato { fatti: 1 });
    let _ = canale.send(Messaggio::Finito);
}
```

## Gestire i tipi di messaggio di un canale {#canale-enum-ts}
sintassi: if (messaggio.evento === 'iniziato') … else if …
cosa: Descrivi i messaggi come unione discriminata: TypeScript restringe il tipo di `dati` dopo il controllo del campo `evento` e ti avvisa se leggi un campo che non esiste.
cerca: Channel onmessage union discriminata evento dati typescript messaggi enum tipi narrowing
livello: avanzato
vedi: tauri.canale-enum-rust, tauri.canale-ts

```ts
// src/main.ts
import { Channel, invoke } from '@tauri-apps/api/core'

type Messaggio =
  | { evento: 'iniziato'; dati: { totale: number } }
  | { evento: 'avanzato'; dati: { fatti: number } }
  | { evento: 'finito' }

const canale = new Channel<Messaggio>()
canale.onmessage = (m) => {
  if (m.evento === 'iniziato') console.log('totale', m.dati.totale)
  else if (m.evento === 'avanzato') console.log('fatti', m.dati.fatti)
  else console.log('finito')
}
await invoke('importa', { canale })
```
