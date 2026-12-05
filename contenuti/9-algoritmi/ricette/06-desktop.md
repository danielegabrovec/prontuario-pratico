---
argomento: desktop
titolo: App desktop con Electron e Tauri
intro: Ricette per app con finestra: leggere e salvare file, impostazioni, menu, scorciatoie, comandi Rust.
---

## Electron: leggere un file con preload e IPC {#desktop-electron-leggi-file}
tipo: ricetta
prova: compila
cosa: La pagina chiede un file, il processo principale mostra il dialogo, lo legge e restituisce il testo. La pagina non tocca mai il disco.
cerca: electron ipcMain handle invoke preload contextBridge showOpenDialog readFile finestra
livello: medio
vedi: electron.ricetta-apri-file, electron.ipc-handle, electron.context-bridge

### 1. Creare la finestra con il preload
cosa: Il file `preload.js` viene caricato prima della pagina e fa da ponte; l’isolamento del contesto resta attivo.

```js
const finestra = new BrowserWindow({
  width: 900,
  height: 600,
  webPreferences: { preload: path.join(__dirname, 'preload.js') },
})
finestra.loadFile('index.html')
```

### 2. Esporre una sola funzione
cosa: `contextBridge` mette `window.api.apriFile` a disposizione della pagina, senza dare accesso a `ipcRenderer`.

```js
contextBridge.exposeInMainWorld('api', {
  apriFile: () => ipcRenderer.invoke('file:apri'),
})
```

### 3. Rispondere nel processo principale
cosa: `ipcMain.handle` associa il canale a una funzione asincrona; il valore restituito arriva alla pagina come promessa.

```js
ipcMain.handle('file:apri', apriFile)
```

### 4. Leggere con dei limiti
cosa: Il dialogo restituisce il percorso; prima di leggere si controlla la dimensione e si rimanda un oggetto semplice, mai un errore grezzo.

```js
const info = await fs.stat(percorso)
if (info.size > LIMITE_BYTE) return { ok: false, motivo: 'file troppo grande' }
const contenuto = await fs.readFile(percorso, 'utf8')
return { ok: true, nome: path.basename(percorso), contenuto }
```

### 5. Usarla dalla pagina
cosa: La pagina aspetta la risposta e mostra il testo con `textContent`, che non interpreta l’HTML.

```js
const risposta = await window.api.apriFile()
if (risposta.ok) anteprima.textContent = risposta.contenuto
```

### Completo

```js prepara
// file: preload.js
const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('api', {
  apriFile: () => ipcRenderer.invoke('file:apri'),
})
```

```js
// main.js
const { app, BrowserWindow, dialog, ipcMain } = require('electron')
const fs = require('node:fs/promises')
const path = require('node:path')

const LIMITE_BYTE = 1024 * 1024

async function apriFile(evento) {
  const finestra = BrowserWindow.fromWebContents(evento.sender)
  if (!finestra) return { ok: false, motivo: 'nessuna finestra' }
  const scelta = await dialog.showOpenDialog(finestra, {
    title: 'Apri un file di testo',
    properties: ['openFile'],
    filters: [{ name: 'Testo', extensions: ['txt', 'md', 'csv'] }],
  })
  if (scelta.canceled) return { ok: false, motivo: 'annullato' }
  const percorso = scelta.filePaths[0]
  try {
    const info = await fs.stat(percorso)
    if (info.size > LIMITE_BYTE) return { ok: false, motivo: 'file troppo grande' }
    const contenuto = await fs.readFile(percorso, 'utf8')
    return { ok: true, nome: path.basename(percorso), contenuto }
  } catch (errore) {
    return { ok: false, motivo: 'file non leggibile' }
  }
}

function creaFinestra() {
  const finestra = new BrowserWindow({
    width: 900,
    height: 600,
    webPreferences: { preload: path.join(__dirname, 'preload.js') },
  })
  finestra.loadFile('index.html')
}

app.whenReady().then(() => {
  ipcMain.handle('file:apri', apriFile)
  creaFinestra()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) creaFinestra()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
```

