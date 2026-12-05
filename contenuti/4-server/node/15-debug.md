---
argomento: debug
titolo: Debug e diagnostica
intro: Debugger, ispezione degli oggetti, messaggi di debug interni, avvisi, report diagnostici e misura dei tempi.
---

## Collegare il debugger di Chrome {#inspect}
sintassi: node --inspect app.mjs
cosa: `--inspect` apre una porta di debug: da `chrome://inspect` (o da VS Code) metti punti di arresto e guardi le variabili.
cerca: inspect debugger chrome devtools breakpoint chrome://inspect 9229 debug vscode porta
concetto: debug.breakpoint
livello: medio
vedi: node.inspect-brk, node.debugger-istruzione
prova: fermo

Il programma parte subito e può finire prima che tu ti colleghi: per fermarlo all’inizio usa `--inspect-brk`.

```bash
node --inspect app.mjs
```

## Fermarsi alla prima riga con --inspect-brk {#inspect-brk}
sintassi: node --inspect-brk app.mjs
cosa: Come `--inspect`, ma il programma si ferma sulla prima riga e aspetta che il debugger si colleghi.
cerca: inspect-brk break prima riga attende debugger collegare fermare avvio devtools vscode
livello: medio
vedi: node.inspect
prova: fermo
ex: pl:javascript/js-test-debug#4

Per i test usa `node --inspect-brk --test`. L’indirizzo predefinito è `127.0.0.1:9229`, raggiungibile solo dal tuo computer.

```bash
node --inspect-brk app.mjs
```

## Mettere un punto di arresto nel codice {#debugger-istruzione}
sintassi: debugger
cosa: L’istruzione `debugger` ferma l’esecuzione quando un debugger è collegato; senza debugger non fa niente.
cerca: debugger istruzione breakpoint pausa codice inspect fermare esecuzione punto arresto
concetto: debug.breakpoint
livello: base
vedi: node.inspect, js.debugger-istruzione

Toglila prima di pubblicare il codice: resta nel file come qualunque altra riga.

```js
function somma(a, b) {
  debugger
  return a + b
}

console.log(somma(2, 3))
```

```uscita
5
```

## Stampare un oggetto annidato per intero {#console-dir}
sintassi: console.dir(oggetto, { depth: null })
cosa: `console.log` mostra solo due livelli e poi scrive `[Object]`; `console.dir` con `depth: null` stampa tutto.
cerca: console dir depth null oggetto annidato [Object] stampare profondità log nested
concetto: debug.stampa-valore
livello: base
vedi: node.inspect-testo, js.console-dir

Con `depth: Infinity` ottieni lo stesso risultato di `null`.

```js
const rubrica = { contatti: [{ nome: 'Anna', gruppo: { nome: 'Famiglia', tag: { colore: 'blu' } } }] }

console.log(rubrica)
console.dir(rubrica, { depth: null })
```

```uscita
{ contatti: [ { nome: 'Anna', gruppo: [Object] } ] }
{
  contatti: [
    {
      nome: 'Anna',
      gruppo: { nome: 'Famiglia', tag: { colore: 'blu' } }
    }
  ]
}
```

## Ottenere come testo la forma di un valore {#inspect-testo}
sintassi: util.inspect(valore, { depth, colors, compact })
cosa: `inspect` restituisce il testo che `console.log` stamperebbe: lo puoi mettere in un log, in un messaggio o in un file.
cerca: util inspect testo rappresentazione oggetto stringa log depth colors compact formattare
concetto: debug.ispeziona
livello: medio
vedi: node.console-dir

I testi escono tra apici, `null` come `null`: così si distingue `'5'` da `5`.

```js
import { inspect } from 'node:util'

const contatto = { nome: 'Anna', recapiti: { telefoni: { casa: '333 000 0101' } } }

console.log(inspect(contatto, { depth: 0 }))
console.log(inspect('ciao'), inspect(null), inspect([1, 'due']))
```

```uscita
{ nome: 'Anna', recapiti: [Object] }
'ciao' null [ 1, 'due' ]
```

## Vedere i messaggi interni di Node con NODE_DEBUG {#node-debug}
sintassi: NODE_DEBUG=modulo node app.mjs
cosa: La variabile `NODE_DEBUG` accende i messaggi diagnostici dei moduli interni (`http`, `net`, `fs`, `child_process`…) sullo standard error.
cerca: NODE_DEBUG http net fs log interni diagnostica variabile ambiente traccia moduli
livello: avanzato
vedi: node.debuglog
prova: fermo

Si possono elencare più moduli separati da virgola. In PowerShell: `$env:NODE_DEBUG = 'http'`.

```bash
NODE_DEBUG=http,net node app.mjs
```

## Scrivere messaggi di debug a richiesta {#debuglog}
sintassi: const log = util.debuglog('nome') · NODE_DEBUG=nome
cosa: `debuglog` restituisce una funzione che scrive su stderr solo se `NODE_DEBUG` contiene quel nome: nessun rumore in produzione.
cerca: debuglog util NODE_DEBUG log condizionale debug messaggi stderr sezione nome
livello: avanzato
vedi: node.node-debug

Con `NODE_DEBUG=rubrica node app.mjs` compare anche la riga di debug, con la sigla `RUBRICA` e il numero del processo.

