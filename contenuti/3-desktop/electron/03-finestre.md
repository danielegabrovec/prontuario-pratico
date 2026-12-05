---
argomento: finestre
titolo: Finestre e webContents
intro: Creare e configurare finestre con BrowserWindow, caricare pagine e controllarle.
---

## Aprire una finestra {#finestra-crea}
sintassi: new BrowserWindow(opzioni)
cosa: Crea una finestra nativa con dentro una pagina web; le opzioni fissano dimensioni, titolo e comportamento.
cerca: BrowserWindow nuova finestra window width height titolo creare aprire
concetto: web.finestra
livello: base
vedi: electron.load-file, electron.finestra-ready-to-show

Si può chiamare solo dopo `app.whenReady()`. Conserva la finestra in una variabile se devi usarla più tardi (chiuderla, mandarle messaggi).

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({
    width: 900,
    height: 600,
    title: 'Rubrica',
  })
  finestra.loadFile('index.html')
})
```

## Fissare dimensioni minime e massime {#finestra-dimensioni}
sintassi: { minWidth, minHeight, maxWidth, maxHeight, resizable }
cosa: Impedisce all’utente di rimpicciolire o ingrandire la finestra oltre i limiti, oppure di ridimensionarla del tutto.
cerca: minWidth minHeight maxWidth resizable ridimensionare size setSize getSize limiti
livello: base
vedi: electron.finestra-posizione

Dopo la creazione usi `setSize(larghezza, altezza)` e `getSize()`. Con `resizable: false` l’utente non può più trascinare i bordi.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({
    width: 800,
    height: 600,
    minWidth: 480,
    minHeight: 320,
  })
  finestra.setSize(1000, 700)
  console.log(finestra.getSize()) // [1000, 700]
})
```

## Posizionare e centrare la finestra {#finestra-posizione}
sintassi: { x, y, center: true }
cosa: Decide dove compare la finestra sullo schermo, oppure la centra.
cerca: x y center centrare setPosition getPosition coordinate schermo posizione
livello: base
vedi: electron.finestra-dimensioni, electron.ricorda-finestra

Le coordinate sono in pixel dall’angolo in alto a sinistra dello schermo principale. Se non indichi nulla, il sistema sceglie la posizione.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ width: 600, height: 400, x: 100, y: 80 })
  finestra.center()
  console.log(finestra.getPosition())
})
```

## Caricare un file HTML locale {#load-file}
sintassi: finestra.loadFile(percorso, opzioni)
cosa: Mostra nella finestra un file HTML del tuo progetto; restituisce una Promise.
cerca: loadFile html locale index.html pagina percorso path.join __dirname query ERR_FILE_NOT_FOUND
concetto: web.avvio-app
livello: base
vedi: electron.load-url

Il percorso relativo parte dalla radice dell’app; con `path.join(__dirname, …)` non sbagli mai cartella. Con `{ query: { id: '3' } }` passi parametri alla pagina.

```js
// main.js
const { app, BrowserWindow } = require('electron')
const path = require('node:path')

app.whenReady().then(async () => {
  const finestra = new BrowserWindow({ width: 800, height: 600 })
  await finestra.loadFile(path.join(__dirname, 'index.html'), {
    query: { contatto: '3' },
  })
})
```

## Caricare un indirizzo web {#load-url}
sintassi: finestra.loadURL(indirizzo)
cosa: Apre nella finestra un indirizzo `http://` o `https://`, per esempio il server di sviluppo o un sito.
cerca: loadURL url sito web localhost server sviluppo vite https pagina remota
livello: base
vedi: electron.load-file, electron.app-ispackaged

Caricare siti esterni espone la tua app ai loro contenuti: tieni attivi l’isolamento e la sandbox.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(async () => {
  const finestra = new BrowserWindow({ width: 1000, height: 700 })
  try {
    await finestra.loadURL('http://localhost:5173')
  } catch (errore) {
    console.error('Il server non risponde', errore.message)
  }
})
```

## Mostrare la finestra quando è pronta {#finestra-ready-to-show}
sintassi: new BrowserWindow({ show: false })
cosa: Crea la finestra nascosta e la mostra solo al primo disegno, evitando il lampo bianco iniziale.
cerca: ready-to-show show false flash bianco lampo caricamento nascosta once
livello: base
vedi: electron.finestra-sfondo

L’evento arriva quando la pagina ha fatto il primo disegno. In alternativa imposta anche `backgroundColor`.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ width: 800, height: 600, show: false })
  finestra.once('ready-to-show', () => finestra.show())
  finestra.loadFile('index.html')
})
```

## Impostare titolo e colore di sfondo {#finestra-sfondo}
sintassi: { title, backgroundColor }
cosa: Dà un titolo alla finestra e un colore di fondo che si vede prima che la pagina sia disegnata.
cerca: title setTitle backgroundColor colore tema scuro dark sfondo bianco
livello: base
vedi: electron.finestra-ready-to-show

