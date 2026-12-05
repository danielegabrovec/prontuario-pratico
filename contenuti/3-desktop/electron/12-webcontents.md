---
argomento: webcontents
titolo: webContents: eventi e controllo della pagina
intro: Seguire il caricamento, la navigazione e la console della pagina; cercare, catturare e modificare ciò che mostra.
---

## Seguire le fasi del caricamento {#wc-eventi-caricamento}
sintassi: webContents.on('did-start-loading' | 'dom-ready' | 'did-stop-loading', funzione)
cosa: Gli eventi di `webContents` raccontano il caricamento: avvio, DOM pronto, fine; sono il posto giusto per mostrare un indicatore di attesa.
cerca: did-start-loading did-stop-loading dom-ready did-finish-load isLoading spinner attesa caricamento eventi
livello: base
vedi: electron.did-finish-load, electron.wc-did-fail-load

`dom-ready` arriva quando il documento è costruito ma immagini e stili possono ancora mancare; `did-stop-loading` quando la pagina ha finito del tutto.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ width: 800, height: 600 })
  const contenuti = finestra.webContents
  contenuti.on('did-start-loading', () => console.log('Caricamento…'))
  contenuti.on('dom-ready', () => console.log('DOM pronto'))
  contenuti.on('did-stop-loading', () => console.log('Fine, in corso:', contenuti.isLoading()))
  finestra.loadFile('index.html')
})
```

## Gestire un caricamento fallito {#wc-did-fail-load}
sintassi: webContents.on('did-fail-load', (evento, codice, descrizione, url, principale) => …)
cosa: Parte quando una pagina non si carica (server spento, file mancante, rete assente); nei parametri ci sono il codice e il motivo.
cerca: did-fail-load errore caricamento ERR_CONNECTION_REFUSED ERR_FILE_NOT_FOUND pagina offline errorCode loadFile
livello: base
vedi: electron.load-url

Il codice `-3` (annullato) arriva anche quando una navigazione ne sostituisce un’altra: ignoralo. Controlla `isMainFrame` per non reagire agli errori degli iframe.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ width: 800, height: 600 })
  finestra.webContents.on('did-fail-load', (evento, codice, descrizione, url, principale) => {
    if (!principale || codice === -3) return
    console.error(`Errore ${codice} (${descrizione}) su ${url}`)
    finestra.loadFile('offline.html')
  })
  finestra.loadURL('http://localhost:5173')
})
```

## Leggere titolo e indirizzo della pagina {#wc-titolo-url}
sintassi: webContents.getTitle() / getURL() / on('page-title-updated')
cosa: `getTitle` e `getURL` restituiscono titolo e indirizzo correnti; l’evento `page-title-updated` avvisa quando il titolo cambia.
cerca: getTitle getURL page-title-updated titolo pagina indirizzo corrente url finestra setTitle
livello: base

Per decidere tu il titolo della finestra intercetta l’evento e chiama `preventDefault()`: Electron non lo sostituirà.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ width: 800, height: 600 })
  finestra.webContents.on('page-title-updated', (evento, titolo) => {
    evento.preventDefault()
    finestra.setTitle(`Rubrica - ${titolo}`)
  })
  finestra.loadFile('index.html')
  finestra.webContents.once('did-finish-load', () => console.log(finestra.webContents.getURL()))
})
```

## Seguire i cambi di pagina {#wc-did-navigate}
sintassi: webContents.on('did-navigate' | 'did-navigate-in-page', (evento, url) => …)
cosa: `did-navigate` parte quando si passa a un’altra pagina; `did-navigate-in-page` quando cambia solo la parte dopo `#` o la cronologia di una single-page app.
cerca: did-navigate did-navigate-in-page hashchange pushState spa router cambio pagina indirizzo url cronologia
livello: base
vedi: electron.will-navigate

