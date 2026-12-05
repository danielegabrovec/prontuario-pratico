---
argomento: moduli-dichiarazioni
titolo: Dichiarazioni, merging e moduli ambient
intro: Estendere i tipi di librerie, unire dichiarazioni, scrivere .d.ts e pubblicare i tipi di un pacchetto.
---

## Aggiungere un campo alla richiesta di Express {#aumenta-express-request}
sintassi: declare module 'express-serve-static-core' { interface Request { … } }
cosa: La module augmentation riapre l’interfaccia `Request` del pacchetto e aggiunge il campo che un middleware imposta: da quel momento tutti i gestori lo vedono.
cerca: module augmentation express Request campo utente middleware declare module estendere tipi libreria
livello: medio
prova: compila
vedi: ts.aumenta-modulo, ts.declaration-merging, ts.express-handler-tipi

Il file deve essere un modulo, cioè avere almeno un `import` o un `export`.

```ts
import type { NextFunction, Request, Response } from 'express'
declare module 'express-serve-static-core' {
  interface Request {
    utente?: { id: number; nome: string }
  }
}
export function autentica(richiesta: Request, _risposta: Response, avanti: NextFunction): void {
  richiesta.utente = { id: 1, nome: 'Anna' }
  avanti()
}
```

## Unire una classe e un’interfaccia {#merge-classe-interfaccia}
sintassi: interface Nome { … } class Nome { … }
cosa: Una classe e un’interfaccia con lo stesso nome si fondono: i membri dell’interfaccia compaiono nel tipo della classe senza essere scritti nel corpo.
cerca: declaration merging classe interfaccia stesso nome unire membri mixin aggiungere tipo proprietà
livello: medio
prova: esegui
vedi: ts.declaration-merging, ts.mixin-classe

Il compilatore non controlla che il membro dell’interfaccia esista davvero a runtime: i linter lo segnalano come rischioso.

```ts
interface Contatto {
  telefono?: string
}
class Contatto {
  nome = 'Anna'
}
const contatto = new Contatto()
contatto.telefono = '333 000 0101'
console.log(contatto.nome, contatto.telefono)
```

```uscita
Anna 333 000 0101
```

## Aggiungere proprietà a una funzione {#funzione-proprieta}
sintassi: funzione.proprieta = valore
cosa: Dopo la dichiarazione di una `function` puoi assegnarle proprietà: TypeScript le aggiunge al suo tipo, utile per contatori e metadati.
cerca: proprietà su funzione expando function property assegnare statico contatore cache dichiarazione
livello: avanzato
prova: esegui
vedi: ts.firma-chiamata, ts.tipo-funzione

Vale solo per funzioni dichiarate con `function` o costanti `const` con una freccia, nello stesso ambito.

```ts
function contatore(): number {
  return ++contatore.chiamate
}
contatore.chiamate = 0
console.log(contatore(), contatore())
```

```uscita
1 2
```

## Importare file con un suffisso come ?raw {#modulo-raw-vite}
sintassi: declare module '*?raw' { const contenuto: string; export default contenuto }
cosa: I bundler come Vite importano il contenuto di un file come testo con un suffisso: un modulo ambient con il carattere jolly dà all’import il tipo `string`.
cerca: Vite ?raw import testo modulo ambient declare module suffisso file txt
livello: medio
prova: doc
vedi: ts.modulo-wildcard, ts.modulo-senza-tipi

La dichiarazione va in un file `.d.ts` senza `import` né `export`; dopo, `import testo from './nota.txt?raw'` ha tipo `string`.

```ts
declare module '*?raw' {
  const contenuto: string
  export default contenuto
}
```

## Tipizzare import.meta.env {#import-meta-env}
sintassi: declare global { interface ImportMetaEnv { readonly VITE_API_URL: string } }
cosa: Riaprendo `ImportMeta` e `ImportMetaEnv` descrivi le variabili d’ambiente del bundler: un nome sbagliato diventa un errore invece di `undefined`.
cerca: import.meta.env ImportMeta ImportMetaEnv Vite variabili ambiente VITE_ vite-env.d.ts declare global
livello: medio
prova: compila
vedi: ts.declare-global, ts.aumenta-process-env

In Vite i tipi base arrivano da `/// <reference types="vite/client" />`: qui si aggiungono solo le variabili del progetto.

```ts
declare global {
  interface ImportMetaEnv {
    readonly VITE_API_URL: string
  }
  interface ImportMeta {
    readonly env: ImportMetaEnv
  }
}
console.log(import.meta.env.VITE_API_URL)
export {}
```

## Caricare tipi con le direttive triple-slash {#riferimento-triplo-slash}
sintassi: /// <reference types="node" />
cosa: Le righe con tre barre, in testa al file, chiedono a `tsc` di caricare i tipi di un pacchetto o una libreria: servono soprattutto nei file `.d.ts`.
cerca: triple-slash directive reference types lib path /// file d.ts caricare
livello: medio
prova: compila
vedi: ts.lib, ts.types-opzione, ts.file-dts

