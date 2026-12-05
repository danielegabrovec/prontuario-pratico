---
argomento: processo
titolo: Processo, argomenti e ambiente
intro: Argomenti, variabili d’ambiente, uscita, standard input e output, segnali e informazioni sul sistema.
---

## Leggere gli argomenti del programma {#argv}
sintassi: process.argv.slice(2)
cosa: `process.argv` è la lista di testi con cui è partito il programma: i primi due sono Node e lo script, poi vengono gli argomenti.
cerca: argv argomenti riga comando parametri terminale slice arguments
concetto: avvio.argomenti
livello: base
vedi: node.parseargs, node.argv-flag, js.argomenti-script

Sono sempre testi: `'42'`, non `42`. Converti con `Number(...)`.

```js
// node app.mjs Anna 42  →  ['Anna', '42']
const argomenti = process.argv.slice(2)
const nome = argomenti[0] ?? 'Ospite'
console.log(`Ciao ${nome}`, argomenti.length)
```

```uscita
Ciao Ospite 0
```

## Controllare un’opzione semplice {#argv-flag}
sintassi: process.argv.includes('--opzione')
cosa: Per uno o due interruttori puoi cercarli direttamente in `process.argv`, senza una libreria.
cerca: flag opzione verbose includes find --porta= interruttore argv
livello: base
vedi: node.parseargs

Se le opzioni crescono, passa a `util.parseArgs`.

```js
const verboso = process.argv.includes('--verbose')
const porta = process.argv.find((a) => a.startsWith('--porta='))?.split('=')[1] ?? '3000'
console.log(verboso, porta)
```

```uscita
false 3000
```

## Analizzare le opzioni con parseArgs {#parseargs}
sintassi: parseArgs({ args, options, allowPositionals })
cosa: Interpreta `--nome valore`, `-v` e gli argomenti liberi, e segnala le opzioni sconosciute.
cerca: parseArgs util opzioni flag cli short type string boolean positionals
concetto: processo.argomenti-analizza
livello: medio
vedi: node.argomenti-cli

Senza `args` legge `process.argv`. Un’opzione non dichiarata dà un errore, perché `strict` è attivo di default.

```js
import { parseArgs } from 'node:util'

const { values, positionals } = parseArgs({
  args: ['--porta', '8080', '-v', 'rubrica.json'],
  allowPositionals: true,
  options: {
    porta: { type: 'string' },
    verbose: { type: 'boolean', short: 'v' },
  },
})
console.log(values.porta, values.verbose, positionals)
```

```uscita
8080 true [ 'rubrica.json' ]
```

## Leggere una variabile d’ambiente {#env-leggi}
sintassi: process.env.NOME
cosa: `process.env` è un oggetto con le variabili d’ambiente; il valore è sempre un testo o `undefined`.
cerca: env environment variabili ambiente leggere getenv configurazione porta
concetto: processo.variabile-ambiente
livello: base
vedi: node.env-obbligatoria, node.dotenv

Per un numero converti tu: `Number(process.env.PORTA)`.

```js
process.env.PORTA = '3000'

const porta = Number(process.env.PORTA ?? 8080)
const tema = process.env.TEMA_INESISTENTE ?? 'chiaro'
console.log(porta, tema)
```

```uscita
3000 chiaro
```

## Impostare o togliere una variabile d’ambiente {#env-imposta}
sintassi: process.env.NOME = valore · delete process.env.NOME
cosa: Cambia la variabile solo per questo processo e per quelli che avvierà; il terminale non viene modificato.
cerca: env impostare setenv delete rimuovere variabile ambiente assegnare stringa
concetto: processo.imposta-ambiente
livello: base

I valori sono sempre testi: `process.env.X = undefined` salva la parola `'undefined'`.

```js
process.env.MODALITA = 'debug'
console.log(process.env.MODALITA)

delete process.env.MODALITA
console.log(process.env.MODALITA)
```

```uscita
debug
undefined
```

## Pretendere una variabile d’ambiente {#env-obbligatoria}
sintassi: if (!process.env.NOME) throw new Error(…)
cosa: Una piccola funzione che lancia un errore chiaro all’avvio se manca una variabile indispensabile.
cerca: env obbligatoria required mancante validazione configurazione errore avvio
livello: medio

Meglio fallire subito all’avvio che a metà di una richiesta.

```js
function richiedi(nome) {
  const valore = process.env[nome]
  if (!valore) throw new Error(`Variabile ${nome} mancante`)
  return valore
}

process.env.DB_FILE = 'rubrica.db'
console.log(richiedi('DB_FILE'))
try {
  richiedi('TOKEN_API')
} catch (errore) {
  console.log(errore.message)
}
```

```uscita
rubrica.db
Variabile TOKEN_API mancante
```

## Terminare il programma subito {#exit}
sintassi: process.exit(codice)
cosa: Ferma il processo all’istante con il codice dato; l’evento `exit` è l’ultima occasione per una pulizia sincrona.
cerca: exit terminare uscire chiudere programma stop fine process.on exit
concetto: processo.esci
livello: base
vedi: node.exit-code

Le scritture ancora in coda possono andare perse: di solito è meglio impostare `process.exitCode` e lasciare finire il lavoro.

```js
process.on('exit', (codice) => console.log('uscita con codice', codice))

console.log('prima')
process.exit(0)
console.log('mai stampato')
```

```uscita
prima
uscita con codice 0
```

## Segnalare un errore con il codice di uscita {#exit-code}
sintassi: process.exitCode = numero
cosa: Imposta il codice con cui il processo termina da solo: 0 significa successo, qualsiasi altro numero un errore.
cerca: exitCode codice uscita errore status shell script fallimento ci
concetto: processo.codice-uscita
livello: base
atteso: errore
vedi: node.exit

