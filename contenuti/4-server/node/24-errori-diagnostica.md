---
argomento: errori-diagnostica
titolo: Errori di sistema e diagnostica
intro: Codici degli errori di sistema, eccezioni non gestite, eventi di uscita, codici di uscita, avvisi di deprecazione e canali diagnostici.
---

## Riconoscere gli errori di sistema più comuni {#err-codici-sistema}
sintassi: errore.code · errore.syscall · errore.path
cosa: Gli errori di file e di rete hanno un `code` testuale (`ENOENT`, `EEXIST`, `EISDIR`, `ENOTEMPTY`, `EACCES`, `EADDRINUSE`, `ECONNREFUSED`): confrontalo, non il messaggio.
cerca: ENOENT EEXIST EISDIR ENOTEMPTY EACCES EPERM EADDRINUSE ECONNREFUSED errno syscall
concetto: errore.codice-sistema
livello: base
vedi: node.file-errore-codice

`EACCES` ed `EPERM` indicano permessi insufficienti; `EISDIR` e `ENOTDIR` dicono che hai usato una cartella al posto di un file, o il contrario.

```js
import { mkdir, readFile, rmdir, writeFile } from 'node:fs/promises'

await mkdir('archivio')
await writeFile('archivio/a.txt', 'x')

const prova = (azione) => azione().catch((errore) => console.log(errore.code, errore.syscall))
await prova(() => readFile('manca.txt'))
await prova(() => readFile('archivio'))
await prova(() => mkdir('archivio'))
await prova(() => rmdir('archivio'))
```

```uscita
ENOENT open
EISDIR read
EEXIST mkdir
ENOTEMPTY rmdir
```

## Passare dal numero del codice al nome {#err-nome-sistema}
sintassi: util.getSystemErrorName(errore.errno)
cosa: Il campo `errno` è un numero negativo che cambia da un sistema operativo all’altro; `getSystemErrorName` lo converte nel nome stabile come `ENOENT`.
cerca: errno getSystemErrorName getSystemErrorMap numero errore nome codice libuv uv ENOENT windows linux
livello: avanzato
vedi: node.err-codici-sistema

Usa sempre `errore.code`: i numeri di `errno` non sono gli stessi su Windows e Linux.

```js
import { readFile } from 'node:fs/promises'
import { getSystemErrorName } from 'node:util'

try {
  await readFile('manca.txt')
} catch (errore) {
  console.log(errore.errno < 0, getSystemErrorName(errore.errno) === errore.code)
}
```

```uscita
true true
```

## Distinguere un annullamento da un tempo scaduto {#err-abort-timeout}
sintassi: errore.name === 'AbortError' | 'TimeoutError'
cosa: Un `AbortController` annulla con `AbortError`, mentre `AbortSignal.timeout` fallisce con `TimeoutError`: puoi trattarli in modo diverso nel `catch`.
cerca: AbortError TimeoutError signal.reason abort timeout annullamento tempo scaduto catch name fetch
livello: base
vedi: node.abort-timeout, node.annulla-abort

```js
const manuale = new AbortController()
manuale.abort()
console.log(manuale.signal.reason.name)

const scadenza = AbortSignal.timeout(10)
await new Promise((ok) => setTimeout(ok, 40))
console.log(scadenza.reason.name)
```

```uscita
AbortError
TimeoutError
```

## Intercettare gli errori che nessuno ha gestito {#err-uncaught}
sintassi: process.on('uncaughtException', (errore, origine) => {})
cosa: Un’eccezione lanciata fuori da ogni `try/catch` fa terminare il programma; con questo evento puoi registrare l’errore e chiudere con ordine.
cerca: uncaughtException unhandledRejection crash errore non catturato process.on log chiusura origine
concetto: debug.errori-non-gestiti
livello: base
vedi: node.errori-non-gestiti, node.err-exit-evento

Dopo un errore non gestito lo stato del programma è incerto: registra, chiudi le risorse ed esci (`process.exit(1)`), non continuare.

```js
process.on('uncaughtException', (errore, origine) => {
  console.log(`catturato: ${errore.message} (${origine})`)
})

setTimeout(() => {
  throw new Error('qualcosa è andato storto')
}, 10)
```

```uscita
catturato: qualcosa è andato storto (uncaughtException)
```

## Eseguire codice quando il programma esce {#err-exit-evento}
sintassi: process.on('exit', (codice) => {}) · process.on('beforeExit', funzione)
cosa: `beforeExit` parte quando non c’è più lavoro da fare (e può avviarne altro); `exit` parte subito prima della fine e può eseguire solo codice sincrono.
cerca: exit beforeExit evento uscita chiusura pulizia process.on codice di uscita cleanup finalizzare
concetto: processo.alla-uscita
livello: base
vedi: node.err-uncaught, node.chiusura-pulita

`exit` non scatta se il processo è terminato da un segnale senza un gestore.

```js
process.on('beforeExit', () => console.log('beforeExit: il lavoro è finito'))
process.on('exit', (codice) => console.log('exit con codice', codice))

setTimeout(() => console.log('lavoro in corso'), 10)
```

```uscita
lavoro in corso
beforeExit: il lavoro è finito
exit con codice 0
```

