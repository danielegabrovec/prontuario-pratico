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

## Cambiare dimensioni e posizione dalla pagina {#finestra-misure-ts}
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

## Creare una barra del titolo personalizzata {#barra-titolo}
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

## Tenere la finestra sopra o a schermo intero {#finestra-sempre-sopra-ts}
sintassi: finestra.setAlwaysOnTop(true) · finestra.setFullscreen(true)
cosa: `setAlwaysOnTop` tiene la finestra sopra le altre (utile per timer e note adesive); `setFullscreen` la porta a schermo intero e con `false` la ripristina.
cerca: setAlwaysOnTop setFullscreen sempre in primo piano schermo intero fullscreen presentazione
livello: base
vedi: tauri.finestra-controlli-ts, tauri.permessi-finestre

Servono i permessi `core:window:allow-set-always-on-top` e `core:window:allow-set-fullscreen`.

```ts
// src/main.ts
import { getCurrentWindow } from '@tauri-apps/api/window'

const finestra = getCurrentWindow()
await finestra.setAlwaysOnTop(true)
await finestra.setFullscreen(false)
console.log(await finestra.isFullscreen())
```

## Limitare le dimensioni della finestra {#finestra-limiti}
sintassi: finestra.setMinSize(new LogicalSize(l, a)) · "minWidth": 600
cosa: Impedisce di rimpicciolire la finestra fino a rompere il layout. Si imposta in `tauri.conf.json` (`minWidth`, `maxWidth`…) o a runtime; `setResizable(false)` blocca ogni ridimensionamento.
cerca: setMinSize setMaxSize setResizable minWidth minHeight limiti dimensione finestra ridimensionare bloccare
livello: base
vedi: tauri.finestre-config, tauri.finestra-misure-ts

```ts
// src/main.ts
import { getCurrentWindow, LogicalSize } from '@tauri-apps/api/window'

const finestra = getCurrentWindow()
await finestra.setMinSize(new LogicalSize(640, 420))
await finestra.setMaxSize(new LogicalSize(1600, 1000))
console.log(await finestra.isResizable())
```

## Creare una finestra trasparente e senza bordi {#finestra-trasparente}
sintassi: "transparent": true, "decorations": false
cosa: Con `transparent` la finestra non ha sfondo: disegna tu la forma con il CSS (`background: transparent` su `html` e `body`). Su macOS serve anche `app.macOSPrivateApi` e la feature `macos-private-api`.
cerca: transparent trasparente finestra senza bordi widget forma arrotondata overlay sfondo macOSPrivateApi
livello: avanzato
prova: sintassi
vedi: tauri.barra-titolo, tauri.finestre-config

La trasparenza non funziona se la finestra ha ancora la barra di sistema (`decorations`).

```json
{
  "app": {
    "windows": [
      { "label": "widget", "width": 320, "height": 160, "transparent": true, "decorations": false, "alwaysOnTop": true }
    ]
  }
}
```

## Sapere su quale monitor si trova la finestra {#finestra-monitor-ts}
sintassi: currentMonitor() · availableMonitors() · primaryMonitor()
cosa: Le funzioni restituiscono nome, dimensioni, posizione e `scaleFactor` degli schermi. Servono per centrare una finestra o ricordare su quale monitor era.
cerca: currentMonitor availableMonitors primaryMonitor monitor schermi multipli scaleFactor risoluzione dpi
livello: medio
vedi: tauri.finestra-misure-ts

```ts
// src/main.ts
import { availableMonitors, currentMonitor } from '@tauri-apps/api/window'

const corrente = await currentMonitor()
console.log(corrente?.name, corrente?.size.width, corrente?.scaleFactor)
console.log('monitor collegati:', (await availableMonitors()).length)
```

## Richiamare l’attenzione dell’utente {#finestra-attenzione-ts}
sintassi: finestra.requestUserAttention(UserAttentionType.Informational)
cosa: Fa lampeggiare l’icona nella barra delle applicazioni (Windows) o rimbalzare quella nel Dock (macOS) finché l’utente non porta la finestra in primo piano. `null` annulla la richiesta.
cerca: requestUserAttention UserAttentionType Critical Informational lampeggia taskbar dock avviso finestra in background
livello: medio
vedi: tauri.notifica-ts

```ts
// src/main.ts
import { getCurrentWindow, UserAttentionType } from '@tauri-apps/api/window'

const finestra = getCurrentWindow()
if (!(await finestra.isFocused())) {
  await finestra.requestUserAttention(UserAttentionType.Informational)
}
```

## Mostrare l’avanzamento sull’icona della finestra {#finestra-progresso-ts}
sintassi: finestra.setProgressBar({ status, progress })
cosa: Disegna una barra di avanzamento sull’icona nella barra delle applicazioni (Windows), nel Dock (macOS) o sul lanciatore (Linux); `progress` va da 0 a 100.
cerca: setProgressBar ProgressBarStatus barra avanzamento taskbar dock icona download operazione lunga Indeterminate Error
concetto: gui.progresso
livello: medio
vedi: tauri.finestra-badge-ts, tauri.canale-progressi, electron.progress-bar

