---
argomento: zlib
titolo: Compressione con zlib
intro: Gzip, deflate e Brotli per buffer, testi e file; decompressione, limiti di sicurezza, CRC32 e compressione delle risposte HTTP.
---

## Comprimere e decomprimere un buffer {#zlib-gzip-buffer}
sintassi: zlib.gzipSync(dati) · zlib.gunzipSync(dati)
cosa: Per dati piccoli le versioni sincrone `gzipSync` e `gunzipSync` trasformano un testo o un `Buffer` in un `Buffer` compresso e viceversa.
cerca: gzip gunzip compressione buffer zlib sync comprimere decomprimere testo dati
livello: base
vedi: node.gzip-file, node.zlib-asincrono

Per file grandi usa gli stream: le versioni sincrone bloccano il programma.

```js
import { gunzipSync, gzipSync } from 'node:zlib'

const testo = 'Anna Bianchi, Roma\n'.repeat(100)
const compresso = gzipSync(testo)

console.log(testo.length, compresso.length < 100)
console.log(gunzipSync(compresso).toString() === testo)
```

```uscita
1900 true
true
```

## Comprimere senza bloccare il programma {#zlib-asincrono}
sintassi: const gzip = promisify(zlib.gzip) · await gzip(dati)
cosa: Le funzioni con callback di `zlib` lavorano in un thread a parte: con `promisify` diventano promesse e non fermano il ciclo degli eventi.
cerca: gzip async promisify callback comprimere non bloccante zlib promesse thread pool
livello: base
vedi: node.promisify

```js
import { promisify } from 'node:util'
import { gunzip, gzip } from 'node:zlib'

const comprimi = promisify(gzip)
const decomprimi = promisify(gunzip)

const compresso = await comprimi('rubrica di Daniele '.repeat(50))
const testo = await decomprimi(compresso)
console.log(testo.length, compresso.length < testo.length)
```

```uscita
950 true
```

## Scegliere tra gzip, deflate e Brotli {#zlib-formati}
sintassi: gzipSync · deflateSync · deflateRawSync · brotliCompressSync
cosa: Sono formati diversi e non intercambiabili: gzip è il più comune per i file, deflate è il formato più corto (intestazione minima), Brotli comprime meglio ma è più lento.
cerca: gzip deflate brotli differenza formato confronto inflate inflateRaw brotliDecompress scegliere
livello: base

Brotli (`.br`) è molto usato per i file web, perché i browser lo accettano come `Content-Encoding: br`.

```js
import { brotliCompressSync, brotliDecompressSync, deflateSync, gzipSync, inflateSync } from 'node:zlib'

const testo = Buffer.from('Marco Conti, Milano\n'.repeat(200))

console.log('gzip', gzipSync(testo)[0].toString(16), 'deflate', deflateSync(testo)[0].toString(16))
console.log(inflateSync(deflateSync(testo)).equals(testo))
console.log(brotliDecompressSync(brotliCompressSync(testo)).equals(testo))
```

```uscita
gzip 1f deflate 78
true
true
```

## Scegliere il livello di compressione {#zlib-livello}
sintassi: zlib.gzipSync(dati, { level: 1 … 9 })
cosa: Il livello va da 1 (veloce, file più grandi) a 9 (lento, file più piccoli); il valore predefinito è un buon compromesso.
cerca: level livello compressione velocità dimensione Z_BEST_COMPRESSION Z_BEST_SPEED opzioni zlib
livello: base

Per Brotli si usa `params: { [constants.BROTLI_PARAM_QUALITY]: 0…11 }`.

```js
import { gzipSync } from 'node:zlib'

const dati = Buffer.from(Array.from({ length: 5000 }, (_, i) => `contatto ${i % 40}\n`).join(''))

const veloce = gzipSync(dati, { level: 1 })
const massimo = gzipSync(dati, { level: 9 })

console.log(massimo.length <= veloce.length, massimo.length < dati.length)
```

```uscita
true true
```

## Decomprimere un file .gz {#zlib-gunzip-file}
sintassi: await pipeline(createReadStream('f.gz'), createGunzip(), createWriteStream('f'))
cosa: Per un file `.gz` leggi lo stream, passalo a `createGunzip()` e scrivi il risultato: non serve caricare il file in memoria.
cerca: gunzip decomprimere file .gz createGunzip pipeline estrarre unzip stream zlib
concetto: file.decomprimi
livello: base
vedi: node.gzip-file

```js
import { createReadStream, createWriteStream } from 'node:fs'
import { readFile, writeFile } from 'node:fs/promises'
import { pipeline } from 'node:stream/promises'
import { createGunzip, gzipSync } from 'node:zlib'

await writeFile('log.txt.gz', gzipSync('riga 1\nriga 2\n'))

await pipeline(createReadStream('log.txt.gz'), createGunzip(), createWriteStream('log.txt'))
console.log((await readFile('log.txt', 'utf8')).trim())
```

