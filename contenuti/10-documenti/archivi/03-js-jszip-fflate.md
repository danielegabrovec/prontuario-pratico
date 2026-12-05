---
argomento: js-jszip-fflate
titolo: JavaScript: ZIP con JSZip e fflate, gzip in streaming
intro: `node:zlib` (gzip, deflate, Brotli) è già nel catalogo `node`. Per i file ZIP servono pacchetti: JSZip (asincrono, comodo, funziona anche nel browser) e fflate (veloce, piccolo, anche sincrono).
---

## Creare un archivio ZIP con JSZip {#js-zip-crea}
sintassi: zip.file(nome, contenuto) · zip.folder(nome) · await zip.generateAsync({ type })
cosa: `file` aggiunge una voce (testo o byte) con il nome interno; i nomi con `/` creano le cartelle. `generateAsync` produce lo ZIP come `Buffer`, `Uint8Array`, base64 o `Blob`.
cerca: jszip creare zip file folder generateAsync nodebuffer compression DEFLATE writeFile comprimere
concetto: archivio.zip-crea
livello: base
vedi: archivi.py-zip-crea, archivi.cs-zip-crea, archivi.java-zip-crea, archivi.rust-zip-crea, archivi.go-zip-crea

`generateAsync` è asincrona: dimentica `await` e salvi una `Promise`. Senza `compression: 'DEFLATE'` le voci non sono compresse.

```js
import { writeFile } from 'node:fs/promises'
import JSZip from 'jszip'

const zip = new JSZip()
zip.file('dati/rubrica.csv', 'id,nome\n1,Anna\n')
zip.file('leggimi.txt', 'Una copia della rubrica.')
const byte = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' })
await writeFile('copia.zip', byte)
console.log(byte.subarray(0, 2).toString(), Object.keys(zip.files))
```

```uscita
PK [ 'dati/', 'dati/rubrica.csv', 'leggimi.txt' ]
```

## Elencare le voci di uno ZIP {#js-zip-elenca}
sintassi: await JSZip.loadAsync(byte) · zip.files · zip.forEach(funzione)
cosa: `loadAsync` legge lo ZIP da un `Buffer`; `zip.files` è un oggetto con una voce per nome. Ogni voce ha `name`, `dir` (è una cartella?) e `date`.
cerca: jszip loadAsync files forEach elencare contenuto voci dir name date leggere zip
concetto: archivio.zip-elenca
livello: base
vedi: archivi.py-zip-elenca, archivi.cs-zip-elenca, archivi.java-zip-elenca, archivi.rust-zip-elenca, archivi.go-zip-elenca, archivi.js-fflate-zip

JSZip non espone le misure delle voci in modo documentato: per quelle usa il filtro di fflate (vedi «Comprimere e decomprimere uno ZIP con fflate»).

```js
import { readFile } from 'node:fs/promises'
import JSZip from 'jszip'

const zip = await JSZip.loadAsync(await readFile('archivio.zip'))
for (const voce of Object.values(zip.files)) {
  console.log(voce.name, voce.dir ? 'cartella' : 'file')
}
```

```uscita
dati/ cartella
immagini/ cartella
leggimi.txt file
dati/rubrica.csv file
dati/nota.txt file
immagini/logo.png file
```

## Leggere una voce senza estrarla {#js-zip-leggi}
sintassi: await zip.file(nome).async('string' | 'uint8array' | 'nodebuffer')
cosa: `zip.file(nome)` restituisce la voce (o `null` se non esiste); `.async(tipo)` la decomprime nel formato richiesto. Con una regex, `zip.file(/\.txt$/)` dà l’elenco delle voci che corrispondono.
cerca: jszip file async string uint8array leggere voce dentro zip senza estrarre regex
concetto: archivio.zip-leggi
livello: base
vedi: archivi.py-zip-leggi, archivi.cs-zip-leggi, archivi.java-zip-leggi, archivi.rust-zip-leggi, archivi.go-zip-leggi

Controlla il `null` quando il nome viene dall’esterno: `zip.file('manca.txt').async(...)` altrimenti lancia un `TypeError`.

