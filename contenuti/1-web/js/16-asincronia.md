---
argomento: asincronia
titolo: Asincronia
intro: Timer, callback, Promise, async/await, combinatori, timeout, annullamento ed event loop.
---

## Eseguire dopo un ritardo {#set-timeout}
sintassi: setTimeout(funzione, millisecondi, argomento, …)
cosa: Pianifica la funzione dopo almeno il ritardo indicato e restituisce subito un id. Il codice dopo `setTimeout` prosegue senza aspettare.
cerca: setTimeout ritardo timer attendere dopo millisecondi differire asincrono
concetto: asincrono.ritardo
livello: base
vedi: js.clear-timeout, js.event-loop-ordine, dom.timeout-imposta
ex: rp:js/12#6

```js
setTimeout((nome) => console.log('ciao', nome), 20, 'Anna')
console.log('subito')
```

```uscita
subito
ciao Anna
```

## Annullare un timer {#clear-timeout}
sintassi: clearTimeout(id) · clearInterval(id)
cosa: `setTimeout` e `setInterval` restituiscono un id. Passato a `clearTimeout` o `clearInterval` impedisce che la funzione venga eseguita.
cerca: clearTimeout clearInterval annullare fermare timer cancellare id
livello: base
vedi: js.set-timeout, js.set-interval, dom.timeout-cancella, node.timeout-annulla

```js
const timer = setTimeout(() => console.log('non succede'), 50)
clearTimeout(timer)
console.log('annullato')
```

```uscita
annullato
```

## Eseguire a intervalli regolari {#set-interval}
sintassi: setInterval(funzione, millisecondi)
cosa: Chiama la funzione ogni intervallo finché non lo fermi con `clearInterval`. Se non lo fermi, il programma Node non termina.
cerca: setInterval ripetere periodico intervallo polling clearInterval ogni secondo
concetto: asincrono.ripeti
livello: base
vedi: js.clear-timeout, dom.interval-imposta, node.intervallo-classico
ex: pl:javascript/js-cap13-14-async-canvas#1

```js
let giri = 0
const id = setInterval(() => {
  giri++
  console.log('giro', giri)
  if (giri === 3) clearInterval(id)
}, 10)
```

```uscita
giro 1
giro 2
giro 3
```

## Scrivere una callback con errore per primo {#callback-errore}
sintassi: funzione(argomenti, (errore, risultato) => { … })
cosa: Lo stile storico di Node: l’ultimo argomento è una callback il cui primo parametro è l’errore (o `null`) e il secondo il risultato. Controlla sempre l’errore per primo.
cerca: callback errore primo node style error-first asincrono vecchio stile
livello: medio
vedi: js.promisify, js.promise-crea

```js
function leggiContatto(id, callback) {
  setTimeout(() => {
    if (id !== 1) return callback(new Error('non trovato'))
    callback(null, { id, nome: 'Anna' })
  }, 10)
}
leggiContatto(1, (errore, contatto) => console.log(errore, contatto))
leggiContatto(2, (errore, contatto) => console.log(errore.message, contatto))
```

```uscita
null { id: 1, nome: 'Anna' }
non trovato undefined
```

## Trasformare una callback in Promise {#promisify}
sintassi: promisify(funzioneConCallback)
cosa: `util.promisify` converte una funzione in stile Node (errore per primo) in una che restituisce una Promise, così la usi con `await`.
cerca: promisify util callback promise convertire await vecchia funzione node
concetto: asincrono.callback-in-promessa
livello: medio
vedi: js.callback-errore, js.promise-crea

```js
import { promisify } from 'node:util'

function leggi(id, callback) {
  setTimeout(() => callback(null, `contatto ${id}`), 10)
}
const leggiAsync = promisify(leggi)
console.log(await leggiAsync(7))
```

```uscita
contatto 7
```

