---
argomento: moduli
titolo: Moduli e importazioni
intro: Import ed export di valori e di tipi, moduli ES e CommonJS, risoluzione dei percorsi e alias.
---

## Esportare e importare tra file {#esporta-importa}
sintassi: import { nome } from 'percorso' · export function nome() { … }
cosa: Un file con `import` o `export` è un modulo: ha il suo ambito e mostra agli altri solo ciò che esporti.
cerca: import export modulo ES module named export esportare importare percorso file TS2306
concetto: modulo.importa-nome
livello: base
prova: esegui
ex: pl:typescript/ts-rif-moduli-e-compilazione#1
vedi: ts.namespace-import, ts.export-default

Per i moduli tuoi il percorso inizia con `./` o `../`; per quelli di Node si usa il prefisso `node:`.

```ts
import { basename } from 'node:path'
export function nomeFile(percorso: string): string {
  return basename(percorso)
}
console.log(nomeFile('/rubrica/contatti.json'))
```

```uscita
contatti.json
```

## Importare un intero modulo con un nome {#namespace-import}
sintassi: import * as nome from 'percorso'
cosa: Raccoglie tutti gli export di un modulo in un solo oggetto, utile quando sono tanti o i nomi si scontrano.
cerca: import star namespace tutto modulo oggetto alias asterisco * as
concetto: modulo.importa
livello: base
prova: esegui
vedi: ts.esporta-importa

```ts
import * as percorso from 'node:path'
console.log(percorso.extname('foto.png'), percorso.posix.join('a', 'b'))
```

```uscita
.png a/b
```

## Esportare un valore predefinito {#export-default}
sintassi: export default valore
cosa: Ogni modulo può avere un solo export predefinito, che chi importa può chiamare come vuole.
cerca: export default predefinito import senza graffe modulo un solo valore
concetto: modulo.esporta
livello: base
prova: esegui
vedi: ts.esporta-importa

Con molti export è più chiaro usare quelli con nome: il nome resta lo stesso in tutto il progetto e l’editor li propone da solo.

```ts
function saluta(nome: string): string {
  return `Ciao, ${nome}`
}
export default saluta
console.log(saluta('Anna'))
```

```uscita
Ciao, Anna
```

## Importare solo un tipo {#import-type}
sintassi: import type { Nome } from 'percorso'
cosa: L’import con `type` porta solo tipi: sparisce dal JavaScript prodotto, e non c’è rischio di caricare codice inutile.
cerca: import type solo tipi elisione rimuove interfaccia type-only modulo importazione tipi TS1361
concetto: modulo.importa-solo-tipi
livello: base
prova: esegui
da: TypeScript 3.8
ex: pl:typescript/ts-moduli-narrowing#1
vedi: ts.import-tipo-inline, ts.verbatim-module-syntax

Un valore importato con `import type` non si può usare come valore: nemmeno una classe con `new`.

```ts
import type { ParsedPath } from 'node:path'
import { parse } from 'node:path'
const info: ParsedPath = parse('contatti.json')
console.log(info.name)
```

```uscita
contatti
```

## Esportare solo tipi {#export-type}
sintassi: export type { Nome }
cosa: Esporta tipi e interfacce senza esportare valori: gli altri file li importano con `import type`.
cerca: export type esportare tipi interfaccia modulo type-only isolatedModules
livello: base
prova: esegui
da: TypeScript 3.8
ex: pl:typescript/ts-rif-moduli-e-compilazione#2
vedi: ts.import-type, ts.reexport

Si può anche scrivere `export type Contatto = …` direttamente davanti alla dichiarazione.

```ts
type Contatto = { nome: string; eta: number }
interface Gruppo {
  nome: string
}
export type { Contatto, Gruppo }
const anna: Contatto = { nome: 'Anna', eta: 34 }
console.log(anna)
```

```uscita
{ nome: 'Anna', eta: 34 }
```

