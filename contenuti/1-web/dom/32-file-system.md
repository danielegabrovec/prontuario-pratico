---
argomento: file-system
titolo: File: CSV, immagini, cartelle, OPFS e compressione
intro: Esportare e leggere CSV, anteprime di immagini, File System Access API, il file system privato del sito (OPFS), compressione e lettura a pezzi.
---

## Esportare una tabella in CSV per Excel {#scarica-csv}
sintassi: '\uFEFF' + righe.map((riga) => riga.map(cella).join(';')).join('\r\n')
cosa: Excel in italiano vuole il punto e virgola come separatore e un BOM iniziale (`\uFEFF`) per riconoscere l’UTF-8; raddoppia le virgolette dentro le celle.
cerca: csv esportare excel scaricare BOM punto virgola separatore utf-8 Blob download
concetto: formato.csv-scrivi
livello: base
vedi: dom.scarica-testo, dom.csv-leggi-file

Senza il BOM le lettere accentate compaiono rovinate quando il file si apre con un doppio clic.

```js
const righe = [['nome', 'telefono'], ['Anna Bianchi', '333 000 0101'], ['Marco Conti', '333 000 0102']]
const cella = (valore) => `"${String(valore).replaceAll('"', '""')}"`
const csv = '\uFEFF' + righe.map((riga) => riga.map(cella).join(';')).join('\r\n')
const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
console.log([...new Uint8Array(await blob.slice(0, 3).arrayBuffer())])
const link = document.createElement('a')
link.href = URL.createObjectURL(blob)
link.download = 'rubrica.csv'
link.click()
URL.revokeObjectURL(link.href)
```

```uscita
[239,187,191]
```

## Leggere un CSV scelto dall’utente {#csv-leggi-file}
sintassi: (await file.text()).split(/\r?\n/)
cosa: `file.text()` dà il testo (tolto il BOM): dividi in righe, la prima è l’intestazione, e trasforma ogni riga in un oggetto.
cerca: csv leggere file parse righe intestazione oggetti separatore importare
concetto: formato.csv-leggi
livello: base
vedi: dom.file-text, dom.scarica-csv

Questa versione non gestisce virgolette né a capo dentro le celle: per i file complessi usa una libreria come Papa Parse.

```js
function leggiCsv(testo, separatore = ';') {
  const [intestazione, ...righe] = testo.trim().split(/\r?\n/)
  const campi = intestazione.split(separatore)
  return righe.map((riga) => Object.fromEntries(riga.split(separatore).map((valore, i) => [campi[i], valore])))
}
const file = new File(['nome;citta\nAnna;Roma\nMarco;Milano'], 'rubrica.csv', { type: 'text/csv' })
console.log(leggiCsv(await file.text()))
```

```uscita
[{"nome":"Anna","citta":"Roma"},{"nome":"Marco","citta":"Milano"}]
```

## Leggere un file di testo con la codifica giusta {#file-codifica}
sintassi: new TextDecoder('windows-1252').decode(await file.arrayBuffer())
cosa: `file.text()` legge sempre UTF-8: per i file vecchi (spesso `windows-1252` da Excel) leggi i byte e decodificali con `TextDecoder` e il nome della codifica.
cerca: TextDecoder codifica windows-1252 latin1 iso-8859-1 utf-8 accenti rovinati csv excel decode
livello: base
vedi: dom.file-text, dom.blob-array-buffer

Se le lettere accentate compaiono come un rombo con un punto interrogativo, la codifica non è UTF-8.

```js
const byte = new Uint8Array([0x43, 0x61, 0x66, 0x66, 0xe8])
const file = new File([byte], 'menu.csv')
console.log((await file.text()).endsWith('è'))
console.log(new TextDecoder('windows-1252').decode(await file.arrayBuffer()))
```

```uscita
false
Caffè
```

## Leggere un JSON scelto dall’utente {#file-json-valida}
sintassi: JSON.parse(await file.text())
cosa: Un file scelto dall’utente può contenere qualsiasi cosa: racchiudi `JSON.parse` in `try/catch` e rispondi con un messaggio chiaro invece di un errore nella console.
cerca: json file leggere parse errore SyntaxError validare importare backup try catch
concetto: file.leggi-json
livello: base
vedi: dom.file-text, dom.file-controlla

Dopo il parsing controlla anche la forma dei dati (campi attesi), non solo che sia JSON.

```js
async function leggiJson(file) {
  try {
    return { dati: JSON.parse(await file.text()) }
  } catch (errore) {
    return { errore: errore instanceof SyntaxError ? 'Il file non è un JSON valido' : errore.message }
  }
}
console.log(await leggiJson(new File(['{"nome":"Anna"}'], 'a.json')))
console.log(await leggiJson(new File(['{nome: Anna}'], 'b.json')))
```

```uscita
{"dati":{"nome":"Anna"}}
{"errore":"Il file non è un JSON valido"}
```

## Mostrare l’anteprima di un’immagine scelta {#anteprima-immagine}
sintassi: immagine.src = URL.createObjectURL(file)
cosa: Dai al `File` un indirizzo temporaneo e assegnalo a un `img`: `decode()` aspetta che sia pronta, poi `naturalWidth` e `naturalHeight` danno le misure vere.
cerca: anteprima immagine createObjectURL img decode naturalWidth naturalHeight file scelto preview upload
livello: base
vedi: dom.object-url, dom.file-input

Libera l’indirizzo con `revokeObjectURL` quando l’anteprima non serve più.

```html prepara
<img id="anteprima" alt="Anteprima">
```

```js
const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="20"></svg>'
const file = new File([svg], 'logo.svg', { type: 'image/svg+xml' })
const immagine = document.querySelector('#anteprima')
immagine.src = URL.createObjectURL(file)
await immagine.decode()
console.log(immagine.naturalWidth, immagine.naturalHeight)
URL.revokeObjectURL(immagine.src)
```

```uscita
40 20
```

## Ridimensionare un’immagine prima di caricarla {#immagine-ridimensiona}
sintassi: createImageBitmap(file) + canvas.convertToBlob({ type, quality })
cosa: Decodifica l’immagine, disegnala su un canvas più piccolo e ricavane un `Blob` JPEG: l’upload pesa molto meno.
cerca: ridimensionare immagine resize canvas OffscreenCanvas createImageBitmap convertToBlob jpeg qualità upload comprimere
livello: medio
vedi: dom.canvas-esporta, dom.file-input

Mantieni le proporzioni calcolando la scala sulla larghezza massima.

```js
async function riduci(file, larghezzaMax) {
  const bitmap = await createImageBitmap(file)
  const scala = Math.min(1, larghezzaMax / bitmap.width)
  const canvas = new OffscreenCanvas(Math.round(bitmap.width * scala), Math.round(bitmap.height * scala))
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return canvas.convertToBlob({ type: 'image/jpeg', quality: 0.8 })
}
const origine = new OffscreenCanvas(200, 100)
origine.getContext('2d').fillRect(0, 0, 200, 100)
const piccola = await riduci(await origine.convertToBlob(), 100)
const controllo = await createImageBitmap(piccola)
console.log(piccola.type, controllo.width, controllo.height)
```

```uscita
image/jpeg 100 50
```

## Aprire un file con la finestra di sistema {#fs-apri-file}
sintassi: const [maniglia] = await window.showOpenFilePicker(opzioni)
cosa: La File System Access API restituisce un handle: con `getFile()` leggi il contenuto e, se l’utente concede il permesso, puoi anche salvare di nuovo nello stesso file.
cerca: showOpenFilePicker File System Access handle aprire file picker getFile chrome
concetto: web.dialogo-file
livello: base
prova: doc
vedi: dom.fs-salva-file, dom.file-input

Funziona in Chrome ed Edge, da un gesto dell’utente e su HTTPS; altrove usa `input type="file"`.

```js
document.querySelector('#apri').addEventListener('click', async () => {
  const [maniglia] = await window.showOpenFilePicker({
    types: [{ description: 'Testo', accept: { 'text/plain': ['.txt'] } }],
  })
  const file = await maniglia.getFile()
  console.log(file.name, await file.text())
})
```

## Salvare un file con la finestra di sistema {#fs-salva-file}
sintassi: await window.showSaveFilePicker({ suggestedName }) → createWritable()
cosa: Fa scegliere dove salvare; `createWritable` apre un flusso su cui `write` scrive: il file cambia solo alla chiusura con `close()`.
cerca: showSaveFilePicker createWritable salva con nome salvare file write close File System Access
concetto: web.dialogo-salva
livello: base
prova: doc
vedi: dom.fs-apri-file, dom.scarica-testo

Dove l’API manca, il fallback è un link con `download`.

```js
document.querySelector('#salva').addEventListener('click', async () => {
  const maniglia = await window.showSaveFilePicker({
    suggestedName: 'rubrica.json',
    types: [{ accept: { 'application/json': ['.json'] } }],
  })
  const scrittore = await maniglia.createWritable()
  await scrittore.write(JSON.stringify({ contatti: [] }, null, 2))
  await scrittore.close()
})
```

## Aprire una cartella e scorrerne il contenuto {#fs-apri-cartella}
sintassi: const cartella = await window.showDirectoryPicker()
cosa: L’utente sceglie una cartella; `entries()` ne elenca le voci con `kind` (`file` o `directory`) e `getFileHandle` apre un file dentro.
cerca: showDirectoryPicker cartella directory entries kind elencare file ricorsivo File System Access handle
livello: avanzato
prova: doc
vedi: dom.fs-apri-file

Per le sottocartelle richiama la stessa funzione sulla voce di tipo `directory`.

```js
document.querySelector('#cartella').addEventListener('click', async () => {
  const cartella = await window.showDirectoryPicker()
  for await (const [nome, voce] of cartella.entries()) {
    console.log(voce.kind, nome)
  }
})
```

## Caricare un’intera cartella da un campo file {#input-cartella}
sintassi: <input type="file" webkitdirectory> · file.webkitRelativePath
cosa: Con l’attributo `webkitdirectory` il campo sceglie una cartella e `files` contiene tutti i file, ognuno con il percorso relativo in `webkitRelativePath`.
cerca: webkitdirectory cartella input file webkitRelativePath caricare cartella intera upload directory
livello: medio
prova: doc
vedi: dom.file-input

Funziona in tutti i browser moderni, anche dove manca `showDirectoryPicker`.

```html prepara
<input type="file" id="cartella" webkitdirectory>
```

```js
document.querySelector('#cartella').addEventListener('change', (evento) => {
  for (const file of evento.target.files) console.log(file.webkitRelativePath, file.size)
})
```

## Salvare un file nello spazio privato del sito {#opfs-scrivi}
sintassi: const radice = await navigator.storage.getDirectory()
cosa: Il file system privato (OPFS) è una cartella nascosta del sito: niente finestre né permessi. `getFileHandle` con `create` crea il file e `createWritable` lo scrive.
cerca: OPFS origin private file system getDirectory getFileHandle createWritable storage file privato browser
concetto: file.scrivi
livello: base
vedi: dom.opfs-cartelle, dom.idb-apri

I file restano finché il browser non cancella i dati del sito: per averne controllo chiedi `navigator.storage.persist()`.

```js
const radice = await navigator.storage.getDirectory()
const maniglia = await radice.getFileHandle('note.txt', { create: true })
const scrittore = await maniglia.createWritable()
await scrittore.write('Chiama Anna')
await scrittore.close()
const file = await maniglia.getFile()
console.log(file.name, file.size, await file.text())
```

```uscita
note.txt 11 Chiama Anna
```

## Creare, elencare ed eliminare cartelle nell’OPFS {#opfs-cartelle}
sintassi: radice.getDirectoryHandle(nome, { create }) · cartella.entries() · radice.removeEntry(nome, { recursive })
cosa: Le cartelle dell’OPFS si creano con `getDirectoryHandle`, si scorrono con `entries()` e si cancellano con `removeEntry`, con `recursive` se non sono vuote.
cerca: OPFS getDirectoryHandle removeEntry entries cartelle elencare eliminare NotFoundError file system privato
concetto: cartella.elenca
livello: medio
vedi: dom.opfs-scrivi

Senza `create` una cartella inesistente solleva `NotFoundError`; l’ordine di `entries()` non è garantito.

```js
const radice = await navigator.storage.getDirectory()
const documenti = await radice.getDirectoryHandle('documenti', { create: true })
await documenti.getFileHandle('a.txt', { create: true })
await documenti.getFileHandle('b.txt', { create: true })
const nomi = []
for await (const [nome] of documenti.entries()) nomi.push(nome)
console.log(nomi.sort())
await radice.removeEntry('documenti', { recursive: true })
console.log(await radice.getDirectoryHandle('documenti').catch((errore) => errore.name))
```

```uscita
["a.txt","b.txt"]
NotFoundError
```

## Comprimere e decomprimere con gzip {#compressione-gzip}
sintassi: blob.stream().pipeThrough(new CompressionStream('gzip'))
cosa: `CompressionStream` e `DecompressionStream` comprimono un flusso con `gzip`, `deflate` o `deflate-raw`; `new Response(flusso).blob()` raccoglie il risultato.
cerca: CompressionStream DecompressionStream gzip comprimere decomprimere deflate stream Blob compressione
livello: base
vedi: dom.fetch-stream, dom.blob-crea

Il formato `gzip` è quello che il server capisce con `Content-Encoding: gzip`.

```js
const testo = 'ciao '.repeat(200)
const compresso = await new Response(new Blob([testo]).stream().pipeThrough(new CompressionStream('gzip'))).blob()
console.log(compresso.size < testo.length)
const flusso = compresso.stream().pipeThrough(new DecompressionStream('gzip'))
console.log((await new Response(flusso).text()) === testo)
```

```uscita
true
true
```

## Calcolare l’impronta SHA-256 di un file {#file-hash}
sintassi: await crypto.subtle.digest('SHA-256', await file.arrayBuffer())
cosa: L’impronta (hash) identifica il contenuto: due file uguali hanno la stessa impronta. `digest` restituisce byte che di solito si scrivono in esadecimale.
cerca: SHA-256 hash impronta checksum file digest crypto.subtle integrità duplicati esadecimale
livello: medio
vedi: dom.blob-array-buffer, dom.crypto-sha256

Per file molto grandi `arrayBuffer()` carica tutto in memoria: valuta un calcolo a blocchi con una libreria.

```js
const file = new File(['Ciao Anna'], 'saluto.txt')
const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer())
const hash = [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
console.log(hash)
```

```uscita
e261110cc8c0cfea747b3f38f9bd0604e966761db4e3498061729fe0528e49d9
```

## Leggere un file grande a pezzi {#file-pezzi}
sintassi: for await (const pezzo of file.stream()) { … }
cosa: `stream()` restituisce il contenuto come flusso di `Uint8Array`: lo scorri con `for await` senza caricare tutto in memoria.
cerca: file stream for await pezzi chunk file grande memoria Uint8Array blocchi
livello: medio
vedi: dom.fetch-stream, dom.file-righe

```js
const file = new File([new Uint8Array(250000)], 'grande.bin')
let totale = 0
let pezzi = 0
for await (const pezzo of file.stream()) {
  totale += pezzo.length
  pezzi += 1
}
console.log(totale, pezzi > 0)
```

```uscita
250000 true
```

## Leggere un file di testo riga per riga {#file-righe}
sintassi: file.stream().pipeThrough(new TextDecoderStream())
cosa: Decodifica il flusso in testo, spezza sugli a capo e tieni il resto incompleto per il pezzo successivo: così leggi file enormi una riga alla volta.
cerca: leggere file riga per riga stream TextDecoderStream generatore async righe log
concetto: file.leggi-righe
livello: avanzato
vedi: dom.file-pezzi, dom.fetch-ndjson

```js
async function* righe(file) {
  const lettore = file.stream().pipeThrough(new TextDecoderStream()).getReader()
  let resto = ''
  while (true) {
    const { done, value } = await lettore.read()
    if (done) break
    const pezzi = (resto + value).split('\n')
    resto = pezzi.pop()
    yield* pezzi
  }
  if (resto) yield resto
}
const file = new File(['Anna\nMarco\nGiulia'], 'nomi.txt')
for await (const riga of righe(file)) console.log(riga)
```

```uscita
Anna
Marco
Giulia
```