```js
import { readFile } from 'node:fs/promises'
import JSZip from 'jszip'

const zip = await JSZip.loadAsync(await readFile('archivio.zip'))
const nota = await zip.file('dati/nota.txt').async('string')
console.log(nota.trim())
console.log(zip.file('manca.txt'), zip.file(/\.txt$/).map((voce) => voce.name))
```

```uscita
Tre gruppi, otto contatti, sette chiamate.
null [ 'leggimi.txt', 'dati/nota.txt' ]
```

## Estrarre uno ZIP su disco in modo sicuro {#js-zip-estrai}
sintassi: resolve(base, voce.name) · destinazione.startsWith(base + sep)
cosa: JSZip non scrive file da solo: lo fai tu, voce per voce. Prima di scrivere risolvi il percorso e controlla che resti nella cartella di destinazione: una voce `../../x` altrimenti uscirebbe (zip slip).
cerca: jszip estrarre decomprimere zip su disco unzip zip slip path traversal resolve
concetto: archivio.zip-estrai
livello: base
vedi: archivi.py-zip-estrai, archivi.cs-zip-estrai, archivi.java-zip-estrai, archivi.rust-zip-estrai, archivi.go-zip-estrai, archivi.js-zip-slip

JSZip toglie i `..` dai nomi ma non la barra iniziale, fflate non toglie niente: il controllo con `startsWith(base + sep)` serve comunque (e distingue `fuori2/x` da `fuori`). Le cartelle vuote non vengono ricreate.

```js
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve, sep } from 'node:path'
import JSZip from 'jszip'

const zip = await JSZip.loadAsync(await readFile('archivio.zip'))
const base = resolve('fuori')
for (const voce of Object.values(zip.files)) {
  const destinazione = resolve(base, voce.name)
  if (!destinazione.startsWith(base + sep)) throw new Error(`percorso non valido: ${voce.name}`)
  await mkdir(dirname(destinazione), { recursive: true })
  if (!voce.dir) await writeFile(destinazione, await voce.async('nodebuffer'))
}
console.log((await readFile('fuori/leggimi.txt', 'utf8')).split('\n')[0])
```

```uscita
Archivio di prova del Prontuario Pratico.
```

## Comprimere una cartella {#js-zip-cartella}
sintassi: readdir(cartella, { recursive: true, withFileTypes: true })
cosa: `readdir` con `recursive: true` elenca tutti i file di una cartella. Per ognuno leggi il contenuto e aggiungilo allo ZIP con il percorso relativo, scritto con `/`.
cerca: jszip cartella ricorsiva readdir recursive comprimere directory intera zip sottocartelle relative path
concetto: archivio.zip-cartella
livello: medio
vedi: archivi.py-zip-cartella, archivi.cs-zip-cartella, archivi.java-zip-cartella, archivi.go-zip-cartella, archivi.rust-zip-cartella

Su Windows `readdir` dà percorsi con `\`: sostituiscili con `/`, altrimenti lo ZIP ha nomi non portabili.

```js
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import JSZip from 'jszip'

await mkdir('progetto/src', { recursive: true })
await writeFile('progetto/leggimi.txt', 'ciao')
await writeFile('progetto/src/main.js', 'console.log(1)')
const zip = new JSZip()
for (const voce of await readdir('progetto', { recursive: true, withFileTypes: true })) {
  if (!voce.isFile()) continue
  const percorso = join(voce.parentPath, voce.name)
  zip.file(percorso.replace(/^progetto[\\/]/, '').replaceAll('\\', '/'), await readFile(percorso))
}
console.log(Object.keys(zip.files).sort())
```

```uscita
[ 'leggimi.txt', 'src/', 'src/main.js' ]
```

## Aggiungere un file a uno ZIP esistente {#js-zip-aggiungi}
sintassi: zip = await JSZip.loadAsync(byte) · zip.file(nome, contenuto) · generateAsync
cosa: Carica lo ZIP, aggiungi o sostituisci le voci con `file` (un nome già presente viene sovrascritto) e rigenera tutto. Lo ZIP si riscrive per intero.
cerca: jszip aggiungere file zip esistente modificare sostituire aggiornare loadAsync file overwrite rigenerare
concetto: archivio.zip-aggiungi
livello: medio
vedi: archivi.py-zip-aggiungi, archivi.cs-zip-aggiungi, archivi.java-zip-fs, archivi.rust-zip-aggiungi, archivi.go-zip-aggiungi

Per rimuovere una voce c’è `zip.remove(nome)`: funziona anche con le cartelle.

```js
import { readFile, writeFile } from 'node:fs/promises'
import JSZip from 'jszip'

