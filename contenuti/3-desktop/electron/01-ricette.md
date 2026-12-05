---
argomento: ricette
titolo: Ricette pronte
intro: Le cose più cercate in un’app Electron, ognuna completa: il blocco «Completo» è il processo principale (main.js).
---

## Creare un’app con una finestra {#ricetta-app-minima}
tipo: ricetta
cosa: Un progetto minimo ma corretto: `package.json`, una pagina, il processo principale e la gestione di apertura e chiusura.
cerca: hello world primo progetto finestra app minima scheletro template main.js index.html
concetto: web.finestra
livello: base
vedi: electron.main-minimo, electron.window-all-closed

### 1. Il package.json
cosa: `main` indica il file del processo principale; lo script `start` lancia l’app.

```json
{
  "name": "rubrica-desktop",
  "version": "1.0.0",
  "main": "main.js",
  "scripts": { "start": "electron ." },
  "devDependencies": { "electron": "^45.0.0" }
}
```

### 2. La pagina
cosa: Una normale pagina HTML: Electron la mostra come farebbe un browser.

```html
<!doctype html>
<html lang="it">
  <head><meta charset="utf-8"><title>Rubrica</title></head>
  <body><h1>Rubrica</h1></body>
</html>
```

### 3. Il processo principale
cosa: Crea la finestra quando l’app è pronta; su macOS la riapre dal Dock e non esce con l’ultima finestra.

```js
app.whenReady().then(creaFinestra)
```

### Completo

```js
// main.js
const { app, BrowserWindow } = require('electron')
const path = require('node:path')

function creaFinestra() {
  const finestra = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: { preload: path.join(__dirname, 'preload.js') },
  })
  finestra.loadFile('index.html')
}

app.whenReady().then(() => {
  creaFinestra()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) creaFinestra()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
```

## Salvare le impostazioni in un file JSON {#ricetta-impostazioni}
tipo: ricetta
cosa: Legge e scrive le preferenze dell’utente in `impostazioni.json`, dentro la cartella dei dati dell’app, e le offre alla pagina via IPC.
cerca: impostazioni preferenze config userData json salvare leggere persistenza settings store
concetto: web.salva-locale
livello: medio
vedi: electron.get-path-userdata, electron.ipc-handle

### 1. Scegliere il file
cosa: `userData` è la cartella giusta per i dati dell’app: esiste su ogni sistema ed è scrivibile.

```js
const file = path.join(app.getPath('userData'), 'impostazioni.json')
```

### 2. Leggere con i valori predefiniti
cosa: Se il file manca o è rovinato si usano i valori predefiniti; quelli salvati li sovrascrivono.

```js
const testo = await fs.readFile(file, 'utf8')
return { ...predefinite, ...JSON.parse(testo) }
```

### 3. Salvare solo le chiavi note
cosa: Il processo principale scarta le chiavi che non conosce, perché i dati arrivano dalla pagina. `Object.hasOwn` esclude anche nomi ereditati come `toString`.

```js
const valide = Object.fromEntries(Object.entries(nuove).filter(([chiave]) => Object.hasOwn(predefinite, chiave)))
```

### 4. Esporre le funzioni nel preload
cosa: La pagina riceve solo due funzioni, `leggiImpostazioni` e `salvaImpostazioni`.

```js
// preload.js
const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('api', {
  leggiImpostazioni: () => ipcRenderer.invoke('impostazioni:leggi'),
  salvaImpostazioni: (nuove) => ipcRenderer.invoke('impostazioni:salva', nuove),
})
```

### Completo