## Creare una Promise {#promise-crea}
sintassi: new Promise((risolvi, rifiuta) => { … })
cosa: Il costruttore riceve una funzione con due argomenti: `risolvi(valore)` per il successo, `rifiuta(errore)` per il fallimento. Si chiamano una sola volta.
cerca: new Promise resolve reject creare promessa avvolgere callback executor
concetto: asincrono.promessa
livello: base
vedi: js.promise-then, js.promise-with-resolvers
ex: pl:javascript/js-cap13-14-async-canvas#2

```js
const attendi = (ms) =>
  new Promise((risolvi, rifiuta) => {
    if (ms < 0) rifiuta(new RangeError('ms negativi'))
    setTimeout(() => risolvi(`atteso ${ms} ms`), ms)
  })
console.log(await attendi(10))
```

```uscita
atteso 10 ms
```

## Creare una Promise già risolta o rifiutata {#promise-resolve}
sintassi: Promise.resolve(valore) · Promise.reject(errore)
cosa: Creano al volo una Promise già conclusa. `Promise.resolve` serve anche per trattare allo stesso modo valori normali e promesse.
cerca: Promise.resolve Promise.reject valore pronto già risolta finta mock normalizzare
livello: medio
vedi: js.promise-crea, js.thenable

```js
const pronta = Promise.resolve(5)
const fallita = Promise.reject(new Error('no'))
console.log(await pronta)
console.log(await fallita.catch((errore) => errore.message))
```

```uscita
5
no
```

## Concatenare con then {#promise-then}
sintassi: promessa.then((valore) => nuovoValore)
cosa: `then` restituisce una nuova Promise con il valore che ritorna la funzione. Se ritorni una Promise, la catena la aspetta prima di andare avanti.
cerca: then catena chaining promise concatenare valore successivo risolvere
livello: base
vedi: js.promise-catch, js.async-await

```js
Promise.resolve(2)
  .then((n) => n * 10)
  .then((n) => n + 1)
  .then((n) => console.log(n))
```

```uscita
21
```

## Gestire un rifiuto con catch {#promise-catch}
sintassi: promessa.catch((errore) => …)
cosa: `catch` intercetta un rifiuto di qualsiasi passo precedente della catena. Dopo il `catch` la catena torna normale e continua con il valore che ritorna.
cerca: catch rifiuto errore promise reject gestire then fallimento catena
livello: base
vedi: js.promise-then, js.errore-async

```js
Promise.reject(new Error('rete assente'))
  .then(() => console.log('non arriva'))
  .catch((errore) => console.log('errore:', errore.message))
  .then(() => console.log('la catena continua'))
```

```uscita
errore: rete assente
la catena continua
```

## Eseguire sempre qualcosa con finally {#promise-finally}
sintassi: promessa.finally(() => …)
cosa: La funzione gira alla fine, sia in caso di successo sia di errore, e non riceve argomenti. Il valore o l’errore della catena passano oltre invariati.
cerca: finally promise sempre pulizia spinner caricamento fine successo errore
livello: medio
vedi: js.promise-catch, js.finally-pulizia

```js
Promise.resolve('dati')
  .then((valore) => console.log('ricevuto', valore))
  .finally(() => console.log('spinner nascosto'))
```

```uscita
ricevuto dati
spinner nascosto
```

## Scrivere una funzione asincrona {#async-await}
sintassi: async function nome() { const valore = await promessa }
cosa: Una funzione `async` restituisce sempre una Promise; `await` sospende la funzione finché la Promise si conclude e ne restituisce il valore. Il resto del programma non si ferma.
cerca: async await funzione asincrona attendere promise restituisce sospendere
concetto: asincrono.async-await
livello: base
vedi: js.promise-then, js.errore-async
ex: pl:javascript/js-cap13-14-async-canvas#3

```js
const attendi = (ms) => new Promise((ok) => setTimeout(ok, ms))
async function saluta(nome) {
  await attendi(10)
  return `Ciao ${nome}`
}
console.log(await saluta('Marco'))
```

```uscita
Ciao Marco
```

## Eseguire operazioni asincrone una dopo l’altra {#await-sequenza}
sintassi: await a(); await b()
cosa: Con più `await` di fila la seconda operazione parte quando finisce la prima. Corretto se la seconda dipende dalla prima; altrimenti spreca tempo.
cerca: sequenza seriale await uno dopo altro ordine sequenziale lento
livello: base
vedi: js.promise-all, js.await-ciclo

