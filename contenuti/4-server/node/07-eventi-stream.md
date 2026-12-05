---
argomento: eventi-stream
titolo: Eventi e stream
intro: EventEmitter, stream di lettura e scrittura, pipeline, trasformazioni e lettura di file riga per riga.
---

## Creare e ascoltare un evento {#emitter-on}
sintassi: emettitore.on('nome', funzione) · emettitore.emit('nome', …dati)
cosa: `on` registra una funzione che parte ogni volta che `emit` lancia l’evento con quel nome; i dati extra arrivano come argomenti.
cerca: EventEmitter on emit evento listener ascoltatore observer publish subscribe
livello: base
vedi: node.emitter-once, node.emitter-classe, js.pattern-emitter-node

```js
import { EventEmitter } from 'node:events'

const radio = new EventEmitter()
radio.on('messaggio', (testo, mittente) => console.log(`${mittente}: ${testo}`))

radio.emit('messaggio', 'Ciao a tutti', 'Anna')
radio.emit('messaggio', 'Buongiorno', 'Marco')
```

```uscita
Anna: Ciao a tutti
Marco: Buongiorno
```

## Ascoltare un evento una volta sola {#emitter-once}
sintassi: emettitore.once('nome', funzione)
cosa: La funzione parte alla prima emissione e poi viene tolta da sola; `emit` restituisce `true` se c’era qualcuno in ascolto.
cerca: once una volta sola listener rimuove automaticamente emit boolean
livello: base
vedi: node.events-once

```js
import { EventEmitter } from 'node:events'

const porta = new EventEmitter()
porta.once('apri', () => console.log('aperta'))

console.log(porta.emit('apri'), porta.emit('apri'))
```

```uscita
aperta
true false
```

## Aspettare un evento con await {#events-once}
sintassi: const [dati] = await once(emettitore, 'nome')
cosa: La funzione `once` di `node:events` restituisce una promessa che si risolve con la lista dei dati dell’evento.
cerca: events once promessa await evento aspettare listening ready attendere
livello: medio
vedi: node.emitter-once

Se prima arriva l’evento `error`, la promessa viene rifiutata.

```js
import { EventEmitter, once } from 'node:events'

const lavoro = new EventEmitter()
setTimeout(() => lavoro.emit('finito', 'Anna', 3), 50)

const [chi, quanti] = await once(lavoro, 'finito')
console.log(chi, quanti)
```

```uscita
Anna 3
```

## Gestire l’evento error {#emitter-error}
sintassi: emettitore.on('error', funzione)
cosa: Un evento chiamato `error` è speciale: senza ascoltatore, `emit` lancia l’errore e può far terminare il programma.
cerca: error evento eccezione crash uncaught emit throw gestione errori ERR_UNHANDLED_ERROR
livello: medio

Stream, server e socket sono emettitori: ricordati sempre di ascoltare `error`.

```js
import { EventEmitter } from 'node:events'

const canale = new EventEmitter()
try {
  canale.emit('error', new Error('connessione persa'))
} catch (errore) {
  console.log('lanciato:', errore.message)
}

canale.on('error', (errore) => console.log('gestito:', errore.message))
canale.emit('error', new Error('connessione persa'))
```

```uscita
lanciato: connessione persa
gestito: connessione persa
```

## Smettere di ascoltare un evento {#emitter-off}
sintassi: emettitore.off('nome', funzione)
cosa: Toglie la funzione indicata dagli ascoltatori; serve passare la stessa funzione registrata, non una copia.
cerca: off removeListener rimuovere ascoltatore listenerCount removeAllListeners memory leak MaxListenersExceededWarning
livello: base

Dimenticare di togliere gli ascoltatori in un programma lungo è una causa tipica di perdite di memoria.

```js
import { EventEmitter } from 'node:events'

const campanello = new EventEmitter()
const saluta = () => console.log('ciao')

campanello.on('suona', saluta)
campanello.emit('suona')

campanello.off('suona', saluta)
console.log(campanello.emit('suona'), campanello.listenerCount('suona'))
```

```uscita
ciao
false 0
```

## Far emettere eventi a una classe {#emitter-classe}
sintassi: class Nome extends EventEmitter
cosa: Estendere `EventEmitter` permette a un oggetto di avvisare gli altri quando cambia qualcosa.
cerca: extends classe oggetto emitter eventi custom osservatore notifica ereditare
livello: medio
vedi: node.emitter-on

