---
argomento: dialoghi
titolo: Finestre di dialogo
intro: Scegliere file e cartelle, salvare, chiedere conferma e mostrare errori con il modulo dialog.
---

## Scegliere un file da aprire {#dialog-apri}
sintassi: await dialog.showOpenDialog(finestra, opzioni)
cosa: Mostra la finestra di sistema «Apri» e restituisce `canceled` e l’elenco `filePaths` dei file scelti.
cerca: showOpenDialog aprire file scegliere selettore file picker openFile canceled filePaths
concetto: web.dialogo-file
livello: base
vedi: electron.dialog-filtri, electron.dialog-apri-piu, tauri.dialog-apri-ts

Passando la finestra come primo argomento il dialogo resta agganciato a lei. Il modulo `dialog` si usa solo nel processo principale.

```js
// main.js
const { app, BrowserWindow, dialog } = require('electron')

app.whenReady().then(async () => {
  const finestra = new BrowserWindow({ width: 800, height: 600 })
  const esito = await dialog.showOpenDialog(finestra, {
    title: 'Apri contatti',
    properties: ['openFile'],
  })
  if (!esito.canceled) console.log(esito.filePaths[0])
})
```

## Scegliere più file insieme {#dialog-apri-piu}
sintassi: properties: ['openFile', 'multiSelections']
cosa: Con `multiSelections` l’utente può selezionare più file; `filePaths` li elenca tutti.
cerca: multiSelections più file selezione multipla openFile importare molti file
concetto: web.dialogo-file
livello: base
vedi: electron.dialog-apri

`filePaths` è sempre una lista, anche con un solo file scelto.

```js
// main.js
const { app, dialog } = require('electron')

app.whenReady().then(async () => {
  const esito = await dialog.showOpenDialog({
    properties: ['openFile', 'multiSelections'],
  })
  for (const percorso of esito.filePaths) {
    console.log('Importo', percorso)
  }
})
```

## Scegliere una cartella {#dialog-cartella}
sintassi: properties: ['openDirectory']
cosa: Il dialogo accetta solo cartelle; `createDirectory` aggiunge il pulsante «Nuova cartella» su macOS.
cerca: openDirectory cartella directory selezionare folder percorso createDirectory esporta
concetto: web.dialogo-file
livello: base
vedi: electron.dialog-apri

Su Windows e Linux non si possono mescolare `openFile` e `openDirectory` nello stesso dialogo.

```js
// main.js
const { app, dialog } = require('electron')

app.whenReady().then(async () => {
  const esito = await dialog.showOpenDialog({
    title: 'Cartella di esportazione',
    properties: ['openDirectory', 'createDirectory'],
  })
  console.log(esito.canceled ? 'Annullato' : esito.filePaths[0])
})
```

## Mostrare solo certi tipi di file {#dialog-filtri}
sintassi: filters: [{ name, extensions }]
cosa: Limita i file visibili a certe estensioni; le estensioni vanno scritte senza punto.
cerca: filters estensioni filtro tipo file csv json png jpg extensions name selettore
livello: base
vedi: electron.dialog-apri, electron.dialog-salva

Aggiungi un filtro `{ name: 'Tutti i file', extensions: ['*'] }` come ultima scelta.

```js
// main.js
const { app, dialog } = require('electron')

app.whenReady().then(async () => {
  const esito = await dialog.showOpenDialog({
    properties: ['openFile'],
    filters: [
      { name: 'Contatti', extensions: ['csv', 'json'] },
      { name: 'Tutti i file', extensions: ['*'] },
    ],
  })
  console.log(esito.filePaths)
})
```

## Salvare con nome {#dialog-salva}
sintassi: await dialog.showSaveDialog(finestra, opzioni)
cosa: Mostra la finestra «Salva con nome» e restituisce `canceled` e il `filePath` scelto; il file non viene scritto.
cerca: showSaveDialog salva con nome save as defaultPath filePath esporta nome file
concetto: web.dialogo-salva
livello: base
vedi: electron.dialog-filtri, electron.scrivi-file-main, tauri.dialog-salva-ts

Il dialogo sceglie solo il percorso: scrivere il file tocca a te, con `fs`.

