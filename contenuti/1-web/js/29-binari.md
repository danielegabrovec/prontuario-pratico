---
argomento: binari
titolo: Dati binari, byte e bit
intro: ArrayBuffer, array tipizzati, DataView, testo e byte, Base64 ed esadecimale, flag con i bit, Atomics e memoria condivisa.
---

## Allocare un blocco di memoria con ArrayBuffer {#bin-arraybuffer}
sintassi: new ArrayBuffer(byte)
cosa: `ArrayBuffer` è un blocco di byte a lunghezza fissa. Non si legge direttamente: serve una vista, come un array tipizzato o `DataView`.
cerca: ArrayBuffer buffer memoria byte binario allocare byteLength slice blocco
livello: base
vedi: js.bin-tipi, js.bin-viste

```js
const buffer = new ArrayBuffer(8)
console.log(buffer.byteLength)
const copia = buffer.slice(0, 4)
console.log(copia.byteLength, buffer instanceof ArrayBuffer)
```

```uscita
8
4 true
```

## Scegliere il tipo di un array tipizzato {#bin-tipi}
sintassi: new Uint8Array(lunghezza) · Int16Array · Float64Array …
cosa: Ogni array tipizzato ha un tipo di elemento fisso e usa `BYTES_PER_ELEMENT` byte per ciascuno. Sono molto più compatti e veloci degli array normali per numeri.
cerca: typed array Uint8Array Int32Array Float64Array BYTES_PER_ELEMENT tipi numerici byte per elemento
livello: base
vedi: js.bin-arraybuffer, js.bin-overflow

```js
const tipi = [Int8Array, Uint8Array, Uint8ClampedArray, Int16Array, Uint16Array, Int32Array,
  Uint32Array, Float32Array, Float64Array, BigInt64Array]
console.log(tipi.map((Tipo) => `${Tipo.name}:${Tipo.BYTES_PER_ELEMENT}`).join(' '))
```

```uscita
Int8Array:1 Uint8Array:1 Uint8ClampedArray:1 Int16Array:2 Uint16Array:2 Int32Array:4 Uint32Array:4 Float32Array:4 Float64Array:8 BigInt64Array:8
```

## Prevedere l’overflow di un array tipizzato {#bin-overflow}
sintassi: Uint8Array · Uint8ClampedArray · Int8Array
cosa: Gli array tipizzati non lanciano errori: il valore «gira» (modulo 256 per `Uint8Array`), oppure viene limitato a 0–255 con `Uint8ClampedArray`.
cerca: overflow Uint8Array Uint8ClampedArray wrap limite 255 modulo troncare valore fuori intervallo
livello: medio
vedi: js.bin-tipi

```js
console.log(new Uint8Array([255, 256, 300, -1]))
console.log(new Uint8ClampedArray([255, 256, 300, -1]))
console.log(new Int8Array([127, 128]))
```

```uscita
Uint8Array(4) [ 255, 0, 44, 255 ]
Uint8ClampedArray(4) [ 255, 255, 255, 0 ]
Int8Array(2) [ 127, -128 ]
```

## Leggere lo stesso buffer con più viste {#bin-viste}
sintassi: new Uint8Array(buffer) · new Uint32Array(buffer)
cosa: Più array tipizzati possono guardare la stessa memoria con tipi diversi. Scrivere una parola da 32 bit cambia i quattro byte; l’ordine dipende dal processore (qui little endian).
cerca: viste buffer condiviso Uint32Array Uint8Array reinterpretare byte memoria aliasing
livello: medio
vedi: js.bin-endianness

```js
const buffer = new ArrayBuffer(4)
const byte = new Uint8Array(buffer)
const parola = new Uint32Array(buffer)
parola[0] = 0x01020304
console.log(byte)
```

```uscita
Uint8Array(4) [ 4, 3, 2, 1 ]
```

## Scegliere tra subarray e slice {#bin-subarray}
sintassi: array.subarray(da, a) · array.slice(da, a)
cosa: `subarray` crea una nuova vista sulla stessa memoria, senza copiare. `slice` copia i byte: le modifiche successive non si vedono.
cerca: subarray slice copia vista condivisa typed array differenza memoria Uint8Array
livello: medio
vedi: js.array-slice

```js
const a = new Uint8Array([1, 2, 3, 4])
const vista = a.subarray(1, 3)
const copia = a.slice(1, 3)
a[1] = 99
console.log(vista, copia)
```

```uscita
Uint8Array(2) [ 99, 3 ] Uint8Array(2) [ 2, 3 ]
```

