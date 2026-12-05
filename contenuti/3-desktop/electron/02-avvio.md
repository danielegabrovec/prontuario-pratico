---
argomento: avvio
titolo: Avvio, ciclo di vita e struttura del progetto
intro: Creare il progetto, avviarlo e gestire apertura e chiusura dell’app.
---

## Creare il progetto con npm {#crea-progetto}
sintassi: npm install --save-dev electron
cosa: Crea una cartella con un `package.json` e installa Electron come dipendenza di sviluppo.
cerca: npm init install nuovo progetto setup devDependencies Electron failed to install correctly
concetto: build.crea-progetto
livello: base
prova: fermo
vedi: electron.package-json-main, electron.forge-crea

L’installazione scarica anche il programma di Electron, quindi la prima volta richiede un po’ di tempo.

```bash
mkdir rubrica-desktop
cd rubrica-desktop
npm init -y
npm install --save-dev electron
```

## Indicare il file principale nel package.json {#package-json-main}
sintassi: "main": "main.js"
cosa: Il campo `main` dice a Electron quale script avviare come processo principale.
cerca: package.json entry point main script start electron . configurazione
concetto: build.configurazione
livello: base
vedi: electron.avvia-app
prova: sintassi

Senza `main` Electron cerca `index.js`. Metti Electron tra le `devDependencies`: l’app impacchettata porta con sé il suo.

```json
{
  "name": "rubrica-desktop",
  "version": "1.0.0",
  "main": "main.js",
  "scripts": {
    "start": "electron ."
  },
  "devDependencies": {
    "electron": "^45.0.0"
  }
}
```

## Avviare l’app in sviluppo {#avvia-app}
sintassi: npx electron .
cosa: Lancia Electron nella cartella corrente: legge il `package.json`, trova `main` e apre l’app.
cerca: npm start run eseguire lanciare avviare electron punto
concetto: web.server-sviluppo
livello: base
ex: pl:framework-web/fw-build-diagnostica#4
prova: fermo
vedi: electron.package-json-main

Il punto significa «questa cartella». Se hai definito lo script `start`, puoi scrivere `npm start`.

```bash
npx electron .
```

## Scrivere l’app minima {#main-minimo}
sintassi: app.whenReady().then(funzione)
cosa: Il processo principale più piccolo possibile: aspetta che Electron sia pronto e apre una finestra.
cerca: hello world primo esempio main.js BrowserWindow whenReady template
concetto: avvio.punto-ingresso
livello: base
ex: pl:framework-web/fw-electron-htmx#1
vedi: electron.app-ready, electron.finestra-crea

Prima di `whenReady` non puoi creare finestre: il tentativo dà un errore.

```js
// main.js
const { app, BrowserWindow } = require('electron')

function creaFinestra() {
  const finestra = new BrowserWindow({ width: 800, height: 600 })
  finestra.loadFile('index.html')
}

app.whenReady().then(creaFinestra)
```

## Aspettare che l’app sia pronta {#app-ready}
sintassi: app.whenReady()
cosa: Restituisce una Promise che si risolve quando Electron ha finito l’inizializzazione.
cerca: ready evento pronta promise isReady await errore Cannot create BrowserWindow before ready
livello: base
vedi: electron.main-minimo

È l’alternativa moderna all’evento `ready`: puoi usarla con `then` oppure con `await` dentro una funzione `async`.

```js
// main.js
const { app } = require('electron')

console.log('pronta?', app.isReady()) // false

app.whenReady().then(() => {
  console.log('pronta?', app.isReady()) // true
})
```

## Chiudere l’app con l’ultima finestra {#window-all-closed}
sintassi: app.on('window-all-closed', funzione)
cosa: Quando si chiude l’ultima finestra, su Windows e Linux l’app deve terminare; su macOS di solito resta attiva.
cerca: chiusura darwin macOS quit exit platform ultima finestra chiusa
livello: base
vedi: electron.app-activate, electron.app-quit

Se non ascolti l’evento, Electron esce da solo alla chiusura dell’ultima finestra, macOS compreso. Ascoltandolo, la decisione passa a te.

```js
// main.js
const { app } = require('electron')

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
```

## Riaprire la finestra dal Dock su macOS {#app-activate}
sintassi: app.on('activate', funzione)
cosa: Su macOS, cliccando l’icona del Dock senza finestre aperte, l’app ne crea una nuova.
cerca: macOS dock activate riaprire finestra getAllWindows icona
livello: base
vedi: electron.window-all-closed

Registra `activate` solo dopo `whenReady`: l’evento può arrivare prima che l’app sia pronta.

```js
// main.js
const { app, BrowserWindow } = require('electron')

function creaFinestra() {
  new BrowserWindow({ width: 800, height: 600 }).loadFile('index.html')
}

app.whenReady().then(() => {
  creaFinestra()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) creaFinestra()
  })
})
```

