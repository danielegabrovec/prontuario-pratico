---
argomento: util-buffer
titolo: Util, Buffer e codifiche
intro: Formattare testi con util, colorare il terminale, lavorare con i byte (Buffer, TextEncoder) e copiare valori con structuredClone.
---

## Formattare un testo con i segnaposto {#util-format}
sintassi: util.format(modello, …valori)
cosa: `format` riempie `%s` (testo), `%d` (numero), `%i` (intero), `%f` (decimale), `%j` (JSON) e `%%` (il simbolo percento) con i valori dati.
cerca: util format printf segnaposto %s %d %j sprintf formattare testo modello
livello: base
vedi: node.inspect-testo

`console.log` usa lo stesso meccanismo: `console.log('%s ha %d anni', 'Anna', 35)`.

```js
import { format } from 'node:util'

console.log(format('%s ha %d anni (%j)', 'Anna', 35, { citta: 'Roma' }))
console.log(format('%s%% completato', 80))
```

```uscita
Anna ha 35 anni ({"citta":"Roma"})
80% completato
```

## Riconoscere il tipo di un valore {#util-types}
sintassi: util.types.isPromise(valore) · isDate · isMap · isRegExp · isAsyncFunction
cosa: `util.types` ha una funzione per ogni tipo interno: più affidabile di `typeof` e `instanceof`, che non distinguono bene promesse, date o mappe.
cerca: util types isPromise isDate isMap isRegExp isAsyncFunction tipo riconoscere verificare
livello: medio

Funziona anche con oggetti arrivati da un altro contesto (un worker, un modulo `vm`), dove `instanceof` fallisce.

```js
import { types } from 'node:util'

console.log(types.isPromise(Promise.resolve()))
console.log(types.isDate(new Date()), types.isMap(new Map()))
console.log(types.isRegExp(/a+/), types.isAsyncFunction(async () => {}))
```

```uscita
true
true true
true true
```

## Colorare il testo del terminale {#style-text}
sintassi: util.styleText(stile, testo)
cosa: `styleText` avvolge il testo nei codici di colore ANSI: stili come `'red'`, `'green'`, `'bold'` o una lista di stili.
cerca: styleText colori terminale ansi rosso verde grassetto console stile testo chalk
livello: medio

Se l’output non va su un terminale (file, pipe) restituisce il testo senza colori; con `{ validateStream: false }` li mette sempre.

```js
import { styleText } from 'node:util'

console.log(styleText('red', 'errore'))
console.log(styleText(['bold', 'green'], 'tutto ok'))
```

```uscita
errore
tutto ok
```

## Confrontare due valori in profondità {#util-deep-equal}
sintassi: util.isDeepStrictEqual(a, b)
cosa: Restituisce `true` se oggetti e array hanno la stessa struttura e gli stessi valori, tipi compresi, anche annidati.
cerca: isDeepStrictEqual uguaglianza profonda confronto oggetti array deep equal util booleano
concetto: operatore.uguaglianza-profonda
livello: medio
vedi: node.assert-uguale

A differenza di `assert.deepStrictEqual` non lancia: restituisce un booleano, comodo in un `if`.

```js
import { isDeepStrictEqual } from 'node:util'

console.log(isDeepStrictEqual({ a: [1, 2] }, { a: [1, 2] }))
console.log(isDeepStrictEqual([1], ['1']))
```

```uscita
true
false
```

## Creare un Buffer da un testo {#buffer-from}
sintassi: Buffer.from(testo, codifica) · buffer.length
cosa: Un `Buffer` è una sequenza di byte: `Buffer.from` converte un testo in UTF-8 e `length` conta i byte, non i caratteri.
cerca: Buffer from byte utf8 testo lunghezza byteLength caratteri accentati binario dati
livello: base
vedi: node.text-encoder, node.buffer-subarray, js.bin-buffer-node

Una lettera accentata come `è` occupa 2 byte: per i byte di un testo senza creare il buffer c’è `Buffer.byteLength(testo)`.

```js
const byte = Buffer.from('ciao è')

console.log(byte)
console.log('ciao è'.length, byte.length)
```

```uscita
<Buffer 63 69 61 6f 20 c3 a8>
6 7
```

## Codificare e decodificare in base64 {#buffer-base64}
sintassi: buffer.toString('base64') · Buffer.from(testo, 'base64')
cosa: Passa da testo a base64 e ritorno: serve per portare dati binari in un testo, per esempio nel JSON o in un’intestazione HTTP.
cerca: base64 base64url codificare decodificare atob btoa Buffer toString encoding immagine
concetto: sicurezza.base64
livello: base
vedi: node.buffer-hex, js.bin-buffer-base64

Con `'base64url'` ottieni la variante sicura per gli indirizzi web. Non è cifratura: chiunque la decodifica.

```js
const codificato = Buffer.from('Ciao').toString('base64')
const originale = Buffer.from(codificato, 'base64').toString()

console.log(codificato, originale)
```

```uscita
Q2lhbw== Ciao
```

## Scrivere i byte in esadecimale {#buffer-hex}
sintassi: buffer.toString('hex') · Buffer.from(testo, 'hex')
cosa: Con `'hex'` ogni byte diventa due caratteri esadecimali: la forma comune per hash, chiavi e identificatori.
cerca: hex esadecimale byte codifica toString Buffer from hash chiave dump
livello: base
vedi: node.buffer-base64, js.bin-esadecimale