Nei file `.ts` normali si preferiscono `types` e `lib` nel `tsconfig.json`.

```ts
/// <reference types="node" />
/// <reference lib="dom" />
console.log(process.version.length > 0, typeof document)
```

## Descrivere un modulo CommonJS con export = {#export-uguale-cjs}
sintassi: export = nome
cosa: I moduli CommonJS che esportano una funzione sola si descrivono con `export =`; chi importa usa `import x from` con `esModuleInterop` o `import x = require()`.
cerca: export = import = require CommonJS esModuleInterop modulo funzione d.ts dichiarare
livello: avanzato
prova: compila
vedi: ts.modulo-con-tipi, ts.require-in-esm

Serve un modulo con `module` impostato a `commonjs`, `preserve` o `nodenext` in un file CJS.

```ts
declare function analizza(testo: string): { campi: string[] }
declare namespace analizza {
  const versione: string
}
export = analizza
```

## Pubblicare i tipi nel package.json {#package-exports-types}
sintassi: "exports": { ".": { "types": "./dist/index.d.ts", "default": "./dist/index.js" } }
cosa: Nel campo `exports` la condizione `types` indica il file `.d.ts` del punto di ingresso: va messa per prima, perché le condizioni si leggono in ordine.
cerca: package.json exports types d.ts condizione pubblicare libreria npm tipi punto ingresso main
livello: medio
prova: sintassi
vedi: ts.genera-dts, ts.package-type-module

I vecchi `types` e `typings` di primo livello servono ancora a chi usa `moduleResolution` classica.

```json
{
  "name": "libreria-rubrica",
  "type": "module",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "default": "./dist/index.js"
    }
  }
}
```

## Pretendere tipi espliciti negli export {#isolated-declarations}
sintassi: "isolatedDeclarations": true
cosa: L’opzione pretende un tipo scritto su ogni export, così altri strumenti possono produrre i `.d.ts` senza ricavare i tipi: la build di una libreria diventa più veloce.
cerca: isolatedDeclarations d.ts tipi espliciti export libreria build veloce oxc esbuild tipo ritorno
livello: medio
prova: compila
da: TypeScript 5.5
vedi: ts.genera-dts, ts.isolated-modules

Senza annotazioni sui parametri e sul ritorno, un export darebbe l’errore TS9007 o simili.

```ts
export function somma(a: number, b: number): number {
  return a + b
}
export const VERSIONE: string = '1.0'
```

## Ricavare il tipo di un modulo con typeof import {#typeof-import}
sintassi: typeof import('modulo')
cosa: L’espressione ricava il tipo dell’intero modulo senza importarlo subito: utile per caricamenti dinamici e per le dipendenze passate come argomento.
cerca: typeof import tipo modulo import dinamico lazy caricamento
livello: medio
prova: esegui
vedi: ts.import-dinamico, ts.import-type

```ts
type Percorso = typeof import('node:path')
async function carica(): Promise<Percorso> {
  return await import('node:path')
}
const path = await carica()
console.log(path.basename('/rubrica/contatti.json'))
```

```uscita
contatti.json
```

## Capire quando evitare i namespace {#namespace-quando}
sintassi: namespace Nome { export … }
cosa: Un `namespace` raggruppa valori e tipi sotto un nome, ma produce codice e Node non lo toglie: nei progetti nuovi si usano i moduli.
cerca: namespace modulo interno raggruppare erasableSyntaxOnly transform-types alternativa moduli ES
livello: base
prova: esegui
vedi: ts.erasable-syntax-only, ts.esporta-importa

Con `erasableSyntaxOnly` un `namespace` con codice è vietato.

```ts
namespace Geometria {
  export const PI_GRECO = 3.14
  export function area(raggio: number): number {
    return PI_GRECO * raggio ** 2
  }
}
console.log(Geometria.area(2))
```

```uscita
12.56
```

## Ridichiarare un campo senza ricrearlo con declare {#declare-campo-classe}
sintassi: declare nome: Tipo
cosa: In una sottoclasse `declare` cambia solo il tipo di un campo ereditato: non emette codice e non lo azzera, come farebbe una dichiarazione normale.
cerca: declare campo classe sottoclasse useDefineForClassFields tipo ereditato restringere proprietà
livello: medio
prova: esegui
vedi: ts.classe-base, ts.extends-classe

Senza `declare`, con `useDefineForClassFields` il campo della sottoclasse varrebbe `undefined`.

```ts
class Base {
  nome: string | undefined = 'Anna'
}
class Figlia extends Base {
  declare nome: string
}
console.log(new Figlia().nome.toUpperCase())
```

```uscita
ANNA
```