```js
// main.js
const { app, BrowserWindow, ipcMain } = require('electron')
const fs = require('node:fs/promises')
const path = require('node:path')

const predefinite = { tema: 'chiaro', lingua: 'it', ultimaRicerca: '' }
const percorso = () => path.join(app.getPath('userData'), 'impostazioni.json')

async function leggiImpostazioni() {
  try {
    const testo = await fs.readFile(percorso(), 'utf8')
    return { ...predefinite, ...JSON.parse(testo) }
  } catch {
    return { ...predefinite }
  }
}

async function salvaImpostazioni(nuove) {
  const valide = Object.fromEntries(Object.entries(nuove).filter(([chiave]) => Object.hasOwn(predefinite, chiave)))
  const risultato = { ...(await leggiImpostazioni()), ...valide }
  await fs.mkdir(app.getPath('userData'), { recursive: true })
  await fs.writeFile(percorso(), JSON.stringify(risultato, null, 2))
  return risultato
}

app.whenReady().then(() => {
  ipcMain.handle('impostazioni:leggi', () => leggiImpostazioni())
  ipcMain.handle('impostazioni:salva', (evento, nuove) => {
    if (typeof nuove !== 'object' || nuove === null) throw new TypeError('Impostazioni non valide')
    return salvaImpostazioni(nuove)
  })
  const finestra = new BrowserWindow({
    width: 600,
    height: 400,
    webPreferences: { preload: path.join(__dirname, 'preload.js') },
  })
  finestra.loadFile('index.html')
})
```

## Aprire un file e mostrarne il testo {#ricetta-apri-file}
tipo: ricetta
cosa: Un pulsante nella pagina apre il dialogo di sistema; il processo principale legge il file e rimanda il testo alla pagina.
cerca: apri file dialogo leggere testo txt mostrare contenuto showOpenDialog readFile pulsante
concetto: web.dialogo-file
livello: medio
vedi: electron.dialog-apri, electron.leggi-file-main

### 1. Il gestore nel processo principale
cosa: Mostra il dialogo agganciato alla finestra giusta, legge il file scelto e restituisce nome e testo; `null` se l’utente annulla.

```js
const esito = await dialog.showOpenDialog(finestra, { properties: ['openFile'] })
if (esito.canceled) return null
```

### 2. Il preload
cosa: Espone una sola funzione, `apriFile`.

```js
// preload.js
const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('api', {
  apriFile: () => ipcRenderer.invoke('file:apri'),
})
```

### 3. La pagina
cosa: Il pulsante chiama `window.api.apriFile()` e scrive il testo con `textContent`, mai con `innerHTML`.

```html
<button id="apri">Apri file</button>
<pre id="testo"></pre>
<script>
  document.getElementById('apri').addEventListener('click', async () => {
    const file = await window.api.apriFile()
    if (file) document.getElementById('testo').textContent = file.testo
  })
</script>
```

### Completo

```js
// main.js
const { app, BrowserWindow, dialog, ipcMain } = require('electron')
const fs = require('node:fs/promises')
const path = require('node:path')

ipcMain.handle('file:apri', async (evento) => {
  const finestra = BrowserWindow.fromWebContents(evento.sender)
  const esito = await dialog.showOpenDialog(finestra, {
    title: 'Apri un file di testo',
    properties: ['openFile'],
    filters: [{ name: 'Testo', extensions: ['txt', 'md', 'csv'] }],
  })
  if (esito.canceled) return null
  const percorso = esito.filePaths[0]
  return { nome: path.basename(percorso), testo: await fs.readFile(percorso, 'utf8') }
})

app.whenReady().then(() => {
  const finestra = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: { preload: path.join(__dirname, 'preload.js') },
  })
  finestra.loadFile('index.html')
})
```

## Chiamare il processo principale in sicurezza {#ricetta-ipc-sicuro}
tipo: ricetta
cosa: Una ricerca nella rubrica con tutte le difese: preload minimo, controllo del mittente, controllo degli argomenti, isolamento attivo.
cerca: ipc sicuro sicurezza contextBridge validare argomenti mittente ricerca invoke handle isolamento
concetto: web.comunicazione-nativa
livello: medio
vedi: electron.context-bridge, electron.valida-mittente, electron.ipc-valida

### 1. Il preload espone una funzione per azione
cosa: La pagina chiama `cercaContatti`; non conosce il canale né `ipcRenderer`.

```js
// preload.js
const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('api', {
  cercaContatti: (testo) => ipcRenderer.invoke('contatti:cerca', testo),
})
```

### 2. Il gestore controlla mittente e dati
cosa: Se il mittente non è una pagina dell’app o l’argomento non è un testo breve, il gestore rifiuta.

```js
if (!mittenteFidato(evento)) throw new Error('Mittente non autorizzato')
if (typeof testo !== 'string' || testo.length > 50) throw new TypeError('Testo non valido')
```

### 3. La pagina usa il risultato
cosa: Il risultato è un elenco semplice di oggetti: la pagina lo mostra con `textContent`.