## Electron: impostazioni e posizione della finestra {#desktop-electron-impostazioni}
tipo: ricetta
prova: compila
cosa: Salva tema, lingua e dimensioni della finestra in `userData`, scrivendo in modo sicuro, e le riapplica all’avvio.
cerca: electron settings preferenze userData json salvare nativeTheme dimensioni finestra getBounds
livello: medio
vedi: electron.get-path-userdata, electron.ricorda-finestra, electron.native-theme

### 1. Scegliere il file e i valori di partenza
cosa: `app.getPath('userData')` è la cartella giusta per i dati dell’app; i valori predefiniti coprono il primo avvio.

```js
const predefinite = { tema: 'system', lingua: 'it', finestra: { width: 900, height: 600 } }
const percorso = () => path.join(app.getPath('userData'), 'impostazioni.json')
```

### 2. Leggere anche se il file manca o è rotto
cosa: Un errore di lettura o di JSON non deve fermare l’app: si torna ai valori predefiniti.

```js
try {
  return { ...predefinite, ...JSON.parse(await fs.readFile(percorso(), 'utf8')) }
} catch {
  return { ...predefinite }
}
```

### 3. Scrivere in due tempi
cosa: Si scrive un file temporaneo e lo si rinomina: se l’app si chiude a metà, il file buono resta intatto.

```js
await fs.writeFile(`${percorso()}.tmp`, JSON.stringify(impostazioni, null, 2))
await fs.rename(`${percorso()}.tmp`, percorso())
```

### 4. Accettare solo i valori attesi
cosa: I dati arrivano dalla pagina, quindi si tengono solo le chiavi note e i valori ammessi.

```js
if (TEMI.includes(nuove.tema)) pulite.tema = nuove.tema
if (typeof nuove.lingua === 'string') pulite.lingua = nuove.lingua.slice(0, 5)
```

### 5. Salvare le dimensioni alla chiusura
cosa: Alla chiusura la scrittura deve finire prima dell’uscita: qui si usa la versione sincrona.

```js
finestra.on('close', () => {
  impostazioni.finestra = finestra.getBounds()
  fsSync.writeFileSync(percorso(), JSON.stringify(impostazioni, null, 2))
})
```

### Completo

```js prepara
// file: preload.js
const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('api', {
  leggiImpostazioni: () => ipcRenderer.invoke('impostazioni:leggi'),
  salvaImpostazioni: (nuove) => ipcRenderer.invoke('impostazioni:salva', nuove),
})
```

```js
// main.js
const { app, BrowserWindow, ipcMain, nativeTheme } = require('electron')
const fs = require('node:fs/promises')
const fsSync = require('node:fs')
const path = require('node:path')

const TEMI = ['system', 'light', 'dark']
/** @type {{ tema: 'system' | 'light' | 'dark', lingua: string, finestra: { width: number, height: number, x?: number, y?: number } }} */
const predefinite = { tema: 'system', lingua: 'it', finestra: { width: 900, height: 600 } }
const percorso = () => path.join(app.getPath('userData'), 'impostazioni.json')
let impostazioni = { ...predefinite }

async function leggi() {
  try {
    return { ...predefinite, ...JSON.parse(await fs.readFile(percorso(), 'utf8')) }
  } catch {
    return { ...predefinite }
  }
}

async function scrivi() {
  await fs.mkdir(path.dirname(percorso()), { recursive: true })
  await fs.writeFile(`${percorso()}.tmp`, JSON.stringify(impostazioni, null, 2))
  await fs.rename(`${percorso()}.tmp`, percorso())
}

async function salva(_evento, nuove) {
  if (TEMI.includes(nuove?.tema)) impostazioni.tema = nuove.tema
  if (typeof nuove?.lingua === 'string') impostazioni.lingua = nuove.lingua.slice(0, 5)
  nativeTheme.themeSource = impostazioni.tema
  await scrivi()
  return impostazioni
}

async function avvia() {
  impostazioni = await leggi()
  nativeTheme.themeSource = impostazioni.tema
  const finestra = new BrowserWindow({
    ...impostazioni.finestra,
    webPreferences: { preload: path.join(__dirname, 'preload.js') },
  })
  finestra.on('close', () => {
    impostazioni.finestra = finestra.getBounds()
    fsSync.mkdirSync(path.dirname(percorso()), { recursive: true })
    fsSync.writeFileSync(percorso(), JSON.stringify(impostazioni, null, 2))
  })
  finestra.loadFile('index.html')
}

app.whenReady().then(() => {
  ipcMain.handle('impostazioni:leggi', () => impostazioni)
  ipcMain.handle('impostazioni:salva', salva)
  avvia()
})

app.on('window-all-closed', () => app.quit())
```

