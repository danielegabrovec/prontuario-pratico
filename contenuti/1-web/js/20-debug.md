---
argomento: debug
titolo: Debug e strumenti
intro: Console, stack, debugger, util.inspect e gli strumenti di Node per trovare errori e parti lente.
---

## Stampare dove si trova il codice con console.trace {#console-trace}
sintassi: console.trace(messaggio)
cosa: Stampa il messaggio seguito dallo stack delle chiamate che hanno portato fin lì. Utile per scoprire chi chiama una funzione. In Node scrive su `stderr`.
cerca: trace stack chiamate chi chiama traccia console percorso funzione
concetto: errore.traccia
livello: medio
vedi: js.error-stack

```js
function carica() { console.trace('dove sono?') }
function avvia() { carica() }
avvia()
console.log('fatto')
```

```uscita
fatto
```

## Segnalare un errore logico con console.assert {#console-assert}
sintassi: console.assert(condizione, messaggio, …)
cosa: Non stampa niente se la condizione è vera; se è falsa scrive `Assertion failed:` e il messaggio su `stderr`, ma non ferma il programma.
cerca: assert console controllo condizione falsa avviso verifica sviluppo
livello: medio
vedi: js.assert-ok

```js
const eta = -3
console.assert(eta >= 0, 'età negativa:', eta)
console.log('il programma continua')
```

```uscita
il programma continua
```

## Scegliere il livello dei messaggi della console {#console-livelli}
sintassi: console.debug · console.info · console.warn · console.error
cosa: `debug` e `info` vanno su `stdout` come `log`; `warn` e `error` su `stderr`. Separare i canali permette di reindirizzare gli errori in un file con `2> errori.txt`.
cerca: livelli log debug info warn error stdout stderr canale messaggi reindirizzare
concetto: debug.log-livelli
livello: base
vedi: js.console-error

```js
console.debug('dettaglio')
console.info('informazione')
console.warn('avviso (su stderr)')
console.error('errore (su stderr)')
```

```uscita
dettaglio
informazione
```

## Stampare più variabili con il loro nome {#log-etichetta}
sintassi: console.log({ variabile1, variabile2 })
cosa: Racchiudendo le variabili tra graffe il nome diventa la chiave: l’output dice a quale variabile appartiene ogni valore, senza scrivere etichette a mano.
cerca: log etichetta nome variabile abbreviata shorthand stampare più valori debug
concetto: debug.stampa-valore
livello: base
vedi: js.console-log

```js
const contatto = { nome: 'Anna' }
const eta = 31
console.log({ contatto, eta })
```

```uscita
{ contatto: { nome: 'Anna' }, eta: 31 }
```

## Fermare il programma con debugger {#debugger-istruzione}
sintassi: debugger
cosa: L’istruzione `debugger` è un punto d’arresto nel codice. Senza un debugger collegato non fa niente; con DevTools o `node inspect` il programma si ferma lì e puoi guardare le variabili.
cerca: debugger breakpoint punto arresto fermare passo passo devtools inspect
concetto: debug.breakpoint
livello: base
vedi: js.node-inspect, node.debugger-istruzione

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

## Eseguire un programma con il debugger di Node {#node-inspect}
sintassi: node inspect file.mjs · node --inspect-brk file.mjs
cosa: `node inspect` apre un debugger da terminale (comandi `n`, `s`, `c`, `repl`). Con `--inspect-brk` il programma si ferma alla prima riga e aspetta Chrome DevTools o VS Code.
cerca: node inspect inspect-brk debugger devtools chrome vscode breakpoint passo passo terminale
concetto: debug.breakpoint
livello: medio
vedi: js.debugger-istruzione, node.inspect, node.inspect-brk
prova: fermo

```bash
node inspect app.mjs
node --inspect-brk app.mjs
```

## Controllare la profondità con util.inspect {#util-inspect}
sintassi: inspect(valore, { depth, compact, breakLength, colors })
cosa: È la funzione che usa `console.log`. Con le opzioni decidi quanti livelli mostrare (`depth: null` li mostra tutti) e se stampare su una riga sola.
cerca: util inspect depth profondità annidato oggetto opzioni breakLength compact stampa
concetto: debug.ispeziona
livello: medio
vedi: js.console-dir, node.inspect-testo

```js
import { inspect } from 'node:util'

const dati = { a: { b: { c: { d: 1 } } }, lista: [1, 2, 3] }
console.log(inspect(dati, { depth: 0 }))
console.log(inspect(dati, { depth: null, breakLength: Infinity }))
```