## Leggere e scrivere numeri con DataView {#bin-dataview}
sintassi: vista.setUint16(posizione, valore) · vista.getFloat32(posizione)
cosa: `DataView` legge e scrive numeri di tipo diverso in qualsiasi posizione di un buffer: è lo strumento per i formati binari con campi misti.
cerca: DataView getUint16 setFloat32 formato binario campi header leggere numeri buffer offset
concetto: numero.byte
livello: medio
vedi: js.bin-endianness

```js
const vista = new DataView(new ArrayBuffer(8))
vista.setUint16(0, 513)
vista.setFloat32(2, 1.5)
console.log(vista.getUint16(0), vista.getFloat32(2), vista.byteLength)
```

```uscita
513 1.5 8
```

## Scegliere l’ordine dei byte (endianness) {#bin-endianness}
sintassi: vista.setUint16(posizione, valore, littleEndian)
cosa: Un numero da più byte può essere scritto con il byte più significativo prima (big endian, il predefinito di `DataView`, usato in rete) o dopo (little endian, quello dei processori comuni).
cerca: endianness big endian little endian ordine byte DataView rete network byte order
livello: medio
vedi: js.bin-dataview, js.bin-viste

```js
const vista = new DataView(new ArrayBuffer(4))
vista.setUint16(0, 0x1234)
vista.setUint16(2, 0x1234, true)
console.log(new Uint8Array(vista.buffer))
console.log(vista.getUint16(0), vista.getUint16(0, true))
```

```uscita
Uint8Array(4) [ 18, 52, 52, 18 ]
4660 13330
```

## Leggere byte come testo con TextDecoder {#bin-textdecoder}
sintassi: new TextDecoder(codifica, { fatal }).decode(byte)
cosa: Converte byte in testo. Il predefinito è UTF-8 e sostituisce i byte non validi con U+FFFD; con `fatal: true` lancia un errore. Altre codifiche, come `windows-1252`, si indicano per nome.
cerca: TextDecoder decode byte testo UTF-8 fatal codifica windows-1252 latin1 buffer in stringa
concetto: testo.da-byte
livello: base
vedi: js.testo-in-byte, js.bin-byte-lunghezza, node.text-encoder

```js
const byte = new Uint8Array([67, 105, 97, 111, 32, 226, 130, 172])
console.log(new TextDecoder().decode(byte))
const errato = new Uint8Array([0xff])
console.log(new TextDecoder().decode(errato).codePointAt(0))
try { new TextDecoder('utf-8', { fatal: true }).decode(errato) } catch (e) { console.log(e.name) }
```

```uscita
Ciao €
65533
TypeError
```

## Contare i byte di un testo {#bin-byte-lunghezza}
sintassi: new TextEncoder().encode(testo).length · Buffer.byteLength(testo)
cosa: `testo.length` conta le unità UTF-16, non i byte. In UTF-8 una lettera accentata ne occupa 2, un euro 3, una emoji 4.
cerca: lunghezza byte UTF-8 testo length differenza byteLength emoji accenti limite campo database
concetto: testo.byte-lunghezza
livello: base
vedi: js.testo-in-byte, js.intl-segmenter

```js
const testo = 'é€😀'
console.log(testo.length, new TextEncoder().encode(testo).length)
console.log(Buffer.byteLength(testo))
```

```uscita
4 9
9
```

## Codificare in Base64 nel browser {#bin-btoa-atob}
sintassi: btoa(testoLatin1) · atob(base64)
cosa: `btoa` accetta solo caratteri fino a 255: con `€` o emoji lancia `InvalidCharacterError`. Per l’Unicode converti prima in byte UTF-8.
cerca: btoa atob base64 browser InvalidCharacterError unicode UTF-8 codificare decodificare
livello: medio
vedi: js.bin-buffer-base64, js.encode-uri-component

```js
console.log(btoa('ciao'), atob('Y2lhbw=='))
try { btoa('€') } catch (errore) { console.log(errore.name) }
const utf8 = btoa(String.fromCharCode(...new TextEncoder().encode('€ciao')))
console.log(utf8)
```

```uscita
Y2lhbw== ciao
InvalidCharacterError
4oKsY2lhbw==
```

## Codificare in Base64 in Node {#bin-buffer-base64}
sintassi: Buffer.from(testo).toString('base64') · Buffer.from(b64, 'base64')
cosa: `Buffer` gestisce UTF-8 e Base64 direttamente. La variante `base64url` sostituisce `+` e `/` con `-` e `_` e toglie i `=`: va bene negli indirizzi e nei token.
cerca: Buffer base64 base64url codificare decodificare Node token JWT url safe toString
concetto: sicurezza.base64
livello: base
vedi: js.bin-btoa-atob, node.buffer-base64