Serve il permesso `core:window:allow-set-progress-bar`. `ProgressBarStatus.None` toglie la barra; `Indeterminate`, `Paused` ed `Error` si vedono bene solo su Windows.

```ts
// src/main.ts
import { getCurrentWindow, ProgressBarStatus } from '@tauri-apps/api/window'

const finestra = getCurrentWindow()
for (const percentuale of [25, 50, 75, 100]) {
  await finestra.setProgressBar({ status: ProgressBarStatus.Normal, progress: percentuale })
}
await finestra.setProgressBar({ status: ProgressBarStatus.None })
```

## Mostrare un numero sull’icona dell’app {#finestra-badge-ts}
sintassi: finestra.setBadgeCount(numero)
cosa: Scrive un contatore (messaggi non letti, notifiche) sull’icona dell’app; `undefined` lo toglie. Vale per tutta l’app, non per una sola finestra.
cerca: setBadgeCount badge numero icona dock notifiche non lette contatore setBadgeLabel setOverlayIcon pallino
concetto: web.badge-app
livello: medio
vedi: tauri.finestra-progresso-ts, tauri.finestra-attenzione-ts, electron.badge-conteggio

Su Windows `setBadgeCount` non è supportato: lì si usa `setOverlayIcon`. Serve il permesso `core:window:allow-set-badge-count`.

```ts
// src/main.ts
import { getCurrentWindow } from '@tauri-apps/api/window'

const finestra = getCurrentWindow()
await finestra.setBadgeCount(3)
// quando tutto è stato letto
await finestra.setBadgeCount(undefined)
```

## Seguire il tema chiaro o scuro del sistema {#finestra-tema-ts}
sintassi: finestra.theme() · finestra.onThemeChanged(gestore) · finestra.setTheme('dark')
cosa: `theme` dice se il sistema usa il tema chiaro o scuro, `onThemeChanged` avvisa dei cambiamenti. `setTheme` forza il tema della finestra (barra del titolo compresa); `null` torna a quello di sistema.
cerca: theme onThemeChanged setTheme dark light tema scuro sistema prefers-color-scheme barra titolo
concetto: web.tema-scuro
livello: base
vedi: tauri.finestra-ridimensiona-ts

```ts
// src/main.ts
import { getCurrentWindow } from '@tauri-apps/api/window'

const finestra = getCurrentWindow()
console.log('tema attuale:', await finestra.theme())
await finestra.onThemeChanged(({ payload: tema }) => {
  document.documentElement.dataset.tema = tema
})
```

## Chiudere una finestra senza chiedere conferma {#finestra-distruggi-ts}
sintassi: finestra.close() · finestra.destroy()
cosa: `close` passa dalla richiesta di chiusura (`onCloseRequested`), che può essere bloccata. `destroy` chiude subito, senza eventi: serve quando il gestore di chiusura impedirebbe l’uscita.
cerca: destroy close onCloseRequested forzare chiusura finestra preventDefault loop chiusura impossibile uscire
livello: base
vedi: tauri.finestra-chiusura-ts

```ts
// src/main.ts
import { getCurrentWindow } from '@tauri-apps/api/window'

const finestra = getCurrentWindow()
await finestra.onCloseRequested((evento) => evento.preventDefault())
// dopo il salvataggio
await finestra.destroy()
```

## Usare il drag and drop HTML5 nella pagina {#dragdrop-config}
sintassi: "dragDropEnabled": false
cosa: Per default Tauri intercetta i file trascinati sulla finestra e su Windows questo blocca il drag and drop HTML5 della pagina. Con `dragDropEnabled: false` torna a funzionare.
cerca: dragDropEnabled drag drop html5 dragover dragstart trascinare elementi non funziona windows
livello: medio
prova: sintassi
vedi: tauri.drag-drop-ts, tauri.finestre-config

Le due modalità non si combinano: scegli se i file trascinati li gestisce Tauri o la pagina.

```json
{
  "app": {
    "windows": [
      { "label": "main", "title": "Rubrica", "dragDropEnabled": false }
    ]
  }
}
```

## Eseguire JavaScript nella pagina dal Rust {#webview-eval-rust}
sintassi: finestra.eval("codice javascript")
cosa: `eval` esegue uno script nella pagina della finestra: comodo per cambiare qualcosa senza creare un comando. Non restituisce il risultato; per quello usa un evento.
cerca: eval WebviewWindow javascript pagina eseguire script dal Rust iniettare codice titolo documento
livello: medio
vedi: tauri.emit-finestra, tauri.initialization-script

Mai passare a `eval` testo scritto dall’utente senza escape: sarebbe un’iniezione di codice.

