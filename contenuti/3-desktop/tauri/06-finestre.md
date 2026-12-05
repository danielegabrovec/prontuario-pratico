---
argomento: finestre
titolo: Finestre
intro: Aprire, configurare, controllare e chiudere le finestre, dal Rust, dalla pagina e da tauri.conf.json.
---

## Aprire una nuova finestra dal Rust {#finestra-builder}
sintassi: WebviewWindowBuilder::new(&app, "etichetta", WebviewUrl::App("pagina.html".into()))
cosa: Il builder crea una finestra con etichetta unica, pagina da caricare e opzioni come titolo e dimensioni; `build()` la apre.
cerca: WebviewWindowBuilder WebviewUrl nuova finestra secondaria window label build aprire
concetto: web.finestra
livello: base
vedi: tauri.finestra-ts-nuova, tauri.finestre-config

Su Windows un comando sincrono che crea finestre può bloccare l’app: rendilo `async`.

```rust
// src-tauri/src/lib.rs
use tauri::{AppHandle, WebviewUrl, WebviewWindowBuilder};

#[tauri::command]
async fn apri_impostazioni(app: AppHandle) -> Result<(), String> {
    let pagina = WebviewUrl::App("impostazioni.html".into());
    WebviewWindowBuilder::new(&app, "impostazioni", pagina)
        .title("Impostazioni")
        .inner_size(480.0, 320.0)
        .build()
        .map_err(|e| e.to_string())?;
    Ok(())
}
```

## Aprire una nuova finestra dalla pagina {#finestra-ts-nuova}
sintassi: new WebviewWindow('etichetta', { url, title, width, height })
cosa: La classe `WebviewWindow` crea una finestra direttamente da JavaScript. Gli eventi `tauri://created` e `tauri://error` dicono come è andata.
cerca: WebviewWindow new finestra frontend aprire label url created error
concetto: web.finestra
livello: base
vedi: tauri.finestra-builder, tauri.permessi-finestre

Serve il permesso `core:webview:allow-create-webview-window`, e l’etichetta non può ripetersi.

```ts
// src/main.ts
import { WebviewWindow } from '@tauri-apps/api/webviewWindow'

const impostazioni = new WebviewWindow('impostazioni', {
  url: 'impostazioni.html',
  title: 'Impostazioni',
  width: 480,
  height: 320,
})
impostazioni.once('tauri://created', () => console.log('finestra aperta'))
impostazioni.once('tauri://error', (evento) => console.error(evento.payload))
```

## Trovare una finestra per etichetta {#finestra-trova}
sintassi: app.get_webview_window("etichetta")
cosa: Con il trait `Manager`, `get_webview_window` restituisce `Option` con la finestra che ha quell’etichetta: poi la puoi mostrare, nascondere o spostare.
cerca: get_webview_window Manager etichetta label trovare finestra show set_focus main
livello: base
vedi: tauri.finestra-builder, tauri.finestra-nascondi-rust

La finestra principale creata da `tauri.conf.json` ha etichetta `main`, se non ne scegli un’altra.

```rust
// src-tauri/src/lib.rs
use tauri::{AppHandle, Manager};

#[tauri::command]
fn mostra_principale(app: AppHandle) -> Result<(), String> {
    let finestra = app.get_webview_window("main").ok_or("finestra non trovata")?;
    finestra.show().map_err(|e| e.to_string())?;
    finestra.set_focus().map_err(|e| e.to_string())
}
```

## Dichiarare le finestre in tauri.conf.json {#finestre-config}
sintassi: app.windows: [{ label, title, width, height }]
cosa: L’elenco `app.windows` crea le finestre all’avvio. Ognuna ha `label`, `url`, dimensioni e opzioni come `visible`, `resizable`, `minWidth`.
cerca: windows label url width height minWidth visible resizable decorations configurazione finestra
livello: base
prova: sintassi
vedi: tauri.tauri-conf, tauri.finestra-mostra-ts

Le finestre con `"visible": false` esistono ma restano nascoste finché non le mostri.

```json
{
  "app": {
    "windows": [
      { "label": "main", "title": "Rubrica", "width": 900, "height": 600, "minWidth": 600 },
      { "label": "impostazioni", "url": "impostazioni.html", "visible": false, "width": 480, "height": 320 }
    ]
  }
}
```

## Controllare la finestra dalla pagina {#finestra-controlli-ts}
sintassi: getCurrentWindow().setTitle(titolo)
cosa: `getCurrentWindow()` dà la finestra della pagina corrente, con metodi per titolo, ingrandimento, riduzione a icona e chiusura.
cerca: getCurrentWindow setTitle minimize toggleMaximize close hide finestra corrente comandi
livello: base
vedi: tauri.finestra-misure-ts, tauri.permessi-finestre

Questi metodi richiedono i permessi `core:window:allow-set-title`, `allow-minimize`, `allow-toggle-maximize` e simili.