```js
const lavora = (nome, ms) =>
  new Promise((ok) => setTimeout(() => { console.log('finito', nome); ok(nome) }, ms))
await lavora('A', 40)
await lavora('B', 10)
console.log('fine')
```

```uscita
finito A
finito B
fine
```

## Ripetere operazioni asincrone in un ciclo {#await-ciclo}
sintassi: for (const x of elenco) { await azione(x) }
cosa: `await` dentro `for…of` esegue le operazioni una per volta, nell’ordine dell’elenco. Usalo quando l’ordine conta o per non sovraccaricare un servizio.
cerca: for of await ciclo sequenza ordine una alla volta asincrono elenco
livello: base
vedi: js.await-sequenza, js.foreach-async

```js
const salva = async (nome) => {
  await new Promise((ok) => setTimeout(ok, 5))
  console.log('salvato', nome)
}
for (const nome of ['Anna', 'Marco', 'Giulia']) {
  await salva(nome)
}
```

```uscita
salvato Anna
salvato Marco
salvato Giulia
```

## Evitare forEach con le funzioni async {#foreach-async}
sintassi: elenco.forEach(async (x) => …)  // da evitare
cosa: `forEach` ignora la Promise restituita dalla callback: il codice dopo prosegue senza aspettare. Per aspettare usa `for…of` con `await` oppure `Promise.all(elenco.map(…))`.
cerca: forEach async await non aspetta trappola gotcha map promise all ciclo
livello: medio
vedi: js.await-ciclo, js.promise-all

```js
const numeri = [1, 2]
numeri.forEach(async (n) => {
  await new Promise((ok) => setTimeout(ok, 10))
  console.log('dentro', n)
})
console.log('subito dopo')
```

```uscita
subito dopo
dentro 1
dentro 2
```

## Eseguire più operazioni in parallelo {#promise-all}
sintassi: await Promise.all([promessa1, promessa2, …])
cosa: Avvia tutto insieme e aspetta che tutte finiscano: restituisce i risultati nell’ordine dato. Se una sola fallisce, `Promise.all` si rifiuta subito.
cerca: Promise.all promise promesse parallelo insieme contemporanea aspettare tutte attendere risultati
concetto: asincrono.attendi-tutte
livello: base
vedi: js.promise-all-settled, js.await-sequenza
ex: rp:js/12#2

```js
const lavora = (nome, ms) =>
  new Promise((ok) => setTimeout(() => { console.log('finito', nome); ok(nome) }, ms))
const risultati = await Promise.all([lavora('A', 40), lavora('B', 10)])
console.log(risultati)
```

```uscita
finito B
finito A
[ 'A', 'B' ]
```

## Aspettare tutte senza fermarsi agli errori {#promise-all-settled}
sintassi: await Promise.allSettled([promessa1, promessa2])
cosa: Aspetta che tutte si concludano e restituisce per ciascuna `{ status, value }` oppure `{ status, reason }`. Non si rifiuta mai: serve quando vuoi sapere quali sono riuscite.
cerca: Promise.allSettled fulfilled rejected esiti tutte risultato parziale fallite riuscite
concetto: asincrono.attendi-esiti
livello: medio
vedi: js.promise-all
ex: rp:js/12#3

```js
const esiti = await Promise.allSettled([
  Promise.resolve(1),
  Promise.reject(new Error('no')),
])
console.log(esiti.map((esito) => esito.status))
console.log(esiti[1].reason.message)
```

```uscita
[ 'fulfilled', 'rejected' ]
no
```

## Prendere la prima che finisce {#promise-race}
sintassi: await Promise.race([promessa1, promessa2])
cosa: Si conclude, con successo o con errore, appena la prima Promise si conclude. Le altre continuano ma il loro risultato è ignorato.
cerca: Promise.race prima corsa più veloce vince timeout gara
concetto: asincrono.prima-che-finisce
livello: medio
vedi: js.promise-any, js.timeout-race