Il titolo della pagina (`title` nell’HTML) sostituisce quello della finestra, a meno che intercetti `page-title-updated`.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({
    width: 800,
    height: 600,
    title: 'Rubrica',
    backgroundColor: '#1e1e2e',
  })
  finestra.setTitle('Rubrica - Contatti')
})
```

## Creare una finestra senza cornice {#finestra-frameless}
sintassi: new BrowserWindow({ frame: false })
cosa: Toglie la barra del titolo e i bordi di sistema: il disegno della finestra è tutto della tua pagina.
cerca: frameless senza bordi barra titolo custom frame false app-region drag trascinare
livello: medio
vedi: electron.finestra-titlebar

Senza cornice la finestra non si sposta più: nella pagina serve un’area con lo stile CSS `-webkit-app-region: drag`. Dai tu i pulsanti di chiusura.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({
    width: 600,
    height: 400,
    frame: false,
  })
  finestra.loadFile('index.html')
})
```

## Personalizzare la barra del titolo {#finestra-titlebar}
sintassi: { titleBarStyle: 'hidden', titleBarOverlay }
cosa: Nasconde la barra del titolo ma lascia i pulsanti di sistema (chiudi, riduci, ingrandisci) sopra la pagina.
cerca: titleBarStyle hidden titleBarOverlay pulsanti finestra barra custom windows controls overlay
livello: avanzato
vedi: electron.finestra-frameless

Con `titleBarOverlay` scegli colore e altezza dell’area dei pulsanti. Su macOS i tre pulsanti restano a sinistra.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({
    width: 800,
    height: 600,
    titleBarStyle: 'hidden',
    titleBarOverlay: { color: '#1e1e2e', symbolColor: '#ffffff', height: 36 },
  })
  finestra.loadFile('index.html')
})
```

## Aprire una finestra figlia {#finestra-figlia}
sintassi: new BrowserWindow({ parent: finestra })
cosa: Una finestra figlia sta sempre sopra la finestra madre e si chiude insieme a lei.
cerca: parent figlia child secondaria sottofinestra palette finestra madre getChildWindows
livello: medio
vedi: electron.finestra-modale

Le due finestre restano indipendenti: l’utente può usare la madre mentre la figlia è aperta.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const principale = new BrowserWindow({ width: 900, height: 600 })
  const strumenti = new BrowserWindow({
    parent: principale,
    width: 300,
    height: 400,
  })
  console.log(principale.getChildWindows().length) // 1
})
```

## Aprire una finestra modale {#finestra-modale}
sintassi: new BrowserWindow({ parent, modal: true })
cosa: Una finestra modale blocca la finestra madre finché non viene chiusa.
cerca: modal modale blocca dialogo parent popup conferma finestra bloccante
livello: medio
vedi: electron.finestra-figlia, electron.dialog-message-box

Serve sempre `parent`: senza madre `modal` non ha effetto. Mostra la modale solo dopo `ready-to-show`.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const principale = new BrowserWindow({ width: 900, height: 600 })
  const modale = new BrowserWindow({
    parent: principale,
    modal: true,
    show: false,
    width: 400,
    height: 300,
  })
  modale.once('ready-to-show', () => modale.show())
  modale.loadFile('impostazioni.html')
})
```

## Passare a schermo intero {#finestra-fullscreen}
sintassi: finestra.setFullScreen(booleano)
cosa: Mette la finestra a schermo intero o la riporta alla dimensione normale; `isFullScreen()` dice lo stato.
cerca: fullscreen schermo intero F11 setFullScreen isFullScreen kiosk presentazione
livello: base
vedi: electron.finestra-stato

Per alternare, passa il contrario dello stato attuale. L’opzione `kiosk` è un’altra cosa: blocca l’app in modalità chiosco.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ width: 800, height: 600 })
  finestra.setFullScreen(!finestra.isFullScreen())
  finestra.on('enter-full-screen', () => console.log('Schermo intero'))
})
```

## Ingrandire, ridurre e ripristinare {#finestra-stato}
sintassi: finestra.maximize()
cosa: `maximize`, `minimize` e `restore` cambiano lo stato della finestra; `isMaximized` e `isMinimized` lo leggono.
cerca: maximize minimize restore massimizzare minimizzare ridurre icona stato isMaximized
livello: base
vedi: electron.finestra-fullscreen