```js
// main.js
const { app, dialog } = require('electron')

app.whenReady().then(async () => {
  const esito = await dialog.showSaveDialog({
    title: 'Esporta rubrica',
    defaultPath: 'rubrica.json',
    filters: [{ name: 'JSON', extensions: ['json'] }],
  })
  if (!esito.canceled) console.log('Scrivo in', esito.filePath)
})
```

## Mostrare un messaggio con pulsanti {#dialog-message-box}
sintassi: await dialog.showMessageBox(finestra, opzioni)
cosa: Mostra un messaggio con pulsanti a scelta e restituisce in `response` l’indice del pulsante premuto.
cerca: showMessageBox messaggio alert confirm buttons response conferma domanda sì no warning
concetto: web.messaggio-dialogo
livello: base
vedi: electron.dialog-conferma, electron.dialog-errore, tauri.dialog-messaggio-ts

`type` può essere `info`, `warning`, `error`, `question` o `none` e cambia l’icona. Chiudere il dialogo con Esc restituisce `cancelId`.

```js
// main.js
const { app, dialog } = require('electron')

app.whenReady().then(async () => {
  const { response } = await dialog.showMessageBox({
    type: 'question',
    title: 'Rubrica',
    message: 'Vuoi salvare le modifiche?',
    buttons: ['Salva', 'Non salvare', 'Annulla'],
    defaultId: 0,
    cancelId: 2,
  })
  console.log(response) // 0, 1 o 2
})
```

## Chiedere conferma prima di eliminare {#dialog-conferma}
sintassi: { buttons, defaultId, cancelId, checkboxLabel }
cosa: Un dialogo con pulsante di conferma, annullamento e una casella «Non chiedere più» letta da `checkboxChecked`.
cerca: conferma elimina cancella checkboxLabel checkboxChecked non chiedere più detail messaggio distruttivo
concetto: web.messaggio-dialogo
livello: medio
vedi: electron.dialog-message-box

Metti l’azione sicura come `defaultId`: se l’utente preme Invio per distrazione non perde nulla.

```js
// main.js
const { app, dialog } = require('electron')

app.whenReady().then(async () => {
  const esito = await dialog.showMessageBox({
    type: 'warning',
    message: 'Eliminare il contatto Marco Conti?',
    detail: 'L’operazione non si può annullare.',
    buttons: ['Annulla', 'Elimina'],
    defaultId: 0,
    cancelId: 0,
    checkboxLabel: 'Non chiedere più',
  })
  if (esito.response === 1) console.log('Elimino', esito.checkboxChecked)
})
```

## Mostrare un errore {#dialog-errore}
sintassi: dialog.showErrorBox(titolo, contenuto)
cosa: Apre una semplice finestra di errore con un titolo e un testo; funziona anche prima che l’app sia pronta.
cerca: showErrorBox errore messaggio errore fatale crash eccezione non gestita avviso titolo
livello: base
vedi: electron.dialog-message-box

Non restituisce niente e blocca finché l’utente non la chiude. Prima di `ready` su Linux scrive solo nel terminale, senza finestra.

```js
// main.js
const { dialog } = require('electron')

process.on('uncaughtException', (errore) => {
  dialog.showErrorBox('Errore imprevisto', errore.message)
})
```

## Usare un dialogo che blocca il programma {#dialog-sync}
sintassi: dialog.showMessageBoxSync(opzioni)
cosa: Le versioni `Sync` restituiscono subito il risultato ma bloccano tutto il processo principale finché il dialogo è aperto.
cerca: showMessageBoxSync showOpenDialogSync showSaveDialogSync sincrono bloccante sync
livello: avanzato
vedi: electron.dialog-message-box

Evitale: mentre il dialogo è aperto l’app non risponde a nient’altro, nemmeno ai timer. Meglio le versioni con `await`.

```js
// main.js
const { app, dialog } = require('electron')

app.whenReady().then(() => {
  const risposta = dialog.showMessageBoxSync({
    message: 'Chiudere l’app?',
    buttons: ['No', 'Sì'],
  })
  if (risposta === 1) app.quit()
})
```
