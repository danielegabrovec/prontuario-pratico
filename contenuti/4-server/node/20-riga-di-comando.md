---
argomento: riga-di-comando
titolo: Programmi da riga di comando
intro: Opzioni e sottocomandi, domande all’utente, terminale e pipe, barre di avanzamento, Ctrl+C e comandi installabili con il campo bin.
---

## Usare opzioni ripetibili e valori predefiniti {#parseargs-ripetibili}
sintassi: options: { nome: { type, short, multiple, default } }
cosa: `parseArgs` gestisce opzioni abbreviate (`-v`), ripetute (`--tag a --tag b`) e con valore predefinito; i valori restano testi, i numeri li converti tu.
cerca: parseArgs multiple default short type opzioni ripetute cli util argomenti valori predefiniti
livello: medio
vedi: node.parseargs, node.parseargs-aiuto

```js
import { parseArgs } from 'node:util'

const { values } = parseArgs({
  args: ['--tag', 'lavoro', '--tag', 'urgente', '-v', '--porta', '8080'],
  options: {
    tag: { type: 'string', multiple: true },
    verboso: { type: 'boolean', short: 'v', default: false },
    porta: { type: 'string', default: '3000' },
  },
})

console.log(values.tag, values.verboso, Number(values.porta))
```

```uscita
[ 'lavoro', 'urgente' ] true 8080
```

## Gestire i sottocomandi {#parseargs-sottocomandi}
sintassi: const [comando, ...resto] = positionals
cosa: Un comando come `rubrica aggiungi Anna` si ottiene con gli argomenti posizionali: il primo sceglie l’azione, gli altri sono i suoi parametri.
cerca: sottocomando subcommand positionals allowPositionals git style comando azione dispatch cli
concetto: processo.sottocomandi
livello: medio

```js
import { parseArgs } from 'node:util'

const { positionals } = parseArgs({ args: ['aggiungi', 'Anna', 'Bianchi'], allowPositionals: true })
const [comando, ...parametri] = positionals

const azioni = {
  aggiungi: (nome, cognome) => `aggiunto ${nome} ${cognome}`,
  elenca: () => 'elenco dei contatti',
}
console.log(azioni[comando]?.(...parametri) ?? `comando sconosciuto: ${comando}`)
```

```uscita
aggiunto Anna Bianchi
```

## Mostrare l’aiuto quando le opzioni sono sbagliate {#parseargs-aiuto}
sintassi: catch (errore) { if (errore.code === 'ERR_PARSE_ARGS_UNKNOWN_OPTION') … }
cosa: Con `strict` attivo `parseArgs` lancia un errore per le opzioni sconosciute o senza valore: intercettalo, stampa l’uso e esci con un codice diverso da zero.
cerca: help aiuto usage errore opzione sconosciuta ERR_PARSE_ARGS_UNKNOWN_OPTION codice uscita 2 --help
livello: medio
vedi: node.parseargs-ripetibili, node.exit-code

I messaggi di uso vanno sull’errore standard, così non sporcano l’output di chi usa una pipe.

```js
import { parseArgs } from 'node:util'

try {
  parseArgs({ args: ['--colore', 'blu'], options: { verboso: { type: 'boolean' } } })
} catch (errore) {
  console.log(errore.code)
  console.error('Uso: rubrica [--verboso]')
  // process.exitCode = 2 segnala l’errore a chi ha lanciato il programma
}
```

```uscita
ERR_PARSE_ARGS_UNKNOWN_OPTION
```

## Mostrare la versione dal package.json {#cli-versione}
sintassi: import pacchetto from './package.json' with { type: 'json' }
cosa: Per rispondere a `--version` leggi la versione dal `package.json` con un import JSON, così non la scrivi due volte.
cerca: version versione package.json import attributes with type json --version cli numero
concetto: processo.versione
livello: base
vedi: node.json-import

```json prepara
file: package.json
{ "name": "rubrica", "version": "1.4.0" }
```

```js
import pacchetto from './package.json' with { type: 'json' }

if (process.argv.includes('--version')) {
  console.log(pacchetto.version)
} else {
  console.log(`${pacchetto.name} ${pacchetto.version}`)
}
```

```uscita
rubrica 1.4.0
```