```js
const trovati = await window.api.cercaContatti('anna')
console.log(trovati.map((contatto) => contatto.nome))
```

### Completo

```js
// main.js
const { app, BrowserWindow, ipcMain } = require('electron')
const path = require('node:path')

const contatti = [
  { id: 1, nome: 'Anna Bianchi', citta: 'Roma' },
  { id: 2, nome: 'Marco Conti', citta: 'Milano' },
  { id: 3, nome: 'Giulia Amato', citta: 'Torino' },
]

function mittenteFidato(evento) {
  return new URL(evento.senderFrame.url).protocol === 'file:'
}

ipcMain.handle('contatti:cerca', (evento, testo) => {
  if (!mittenteFidato(evento)) throw new Error('Mittente non autorizzato')
  if (typeof testo !== 'string' || testo.length > 50) throw new TypeError('Testo non valido')
  const cercato = testo.toLowerCase()
  return contatti.filter((contatto) => contatto.nome.toLowerCase().includes(cercato))
})

app.whenReady().then(() => {
  const finestra = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })
  finestra.loadFile('index.html')
})
```

## Mettere l’app nella barra delle notifiche {#ricetta-tray}
tipo: ricetta
cosa: L’app resta attiva con un’icona nella Tray: la chiusura della finestra la nasconde, il menu dell’icona la riapre o esce.
cerca: tray icona barra notifiche nascondere background minimizza menu esci system tray residente
concetto: web.icona-tray
livello: medio
vedi: electron.tray-crea, electron.tray-nascondi

### 1. Nascondere la finestra alla chiusura
cosa: Finché non si sta davvero uscendo, `close` viene annullato e la finestra si nasconde.

```js
finestra.on('close', (evento) => {
  if (!inUscita) {
    evento.preventDefault()
    finestra.hide()
  }
})
```

### 2. Creare l’icona con il suo menu
cosa: La `Tray` va tenuta in una variabile del modulo; il menu ha «Apri» ed «Esci».

```js
tray = new Tray(nativeImage.createFromPath(path.join(__dirname, 'icona.png')))
tray.setContextMenu(Menu.buildFromTemplate([{ label: 'Esci', click: () => app.quit() }]))
```

### Completo

```js
// main.js
const { app, BrowserWindow, Menu, Tray, nativeImage } = require('electron')
const path = require('node:path')

let finestra = null
let tray = null
let inUscita = false

function creaFinestra() {
  finestra = new BrowserWindow({ width: 800, height: 600 })
  finestra.loadFile('index.html')
  finestra.on('close', (evento) => {
    if (!inUscita) {
      evento.preventDefault()
      finestra.hide()
    }
  })
}

function mostra() {
  finestra.show()
  finestra.focus()
}

app.on('before-quit', () => {
  inUscita = true
})

app.whenReady().then(() => {
  creaFinestra()
  tray = new Tray(nativeImage.createFromPath(path.join(__dirname, 'icona.png')))
  tray.setToolTip('Rubrica')
  tray.on('click', mostra)
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Apri rubrica', click: mostra },
    { type: 'separator' },
    { label: 'Esci', click: () => app.quit() },
  ]))
})
```

## Impedire che l’app si apra due volte {#ricetta-istanza-unica}
tipo: ricetta
cosa: La seconda copia dell’app esce subito; la prima porta in primo piano la sua finestra.
cerca: istanza unica single instance lock second-instance doppia copia già aperta focus
concetto: web.istanza-unica
livello: medio
vedi: electron.app-quit, tauri.ricetta-istanza-singola

### 1. Chiedere il blocco
cosa: `requestSingleInstanceLock` restituisce `true` solo alla prima copia; alle altre `false`.

```js
const principale = app.requestSingleInstanceLock()
if (!principale) app.quit()
```

### 2. Reagire alla seconda apertura
cosa: La prima copia riceve `second-instance` e porta la finestra davanti, anche se era ridotta a icona.

```js
app.on('second-instance', () => {
  if (finestra.isMinimized()) finestra.restore()
  finestra.focus()
})
```

### Completo

```js
// main.js
const { app, BrowserWindow } = require('electron')

let finestra = null

if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  app.on('second-instance', () => {
    if (!finestra) return
    if (finestra.isMinimized()) finestra.restore()
    finestra.focus()
  })

  app.whenReady().then(() => {
    finestra = new BrowserWindow({ width: 800, height: 600 })
    finestra.loadFile('index.html')
  })
}
```