```uscita
riga 1
riga 2
```

## Riconoscere dati non compressi {#zlib-errore}
sintassi: catch (errore) { errore.code === 'Z_DATA_ERROR' }
cosa: Decomprimere dati che non sono gzip lancia un errore con codice `Z_DATA_ERROR`: controllalo quando i dati arrivano dall’esterno.
cerca: Z_DATA_ERROR incorrect header check gunzip errore dati non validi corrotto invalid zlib
livello: base

```js
import { gunzipSync } from 'node:zlib'

try {
  gunzipSync(Buffer.from('questo non è gzip'))
} catch (errore) {
  console.log(errore.code, errore.message)
}
```

```uscita
Z_DATA_ERROR incorrect header check
```

## Limitare la dimensione dopo la decompressione {#zlib-limite-output}
sintassi: gunzipSync(dati, { maxOutputLength: byte })
cosa: Un piccolo file compresso può espandersi in gigabyte (zip bomb): `maxOutputLength` fa fallire la decompressione oltre il limite.
cerca: maxOutputLength zip bomb decompression bomb limite sicurezza ERR_BUFFER_TOO_LARGE memoria dos
livello: medio
vedi: node.fetch-limite-dimensione

Imposta sempre un limite quando decomprimi dati ricevuti da altri.

```js
import { gunzipSync, gzipSync } from 'node:zlib'

const bomba = gzipSync(Buffer.alloc(10_000_000))
console.log('compresso:', bomba.length < 20_000)

try {
  gunzipSync(bomba, { maxOutputLength: 1_000_000 })
} catch (errore) {
  console.log(errore.code)
}
```

```uscita
compresso: true
ERR_BUFFER_TOO_LARGE
```

## Calcolare il CRC32 {#zlib-crc32}
sintassi: zlib.crc32(dati, valoreIniziale)
cosa: `crc32` calcola il controllo di ridondanza ciclica usato da ZIP e PNG: è veloce, ma non è un hash sicuro.
cerca: crc32 checksum controllo integrità somma di controllo zlib hash zip png
livello: medio
vedi: node.hash-sha256

Per riconoscere file manomessi usa SHA-256, non CRC32.

```js
import { crc32 } from 'node:zlib'

console.log(crc32('Anna Bianchi'))
console.log(crc32('Anna Bianchi') === crc32(Buffer.from('Anna Bianchi')))
```

```uscita
4293847705
true
```

## Comprimere un testo e salvarlo in base64 {#zlib-testo-base64}
sintassi: gzipSync(testo).toString('base64')
cosa: Per salvare un testo lungo in un campo di testo (database, cookie, variabile) lo comprimi e lo codifichi in base64; per leggerlo fai il contrario.
cerca: comprimere testo base64 gzip stringa compressa salvare campo json cookie compressione testo
livello: base
vedi: node.buffer-base64

```js
import { gunzipSync, gzipSync } from 'node:zlib'

const originale = JSON.stringify(Array.from({ length: 50 }, (_, i) => ({ id: i, nome: 'contatto' })))

const salvato = gzipSync(originale).toString('base64')
const letto = gunzipSync(Buffer.from(salvato, 'base64')).toString()

console.log(salvato.length < originale.length, letto === originale)
```

```uscita
true true
```

## Comprimere la risposta di un server {#zlib-risposta-http}
sintassi: if (accept-encoding include gzip) → Content-Encoding: gzip + gzipSync(corpo)
cosa: Se il client dichiara `Accept-Encoding: gzip` il server può mandare il corpo compresso con l’intestazione `Content-Encoding`; `fetch` lo decomprime da solo.
cerca: compressione risposta http gzip content-encoding accept-encoding server compression express middleware
concetto: rete.comprimi
livello: medio
vedi: node.fetch-gzip

In Express il middleware `compression` fa lo stesso lavoro.

```js
import { createServer } from 'node:http'
import { once } from 'node:events'
import { gzipSync } from 'node:zlib'

const server = createServer((richiesta, risposta) => {
  const corpo = 'Anna Bianchi\n'.repeat(500)
  if (!richiesta.headers['accept-encoding']?.includes('gzip')) return risposta.end(corpo)
  risposta.writeHead(200, { 'Content-Encoding': 'gzip' }).end(gzipSync(corpo))
}).listen(0)
await once(server, 'listening')

const risposta = await fetch(`http://127.0.0.1:${server.address().port}/`)
console.log(risposta.headers.get('content-encoding'), (await risposta.text()).length)
server.close()
```

```uscita
gzip 6500
```
