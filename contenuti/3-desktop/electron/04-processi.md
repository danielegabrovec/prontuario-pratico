---
argomento: processi
titolo: Processi: main, renderer, preload e utility
intro: Chi esegue che cosa in un’app Electron e come si separano i compiti.
---

## Sapere in quale processo gira il codice {#process-type}
sintassi: process.type
cosa: Restituisce il tipo di processo: `'browser'` è il processo principale, `'renderer'` una pagina, `'utility'` un processo di servizio.
cerca: process.type main renderer browser capire processo dove gira contextIsolation
livello: base
vedi: electron.processo-main, electron.processo-renderer

Il nome `'browser'` per il processo principale è storico: è il processo che gestisce il «browser» Chromium.

```js
// main.js
const { app } = require('electron')

app.whenReady().then(() => {
  console.log(process.type) // 'browser'
  console.log(process.pid)
})
```

## Usare le API di sistema nel processo principale {#processo-main}
sintassi: const fs = require('node:fs')
cosa: Il processo principale gira in Node: ha accesso a file, rete e sistema operativo, e crea le finestre.
cerca: main process principale node fs os accesso sistema finestre app unico
livello: base
vedi: electron.processo-renderer

C’è un solo processo principale per app. Se si blocca, si blocca tutta l’interfaccia: lascia fare il lavoro lungo ad altri processi.

```js
// main.js
const { app } = require('electron')
const fs = require('node:fs')
const path = require('node:path')

app.whenReady().then(() => {
  const pacchetto = path.join(app.getAppPath(), 'package.json')
  const dati = JSON.parse(fs.readFileSync(pacchetto, 'utf8'))
  console.log(dati.name, dati.version)
})
```

## Scrivere la pagina del processo renderer {#processo-renderer}
sintassi: <script> nella pagina HTML
cosa: Ogni finestra ha un renderer che esegue la pagina come un normale sito: DOM e API del browser, ma niente Node.
cerca: renderer pagina html dom sandbox process browser require is not defined
livello: base
prova: esegui
vedi: electron.preload-collega

Se la pagina ha bisogno di file o di sistema, li chiede al processo principale tramite il preload.

```html
<!doctype html>
<html lang="it">
  <body>
    <p id="esito"></p>
    <script>
      document.getElementById('esito').textContent = typeof require
    </script>
  </body>
</html>
```

## Collegare uno script preload alla finestra {#preload-collega}
sintassi: webPreferences: { preload: percorso }
cosa: Indica lo script che viene eseguito in ogni pagina della finestra, prima di tutti gli altri script.
cerca: preload webPreferences path.join __dirname script collegare preload.js Unable to load preload script
livello: base
vedi: electron.preload-contenuto, electron.context-bridge

Il percorso deve essere assoluto: costruiscilo con `path.join(__dirname, …)`.

```js
// main.js
const { app, BrowserWindow } = require('electron')
const path = require('node:path')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
    },
  })
  finestra.loadFile('index.html')
})
```

## Sapere cosa può fare lo script preload {#preload-contenuto}
sintassi: require('electron').contextBridge
cosa: Il preload gira nel renderer ma con una parte delle API di Node e di Electron: è il ponte tra pagina e processo principale.
cerca: preload contextBridge ipcRenderer DOMContentLoaded sandbox moduli permessi ponte
livello: base
vedi: electron.context-bridge

In sandbox il preload può usare solo `require` di alcuni moduli (`electron`, `events`, `timers`, `url`): non `fs` né `path`.

```js
// preload.js
window.addEventListener('DOMContentLoaded', () => {
  const versione = process.versions.electron
  const etichetta = document.getElementById('versione')
  if (etichetta) etichetta.textContent = `Electron ${versione}`
})
```

## Eseguire lavoro pesante in un processo utility {#utility-fork}
sintassi: utilityProcess.fork(percorso)
cosa: Avvia uno script Node in un processo separato, così i calcoli lunghi non bloccano l’interfaccia.
cerca: utilityProcess fork processo figlio worker calcolo pesante postMessage thread bloccare
livello: avanzato
vedi: electron.utility-figlio

È l’equivalente Electron di `child_process.fork`, ma usa Chromium ed è collegato con messaggi.

```js
// main.js
const { app, utilityProcess } = require('electron')
const path = require('node:path')

app.whenReady().then(() => {
  const figlio = utilityProcess.fork(path.join(__dirname, 'lavoro.js'))
  figlio.on('message', (risultato) => console.log('Risultato:', risultato))
  figlio.postMessage({ numero: 40 })
})
```

## Ricevere e rispondere nel processo utility {#utility-figlio}
sintassi: process.parentPort.on('message', funzione)
cosa: Lo script del processo utility riceve i messaggi dal processo principale con `parentPort` e risponde con `postMessage`.
cerca: parentPort utilityProcess messaggio figlio risposta postMessage worker lavoro.js
livello: avanzato
vedi: electron.utility-fork

Il messaggio arriva dentro la proprietà `data` dell’evento.

```js
// lavoro.js
function fibonacci(n) {
  return n < 2 ? n : fibonacci(n - 1) + fibonacci(n - 2)
}

process.parentPort.on('message', (evento) => {
  const { numero } = evento.data
  process.parentPort.postMessage(fibonacci(numero))
})
```

## Leggere l’uso di CPU e memoria dei processi {#app-metrics}
sintassi: app.getAppMetrics()
cosa: Restituisce un elenco con un elemento per ogni processo dell’app: identificativo, tipo, CPU e memoria.
cerca: getAppMetrics cpu memoria processi pid monitor prestazioni consumo ram percentCPUUsage
livello: avanzato

Utile per capire quale finestra consuma di più: ogni finestra ha un renderer con il suo `pid`.

```js
// main.js
const { app } = require('electron')

app.whenReady().then(() => {
  for (const processo of app.getAppMetrics()) {
    console.log(processo.pid, processo.type, processo.cpu.percentCPUUsage)
  }
})
```

## Gestire un renderer che si blocca {#render-process-gone}
sintassi: finestra.webContents.on('render-process-gone', funzione)
cosa: Parte quando il processo della pagina termina in modo anomalo; nei dettagli c’è il motivo.
cerca: crash render-process-gone unresponsive blocco pagina morta reason killed ricaricare
livello: avanzato
vedi: electron.navigazione

Il motivo (`reason`) vale per esempio `crashed`, `oom` o `killed`. Ricaricare la finestra con `reload()` di solito la rimette in piedi.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ width: 800, height: 600 })
  finestra.webContents.on('render-process-gone', (evento, dettagli) => {
    console.error('Pagina terminata:', dettagli.reason)
    finestra.reload()
  })
  finestra.loadFile('index.html')
})
```