```rust
// src-tauri/src/lib.rs
use tauri::{Manager, WebviewWindow};

fn evidenzia_ricerca(app: &tauri::AppHandle) -> tauri::Result<()> {
    let finestra: WebviewWindow = app.get_webview_window("main").expect("finestra main");
    finestra.eval("document.body.classList.add('in-ricerca')")?;
    Ok(())
}
```

## Preparare la pagina con uno script iniziale {#initialization-script}
sintassi: WebviewWindowBuilder::initialization_script("…")
cosa: Lo script gira in ogni caricamento di pagina, prima di qualsiasi altro codice: puoi definire variabili globali (versione, modalità) lette poi dal frontend senza una chiamata a un comando.
cerca: initialization_script script iniziale variabile globale window prima caricamento builder iniettare configurazione
livello: medio
vedi: tauri.finestra-builder, tauri.webview-eval-rust

```rust
// src-tauri/src/lib.rs
use tauri::{AppHandle, WebviewUrl, WebviewWindowBuilder};

fn apri_con_versione(app: &AppHandle) -> tauri::Result<()> {
    WebviewWindowBuilder::new(app, "info", WebviewUrl::App("info.html".into()))
        .initialization_script("window.__RUBRICA_VERSIONE__ = '1.4'")
        .build()?;
    Ok(())
}
```

## Aprire un sito esterno in una finestra {#webview-esterno-rust}
sintassi: WebviewUrl::External(url)
cosa: `WebviewUrl::External` carica una pagina web remota invece di quelle dell’app. Per default non ha accesso alle API di Tauri: servono una capability con `remote` (vedi permessi) e molta cautela.
cerca: WebviewUrl External url remota sito web guida online finestra esterna parse
livello: medio
vedi: tauri.capability-remote, tauri.opener-url-ts

Se ti serve solo mostrare un link, `openUrl` del plugin `opener` apre il browser di sistema ed è più sicuro.

```rust
// src-tauri/src/lib.rs
use tauri::{AppHandle, WebviewUrl, WebviewWindowBuilder};

fn apri_guida(app: &AppHandle) -> tauri::Result<()> {
    let indirizzo = "https://v2.tauri.app".parse().expect("indirizzo valido");
    WebviewWindowBuilder::new(app, "guida", WebviewUrl::External(indirizzo))
        .title("Guida online")
        .build()?;
    Ok(())
}
```

## Limitare i siti raggiungibili con la navigazione {#webview-navigazione-rust}
sintassi: WebviewWindowBuilder::on_navigation(|url| bool)
cosa: La closure decide, per ogni indirizzo che la finestra sta per aprire (link, reindirizzamenti), se consentirlo. Restituire `false` blocca la navigazione e tiene la pagina nella tua app.
cerca: on_navigation navigazione url blocca link esterni allowlist sicurezza reindirizzamento host_str builder
livello: avanzato
vedi: tauri.webview-esterno-rust, tauri.capability-remote

L’app stessa usa `localhost` o `tauri.localhost`, a seconda del sistema.

```rust
// src-tauri/src/lib.rs
use tauri::{AppHandle, WebviewUrl, WebviewWindowBuilder};

fn finestra_protetta(app: &AppHandle) -> tauri::Result<()> {
    WebviewWindowBuilder::new(app, "sicura", WebviewUrl::App("index.html".into()))
        .on_navigation(|url| matches!(url.host_str(), Some("localhost" | "tauri.localhost")))
        .build()?;
    Ok(())
}
```

## Stampare la pagina {#webview-stampa-rust}
sintassi: finestra.print()
cosa: Apre la finestra di stampa del sistema per la pagina corrente. Stile e interruzioni di pagina si controllano con `@media print`; per un PDF automatico serve un altro approccio.
cerca: print stampa pagina webview window.print stampante pdf media print finestra stampa
concetto: web.stampa
livello: base
vedi: tauri.finestra-controlli-ts

```rust
// src-tauri/src/lib.rs
use tauri::WebviewWindow;

#[tauri::command]
fn stampa_rubrica(finestra: WebviewWindow) -> Result<(), String> {
    finestra.print().map_err(|e| e.to_string())
}
```

## Ingrandire o rimpicciolire il contenuto {#webview-zoom-ts}
sintassi: getCurrentWebview().setZoom(fattore)
cosa: `setZoom` cambia lo zoom della pagina (1 = 100%) senza toccare la finestra: tipico per i pulsanti «ingrandisci» e «riduci». Serve il permesso `core:webview:allow-set-webview-zoom`.
cerca: setZoom zoom webview ingrandire ridurre scala contenuto ctrl più meno accessibilità
livello: base
vedi: tauri.finestra-misure-ts

```ts
// src/main.ts
import { getCurrentWebview } from '@tauri-apps/api/webview'

let zoom = 1
async function cambiaZoom(passo: number) {
  zoom = Math.min(3, Math.max(0.5, zoom + passo))
  await getCurrentWebview().setZoom(zoom)
}
await cambiaZoom(0.25)
```