## Sapere con quale codice finisce un programma {#err-codice-uscita}
sintassi: spawnSync(process.execPath, ['-e', codice]).status
cosa: Un errore non gestito o una promessa rifiutata terminano con codice 1; `process.exitCode = n` e `process.exit(n)` scelgono il codice.
cerca: codice uscita exit code status errore non gestito spawnSync exitCode ci
livello: medio
vedi: node.exit-code, node.spawn-codice

Gli script e i sistemi di integrazione continua giudicano un programma dal codice di uscita, non dal testo.

```js
import { spawnSync } from 'node:child_process'

const codice = (programma) => spawnSync(process.execPath, ['-e', programma]).status

console.log(codice('throw new Error("x")'))
console.log(codice('Promise.reject(new Error("x"))'))
console.log(codice('process.exitCode = 3'))
console.log(codice('console.log("tutto bene")'))
```

```uscita
1
1
3
0
```

## Gestire un listener asincrono che fallisce {#err-capture-rejections}
sintassi: new EventEmitter({ captureRejections: true })
cosa: Se un ascoltatore `async` lancia un errore, la promessa rifiutata resta senza gestore; con `captureRejections` l’errore diventa un evento `error`.
cerca: captureRejections EventEmitter async listener errore promessa rifiutata evento error unhandled
livello: medio
vedi: node.emitter-error

```js
import { EventEmitter } from 'node:events'

const canale = new EventEmitter({ captureRejections: true })

canale.on('messaggio', async () => {
  throw new Error('elaborazione fallita')
})
canale.on('error', (errore) => console.log('errore gestito:', errore.message))

canale.emit('messaggio')
```

```uscita
errore gestito: elaborazione fallita
```

## Segnalare una funzione deprecata {#err-deprecate}
sintassi: util.deprecate(funzione, messaggio, codice)
cosa: `deprecate` avvolge una funzione e stampa un avviso `DeprecationWarning` alla prima chiamata, così gli utenti passano alla nuova versione.
cerca: deprecate deprecated deprecazione avviso warning DeprecationWarning emitWarning funzione obsoleta migrazione
livello: avanzato
vedi: node.avvisi-processo

L’avviso compare una sola volta per codice, anche se la funzione è chiamata più volte.

```js
import { deprecate } from 'node:util'

process.on('warning', (avviso) => console.log(avviso.name, avviso.code, avviso.message))

const cercaVecchia = deprecate(() => 'risultato', 'cercaVecchia() è deprecata: usa cerca()', 'DEP_RUBRICA_01')

cercaVecchia()
cercaVecchia()
```

```uscita
DeprecationWarning DEP_RUBRICA_01 cercaVecchia() è deprecata: usa cerca()
```

## Scrivere un log in formato JSON {#err-log-json}
sintassi: console.log(JSON.stringify({ ora, livello, messaggio, …contesto }))
cosa: Una riga JSON per messaggio (JSON Lines) è facile da leggere per le macchine: strumenti di log e `jq` possono filtrare per livello o per campo.
cerca: log json strutturato structured logging livello timestamp contesto pino winston jq riga
concetto: debug.log-json
livello: base
uscita: varia
vedi: node.stream-jsonl-scrivi

Per un servizio vero valuta una libreria come `pino`, che fa lo stesso molto più velocemente.

```js
function log(livello, messaggio, contesto = {}) {
  console.log(JSON.stringify({ ora: new Date().toISOString(), livello, messaggio, ...contesto }))
}

log('info', 'contatto creato', { id: 9, nome: 'Anna Bianchi' })
log('errore', 'database non raggiungibile', { tentativo: 3 })
```

## Pubblicare messaggi diagnostici su un canale {#diag-canale}
sintassi: diagnostics_channel.channel('nome').publish(dati) · subscribe(funzione)
cosa: I canali diagnostici permettono a una libreria di pubblicare eventi (query eseguita, richiesta ricevuta) che strumenti di monitoraggio ascoltano senza modificare il codice.
cerca: diagnostics_channel channel publish subscribe hasSubscribers monitoraggio osservabilità apm eventi
livello: avanzato
vedi: node.diag-tracciare

```js
import diagnostics_channel from 'node:diagnostics_channel'

const canale = diagnostics_channel.channel('rubrica.query')

diagnostics_channel.subscribe('rubrica.query', (messaggio) => {
  console.log('query eseguita:', messaggio.sql)
})

if (canale.hasSubscribers) canale.publish({ sql: 'SELECT * FROM contatti' })
```

```uscita
query eseguita: SELECT * FROM contatti
```

## Tracciare l’inizio e la fine di un’operazione {#diag-tracciare}
sintassi: diagnostics_channel.tracingChannel('nome').traceSync(funzione, contesto)
cosa: `tracingChannel` pubblica in modo coordinato gli eventi `start`, `end` ed `error` di un’operazione: gli strumenti di tracciamento ricostruiscono quanto dura.
cerca: tracingChannel traceSync tracePromise start end error asyncStart tracciamento apm opentelemetry span
livello: avanzato
vedi: node.diag-canale

```js
import diagnostics_channel from 'node:diagnostics_channel'

const traccia = diagnostics_channel.tracingChannel('rubrica.cerca')
traccia.subscribe({
  start: (m) => console.log('inizio', m.nome),
  end: (m) => console.log('fine', m.result),
  asyncStart() {}, asyncEnd() {}, error() {},
})

traccia.traceSync(() => 'Anna', { nome: 'cerca contatto' })
```

```uscita
inizio cerca contatto
fine Anna
```