Gli eventi `maximize`, `minimize` e `restore` ti avvisano anche quando è l’utente a cambiare lo stato.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ width: 800, height: 600 })
  finestra.on('maximize', () => console.log('Ingrandita'))
  finestra.maximize()
  console.log(finestra.isMaximized()) // true
  finestra.restore()
})
```

## Reagire alla chiusura della finestra {#finestra-chiudi}
sintassi: finestra.on('close', funzione)
cosa: L’evento `close` arriva prima della chiusura e si può annullare con `preventDefault()`; `closed` arriva dopo.
cerca: close closed preventDefault conferma chiusura salvare modifiche destroy Object has been destroyed
concetto: web.chiusura-finestra
livello: medio
vedi: electron.dialog-message-box

Dopo `closed` la finestra è distrutta: non usarla più. `destroy()` la chiude senza passare da `close`.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ width: 800, height: 600 })
  let modificato = true
  finestra.on('close', (evento) => {
    if (modificato) evento.preventDefault()
  })
  finestra.on('closed', () => console.log('Chiusa'))
})
```

## Tenere la finestra sopra le altre {#finestra-sempre-sopra}
sintassi: finestra.setAlwaysOnTop(booleano)
cosa: La finestra resta davanti a tutte le altre, anche quando non ha il focus.
cerca: alwaysOnTop sopra sempre in primo piano floating widget setAlwaysOnTop pin
livello: base

Utile per timer e piccoli strumenti. Si può anche impostare alla creazione con `alwaysOnTop: true`.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ width: 300, height: 200 })
  finestra.setAlwaysOnTop(true)
  console.log(finestra.isAlwaysOnTop()) // true
})
```

## Trovare le finestre aperte {#finestra-elenca}
sintassi: BrowserWindow.getAllWindows()
cosa: Restituisce l’elenco di tutte le finestre aperte; `getFocusedWindow()` quella attiva.
cerca: getAllWindows getFocusedWindow fromWebContents elenco finestre aperte attiva focus
livello: medio

Da un evento IPC risali alla finestra giusta con `BrowserWindow.fromWebContents(evento.sender)`.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  new BrowserWindow({ width: 400, height: 300 })
  new BrowserWindow({ width: 400, height: 300 })
  console.log(BrowserWindow.getAllWindows().length) // 2
  console.log(BrowserWindow.getFocusedWindow() !== null)
})
```

## Sapere quando la pagina ha finito di caricare {#did-finish-load}
sintassi: finestra.webContents.on('did-finish-load', funzione)
cosa: Parte quando la pagina è stata caricata; è il momento per mandarle i primi dati.
cerca: did-finish-load webContents caricata pronta dom-ready eventi pagina load
livello: base
vedi: electron.invia-al-renderer

Per i fallimenti ascolta `did-fail-load`. Il preload, se c’è, gira prima che la pagina cominci a caricarsi.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ width: 800, height: 600 })
  finestra.webContents.on('did-finish-load', () => {
    console.log('Caricata:', finestra.webContents.getTitle())
  })
  finestra.loadFile('index.html')
})
```

## Eseguire JavaScript nella pagina {#execute-javascript}
sintassi: finestra.webContents.executeJavaScript(codice)
cosa: Esegue un testo di codice dentro la pagina e restituisce il risultato in una Promise.
cerca: executeJavaScript eval pagina script iniettare risultato webContents codice
livello: avanzato
vedi: electron.invia-al-renderer

Mai passare dati dell’utente dentro il testo del codice: è un modo comodo per farsi iniettare script. Per scambiare dati usa l’IPC.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(async () => {
  const finestra = new BrowserWindow({ width: 800, height: 600 })
  await finestra.loadFile('index.html')
  const titolo = await finestra.webContents.executeJavaScript('document.title')
  console.log(titolo)
})
```

## Navigare indietro, avanti e ricaricare {#navigazione}
sintassi: finestra.webContents.reload()
cosa: `reload` ricarica la pagina; `navigationHistory.goBack()` e `goForward()` la muovono nella cronologia, `canGoBack()` dice se si può.
cerca: reload goBack goForward cronologia navigationHistory ricaricare indietro avanti
livello: medio

`reloadIgnoringCache()` ricarica senza usare la cache, comodo in sviluppo.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(async () => {
  const finestra = new BrowserWindow({ width: 800, height: 600 })
  await finestra.loadFile('index.html')
  const contenuti = finestra.webContents
  if (contenuti.navigationHistory.canGoBack()) contenuti.navigationHistory.goBack()
  contenuti.reload()
})
```

## Cambiare lo zoom della pagina {#zoom}
sintassi: finestra.webContents.setZoomFactor(fattore)
cosa: Ingrandisce o rimpicciolisce il contenuto della pagina; `1` è la grandezza normale.
cerca: zoom ingrandire rimpicciolire setZoomFactor getZoomFactor scala contenuto accessibilità
livello: medio

Lo zoom è legato al sito caricato: se la pagina cambia indirizzo, il fattore può tornare a `1`.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(async () => {
  const finestra = new BrowserWindow({ width: 800, height: 600 })
  await finestra.loadFile('index.html')
  finestra.webContents.setZoomFactor(1.25)
  console.log(finestra.webContents.getZoomFactor()) // 1.25
})
```
