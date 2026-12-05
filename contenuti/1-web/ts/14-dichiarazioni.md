---
argomento: dichiarazioni
titolo: Dichiarazioni e tipi per JavaScript
intro: File .d.ts, declare, ampliamento di tipi e moduli esistenti, pacchetti @types e JavaScript controllato con JSDoc.
---

## Descrivere codice JavaScript con un file .d.ts {#file-dts}
sintassi: export declare function nome(parametro: tipo): tipo
cosa: Un file `.d.ts` contiene solo dichiarazioni, senza codice: dice a TypeScript quali tipi ha un JavaScript che esiste altrove.
cerca: d.ts dichiarazioni declaration file tipi javascript libreria ambient definizione senza implementazione
livello: medio
prova: compila
ex: pl:typescript/ts-rif-moduli-e-compilazione#8
vedi: ts.declare-variabile, ts.genera-dts

Una dichiarazione non crea nessun valore: la funzione deve esistere davvero quando il programma gira.

```ts
// contatti.d.ts
export interface Contatto {
  nome: string
  email: string
}
export declare function cercaContatto(nome: string): Contatto | undefined
```

## Dichiarare una variabile o una funzione globale {#declare-variabile}
sintassi: declare const nome: tipo · declare function nome(…): tipo
cosa: `declare` annuncia un valore creato fuori dal tuo codice, come una costante iniettata dal bundler o uno script caricato dalla pagina.
cerca: declare const var function globale ambient variabile iniettata bundler define script esterno
livello: medio
prova: compila
vedi: ts.file-dts, ts.declare-global

In un file `.d.ts` senza `import` né `export` le dichiarazioni sono visibili in tutto il progetto.

```ts
declare const __VERSIONE__: string
declare function ga(evento: string): void
ga(`avvio-${__VERSIONE__}`)
```

## Aggiungere una variabile globale {#declare-global}
sintassi: declare global { var nome: tipo }
cosa: Dentro un modulo, `declare global` aggiunge dichiarazioni all’ambito globale: qui una variabile su `globalThis`.
cerca: declare global globalThis variabile globale estendere ambito modulo augmentation var TS2669
livello: avanzato
prova: esegui
vedi: ts.aumenta-array, ts.aumenta-window, ts.declare-variabile

Il file deve essere un modulo: se non ha già un `import` o un `export`, aggiungi `export {}`. Per le variabili globali si usa `var`, non `let`.

```ts
declare global {
  var configurazione: { tema: string }
}
globalThis.configurazione = { tema: 'scuro' }
console.log(configurazione.tema)
export {}
```

```uscita
scuro
```

## Aggiungere un metodo a un tipo di sistema {#aumenta-array}
sintassi: declare global { interface Array<T> { metodo(): T } }
cosa: Le interfacce si riaprono: dichiari il nuovo metodo in `Array` e poi lo assegni al prototipo, così il tipo e il codice coincidono.
cerca: Array prototype estendere tipo esistente interface merging metodo globale String augmentation
livello: avanzato
prova: esegui
vedi: ts.declare-global, ts.declaration-merging

Modificare i prototipi dei tipi di base è rischioso: può scontrarsi con le librerie. Se ti serve una sola volta, scrivi una funzione normale.

```ts
declare global {
  interface Array<T> {
    ultimo(): T | undefined
  }
}
Array.prototype.ultimo = function () {
  return this[this.length - 1]
}
console.log(['Anna', 'Marco'].ultimo())
export {}
```

```uscita
Marco
```

## Tipizzare process.env {#aumenta-process-env}
sintassi: declare global { namespace NodeJS { interface ProcessEnv { NOME?: string } } }
cosa: Aggiunge le tue variabili d’ambiente a `ProcessEnv`: l’editor le suggerisce e un errore di battitura nel nome viene segnalato.
cerca: process.env ProcessEnv variabili ambiente NodeJS namespace tipi env augmentation dotenv
livello: medio
prova: esegui
vedi: ts.declare-global

```ts
declare global {
  namespace NodeJS {
    interface ProcessEnv {
      RUBRICA_PORTA?: string
    }
  }
}
console.log(process.env.RUBRICA_PORTA ?? 'nessuna')
export {}
```

```uscita
nessuna
```

## Aggiungere una proprietà a window {#aumenta-window}
sintassi: declare global { interface Window { nome: tipo } }
cosa: Riapre l’interfaccia `Window` del DOM per descrivere una proprietà che la tua pagina aggiunge all’oggetto globale.
cerca: window proprietà globale interface Window browser estendere variabile pagina script esterno
livello: medio
prova: compila
vedi: ts.declare-global, ts.lib-dom

