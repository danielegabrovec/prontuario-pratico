---
argomento: prestazioni
titolo: Prestazioni, memoria e processi multipli
intro: Misurare il ritardo del ciclo degli eventi, non bloccarlo, controllare la memoria, usare più processori con cluster e profilare il programma.
---

## Misurare quanto il ciclo degli eventi è occupato {#perf-event-loop-delay}
sintassi: monitorEventLoopDelay({ resolution }) · istogramma.enable() · istogramma.max
cosa: Se il codice sincrono tiene occupato Node, ogni altra cosa aspetta. L’istogramma misura il ritardo dei timer: un massimo alto vuol dire ciclo bloccato.
cerca: monitorEventLoopDelay event loop lag ritardo blocco perf_hooks istogramma latenza cpu sincrono
livello: avanzato
vedi: node.perf-non-bloccare

Il valore è in nanosecondi: dividi per 1e6 per ottenere i millisecondi.

```js
import { monitorEventLoopDelay } from 'node:perf_hooks'

const istogramma = monitorEventLoopDelay({ resolution: 10 })
istogramma.enable()

await new Promise((ok) => setTimeout(ok, 30))
for (const fine = Date.now() + 100; Date.now() < fine;); // lavoro sincrono lungo
await new Promise((ok) => setTimeout(ok, 30))

istogramma.disable()
console.log(istogramma.max / 1e6 > 50 ? 'ciclo bloccato' : 'ciclo libero')
```

```uscita
ciclo bloccato
```

## Dividere un lavoro lungo per non bloccare Node {#perf-non-bloccare}
sintassi: await setImmediate() tra un blocco di lavoro e l’altro
cosa: Un ciclo lungo sincrono ferma timer, richieste e risposte. Dividilo in blocchi e cedi il passo con `setImmediate` di `timers/promises` tra un blocco e l’altro.
cerca: non bloccare event loop setImmediate yield cpu intensivo blocchi chunk responsività
livello: medio
vedi: node.perf-event-loop-delay, node.worker-promessa

Per calcoli davvero pesanti è meglio un worker thread.

```js
import { setImmediate as respira } from 'node:timers/promises'

setTimeout(() => console.log('timer servito'), 0)
let somma = 0

for (let blocco = 0; blocco < 3; blocco++) {
  for (let i = 0; i < 5e6; i++) somma += i
  console.log('blocco', blocco)
  await respira()
}
```

```uscita
blocco 0
timer servito
blocco 1
blocco 2
```

## Controllare la memoria usata {#perf-memoria}
sintassi: process.memoryUsage() · process.memoryUsage.rss()
cosa: `memoryUsage` restituisce in byte la memoria del processo: `rss` è quella totale, `heapUsed` quella degli oggetti JavaScript, `external` e `arrayBuffers` i buffer.
cerca: memoryUsage rss heapUsed heapTotal memoria ram perdita memory leak monitoraggio byte
concetto: debug.misura-memoria
livello: base
vedi: node.perf-heap-limite

Se `heapUsed` cresce sempre, anche dopo il lavoro, c’è probabilmente una perdita di memoria.

```js
const uso = process.memoryUsage()
console.log(Object.keys(uso))

const megabyte = Math.round(uso.heapUsed / 1024 / 1024)
console.log(megabyte > 0, process.memoryUsage.rss() > uso.heapUsed)
```

```uscita
[ 'rss', 'heapTotal', 'heapUsed', 'external', 'arrayBuffers' ]
true true
```

## Conoscere e cambiare il limite di memoria {#perf-heap-limite}
sintassi: v8.getHeapStatistics().heap_size_limit · node --max-old-space-size=MB
cosa: V8 limita la memoria per gli oggetti JavaScript (alcuni gigabyte, in base alla macchina): se serve di più, alza il limite con `--max-old-space-size`.
cerca: heap_size_limit max-old-space-size out of memory heap limit v8 getHeapStatistics
livello: medio
vedi: node.perf-memoria

L’errore tipico è «JavaScript heap out of memory»: prima di alzare il limite cerca la perdita di memoria.

```js
import { getHeapStatistics } from 'node:v8'

const { heap_size_limit, total_heap_size } = getHeapStatistics()

console.log(heap_size_limit > 100 * 1024 * 1024)
console.log(total_heap_size < heap_size_limit)
// per alzarlo: node --max-old-space-size=4096 app.mjs
```

```uscita
true
true
```

## Salvare un’istantanea della memoria {#perf-heap-snapshot}
sintassi: v8.writeHeapSnapshot() · node --heapsnapshot-signal=SIGUSR2
cosa: Lo snapshot è un file `.heapsnapshot` con tutti gli oggetti in memoria: lo apri negli strumenti di Chrome (scheda Memory) per vedere chi trattiene la memoria.
cerca: heap snapshot writeHeapSnapshot memory leak perdita memoria chrome devtools heapsnapshot analisi memoria
livello: medio

Scrivere lo snapshot blocca il programma per un momento e il file può pesare molto: non farlo a ogni richiesta.