```js
import { EventEmitter } from 'node:events'

class Contatore extends EventEmitter {
  #valore = 0

  incrementa() {
    this.#valore++
    this.emit('cambiato', this.#valore)
  }
}

const contatore = new Contatore()
contatore.on('cambiato', (valore) => console.log('valore', valore))
contatore.incrementa()
contatore.incrementa()
```

```uscita
valore 1
valore 2
```

## Scorrere gli eventi con for await {#events-on}
sintassi: for await (const [dati] of on(emettitore, 'nome', { signal }))
cosa: `on` di `node:events` trasforma gli eventi in un flusso da leggere con `for await`; si ferma con un `AbortController`.
cerca: events on async iterator for await eventi flusso abort signal iteratore
livello: avanzato
vedi: node.events-once

Il ciclo non finisce da solo: serve il `signal`, che fa lanciare un `AbortError`.

```js
import { EventEmitter, on } from 'node:events'

const sensore = new EventEmitter()
const ac = new AbortController()
setTimeout(() => [1, 2, 3].forEach((n) => sensore.emit('misura', n)), 20)

try {
  for await (const [valore] of on(sensore, 'misura', { signal: ac.signal })) {
    console.log('misura', valore)
    if (valore === 3) ac.abort()
  }
} catch (errore) {
  if (errore.name !== 'AbortError') throw errore
}
```

```uscita
misura 1
misura 2
misura 3
```

## Creare uno stream leggibile da una lista {#stream-readable-from}
sintassi: Readable.from(iterabile)
cosa: Trasforma una lista, un generatore o un iteratore in uno stream da leggere con `for await` o collegare in una pipeline.
cerca: Readable from stream lista array iterabile generatore creare flusso object mode
livello: medio
vedi: node.stream-generatore, node.pipeline

```js
import { Readable } from 'node:stream'

const nomi = Readable.from(['Anna', 'Marco', 'Giulia'])
for await (const nome of nomi) console.log(nome)
```

```uscita
Anna
Marco
Giulia
```

## Scrivere un file con uno stream {#stream-scrivi-file}
sintassi: createWriteStream(percorso) · flusso.write(testo) · flusso.end()
cosa: Apre un file in scrittura; `write` accoda i dati, `end` chiude e l’evento `finish` dice che tutto è stato scritto.
cerca: createWriteStream write end finish scrivere file grande flusso stream scrittura
livello: medio
vedi: node.stream-drain

```js
import { createWriteStream } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { once } from 'node:events'

const uscita = createWriteStream('registro.txt')
uscita.write('riga 1\n')
uscita.write('riga 2\n')
uscita.end('fine\n')
await once(uscita, 'finish')

console.log((await readFile('registro.txt', 'utf8')).split('\n').length - 1, 'righe')
```

```uscita
3 righe
```

## Leggere un file a blocchi {#stream-file-lettura}
sintassi: createReadStream(percorso, { encoding, highWaterMark })
cosa: Legge il file un blocco alla volta senza caricarlo tutto in memoria; `highWaterMark` è la dimensione del blocco in byte.
cerca: createReadStream blocchi chunk highWaterMark leggere grande file stream encoding
concetto: file.leggi-blocchi
livello: medio
vedi: node.leggi-righe

I blocchi predefiniti sono di 64 KiB; qui sono di 4 byte per mostrare la divisione.

```js
import { createReadStream } from 'node:fs'
import { writeFile } from 'node:fs/promises'

await writeFile('testo.txt', 'ciao mondo')
const flusso = createReadStream('testo.txt', { highWaterMark: 4, encoding: 'utf8' })

for await (const blocco of flusso) console.log(blocco.length, JSON.stringify(blocco))
```

```uscita
4 "ciao"
4 " mon"
2 "do"
```

## Collegare gli stream con pipeline {#pipeline}
sintassi: await pipeline(origine, …trasformazioni, destinazione)
cosa: Collega gli stream in fila, gestisce la pressione dei dati e, se uno fallisce, chiude tutti gli altri.
cerca: pipeline stream/promises pipe copiare collegare flussi errori chiudere
livello: medio
vedi: node.stream-transform, node.gzip-file

Preferisci `pipeline` a `.pipe()`: quest’ultimo non chiude gli altri stream quando c’è un errore.

