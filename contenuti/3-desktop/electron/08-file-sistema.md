---
argomento: file-sistema
titolo: File, cartelle, appunti e sistema
intro: Cartelle dell’app, lettura e scrittura dal processo principale, shell, trascinamento e appunti.
---

## Trovare la cartella dei dati dell’app {#get-path-userdata}
sintassi: app.getPath('userData')
cosa: Restituisce la cartella personale dell’app per salvare impostazioni e dati, diversa su ogni sistema operativo.
cerca: userData getPath appData cartella dati impostazioni percorso salvare config AppData
concetto: web.cartella-dati-app
livello: base
vedi: electron.get-path-sistema, electron.ricetta-impostazioni

Su Windows è sotto `AppData\Roaming`, su macOS in `Library/Application Support`, su Linux in `~/.config`, sempre con il nome della tua app.

```js
// main.js
const { app } = require('electron')
const path = require('node:path')

app.whenReady().then(() => {
  const dati = app.getPath('userData')
  console.log(dati)
  console.log(path.join(dati, 'impostazioni.json'))
})
```

## Conoscere le cartelle del sistema {#get-path-sistema}
sintassi: app.getPath(nome)
cosa: Con un nome come `home`, `documents`, `downloads`, `desktop` o `temp` ottieni il percorso della cartella giusta per l’utente.
cerca: getPath home documents downloads desktop temp pictures cartelle sistema percorso utente
concetto: percorso.cartella-utente
livello: base
vedi: electron.get-path-userdata

Non scrivere i percorsi a mano: cambiano con la lingua e il sistema. `app.getPath('exe')` è il file eseguibile dell’app.

```js
// main.js
const { app } = require('electron')

app.whenReady().then(() => {
  console.log(app.getPath('home'))
  console.log(app.getPath('documents'))
  console.log(app.getPath('downloads'))
  console.log(app.getPath('temp'))
})
```

## Leggere un file dal processo principale {#leggi-file-main}
sintassi: await fs.readFile(percorso, 'utf8')
cosa: Il processo principale è Node, quindi legge i file con `node:fs/promises`; la pagina li chiede via IPC.
cerca: readFile fs leggere file testo main ENOENT utf8 caricare note ipc
concetto: file.leggi-tutto
livello: base
vedi: electron.scrivi-file-main, electron.ipc-handle

Gestisci il caso «file non esiste» (`ENOENT`): al primo avvio è normale. Per le funzioni di `fs` vedi anche il catalogo Node.

```js
// main.js
const { app, ipcMain } = require('electron')
const fs = require('node:fs/promises')
const path = require('node:path')

ipcMain.handle('note:leggi', async () => {
  const file = path.join(app.getPath('userData'), 'note.txt')
  try {
    return await fs.readFile(file, 'utf8')
  } catch (errore) {
    if (errore.code === 'ENOENT') return ''
    throw errore
  }
})
```

## Scrivere un file dal processo principale {#scrivi-file-main}
sintassi: await fs.writeFile(percorso, testo)
cosa: Salva un testo in un file dentro la cartella dei dati dell’app, creando prima la cartella se serve.
cerca: writeFile fs scrivere salvare file mkdir recursive userData esporta testo main
concetto: file.scrivi
livello: base
vedi: electron.leggi-file-main, electron.dialog-salva

Non fidarti di un percorso arrivato dalla pagina: costruiscilo tu dentro `userData`, oppure fallo scegliere con `showSaveDialog`.

```js
// main.js
const { app, ipcMain } = require('electron')
const fs = require('node:fs/promises')
const path = require('node:path')

app.whenReady().then(() => {
  ipcMain.handle('note:salva', async (evento, testo) => {
    const cartella = app.getPath('userData')
    await fs.mkdir(cartella, { recursive: true })
    await fs.writeFile(path.join(cartella, 'note.txt'), String(testo))
  })
})
```

## Aprire un file con il programma predefinito {#shell-open-path}
sintassi: await shell.openPath(percorso)
cosa: Apre un file o una cartella con l’applicazione che il sistema associa; restituisce una stringa vuota se è andata bene.
cerca: shell openPath aprire file programma predefinito associato cartella esplora risorse finder pdf
livello: base
vedi: electron.shell-show-item