## Uscire dall’app {#app-quit}
sintassi: app.quit()
cosa: Chiude tutte le finestre e termina l’app; prima di uscire arrivano `before-quit` e `will-quit`.
cerca: uscire chiudere terminare exit before-quit will-quit salvare
concetto: processo.esci
livello: base
vedi: electron.window-all-closed, electron.app-relaunch

`app.exit(codice)` esce subito, senza chiudere le finestre né lanciare gli eventi di uscita.

```js
// main.js
const { app } = require('electron')

app.on('before-quit', () => {
  console.log('Salvo i dati prima di uscire')
})

app.whenReady().then(() => {
  setTimeout(() => app.quit(), 3000)
})
```

## Leggere le versioni di app ed Electron {#versioni}
sintassi: process.versions.electron
cosa: Mostra la versione della tua app e quelle di Electron, Chromium e Node che stanno girando.
cerca: version versione chrome node getVersion about informazioni app.name
livello: base

La versione dell’app viene dal campo `version` del `package.json`.

```js
// main.js
const { app } = require('electron')

app.whenReady().then(() => {
  console.log(app.name, app.getVersion())
  console.log('Electron', process.versions.electron)
  console.log('Chromium', process.versions.chrome)
  console.log('Node', process.versions.node)
})
```

## Distinguere sviluppo e app impacchettata {#app-ispackaged}
sintassi: app.isPackaged
cosa: Vale `true` quando l’app è stata impacchettata per la distribuzione, `false` quando la lanci con `electron .`.
cerca: sviluppo produzione debug packaged dev mode ambiente loadURL
livello: medio
vedi: electron.devtools

In sviluppo spesso si carica il server del bundler; in produzione i file locali.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ width: 900, height: 600 })
  if (app.isPackaged) {
    finestra.loadFile('dist/index.html')
  } else {
    finestra.loadURL('http://localhost:5173')
  }
})
```

## Aprire gli strumenti di sviluppo {#devtools}
sintassi: finestra.webContents.openDevTools(opzioni)
cosa: Apre gli strumenti di Chromium (console, elementi, rete) per ispezionare la pagina della finestra.
cerca: debug console ispeziona F12 inspector openDevTools devtools detach
livello: base
ex: pl:framework-web/fw-build-diagnostica#5
vedi: electron.app-ispackaged

Con `mode: 'detach'` si aprono in una finestra a parte. Il processo principale non si debugga qui: serve il debugger di Node.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ width: 800, height: 600 })
  finestra.loadFile('index.html')
  finestra.webContents.openDevTools({ mode: 'detach' })
})
```

## Usare i moduli ES nel processo principale {#main-esm}
sintassi: import { app } from 'electron'
cosa: Con `"type": "module"` nel `package.json` il processo principale usa `import` invece di `require`.
cerca: esm import module mjs type module import.meta.dirname __dirname cjs
livello: medio
da: Electron 28

In ESM non esistono `__dirname` e `__filename`: usa `import.meta.dirname`. Il preload in sandbox resta CommonJS: chiamalo `preload.cjs`.

```js
// main.js (con "type": "module" nel package.json)
import { app, BrowserWindow } from 'electron'
import path from 'node:path'

app.whenReady().then(() => {
  const finestra = new BrowserWindow({
    webPreferences: { preload: path.join(import.meta.dirname, 'preload.cjs') },
  })
  finestra.loadFile('index.html')
})
```

## Creare un progetto con Electron Forge {#forge-crea}
sintassi: npm init electron-app@latest nome
cosa: Genera un progetto già pronto con script per avviare, impacchettare e creare gli installer.
cerca: forge scaffolding template vite webpack boilerplate init electron-app
concetto: build.crea-progetto
livello: base
prova: fermo
vedi: electron.forge-make, electron.forge-package

Forge è lo strumento ufficiale: aggiunge gli script `start`, `package` e `make` al `package.json`.

```bash
npm init electron-app@latest rubrica-forge
cd rubrica-forge
npm start
```

## Riavviare l’app {#app-relaunch}
sintassi: app.relaunch() poi app.exit(0)
cosa: `relaunch` prepara una nuova copia dell’app, che parte quando quella attuale esce; da solo non chiude niente, quindi va seguito da `exit` o `quit`.
cerca: restart riavvio riavviare relaunch rilanciare reset dopo impostazioni lingua aggiornamento argomenti execPath
livello: medio
vedi: electron.app-quit, electron.auto-update

Con `app.exit(0)` si esce subito; con `app.quit()` passano gli eventi di chiusura, che un `close` annullato con `preventDefault` può fermare. Con `args` puoi dare alla nuova copia argomenti diversi.

```js
// main.js
const { app, ipcMain } = require('electron')

app.whenReady().then(() => {
  ipcMain.on('app:riavvia', () => {
    app.relaunch({ args: process.argv.slice(1).concat(['--riavviata']) })
    app.exit(0)
  })
})
```
