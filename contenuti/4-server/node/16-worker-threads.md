---
argomento: worker-threads
titolo: Worker threads
intro: Eseguire calcoli pesanti in thread separati: creare un worker, scambiare messaggi, gestire errori, memoria condivisa e un pool.
---

## Eseguire codice in un altro thread {#worker-base}
sintassi: new Worker(file) · parentPort.postMessage(dati)
cosa: Un `Worker` esegue un file JavaScript in un thread separato; i due lati comunicano con messaggi, ricevuti dall’evento `message`.
cerca: worker threads thread parallelo cpu isMainThread parentPort postMessage node:worker_threads
concetto: asincrono.thread
livello: medio
vedi: node.worker-data, node.worker-messaggi

Per tenere tutto in un solo file, il programma rilancia se stesso come worker: `isMainThread` è `true` nel programma principale e `false` nel worker.

```js
import { Worker, isMainThread, parentPort } from 'node:worker_threads'

if (isMainThread) {
  const worker = new Worker(import.meta.filename)
  worker.on('message', (testo) => console.log('dal worker:', testo))
  worker.on('exit', (codice) => console.log('worker terminato', codice))
} else {
  parentPort.postMessage('ciao')
}
```

```uscita
dal worker: ciao
worker terminato 0
```

## Passare dati iniziali al worker {#worker-data}
sintassi: new Worker(file, { workerData: dati })
cosa: `workerData` è una copia dei dati che il worker legge subito all’avvio, importandola da `node:worker_threads`.
cerca: workerData dati iniziali parametri worker avvio copia structured clone argomenti
livello: medio
vedi: node.worker-base, node.worker-messaggi

I dati vengono copiati come con `structuredClone`: niente funzioni né classi, solo valori semplici, array, oggetti, `Map`, `Date`.

```js
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'

if (isMainThread) {
  const worker = new Worker(import.meta.filename, { workerData: { nome: 'Anna', anni: 35 } })
  worker.on('message', (testo) => console.log(testo))
} else {
  const { nome, anni } = workerData
  parentPort.postMessage(`${nome} ha ${anni} anni`)
}
```

```uscita
Anna ha 35 anni
```

## Scambiarsi messaggi nei due versi {#worker-messaggi}
sintassi: worker.postMessage(dati) · parentPort.on('message', funzione)
cosa: Il programma principale scrive con `worker.postMessage` e il worker ascolta con `parentPort.on('message')`; la risposta fa il percorso inverso.
cerca: postMessage message parentPort comunicazione bidirezionale richiesta risposta worker terminate
livello: medio
vedi: node.worker-base, node.worker-termina

```js
import { Worker, isMainThread, parentPort } from 'node:worker_threads'

if (isMainThread) {
  const worker = new Worker(import.meta.filename)
  worker.on('message', (risposta) => {
    console.log(risposta)
    worker.terminate()
  })
  worker.postMessage({ testo: 'ciao' })
} else {
  parentPort.on('message', (m) => parentPort.postMessage({ maiuscolo: m.testo.toUpperCase() }))
}
```

```uscita
{ maiuscolo: 'CIAO' }
```

## Fare un calcolo pesante senza bloccare Node {#worker-promessa}
sintassi: new Promise((risolvi, rifiuta) => { worker.once('message', risolvi) … })
cosa: Avvolgi il worker in una promessa: il ciclo degli eventi resta libero mentre il calcolo gira, e più calcoli vanno in parallelo.
cerca: cpu intensivo calcolo pesante fibonacci promessa bloccare event loop parallelo promise worker
livello: avanzato
vedi: node.worker-data, node.worker-pool

Per operazioni di I/O (file, rete) i worker non servono: sono già asincrone.

```js
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'

const fibonacci = (n) => (n < 2 ? n : fibonacci(n - 1) + fibonacci(n - 2))

if (isMainThread) {
  const calcola = (n) => new Promise((risolvi, rifiuta) => {
    const worker = new Worker(import.meta.filename, { workerData: n })
    worker.once('message', risolvi)
    worker.once('error', rifiuta)
  })
  console.log(await Promise.all([calcola(25), calcola(30)]))
} else {
  parentPort.postMessage(fibonacci(workerData))
}
```

