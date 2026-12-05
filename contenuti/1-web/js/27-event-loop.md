---
argomento: event-loop
titolo: Event loop e ordine di esecuzione
intro: La pila, le code dei microtask e dei timer, l’ordine di esecuzione, come non bloccare il programma e come farlo terminare.
---

## Capire il limite della pila delle chiamate {#event-loop-pila}
sintassi: RangeError: Maximum call stack size exceeded
cosa: Ogni chiamata di funzione occupa un posto nella pila, che ha una dimensione massima. Una ricorsione troppo profonda o senza fine lancia `RangeError`.
cerca: call stack pila overflow ricorsione infinita RangeError Maximum call stack size
livello: base
vedi: js.ricorsione, js.event-loop-ricorsione-ciclo

```js
function somma(n) {
  return n === 0 ? 0 : n + somma(n - 1)
}
try {
  somma(1e6)
} catch (errore) {
  console.log(errore.name, errore.message)
}
```

```uscita
RangeError Maximum call stack size exceeded
```

## Sostituire una ricorsione profonda con un ciclo {#event-loop-ricorsione-ciclo}
sintassi: for (let i = 1; i <= n; i++) { … }
cosa: JavaScript non ottimizza la ricorsione di coda: se la profondità può arrivare a decine di migliaia di livelli usa un ciclo, che non consuma la pila.
cerca: ricorsione ciclo stack overflow iterativo tail call profondità trampolino
livello: medio
vedi: js.event-loop-pila, js.ricorsione

```js
function sommaCiclo(n) {
  let totale = 0
  for (let i = 1; i <= n; i++) totale += i
  return totale
}
console.log(sommaCiclo(1e6))
```

```uscita
500000500000
```

## Evitare che un ciclo lungo blocchi il programma {#event-loop-blocca}
sintassi: while (…) { } // occupa l’unico thread
cosa: JavaScript esegue il codice su un solo thread: finché un ciclo non finisce, nessun timer, evento o Promise può partire. Il timer arriva in ritardo.
cerca: blocco thread ciclo lungo timer in ritardo event loop bloccato interfaccia congelata
livello: medio
vedi: js.event-loop-spezza-lavoro, js.worker-thread

```js
const inizio = performance.now()
setTimeout(() => {
  const ritardo = performance.now() - inizio
  console.log('timer in ritardo:', ritardo >= 50)
}, 0)
const fine = performance.now() + 50
while (performance.now() < fine) {}
```

```uscita
timer in ritardo: true
```

## Prevedere quale timer parte per primo {#event-loop-timer-ordine}
sintassi: setTimeout(funzione, ritardo)
cosa: I timer partono in ordine di scadenza, non di scrittura. A parità di ritardo vale l’ordine in cui li hai creati.
cerca: setTimeout ordine ritardo scadenza timer più corto prima ordine di esecuzione
livello: base
vedi: js.set-timeout, js.event-loop-ordine

```js
setTimeout(() => console.log('50 ms'), 50)
setTimeout(() => console.log('10 ms'), 10)
setTimeout(() => console.log('0 ms'), 0)
setTimeout(() => console.log('altro 0 ms'), 0)
```

```uscita
0 ms
altro 0 ms
10 ms
50 ms
```

## Prevedere cosa accade dopo un await {#event-loop-async-ordine}
sintassi: await valore
cosa: Una funzione `async` gira in modo normale fino al primo `await`. Poi cede il controllo al chiamante e il resto del corpo riparte più tardi come microtask.
cerca: async await ordine esecuzione sincrono fino al primo await cede controllo microtask
livello: base
vedi: js.event-loop-ordine, js.async-await

```js
async function carica() {
  console.log('carica: inizio')
  await null
  console.log('carica: dopo await')
}
console.log('1')
carica()
console.log('2')
```

```uscita
1
carica: inizio
2
carica: dopo await
```

## Prevedere l’ordine tra then e await {#event-loop-then-await}
sintassi: promessa.then(…) · await
cosa: `then` e `await` mettono il seguito nella stessa coda dei microtask, in ordine di arrivo: i due flussi si alternano un passo alla volta.
cerca: then await ordine microtask alternanza catena promise interleaving sincrono
livello: medio
vedi: js.event-loop-async-ordine, js.queue-microtask

```js
Promise.resolve()
  .then(() => console.log('then 1'))
  .then(() => console.log('then 2'))
async function attendi() {
  await null
  console.log('await')
}
attendi()
console.log('sincrono')
```

```uscita
sincrono
then 1
await
then 2
```

## Capire che l’esecutore di una Promise è sincrono {#event-loop-executor-sync}
sintassi: new Promise((risolvi) => { … })
cosa: La funzione passata a `new Promise` gira subito, nello stesso istante. Solo i gestori `then`, `catch` e `finally` vengono rimandati.
cerca: Promise executor sincrono then asincrono ordine new Promise esegue subito
livello: base
vedi: js.promise-crea, js.event-loop-ordine

```js
console.log('prima')
const promessa = new Promise((risolvi) => {
  console.log('dentro')
  risolvi('ok')
})
promessa.then(console.log)
console.log('dopo')
```

```uscita
prima
dentro
dopo
ok
```