## Segnare un solo nome come tipo {#import-tipo-inline}
sintassi: import { type Nome, valore } from 'percorso'
cosa: Dentro le graffe puoi marcare con `type` i singoli nomi: un solo import porta insieme valori e tipi.
cerca: import inline type modificatore graffe misto valori tipi un solo import
livello: medio
prova: esegui
da: TypeScript 4.5
vedi: ts.import-type

```ts
import { type InspectOptions, inspect } from 'node:util'
const opzioni: InspectOptions = { depth: 0 }
console.log(inspect({ a: { b: 1 } }, opzioni))
```

```uscita
{ a: [Object] }
```

## Obbligare a marcare i tipi con type {#verbatim-module-syntax}
sintassi: "verbatimModuleSyntax": true
cosa: Gli import restano come li scrivi: solo quelli marcati `type` vengono tolti. Così il codice emesso è prevedibile.
cerca: verbatimModuleSyntax importsNotUsedAsValues isolatedModules elisione import type opzione tsconfig TS1484
livello: medio
prova: sintassi
da: TypeScript 5.0
vedi: ts.import-type, ts.isolated-modules

Con questa opzione importare un tipo senza `type` è un errore: il compilatore ti dice quale import correggere.

```json
{
  "compilerOptions": {
    "verbatimModuleSyntax": true
  }
}
```

## Riesportare da un altro modulo {#reexport}
sintassi: export { nome as altro } from 'percorso'
cosa: Esporta quello che arriva da un altro modulo senza importarlo prima: serve per un file `index` che raccoglie più moduli.
cerca: re-export riesportare barrel index export * from raggruppare moduli rinominare
concetto: modulo.riesporta
livello: medio
prova: compila
vedi: ts.export-type, ts.esporta-importa

`export * from './altro.js'` riesporta tutto, `export * as nome from …` lo raccoglie in un oggetto.

```ts
export { basename as nomeFile, extname as estensione } from 'node:path'
export type { ParsedPath } from 'node:path'
```

## Caricare un modulo quando serve {#import-dinamico}
sintassi: await import('percorso')
cosa: `import()` come funzione restituisce una promessa con il modulo: carica codice solo al momento dell’uso e il tipo resta corretto.
cerca: import dinamico lazy loading code splitting import() await modulo condizionale
concetto: modulo.importa-dinamico
livello: base
prova: esegui
vedi: ts.esporta-importa

```ts
async function estensione(file: string): Promise<string> {
  const { extname } = await import('node:path')
  return extname(file)
}
estensione('foto.png').then(console.log)
```

```uscita
.png
```

## Usare require in un modulo ES {#require-in-esm}
sintassi: createRequire(import.meta.url)
cosa: Nei moduli ES `require` non esiste: `createRequire` ne costruisce uno, utile per caricare librerie solo CommonJS.
cerca: require commonjs esm createRequire import.meta.url cjs interoperabilità modulo
livello: avanzato
prova: esegui
vedi: ts.package-type-module, ts.import-meta-dirname

Se ti serve solo un pacchetto CommonJS, di solito funziona un normale `import`: Node lo carica da solo.

```ts
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
const percorso = require('node:path')
console.log(percorso.basename('/rubrica/contatti.json'))
```

```uscita
contatti.json
```

## Ottenere il percorso del file in un modulo ES {#import-meta-dirname}
sintassi: import.meta.dirname · import.meta.filename
cosa: Prendono il posto di `__dirname` e `__filename`, che nei moduli ES non esistono.
cerca: __dirname __filename import.meta cartella corrente percorso file modulo ES
livello: medio
prova: esegui
vedi: ts.require-in-esm, ts.package-type-module

Node li ha dalla versione 20.11. In un browser non esistono: lì c’è solo `import.meta.url`.

```ts
import { join } from 'node:path'
const file = join(import.meta.dirname, 'dati.json')
console.log(file.endsWith('dati.json'))
```

```uscita
true
```

## Dichiarare che il progetto usa moduli ES {#package-type-module}
sintassi: "type": "module"
cosa: Nel `package.json` fa trattare i file `.js` come moduli ES; senza, Node li legge come CommonJS.
cerca: package.json type module commonjs esm estensione .mjs .cjs .mts .cts formato
livello: base
prova: sintassi
vedi: ts.module-resolution-nodenext