```ts
// src/main.ts
import { getCurrentWindow } from '@tauri-apps/api/window'

const finestra = getCurrentWindow()

await finestra.setTitle('Rubrica - Anna Bianchi')
await finestra.toggleMaximize()
await finestra.minimize()
```

## Dimensioni e posizione dalla pagina {#finestra-misure-ts}
sintassi: finestra.setSize(new LogicalSize(larghezza, altezza))
cosa: `LogicalSize` usa pixel logici, indipendenti dalla scala dello schermo. `center()` porta la finestra al centro del monitor.
cerca: setSize LogicalSize PhysicalSize center setPosition dimensione posizione monitor scala
livello: medio
vedi: tauri.finestra-controlli-ts

Con `PhysicalSize` si usano i pixel reali: su schermi ad alta densità i due valori differiscono.

```ts
// src/main.ts
import { getCurrentWindow, LogicalSize } from '@tauri-apps/api/window'

const finestra = getCurrentWindow()

await finestra.setSize(new LogicalSize(900, 600))
await finestra.center()
```

## Reagire al ridimensionamento {#finestra-ridimensiona-ts}
sintassi: finestra.onResized(({ payload }) => …)
cosa: `onResized` richiama la funzione a ogni cambio di dimensione; `payload` contiene `width` e `height` in pixel fisici. Restituisce la funzione per smettere di ascoltare.
cerca: onResized onMoved onFocusChanged evento finestra ridimensionata resize payload
livello: medio
vedi: tauri.unlisten-ts

```ts
// src/main.ts
import { getCurrentWindow } from '@tauri-apps/api/window'

const smetti = await getCurrentWindow().onResized(({ payload: misure }) => {
  console.log(`${misure.width} x ${misure.height}`)
})
```

## Mostrare la finestra quando la pagina è pronta {#finestra-mostra-ts}
sintassi: "visible": false + finestra.show()
cosa: Se la finestra parte nascosta (`visible: false` nella configurazione) e la mostri a pagina caricata, eviti il lampo bianco all’avvio.
cerca: visible false show lampo bianco flash avvio caricamento splash finestra nascosta
livello: medio
vedi: tauri.finestre-config

```ts
// src/main.ts (con "visible": false in tauri.conf.json)
import { getCurrentWindow } from '@tauri-apps/api/window'

document.addEventListener('DOMContentLoaded', async () => {
  await getCurrentWindow().show()
})
```

## Nascondere invece di chiudere {#finestra-nascondi-rust}
sintassi: Builder::on_window_event(|finestra, evento| …)
cosa: Con `CloseRequested` puoi fermare la chiusura con `api.prevent_close()` e nascondere la finestra: l’app resta attiva, per esempio nella tray.
cerca: on_window_event CloseRequested prevent_close hide nascondere chiusura finestra tray
concetto: web.chiusura-finestra
livello: medio
vedi: tauri.finestra-chiusura-ts, tauri.tray-crea

```rust
// src-tauri/src/lib.rs
pub fn run() {
    tauri::Builder::default()
        .on_window_event(|finestra, evento| {
            if let tauri::WindowEvent::CloseRequested { api, .. } = evento {
                finestra.hide().unwrap();
                api.prevent_close();
            }
        })
        .run(tauri::generate_context!())
        .expect("impossibile avviare l'app");
}
```

## Chiedere conferma alla chiusura {#finestra-chiusura-ts}
sintassi: finestra.onCloseRequested(async (evento) => …)
cosa: `onCloseRequested` riceve un evento su cui chiamare `preventDefault()` per annullare la chiusura, per esempio se ci sono modifiche da salvare.
cerca: onCloseRequested preventDefault conferma chiusura salvare modifiche uscita finestra
concetto: web.chiusura-finestra
livello: medio
vedi: tauri.finestra-nascondi-rust

Registrare il gestore cambia il comportamento: la finestra si chiude solo se non chiami `preventDefault()`.

```ts
// src/main.ts
import { getCurrentWindow } from '@tauri-apps/api/window'

let modificheNonSalvate = true

await getCurrentWindow().onCloseRequested((evento) => {
  if (modificheNonSalvate) {
    evento.preventDefault()
  }
})
```

## Barra del titolo personalizzata {#barra-titolo}
sintassi: "decorations": false + data-tauri-drag-region
cosa: Con `decorations: false` la finestra perde la barra di sistema; un elemento con `data-tauri-drag-region` diventa la zona da trascinare.
cerca: decorations false drag region barra titolo personalizzata senza bordi frameless trascinare
livello: avanzato
vedi: tauri.finestra-controlli-ts, tauri.finestre-config

Servono i permessi `core:window:allow-start-dragging` e quelli dei pulsanti che costruisci (`allow-close`, `allow-minimize`).

```html
<!-- src/index.html (con "decorations": false in tauri.conf.json) -->
<div data-tauri-drag-region class="barra">Rubrica</div>
<main>Contenuto della finestra</main>
```