## Scegliere tra setImmediate e setTimeout 0 {#event-loop-set-immediate}
sintassi: setImmediate(funzione)
cosa: In Node `setImmediate` esegue la funzione subito dopo la fase di I/O. Dentro una callback di I/O arriva sempre prima di un `setTimeout(…, 0)`.
cerca: setImmediate setTimeout 0 differenza Node fasi event loop check immediate I/O
livello: avanzato
vedi: js.next-tick, js.set-timeout, node.set-immediate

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

## Spezzare un lavoro lungo in pezzi {#event-loop-spezza-lavoro}
sintassi: await new Promise((risolvi) => setTimeout(risolvi, 0))
cosa: Dopo ogni blocco di lavoro restituisci il controllo al loop con un timer a zero: gli altri compiti, come eventi e rendering, possono girare in mezzo.
cerca: spezzare lavoro lungo chunk yield event loop non bloccare setTimeout 0 batch
concetto: asincrono.cedi
livello: medio
vedi: js.event-loop-blocca, js.event-loop-yield

```js
const lavoro = Array.from({ length: 6 }, (_, i) => i + 1)
setTimeout(() => console.log('altro compito'), 0)
let totale = 0
for (let i = 0; i < lavoro.length; i += 2) {
  totale += lavoro[i] + lavoro[i + 1]
  console.log('pezzo', i / 2 + 1)
  await new Promise((risolvi) => setTimeout(risolvi, 0))
}
console.log('totale', totale)
```

```uscita
pezzo 1
altro compito
pezzo 2
pezzo 3
totale 21
```

## Cedere il controllo con scheduler.yield {#event-loop-yield}
sintassi: await scheduler.yield()
cosa: Dal modulo `node:timers/promises` (e nei browser recenti come `scheduler.yield()`) mette in pausa la funzione e lascia passare i compiti già in attesa.
cerca: scheduler.yield cedere controllo timers promises yield event loop pausa cooperativa
concetto: asincrono.cedi
livello: medio
da: Node 18
vedi: js.event-loop-spezza-lavoro

```js
import { scheduler } from 'node:timers/promises'
setImmediate(() => console.log('altro compito'))
console.log('prima')
await scheduler.yield()
console.log('dopo')
```

```uscita
prima
altro compito
dopo
```

## Rendere una callback sempre asincrona {#event-loop-callback-asincrone}
sintassi: queueMicrotask(() => callback(valore))
cosa: Una funzione che chiama la callback a volte subito e a volte più tardi rende il codice imprevedibile. Rimanda anche il caso veloce con `queueMicrotask`.
cerca: callback sincrona asincrona Zalgo cache queueMicrotask coerenza ordine imprevedibile
livello: medio
vedi: js.queue-microtask, js.callback-errore

```js
function leggi(inCache, callback) {
  if (inCache) return queueMicrotask(() => callback('dalla cache'))
  setTimeout(() => callback('dalla rete'), 0)
}
leggi(true, console.log)
console.log('dopo la chiamata')
```

```uscita
dopo la chiamata
dalla cache
```

## Ripetere dopo la fine del lavoro {#event-loop-timeout-ricorsivo}
sintassi: setTimeout(ripeti, ritardo) dentro la funzione
cosa: Con `setInterval` e un lavoro lento i giri si sovrappongono. Un `setTimeout` richiamato a fine lavoro garantisce una pausa fissa tra la fine di un giro e l’inizio del successivo.
cerca: setInterval sovrapposizione setTimeout ricorsivo polling attesa fra giri lavoro asincrono
livello: medio
vedi: js.set-interval, js.set-timeout

```js
let giri = 0
async function ciclo() {
  giri++
  console.log('giro', giri)
  await new Promise((risolvi) => setTimeout(risolvi, 5))
  if (giri < 3) setTimeout(ciclo, 5)
}
ciclo()
```

```uscita
giro 1
giro 2
giro 3
```

## Lasciar terminare Node con un timer attivo {#event-loop-unref}
sintassi: timer.unref()
cosa: Node resta in vita finché ha timer attivi. Con `unref()` il timer non impedisce più l’uscita: se non resta altro da fare il programma termina e il timer non scatta.
cerca: unref ref timer Node uscita processo non terminare timeout pendente tenere vivo
livello: avanzato
vedi: js.clear-timeout, js.event-loop-fine-programma, node.timer-unref

```js
const timer = setTimeout(() => console.log('mai'), 1000)
timer.unref()
console.log('fine')
```

```uscita
fine
```

## Capire quando termina un programma Node {#event-loop-fine-programma}
sintassi: process.on('beforeExit', …) · process.on('exit', …)
cosa: Node termina quando non ha più nulla in coda. Prima emette `beforeExit` (si può ancora aggiungere lavoro) e poi `exit`, dove restano solo operazioni sincrone.
cerca: beforeExit exit process on uscita programma terminare Node fine pulizia codice uscita
livello: avanzato
vedi: js.event-loop-unref, js.errori-non-gestiti

```js
process.on('beforeExit', () => console.log('beforeExit'))
process.on('exit', (codice) => console.log('exit', codice))
setTimeout(() => console.log('timer'), 5)
```

```uscita
timer
beforeExit
exit 0
```