## Fare una domanda all’utente senza tastiera {#readline-domanda-prova}
sintassi: createInterface({ input, output }) · await rl.question(testo)
cosa: Dando a `readline` un flusso al posto di `process.stdin` provi un programma interattivo senza digitare: il flusso fornisce le risposte.
cerca: readline question test input finto Readable.from stdin simulare risposta interattivo automatico
livello: base
vedi: node.stdin-leggi, node.readline-conferma

```js
import { createInterface } from 'node:readline/promises'
import { Readable } from 'node:stream'

const rl = createInterface({
  input: Readable.from(['Elena\n']),
  output: process.stdout,
})

const nome = await rl.question('Come ti chiami? ')
console.log(`Ciao ${nome}`)
rl.close()
```

```uscita
Come ti chiami? Ciao Elena
```

## Chiedere conferma finché la risposta è valida {#readline-conferma}
sintassi: while (true) { risposta = await rl.question(…) }
cosa: Un ciclo ripete la domanda finché l’utente non scrive una risposta riconosciuta: utile per conferme sì/no e per scelte da un menu.
cerca: conferma si no yes readline ciclo validazione input menu scelta domanda
concetto: processo.conferma
livello: medio
vedi: node.readline-domanda-prova

```js
import { createInterface } from 'node:readline/promises'
import { PassThrough } from 'node:stream'

const input = new PassThrough() // al posto della tastiera
const rl = createInterface({ input, output: process.stdout })
const digitati = ['forse\n', 'S\n']
let risposta
do {
  const domanda = rl.question('Eliminare il contatto? (s/n) ')
  input.write(digitati.shift())
  risposta = (await domanda).trim().toLowerCase()
} while (!['s', 'n'].includes(risposta))
console.log(risposta === 's' ? 'eliminato' : 'annullato')
rl.close()
```

```uscita
Eliminare il contatto? (s/n) Eliminare il contatto? (s/n) eliminato
```

## Sapere se l’input arriva da un terminale {#stdin-tty}
sintassi: process.stdin.isTTY · process.stdout.isTTY
cosa: `isTTY` è vero se il programma è collegato a un terminale e non a una pipe o a un file: serve per decidere se fare domande o usare i colori.
cerca: isTTY terminale pipe interattivo stdin stdout redirect colori non interattivo ci
concetto: processo.terminale
livello: base
uscita: varia

`isTTY` è `undefined` (non `false`) quando non c’è un terminale.

```js
const interattivo = Boolean(process.stdin.isTTY && process.stdout.isTTY)

console.log(interattivo ? 'chiedo all’utente' : 'leggo da pipe, niente domande')
```

## Conoscere la larghezza del terminale {#tty-colonne}
sintassi: process.stdout.columns · process.stdout.rows
cosa: Su un terminale `columns` e `rows` dicono la dimensione della finestra; in una pipe sono `undefined`, quindi serve un valore di riserva.
cerca: columns rows larghezza altezza terminale finestra resize tty getWindowSize larghezza console
concetto: processo.larghezza-terminale
livello: base
uscita: varia

Per reagire al ridimensionamento ascolta l’evento `resize` di `process.stdout`.

```js
const larghezza = process.stdout.columns ?? 80

console.log('-'.repeat(Math.min(larghezza, 40)))
console.log(`larghezza usata: ${Math.min(larghezza, 40)}`)
```

## Disegnare una barra di avanzamento {#barra-avanzamento}
sintassi: process.stdout.write(`\r${barra}`)
cosa: Per aggiornare la stessa riga scrivi `\r` (ritorno a capo senza nuova riga) e riscrivi la barra; alla fine vai a capo.
cerca: progress bar barra avanzamento percentuale carriage return \r spinner terminale progresso
concetto: gui.progresso
livello: base
vedi: node.fetch-avanzamento

Sul terminale `process.stdout.write('\r' + barra)` sovrascrive la riga; qui si stampano i singoli stati per vederli.

```js
function barra(frazione, larghezza = 20) {
  const pieni = Math.round(frazione * larghezza)
  return `[${'#'.repeat(pieni)}${'-'.repeat(larghezza - pieni)}] ${Math.round(frazione * 100)}%`
}

for (const passo of [0, 0.25, 0.6, 1]) console.log(barra(passo))
```

```uscita
[--------------------] 0%
[#####---------------] 25%
[############--------] 60%
[####################] 100%
```