```js
const codificato = Buffer.from('€ciao').toString('base64')
console.log(codificato, Buffer.from(codificato, 'base64').toString())
console.log(Buffer.from('a?b>c').toString('base64'))
console.log(Buffer.from('a?b>c').toString('base64url'))
```

```uscita
4oKsY2lhbw== €ciao
YT9iPmM=
YT9iPmM
```

## Convertire byte in esadecimale e viceversa {#bin-esadecimale}
sintassi: n.toString(16).padStart(2, '0') · parseInt(coppia, 16)
cosa: Per scrivere byte in esadecimale converti ogni numero a base 16 con due cifre. In Node `Buffer` fa lo stesso con `'hex'`.
cerca: esadecimale hex byte stringa convertire toString 16 padStart parseInt Buffer hex Uint8Array
concetto: numero.esadecimale
livello: base
vedi: js.numeri-letterali, js.bin-sha256, node.buffer-hex

```js
const inEsadecimale = (byte) => Array.from(byte, (n) => n.toString(16).padStart(2, '0')).join('')
const daEsadecimale = (testo) => Uint8Array.from(testo.match(/../g), (coppia) => parseInt(coppia, 16))
console.log(inEsadecimale(new Uint8Array([0, 15, 255])))
console.log(daEsadecimale('000fff'))
console.log(Buffer.from([0, 15, 255]).toString('hex'))
```

```uscita
000fff
Uint8Array(3) [ 0, 15, 255 ]
000fff
```

## Creare e leggere un Buffer di Node {#bin-buffer-node}
sintassi: Buffer.from(…) · Buffer.alloc(n) · Buffer.concat([…])
cosa: `Buffer` è un `Uint8Array` con metodi in più: conversioni di testo, `readUInt16BE`, `concat`, `equals`. `alloc` restituisce memoria azzerata.
cerca: Buffer Node from alloc concat readUInt16BE toString hex byte binario buffer
livello: base
vedi: js.bin-buffer-base64, js.bin-confronta, node.buffer-from, node.buffer-leggi-scrivi

```js
const buffer = Buffer.from('Ciao')
console.log(buffer, buffer.length, buffer.toString('hex'))
console.log(buffer.readUInt16BE(0), Buffer.concat([buffer, Buffer.from('!')]).toString())
console.log(Buffer.alloc(3))
```

```uscita
<Buffer 43 69 61 6f> 4 4369616f
17257 Ciao!
<Buffer 00 00 00>
```

## Confrontare due array di byte {#bin-confronta}
sintassi: a.every((byte, i) => byte === b[i]) · bufferA.equals(bufferB)
cosa: `===` confronta i riferimenti, non il contenuto. Per i byte confronta lunghezza ed elementi, oppure usa `Buffer.equals`. Per segreti serve `crypto.timingSafeEqual`.
cerca: confrontare array byte Uint8Array uguali equals contenuto buffer timingSafeEqual
livello: medio
vedi: js.confronta-oggetti, js.bin-buffer-node, node.buffer-confronta

```js
const a = new Uint8Array([1, 2])
const b = new Uint8Array([1, 2])
console.log(a === b, a.length === b.length && a.every((byte, i) => byte === b[i]))
console.log(Buffer.from(a).equals(Buffer.from(b)))
```

```uscita
false true
true
```

## Unire più array di byte {#bin-concatena}
sintassi: totale.set(pezzo, posizione)
cosa: Gli array tipizzati hanno lunghezza fissa: per unirli crea un array della lunghezza totale e copia ogni pezzo con `set`.
cerca: concatenare Uint8Array unire byte set offset merge array tipizzati lunghezza totale
livello: medio
vedi: js.array-unisci, js.bin-buffer-node, node.buffer-concat

```js
const pezzi = [new Uint8Array([1, 2]), new Uint8Array([3]), new Uint8Array([4, 5])]
const totale = new Uint8Array(pezzi.reduce((somma, pezzo) => somma + pezzo.length, 0))
let posizione = 0
for (const pezzo of pezzi) {
  totale.set(pezzo, posizione)
  posizione += pezzo.length
}
console.log(totale)
```

```uscita
Uint8Array(5) [ 1, 2, 3, 4, 5 ]
```

## Memorizzare interi a 64 bit con BigInt64Array {#bin-bigint64}
sintassi: new BigInt64Array(n) · new BigUint64Array(n)
cosa: Per interi a 64 bit esatti ci sono `BigInt64Array` (con segno) e `BigUint64Array`. Accettano solo `BigInt` e fanno il giro come gli altri tipi.
cerca: BigInt64Array BigUint64Array interi 64 bit array tipizzato BigInt overflow
livello: medio
vedi: js.bigint-grandi, js.bin-overflow

