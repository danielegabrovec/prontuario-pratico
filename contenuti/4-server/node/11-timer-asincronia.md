---
argomento: timer-asincronia
titolo: Timer e asincronia
intro: Attese con le promesse, timer classici, ordine di esecuzione, annullamento con AbortController e conversione di callback.
---

## Aspettare un po’ con await {#attesa-promessa}
sintassi: await setTimeout(millisecondi, valore)
cosa: `setTimeout` di `node:timers/promises` restituisce una promessa che si risolve dopo il ritardo, con il valore dato.
cerca: sleep attesa pausa delay ritardo timers promises await wait millisecondi
concetto: asincrono.ritardo
livello: base
vedi: node.annulla-abort, node.timeout-annulla

Importala con un altro nome per non coprire il `setTimeout` globale, che usa callback.

```js
import { setTimeout as attendi } from 'node:timers/promises'

console.log('inizio')
const valore = await attendi(100, 'passato')
console.log(valore)
```

```uscita
inizio
passato
```

## Ripetere un’azione con for await {#intervallo-iteratore}
sintassi: for await (const _ of setInterval(millisecondi)) { … }
cosa: `setInterval` di `node:timers/promises` è un iteratore asincrono: a ogni ciclo del `for await` è passato un intervallo.
cerca: setInterval iteratore asincrono for await ripetere periodico timers promises ciclo
concetto: asincrono.ripeti
livello: medio
vedi: node.intervallo-classico

Il ciclo non finisce da solo: esci con `break`, che ferma anche il timer.

```js
import { setInterval as ogni } from 'node:timers/promises'

let giro = 0
for await (const _ of ogni(50)) {
  giro++
  console.log('giro', giro)
  if (giro === 3) break
}
```

```uscita
giro 1
giro 2
giro 3
```

## Annullare un timer {#timeout-annulla}
sintassi: const timer = setTimeout(funzione, ms) · clearTimeout(timer)
cosa: `setTimeout` restituisce un oggetto timer: passandolo a `clearTimeout` la funzione non parte più.
cerca: clearTimeout annullare timer cancellare callback setTimeout Timeout oggetto debounce
livello: base
vedi: node.attesa-promessa

Utile per il debounce: a ogni nuovo evento annulli il timer precedente e ne avvii uno nuovo.

```js
const timer = setTimeout(() => console.log('questo non parte'), 1000)
clearTimeout(timer)

console.log('annullato')
```

```uscita
annullato
```

## Ripetere con setInterval e fermarsi {#intervallo-classico}
sintassi: const timer = setInterval(funzione, ms) · clearInterval(timer)
cosa: `setInterval` richiama la funzione a ogni intervallo finché non chiami `clearInterval`.
cerca: setInterval clearInterval ripetere periodico timer polling contatore ogni secondo
concetto: asincrono.ripeti
livello: base
vedi: node.intervallo-iteratore

Se dimentichi `clearInterval`, il programma non termina mai.

```js
let conteggio = 0

const timer = setInterval(() => {
  conteggio++
  console.log('tic', conteggio)
  if (conteggio === 3) clearInterval(timer)
}, 50)
```

```uscita
tic 1
tic 2
tic 3
```

## Non tenere vivo il programma con un timer {#timer-unref}
sintassi: timer.unref()
cosa: Un timer con `unref()` non impedisce a Node di uscire: se non c’è altro lavoro, il programma termina senza aspettarlo.
cerca: unref ref timer terminare processo keep alive cleanup eventi sospeso background
livello: avanzato

Va bene per attività di contorno (statistiche, pulizia); `ref()` annulla l’effetto.

```js
setTimeout(() => console.log('non arriva mai'), 60000).unref()

console.log('fine')
```

```uscita
fine
```

## Capire l’ordine tra sincrono, promesse e nextTick {#next-tick}
sintassi: process.nextTick(funzione) · Promise.resolve().then(funzione)
cosa: Prima gira il codice sincrono, poi le promesse e `nextTick`, infine timer e `setImmediate`.
cerca: nextTick microtask promise ordine esecuzione event loop queueMicrotask priorità
livello: avanzato
vedi: node.set-immediate, js.next-tick

In un modulo ES le promesse passano prima di `nextTick`; in CommonJS è il contrario. Non contare su questo ordine.

```js
setImmediate(() => console.log('setImmediate'))
Promise.resolve().then(() => console.log('promessa'))
process.nextTick(() => console.log('nextTick'))

console.log('sincrono')
```

```uscita
sincrono
promessa
nextTick
setImmediate
```

## Eseguire subito dopo l’I/O con setImmediate {#set-immediate}
sintassi: setImmediate(funzione)
cosa: `setImmediate` mette la funzione nella fase che segue l’I/O: dentro una callback di I/O parte sempre prima di un `setTimeout` a 0.
cerca: setImmediate setTimeout 0 differenza fase check event loop callback i/o
livello: avanzato
vedi: node.next-tick, js.event-loop-set-immediate

Fuori da una callback di I/O l’ordine tra `setTimeout(…, 0)` e `setImmediate` non è garantito.

```js
import { readFile } from 'node:fs'

readFile(import.meta.filename, () => {
  setTimeout(() => console.log('timeout'), 0)
  setImmediate(() => console.log('immediate'))
})
```

```uscita
immediate
timeout
```