```js
const lenta = new Promise((ok) => setTimeout(() => ok('lenta'), 50))
const veloce = new Promise((ok) => setTimeout(() => ok('veloce'), 10))
console.log(await Promise.race([lenta, veloce]))
```

```uscita
veloce
```

## Prendere la prima che riesce {#promise-any}
sintassi: await Promise.any([promessa1, promessa2])
cosa: Restituisce il valore della prima Promise che riesce e ignora i rifiuti. Se falliscono tutte lancia un `AggregateError` con tutti gli errori.
cerca: Promise.any prima riuscita ignora errori fallback mirror AggregateError
livello: medio
da: ES2021
vedi: js.promise-race, js.aggregate-error

```js
console.log(await Promise.any([Promise.reject(new Error('a')), Promise.resolve('ok')]))
try {
  await Promise.any([Promise.reject(new Error('a'))])
} catch (errore) {
  console.log(errore.name, errore.errors.length)
}
```

```uscita
ok
AggregateError 1
```

## Risolvere una Promise da fuori {#promise-with-resolvers}
sintassi: const { promise, resolve, reject } = Promise.withResolvers()
cosa: Restituisce la Promise insieme alle sue funzioni `resolve` e `reject`, così le puoi chiamare più tardi da un altro punto del codice, senza il costruttore.
cerca: withResolvers deferred resolve reject esterno promise fuori executor evento
livello: medio
da: ES2024
vedi: js.promise-crea

```js
const { promise, resolve } = Promise.withResolvers()
setTimeout(() => resolve('arrivato'), 10)
console.log(await promise)
```

```uscita
arrivato
```

## Riprovare con attesa crescente {#retry-attesa}
sintassi: for (tentativo…) { try { return await azione() } catch { await attesa } }
cosa: Ripete un’operazione che può fallire, raddoppiando la pausa tra un tentativo e l’altro (backoff esponenziale). Dopo l’ultimo tentativo rilancia l’errore.
cerca: retry riprovare tentativi backoff esponenziale attesa fallimento rete ripetere
concetto: asincrono.riprova
livello: avanzato
vedi: js.timeout-abort, js.pausa-attesa

```js
async function riprova(azione, tentativi = 3, pausa = 10) {
  for (let i = 1; ; i++) {
    try { return await azione(i) } catch (errore) {
      if (i === tentativi) throw errore
      console.log(`tentativo ${i} fallito`)
      await new Promise((ok) => setTimeout(ok, pausa * 2 ** (i - 1)))
    }
  }
}
const esito = await riprova(async (i) => {
  if (i < 3) throw new Error('rete')
  return `ok al tentativo ${i}`
})
console.log(esito)
```

```uscita
tentativo 1 fallito
tentativo 2 fallito
ok al tentativo 3
```

## Interrompere dopo un tempo massimo {#timeout-abort}
sintassi: AbortSignal.timeout(millisecondi)
cosa: Crea un segnale che si attiva dopo il tempo indicato. Lo passi come `{ signal }` a `fetch` e alle API di Node che lo supportano: l’operazione fallisce con un errore.
cerca: AbortSignal.timeout timeout tempo massimo fetch signal interrompere scadenza
concetto: asincrono.timeout
livello: medio
da: Node 18
vedi: js.abort-controller, js.timeout-race, node.abort-timeout

```js
import { setTimeout as attendi } from 'node:timers/promises'

try {
  await attendi(1000, null, { signal: AbortSignal.timeout(20) })
} catch (errore) {
  console.log(errore.name, errore.cause.name)
}
```

```uscita
AbortError TimeoutError
```

## Annullare un’operazione con AbortController {#abort-controller}
sintassi: const controllo = new AbortController() · controllo.abort()
cosa: `abort()` attiva `controllo.signal`, da passare alle operazioni da poter annullare (`fetch`, timer, stream). Con `signal.aborted` e l’evento `abort` il tuo codice può reagire.
cerca: AbortController abort signal annullare cancellare richiesta fetch evento aborted
concetto: asincrono.annulla
livello: medio
vedi: js.timeout-abort, node.annulla-abort, dom.fetch-abort

