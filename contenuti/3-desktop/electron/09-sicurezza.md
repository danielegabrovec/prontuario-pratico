---
argomento: sicurezza
titolo: Sicurezza
intro: Isolamento, sandbox, CSP, controllo dei messaggi e della navigazione: le difese di base di un’app Electron.
---

## Tenere attivo l’isolamento del contesto {#contesto-isolato}
sintassi: webPreferences: { contextIsolation: true }
cosa: Separa il codice del preload da quello della pagina, così la pagina non può toccare le API di Electron.
cerca: contextIsolation isolamento contesto sicurezza preload contextBridge prototype pollution default
livello: base
ex: pl:framework-web/fw-build-diagnostica#6
vedi: electron.context-bridge, electron.sandbox

È già attivo di default dalla versione 12: non spegnerlo mai. Scriverlo in modo esplicito rende chiara l’intenzione.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  new BrowserWindow({
    webPreferences: {
      contextIsolation: true,
    },
  })
})
```

## Non attivare nodeIntegration {#node-integration}
sintassi: webPreferences: { nodeIntegration: false }
cosa: Impedisce alla pagina di usare `require` e le API di Node: una pagina compromessa non può leggere file né lanciare programmi.
cerca: nodeIntegration require node pagina rischio xss rce sicurezza falso default
livello: base
vedi: electron.contesto-isolato

Il valore `false` è quello predefinito. Con `true` un solo script iniettato può eseguire comandi sul computer dell’utente.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  new BrowserWindow({
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  })
})
```

## Usare la sandbox per i renderer {#sandbox}
sintassi: webPreferences: { sandbox: true }
cosa: Esegue la pagina e il preload in un processo con permessi ridotti, come le schede di Chrome.
cerca: sandbox processo ristretto permessi preload require limitato chromium sicurezza sandboxed
livello: medio
vedi: electron.preload-contenuto

Attiva di default dalla versione 20. In sandbox il preload non può caricare moduli di Node arbitrari: il lavoro pesante resta nel processo principale.

```js
// main.js
const { app, BrowserWindow } = require('electron')
const path = require('node:path')

app.whenReady().then(() => {
  new BrowserWindow({
    webPreferences: {
      sandbox: true,
      preload: path.join(__dirname, 'preload.js'),
    },
  })
})
```

## Impostare la Content Security Policy nella pagina {#csp-meta}
sintassi: <meta http-equiv="Content-Security-Policy" content="…">
cosa: Un tag `meta` limita da dove la pagina può caricare script, stili e immagini: frena l’esecuzione di codice iniettato.
cerca: CSP content security policy meta script-src default-src self inline xss sicurezza html
livello: base
prova: esegui
vedi: electron.csp-header

Con `script-src 'self'` gli script dentro la pagina (inline) non girano più: mettili in file `.js` separati.

```html
<!doctype html>
<html lang="it">
  <head>
    <meta charset="utf-8">
    <meta http-equiv="Content-Security-Policy"
          content="default-src 'self'; script-src 'self'; img-src 'self' data:">
    <title>Rubrica</title>
  </head>
  <body>
    <h1>Rubrica</h1>
  </body>
</html>
```

## Impostare la CSP con gli header {#csp-header}
sintassi: session.webRequest.onHeadersReceived(funzione)
cosa: Aggiunge l’header `Content-Security-Policy` a ogni risposta, anche alle pagine caricate da un server.
cerca: CSP header onHeadersReceived webRequest session responseHeaders policy defaultSession
livello: medio
vedi: electron.csp-meta

Dalle pagine `file://` gli header non arrivano: per quelle serve il tag `meta`.

```js
// main.js
const { app, session } = require('electron')

app.whenReady().then(() => {
  session.defaultSession.webRequest.onHeadersReceived((dettagli, callback) => {
    callback({
      responseHeaders: {
        ...dettagli.responseHeaders,
        'Content-Security-Policy': ["default-src 'self'"],
      },
    })
  })
})
```

## Controllare chi manda un messaggio IPC {#valida-mittente}
sintassi: evento.senderFrame.url
cosa: Prima di rispondere, il gestore verifica che il messaggio arrivi da una pagina della tua app e non da un sito esterno.
cerca: senderFrame url validare mittente sender frame ipc sicurezza origine iframe fiducia
livello: medio
vedi: electron.ipc-valida

Ogni gestore che fa cose delicate (file, sistema) dovrebbe passare da questo controllo. Una pagina esterna caricata per errore non deve poter usare i tuoi canali.

```js
// main.js
const { app, ipcMain } = require('electron')

function eDellApp(evento) {
  return new URL(evento.senderFrame.url).protocol === 'file:'
}

app.whenReady().then(() => {
  ipcMain.handle('contatti:esporta', (evento) => {
    if (!eDellApp(evento)) throw new Error('Mittente non autorizzato')
    return 'esportazione avviata'
  })
})
```

## Bloccare l’apertura di nuove finestre {#set-window-open-handler}
sintassi: webContents.setWindowOpenHandler(funzione)
cosa: Intercetta `window.open` e i link con `target="_blank"`: restituendo `deny` la pagina non può creare finestre.
cerca: setWindowOpenHandler window.open target blank popup deny allow nuove finestre bloccare
livello: medio
vedi: electron.apri-link-esterni