## Leggere un tasto senza premere Invio {#cli-tasto-singolo}
sintassi: process.stdin.setRawMode(true) · process.stdin.on('data', …)
cosa: In modalità raw il terminale manda ogni tasto subito, senza aspettare Invio: serve per menu e giochi da terminale.
cerca: raw mode setRawMode tasto singolo keypress emitKeypressEvents menu freccia carattere getch
livello: avanzato
prova: sintassi

Esiste solo con un terminale vero (`isTTY`). In modalità raw Ctrl+C non ferma più il programma: gestiscilo tu, il tasto arriva come `\u0003`.

```js
import readline from 'node:readline'

readline.emitKeypressEvents(process.stdin)
process.stdin.setRawMode(true)

process.stdin.on('keypress', (carattere, tasto) => {
  if (tasto.ctrl && tasto.name === 'c') process.exit()
  console.log(`premuto: ${tasto.name}`)
})
```

## Elaborare le righe che arrivano da una pipe {#stdin-righe-pipe}
sintassi: for await (const riga of readline.createInterface({ input: process.stdin }))
cosa: Un programma che legge `process.stdin` righe per riga funziona in fondo a una pipe e non tiene tutto in memoria.
cerca: pipe stdin righe filtro unix cat grep readline for await flusso
livello: medio
prova: sintassi
vedi: node.stdin-testo, node.readline-righe

Si usa così: `cat contatti.txt | node filtra.mjs Roma`. Termina da solo quando l’input finisce.

```js
import readline from 'node:readline'

const cerca = process.argv[2] ?? ''

for await (const riga of readline.createInterface({ input: process.stdin })) {
  if (riga.includes(cerca)) console.log(riga)
}
```

## Interrompere un lavoro lungo con Ctrl+C {#sigint-abort}
sintassi: process.once('SIGINT', () => controller.abort())
cosa: Collegando `SIGINT` a un `AbortController` fermi con ordine le operazioni lunghe che accettano un `signal`, invece di uccidere il programma.
cerca: sigint abort controller signal ctrl+c interrompere annullare operazione lunga AbortError chiusura
livello: medio
vedi: node.segnali, node.annulla-abort

```js
import { setTimeout as attendi } from 'node:timers/promises'

const controller = new AbortController()
process.once('SIGINT', () => controller.abort())
setTimeout(() => process.emit('SIGINT'), 20) // simula Ctrl+C

try {
  await attendi(5000, null, { signal: controller.signal })
} catch (errore) {
  console.log(errore.name, 'pulizia e uscita')
}
```

```uscita
AbortError pulizia e uscita
```

## Usare Commander per comandi e sottocomandi {#commander-base}
sintassi: program.command('nome').argument('<x>').option('-f, --forza').action(funzione)
cosa: Commander è la libreria più diffusa per le CLI: dichiari comandi, argomenti e opzioni e ottieni gratis `--help` e i messaggi d’errore.
cerca: commander cli libreria comandi sottocomandi option argument action help yargs
concetto: processo.sottocomandi
livello: base
vedi: node.parseargs

Si installa con `npm install commander`. In un vero programma si chiama `program.parse()` senza argomenti.

```js
import { Command } from 'commander'

const program = new Command().name('rubrica')

program
  .command('aggiungi')
  .argument('<nome>')
  .option('-g, --gruppo <gruppo>', 'gruppo di appartenenza', 'Amici')
  .action((nome, opzioni) => console.log(`aggiunto ${nome} in ${opzioni.gruppo}`))

program.parse(['aggiungi', 'Sara', '-g', 'Lavoro'], { from: 'user' })
```

```uscita
aggiunto Sara in Lavoro
```

## Installare un comando con il campo bin {#bin-package}
sintassi: "bin": { "nome-comando": "./cli.mjs" } · npm link
cosa: Il campo `bin` di `package.json` associa un nome di comando a uno script con shebang: `npm install -g` o `npm link` lo rende eseguibile ovunque.
cerca: bin package.json comando globale npm link shebang cli installare eseguibile npx publish
livello: medio
prova: sintassi
vedi: node.shebang

Il file indicato deve iniziare con `#!/usr/bin/env node`. Con `npx nome` si prova senza installare.

```json
{
  "name": "rubrica-cli",
  "version": "1.0.0",
  "type": "module",
  "bin": { "rubrica": "./cli.mjs" },
  "files": ["cli.mjs"]
}
```