## Ricordare dimensione e posizione della finestra {#ricorda-finestra}
tipo: ricetta
cosa: Alla chiusura salva posizione, dimensioni e stato di ingrandimento; all’avvio la finestra riappare dov’era.
cerca: ricordare dimensione posizione finestra bounds getNormalBounds maximize stato salvare riaprire
concetto: web.stato-finestra
livello: medio
vedi: electron.finestra-posizione, electron.get-path-userdata, tauri.window-state-rust

### 1. Leggere lo stato salvato
cosa: Se il file non c’è, si parte con una dimensione di base e la posizione sceglie il sistema.

```js
const stato = leggiStato()
```

### 2. Creare la finestra con quei valori
cosa: Con `x` e `y` non definiti il sistema decide dove metterla.

```js
const finestra = new BrowserWindow({ x: stato.x, y: stato.y, width: stato.width, height: stato.height })
```

### 3. Salvare alla chiusura
cosa: `getNormalBounds()` dà le misure della finestra non ingrandita: così il ripristino funziona anche da ingrandita.

```js
const stato = { ...finestra.getNormalBounds(), maximized: finestra.isMaximized() }
```

### Completo

```js
// main.js
const { app, BrowserWindow } = require('electron')
const fs = require('node:fs')
const path = require('node:path')

const file = () => path.join(app.getPath('userData'), 'finestra.json')

function leggiStato() {
  try {
    return JSON.parse(fs.readFileSync(file(), 'utf8'))
  } catch {
    return { width: 900, height: 600 }
  }
}

function salvaStato(finestra) {
  const stato = { ...finestra.getNormalBounds(), maximized: finestra.isMaximized() }
  fs.writeFileSync(file(), JSON.stringify(stato))
}

app.whenReady().then(() => {
  const stato = leggiStato()
  const finestra = new BrowserWindow({
    x: stato.x,
    y: stato.y,
    width: stato.width,
    height: stato.height,
  })
  if (stato.maximized) finestra.maximize()
  finestra.on('close', () => salvaStato(finestra))
  finestra.loadFile('index.html')
})
```

## Esportare la rubrica con Salva con nome {#ricetta-esporta}
tipo: ricetta
cosa: Un pulsante della pagina apre «Salva con nome»; il processo principale scrive i contatti in un file CSV nel punto scelto.
cerca: esporta csv salva con nome showSaveDialog writeFile rubrica export file scaricare dati
concetto: web.dialogo-salva
livello: medio
vedi: electron.dialog-salva, electron.scrivi-file-main

### 1. Scegliere dove salvare
cosa: `showSaveDialog` restituisce il percorso, ma non scrive niente.

```js
const esito = await dialog.showSaveDialog(finestra, { defaultPath: 'rubrica.csv' })
if (esito.canceled) return false
```

### 2. Scrivere il file
cosa: Costruisce le righe del CSV e le scrive nel percorso scelto.

```js
await fs.writeFile(esito.filePath, ['Nome;Email', ...righe].join('\n'), 'utf8')
```

### 3. Chiamarlo dal preload
cosa: La pagina riceve `true` se il file è stato scritto, `false` se l’utente ha annullato.

```js
// preload.js
contextBridge.exposeInMainWorld('api', {
  esportaRubrica: () => ipcRenderer.invoke('contatti:esporta'),
})
```

### Completo

```js
// main.js
const { app, BrowserWindow, dialog, ipcMain } = require('electron')
const fs = require('node:fs/promises')
const path = require('node:path')

const contatti = [
  { nome: 'Anna Bianchi', email: 'anna@example.com' },
  { nome: 'Marco Conti', email: 'marco@example.com' },
]

ipcMain.handle('contatti:esporta', async (evento) => {
  const finestra = BrowserWindow.fromWebContents(evento.sender)
  const esito = await dialog.showSaveDialog(finestra, {
    title: 'Esporta la rubrica',
    defaultPath: 'rubrica.csv',
    filters: [{ name: 'CSV', extensions: ['csv'] }],
  })
  if (esito.canceled) return false
  const righe = contatti.map((contatto) => `${contatto.nome};${contatto.email}`)
  await fs.writeFile(esito.filePath, ['Nome;Email', ...righe].join('\n'), 'utf8')
  return true
})

app.whenReady().then(() => {
  const finestra = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: { preload: path.join(__dirname, 'preload.js') },
  })
  finestra.loadFile('index.html')
})
```