```ts
declare global {
  interface Window {
    rubrica: { versione: string }
  }
}
window.rubrica = { versione: '1.0' }
console.log(window.rubrica.versione)
export {}
```

## Aumentare i tipi di un modulo esistente {#aumenta-modulo}
sintassi: declare module 'nome' { interface Tipo { proprieta: tipo } }
cosa: Dentro un modulo, `declare module` con il nome di un pacchetto riapre le sue interfacce e ti permette di aggiungere campi.
cerca: module augmentation aumentare modulo pacchetto interface estendere libreria express vue declare module
livello: avanzato
prova: esegui
vedi: ts.declaration-merging, ts.declare-global

Funziona solo se il file è un modulo e il pacchetto esiste. Il nome del tipo e i suoi parametri devono coincidere con l’originale.

```ts
import { userInfo } from 'node:os'
declare module 'node:os' {
  interface UserInfo<T> {
    ruolo?: string
  }
}
console.log(userInfo().ruolo ?? 'nessun ruolo')
```

```uscita
nessun ruolo
```

## Dichiarare un modulo JavaScript senza tipi {#modulo-senza-tipi}
sintassi: declare module 'nome'
cosa: Senza corpo, la dichiarazione dice che il modulo esiste e che ogni suo export è `any`: toglie l’errore TS7016, ma anche ogni controllo.
cerca: declare module shorthand ambient senza tipi any pacchetto TS7016 untyped
livello: medio
prova: doc
vedi: ts.modulo-con-tipi, ts.import-senza-tipi

Si scrive in un file `.d.ts` senza `import` né `export`, dentro il progetto. Se lo scrivi in un modulo diventa un ampliamento e dà errore.

```ts
declare module 'colori-js'
```

## Descrivere un modulo con le sue funzioni {#modulo-con-tipi}
sintassi: declare module 'nome' { export function f(…): tipo }
cosa: Elenca gli export che usi davvero e i loro tipi: più lavoro dello shorthand, ma ottieni controlli e suggerimenti.
cerca: declare module corpo export function tipi pacchetto js dichiarazione manuale d.ts libreria
livello: medio
prova: doc
vedi: ts.modulo-senza-tipi, ts.file-dts

Descrivi solo la parte che usi: puoi completare la dichiarazione con il tempo. Come lo shorthand, va in un `.d.ts` che non sia un modulo.

```ts
declare module 'colori-js' {
  export function rosso(testo: string): string
  export const versione: string
}
```

## Importare un pacchetto senza tipi {#import-senza-tipi}
sintassi: // @ts-expect-error
cosa: Se non puoi scrivere una dichiarazione, un commento sopra l’import fa tacere l’errore: il valore importato diventa `any`.
cerca: import senza tipi TS7016 TS2307 ts-expect-error scorciatoia pacchetto js untyped any
livello: base
prova: compila
vedi: ts.ts-expect-error, ts.modulo-senza-tipi

È una soluzione rapida, non la migliore: a differenza di una dichiarazione non descrive niente.

```ts
// @ts-expect-error il pacchetto non ha dichiarazioni di tipo
import colori from 'colori-js'
export { colori }
```

## Ignorare un errore con @ts-expect-error {#ts-expect-error}
sintassi: // @ts-expect-error motivo
cosa: Il commento fa ignorare l’errore sulla riga successiva; se un giorno l’errore sparisce, il commento stesso diventa un errore.
cerca: ts-expect-error ts-ignore ts-nocheck sopprimere ignorare errore commento riga file
livello: medio
prova: esegui
vedi: ts.import-senza-tipi, ts.asserzione-as

Preferiscilo a `@ts-ignore`, che resta anche quando non serve più. Per un intero file esiste `// @ts-nocheck` in cima, che nasconde anche gli errori veri.

```ts
// @ts-expect-error il valore non è un numero
const eta: number = 'trentaquattro'
console.log(eta)
```

```uscita
trentaquattro
```

## Importare file che non sono JavaScript {#modulo-wildcard}
sintassi: declare module '*.svg' { const x: string; export default x }
cosa: Un modulo con un asterisco nel nome descrive tutti i file con quell’estensione, come immagini o fogli di stile importati dal bundler.
cerca: declare module wildcard asterisco svg png css immagini vite webpack asset TS2307
livello: medio
prova: doc
vedi: ts.file-dts

Il file `.d.ts` che la contiene non deve avere `import` né `export`. Vite fornisce già queste dichiarazioni con `vite/client`.