```js
import { debuglog } from 'node:util'

const log = debuglog('rubrica')
log('cerco %s', 'Anna')

console.log('fine')
```

```uscita
fine
```

## Vedere dove nasce un avviso {#trace-warnings}
sintassi: node --trace-warnings app.mjs
cosa: Node stampa gli avvisi (deprecazioni, promesse non gestite…) in una riga; con `--trace-warnings` aggiunge lo stack che mostra quale codice li ha causati.
cerca: trace-warnings avviso warning stack deprecazione trace-deprecation no-warnings diagnostica
livello: medio
vedi: node.avvisi-processo
prova: fermo

Per le sole deprecazioni usa `--trace-deprecation`; `--no-warnings` li nasconde, ma non li risolve.

```bash
node --trace-warnings app.mjs
```

## Ascoltare gli avvisi del processo {#avvisi-processo}
sintassi: process.on('warning', funzione) · process.emitWarning(testo, tipo)
cosa: Ogni avviso passa dall’evento `warning`: puoi registrarlo, e con `emitWarning` ne emetti di tuoi, per esempio per funzioni da abbandonare.
cerca: warning emitWarning DeprecationWarning avviso evento process on deprecato funzione obsoleta
livello: medio
vedi: node.trace-warnings

Node stampa comunque l’avviso su stderr; l’ascoltatore si aggiunge a questo.

```js
process.on('warning', (avviso) => console.log(avviso.name, avviso.message))

process.emitWarning('configurazione obsoleta', 'DeprecationWarning')
```

```uscita
DeprecationWarning configurazione obsoleta
```

## Salvare un report diagnostico {#report-diagnostico}
sintassi: process.report.writeReport(file) · node --report-uncaught-exception
cosa: Il report è un file JSON con lo stato del processo (stack, memoria, librerie, variabili): utile per capire un crash o un blocco.
cerca: report diagnostico diagnostic report writeReport crash json memoria stack report-uncaught-exception
livello: avanzato
vedi: node.trace-warnings

Con `node --report-uncaught-exception app.mjs` Node scrive il report da solo quando il programma cade per un errore non gestito.

```js
import { readFileSync } from 'node:fs'

process.report.writeReport('rapporto.json')

const rapporto = JSON.parse(readFileSync('rapporto.json', 'utf8'))
console.log(Object.keys(rapporto).slice(0, 3), rapporto.header.event)
```

```uscita
[ 'header', 'javascriptStack', 'javascriptHeap' ] JavaScript API
```

## Misurare quanto dura un pezzo di codice {#performance-now}
sintassi: performance.now()
cosa: `performance.now()` dà i millisecondi, con decimali, da quando è partito il processo: la differenza tra due chiamate è la durata.
cerca: performance now misurare tempo durata cronometro benchmark millisecondi timer alta risoluzione
concetto: data.misura-tempo
livello: base
vedi: node.performance-observer, dom.performance-now, js.misura-tempo
uscita: varia

`performance` è globale. A differenza di `Date.now()` non salta se cambia l’orologio del sistema.

```js
const inizio = performance.now()

let somma = 0
for (let i = 0; i < 1_000_000; i++) somma += i

const durata = performance.now() - inizio
console.log(`${durata.toFixed(1)} ms`, somma)
```

## Raccogliere misure con PerformanceObserver {#performance-observer}
sintassi: performance.mark(nome) · performance.measure(nome, da, a) · new PerformanceObserver(funzione)
cosa: Con `mark` segni dei punti, con `measure` calcoli la durata tra due punti e l’osservatore riceve ogni misura appena nasce.
cerca: PerformanceObserver mark measure perf_hooks entryTypes misure durata profilo osservatore
concetto: debug.profila
livello: avanzato
vedi: node.performance-now

Ricorda `disconnect()`: l’osservatore resta attivo finché non lo fermi.

```js
import { PerformanceObserver, performance } from 'node:perf_hooks'

const osservatore = new PerformanceObserver((elenco) => {
  for (const voce of elenco.getEntries()) console.log(voce.name, voce.entryType)
  osservatore.disconnect()
})
osservatore.observe({ entryTypes: ['measure'] })

performance.mark('inizio')
for (let i = 0; i < 1_000_000; i++) {}
performance.mark('fine')
performance.measure('ciclo', 'inizio', 'fine')
```

```uscita
ciclo measure
```

## Capire perché il programma non termina {#risorse-attive}
sintassi: process.getActiveResourcesInfo()
cosa: Elenca i tipi di risorse ancora attive (timer, socket, server, file): finché la lista non è vuota il ciclo degli eventi ha lavoro e il programma non esce.
cerca: non termina non esce appeso hang timer handle getActiveResourcesInfo
livello: medio
vedi: node.timer-unref, node.timeout-annulla

I nomi sono quelli interni di Node (`Timeout`, `TCPServerWrap`, `FSReqCallback`…). Chiudi, annulla o fai `unref()` di ciò che compare.

```js
const timer = setInterval(() => {}, 1000)
const attivi = () => process.getActiveResourcesInfo().filter((nome) => nome === 'Timeout').length

console.log(attivi())
clearInterval(timer)
console.log(attivi())
```

```uscita
1
0
```