const zip = await JSZip.loadAsync(await readFile('archivio.zip'))
zip.file('dati/nuovo.txt', 'aggiunto dopo')
zip.file('leggimi.txt', 'testo sostituito')
zip.remove('immagini')
await writeFile('copia.zip', await zip.generateAsync({ type: 'nodebuffer' }))
const copia = await JSZip.loadAsync(await readFile('copia.zip'))
console.log(Object.keys(copia.files).length, await copia.file('leggimi.txt').async('string'))
```

```uscita
5 testo sostituito
```

## Scegliere compressione e livello {#js-zip-livello}
sintassi: generateAsync({ compression: 'DEFLATE', compressionOptions: { level } })
cosa: `compression` vale `'STORE'` (nessuna compressione) o `'DEFLATE'`; `level` va da 1 a 9. Si può impostare anche per una singola voce: `zip.file(nome, dati, { compression: 'STORE' })`.
cerca: jszip compression STORE DEFLATE compressionOptions level livello compressione velocità dimensione zip
concetto: archivio.zip-livello
livello: medio
vedi: archivi.py-zip-livello, archivi.cs-zip-livello

Per immagini e file già compressi usa `STORE` sulla singola voce.

```js
import JSZip from 'jszip'

const zip = new JSZip()
zip.file('log.txt', 'riga di log ripetuta\n'.repeat(500))
const senza = await zip.generateAsync({ type: 'uint8array', compression: 'STORE' })
const con = await zip.generateAsync({
  type: 'uint8array',
  compression: 'DEFLATE',
  compressionOptions: { level: 9 },
})
console.log(senza.length > con.length)
```

```uscita
true
```

## Creare uno ZIP in memoria o in base64 {#js-zip-memoria}
sintassi: generateAsync({ type: 'uint8array' | 'base64' | 'blob' })
cosa: Il tipo di uscita decide cosa ricevi: `Uint8Array` e `nodebuffer` per Node, `blob` nel browser (da scaricare con un link), `base64` per un testo da inviare in JSON.
cerca: jszip generateAsync blob base64 uint8array memoria browser scaricare download in memory data
concetto: archivio.zip-memoria
livello: medio
vedi: archivi.py-zip-memoria, archivi.java-zip-memoria, archivi.go-zip-memoria, dom.scarica-testo

Nel browser `blob` si trasforma in un link con `URL.createObjectURL`; in Node `Blob` esiste ma di norma si usa `nodebuffer`.

```js
import JSZip from 'jszip'

const zip = new JSZip()
zip.file('nota.txt', 'Tre gruppi, otto contatti.')
const base64 = await zip.generateAsync({ type: 'base64' })
console.log(base64.slice(0, 4))
const copia = await JSZip.loadAsync(base64, { base64: true })
console.log(await copia.file('nota.txt').async('string'))
```

```uscita
UEsD
Tre gruppi, otto contatti.
```

## Controllare il CRC delle voci {#js-zip-verifica}
sintassi: JSZip.loadAsync(byte, { checkCRC32: true })
cosa: Con `checkCRC32: true` JSZip confronta il CRC di ogni voce mentre la legge e rifiuta con un errore (`Corrupted zip : CRC32 mismatch`) un archivio danneggiato. Per default non controlla.
cerca: jszip checkCRC32 CRC integrità corrotto danneggiato verificare errore Corrupted zip mismatch
livello: avanzato
concetto: archivio.zip-verifica
vedi: archivi.py-zip-verifica

Un archivio che non è affatto uno ZIP fallisce comunque all’apertura, con «Can’t find end of central directory».

```js
import JSZip from 'jszip'