## Electron: menu con scorciatoie {#desktop-electron-menu}
tipo: ricetta
prova: compila
cosa: Un menu con voci, scorciatoie, una voce spuntabile e i comandi di sistema. Ogni clic manda un’azione alla pagina; in più c’è una scorciatoia globale.
cerca: electron menu buildFromTemplate accelerator globalShortcut checkbox role click webContents send
livello: medio
vedi: electron.menu-crea, electron.menu-accelerator, electron.global-shortcut

### 1. Descrivere il menu con un modello
cosa: Ogni voce è un oggetto: `label` e `click` per le tue azioni, `role` per quelle che il sistema conosce già.

```js
{ label: 'Nuovo contatto', accelerator: 'CmdOrCtrl+N', click: () => manda('nuovo') }
```

### 2. Usare i ruoli per le voci standard
cosa: `role` porta con sé etichetta, scorciatoia e comportamento giusti per ogni sistema, compreso il menu Modifica.

```js
{ role: 'editMenu' },
{ role: 'togglefullscreen' },
eMac ? { role: 'close' } : { role: 'quit' },
```

### 3. Voce spuntabile
cosa: Con `type: 'checkbox'` il valore corrente arriva nel primo argomento di `click`.

```js
{ label: 'Solo preferiti', type: 'checkbox', checked: false, click: (voce) => manda(voce.checked ? 'solo-preferiti' : 'tutti') }
```

### 4. Installare il menu
cosa: `Menu.buildFromTemplate` crea il menu e `Menu.setApplicationMenu` lo applica a tutte le finestre.

```js
Menu.setApplicationMenu(Menu.buildFromTemplate(modello))
```

### 5. Scorciatoia globale
cosa: Vale anche quando l’app è in secondo piano; va liberata all’uscita.

```js
globalShortcut.register('CommandOrControl+Alt+R', mostraFinestra)
app.on('will-quit', () => globalShortcut.unregisterAll())
```

### Completo

```js prepara
// file: preload.js
const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('api', {
  alMenu: (callback) => {
    const ascoltatore = (_evento, azione) => callback(azione)
    ipcRenderer.on('menu:azione', ascoltatore)
    return () => ipcRenderer.removeListener('menu:azione', ascoltatore)
  },
})
```

