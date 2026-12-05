---
argomento: node
titolo: TypeScript con Node.js
intro: Tipi di Node, esecuzione diretta dei file .ts, configurazione per i moduli di Node e le API più usate con i loro tipi.
---

## Installare i tipi di Node {#types-node-installa}
sintassi: npm install --save-dev @types/node
cosa: Aggiunge i tipi di `process`, `Buffer`, `node:fs` e delle altre API di Node: scegli la versione maggiore uguale a quella di Node che usi.
cerca: @types/node installare tipi node process Buffer require TS2591 npm versione major
concetto: build.dipendenze-sviluppo
livello: base
prova: fermo
vedi: ts.ts2591-tipi-node, ts.types-opzione

Per Node 24 usa `npm install --save-dev @types/node@24`. In TypeScript 7 l’elenco `types` del `tsconfig.json` parte vuoto: scrivici `"types": ["node"]`, altrimenti `process` e `Buffer` danno TS2591.

```bash
npm install --save-dev @types/node@24
```

## Capire che cosa toglie Node dai tipi {#type-stripping-limiti}
sintassi: node file.ts
cosa: Node 24 esegue i file `.ts` cancellando le annotazioni, ma solo la sintassi che si può togliere senza altro: `interface`, `type`, `as`, i generici.
cerca: type stripping Node 24 eseguire ts annotazioni cancellare erasable amaro swc sintassi
livello: base
prova: esegui
vedi: ts.node-esegui-ts, ts.erasable-syntax-only, ts.transform-types

Non toglie nulla di ciò che produce codice: `enum`, `namespace` e i modificatori nel costruttore richiedono `--experimental-transform-types`. Node non controlla i tipi.

```ts
interface Contatto {
  nome: string
}
type Id = number
const anna: Contatto = { nome: 'Anna' }
const id = 7 as Id
function saluta<T extends Contatto>(contatto: T): string {
  return `Ciao ${contatto.nome}`
}
console.log(saluta(anna), id)
```

```uscita
Ciao Anna 7
```

## Eseguire enum e parametri di proprietà {#transform-types}
sintassi: node --experimental-transform-types app.ts
cosa: Il flag fa trasformare anche `enum`, `namespace` e il costruttore con modificatori: è sperimentale e `erasableSyntaxOnly` serve per evitarlo.
cerca: experimental-transform-types enum namespace parameter properties Node flag trasformare sperimentale
livello: medio
prova: fermo
vedi: ts.type-stripping-limiti, ts.erasable-syntax-only

Per codice che deve girare anche con Node senza flag, scrivi solo sintassi cancellabile.

```bash
node --experimental-transform-types app.ts
```

## Importare un file .ts con la sua estensione {#import-estensione-ts}
sintassi: import { x } from './util.ts'
cosa: Node non indovina l’estensione: l’import deve nominare il file `.ts` vero, e per questo `tsc` richiede `allowImportingTsExtensions` oppure `rewriteRelativeImportExtensions`.
cerca: import estensione .ts allowImportingTsExtensions ERR_MODULE_NOT_FOUND TS5097 percorso relativo Node
livello: base
prova: esegui
vedi: ts.estensione-import, ts.rewrite-estensioni

Se scrivi `./util` senza estensione, Node dà `ERR_MODULE_NOT_FOUND`.

```ts prepara
// file: util.ts
export function raddoppia(n: number): number {
  return n * 2
}
```

```ts
import { raddoppia } from './util.ts'
console.log(raddoppia(21))
```

```uscita
42
```

## Compilare con estensioni .ts negli import {#rewrite-estensioni}
sintassi: "rewriteRelativeImportExtensions": true
cosa: Scrivi `./util.ts` negli import e `tsc` produce `./util.js` nel JavaScript emesso: lo stesso codice gira con Node diretto e dopo la compilazione.
cerca: rewriteRelativeImportExtensions tsc emettere js .ts import riscrivere estensione build 5.7
livello: avanzato
prova: sintassi
vedi: ts.import-estensione-ts, ts.outdir-rootdir

Gli import non relativi e quelli dei pacchetti non vengono toccati.

```json
{
  "compilerOptions": {
    "module": "nodenext",
    "rewriteRelativeImportExtensions": true,
    "outDir": "dist"
  }
}
```

## Scrivere un tsconfig per un progetto Node {#tsconfig-node-base}
sintassi: "module": "nodenext"
cosa: Una base per eseguire i file `.ts` direttamente con Node: `nodenext` per i moduli, `verbatimModuleSyntax`, `erasableSyntaxOnly` e `node` tra i `types`.
cerca: tsconfig Node nodenext erasableSyntaxOnly verbatimModuleSyntax configurazione progetto backend base
livello: base
prova: sintassi
vedi: ts.module-resolution-nodenext, ts.strict, ts.erasable-syntax-only

`tsc` qui controlla soltanto: togli `noEmit` se vuoi produrre i file `.js`.

```json
{
  "compilerOptions": {
    "target": "es2024",
    "module": "nodenext",
    "strict": true,
    "noEmit": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true,
    "types": ["node"]
  }
}
```