Un file `.mts` è sempre ES e un `.cts` è sempre CommonJS, qualunque sia il valore di `type`.

```json
{
  "name": "rubrica",
  "type": "module"
}
```

## Configurare i moduli per un bundler {#module-resolution-bundler}
sintassi: "moduleResolution": "bundler"
cosa: Per progetti compilati da Vite, esbuild o webpack: gli import relativi non vogliono l’estensione e vale il campo `exports` dei pacchetti.
cerca: moduleResolution bundler vite esbuild webpack risoluzione import senza estensione opzione
livello: medio
prova: sintassi
da: TypeScript 5.0
vedi: ts.module-resolution-nodenext

Il codice prodotto non gira direttamente in Node: sarà il bundler a unire e riscrivere gli import. In TypeScript 7 `bundler` è già il valore predefinito, tranne quando `module` è uno dei valori `node…` (come `nodenext`).

```json
{
  "compilerOptions": {
    "module": "esnext",
    "moduleResolution": "bundler",
    "noEmit": true
  }
}
```

## Configurare i moduli per il codice di Node {#module-resolution-nodenext}
sintassi: "module": "nodenext"
cosa: Segue le regole di Node: formato deciso da `package.json` e dall’estensione, e import relativi con l’estensione scritta.
cerca: module nodenext node16 risoluzione import estensione .js esm cjs tsconfig TS2835
livello: medio
prova: sintassi
vedi: ts.module-resolution-bundler, ts.estensione-import

Negli import scrivi `./util.js` anche se il file è `util.ts`: TypeScript lo associa da solo.

```json
{
  "compilerOptions": {
    "module": "nodenext",
    "target": "es2024"
  }
}
```

## Permettere import con estensione .ts {#estensione-import}
sintassi: "allowImportingTsExtensions": true
cosa: Con `noEmit` l’opzione lascia scrivere `./util.ts` negli import: serve quando a eseguire il codice è Node o un bundler e `tsc` si limita a controllare.
cerca: allowImportingTsExtensions estensione .ts import TS5097 noEmit node bundler
livello: medio
prova: sintassi
da: TypeScript 5.0
vedi: ts.rewrite-estensioni, ts.import-estensione-ts, ts.module-resolution-nodenext

Senza l’opzione l’errore è TS5097. Per far produrre a `tsc` i file `.js` con gli import riscritti serve invece `rewriteRelativeImportExtensions`.

```json
{
  "compilerOptions": {
    "module": "nodenext",
    "noEmit": true,
    "allowImportingTsExtensions": true
  }
}
```

## Creare un alias per i percorsi {#paths-alias}
sintassi: "paths": { "@/*": ["./src/*"] }
cosa: Permette import come `@/utili/testo` invece di lunghi `../../..`: TypeScript sa dove trovare il file.
cerca: paths alias percorso import assoluti @ scorciatoia tsconfig baseUrl risoluzione
livello: medio
prova: sintassi
vedi: ts.module-resolution-bundler

`paths` serve solo al controllo dei tipi e non riscrive gli import: bundler o runtime devono conoscere lo stesso alias. In TypeScript 7 `baseUrl` è stato tolto: i percorsi di `paths` partono da `./`, relativi al `tsconfig.json`.

```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

## Importare un file JSON {#import-json}
sintassi: "resolveJsonModule": true
cosa: Con questa opzione `import dati from './dati.json' with { type: 'json' }` ottiene un tipo ricavato dal contenuto del file.
cerca: json import resolveJsonModule file json tipizzato with type json attributi importazione TS2732
livello: medio
prova: sintassi
vedi: ts.module-resolution-nodenext, ts.ricetta-risposta-json

Il tipo viene dedotto dal file così com’è oggi: non descrive i dati che potrebbe contenere domani.

```json
{
  "compilerOptions": {
    "module": "nodenext",
    "resolveJsonModule": true
  }
}
```