```js
// main.js
const { app, BrowserWindow, Menu, globalShortcut, shell } = require('electron')
const path = require('node:path')

const eMac = process.platform === 'darwin'
let finestra = null

function manda(azione) {
  finestra?.webContents.send('menu:azione', azione)
}

function mostraFinestra() {
  if (!finestra) return
  if (finestra.isMinimized()) finestra.restore()
  finestra.show()
  finestra.focus()
}

function creaMenu() {
  /** @type {import('electron').MenuItemConstructorOptions[]} */
  const modello = [
    {
      label: 'File',
      submenu: [
        { label: 'Nuovo contatto', accelerator: 'CmdOrCtrl+N', click: () => manda('nuovo') },
        { label: 'Apri…', accelerator: 'CmdOrCtrl+O', click: () => manda('apri') },
        { label: 'Salva', accelerator: 'CmdOrCtrl+S', click: () => manda('salva') },
        { type: 'separator' },
        eMac ? { role: 'close' } : { role: 'quit' },
      ],
    },
    { role: 'editMenu' },
    {
      label: 'Vista',
      submenu: [
        {
          label: 'Solo preferiti',
          type: 'checkbox',
          checked: false,
          accelerator: 'CmdOrCtrl+Shift+P',
          click: (voce) => manda(voce.checked ? 'solo-preferiti' : 'tutti'),
        },
        { role: 'togglefullscreen' },
      ],
    },
    {
      role: 'help',
      submenu: [{ label: 'Guida online', click: () => shell.openExternal('https://example.com/guida') }],
    },
  ]
  if (eMac) modello.unshift({ role: 'appMenu' })
  return Menu.buildFromTemplate(modello)
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(creaMenu())
  finestra = new BrowserWindow({
    width: 900,
    height: 600,
    webPreferences: { preload: path.join(__dirname, 'preload.js') },
  })
  finestra.loadFile('index.html')
  finestra.on('closed', () => { finestra = null })
  globalShortcut.register('CommandOrControl+Alt+R', mostraFinestra)
})

app.on('will-quit', () => globalShortcut.unregisterAll())
app.on('window-all-closed', () => {
  if (!eMac) app.quit()
})
```

## Electron: Salva con nome {#desktop-electron-salva-con-nome}
tipo: ricetta
prova: compila
cosa: La pagina manda il testo da salvare; il processo principale apre «Salva con nome», scrive il file e dice se è stato salvato.
cerca: electron showSaveDialog writeFile esportare csv salva con nome defaultPath BOM excel
livello: medio
vedi: electron.dialog-salva, electron.ricetta-esporta, electron.scrivi-file-main

### 1. Costruire il testo nella pagina
cosa: Il CSV si prepara nella pagina; i campi con virgole o virgolette vanno chiusi tra virgolette e raddoppiati.

```js
const campo = (v) => `"${String(v ?? '').replaceAll('"', '""')}"`
const csv = contatti.map((c) => [c.nome, c.cognome, c.email].map(campo).join(',')).join('\n')
```

### 2. Mandarlo al processo principale
cosa: Nel preload una sola funzione, che passa nome suggerito e testo.

```js
salva: (nome, testo) => ipcRenderer.invoke('file:salva', nome, testo)
```

### 3. Controllare i dati ricevuti
cosa: Il nome può contenere percorsi: si tiene solo il nome del file. Il testo deve essere una stringa non enorme.

```js
const nome = path.basename(String(nomeSuggerito || 'rubrica.csv'))
if (typeof testo !== 'string' || testo.length > 5_000_000) throw new Error('Contenuto non valido')
```

### 4. Mostrare il dialogo
cosa: `defaultPath` propone cartella e nome; se l’utente annulla, `canceled` vale `true` e non si scrive niente.

```js
const scelta = await dialog.showSaveDialog(finestra, {
  defaultPath: path.join(app.getPath('documents'), nome),
  filters: [{ name: 'CSV', extensions: ['csv'] }],
})
```

### 5. Scrivere con il BOM
cosa: Il carattere `\uFEFF` in testa fa riconoscere l’UTF-8 a Excel, così gli accenti restano corretti.

```js
await fs.writeFile(scelta.filePath, `\uFEFF${testo}`, 'utf8')
```

### Completo

```js prepara
// file: preload.js
const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('api', {
  salva: (nome, testo) => ipcRenderer.invoke('file:salva', nome, testo),
})
```

```js
// main.js
const { app, BrowserWindow, dialog, ipcMain } = require('electron')
const fs = require('node:fs/promises')
const path = require('node:path')