```uscita
{ a: [Object], lista: [Array] }
{ a: { b: { c: { d: 1 } } }, lista: [ 1, 2, 3 ] }
```

## Cambiare come console.log mostra una classe {#inspect-custom}
sintassi: [inspect.custom]() { return 'testo' }
cosa: Un metodo con chiave `util.inspect.custom` decide come l’oggetto compare in `console.log`. Serve a nascondere dati sensibili o a semplificare un log.
cerca: inspect custom console.log personalizzare stampa classe segreto nascondere nodejs.util.inspect.custom
livello: avanzato
vedi: js.util-inspect

```js
import { inspect } from 'node:util'

class Password {
  constructor(valore) { this.valore = valore }
  [inspect.custom]() { return 'Password { ****** }' }
}
console.log(new Password('segreta'))
```

```uscita
Password { ****** }
```

## Cambiare quante righe ha lo stack {#stack-trace-limit}
sintassi: Error.stackTraceLimit = numero
cosa: Di solito lo stack mostra al massimo 10 chiamate. Aumentando `Error.stackTraceLimit` vedi catene più lunghe (utile con la ricorsione); con `0` le togli.
cerca: stackTraceLimit stack lunghezza righe profondità chiamate ricorsione traccia più lunga
livello: avanzato
vedi: js.error-stack

```js
Error.stackTraceLimit = 2
const crea = (n) => (n === 0 ? new Error('x') : crea(n - 1))
console.log(crea(5).stack.split('\n').length)
```

```uscita
3
```

## Misurare un intervallo con performance.measure {#performance-measure}
sintassi: performance.mark('a') · performance.measure('nome', 'a', 'b')
cosa: `mark` mette un segnaposto nel tempo, `measure` calcola la durata tra due segnaposto con precisione sotto il millisecondo. Funziona uguale in Node e nel browser.
cerca: performance mark measure durata tempo preciso profilare misurare intervallo now
concetto: debug.profila
livello: medio
vedi: js.console-time, js.node-profila, node.performance-now

```js
performance.mark('inizio')
let somma = 0
for (let i = 0; i < 1e6; i++) somma += i
performance.mark('fine')
const misura = performance.measure('ciclo', 'inizio', 'fine')
console.log(somma, misura.name, misura.duration >= 0)
```

```uscita
499999500000 ciclo true
```

## Trovare le parti lente con il profilatore {#node-profila}
sintassi: node --cpu-prof file.mjs
cosa: Alla fine dell’esecuzione scrive un file `.cpuprofile` con il tempo speso in ogni funzione. Lo apri nella scheda Performance di Chrome DevTools o in VS Code.
cerca: cpu-prof profilo profilatore lento prestazioni cpuprofile flamegraph ottimizzare node
concetto: debug.profila
livello: avanzato
vedi: js.performance-measure, node.perf-cpu-prof
prova: fermo

```bash
node --cpu-prof app.mjs
```

## Riavviare il programma con node --watch {#node-watch}
sintassi: node --watch file.mjs
cosa: Node osserva il file e le sue dipendenze e rilancia il programma quando le salvi. Evita di fermare e riavviare a mano durante lo sviluppo.
cerca: watch riavvio automatico modifica salvataggio sviluppo nodemon ricarica live
concetto: build.osserva
livello: base
vedi: js.node-inspect
prova: fermo

```bash
node --watch app.mjs
```

## Leggere gli errori con le source map {#source-maps}
sintassi: node --enable-source-maps file.js
cosa: Se il codice è stato generato da TypeScript o da un bundler, le righe dello stack puntano al file generato. Con questa opzione Node le traduce nei file e nelle righe originali.
cerca: source map sourcemap typescript bundler stack righe originali enable-source-maps errore compilato
livello: avanzato
vedi: js.error-stack
prova: fermo

```bash
node --enable-source-maps dist/app.js
```

## Fare il debug in VS Code {#debug-vscode}
sintassi: .vscode/launch.json → { "type": "node", "request": "launch", "program": "${file}" }
cosa: Con questa configurazione F5 avvia il file aperto sotto il debugger di VS Code: clicchi a sinistra del numero di riga per mettere un breakpoint e poi guardi variabili, stack e passi del programma.
cerca: vscode launch.json breakpoint F5 debugger configurazione node passo passo variabili watch
livello: base
prova: sintassi
vedi: js.debugger-istruzione, js.node-inspect

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Esegui il file aperto",
      "program": "${file}",
      "skipFiles": ["<node_internals>/**"]
    }
  ]
}
```