```js
import { existsSync } from 'node:fs'
import { writeHeapSnapshot } from 'node:v8'

const file = writeHeapSnapshot()

console.log(file.endsWith('.heapsnapshot'), existsSync(file))
```

```uscita
true true
```

## Misurare con precisione con hrtime {#perf-hrtime}
sintassi: process.hrtime.bigint() · performance.now()
cosa: `process.hrtime.bigint()` restituisce nanosecondi come `BigInt` e non risente dei cambi d’ora del sistema: è adatto per misurare piccole durate.
cerca: hrtime bigint nanosecondi benchmark misurare tempo preciso performance.now monotonic cronometro
concetto: debug.misura-pezzo
livello: base
vedi: node.performance-now

```js
const inizio = process.hrtime.bigint()
for (let i = 0; i < 1e6; i++) Math.sqrt(i)
const nanosecondi = process.hrtime.bigint() - inizio

console.log(typeof nanosecondi, nanosecondi > 0n)
console.log(`${Number(nanosecondi) / 1e6 > 0} millisecondi`)
```

```uscita
bigint true
true millisecondi
```

## Contare i processori disponibili {#perf-cpus}
sintassi: os.availableParallelism() · os.cpus()
cosa: `availableParallelism` dà il numero di thread che conviene usare (tiene conto dei limiti di un container); `cpus()` elenca i processori fisici con il loro modello.
cerca: cpu core processori availableParallelism os.cpus thread numero worker parallelismo pool dimensione
livello: base
vedi: node.worker-pool, node.perf-cluster

Usalo per decidere quanti worker o processi avviare.

```js
import { availableParallelism, cpus } from 'node:os'

const quanti = availableParallelism()
console.log(quanti >= 1, Number.isInteger(quanti))
console.log(typeof cpus()[0].model)
```

```uscita
true true
string
```

## Usare tutti i processori con cluster {#perf-cluster}
sintassi: if (cluster.isPrimary) { cluster.fork() } else { … }
cosa: `cluster` avvia più copie dello stesso programma: il processo primario le crea con `fork`, i worker condividono la stessa porta di rete e si dividono le richieste.
cerca: cluster fork isPrimary worker processi multipli multicore scalare pm2 load balancing
livello: avanzato
vedi: node.perf-cpus

Ogni worker è un processo separato con la sua memoria: non condividono variabili.

```js
import cluster from 'node:cluster'

if (cluster.isPrimary) {
  let finiti = 0
  for (let i = 0; i < 2; i++) cluster.fork()
  cluster.on('exit', () => {
    if (++finiti === 2) console.log('i due worker hanno finito')
  })
} else {
  process.exit(0) // qui un worker vero avvierebbe il server
}
```

```uscita
i due worker hanno finito
```

## Tenere in cache un risultato per un tempo {#perf-cache-ttl}
sintassi: Map con { valore, scade: Date.now() + durata }
cosa: Una cache con scadenza evita di ripetere un calcolo o una richiesta costosa: ogni voce vale per un tempo, poi viene ricalcolata.
cerca: cache ttl scadenza memoizzare map time to live risultato costoso invalidare
livello: medio
vedi: node.fetch-etag

```js
const cache = new Map()
let calcoli = 0

function cerca(id) {
  const voce = cache.get(id)
  if (voce?.scade > Date.now()) return voce.valore
  const valore = `contatto ${id} (calcolo ${++calcoli})`
  cache.set(id, { valore, scade: Date.now() + 50 })
  return valore
}

cerca(1)
cerca(1)
await new Promise((ok) => setTimeout(ok, 80))
console.log(cerca(1), calcoli)
```

```uscita
contatto 1 (calcolo 2) 2
```

## Registrare il profilo della CPU {#perf-cpu-prof}
sintassi: node --cpu-prof app.mjs
cosa: `--cpu-prof` salva un file `.cpuprofile` con il tempo speso in ogni funzione: aprilo nel pannello Performance di Chrome DevTools per trovare i colli di bottiglia.
cerca: cpu-prof cpuprofile profilo cpu profilare lento flame graph devtools prestazioni --prof --inspect
concetto: debug.profila
livello: avanzato
prova: fermo
vedi: node.inspect

Con `--cpu-prof-dir=profili` scegli la cartella dei file; `--prof` produce invece un formato testuale di V8.

```bash
node --cpu-prof --cpu-prof-dir=profili app.mjs
```

## Velocizzare l’avvio con la cache di compilazione {#perf-compile-cache}
sintassi: module.enableCompileCache(cartella)
cosa: Node salva su disco il codice già compilato dei moduli: dall’avvio successivo i programmi grandi (strumenti da riga di comando) partono più in fretta.
cerca: enableCompileCache NODE_COMPILE_CACHE avvio startup veloce cache compilazione cli moduli v8 code cache
livello: avanzato
prova: fermo

Si può attivare anche da fuori, con la variabile d’ambiente `NODE_COMPILE_CACHE=./cache`.

```js
import { constants, enableCompileCache } from 'node:module'

const { status, directory } = enableCompileCache('./cache-compilazione')
console.log(status === constants.compileCacheStatus.ENABLED, directory)
```