const zip = new JSZip()
zip.file('a.txt', 'ciao mondo')
const byte = await zip.generateAsync({ type: 'uint8array', compression: 'STORE' })
const rovinato = Uint8Array.from(byte)
const posizione = Buffer.from(rovinato).indexOf('ciao')
rovinato.set(Buffer.from('CIAO'), posizione)
try {
  await JSZip.loadAsync(rovinato, { checkCRC32: true })
} catch (errore) {
  console.log(errore.message)
}
```

```uscita
Corrupted zip : CRC32 mismatch
```

## Comprimere e decomprimere uno ZIP con fflate {#js-fflate-zip}
sintassi: zipSync({ nome: Uint8Array }) · unzipSync(byte, { filter })
cosa: fflate lavora su `Uint8Array` e ha anche le versioni sincrone. `unzipSync` restituisce un oggetto nome → byte; il filtro riceve `name`, `size` e `originalSize` e decide quali voci estrarre.
cerca: fflate zipSync unzipSync strToU8 strFromU8 filter originalSize zip veloce sincrono leggere zip
livello: avanzato
vedi: archivi.js-bomba

Il filtro, senza leggere i dati, scarta le voci grandi: è la base per difendersi dalle bombe di decompressione.

```js
import { readFileSync } from 'node:fs'
import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate'

const piccoli = unzipSync(new Uint8Array(readFileSync('archivio.zip')), {
  filter: (voce) => voce.originalSize < 50,
})
console.log(Object.keys(piccoli), strFromU8(piccoli['dati/nota.txt']).trim())
const nuovo = zipSync({ 'a.txt': strToU8('uno'), 'dati/b.txt': strToU8('due') })
console.log(Object.keys(unzipSync(nuovo)))
```

```uscita
[ 'dati/', 'immagini/', 'dati/nota.txt' ] Tre gruppi, otto contatti, sette chiamate.
[ 'a.txt', 'dati/b.txt' ]
```

## Comprimere byte con gzip (fflate) {#js-fflate-gzip}
sintassi: gzipSync(byte, { level }) · gunzipSync(byte)
cosa: Come `node:zlib`, ma funziona anche nel browser. `strToU8` e `strFromU8` convertono tra testo e byte.
cerca: fflate gzipSync gunzipSync gzip browser byte strToU8 strFromU8 comprimere testo level deflate
concetto: archivio.gzip-memoria
livello: base
vedi: archivi.py-gzip-memoria, node.zlib-gzip-buffer, archivi.cs-gzip, archivi.java-gzip, archivi.go-gzip, archivi.rust-gzip

Nel browser moderno esiste anche `CompressionStream('gzip')`, senza dipendenze.

```js
import { gunzipSync, gzipSync, strFromU8, strToU8 } from 'fflate'

const testo = 'Anna Bianchi 333 000 0101\n'.repeat(200)
const compresso = gzipSync(strToU8(testo), { level: 9 })
console.log(compresso[0], compresso[1], compresso.length < testo.length / 10)
console.log(strFromU8(gunzipSync(compresso)) === testo)
```

```uscita
31 139 true
true
```

## Comprimere un file grande con gzip in streaming {#js-gzip-flusso}
sintassi: await pipeline(createReadStream(a), createGzip(), createWriteStream(b))
cosa: `pipeline` collega i flussi e li chiude da sola, anche in caso di errore: il file passa a blocchi e la memoria resta bassa qualunque sia la dimensione.
cerca: gzip stream pipeline createGzip createGunzip createReadStream createWriteStream file grande flusso comprimere
concetto: file.comprimi
livello: medio
vedi: archivi.py-gzip-flusso, node.zlib-asincrono, node.zlib-gunzip-file, archivi.cs-gzip, archivi.java-gzip, archivi.go-gzip, archivi.rust-gzip

Per decomprimere usa `createGunzip()` al posto di `createGzip()`.

```js
import { createReadStream, createWriteStream } from 'node:fs'
import { readFile, writeFile } from 'node:fs/promises'
import { pipeline } from 'node:stream/promises'
import { createGunzip, createGzip } from 'node:zlib'

await writeFile('registro.log', 'evento\n'.repeat(10000))
await pipeline(createReadStream('registro.log'), createGzip(), createWriteStream('registro.log.gz'))
await pipeline(createReadStream('registro.log.gz'), createGunzip(), createWriteStream('copia.log'))
console.log((await readFile('copia.log', 'utf8')).length)
```

```uscita
70000
```
