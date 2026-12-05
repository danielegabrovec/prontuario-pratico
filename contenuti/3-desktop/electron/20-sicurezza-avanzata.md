---
argomento: sicurezza-avanzata
titolo: Sicurezza avanzata
intro: Cifrare i segreti, applicare le regole a ogni pagina, gestire webview, certificati e permessi per origine, difendere i percorsi.
---

## Cifrare un segreto con safeStorage {#safe-storage}
sintassi: safeStorage.encryptString(testo) / decryptString(buffer)
cosa: Cifra un testo con la chiave del sistema operativo (Keychain, DPAPI, libsecret): solo l’utente su quel computer può decifrarlo.
cerca: safeStorage encryptString decryptString isEncryptionAvailable cifrare token password keychain dpapi segreto
concetto: web.segreto-cifrato
livello: base
vedi: electron.safe-storage-token

Controlla `isEncryptionAvailable()`: su Linux senza un portachiavi il risultato non è realmente protetto. Va usato solo dopo `ready`.

```js
// main.js
const { app, safeStorage } = require('electron')

app.whenReady().then(() => {
  if (!safeStorage.isEncryptionAvailable()) return console.log('Cifratura non disponibile')
  const cifrato = safeStorage.encryptString('token-segreto-123')
  console.log(cifrato.length, 'byte cifrati')
  console.log(safeStorage.decryptString(cifrato)) // token-segreto-123
})
```

## Salvare un token cifrato su file {#safe-storage-token}
sintassi: fs.writeFile(file, safeStorage.encryptString(token))
cosa: Il testo cifrato è un `Buffer`: si scrive così com’è su file e si decifra alla lettura. Mai salvare i token in chiaro in un JSON delle impostazioni.
cerca: safeStorage token file cifrato salvare credenziali login api key refresh userData buffer
concetto: web.segreto-cifrato
livello: base
vedi: electron.safe-storage, electron.ricetta-impostazioni

Il file è cifrato con la chiave dell’utente: copiato su un altro computer non si apre. Se la decifratura fallisce, chiedi di nuovo il login.

```js
// main.js
const { app, safeStorage } = require('electron')
const fs = require('node:fs/promises')
const path = require('node:path')

const file = () => path.join(app.getPath('userData'), 'token.bin')
const salva = (token) => fs.writeFile(file(), safeStorage.encryptString(token))
const leggi = async () => safeStorage.decryptString(await fs.readFile(file()))

app.whenReady().then(async () => {
  await salva('token-segreto-123')
  console.log(await leggi())
})
```

## Applicare le regole a ogni nuova pagina {#web-contents-created}
sintassi: app.on('web-contents-created', (evento, contenuti) => …)
cosa: L’evento parte per ogni nuovo `webContents` (finestre, viste, popup): è il posto unico dove bloccare navigazioni e finestre non volute.
cerca: web-contents-created hardening sicurezza will-navigate setWindowOpenHandler regole globali ogni finestra checklist
livello: base
vedi: electron.will-navigate, electron.set-window-open-handler

Registralo prima di creare le finestre. Così anche le finestre aperte da altri moduli o da `window.open` seguono le stesse regole.

```js
// main.js
const { app } = require('electron')

app.on('web-contents-created', (evento, contenuti) => {
  contenuti.on('will-navigate', (e, url) => {
    if (new URL(url).protocol !== 'file:') e.preventDefault()
  })
  contenuti.setWindowOpenHandler(() => ({ action: 'deny' }))
  contenuti.on('will-attach-webview', (e) => e.preventDefault())
})
```

## Attivare la sandbox per tutte le finestre {#enable-sandbox}
sintassi: app.enableSandbox()
cosa: Forza la sandbox su ogni renderer, anche quelli creati senza `sandbox: true`; va chiamato prima di `ready`.
cerca: enableSandbox sandbox tutte finestre globale renderer sicurezza sandbox true preload app.enableSandbox
livello: medio
vedi: electron.sandbox