```js
import { createReadStream, createWriteStream } from 'node:fs'
import { readFile, writeFile } from 'node:fs/promises'
import { pipeline } from 'node:stream/promises'

await writeFile('origine.txt', 'dati da copiare')
await pipeline(createReadStream('origine.txt'), createWriteStream('copia.txt'))
console.log(await readFile('copia.txt', 'utf8'))
```

```uscita
dati da copiare
```

## Trasformare i dati in uno stream {#stream-transform}
sintassi: new Transform({ transform(blocco, codifica, avanti) {} })
cosa: Uno stream `Transform` riceve dei blocchi, li modifica e li passa avanti: sta in mezzo a una pipeline.
cerca: Transform stream trasformare modificare blocchi maiuscolo filtro elaborazione flusso
livello: avanzato
vedi: node.pipeline

```js
import { Readable, Transform } from 'node:stream'
import { pipeline } from 'node:stream/promises'

const maiuscolo = new Transform({
  transform(blocco, codifica, avanti) {
    avanti(null, blocco.toString().toUpperCase())
  },
})

await pipeline(Readable.from(['anna ', 'marco\n']), maiuscolo, process.stdout)
```

```uscita
ANNA MARCO
```

## Leggere un file riga per riga con readline {#readline-righe}
sintassi: createInterface({ input }).on('line', funzione)
cosa: `readline` spezza uno stream in righe e lancia l’evento `line` per ognuna; alla fine arriva `close`.
cerca: readline createInterface line close righe linee evento file testo
concetto: file.leggi-righe
livello: base
vedi: node.leggi-righe, node.file-leggi-righe

```js
import { createReadStream } from 'node:fs'
import { writeFile } from 'node:fs/promises'
import { once } from 'node:events'
import { createInterface } from 'node:readline'

await writeFile('nomi.txt', 'Anna\nMarco\nGiulia\n')

const righe = createInterface({ input: createReadStream('nomi.txt') })
righe.on('line', (riga) => console.log('riga:', riga))
await once(righe, 'close')
```

```uscita
riga: Anna
riga: Marco
riga: Giulia
```

## Leggere uno stream come testo o JSON {#stream-consumers}
sintassi: await text(stream) · await json(stream) · await buffer(stream)
cosa: Le funzioni di `node:stream/consumers` raccolgono tutto uno stream e lo restituiscono in un colpo solo.
cerca: consumers text json buffer raccogliere stream intero stdin risposta leggere tutto
livello: medio
vedi: node.stdin-testo

Vanno bene per dati piccoli: caricano tutto in memoria.

```js
import { Readable } from 'node:stream'
import { json, text } from 'node:stream/consumers'

const contatto = await json(Readable.from(['{"nome":', '"Anna"}']))
console.log(contatto.nome)
console.log(await text(Readable.from(['a', 'b', 'c'])))
```

```uscita
Anna
abc
```

## Rispettare la pressione dei dati {#stream-drain}
sintassi: if (!flusso.write(dati)) await once(flusso, 'drain')
cosa: `write` restituisce `false` quando il buffer è pieno: aspetta l’evento `drain` prima di scrivere ancora, per non riempire la memoria.
cerca: backpressure drain write false buffer highWaterMark memoria stream scrittura
livello: avanzato
vedi: node.stream-scrivi-file

```js
import { createWriteStream } from 'node:fs'
import { once } from 'node:events'

const flusso = createWriteStream('grande.txt', { highWaterMark: 16 })
let attese = 0

for (let i = 0; i < 5; i++) {
  if (!flusso.write('x'.repeat(20))) {
    attese++
    await once(flusso, 'drain')
  }
}
flusso.end()
console.log(attese > 0)
```

```uscita
true
```

## Creare uno stream da un generatore {#stream-generatore}
sintassi: Readable.from(generatoreAsincrono())
cosa: Un generatore asincrono produce i dati un pezzo alla volta e `Readable.from` lo rende uno stream pronto per la pipeline.
cerca: generatore async function* yield stream readable produrre dati righe pigro
livello: avanzato
vedi: node.stream-readable-from

```js
import { createWriteStream } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'

async function* righe() {
  for (let i = 1; i <= 3; i++) yield `riga ${i}\n`
}

await pipeline(Readable.from(righe()), createWriteStream('righe.txt'))
console.log((await readFile('righe.txt', 'utf8')).trim().split('\n'))
```

```uscita
[ 'riga 1', 'riga 2', 'riga 3' ]
```