async function salvaConNome(evento, nomeSuggerito, testo) {
  const nome = path.basename(String(nomeSuggerito || 'rubrica.csv'))
  if (typeof testo !== 'string' || testo.length > 5_000_000) throw new Error('Contenuto non valido')
  const finestra = BrowserWindow.fromWebContents(evento.sender)
  if (!finestra) return { salvato: false }
  const scelta = await dialog.showSaveDialog(finestra, {
    title: 'Esporta la rubrica',
    defaultPath: path.join(app.getPath('documents'), nome),
    filters: [
      { name: 'CSV', extensions: ['csv'] },
      { name: 'Tutti i file', extensions: ['*'] },
    ],
  })
  if (scelta.canceled || !scelta.filePath) return { salvato: false }
  await fs.writeFile(scelta.filePath, `\uFEFF${testo}`, 'utf8')
  return { salvato: true, percorso: scelta.filePath }
}

app.whenReady().then(() => {
  ipcMain.handle('file:salva', salvaConNome)
  const finestra = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: { preload: path.join(__dirname, 'preload.js') },
  })
  finestra.loadFile('index.html')
})

app.on('window-all-closed', () => app.quit())
```

## Electron: bloccare link e navigazioni pericolose {#desktop-electron-navigazione-sicura}
tipo: ricetta
prova: compila
cosa: La finestra non apre nuove finestre e non esce dalla tua pagina: i link `https` si aprono nel browser di sistema, tutto il resto è rifiutato.
cerca: electron sicurezza setWindowOpenHandler will-navigate openExternal sandbox permessi link esterni
livello: avanzato
vedi: electron.set-window-open-handler, electron.will-navigate, electron.permessi

### 1. Opzioni di sicurezza esplicite
cosa: Sono già i valori predefiniti, ma scriverli rende chiaro che non vanno cambiati.

```js
webPreferences: {
  contextIsolation: true,
  nodeIntegration: false,
  sandbox: true,
}
```

### 2. Riconoscere un indirizzo https
cosa: `new URL` solleva un errore se il testo non è un indirizzo valido: lo si trasforma in `false`.

```js
function eHttps(testo) {
  try { return new URL(testo).protocol === 'https:' } catch { return false }
}
```

### 3. Rifiutare le nuove finestre
cosa: `target="_blank"` e `window.open` passano da qui: si apre il browser di sistema solo per `https`.

```js
contenuti.setWindowOpenHandler(({ url }) => {
  if (eHttps(url)) shell.openExternal(url)
  return { action: 'deny' }
})
```

### 4. Impedire di lasciare la pagina
cosa: Prima di ogni navigazione si controlla la destinazione: solo la tua pagina locale è ammessa.

```js
contenuti.on('will-navigate', (evento) => {
  if (!evento.url.startsWith('file://')) evento.preventDefault()
})
```

### 5. Negare tutti i permessi
cosa: Fotocamera, microfono, posizione: senza un motivo preciso la risposta è sempre no.

```js
session.defaultSession.setPermissionRequestHandler((_contenuti, _permesso, risposta) => risposta(false))
```

### Completo

```js
// main.js
const { app, BrowserWindow, session, shell } = require('electron')
const path = require('node:path')

function eHttps(testo) {
  try {
    return new URL(testo).protocol === 'https:'
  } catch {
    return false
  }
}

function proteggi(finestra) {
  const contenuti = finestra.webContents

  contenuti.setWindowOpenHandler(({ url }) => {
    if (eHttps(url)) shell.openExternal(url)
    return { action: 'deny' }
  })

  contenuti.on('will-navigate', (evento) => {
    if (evento.url.startsWith('file://')) return
    evento.preventDefault()
    if (eHttps(evento.url)) shell.openExternal(evento.url)
  })
}

function creaFinestra() {
  const finestra = new BrowserWindow({
    width: 900,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  })
  proteggi(finestra)
  finestra.loadFile('index.html')
}

app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((_contenuti, _permesso, risposta) => risposta(false))
  creaFinestra()
})