Serve per tenere aggiornata una barra degli indirizzi o per tracciare le schermate visitate.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ width: 800, height: 600 })
  finestra.webContents.on('did-navigate', (evento, url) => {
    console.log('Pagina:', url)
  })
  finestra.webContents.on('did-navigate-in-page', (evento, url, principale) => {
    if (principale) console.log('Dentro la pagina:', url)
  })
  finestra.loadFile('index.html')
})
```

## Salvare e ripristinare la cronologia {#wc-cronologia}
sintassi: webContents.navigationHistory.getAllEntries() / restore({ entries, index })
cosa: `getAllEntries` elenca le pagine visitate; `restore` le rimette in una finestra nuova, utile per riaprire le schede dell’ultima sessione.
cerca: navigationHistory getAllEntries restore getActiveIndex cronologia sessione schede riaprire entries
livello: medio
vedi: electron.navigazione

Ogni voce ha `url` e `title`. Salva anche `getActiveIndex()` per tornare alla pagina che era aperta.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(async () => {
  const prima = new BrowserWindow({ width: 800, height: 600, show: false })
  await prima.loadFile('index.html')
  const { navigationHistory } = prima.webContents
  const salvato = { entries: navigationHistory.getAllEntries(), index: navigationHistory.getActiveIndex() }

  const seconda = new BrowserWindow({ width: 800, height: 600 })
  await seconda.webContents.navigationHistory.restore(salvato)
})
```

## Cercare testo nella pagina {#wc-trova}
sintassi: webContents.findInPage(testo, opzioni)
cosa: Evidenzia le occorrenze di un testo nella pagina; l’evento `found-in-page` dice quante sono e a quale si è arrivati.
cerca: findInPage found-in-page stopFindInPage cerca nella pagina ctrl+f evidenzia occorrenze findNext
livello: medio

Chiudi la ricerca con `stopFindInPage('clearSelection')`. Con `{ findNext: true }` passi all’occorrenza successiva.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(async () => {
  const finestra = new BrowserWindow({ width: 800, height: 600 })
  await finestra.loadFile('index.html')
  finestra.webContents.on('found-in-page', (evento, risultato) => {
    console.log(`${risultato.activeMatchOrdinal} di ${risultato.matches}`)
  })
  finestra.webContents.findInPage('Anna')
})
```

## Catturare un’immagine della pagina {#wc-cattura}
sintassi: webContents.capturePage(rettangolo)
cosa: Restituisce in una Promise una `NativeImage` di ciò che la finestra mostra; `toPNG()` la trasforma in dati da salvare.
cerca: capturePage screenshot immagine png nativeImage toPNG toJPEG catturare schermata pagina rect
livello: base
vedi: electron.scrivi-file-main

Senza argomenti cattura l’area visibile. Passando `{ x, y, width, height }` catturi solo una parte.

```js
// main.js
const { app, BrowserWindow } = require('electron')
const fs = require('node:fs/promises')
const path = require('node:path')

app.whenReady().then(async () => {
  const finestra = new BrowserWindow({ width: 800, height: 600 })
  await finestra.loadFile('index.html')
  const immagine = await finestra.webContents.capturePage()
  await fs.writeFile(path.join(app.getPath('pictures'), 'rubrica.png'), immagine.toPNG())
})
```

## Aggiungere CSS alla pagina {#wc-insert-css}
sintassi: webContents.insertCSS(css) / removeInsertedCSS(chiave)
cosa: Inietta un foglio di stile nella pagina in esecuzione; la chiave restituita serve a toglierlo di nuovo.
cerca: insertCSS removeInsertedCSS stile iniettare css pagina tema dark personalizzare chiave
livello: base

Utile per temi o per correggere pagine che non controlli. Va rifatto a ogni caricamento: ascolta `did-finish-load`.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(async () => {
  const finestra = new BrowserWindow({ width: 800, height: 600 })
  await finestra.loadFile('index.html')
  const chiave = await finestra.webContents.insertCSS('body { font-size: 18px; }')
  console.log('Inserito', chiave)
  await finestra.webContents.removeInsertedCSS(chiave)
})
```