Per impostazione predefinita Electron apre una nuova finestra con gli stessi privilegi: meglio negare e decidere caso per caso.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ width: 800, height: 600 })
  finestra.webContents.setWindowOpenHandler(() => {
    return { action: 'deny' }
  })
  finestra.loadFile('index.html')
})
```

## Mandare i link della pagina al browser di sistema {#apri-link-esterni}
sintassi: setWindowOpenHandler(({ url }) => …)
cosa: I link che escono dall’app si aprono nel browser dell’utente e non in una finestra Electron; solo se l’indirizzo è `https`.
cerca: link esterni target blank openExternal browser sistema https window open handler cliccare
livello: base
vedi: electron.shell-open-external, electron.set-window-open-handler

Così il sito esterno non gira mai dentro la tua app, con il suo preload e i suoi privilegi.

```js
// main.js
const { app, BrowserWindow, shell } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ width: 800, height: 600 })
  finestra.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) shell.openExternal(url)
    return { action: 'deny' }
  })
})
```

## Impedire la navigazione fuori dall’app {#will-navigate}
sintassi: webContents.on('will-navigate', funzione)
cosa: Se la pagina prova ad andare a un altro indirizzo, l’evento permette di bloccarla con `preventDefault()`.
cerca: will-navigate navigazione preventDefault blocco indirizzo redirect url esterno sicurezza link
livello: medio
vedi: electron.set-window-open-handler

Dal parametro leggi `url`. Senza il blocco, un link o un redirect potrebbe caricare un sito esterno nella tua finestra.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ width: 800, height: 600 })
  finestra.webContents.on('will-navigate', (dettagli) => {
    if (new URL(dettagli.url).protocol !== 'file:') {
      dettagli.preventDefault()
    }
  })
  finestra.loadFile('index.html')
})
```

## Negare i permessi del sito {#permessi}
sintassi: session.setPermissionRequestHandler(funzione)
cosa: Decide quali permessi (fotocamera, posizione, notifiche) la pagina può ottenere; tutto ciò che non consenti viene rifiutato.
cerca: permessi permission setPermissionRequestHandler fotocamera microfono geolocalizzazione notifiche callback sessione
livello: medio

Una lista di permessi ammessi è più sicura di una lista di quelli vietati.

```js
// main.js
const { app, session } = require('electron')

const ammessi = ['notifications']

app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((contenuti, permesso, callback) => {
    callback(ammessi.includes(permesso))
  })
})
```

## Non spegnere webSecurity {#web-security}
sintassi: webPreferences: { webSecurity: true }
cosa: `webSecurity` mantiene la same-origin policy e il blocco dei contenuti misti: con `false` la pagina può leggere dati di altri siti.
cerca: webSecurity cors same-origin allowRunningInsecureContent disattivare rischio cors errore sicurezza
livello: medio

Se un errore CORS ti tenta di disattivarlo, correggi il server o fai la richiesta dal processo principale: `webSecurity: false` in produzione è un buco.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  new BrowserWindow({
    webPreferences: {
      webSecurity: true,
      allowRunningInsecureContent: false,
    },
  })
})
```

## Scrivere nella pagina senza innerHTML {#xss-innerhtml}
sintassi: elemento.textContent = testo
cosa: Mostrare un dato con `textContent` lo tratta come testo; con `innerHTML` un nome malevolo diventerebbe codice.
cerca: xss innerHTML textContent iniezione script escape sanitizzare dati utente sicurezza pagina
livello: base
prova: esegui
vedi: electron.node-integration

In Electron un XSS è più grave che sul web: se la pagina ha accesso al preload, può chiamare tutti i canali IPC esposti.

```html
<!doctype html>
<html lang="it">
  <body>
    <ul id="elenco"></ul>
    <script>
      const nome = '<img src=x onerror=alert(1)>'
      const voce = document.createElement('li')
      voce.textContent = nome
      document.getElementById('elenco').append(voce)
    </script>
  </body>
</html>
```

## Servire le pagine con un protocollo personalizzato {#protocollo-app}
sintassi: protocol.handle('app', funzione)
cosa: Carica le pagine da un indirizzo come `app://…` invece di `file://`, con più controllo su percorsi e permessi.
cerca: protocol handle registerSchemesAsPrivileged app custom scheme net.fetch file path traversal
livello: avanzato
vedi: electron.load-file, electron.schema-privilegi, electron.protocol-handle-json

Controlla sempre che il percorso resti dentro la cartella delle pagine: un `..` nell’indirizzo potrebbe uscirne. Il controllo con `path.sep` evita anche cartelle vicine con lo stesso inizio di nome.

```js
// main.js
const { app, protocol, net } = require('electron')
const path = require('node:path')
const { pathToFileURL } = require('node:url')

protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true } }])

app.whenReady().then(() => {
  const radice = path.join(__dirname, 'pagine')
  protocol.handle('app', (richiesta) => {
    const file = path.join(radice, new URL(richiesta.url).pathname)
    if (!file.startsWith(radice + path.sep)) return new Response('Vietato', { status: 403 })
    return net.fetch(pathToFileURL(file).toString())
  })
})
```

## Chiudere le funzioni di Electron con i Fuses {#fuses}
sintassi: flipFuses(binario, { version: FuseVersion.V1, … })
cosa: I Fuses sono interruttori nel programma di Electron: spenti, disattivano funzioni pericolose come `ELECTRON_RUN_AS_NODE` prima di distribuire l’app.
cerca: fuses flipFuses RunAsNode asar integrity electron fuses sicurezza binario interruttori hardening
livello: avanzato
vedi: electron.forge-make

Si cambiano sul programma di Electron, non sull’app già installata; `flipFuses` restituisce una Promise. Electron Forge li imposta con un plugin.

```js
// fuses.js: si lancia con node dopo `npm run package`
const { flipFuses, FuseVersion, FuseV1Options } = require('@electron/fuses')

flipFuses('out/Rubrica-win32-x64/Rubrica.exe', {
  version: FuseVersion.V1,
  [FuseV1Options.RunAsNode]: false,
  [FuseV1Options.EnableNodeCliInspectArguments]: false,
  [FuseV1Options.OnlyLoadAppFromAsar]: true,
})
```