## Avviare l’app all’accesso del sistema {#ricetta-avvio-login}
tipo: ricetta
cosa: Un’opzione permette di far partire l’app quando l’utente accede al computer; il processo principale la legge e la imposta.
cerca: avvio automatico login startup openAtLogin setLoginItemSettings computer boot
concetto: web.avvio-automatico
livello: medio
vedi: electron.app-ispackaged

### 1. Leggere lo stato attuale
cosa: `getLoginItemSettings()` dice se l’app è già registrata per l’avvio automatico.

```js
const attivo = app.getLoginItemSettings().openAtLogin
```

### 2. Cambiarlo
cosa: `setLoginItemSettings` registra o toglie l’app; funziona su Windows e macOS, non su Linux.

```js
app.setLoginItemSettings({ openAtLogin: true })
```

### Completo

```js
// main.js
const { app, ipcMain } = require('electron')

function avvioAutomatico() {
  return app.getLoginItemSettings().openAtLogin
}

app.whenReady().then(() => {
  ipcMain.handle('avvio:leggi', () => avvioAutomatico())
  ipcMain.handle('avvio:imposta', (evento, attivo) => {
    if (typeof attivo !== 'boolean') throw new TypeError('Valore non valido')
    app.setLoginItemSettings({ openAtLogin: attivo })
    return avvioAutomatico()
  })
})
```

## Seguire il tema chiaro o scuro {#ricetta-tema}
tipo: ricetta
cosa: L’app usa il tema del sistema; l’utente può forzare chiaro o scuro e la pagina si adatta con la media query CSS.
cerca: tema scuro chiaro dark mode nativeTheme themeSource prefers-color-scheme sistema impostazione
concetto: web.tema-scuro
livello: medio
vedi: electron.native-theme

### 1. Scegliere il tema dal processo principale
cosa: `themeSource` accetta `system`, `light` o `dark` e cambia anche `prefers-color-scheme` nella pagina.

```js
nativeTheme.themeSource = 'dark'
```

### 2. Usare la media query nel CSS
cosa: La pagina non ha bisogno di JavaScript: il browser applica le regole giuste.

```css
body { background: #ffffff; color: #1b1b1b; }
@media (prefers-color-scheme: dark) {
  body { background: #1e1e2e; color: #e6e6e6; }
}
```

### Completo

```js
// main.js
const { app, BrowserWindow, ipcMain, nativeTheme } = require('electron')
const path = require('node:path')

app.whenReady().then(() => {
  ipcMain.handle('tema:leggi', () => nativeTheme.themeSource)
  ipcMain.handle('tema:imposta', (evento, scelta) => {
    if (!['system', 'light', 'dark'].includes(scelta)) throw new TypeError('Tema non valido')
    nativeTheme.themeSource = scelta
    return nativeTheme.shouldUseDarkColors
  })

  const finestra = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: { preload: path.join(__dirname, 'preload.js') },
  })
  nativeTheme.on('updated', () => {
    finestra.webContents.send('tema:cambiato', nativeTheme.shouldUseDarkColors)
  })
  finestra.loadFile('index.html')
})
```

## Scaricare un file e mostrare l’avanzamento {#ricetta-download}
tipo: ricetta
cosa: Intercetta il download di una finestra, lo salva nella cartella Download e stampa la percentuale fino alla fine.
cerca: download scaricare file will-download DownloadItem progresso setSavePath downloadURL percentuale
livello: avanzato
vedi: electron.get-path-sistema

### 1. Ascoltare will-download
cosa: L’evento parte per ogni download della sessione e dà l’oggetto che lo rappresenta.

```js
session.defaultSession.on('will-download', (evento, elemento) => { /* … */ })
```

### 2. Decidere dove salvare
cosa: `setSavePath` evita il dialogo; `path.basename` toglie eventuali cartelle dal nome suggerito dal server.

```js
elemento.setSavePath(path.join(app.getPath('downloads'), path.basename(elemento.getFilename())))
```