```uscita
[ 75025, 832040 ]
```

## Intercettare un errore nel worker {#worker-errore}
sintassi: worker.on('error', funzione) · worker.on('exit', funzione)
cosa: Un errore non gestito dentro il worker non ferma il programma principale: arriva all’evento `error`, poi `exit` con codice 1.
cerca: worker error evento eccezione exit codice errore thread crash throw gestire
livello: medio
vedi: node.worker-base

Senza un ascoltatore per `error`, l’errore del worker diventa un’eccezione del programma principale.

```js
import { Worker, isMainThread } from 'node:worker_threads'

if (isMainThread) {
  const worker = new Worker(import.meta.filename)
  worker.on('error', (errore) => console.log('errore nel worker:', errore.message))
  worker.on('exit', (codice) => console.log('exit', codice))
} else {
  throw new Error('qualcosa è andato storto')
}
```

```uscita
errore nel worker: qualcosa è andato storto
exit 1
```

## Fermare un worker {#worker-termina}
sintassi: await worker.terminate()
cosa: `terminate` interrompe il worker subito, anche nel mezzo di un ciclo, e restituisce una promessa con il codice di uscita.
cerca: terminate fermare worker uccidere thread exit codice unref chiudere interrompere
livello: medio
vedi: node.worker-messaggi

Un worker vivo tiene acceso il programma: o lo termini, o chiami `worker.unref()`.

```js
import { once } from 'node:events'
import { Worker, isMainThread } from 'node:worker_threads'

if (isMainThread) {
  const worker = new Worker(import.meta.filename)
  await once(worker, 'online')
  const codice = await worker.terminate()
  console.log('terminato con codice', codice)
} else {
  setInterval(() => {}, 1000)
}
```

```uscita
terminato con codice 1
```

## Condividere memoria tra thread {#worker-shared}
sintassi: new SharedArrayBuffer(byte) · Atomics.add(array, indice, valore)
cosa: Un `SharedArrayBuffer` non viene copiato ma condiviso: tutti i thread vedono gli stessi byte, e `Atomics` li modifica senza interferenze.
cerca: SharedArrayBuffer Atomics memoria condivisa contatore Int32Array race condition lock thread
livello: avanzato
vedi: node.worker-data

Senza `Atomics`, due thread che scrivono insieme perdono aggiornamenti: `contatore[0]++` non è sicuro.

```js
import { once } from 'node:events'
import { Worker, isMainThread, workerData } from 'node:worker_threads'

if (isMainThread) {
  const contatore = new Int32Array(new SharedArrayBuffer(4))
  const lavoratori = [1, 2].map(() => new Worker(import.meta.filename, { workerData: contatore }))
  await Promise.all(lavoratori.map((w) => once(w, 'exit')))
  console.log(Atomics.load(contatore, 0))
} else {
  for (let i = 0; i < 1000; i++) Atomics.add(workerData, 0, 1)
}
```

```uscita
2000
```

## Riusare pochi worker per molti compiti {#worker-pool}
sintassi: un worker per volta prende il compito successivo dalla coda
cosa: Un pool avvia pochi worker e li fa lavorare finché la coda dei compiti è vuota: costa meno che crearne uno per compito.
cerca: pool worker coda compiti riuso thread piscina task queue parallelismo limitato
livello: avanzato
vedi: node.worker-promessa

Il numero di worker di solito è quello dei core: `os.availableParallelism()`.

```js
import { Worker } from 'node:worker_threads'

const codice = `const { parentPort: p } = require('node:worker_threads')\np.on('message', (n) => p.postMessage(n * n))`
const compiti = [1, 2, 3, 4, 5, 6]
const lavoratori = 2
let somma = 0
let attivi = lavoratori

for (let i = 0; i < lavoratori; i++) {
  const worker = new Worker(codice, { eval: true })
  const avanti = () => (compiti.length ? worker.postMessage(compiti.shift()) : worker.terminate())
  worker.on('message', (quadrato) => { somma += quadrato; avanti() })
  worker.on('exit', () => { if (--attivi === 0) console.log(somma) })
  avanti()
}
```

```uscita
91
```