## Trovare un file vicino con import.meta.url {#import-meta-url}
sintassi: new URL('./dati.json', import.meta.url)
cosa: `import.meta.url` è l’indirizzo del modulo: con `URL` e `fileURLToPath` ottieni il percorso di un file vicino, senza dipendere dalla cartella di lavoro.
cerca: import.meta.url fileURLToPath URL percorso file accanto modulo __dirname ESM cartella corrente
livello: medio
prova: esegui
vedi: ts.import-meta-dirname, ts.package-type-module

```ts
import { basename } from 'node:path'
import { fileURLToPath } from 'node:url'
const percorso = fileURLToPath(new URL('./dati.json', import.meta.url))
console.log(basename(percorso))
```

```uscita
dati.json
```

## Leggere una variabile d’ambiente con riserva {#env-riserva}
sintassi: process.env.NOME ?? 'valore'
cosa: Ogni variabile di `process.env` è `string | undefined`: `??` dà il valore predefinito e `Number()` converte quelle numeriche.
cerca: process.env variabile ambiente undefined valore riserva predefinito Number porta configurazione
concetto: processo.variabile-ambiente
livello: base
prova: esegui
vedi: ts.aumenta-process-env, ts.ricetta-numero-sicuro

```ts
const porta = Number(process.env.PORTA_RUBRICA_PROVA ?? '3000')
const modo = process.env.MODO_RUBRICA_PROVA ?? 'sviluppo'
console.log(porta, modo)
```

```uscita
3000 sviluppo
```

## Riconoscere gli errori di sistema di Node {#errno-guardia}
sintassi: errore is NodeJS.ErrnoException
cosa: Gli errori di file e rete hanno `code`, `errno` e `path`: una guardia con `NodeJS.ErrnoException` permette di leggere `code` senza asserzioni.
cerca: ErrnoException ENOENT EACCES code errore file sistema guardia catch NodeJS readFileSync
concetto: errore.codice-sistema
livello: medio
prova: esegui
vedi: ts.guardia-errore, ts.use-unknown-catch

```ts
import { readFileSync } from 'node:fs'
function eErroreNode(errore: unknown): errore is NodeJS.ErrnoException {
  return errore instanceof Error && 'code' in errore
}
try {
  readFileSync('non-esiste.txt')
} catch (errore) {
  if (eErroreNode(errore)) console.log(errore.code)
}
```

```uscita
ENOENT
```

## Scorrere uno stream con for await {#stream-for-await}
sintassi: for await (const pezzo of flusso) { … }
cosa: Gli stream leggibili sono iterabili asincroni: ogni pezzo ha tipo `any`, quindi conviene assegnarlo subito a una variabile tipizzata.
cerca: stream Readable for await chunk any pezzo flusso Node leggere iterabile asincrono
concetto: asincrono.stream
livello: medio
prova: esegui
vedi: ts.accetta-asynciterable, ts.annotazione-variabile

```ts
import { Readable } from 'node:stream'
const flusso = Readable.from(['Anna', 'Marco'])
for await (const pezzo of flusso) {
  const nome: string = pezzo
  console.log(nome.toUpperCase())
}
```

```uscita
ANNA
MARCO
```

## Tipizzare gli eventi di un EventEmitter {#eventemitter-generico}
sintassi: new EventEmitter<{ evento: [argomento: Tipo] }>()
cosa: `EventEmitter` accetta un tipo che associa ogni evento alla tupla dei suoi argomenti: `on` e `emit` verificano nomi e tipi.
cerca: EventEmitter generico eventi tipizzati on emit mappa tupla node:events listener tipo
livello: medio
prova: esegui
vedi: ts.ricetta-emettitore, ts.tupla-etichette

```ts
import { EventEmitter } from 'node:events'
type Eventi = { pronto: [nome: string]; errore: [codice: number, messaggio: string] }
const emettitore = new EventEmitter<Eventi>()
emettitore.on('pronto', (nome) => console.log('pronto', nome))
emettitore.on('errore', (codice, messaggio) => console.log(codice, messaggio))
emettitore.emit('pronto', 'Anna')
emettitore.emit('errore', 404, 'non trovato')
```

```uscita
pronto Anna
404 non trovato
```

## Leggere un file come testo o come Buffer {#fs-promises-encoding}
sintassi: await readFile(percorso, 'utf8')
cosa: Con la codifica `readFile` restituisce una `string`; senza codifica restituisce un `Buffer`: il tipo cambia in base agli argomenti.
cerca: readFile utf8 Buffer string fs/promises codifica overload leggere file testo binario
concetto: file.leggi-tutto
livello: base
prova: esegui
vedi: ts.overload, ts.async-promise

```ts
import { readFile, writeFile } from 'node:fs/promises'
await writeFile('prova.txt', 'ciao')
const testo: string = await readFile('prova.txt', 'utf8')
const byte: Buffer = await readFile('prova.txt')
console.log(testo, byte.length)
```

```uscita
ciao 4
```