```ts
declare module '*.svg' {
  const indirizzo: string
  export default indirizzo
}
```

## Installare i tipi di un pacchetto {#installa-types}
sintassi: npm install --save-dev @types/nome
cosa: I tipi di molti pacchetti JavaScript stanno in un pacchetto a parte, `@types/nome`, da installare come dipendenza di sviluppo.
cerca: @types DefinitelyTyped npm install tipi pacchetto node react dipendenza sviluppo dev
concetto: build.dipendenze-sviluppo
livello: base
prova: fermo
vedi: ts.types-opzione, ts.modulo-senza-tipi

Se il pacchetto contiene già i suoi tipi (campo `types` nel suo `package.json`), `@types` non serve.

```bash
npm install --save-dev @types/node
```

## Generare i file .d.ts dal codice {#genera-dts}
sintassi: "declaration": true
cosa: `tsc` scrive un `.d.ts` per ogni file: è quello che serve per pubblicare una libreria con i suoi tipi; con `emitDeclarationOnly` non produce altro.
cerca: declaration emitDeclarationOnly declarationMap d.ts generare libreria pubblicare tipi opzione tsconfig
livello: medio
prova: sintassi
vedi: ts.file-dts, ts.outdir-rootdir

```json
{
  "compilerOptions": {
    "declaration": true,
    "emitDeclarationOnly": true,
    "outDir": "tipi"
  }
}
```

## Controllare un file JavaScript con @ts-check {#ts-check}
sintassi: // @ts-check
cosa: Il commento in cima a un file `.js` attiva il controllo dei tipi di TypeScript, con i tipi letti dai commenti JSDoc.
cerca: ts-check checkJs javascript jsdoc controllo tipi file js errori editor senza compilare
livello: base
atteso: errore
vedi: ts.jsdoc-funzione, ts.allow-js

Errore: l’argomento `'100'` è un testo, mentre il parametro è un numero. Il file resta JavaScript, senza compilazione.

```js
// @ts-check

/**
 * @param {number} prezzo
 * @param {number} sconto percentuale
 */
function scontato(prezzo, sconto) {
  return prezzo - (prezzo * sconto) / 100
}
console.log(scontato('100', 10))
```

## Tipizzare le funzioni JavaScript con JSDoc {#jsdoc-funzione}
sintassi: @param {tipo} nome · @returns {tipo}
cosa: I tag `@param` e `@returns` dichiarano i tipi di una funzione; gli stessi tipi di TypeScript, scritti dentro un commento.
cerca: JSDoc param returns tipi funzione javascript commento annotazione type checkJs tag
livello: base
prova: compila
vedi: ts.ts-check, ts.jsdoc-typedef

I tipi facoltativi si scrivono tra parentesi quadre: `@param {number} [sconto]`.

```js
// @ts-check

/**
 * @param {string[]} nomi
 * @returns {string | undefined}
 */
function primo(nomi) {
  return nomi[0]
}
console.log(primo(['Anna', 'Marco']))
```

## Definire un tipo oggetto con @typedef {#jsdoc-typedef}
sintassi: @typedef {object} Nome · @property {tipo} campo
cosa: Dà un nome a un tipo oggetto direttamente in JavaScript; poi lo usi con `@type` e negli altri tag.
cerca: typedef property JSDoc tipo oggetto javascript alias interface @type definire nome commento
livello: medio
prova: compila
vedi: ts.jsdoc-funzione, ts.jsdoc-import

```js
// @ts-check

/**
 * @typedef {object} Contatto
 * @property {string} nome
 * @property {number} [eta] facoltativa
 */

/** @type {Contatto[]} */
const contatti = [{ nome: 'Anna', eta: 34 }, { nome: 'Marco' }]
console.log(contatti.length)
```

## Importare un tipo in un commento JSDoc {#jsdoc-import}
sintassi: /** @import { Tipo } from 'modulo' */
cosa: Il tag `@import` porta un tipo da un altro modulo in un file JavaScript, senza scrivere `import('modulo').Tipo` ogni volta.
cerca: @import JSDoc tipo modulo import javascript commento ts-check type import dichiarazione
livello: medio
prova: compila
da: TypeScript 5.5
vedi: ts.jsdoc-typedef, ts.import-type

```js
// @ts-check

/** @import { ParsedPath } from 'node:path' */

/** @type {ParsedPath} */
const info = { root: '', dir: '', base: 'a.txt', ext: '.txt', name: 'a' }
console.log(info.base)
```