In caso di errore la Promise non viene rifiutata: restituisce il testo dell’errore, quindi controlla la stringa.

```js
// main.js
const { app, shell } = require('electron')

app.whenReady().then(async () => {
  const errore = await shell.openPath(app.getPath('documents'))
  if (errore) console.error('Impossibile aprire:', errore)
})
```

## Aprire un indirizzo web dal processo principale {#shell-open-external}
sintassi: await shell.openExternal(indirizzo)
cosa: Apre un indirizzo web (o `mailto:`) nel programma predefinito dell’utente, fuori dalla tua app.
cerca: openExternal link browser sistema aprire url mailto http https esterno sito
concetto: web.apri-esterno
livello: base
vedi: electron.apri-link-esterni, tauri.opener-url-ts

Non passare indirizzi arrivati dalla pagina senza controllarli: accetta solo `https:` (e `mailto:` se serve).

```js
// main.js
const { app, shell } = require('electron')

app.whenReady().then(async () => {
  const indirizzo = new URL('https://www.electronjs.org/docs')
  if (indirizzo.protocol === 'https:') {
    await shell.openExternal(indirizzo.href)
  }
})
```

## Mostrare un file nella sua cartella {#shell-show-item}
sintassi: shell.showItemInFolder(percorso)
cosa: Apre Esplora risorse, Finder o il gestore file del sistema con il file già selezionato.
cerca: showItemInFolder mostra nella cartella rivela reveal esplora risorse finder selezionato file
livello: base
vedi: electron.shell-open-path

Passa un percorso assoluto, costruito per esempio con `path.join` e `app.getPath`.

```js
// main.js
const { app, shell } = require('electron')
const path = require('node:path')

app.whenReady().then(() => {
  const esportato = path.join(app.getPath('documents'), 'rubrica.json')
  shell.showItemInFolder(esportato)
})
```

## Spostare un file nel cestino {#shell-trash}
sintassi: await shell.trashItem(percorso)
cosa: Sposta un file o una cartella nel cestino del sistema invece di cancellarli per sempre.
cerca: trashItem cestino eliminare cancellare spostare recycle bin trash rimuovere file
livello: medio

È più sicura di `fs.rm`: l’utente può recuperare il file. Se il cestino non è disponibile la Promise viene rifiutata.

```js
// main.js
const { app, shell } = require('electron')
const path = require('node:path')

app.whenReady().then(async () => {
  const vecchio = path.join(app.getPath('temp'), 'vecchia-rubrica.json')
  try {
    await shell.trashItem(vecchio)
  } catch (errore) {
    console.error('Cestino non riuscito:', errore.message)
  }
})
```

## Ricevere i file trascinati nella finestra {#drag-drop-ricevi}
sintassi: webUtils.getPathForFile(file)
cosa: Il preload trasforma un oggetto `File` trascinato nella pagina nel suo percorso sul disco.
cerca: drag drop trascinare file webUtils getPathForFile percorso drop evento file.path trascinamento
concetto: web.trascina-file
livello: medio
vedi: electron.context-bridge, tauri.drag-drop-ts

Dalla versione 32 di Electron la proprietà `file.path` non esiste più: serve `webUtils.getPathForFile`, che funziona solo nel preload.

```js
// preload.js
const { contextBridge, webUtils } = require('electron')

contextBridge.exposeInMainWorld('api', {
  percorsoDi: (file) => webUtils.getPathForFile(file),
})

// nella pagina:
// zona.addEventListener('drop', (e) => { e.preventDefault(); console.log(window.api.percorsoDi(e.dataTransfer.files[0])) })
```

## Trascinare un file fuori dall’app {#drag-start}
sintassi: evento.sender.startDrag({ file, icon })
cosa: Permette all’utente di trascinare un file della tua app verso Esplora risorse, Finder o un altro programma.
cerca: startDrag trascinare fuori esportare drag out icona file ondragstart nativeImage
livello: avanzato
vedi: electron.drag-drop-ricevi