```js
const interi = new BigInt64Array(2)
interi[0] = 2n ** 63n - 1n
interi[1] = 2n ** 63n
console.log(interi)
console.log(new BigUint64Array([2n ** 64n - 1n]))
```

```uscita
BigInt64Array(2) [ 9223372036854775807n, -9223372036854775808n ]
BigUint64Array(1) [ 18446744073709551615n ]
```

## Vedere i byte di un numero decimale {#bin-float-byte}
sintassi: vista.setFloat64(0, numero)
cosa: Un numero JavaScript è un `double` IEEE 754 a 8 byte. Guardando i byte di `0.1` si vede che l’ultimo è arrotondato (`9a` invece di `99`): per questo `0.1` non è esatto.
cerca: float64 IEEE 754 byte numero decimale rappresentazione 0.1 precisione DataView esadecimale
livello: avanzato
vedi: js.precisione-decimali, js.bin-dataview

```js
const vista = new DataView(new ArrayBuffer(8))
vista.setFloat64(0, 0.1)
const byte = Array.from(new Uint8Array(vista.buffer), (n) => n.toString(16).padStart(2, '0'))
console.log(byte.join(' '))
```

```uscita
3f b9 99 99 99 99 99 9a
```

## Attivare e togliere flag in un numero {#bin-flag}
sintassi: valore |= FLAG · valore &= ~FLAG · valore & FLAG
cosa: Ogni bit di un intero può essere un permesso. `|=` attiva, `&= ~` toglie, `^=` inverte, `&` verifica.
cerca: flag bit permessi maschera bitmask OR AND XOR attivare disattivare toggle stato
concetto: numero.bit-flag
livello: base
vedi: js.operatori-bit

```js
const LEGGI = 1
const SCRIVI = 2
const ESEGUI = 4
let permessi = LEGGI | SCRIVI
console.log(permessi, (permessi & ESEGUI) !== 0)
permessi |= ESEGUI
console.log(permessi.toString(2))
permessi &= ~SCRIVI
console.log(permessi.toString(2))
permessi ^= LEGGI
console.log(permessi.toString(2))
```

```uscita
3 false
111
101
100
```

## Ottenere un intero senza segno con >>> 0 {#bin-unsigned}
sintassi: valore >>> 0
cosa: Gli operatori sui bit lavorano a 32 bit con segno. `>>> 0` riporta il risultato a un intero senza segno (0 – 4294967295); `| 0` lo porta in 32 bit con segno.
cerca: shift >>> unsigned senza segno 32 bit intero aritmetico logico overflow
livello: medio
vedi: js.operatori-bit

```js
console.log(-1 >>> 0, -1 >> 1, -1 >>> 1)
console.log(2 ** 32 >>> 0, (2 ** 32 + 5) >>> 0)
console.log(0xffffffff | 0)
```

```uscita
4294967295 -1 2147483647
0 5
-1
```

## Comprimere un colore RGB in un intero {#bin-rgb}
sintassi: (r << 16) | (g << 8) | b
cosa: Tre canali da 8 bit stanno in un intero con gli spostamenti. Per estrarli, sposta a destra e maschera con `& 255`.
cerca: colore RGB intero bit shift canali rosso verde blu esadecimale pacchettizzare estrarre
livello: base
vedi: js.operatori-bit, js.bin-flag

```js
const colore = (255 << 16) | (165 << 8) | 0
console.log(colore, colore.toString(16).padStart(6, '0'))
const rosso = (colore >> 16) & 255
const verde = (colore >> 8) & 255
const blu = colore & 255
console.log(rosso, verde, blu)
```

```uscita
16753920 ffa500
255 165 0
```

## Eseguire operazioni atomiche con Atomics {#bin-atomics}
sintassi: Atomics.add(array, indice, valore) · Atomics.load · Atomics.compareExchange
cosa: `Atomics` esegue letture e scritture indivisibili su un array tipizzato di un `SharedArrayBuffer`. Servono quando più worker toccano la stessa memoria.
cerca: Atomics add load store compareExchange SharedArrayBuffer atomico contatore thread memoria condivisa
livello: avanzato
vedi: js.bin-worker-condiviso, js.worker-thread

```js
const celle = new Int32Array(new SharedArrayBuffer(8))
console.log(Atomics.add(celle, 0, 5))
console.log(Atomics.load(celle, 0))
console.log(Atomics.compareExchange(celle, 0, 5, 9), celle[0])
console.log(Atomics.store(celle, 1, 7), Atomics.exchange(celle, 1, 8))
```

