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