La pagina avvisa con un messaggio IPC dentro l’evento `dragstart`, chiamando `preventDefault()`. L’icona è obbligatoria.

```js
// main.js
const { app, ipcMain, nativeImage } = require('electron')
const path = require('node:path')

app.whenReady().then(() => {
  ipcMain.on('trascina:file', (evento) => {
    evento.sender.startDrag({
      file: path.join(app.getPath('documents'), 'rubrica.csv'),
      icon: nativeImage.createFromPath(path.join(__dirname, 'icona.png')),
    })
  })
})
```

## Copiare un testo negli appunti {#clipboard-scrivi}
sintassi: await clipboard.writeText(testo)
cosa: Mette un testo negli appunti del sistema, pronto da incollare in qualsiasi programma; restituisce una Promise.
cerca: clipboard writeText copiare appunti copia testo incolla ClipboardItem write
concetto: web.copia-appunti
livello: base
vedi: electron.clipboard-leggi, tauri.appunti-scrivi-ts

In Electron 45 il modulo `clipboard` è asincrono, sul modello di `navigator.clipboard`: ricorda `await`. Per più formati insieme usa `clipboard.write` con un `ClipboardItem`.

```js
// main.js
const { app, clipboard } = require('electron')

app.whenReady().then(async () => {
  await clipboard.writeText('Anna Bianchi - anna@example.com')
  console.log(await clipboard.readText())
})
```

## Leggere il testo degli appunti {#clipboard-leggi}
sintassi: await clipboard.readText()
cosa: Restituisce in una Promise il testo negli appunti, oppure una stringa vuota se contengono altro.
cerca: clipboard readText leggere appunti incolla paste testo copiato has mimetype
concetto: web.copia-appunti
livello: base
vedi: electron.clipboard-scrivi

Per sapere che cosa c’è, `clipboard.has('image/png')` risponde con `true` o `false`.

```js
// main.js
const { app, clipboard } = require('electron')

app.whenReady().then(async () => {
  const testo = await clipboard.readText()
  console.log(testo === '' ? 'Appunti vuoti o senza testo' : testo)
  console.log(await clipboard.has('image/png'))
})
```

## Ricordare i file aperti di recente {#recent-document}
sintassi: app.addRecentDocument(percorso)
cosa: Aggiunge un file all’elenco dei documenti recenti del sistema (menu del Dock, jump list di Windows).
cerca: addRecentDocument recenti file aperti di recente jump list dock clearRecentDocuments cronologia
livello: medio

`app.clearRecentDocuments()` svuota l’elenco. Su Linux la funzione non ha effetto.

```js
// main.js
const { app } = require('electron')
const path = require('node:path')

app.whenReady().then(() => {
  app.addRecentDocument(path.join(app.getPath('documents'), 'rubrica.json'))
})
```

## Caricare e ridimensionare un’immagine {#native-image}
sintassi: nativeImage.createFromPath(percorso) · immagine.resize({ width }) · immagine.toPNG()
cosa: `nativeImage` carica un’immagine da file, testo `data:` o byte; `resize` la ridimensiona, `toPNG` e `toDataURL` la convertono per salvarla o mostrarla.
cerca: nativeImage createFromPath createFromDataURL createFromBuffer resize toPNG toJPEG toDataURL isEmpty getSize immagine icona
livello: medio
vedi: electron.tray-icona, electron.wc-cattura

Se il file non esiste non c’è un errore: l’immagine risulta vuota, quindi controlla `isEmpty()`. Con solo `width` o solo `height` le proporzioni restano quelle originali.

```js
// main.js
const { app, nativeImage } = require('electron')
const fs = require('node:fs/promises')
const path = require('node:path')

app.whenReady().then(async () => {
  const immagine = nativeImage.createFromPath(path.join(__dirname, 'logo.png'))
  if (immagine.isEmpty()) return console.error('Immagine non trovata')
  const piccola = immagine.resize({ width: 64, quality: 'good' })
  console.log(piccola.getSize(), piccola.toDataURL().slice(0, 22))
  await fs.writeFile(path.join(app.getPath('temp'), 'logo-64.png'), piccola.toPNG())
})
```