```js
const controllo = new AbortController()
controllo.signal.addEventListener('abort', () => {
  console.log('annullato:', controllo.signal.reason.name)
})
console.log(controllo.signal.aborted)
controllo.abort()
console.log(controllo.signal.aborted)
```

```uscita
false
annullato: AbortError
true
```

## Fissare un timeout con Promise.race {#timeout-race}
sintassi: Promise.race([operazione, rifiutoDopo(ms)])
cosa: Mette in gara l’operazione contro una Promise che si rifiuta dopo un tempo. Funziona con qualunque Promise, ma l’operazione originale non viene fermata.
cerca: timeout race scadenza tempo massimo promessa limite rifiuto dopo
livello: medio
vedi: js.timeout-abort, js.promise-race

```js
const conTimeout = (promessa, ms) => Promise.race([
  promessa,
  new Promise((_, rifiuta) => setTimeout(() => rifiuta(new Error('timeout')), ms)),
])
const lenta = new Promise((ok) => setTimeout(ok, 100))
try {
  await conTimeout(lenta, 20)
} catch (errore) {
  console.log(errore.message)
}
```

```uscita
timeout
```

## Prevedere l’ordine tra microtask e macrotask {#event-loop-ordine}
sintassi: Promise.then / queueMicrotask → prima · setTimeout → dopo
cosa: Prima gira tutto il codice sincrono, poi i microtask (callback delle Promise), poi i macrotask (timer, I/O). Anche `setTimeout(…, 0)` arriva dopo una `then`.
cerca: event loop microtask macrotask ordine esecuzione coda setTimeout 0 promise then sincrono
livello: medio
vedi: js.queue-microtask, js.next-tick, dom.timeout-zero, js.event-loop-timer-ordine, js.event-loop-then-await

```js
console.log('1 sincrono')
setTimeout(() => console.log('4 macrotask'), 0)
Promise.resolve().then(() => console.log('3 microtask'))
console.log('2 sincrono')
```

```uscita
1 sincrono
2 sincrono
3 microtask
4 macrotask
```

## Mettere in coda un microtask {#queue-microtask}
sintassi: queueMicrotask(funzione)
cosa: Esegue la funzione subito dopo il codice corrente e prima di qualunque timer, nella stessa coda delle callback delle Promise (in ordine di arrivo).
cerca: queueMicrotask microtask coda dopo codice corrente promise ordine differire
livello: avanzato
vedi: js.event-loop-ordine
ex: pl:javascript/js-ref-segnali-testo#3

```js
Promise.resolve().then(() => console.log('promise'))
queueMicrotask(() => console.log('queueMicrotask'))
console.log('sincrono')
```

```uscita
sincrono
promise
queueMicrotask
```

## Confrontare process.nextTick e le Promise {#next-tick}
sintassi: process.nextTick(funzione)
cosa: In Node `nextTick` ha una coda propria, di solito prima delle Promise. In un modulo ES l’ordine si inverte: il modulo stesso gira dentro un microtask, quindi le Promise passano prima.
cerca: nextTick process node ordine promise microtask esm commonjs timer differenza
livello: avanzato
vedi: js.event-loop-ordine, node.next-tick

```js
setTimeout(() => console.log('timeout'), 0)
process.nextTick(() => console.log('nextTick'))
Promise.resolve().then(() => console.log('promise'))
console.log('sincrono')
```

```uscita
sincrono
promise
nextTick
timeout
```

## Limitare le operazioni in parallelo {#concorrenza-limitata}
sintassi: n lavoratori che prendono il compito successivo da un elenco
cosa: Con molti elementi `Promise.all` li avvia tutti insieme. Con un piccolo gruppo di «lavoratori» che pescano dal prossimo indice si tiene un massimo di operazioni attive.
cerca: concorrenza limite pool parallelo massimo throttle coda lavoratori rate limit
concetto: asincrono.semaforo
livello: avanzato
vedi: js.promise-all