Un testo esadecimale ha sempre lunghezza pari: due cifre per byte.

```js
const esadecimale = Buffer.from('Ciao').toString('hex')
const testo = Buffer.from('4369616f', 'hex').toString()

console.log(esadecimale, testo)
```

```uscita
4369616f Ciao
```

## Leggere e scrivere numeri nei byte {#buffer-leggi-scrivi}
sintassi: buffer.writeUInt16BE(valore, posizione) · buffer.readInt32LE(posizione)
cosa: I metodi `write…` e `read…` mettono e leggono interi di 8, 16 o 32 bit; `BE` è big endian, `LE` little endian.
cerca: writeUInt16BE readInt32LE endian byte numeri protocollo binario intero buffer alloc
concetto: numero.byte
livello: avanzato
vedi: node.buffer-from

Serve per formati binari e protocolli: scrivere e leggere con lo stesso ordine dei byte (BE o LE).

```js
const pacchetto = Buffer.alloc(6)
pacchetto.writeUInt16BE(513, 0)
pacchetto.writeInt32LE(-2, 2)

console.log(pacchetto)
console.log(pacchetto.readUInt16BE(0), pacchetto.readInt32LE(2))
```

```uscita
<Buffer 02 01 fe ff ff ff>
513 -2
```

## Unire più Buffer {#buffer-concat}
sintassi: Buffer.concat([buffer1, buffer2, …])
cosa: Crea un nuovo `Buffer` con i byte di tutti quelli della lista, nell’ordine: tipico per ricomporre i pezzi di uno stream.
cerca: Buffer concat unire pezzi chunk stream accodare byte lista ricomporre
livello: medio
vedi: node.stream-consumers, js.bin-concatena

Per raccogliere un intero flusso in memoria, vedi anche `stream/consumers`.

```js
const pezzi = [Buffer.from('Ciao '), Buffer.from('Anna')]
const intero = Buffer.concat(pezzi)

console.log(intero.toString(), intero.length)
```

```uscita
Ciao Anna 9
```

## Confrontare due Buffer {#buffer-confronta}
sintassi: buffer.equals(altro) · Buffer.compare(a, b)
cosa: `===` confronta i riferimenti; `equals` confronta i byte, e `compare` dà -1, 0 o 1 per ordinare.
cerca: Buffer equals compare confrontare uguali byte ordinare sort buffer identici
livello: medio
vedi: node.timing-safe-equal, js.bin-confronta

Per confrontare segreti usa `crypto.timingSafeEqual`, che non rivela dove i byte differiscono.

```js
const a = Buffer.from('ciao')
const b = Buffer.from('ciao')

console.log(a === b, a.equals(b))
console.log(Buffer.compare(a, Buffer.from('dado')))
```

```uscita
false true
-1
```

## Tagliare un Buffer senza copiarlo {#buffer-subarray}
sintassi: buffer.subarray(inizio, fine)
cosa: `subarray` restituisce una vista sugli stessi byte: modificare la parte modifica anche l’originale.
cerca: subarray slice Buffer vista memoria condivisa copia tagliare porzione byte Buffer.from
livello: avanzato
vedi: node.buffer-from

Per una copia indipendente usa `Buffer.from(buffer)`.

```js
const originale = Buffer.from('abcdef')
const parte = originale.subarray(0, 3)
parte[0] = 90

console.log(originale.toString(), parte.toString())
```

```uscita
Zbcdef Zbc
```

## Convertire testo e byte con TextEncoder {#text-encoder}
sintassi: new TextEncoder().encode(testo) · new TextDecoder().decode(byte)
cosa: `TextEncoder` e `TextDecoder` sono le classi standard del web: trasformano un testo in `Uint8Array` UTF-8 e viceversa.
cerca: TextEncoder TextDecoder utf8 byte Uint8Array codifica decodifica web standard browser
concetto: testo.codifica
livello: medio
vedi: node.buffer-from, js.testo-in-byte

Funzionano uguali nel browser e in Node. `TextDecoder` accetta anche altre codifiche, come `'latin1'`.

```js
const byte = new TextEncoder().encode('è')
const testo = new TextDecoder().decode(new Uint8Array([195, 168]))

console.log(byte, testo)
```

```uscita
Uint8Array(2) [ 195, 168 ] è
```

## Copiare in profondità con structuredClone {#structured-clone}
sintassi: structuredClone(valore)
cosa: Crea una copia completamente indipendente, con oggetti annidati, `Date`, `Map`, `Set` e riferimenti circolari.
cerca: structuredClone copia profonda deep clone oggetto annidato Date Map Set JSON
concetto: oggetto.copia-profonda
livello: medio
vedi: js.copia-profonda

Le funzioni non si possono copiare: lanciano un `DataCloneError`. A differenza di `JSON.parse(JSON.stringify(…))` le date restano date.

```js
const originale = { creato: new Date(0), tag: new Set(['a']), annidato: { lista: [1, 2] } }
const copia = structuredClone(originale)
copia.annidato.lista.push(3)

console.log(originale.annidato.lista, copia.creato instanceof Date, copia.tag.has('a'))
```

```uscita
[ 1, 2 ] true true
```