## Cambiare l’user agent {#wc-user-agent}
sintassi: webContents.setUserAgent(testo) / loadURL(url, { userAgent })
cosa: Cambia il nome con cui la pagina si presenta ai server, per esempio per ottenere la versione mobile di un sito.
cerca: userAgent setUserAgent getUserAgent loadURL browser identificazione header mobile chrome
livello: base
vedi: electron.load-url

Il valore predefinito contiene `Electron/…`: alcuni siti lo trattano in modo diverso da Chrome.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ width: 400, height: 800 })
  const base = finestra.webContents.getUserAgent()
  finestra.webContents.setUserAgent(base.replace(/Electron\/\S+ /, ''))
  finestra.loadURL('https://example.com', { userAgent: 'RubricaApp/1.0' })
})
```

## Leggere la console della pagina {#wc-console-message}
sintassi: webContents.on('console-message', (evento) => …)
cosa: Inoltra al terminale i `console.log` della pagina; l’evento ha `level`, `message`, `lineNumber` e `sourceId`.
cerca: console-message console.log pagina renderer terminale log inoltrare errori livello sourceId
livello: base
vedi: electron.devtools

Comodo nei test e nello sviluppo, quando i DevTools non sono aperti.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ width: 800, height: 600 })
  finestra.webContents.on('console-message', (evento) => {
    const { level, message, lineNumber } = evento
    console.log(`[pagina ${level}] ${message} (riga ${lineNumber})`)
  })
  finestra.loadFile('index.html')
})
```

## Aprire finestre della pagina con opzioni tue {#wc-window-open-override}
sintassi: setWindowOpenHandler(() => ({ action: 'allow', overrideBrowserWindowOptions }))
cosa: Se la pagina apre una finestra con `window.open`, puoi permetterlo ma decidere dimensioni e opzioni della nuova finestra.
cerca: setWindowOpenHandler overrideBrowserWindowOptions window.open popup allow opzioni finestra figlia dimensioni
livello: avanzato
vedi: electron.set-window-open-handler

Se la finestra nuova deve avere un preload o permessi diversi, indicali qui in `webPreferences`.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ width: 800, height: 600 })
  finestra.webContents.setWindowOpenHandler(({ url }) => {
    if (!url.startsWith('file:')) return { action: 'deny' }
    return { action: 'allow', overrideBrowserWindowOptions: { width: 420, height: 300, title: 'Dettaglio' } }
  })
  finestra.loadFile('index.html')
})
```

## Controllare la navigazione degli iframe {#wc-will-frame-navigate}
sintassi: webContents.on('will-frame-navigate', (evento) => …)
cosa: Come `will-navigate` ma vale per ogni frame, iframe compresi; `evento.isMainFrame` distingue la pagina principale.
cerca: will-frame-navigate iframe navigazione frame bloccare preventDefault isMainFrame url sicurezza incorporato
livello: avanzato
vedi: electron.will-navigate

`will-navigate` non scatta per gli iframe: se la pagina ne incorpora, questo evento è l’unico punto in cui bloccarli.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ width: 800, height: 600 })
  finestra.webContents.on('will-frame-navigate', (evento) => {
    if (new URL(evento.url).protocol !== 'file:') {
      evento.preventDefault()
      console.log('Bloccato', evento.url, evento.isMainFrame ? '(pagina)' : '(iframe)')
    }
  })
  finestra.loadFile('index.html')
})
```

## Evitare che la pagina rallenti in background {#background-throttling}
sintassi: webPreferences: { backgroundThrottling: false }
cosa: Quando la finestra è nascosta o coperta Chromium rallenta timer e animazioni; con `backgroundThrottling: false` la pagina continua a girare a velocità piena.
cerca: backgroundThrottling timer setInterval rallenta nascosta minimizzata background throttle requestAnimationFrame app tray
livello: medio
vedi: electron.tray-nascondi, electron.power-blocker

Consuma più CPU e batteria: usalo solo per ciò che deve restare vivo (orologi, chat, riproduzione). Si può cambiare anche a runtime con `finestra.webContents.backgroundThrottling = false`.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: { backgroundThrottling: false },
  })
  finestra.loadFile('index.html')
  console.log(finestra.webContents.backgroundThrottling) // false
})
```