Dalla versione 20 la sandbox è attiva di default: questa chiamata serve a non disattivarla per sbaglio con `sandbox: false` in qualche finestra.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.enableSandbox()

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ webPreferences: { sandbox: false } })
  console.log('Sandbox attiva comunque')
  finestra.loadFile('index.html')
})
```

## Limitare i tag webview {#will-attach-webview}
sintassi: contenuti.on('will-attach-webview', (evento, preferenze, parametri) => …)
cosa: Prima che un `<webview>` si agganci puoi cambiarne le preferenze (togliere il preload) o annullarlo se l’indirizzo non è tra quelli ammessi.
cerca: will-attach-webview webview preferenze params src nodeIntegration preload sicurezza guest annullare
livello: avanzato
vedi: electron.webview-tag, electron.web-contents-created

Non fidarti di quello che la pagina scrive nel tag: azzera `preload` e `nodeIntegration` e accetta solo indirizzi noti.

```js
// main.js
const { app } = require('electron')

app.on('web-contents-created', (evento, contenuti) => {
  contenuti.on('will-attach-webview', (e, preferenze, parametri) => {
    delete preferenze.preload
    preferenze.nodeIntegration = false
    if (!parametri.src.startsWith('https://example.com/')) e.preventDefault()
  })
})
```

## Disattivare i DevTools in produzione {#devtools-disattiva}
sintassi: webPreferences: { devTools: false }
cosa: Impedisce di aprire i DevTools (menu, F12, Ctrl+Maiusc+I) nella finestra: l’utente non può ispezionare né modificare la pagina.
cerca: devTools false disattivare ispezione F12 produzione isPackaged ispeziona bloccare strumenti sviluppatore
livello: medio
vedi: electron.app-ispackaged

Non è una difesa contro un utente esperto: chi controlla il computer può comunque aggirarla. Serve a ridurre le manomissioni involontarie.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: { devTools: !app.isPackaged },
  })
  finestra.loadFile('index.html')
})
```

## Accettare un certificato non valido in sviluppo {#certificate-error}
sintassi: app.on('certificate-error', (evento, contenuti, url, errore, certificato, callback) => …)
cosa: Con un certificato autofirmato Chromium rifiuta la pagina; l’evento permette di accettarlo, ma solo per `localhost` e solo fuori produzione.
cerca: certificate-error certificato autofirmato self-signed https localhost ERR_CERT_AUTHORITY_INVALID ssl callback fiducia
livello: medio

Non rispondere mai `true` a tutto: sarebbe come disattivare HTTPS. Limita la regola all’host di sviluppo e al caso `!app.isPackaged`.

```js
// main.js
const { app } = require('electron')

app.on('certificate-error', (evento, contenuti, url, errore, certificato, callback) => {
  const locale = new URL(url).hostname === 'localhost'
  if (!app.isPackaged && locale) {
    evento.preventDefault()
    callback(true)
  } else {
    callback(false)
  }
})
```

## Concedere i permessi solo a certe origini {#permessi-origine}
sintassi: setPermissionRequestHandler((contenuti, permesso, callback, dettagli) => …)
cosa: Il quarto argomento del gestore contiene `requestingUrl`: permetti un permesso solo se la richiesta arriva da una pagina della tua app.
cerca: setPermissionRequestHandler requestingUrl origine dettagli permessi media notifications fiducia iframe sito
livello: medio
vedi: electron.permessi, electron.permission-check

Una pagina esterna in un iframe può chiedere gli stessi permessi della tua: controlla sempre da dove arriva la richiesta.

```js
// main.js
const { app, session } = require('electron')

app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((contenuti, permesso, callback, dettagli) => {
    const dellApp = dettagli.requestingUrl.startsWith('file://')
    callback(dellApp && permesso === 'notifications')
  })
})
```

## Accettare solo percorsi dentro una cartella {#percorso-sicuro}
sintassi: path.resolve(radice, relativo) + startsWith(radice + path.sep)
cosa: Se la pagina manda il nome di un file, risolvilo e controlla che resti dentro la cartella ammessa: un `../..` non deve uscirne.
cerca: path traversal percorso sicuro path.resolve startsWith cartella ammessa ipc lettura dotdot
livello: medio
vedi: electron.ipc-valida, electron.protocollo-app

Il confronto con `path.sep` evita che `/dati-altro` sembri dentro `/dati`. Sui file che arrivano da IPC fai sempre questo controllo.

```js
// main.js
const { app, ipcMain } = require('electron')
const fs = require('node:fs/promises')
const path = require('node:path')

app.whenReady().then(() => {
  const radice = path.join(app.getPath('userData'), 'documenti')
  ipcMain.handle('documento:leggi', (evento, nome) => {
    const file = path.resolve(radice, String(nome))
    if (!file.startsWith(radice + path.sep)) throw new Error('Percorso non ammesso')
    return fs.readFile(file, 'utf8')
  })
})
```
