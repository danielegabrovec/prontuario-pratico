---
argomento: asincronia-avanzata
titolo: Contesto, eventi e cicli asincroni
intro: Dati legati a una richiesta con AsyncLocalStorage, EventTarget, canali di messaggi, attese su condizioni e cicli senza sovrapposizioni.
---

## Legare dati a una richiesta: AsyncLocalStorage {#async-als}
sintassi: const archivio = new AsyncLocalStorage() · archivio.run(dati, funzione) · archivio.getStore()
cosa: `AsyncLocalStorage` conserva un valore per tutta la catena di chiamate asincrone partita da `run`: puoi leggere l’id della richiesta in qualsiasi funzione, senza passarlo come parametro.
cerca: AsyncLocalStorage contesto request id correlazione log asincrono async_hooks run getStore tracciamento
concetto: asincrono.contesto-richiesta
livello: avanzato
vedi: node.err-log-json

È la base dei log con l’identificatore della richiesta: un middleware chiama `run` e il logger legge `getStore()`.

```js
import { AsyncLocalStorage } from 'node:async_hooks'

const richiesta = new AsyncLocalStorage()

async function registra(messaggio) {
  await new Promise((ok) => setTimeout(ok, 5))
  console.log(`[${richiesta.getStore().id}] ${messaggio}`)
}

await Promise.all([
  richiesta.run({ id: 'r1' }, () => registra('cerco Anna')),
  richiesta.run({ id: 'r2' }, () => registra('cerco Marco')),
])
```

```uscita
[r1] cerco Anna
[r2] cerco Marco
```

## Usare eventi nativi con EventTarget {#async-eventtarget}
sintassi: new EventTarget() · addEventListener · dispatchEvent(new CustomEvent(nome, { detail }))
cosa: `EventTarget` e `CustomEvent` sono gli stessi del browser e sono globali in Node: un’alternativa a `EventEmitter` quando il codice deve girare anche nelle pagine web.
cerca: EventTarget CustomEvent dispatchEvent addEventListener detail evento nativo web standard emitter browser
livello: medio
vedi: node.emitter-on

La differenza principale con `EventEmitter`: i dati stanno in `evento.detail`, e un errore in un ascoltatore non interrompe gli altri.

```js
const bus = new EventTarget()

bus.addEventListener('contatto', (evento) => console.log('nuovo:', evento.detail), { once: true })

bus.dispatchEvent(new CustomEvent('contatto', { detail: 'Anna Bianchi' }))
bus.dispatchEvent(new CustomEvent('contatto', { detail: 'ignorato: era once' }))
```

```uscita
nuovo: Anna Bianchi
```

## Scambiare messaggi con MessageChannel {#async-messagechannel}
sintassi: const { port1, port2 } = new MessageChannel() · port.postMessage(dati)
cosa: Un canale ha due porte collegate: quello che spedisci su una arriva all’altra, copiato con l’algoritmo di clonazione strutturata (anche `Date`, `Map`, buffer).
cerca: MessageChannel port postMessage structured clone messaggi canale comunicazione worker thread porta
livello: medio
vedi: node.worker-messaggi, node.structured-clone

Le porte si possono passare a un worker thread, che le usa per parlare con altri worker.

```js
const { port1, port2 } = new MessageChannel()

port1.on('message', (messaggio) => {
  console.log('ricevuto', messaggio)
  port1.close()
})

port2.postMessage({ nome: 'Anna', nata: new Date(0), tag: new Set(['a', 'b']) })
```

```uscita
ricevuto {
  nome: 'Anna',
  nata: 1970-01-01T00:00:00.000Z,
  tag: Set(2) { 'a', 'b' }
}
```

## Aspettare che una condizione diventi vera {#async-attendi-condizione}
sintassi: ripetere il controllo con una pausa, fino a un numero massimo di tentativi
cosa: Quando non c’è un evento da ascoltare (un file che deve comparire, un servizio che si avvia), una funzione che controlla a intervalli è il modo più semplice di aspettare.
cerca: aspettare condizione polling waitFor attendere finché ready file compare servizio avviato tentativi
concetto: asincrono.attendi-condizione
livello: base
vedi: node.promessa-timeout

```js
async function attendi(condizione, { tentativi = 20, pausa = 10 } = {}) {
  for (let i = 0; i < tentativi; i++) {
    if (await condizione()) return true
    await new Promise((ok) => setTimeout(ok, pausa))
  }
  return false
}

let pronto = false
setTimeout(() => (pronto = true), 50)

console.log(await attendi(() => pronto))
console.log(await attendi(() => false, { tentativi: 3 }))
```

```uscita
true
false
```

## Ripetere un lavoro senza sovrapporlo a sé stesso {#async-ciclo-senza-sovrapposizioni}
sintassi: await lavoro() poi setTimeout(ripeti, pausa)
cosa: Con `setInterval` un lavoro lento può partire mentre il precedente non è finito. Programmando il giro successivo alla fine del precedente, i giri non si sovrappongono mai.
cerca: setInterval sovrapposizione setTimeout ricorsivo polling ciclo lavoro lento job periodico overlap
livello: medio
vedi: node.intervallo-classico, js.event-loop-timeout-ricorsivo

```js
let giri = 0

async function ciclo() {
  giri++
  await new Promise((ok) => setTimeout(ok, 30)) // lavoro più lungo della pausa
  console.log('giro', giri, 'finito')
  if (giri < 3) setTimeout(ciclo, 10)
}

ciclo()
```

```uscita
giro 1 finito
giro 2 finito
giro 3 finito
```