## Annullare un’attesa con AbortController {#annulla-abort}
sintassi: const controller = new AbortController() · { signal: controller.signal } · controller.abort()
cosa: Passi `signal` alle API che lo accettano e chiami `abort()` per interromperle: la promessa viene rifiutata con `AbortError`.
cerca: AbortController abort signal annullare interrompere cancel AbortError ABORT_ERR operazione
concetto: asincrono.annulla
livello: medio
vedi: node.abort-timeout, node.fetch-annulla, js.abort-controller

Lo stesso `signal` funziona con `fetch`, `fs`, `child_process` e `events`.

```js
import { setTimeout as attendi } from 'node:timers/promises'

const controller = new AbortController()
setTimeout(() => controller.abort(), 50)

try {
  await attendi(5000, null, { signal: controller.signal })
} catch (errore) {
  console.log(errore.name, errore.code)
}
```

```uscita
AbortError ABORT_ERR
```

## Dare un limite di tempo con AbortSignal.timeout {#abort-timeout}
sintassi: AbortSignal.timeout(millisecondi)
cosa: Crea un segnale che scatta da solo dopo il tempo indicato: non serve un controller né un timer a mano.
cerca: AbortSignal timeout limite tempo scadenza TimeoutError segnale automatico cause
concetto: asincrono.annulla
livello: medio
vedi: node.annulla-abort, node.fetch-timeout, js.timeout-abort, js.abort-signal-any

L’operazione fallisce con `AbortError`, e il motivo (`TimeoutError`) è in `errore.cause`.

```js
import { setTimeout as attendi } from 'node:timers/promises'

try {
  await attendi(5000, null, { signal: AbortSignal.timeout(50) })
} catch (errore) {
  console.log(errore.name, errore.cause.name)
}
```

```uscita
AbortError TimeoutError
```

## Aspettare un evento per un tempo limitato {#evento-con-limite}
sintassi: await once(emettitore, 'nome', { signal })
cosa: `once` accetta un `signal`: se l’evento non arriva in tempo la promessa viene rifiutata invece di restare appesa.
cerca: events once timeout segnale evento mai arriva attesa limite emitter abort
livello: medio
vedi: node.events-once, node.abort-timeout

`AbortSignal.timeout` non tiene vivo il programma: in uno script senza altro lavoro, usa un controller con un `setTimeout`.

```js
import { EventEmitter, once } from 'node:events'

const porta = new EventEmitter()
const controller = new AbortController()
setTimeout(() => controller.abort(), 50)

try {
  await once(porta, 'aperta', { signal: controller.signal })
} catch (errore) {
  console.log('nessun evento:', errore.name)
}
```

```uscita
nessun evento: AbortError
```

## Dare un tempo massimo a una promessa {#promessa-timeout}
sintassi: await Promise.race([lavoro, scadenza])
cosa: `Promise.race` si risolve con la prima promessa che finisce: affianca al lavoro un’attesa che rifiuta e ottieni un timeout.
cerca: timeout promise race scadenza tempo massimo lento limite rifiuta
concetto: asincrono.timeout
livello: medio
vedi: node.abort-timeout, js.timeout-race

`race` non ferma il lavoro che perde: se puoi, passa un `signal` all’operazione.

```js
import { setTimeout as attendi } from 'node:timers/promises'

const lavoro = attendi(300, 'risultato')
const scadenza = attendi(100).then(() => {
  throw new Error('troppo lento')
})

try {
  console.log(await Promise.race([lavoro, scadenza]))
} catch (errore) {
  console.log(errore.message)
}
```

```uscita
troppo lento
```

## Trasformare una funzione con callback in promessa {#promisify}
sintassi: const nuova = promisify(funzioneConCallback)
cosa: `util.promisify` converte una funzione che chiama `callback(errore, risultato)` in una che restituisce una promessa.
cerca: promisify callback promessa convertire util errore primo argomento nodeback async
concetto: asincrono.callback-in-promessa
livello: medio
vedi: node.callbackify, js.promisify

Funziona solo se la callback è l’ultimo argomento e ha la forma `(errore, risultato)`.

```js
import { promisify } from 'node:util'

function dividiPiano(a, b, callback) {
  setTimeout(() => {
    if (b === 0) callback(new Error('divisione per zero'))
    else callback(null, a / b)
  }, 10)
}

const dividi = promisify(dividiPiano)
console.log(await dividi(10, 4))
await dividi(1, 0).catch((errore) => console.log(errore.message))
```

```uscita
2.5
divisione per zero
```

## Usare una funzione async dove serve una callback {#callbackify}
sintassi: const vecchia = callbackify(funzioneAsync)
cosa: `util.callbackify` fa il contrario di `promisify`: da una funzione async ottiene una funzione che chiama `callback(errore, risultato)`.
cerca: callbackify util callback promessa vecchio codice compatibilità async convertire
livello: avanzato
vedi: node.promisify

```js
import { callbackify } from 'node:util'

async function leggiNome(id) {
  return id === 1 ? 'Anna' : Promise.reject(new Error('contatto assente'))
}

const leggiNomeCb = callbackify(leggiNome)
leggiNomeCb(1, (errore, nome) => console.log(errore, nome))
leggiNomeCb(9, (errore) => console.log(errore.message))
```

```uscita
null Anna
contatto assente
```
