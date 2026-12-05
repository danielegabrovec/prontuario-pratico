---
argomento: testo-binari
titolo: Blob, buffer e fine riga
intro: Blob e file come oggetti web, atob e btoa, cercare dentro un Buffer, creare buffer di una data dimensione e convertire i fine riga.
---

## Creare un Blob e leggerlo {#blob-base}
sintassi: new Blob([parti], { type }) · await blob.text() · blob.slice(inizio, fine)
cosa: Un `Blob` è un blocco di dati con un tipo MIME: lo costruisci da testi e buffer, ne leggi la dimensione e il contenuto, e ne prendi una parte con `slice`. Funziona come nel browser.
cerca: Blob text arrayBuffer slice size type mime blob web file memoria dati
livello: medio
vedi: node.fetch-bytes, node.fetch-formdata-file

```js
const blob = new Blob(['Anna ', 'Bianchi, ', 'Roma'], { type: 'text/plain' })

console.log(blob.size, blob.type)
console.log(await blob.text())
console.log(await blob.slice(0, 4).text())
```

```uscita
18 text/plain
Anna Bianchi, Roma
Anna
```

## Aprire un file come Blob senza leggerlo {#blob-open-as-blob}
sintassi: await openAsBlob(percorso)
cosa: `fs.openAsBlob` restituisce un `Blob` che legge dal disco solo quando serve: puoi conoscerne la dimensione e passarlo a `fetch` o a `FormData` senza caricare il file in memoria.
cerca: openAsBlob fs blob file disco lazy upload formdata fetch senza caricare memoria
livello: avanzato
vedi: node.blob-base, node.fetch-formdata-file

```js
import { openAsBlob } from 'node:fs'
import { writeFile } from 'node:fs/promises'

await writeFile('nota.txt', 'Anna Bianchi, Roma')
const blob = await openAsBlob('nota.txt')

console.log(blob.size)
console.log(await blob.slice(0, 4).text())
```

```uscita
18
Anna
```

## Codificare e decodificare con btoa e atob {#testo-atob-btoa}
sintassi: btoa(testo) · atob(base64)
cosa: Le funzioni globali `btoa` e `atob` esistono come nel browser, ma accettano solo caratteri Latin-1: per i testi con accenti o emoji passa da `Buffer`.
cerca: atob btoa base64 browser globali codifica decodifica latin1 InvalidCharacterError buffer utf8
livello: base
vedi: node.buffer-base64

```js
console.log(btoa('Anna'), atob('QW5uYQ=='))

try {
  btoa('città €')
} catch (errore) {
  console.log(errore.name)
}
console.log(Buffer.from('città €').toString('base64'))
```

```uscita
QW5uYQ== Anna
InvalidCharacterError
Y2l0dMOgIOKCrA==
```

## Cercare dentro un Buffer {#buffer-cerca}
sintassi: buffer.includes(testo) · buffer.indexOf(testo) · buffer.lastIndexOf(testo)
cosa: Un `Buffer` si cerca come un testo: `includes`, `indexOf` e `lastIndexOf` accettano testi, numeri o altri buffer e lavorano sui byte.
cerca: buffer indexOf includes lastIndexOf cercare byte sequenza posizione subarray trovare dati binari
livello: base
vedi: node.buffer-subarray

Gli indici sono in byte, non in caratteri: con testi accentati le due misure non coincidono.

```js
const dati = Buffer.from('Anna Bianchi,Roma,34')

console.log(dati.includes('Roma'), dati.indexOf(','), dati.lastIndexOf(','))
console.log(dati.subarray(dati.indexOf('Roma'), dati.lastIndexOf(',')).toString())
```

```uscita
true 12 17
Roma
```

## Creare un Buffer di una dimensione data {#buffer-alloc}
sintassi: Buffer.alloc(dimensione, riempimento) · Buffer.allocUnsafe(dimensione)
cosa: `alloc` crea un buffer azzerato (o riempito con un valore); `allocUnsafe` è più veloce ma può contenere dati vecchi, quindi va riempito subito.
cerca: Buffer alloc allocUnsafe fill riempire azzerare creare buffer dimensione byte vuoto
livello: base
vedi: node.buffer-from

Se non servono prestazioni estreme usa sempre `alloc`: un buffer non inizializzato può rivelare dati di altre parti del programma.

```js
console.log(Buffer.alloc(4))
console.log(Buffer.alloc(4, 'ab'))

const intestazione = Buffer.alloc(8)
intestazione.writeUInt32BE(481, 0)
console.log(intestazione)
```

```uscita
<Buffer 00 00 00 00>
<Buffer 61 62 61 62>
<Buffer 00 00 01 e1 00 00 00 00>
```

## Convertire i fine riga di Windows e Mac {#testo-fine-riga}
sintassi: testo.replace(/\r\n?/g, '\n')
cosa: I file di Windows chiudono le righe con `\r\n` e quelli dei vecchi Mac con `\r`: sostituiscili con `\n` prima di dividere in righe, altrimenti restano caratteri invisibili in fondo.
cerca: fine riga crlf lf \r\n a capo windows unix normalizzare righe split
concetto: testo.fine-riga
livello: base
vedi: node.leggi-righe

```js
const testo = 'riga 1\r\nriga 2\rriga 3\n'

const righe = testo.replace(/\r\n?/g, '\n').split('\n').filter(Boolean)

console.log(righe)
console.log(testo.split('\n')[0].length, righe[0].length)
```

```uscita
[ 'riga 1', 'riga 2', 'riga 3' ]
7 6
```
