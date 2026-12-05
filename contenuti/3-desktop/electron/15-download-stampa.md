---
argomento: download-stampa
titolo: Download, stampa e PDF
intro: Controllare i download della sessione, stampare su carta e generare PDF con intestazioni, margini e CSS di pagina.
---

## Far scegliere dove salvare un download {#download-dialogo}
sintassi: elemento.setSaveDialogOptions({ defaultPath, filters })
cosa: Dentro `will-download` mostra il dialogo «Salva con nome» con un nome e dei filtri già impostati, invece di salvare in automatico.
cerca: will-download setSaveDialogOptions dialogo salva con nome download defaultPath filters scegliere cartella
livello: base
vedi: electron.ricetta-download

Se non chiami `setSavePath`, Electron mostra il dialogo di sistema usando queste opzioni.

```js
// main.js
const { app, session } = require('electron')
const path = require('node:path')

app.whenReady().then(() => {
  session.defaultSession.on('will-download', (evento, elemento) => {
    elemento.setSaveDialogOptions({
      title: 'Salva il file scaricato',
      defaultPath: path.join(app.getPath('downloads'), elemento.getFilename()),
      filters: [{ name: 'Tutti i file', extensions: ['*'] }],
    })
  })
})
```

## Mettere in pausa o annullare un download {#download-controllo}
sintassi: elemento.pause() / resume() / cancel() / canResume()
cosa: Un download in corso si controlla con questi metodi; `canResume` dice se un download interrotto si può ancora riprendere.
cerca: pause resume cancel canResume download interrotto riprendere annullare isPaused DownloadItem
livello: base
vedi: electron.download-info

Un download interrotto da un errore di rete spesso riparte con `resume()`: controlla prima `canResume()`.

```js
// main.js
const { app, session } = require('electron')

app.whenReady().then(() => {
  session.defaultSession.on('will-download', (evento, elemento) => {
    setTimeout(() => elemento.pause(), 1000)
    setTimeout(() => {
      if (elemento.isPaused() && elemento.canResume()) elemento.resume()
    }, 3000)
    elemento.once('done', (e, stato) => console.log('Fine:', stato))
  })
})
```

## Leggere le informazioni di un download {#download-info}
sintassi: elemento.getURL() / getMimeType() / getTotalBytes() / getPercentComplete()
cosa: L’oggetto del download espone indirizzo, tipo, dimensione, velocità e percentuale: bastano per una lista dei download.
cerca: DownloadItem getURL getMimeType getTotalBytes getFilename getPercentComplete getCurrentBytesPerSecond getContentDisposition
livello: base
vedi: electron.ricetta-download

`getTotalBytes()` vale `0` se il server non indica la dimensione. In quel caso la percentuale non è calcolabile.

```js
// main.js
const { app, session } = require('electron')

app.whenReady().then(() => {
  session.defaultSession.on('will-download', (evento, elemento) => {
    console.log(elemento.getURL(), elemento.getMimeType())
    elemento.on('updated', () => {
      const velocita = Math.round(elemento.getCurrentBytesPerSecond() / 1024)
      console.log(`${elemento.getPercentComplete()}% a ${velocita} KB/s`)
    })
  })
})
```

## Rifiutare certi tipi di download {#download-blocca}
sintassi: elemento.cancel() dentro will-download
cosa: Annulla subito i download di tipi pericolosi, controllando l’estensione del nome o il tipo MIME.
cerca: will-download cancel bloccare estensione exe msi mime sicurezza download pericolosi lista nera
livello: medio
vedi: electron.download-controllo

Una lista di tipi ammessi è più sicura di una lista di quelli vietati. Controlla l’estensione, non solo il tipo MIME dichiarato dal server.

```js
// main.js
const { app, session } = require('electron')
const path = require('node:path')

const ammessi = ['.pdf', '.csv', '.zip']

app.whenReady().then(() => {
  session.defaultSession.on('will-download', (evento, elemento) => {
    const estensione = path.extname(elemento.getFilename()).toLowerCase()
    if (!ammessi.includes(estensione)) {
      elemento.cancel()
      console.log('Download rifiutato:', elemento.getFilename())
    }
  })
})
```

## Stampare con il dialogo di sistema {#stampa-dialogo}
sintassi: webContents.print(opzioni, callback)
cosa: Apre il dialogo di stampa del sistema con la pagina corrente; la callback dice se la stampa è partita o perché no.
cerca: print stampare dialogo stampa webContents callback printBackground landscape margini stampante
concetto: web.stampa
livello: base
vedi: electron.pdf-opzioni