app.on('window-all-closed', () => app.quit())
```

## Tauri: comando Rust con risultato ed errore {#desktop-tauri-comando-errore}
tipo: ricetta
prova: compila
cosa: Un comando Rust restituisce un contatto oppure un errore tipizzato; TypeScript li riceve come oggetti e distingue i casi senza stringhe da interpretare.
cerca: tauri invoke command Result thiserror serde errore tipizzato generate_handler rust typescript
livello: medio
vedi: tauri.ricetta-comando, tauri.errore-thiserror, tauri.invoke-errore

### 1. Definire l’errore
cosa: L’errore deve implementare `Serialize`: con `tag` e `content` diventa un oggetto `{ tipo, dettaglio }`.

```rust
use serde::Serialize;
use thiserror::Error;

#[derive(Debug, Error, Serialize)]
#[serde(tag = "tipo", content = "dettaglio")]
enum ErroreApp {
    #[error("contatto {0} non trovato")]
    NonTrovato(u32),
    #[error("email non valida: {0}")]
    EmailNonValida(String),
}
```

### 2. Scrivere i comandi
cosa: Il tipo di ritorno è `Result<T, ErroreApp>`: `Ok` arriva alla promessa, `Err` al suo rifiuto.

```rust
#[derive(Serialize)]
struct Contatto {
    id: u32,
    nome: String,
    email: String,
}

#[tauri::command]
fn contatto_per_id(id: u32) -> Result<Contatto, ErroreApp> {
    match id {
        1 => Ok(Contatto { id, nome: "Anna Bianchi".into(), email: "anna@example.com".into() }),
        2 => Ok(Contatto { id, nome: "Marco Conti".into(), email: "marco@example.com".into() }),
        _ => Err(ErroreApp::NonTrovato(id)),
    }
}

#[tauri::command]
fn normalizza_email(email: String) -> Result<String, ErroreApp> {
    if !email.contains('@') {
        return Err(ErroreApp::EmailNonValida(email));
    }
    Ok(email.trim().to_lowercase())
}
```

### 3. Registrare i comandi
cosa: Senza `generate_handler!` la pagina non può chiamarli.

```rust
tauri::Builder::default()
    .invoke_handler(tauri::generate_handler![contatto_per_id, normalizza_email])
    .run(tauri::generate_context!())
    .expect("errore all’avvio dell’app");
```

### 4. Descrivere i tipi in TypeScript
cosa: I nomi dei campi restano quelli del Rust. L’errore diventa un’unione di casi, riconoscibile da `tipo`.

```ts
type ErroreApp =
  | { tipo: 'NonTrovato'; dettaglio: number }
  | { tipo: 'EmailNonValida'; dettaglio: string }
```

### 5. Trasformare il rifiuto in un esito
cosa: Una funzione `chiama` cattura il rifiuto e restituisce `ok` oppure `errore`: il resto del codice non usa `try/catch`.

```ts
try {
  return { ok: true, valore: await invoke<T>(comando, argomenti) }
} catch (errore) {
  if (eErroreApp(errore)) return { ok: false, errore }
  throw errore
}
```

### Completo

```ts
import { invoke } from '@tauri-apps/api/core'

interface Contatto {
  id: number
  nome: string
  email: string
}

type ErroreApp =
  | { tipo: 'NonTrovato'; dettaglio: number }
  | { tipo: 'EmailNonValida'; dettaglio: string }

type Esito<T> = { ok: true; valore: T } | { ok: false; errore: ErroreApp }

function eErroreApp(valore: unknown): valore is ErroreApp {
  return typeof valore === 'object' && valore !== null && 'tipo' in valore && 'dettaglio' in valore
}

async function chiama<T>(comando: string, argomenti?: Record<string, unknown>): Promise<Esito<T>> {
  try {
    return { ok: true, valore: await invoke<T>(comando, argomenti) }
  } catch (errore) {
    if (eErroreApp(errore)) return { ok: false, errore }
    throw errore
  }
}