```uscita
0
5
5 9
7 7
```

## Condividere un contatore tra worker {#bin-worker-condiviso}
sintassi: new Worker(file, { workerData: array }) · Atomics.add(array, 0, 1)
cosa: Un `SharedArrayBuffer` passato a più worker è la stessa memoria. Con `Atomics.add` nessun incremento va perso, a differenza di `contatore[0]++`.
cerca: worker_threads SharedArrayBuffer Atomics contatore condiviso race condition thread workerData
concetto: asincrono.atomico
livello: avanzato
vedi: js.bin-atomics, js.worker-thread, node.worker-shared

```js
import { Worker, isMainThread, workerData } from 'node:worker_threads'
if (isMainThread) {
  const contatore = new Int32Array(new SharedArrayBuffer(4))
  const lavoratori = Array.from({ length: 4 }, () => new Worker(import.meta.filename, { workerData: contatore }))
  await Promise.all(lavoratori.map((w) => new Promise((fine) => w.on('exit', fine))))
  console.log(Atomics.load(contatore, 0))
} else {
  for (let i = 0; i < 1000; i++) Atomics.add(workerData, 0, 1)
}
```

```uscita
4000
```

## Ridimensionare e trasferire un ArrayBuffer {#bin-resizable}
sintassi: new ArrayBuffer(n, { maxByteLength }) · buffer.resize(n) · buffer.transfer()
cosa: Con `maxByteLength` il buffer può crescere fino a un massimo. `transfer()` sposta i dati in un nuovo buffer senza copiarli e rende inutilizzabile il vecchio.
cerca: ArrayBuffer resize resizable transfer detached maxByteLength ridimensionare buffer trasferire
livello: avanzato
da: ES2024
vedi: js.bin-arraybuffer

```js
const buffer = new ArrayBuffer(4, { maxByteLength: 8 })
console.log(buffer.resizable, buffer.byteLength, buffer.maxByteLength)
buffer.resize(8)
const nuovo = buffer.transfer()
console.log(nuovo.byteLength, buffer.detached)
```

```uscita
true 4 8
8 true
```

## Calcolare l’hash SHA-256 di un testo {#bin-sha256}
sintassi: await crypto.subtle.digest('SHA-256', byte)
cosa: Web Crypto, disponibile nei browser e in Node, restituisce l’hash come `ArrayBuffer`. Convertilo in esadecimale per mostrarlo o confrontarlo.
cerca: SHA-256 hash crypto.subtle digest checksum impronta testo esadecimale sha256 Web Crypto
concetto: sicurezza.hash
livello: medio
vedi: js.bin-esadecimale, node.subtle-digest, node.hash-sha256

```js
const dati = new TextEncoder().encode('ciao')
const hash = await crypto.subtle.digest('SHA-256', dati)
const esadecimale = Array.from(new Uint8Array(hash), (n) => n.toString(16).padStart(2, '0')).join('')
console.log(esadecimale)
```

```uscita
b133a0c0e9bee3be20163d2ad31d6248db292aa6dcb1ee087a2aa50e0fc75ae2
```

## Generare byte casuali sicuri per un token {#bin-random-bytes}
sintassi: crypto.getRandomValues(new Uint8Array(n))
cosa: `Math.random` non è adatto a segreti. `crypto.getRandomValues` riempie un array tipizzato con byte da un generatore sicuro, nel browser e in Node.
cerca: crypto getRandomValues token casuale sicuro byte random segreto sessione Math.random
concetto: sicurezza.token-casuale
livello: medio
vedi: js.id-unico, js.bin-esadecimale, node.random-bytes

```js
const byte = crypto.getRandomValues(new Uint8Array(16))
const token = Array.from(byte, (n) => n.toString(16).padStart(2, '0')).join('')
console.log(token.length)
```

```uscita
32
```

## Ordinare un array tipizzato {#bin-sort-tipizzato}
sintassi: arrayTipizzato.sort() · Array.from(arrayTipizzato)
cosa: A differenza degli array normali, `sort` degli array tipizzati ordina per valore numerico senza funzione. Per riavere un array normale usa `Array.from` o lo spread.
cerca: sort Uint8Array ordinamento numerico typed array Array.from converti array normale differenza
livello: medio
vedi: js.ordina-copia, js.array-from

```js
console.log([10, 9, 1].sort())
console.log(new Uint8Array([10, 9, 1]).sort())
console.log(Array.from(new Uint8Array([1, 2])), [...new Uint8Array([1, 2])])
```

```uscita
[ 1, 10, 9 ]
Uint8Array(3) [ 1, 9, 10 ]
[ 1, 2 ] [ 1, 2 ]
```