Gli script e gli strumenti di build leggono questo codice (`$?` in Bash, `$LASTEXITCODE` in PowerShell).

```js
const file = 'manca.txt'
console.error(`File non trovato: ${file}`)
process.exitCode = 1
```

## Scrivere sull’output senza andare a capo {#stdout-scrivi}
sintassi: process.stdout.write(testo)
cosa: Scrive sullo standard output così com’è, senza aggiungere l’a capo che mette `console.log`.
cerca: stdout write stampare senza newline progresso output standard console.log
livello: base

```js
process.stdout.write('Caricamento')
process.stdout.write('...')
process.stdout.write(' fatto\n')
```

```uscita
Caricamento... fatto
```

## Scrivere sull’errore standard {#stderr-scrivi}
sintassi: console.error(testo) · process.stderr.write(testo)
cosa: Manda il messaggio sullo standard error, separato dall’output normale, che così si può reindirizzare a parte.
cerca: stderr errore standard console.error warn log reindirizzare 2> messaggi diagnostici
concetto: avvio.stampa-errore
livello: base

Con `node app.mjs > uscita.txt` i messaggi di `console.error` restano a schermo.

```js
console.error('Attenzione: file di configurazione non trovato')
console.log('uscita normale')
```

```uscita
uscita normale
```

## Chiedere un testo all’utente {#stdin-leggi}
sintassi: await rl.question(domanda)
cosa: Con `readline/promises` mostri una domanda nel terminale e aspetti la risposta digitata.
cerca: readline question prompt tastiera input utente stdin domanda interattivo
concetto: avvio.leggi-input
livello: base
prova: fermo
vedi: node.stdin-testo

Ricordati di chiudere l’interfaccia con `rl.close()`, altrimenti il programma non termina.

```js
import { createInterface } from 'node:readline/promises'

const rl = createInterface({ input: process.stdin, output: process.stdout })
const nome = await rl.question('Come ti chiami? ')
console.log(`Ciao ${nome}`)
rl.close()
```

## Reagire a Ctrl+C {#segnali}
sintassi: process.on('SIGINT', funzione)
cosa: I segnali `SIGINT` (Ctrl+C) e `SIGTERM` (richiesta di chiusura) si ascoltano con `process.on`; il comportamento predefinito è terminare.
cerca: sigint sigterm segnale ctrl+c signal interrupt kill process.on emit
concetto: processo.segnale
livello: medio
vedi: node.chiusura-pulita

Su Windows `SIGTERM` non viene consegnato e `process.kill` termina subito senza avvisare il programma. Qui `process.emit` simula Ctrl+C.

```js
let premuto = 0

process.on('SIGINT', () => {
  premuto++
  console.log(premuto === 1 ? 'Premi ancora per uscire' : 'Ciao')
  if (premuto > 1) process.exit(0)
})

process.emit('SIGINT')
process.emit('SIGINT')
```

```uscita
Premi ancora per uscire
Ciao
```

## Sapere la cartella di lavoro corrente {#cwd}
sintassi: process.cwd() · process.chdir(percorso)
cosa: `cwd` dà la cartella da cui è stato lanciato il programma, base dei percorsi relativi; `chdir` la cambia.
cerca: cwd chdir cartella corrente lavoro working directory pwd percorsi relativi
concetto: cartella.corrente
livello: base
vedi: node.import-meta-dirname

Non coincide con la cartella del file `.mjs`: per quella usa `import.meta.dirname`.

```js
import { mkdir } from 'node:fs/promises'
import { basename } from 'node:path'

await mkdir('rubrica')
process.chdir('rubrica')
console.log(basename(process.cwd()))
```

```uscita
rubrica
```

## Sapere su quale sistema gira il programma {#platform}
sintassi: process.platform · process.arch
cosa: `process.platform` vale `'win32'`, `'linux'` o `'darwin'` (macOS); `arch` è l’architettura, per esempio `'x64'` o `'arm64'`.
cerca: platform os sistema operativo windows linux macos darwin arch architettura
concetto: processo.sistema
livello: base
uscita: varia

`'win32'` vale anche per Windows a 64 bit.

```js
const sistema = process.platform === 'win32' ? 'Windows' : 'altro sistema'
console.log(sistema, process.arch)
```

## Gestire promesse rifiutate non catturate {#errori-non-gestiti}
sintassi: process.on('unhandledRejection', funzione)
cosa: Se una promessa fallisce e nessuno la gestisce, Node chiama questo evento; senza ascoltatore il processo termina con errore.
cerca: unhandledRejection uncaughtException promessa rifiutata errore non gestito crash
concetto: debug.errori-non-gestiti
livello: medio

Serve a registrare il problema, non a nasconderlo: dopo un `uncaughtException` il programma può essere in uno stato incoerente.

```js
process.on('unhandledRejection', (motivo) => {
  console.log('Promessa rifiutata:', motivo.message)
})

Promise.reject(new Error('rete assente'))
```

```uscita
Promessa rifiutata: rete assente
```

## Leggere pid, memoria e processori {#info-sistema}
sintassi: process.pid · process.memoryUsage() · os.cpus() · os.totalmem()
cosa: Numero del processo, memoria usata, processori e memoria totale: utili per diagnostica e log.
cerca: pid memoryUsage os cpus totalmem hostname uptime risorse memoria diagnostica
livello: medio

I valori cambiano a ogni esecuzione: qui si controllano solo i tipi.

```js
import os from 'node:os'

const memoria = process.memoryUsage()
console.log(typeof process.pid, memoria.heapUsed > 0)
console.log(os.cpus().length > 0, os.totalmem() > 0)
```

```uscita
number true
true true
```