## Leggere gli argomenti con parseArgs {#parseargs-tipi}
sintassi: parseArgs({ options: { nome: { type: 'string' } } })
cosa: `util.parseArgs` ricava il tipo di `values` dalle opzioni dichiarate: `string` per le opzioni di testo, `boolean` per i flag.
cerca: parseArgs util argomenti riga di comando argv opzioni flag positionals CLI tipi
concetto: processo.argomenti-analizza
livello: medio
prova: esegui
vedi: ts.env-riserva, ts.accesso-opzionale

Nel programma vero togli `args`: legge `process.argv`.

```ts
import { parseArgs } from 'node:util'
const { values, positionals } = parseArgs({
  args: ['--nome', 'Anna', '--forte', 'file.txt'],
  options: { nome: { type: 'string' }, forte: { type: 'boolean' } },
  allowPositionals: true,
})
console.log(values.nome?.toUpperCase(), values.forte, positionals)
```

```uscita
ANNA true [ 'file.txt' ]
```

## Scrivere un test con node:test {#node-test}
sintassi: test('descrizione', () => { assert.equal(…) })
cosa: Il test runner di Node non richiede librerie: i test in TypeScript si lanciano con `node --test` e `assert/strict` fornisce i confronti.
cerca: node:test test runner assert strict node --test unit test senza libreria typescript
concetto: test.crea
livello: medio
prova: compila
vedi: ts.node-esegui-ts, ts.assert-restringe

```ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
function somma(a: number, b: number): number {
  return a + b
}
test('somma due numeri', () => {
  assert.equal(somma(2, 3), 5)
})
```

## Restringere il tipo con assert di Node {#assert-restringe}
sintassi: assert(condizione, 'messaggio')
cosa: La funzione `assert` è dichiarata con `asserts value`: dopo la chiamata il compilatore sa che la condizione è vera e restringe il tipo.
cerca: assert node:assert asserts restringere undefined null controllo condizione funzione asserzione
livello: medio
prova: esegui
vedi: ts.funzione-asserzione, ts.asserzione-esiste

```ts
import assert from 'node:assert/strict'
const nomi = ['Anna', 'Marco']
const trovato = nomi.find((nome) => nome.startsWith('M'))
assert(trovato !== undefined, 'contatto mancante')
console.log(trovato.toUpperCase())
```

```uscita
MARCO
```

## Sfruttare process.exit di tipo never {#process-exit-never}
sintassi: process.exit(1)
cosa: `process.exit` è di tipo `never`: dopo la chiamata il codice non prosegue, quindi il compilatore restringe i tipi come dopo un `throw`.
cerca: process.exit never uscita anticipata codice di uscita restringere undefined porta controllo
concetto: processo.esci
livello: medio
prova: esegui
vedi: ts.never, ts.uscita-anticipata

```ts
function leggiPorta(testo: string | undefined): number {
  if (testo === undefined) {
    console.error('porta mancante')
    process.exit(1)
  }
  return Number(testo)
}
console.log(leggiPorta('8080'))
```

```uscita
8080
```

## Attendere con timers/promises {#timers-promises}
sintassi: import { setTimeout as attendi } from 'node:timers/promises'
cosa: La versione a Promise di `setTimeout` restituisce un valore opzionale del tipo che indichi: si usa con `await`, senza avvolgere callback.
cerca: timers/promises setTimeout attendi sleep Promise valore pausa node:timers
concetto: data.pausa
livello: base
prova: esegui
vedi: ts.attendi-ms, ts.async-promise

```ts
import { setTimeout as attendi } from 'node:timers/promises'
const valore = await attendi(10, 'fatto')
console.log(valore)
```

```uscita
fatto
```

## Tipizzare richiesta e risposta di un server HTTP {#http-handler-tipi}
sintassi: (richiesta: IncomingMessage, risposta: ServerResponse) => void
cosa: `node:http` fornisce `IncomingMessage` e `ServerResponse`: tipizzare il gestore dà il completamento su `url`, `method`, `writeHead` e `end`.
cerca: http createServer IncomingMessage ServerResponse server gestore richiesta risposta tipi node
concetto: rete.server
livello: medio
prova: compila
vedi: ts.import-tipo-inline, ts.tipo-funzione

```ts
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
function gestisci(richiesta: IncomingMessage, risposta: ServerResponse): void {
  risposta.writeHead(200, { 'Content-Type': 'text/plain' })
  risposta.end(`Ciao da ${richiesta.url}`)
}
createServer(gestisci).listen(3000)
```

## Tipizzare un gestore di Express {#express-handler-tipi}
sintassi: Request<Parametri, CorpoRisposta, CorpoRichiesta, Query>
cosa: Con `@types/express` i generici di `Request` e `Response` descrivono i parametri della rotta e il corpo della risposta: `json()` accetta solo quel tipo.
cerca: express Request Response generici params body tipi @types/express rotta gestore middleware
concetto: rete.rotta
livello: medio
prova: compila
vedi: ts.interfaccia-generica, ts.import-tipo-inline

```ts
import express, { type Request, type Response } from 'express'
interface Contatto {
  id: number
  nome: string
}
const app = express()
app.get('/contatti/:id', (richiesta: Request<{ id: string }>, risposta: Response<Contatto>) => {
  const id = Number(richiesta.params.id)
  risposta.json({ id, nome: 'Anna' })
})
```