```js
async function conLimite(elementi, limite, azione) {
  const risultati = []
  let prossimo = 0
  const lavoratore = async () => {
    while (prossimo < elementi.length) {
      const i = prossimo++
      risultati[i] = await azione(elementi[i])
    }
  }
  await Promise.all(Array.from({ length: limite }, lavoratore))
  return risultati
}
const quadrato = async (n) => { await new Promise((ok) => setTimeout(ok, 10)); return n * n }
console.log(await conLimite([1, 2, 3, 4, 5], 2, quadrato))
```

```uscita
[ 1, 4, 9, 16, 25 ]
```

## Eseguire codice in un worker thread {#worker-thread}
sintassi: new Worker(file o codice, { eval: true })
cosa: Un `Worker` esegue JavaScript in un altro thread, per lavori che bloccherebbero il programma. Comunica con messaggi: `postMessage` da una parte, evento `message` dall’altra.
cerca: Worker worker_threads thread parallelismo cpu postMessage messaggi blocco calcolo pesante
concetto: asincrono.thread
livello: avanzato
vedi: js.event-loop-ordine, node.worker-base, dom.worker-crea

```js
import { Worker } from 'node:worker_threads'

const codice = `
const { parentPort } = require('node:worker_threads')
parentPort.postMessage(6 * 7)
`
const worker = new Worker(codice, { eval: true })
worker.on('message', (risultato) => console.log('dal worker:', risultato))
```

```uscita
dal worker: 42
```

## Eseguire i compiti asincroni uno alla volta {#async-coda}
sintassi: coda = coda.then(compito)
cosa: Concatenando ogni compito alla Promise precedente, i compiti partono uno dopo l’altro nell’ordine di arrivo, anche se sono async e durano tempi diversi.
cerca: coda asincrona queue seriale uno alla volta sequenza promise then compiti mutex
concetto: asincrono.coda
livello: avanzato
vedi: js.concorrenza-limitata, js.await-sequenza

```js
let coda = Promise.resolve()
const accoda = (compito) => (coda = coda.then(compito))
const attendi = (ms) => new Promise((risolvi) => setTimeout(risolvi, ms))
accoda(async () => {
  await attendi(20)
  console.log('A')
})
accoda(async () => {
  await attendi(5)
  console.log('B')
})
await accoda(async () => console.log('C'))
```

```uscita
A
B
C
```

## Attendere una condizione con limite di tentativi {#async-attesa-condizione}
sintassi: await attendiFinche(() => condizione)
cosa: Un ciclo controlla la condizione a intervalli e si ferma dopo un numero di tentativi: è un polling con tempo massimo, senza bloccare il resto del programma.
cerca: polling attendere condizione waitFor tentativi timeout controllo periodico stato pronto asincrono
concetto: asincrono.attendi-condizione
livello: medio
vedi: js.timeout-race, js.set-interval

```js
async function attendiFinche(condizione, ritardo = 10, tentativi = 20) {
  for (let i = 0; i < tentativi; i++) {
    if (condizione()) return true
    await new Promise((risolvi) => setTimeout(risolvi, ritardo))
  }
  return false
}
let pronto = false
setTimeout(() => { pronto = true }, 30)
console.log(await attendiFinche(() => pronto))
console.log(await attendiFinche(() => false, 5, 3))
```

```uscita
true
false
```

## Usare Promise.all con un oggetto {#async-tutti-oggetto}
sintassi: await tutti({ nome: promessa, altro: promessa })
cosa: `Promise.all` restituisce i risultati per posizione. Una piccola funzione che accetta un oggetto li restituisce per nome, così non devi ricordare l’ordine.
cerca: Promise.all oggetto risultati per nome chiavi named parallelo fromEntries object promise all
livello: avanzato
vedi: js.promise-all, js.object-from-entries

```js
async function tutti(oggetto) {
  const chiavi = Object.keys(oggetto)
  const valori = await Promise.all(Object.values(oggetto))
  return Object.fromEntries(chiavi.map((chiave, i) => [chiave, valori[i]]))
}
const risultato = await tutti({
  utente: Promise.resolve('Anna'),
  ordini: Promise.resolve([1, 2]),
})
console.log(risultato)
```