Non restituisce una Promise: il risultato arriva alla callback con `(riuscita, motivo)`.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(async () => {
  const finestra = new BrowserWindow({ width: 800, height: 600 })
  await finestra.loadFile('rapporto.html')
  finestra.webContents.print({ printBackground: true }, (riuscita, motivo) => {
    console.log(riuscita ? 'Stampa inviata' : `Stampa non riuscita: ${motivo}`)
  })
})
```

## Stampare senza dialogo su una stampante {#stampa-silenziosa}
sintassi: webContents.print({ silent: true, deviceName })
cosa: Manda la stampa direttamente a una stampante, senza dialogo; `getPrintersAsync` elenca quelle disponibili.
cerca: print silent deviceName getPrintersAsync stampante elenco stampa silenziosa copies copie duplex
livello: avanzato
vedi: electron.stampa-dialogo

Se non indichi `deviceName`, usa la stampante predefinita del sistema. Con `copies` scegli quante copie.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(async () => {
  const finestra = new BrowserWindow({ show: false })
  await finestra.loadFile('rapporto.html')
  const stampanti = await finestra.webContents.getPrintersAsync()
  const scelta = stampanti.find((s) => s.displayName.includes('PDF')) ?? stampanti[0]
  if (!scelta) return console.log('Nessuna stampante')
  finestra.webContents.print({ silent: true, deviceName: scelta.name, copies: 2 })
})
```

## Impostare orientamento, margini e scala del PDF {#pdf-opzioni}
sintassi: webContents.printToPDF({ landscape, margins, scale, pageRanges })
cosa: Le opzioni di `printToPDF` controllano orientamento, margini (in pollici), scala e intervallo di pagine.
cerca: printToPDF landscape margins scale pageRanges pageSize orizzontale margini pollici pdf A4 opzioni
livello: base
vedi: electron.ricetta-pdf

I margini sono in pollici: 1 cm vale circa `0.4`. `pageRanges: '1-2'` produce solo quelle pagine.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(async () => {
  const finestra = new BrowserWindow({ show: false })
  await finestra.loadFile('rapporto.html')
  const pdf = await finestra.webContents.printToPDF({
    pageSize: 'A4',
    landscape: true,
    margins: { top: 0.4, bottom: 0.4, left: 0.4, right: 0.4 },
    scale: 0.9,
    pageRanges: '1-2',
  })
  console.log(pdf.length, 'byte')
})
```

## Aggiungere intestazione e numeri di pagina {#pdf-intestazione}
sintassi: { displayHeaderFooter: true, headerTemplate, footerTemplate }
cosa: Con `displayHeaderFooter` il PDF ha intestazione e piè di pagina HTML; classi speciali come `pageNumber` e `totalPages` si riempiono da sole.
cerca: headerTemplate footerTemplate displayHeaderFooter numero pagina pageNumber totalPages intestazione piè di pagina pdf
livello: medio
vedi: electron.pdf-opzioni

I template hanno uno stile proprio: senza `font-size` il testo è minuscolo. Lascia un margine alto e basso, altrimenti il testo copre il contenuto.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(async () => {
  const finestra = new BrowserWindow({ show: false })
  await finestra.loadFile('rapporto.html')
  const pdf = await finestra.webContents.printToPDF({
    displayHeaderFooter: true,
    headerTemplate: '<span style="font-size:9px;margin-left:20px">Rubrica</span>',
    footerTemplate: '<div style="font-size:9px;width:100%;text-align:center"><span class="pageNumber"></span> / <span class="totalPages"></span></div>',
    margins: { top: 0.8, bottom: 0.8 },
  })
  console.log(pdf.length, 'byte')
})
```

## Lasciare al CSS la dimensione della pagina {#pdf-css-page}
sintassi: printToPDF({ preferCSSPageSize: true })
cosa: Con `preferCSSPageSize` la regola `@page` della tua pagina decide formato e margini del PDF, al posto delle opzioni JavaScript.
cerca: preferCSSPageSize @page size margin css stampa pdf formato pagina break-after interruzione pagina
livello: medio
vedi: electron.pdf-intestazione

Con questa opzione `pageSize` e `margins` vengono ignorati. È comodo quando lo stesso HTML va anche stampato dal browser.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(async () => {
  const finestra = new BrowserWindow({ show: false })
  // rapporto.html contiene: @page { size: A5 landscape; margin: 12mm }
  await finestra.loadFile('rapporto.html')
  const pdf = await finestra.webContents.printToPDF({ preferCSSPageSize: true, printBackground: true })
  console.log('PDF creato:', pdf.length, 'byte')
})
```

## Creare un PDF da HTML generato nel codice {#pdf-da-html}
sintassi: loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html))
cosa: Per un PDF senza file HTML di appoggio, costruisci il testo HTML in una stringa e caricalo con un indirizzo `data:`.
cerca: data url html stringa pdf generare fattura report dinamico encodeURIComponent printToPDF template
livello: medio
vedi: electron.ricetta-pdf

Con dati dell’utente dentro l’HTML devi proteggerli: sostituisci `&`, `<` e `>` prima di inserirli.

```js
// main.js
const { app, BrowserWindow } = require('electron')

const contatti = ['Anna Bianchi', 'Marco Conti', 'Giulia Amato']

app.whenReady().then(async () => {
  const elenco = contatti.map((nome) => `<li>${nome}</li>`).join('')
  const html = `<h1>Rubrica</h1><ul>${elenco}</ul>`
  const finestra = new BrowserWindow({ show: false })
  await finestra.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`)
  const pdf = await finestra.webContents.printToPDF({ pageSize: 'A4' })
  console.log('PDF di', pdf.length, 'byte')
})
```