function descrivi(errore: ErroreApp): string {
  switch (errore.tipo) {
    case 'NonTrovato':
      return `Nessun contatto con id ${errore.dettaglio}`
    case 'EmailNonValida':
      return `Email non valida: ${errore.dettaglio}`
  }
}

async function mostraContatto(id: number): Promise<string> {
  const esito = await chiama<Contatto>('contatto_per_id', { id })
  return esito.ok ? `${esito.valore.nome} <${esito.valore.email}>` : descrivi(esito.errore)
}

async function pulisciEmail(email: string): Promise<string> {
  const esito = await chiama<string>('normalizza_email', { email })
  return esito.ok ? esito.valore : descrivi(esito.errore)
}

console.log(await mostraContatto(1))
console.log(await mostraContatto(99))
console.log(await pulisciEmail('  Anna@Example.com '))
```

## Tauri: leggere un file scelto dall’utente {#desktop-tauri-leggi-file}
tipo: ricetta
prova: compila
cosa: Apre il dialogo di sistema, legge il file di testo scelto e restituisce nome, contenuto e numero di righe, gestendo annullamento ed errori.
cerca: tauri plugin-dialog plugin-fs open readTextFile capability permessi file di testo scegliere
livello: base
vedi: tauri.ricetta-apri-file, tauri.dialog-apri-ts, tauri.fs-leggi-ts

### 1. Dare i permessi
cosa: In Tauri 2 ogni funzione va autorizzata in una capability; il file scelto nel dialogo entra nello scope da solo.

```json
{
  "identifier": "default",
  "windows": ["main"],
  "permissions": ["core:default", "dialog:default", "fs:allow-read-text-file"]
}
```

### 2. Aprire il dialogo
cosa: Con `multiple: false` il risultato è un percorso oppure `null` se l’utente annulla.

```ts
const percorso = await open({
  multiple: false,
  directory: false,
  filters: [{ name: 'Testo', extensions: ['txt', 'md', 'csv'] }],
})
```

### 3. Leggere il file
cosa: `readTextFile` restituisce il contenuto come testo UTF-8.

```ts
const contenuto = await readTextFile(percorso)
```

### 4. Prendere il nome
cosa: `basename` di `@tauri-apps/api/path` funziona con i separatori di ogni sistema.

```ts
const nome = await basename(percorso)
```

### 5. Gestire gli errori
cosa: Un permesso mancante o un file sparito fanno rifiutare la promessa: si mostra un messaggio invece di lasciare l’errore non gestito.

```ts
try {
  return await leggi(percorso)
} catch (errore) {
  return { errore: String(errore) }
}
```

### Completo

```ts
import { basename } from '@tauri-apps/api/path'
import { open } from '@tauri-apps/plugin-dialog'
import { readTextFile } from '@tauri-apps/plugin-fs'

interface FileLetto {
  nome: string
  contenuto: string
  righe: number
}

type Risultato = { file: FileLetto } | { errore: string } | { annullato: true }

async function leggi(percorso: string): Promise<FileLetto> {
  const contenuto = await readTextFile(percorso)
  return {
    nome: await basename(percorso),
    contenuto,
    righe: contenuto.split(/\r?\n/).length,
  }
}

async function scegliELeggi(): Promise<Risultato> {
  const percorso = await open({
    multiple: false,
    directory: false,
    filters: [{ name: 'Testo', extensions: ['txt', 'md', 'csv'] }],
  })
  if (percorso === null) return { annullato: true }
  try {
    return { file: await leggi(percorso) }
  } catch (errore) {
    return { errore: String(errore) }
  }
}