```uscita
{ utente: 'Anna', ordini: [ 1, 2 ] }
```

## Capire cosa fa Promise.all dopo un errore {#async-all-continua}
sintassi: Promise.all([a, b]) // rifiuta al primo errore
cosa: `Promise.all` si rifiuta appena una promessa fallisce, ma le altre operazioni continuano a girare: non vengono annullate. Per annullarle serve un `AbortController`.
cerca: Promise.all primo errore le altre continuano non annulla rifiuto operazioni abort
livello: avanzato
vedi: js.promise-all, js.abort-controller

```js
const attendi = (ms) => new Promise((risolvi) => setTimeout(risolvi, ms))
const veloce = attendi(5).then(() => { throw new Error('fallita') })
const lenta = attendi(20).then(() => console.log('la lenta finisce comunque'))
try {
  await Promise.all([veloce, lenta])
} catch (errore) {
  console.log(errore.message)
}
await lenta
```

```uscita
fallita
la lenta finisce comunque
```

## Fare una pausa che si può annullare {#async-pausa-annullabile}
sintassi: await setTimeout(ms, valore, { signal })
cosa: `setTimeout` di `node:timers/promises` restituisce una Promise e accetta un `signal`: con `abort()` la pausa termina con `AbortError`.
cerca: timers promises setTimeout sleep signal AbortError pausa annullabile attesa interrompere ABORT_ERR
concetto: asincrono.pausa-annullabile
livello: medio
vedi: js.abort-controller, js.pausa-attesa

```js
import { setTimeout as pausa } from 'node:timers/promises'
const controllo = new AbortController()
setTimeout(() => controllo.abort(), 10)
try {
  await pausa(1000, 'fatto', { signal: controllo.signal })
} catch (errore) {
  console.log(errore.name, errore.code)
}
console.log(await pausa(5, 'fatto'))
```

```uscita
AbortError ABORT_ERR
fatto
```

## Elaborare i risultati man mano che arrivano {#async-ordine-arrivo}
sintassi: for await (const valore of inOrdineDiArrivo(promesse))
cosa: Un generatore asincrono con `Promise.race` restituisce ogni risultato appena è pronto, nell’ordine di arrivo e non in quello della lista.
cerca: ordine di arrivo Promise.race generatore asincrono for await risultati man mano
livello: avanzato
vedi: js.promise-race, js.generatore-async

```js
async function* inOrdineDiArrivo(promesse) {
  const attese = new Map(promesse.map((p, i) => [i, p.then((valore) => [i, valore])]))
  while (attese.size) {
    const [i, valore] = await Promise.race(attese.values())
    attese.delete(i)
    yield valore
  }
}
const dopo = (ms, valore) => new Promise((risolvi) => setTimeout(() => risolvi(valore), ms))
for await (const valore of inOrdineDiArrivo([dopo(30, 'C'), dopo(10, 'A'), dopo(20, 'B')])) {
  console.log(valore)
}
```

```uscita
A
B
C
```

## Applicare una funzione async a ogni elemento {#async-map-parallelo}
sintassi: await Promise.all(elenco.map(async (elemento) => …))
cosa: `map` con una funzione `async` restituisce un array di Promise; `Promise.all` le aspetta tutte insieme e restituisce i risultati nello stesso ordine dell’elenco, anche se finiscono in momenti diversi.
cerca: map async Promise.all array promesse parallelo per ogni elemento attendere ciclo asincrono
livello: medio
vedi: js.promise-all, js.foreach-async, js.await-ciclo, js.concorrenza-limitata

```js
const leggiContatto = async (id) => {
  await new Promise((ok) => setTimeout(ok, 10 * (4 - id)))
  return { id, nome: `contatto ${id}` }
}
const contatti = await Promise.all([1, 2, 3].map((id) => leggiContatto(id)))
console.log(contatti.map((contatto) => contatto.nome))
```

```uscita
[ 'contatto 1', 'contatto 2', 'contatto 3' ]
```