### 3. Seguire avanzamento e fine
cosa: `updated` arriva più volte; `done` una volta, con lo stato `completed`, `cancelled` o `interrupted`.

```js
elemento.on('updated', () => console.log(elemento.getReceivedBytes()))
elemento.once('done', (e, stato) => console.log(stato))
```

### Completo

```js
// main.js
const { app, BrowserWindow, session } = require('electron')
const path = require('node:path')

app.whenReady().then(() => {
  session.defaultSession.on('will-download', (evento, elemento) => {
    const nome = path.basename(elemento.getFilename())
    const destinazione = path.join(app.getPath('downloads'), nome)
    elemento.setSavePath(destinazione)

    elemento.on('updated', () => {
      const totale = elemento.getTotalBytes()
      if (totale > 0) {
        console.log(`${Math.round((elemento.getReceivedBytes() / totale) * 100)}%`)
      }
    })
    elemento.once('done', (e, stato) => {
      console.log(stato === 'completed' ? `Salvato in ${destinazione}` : `Download ${stato}`)
    })
  })

  const finestra = new BrowserWindow({ width: 800, height: 600, show: false })
  finestra.webContents.downloadURL('https://example.com/rubrica.zip')
})
```

## Mostrare una schermata di avvio {#ricetta-splash}
tipo: ricetta
cosa: Una piccola finestra senza cornice appare subito; quando la finestra principale è carica si chiude e compare quella vera.
cerca: splash screen schermata avvio caricamento frameless logo attesa show false ready
livello: medio
vedi: electron.finestra-ready-to-show, electron.finestra-frameless

### 1. Aprire lo splash
cosa: Una finestra piccola, senza cornice e sempre sopra, con una pagina molto leggera.

```js
const splash = new BrowserWindow({ width: 400, height: 250, frame: false, alwaysOnTop: true })
splash.loadFile('splash.html')
```

### 2. Caricare la finestra vera nascosta
cosa: La finestra principale si crea con `show: false` e si carica mentre lo splash è visibile.

```js
const principale = new BrowserWindow({ width: 1000, height: 700, show: false })
await principale.loadFile('index.html')
```

### 3. Scambiare le finestre
cosa: A caricamento finito si chiude lo splash e si mostra la principale.

```js
splash.close()
principale.show()
```

### Completo

```js
// main.js
const { app, BrowserWindow } = require('electron')

const attendi = (ms) => new Promise((risolvi) => setTimeout(risolvi, ms))

app.whenReady().then(async () => {
  const splash = new BrowserWindow({
    width: 400,
    height: 250,
    frame: false,
    alwaysOnTop: true,
    resizable: false,
  })
  splash.loadFile('splash.html')

  const principale = new BrowserWindow({ width: 1000, height: 700, show: false })
  await Promise.all([principale.loadFile('index.html'), attendi(1500)])

  splash.close()
  principale.show()
})
```

## Salvare una pagina come PDF {#ricetta-pdf}
tipo: ricetta
cosa: Carica una pagina HTML in una finestra nascosta, la trasforma in PDF A4 e la salva nei Documenti.
cerca: pdf printToPDF stampa esporta report pagina A4 printBackground webContents salvare documento
livello: medio
vedi: electron.get-path-sistema, electron.scrivi-file-main

### 1. Caricare la pagina in una finestra nascosta
cosa: `show: false` evita che la finestra compaia: serve solo per disegnare la pagina.

```js
const finestra = new BrowserWindow({ show: false })
await finestra.loadFile('rapporto.html')
```

### 2. Generare il PDF
cosa: `printToPDF` restituisce un `Buffer`; `printBackground` mantiene i colori di sfondo.

```js
const pdf = await finestra.webContents.printToPDF({ pageSize: 'A4', printBackground: true })
```

### Completo

```js
// main.js
const { app, BrowserWindow } = require('electron')
const fs = require('node:fs/promises')
const path = require('node:path')

app.whenReady().then(async () => {
  const finestra = new BrowserWindow({ show: false })
  await finestra.loadFile('rapporto.html')

  const pdf = await finestra.webContents.printToPDF({
    pageSize: 'A4',
    printBackground: true,
  })
  const destinazione = path.join(app.getPath('documents'), 'rapporto.pdf')
  await fs.writeFile(destinazione, pdf)
  console.log('PDF creato in', destinazione)
  app.quit()
})
```