const risultato = await scegliELeggi()
if ('file' in risultato) console.log(`${risultato.file.nome}: ${risultato.file.righe} righe`)
else if ('errore' in risultato) console.error(risultato.errore)
else console.log('Nessun file scelto')
```

## Tauri: menu con scorciatoie dalla pagina {#desktop-tauri-menu}
tipo: ricetta
prova: compila
cosa: Costruisce il menu dell’app in TypeScript con voci, scorciatoie, una voce spuntabile e voci di sistema; una voce si attiva solo quando serve.
cerca: tauri menu Menu Submenu MenuItem accelerator setAsAppMenu CheckMenuItem setEnabled scorciatoie
livello: medio
vedi: tauri.menu-ts, tauri.menu-scorciatoia, tauri.menu-voce-stato

### 1. Elencare le azioni
cosa: Un oggetto che collega ogni identificatore a una funzione tiene il menu e il codice allineati.

```ts
type Azione = 'nuovo' | 'salva' | 'solo-preferiti'
const gestori: Record<Azione, () => void> = {
  nuovo: () => console.log('nuovo contatto'),
  salva: () => console.log('salvato'),
  'solo-preferiti': () => console.log('filtro preferiti'),
}
```

### 2. Creare le voci
cosa: `MenuItem.new` accetta `accelerator` e `action`; tenere l’oggetto in una variabile permette di cambiarlo dopo.

```ts
const salva = await MenuItem.new({
  id: 'salva',
  text: 'Salva',
  accelerator: 'CmdOrCtrl+S',
  enabled: false,
  action: () => gestori.salva(),
})
```

### 3. Voci di sistema e spuntabili
cosa: Le voci predefinite si scrivono come `{ item: '…' }`; `CheckMenuItem` ricorda se è spuntata.

```ts
{ item: 'Separator' },
{ item: 'Quit' },
```

### 4. Comporre e installare il menu
cosa: Il menu va installato con `setAsAppMenu`; su macOS un `Menu` può contenere solo sottomenu.

```ts
const menu = await Menu.new({ items: [file, modifica] })
await menu.setAsAppMenu()
```

### 5. Abilitare una voce dopo
cosa: `setEnabled` cambia lo stato senza ricostruire il menu: qui «Salva» si accende quando c’è qualcosa da salvare.

```ts
await salva.setEnabled(modificato)
```

### Completo

```ts
import { CheckMenuItem, Menu, MenuItem, Submenu } from '@tauri-apps/api/menu'

type Azione = 'nuovo' | 'salva' | 'solo-preferiti'

const gestori: Record<Azione, () => void> = {
  nuovo: () => console.log('nuovo contatto'),
  salva: () => console.log('rubrica salvata'),
  'solo-preferiti': () => console.log('filtro sui preferiti'),
}

async function costruisciMenu() {
  const nuovo = await MenuItem.new({
    id: 'nuovo',
    text: 'Nuovo contatto',
    accelerator: 'CmdOrCtrl+N',
    action: () => gestori.nuovo(),
  })
  const salva = await MenuItem.new({
    id: 'salva',
    text: 'Salva',
    accelerator: 'CmdOrCtrl+S',
    enabled: false,
    action: () => gestori.salva(),
  })
  const preferiti = await CheckMenuItem.new({
    id: 'solo-preferiti',
    text: 'Solo preferiti',
    checked: false,
    accelerator: 'CmdOrCtrl+Shift+P',
    action: () => gestori['solo-preferiti'](),
  })

  const file = await Submenu.new({
    text: 'File',
    items: [nuovo, salva, { item: 'Separator' }, { item: 'Quit' }],
  })
  const modifica = await Submenu.new({
    text: 'Modifica',
    items: [{ item: 'Undo' }, { item: 'Redo' }, { item: 'Separator' }, { item: 'Cut' }, { item: 'Copy' }, { item: 'Paste' }],
  })
  const vista = await Submenu.new({ text: 'Vista', items: [preferiti] })

  const menu = await Menu.new({ items: [file, modifica, vista] })
  await menu.setAsAppMenu()
  return { salva }
}

const { salva } = await costruisciMenu()

export async function segnalaModifica(modificato: boolean) {
  await salva.setEnabled(modificato)
}
```
