---
argomento: errori-compilatore
titolo: Errori del compilatore
intro: I messaggi di tsc più frequenti, con il codice TS, la causa e la correzione, anche per le novità di TypeScript 7: gli esempi mostrano la versione corretta.
---

## Correggere TS2322: tipo non assegnabile {#ts2322-non-assegnabile}
sintassi: let x: number = valore
cosa: Un valore ha un tipo diverso da quello dichiarato: converti il valore, correggi l’annotazione oppure allarga il tipo con un’unione.
cerca: TS2322 Type is not assignable to type string number assegnazione errore incompatibile
livello: base
prova: esegui
vedi: ts.ts2322-letterale, ts.ts2345-argomento, ts.annotazione-variabile

L’errore appariva come `Type 'string' is not assignable to type 'number'`: qui il testo viene convertito con `Number`.

```ts
const testo = '42'
const numero: number = Number(testo)
console.log(numero + 1)
```

```uscita
43
```

## Correggere TS2322: testo e unione di letterali {#ts2322-letterale}
sintassi: let x: 'a' | 'b'
cosa: Una `string` generica non entra in un’unione di letterali: restringila con un controllo oppure fissa il valore con `as const`.
cerca: TS2322 string not assignable union literal unione letterali valore ammesso enum restringere
livello: base
prova: esegui
vedi: ts.unione-letterali, ts.letterale-allargamento, ts.unione-da-array

L’errore appariva come `Type 'string' is not assignable to type 'Direzione'`.

```ts
type Direzione = 'su' | 'giu'
let verso: Direzione = 'su'
const letto: string = 'giu'
if (letto === 'su' || letto === 'giu') {
  verso = letto
}
console.log(verso)
```

```uscita
giu
```

## Correggere TS2345: argomento non valido {#ts2345-argomento}
sintassi: funzione(argomento)
cosa: L’argomento passato non è del tipo che la funzione si aspetta: converti il valore oppure cambia il tipo del parametro.
cerca: TS2345 Argument of type not assignable to parameter argomento chiamata
livello: base
prova: esegui
vedi: ts.ts2322-non-assegnabile, ts.ts2554-numero-argomenti, ts.argomenti-sbagliati

L’errore appariva come `Argument of type 'number' is not assignable to parameter of type 'string'`.

```ts
function saluta(nome: string): string {
  return `Ciao ${nome}`
}
const id = 42
console.log(saluta(String(id)))
```

```uscita
Ciao 42
```

## Correggere TS2339: la proprietà non esiste {#ts2339-proprieta-inesistente}
sintassi: oggetto.proprieta
cosa: Il tipo non dichiara quella proprietà: aggiungila all’interfaccia, anche come facoltativa, oppure restringi l’unione prima di usarla.
cerca: TS2339 Property does not exist on type proprietà non esiste oggetto interfaccia
livello: base
prova: esegui
vedi: ts.proprieta-facoltativa, ts.membri-comuni, ts.ts2551-forse-intendevi

L’errore appariva come `Property 'eta' does not exist on type 'Contatto'`.

```ts
interface Contatto {
  nome: string
  eta?: number
}
const anna: Contatto = { nome: 'Anna', eta: 34 }
console.log(anna.eta)
```

```uscita
34
```

## Correggere TS2531 e TS18047: possibilmente null {#ts2531-oggetto-null}
sintassi: valore?.proprieta · if (valore) { … }
cosa: Il valore può essere `null` e lo usi senza controllarlo: verifica con `if`, con `?.` oppure con un valore di riserva.
cerca: TS2531 TS18047 is possibly null possibilmente nullo match querySelector controllo
livello: base
prova: esegui
vedi: ts.null-undefined, ts.accesso-opzionale, ts.ts2532-undefined

L’errore appariva come `'trovata' is possibly 'null'` (TS18047, o TS2531 per le espressioni).

```ts
const trovata = 'Roma 2027'.match(/\d+/)
console.log(trovata ? trovata[0] : 'nessun numero')
```

```uscita
2027
```

## Correggere TS2532 e TS18048: forse undefined {#ts2532-undefined}
sintassi: valore?.proprieta ?? riserva
cosa: Il valore può essere `undefined` (parametro facoltativo, `find`, `Map.get`): controllalo oppure dai un valore di riserva con `??`.
cerca: TS2532 TS18048 is possibly undefined possibilmente indefinito find Map get parametro facoltativo
livello: base
prova: esegui
vedi: ts.ts2531-oggetto-null, ts.parametro-facoltativo, ts.non-null

L’errore appariva come `'testo' is possibly 'undefined'`.

```ts
function lunghezza(testo?: string): number {
  return testo?.length ?? 0
}
console.log(lunghezza('Roma'), lunghezza())
```

```uscita
4 0
```

## Correggere TS7006: parametro con any implicito {#ts7006-parametro-any}
sintassi: function f(parametro: Tipo)
cosa: Con `noImplicitAny` ogni parametro di una funzione dichiarata deve avere un tipo; nelle callback il tipo arriva dal contesto.
cerca: TS7006 Parameter implicitly has an any type parametro senza tipo noImplicitAny strict
livello: base
prova: esegui
vedi: ts.noimplicitany, ts.freccia-tipata

L’errore appariva come `Parameter 'valore' implicitly has an 'any' type`.

```ts
function raddoppia(valore: number): number {
  return valore * 2
}
const successivo: (n: number) => number = (n) => n + 1
console.log(raddoppia(4), successivo(1))
```

```uscita
8 2
```

## Correggere TS7031: destrutturazione senza tipo {#ts7031-destrutturazione}
sintassi: function f({ a, b }: { a: number; b: number })
cosa: Destrutturando un parametro il tipo non si può dedurre: descrivilo con un’annotazione dopo le graffe.
cerca: TS7031 Binding element implicitly has an any type destrutturazione parametri oggetto annotazione
livello: base
prova: esegui
vedi: ts.destrutturare-tipi, ts.oggetto-parametri

L’errore appariva come `Binding element 'a' implicitly has an 'any' type`.

```ts
function somma({ a, b }: { a: number; b: number }): number {
  return a + b
}
console.log(somma({ a: 2, b: 3 }))
```

```uscita
5
```

## Correggere TS2304: nome non trovato {#ts2304-nome-non-trovato}
sintassi: import { nome } from 'modulo'
cosa: Il nome non esiste nello scope: manca l’import, è scritto male oppure appartiene a una libreria di tipi non caricata.
cerca: TS2304 Cannot find name nome non trovato import mancante variabile non definita
livello: base
prova: esegui
vedi: ts.ts2591-tipi-node, ts.esporta-importa

L’errore appariva come `Cannot find name 'randomUUID'`: qui si risolve con l’import.

```ts
import { randomUUID } from 'node:crypto'
const id = randomUUID()
console.log(id.length)
```

```uscita
36
```

## Correggere TS2307: modulo non trovato {#ts2307-modulo-non-trovato}
sintassi: import { x } from 'percorso'
cosa: Il percorso è sbagliato, manca l’estensione richiesta da `nodenext` oppure il pacchetto non ha tipi: controlla il percorso o installa `@types/…`.
cerca: TS2307 Cannot find module or its corresponding type declarations modulo import percorso
livello: base
prova: esegui
vedi: ts.estensione-import, ts.installa-types, ts.module-resolution-nodenext

L’errore appariva come `Cannot find module './util' or its corresponding type declarations`.

```ts
import { basename } from 'node:path'
console.log(basename('/rubrica/contatti.json'))
```

```uscita
contatti.json
```

## Correggere TS2741: proprietà mancante {#ts2741-proprieta-mancante}
sintassi: const x: Tipo = { …tutte le proprietà }
cosa: All’oggetto manca una proprietà obbligatoria: aggiungila, rendila facoltativa nel tipo oppure usa `Partial` per una bozza.
cerca: TS2741 TS2739 Property is missing in type but required proprietà mancante
livello: base
prova: esegui
vedi: ts.partial, ts.proprieta-facoltativa, ts.required-errore

L’errore appariva come `Property 'email' is missing in type '{ nome: string; }' but required in type 'Contatto'`.

```ts
interface Contatto {
  nome: string
  email: string
}
const anna: Contatto = { nome: 'Anna', email: 'anna@example.com' }
const bozza: Partial<Contatto> = { nome: 'Marco' }
console.log(anna.email, bozza.email)
```

```uscita
anna@example.com undefined
```

## Correggere TS2551: forse intendevi {#ts2551-forse-intendevi}
sintassi: oggetto.nomeEsatto
cosa: Il nome sbagliato assomiglia a uno esistente: il messaggio suggerisce quello giusto, di solito per maiuscole o errori di battitura.
cerca: TS2551 Did you mean property does not exist errore battitura maiuscole suggerimento
livello: base
prova: esegui
vedi: ts.ts2339-proprieta-inesistente

L’errore appariva come `Property 'nomecompleto' does not exist on type '{ nomeCompleto: string; }'. Did you mean 'nomeCompleto'?`.

```ts
const contatto = { nomeCompleto: 'Anna Bianchi' }
console.log(contatto.nomeCompleto)
```

```uscita
Anna Bianchi
```

## Correggere TS2769: nessun overload corrisponde {#ts2769-nessun-overload}
sintassi: funzione(argomenti)
cosa: La funzione ha più firme e nessuna accetta gli argomenti: leggi l’ultima riga del messaggio, che indica il vero disaccordo.
cerca: TS2769 No overload matches this call overload firme argomenti opzioni Intl
livello: medio
prova: esegui
vedi: ts.overload, ts.ts2345-argomento

L’errore appariva come `No overload matches this call` e, nell’ultima riga, `Type '"lungo"' is not assignable to type '"full" | "long" | "medium" | "short" | undefined'`: il valore corretto è `'long'`.

```ts
const formato = new Intl.DateTimeFormat('it-IT', { dateStyle: 'long', timeZone: 'UTC' })
console.log(formato.format(new Date(Date.UTC(2027, 4, 3))))
```

```uscita
3 maggio 2027
```

## Correggere TS2454: variabile non assegnata {#ts2454-non-assegnata}
sintassi: let x: tipo
cosa: Esiste un percorso in cui la variabile non ha ancora un valore: assegnala in ogni ramo oppure dalle un valore iniziale.
cerca: TS2454 used before being assigned variabile non assegnata let ramo
livello: base
prova: esegui
vedi: ts.restringi-assegnazione

L’errore appariva come `Variable 'saluto' is used before being assigned`.

```ts
const ora = 9
let saluto: string
if (ora < 12) {
  saluto = 'buongiorno'
} else {
  saluto = 'buonasera'
}
console.log(saluto)
```

```uscita
buongiorno
```

## Correggere TS2683: this con tipo any implicito {#ts2683-this-implicito}
sintassi: function f(this: Tipo) { … }
cosa: In una funzione normale `this` non ha un tipo: dichiaralo come primo parametro oppure usa una freccia, che eredita `this` dall’esterno.
cerca: TS2683 this implicitly has type any noImplicitThis funzione callback metodo contesto
livello: medio
prova: esegui
vedi: ts.this-tipo, ts.freccia-this

L’errore appariva come `'this' implicitly has type 'any' because it does not have a type annotation`.

```ts
function presenta(this: { nome: string }): string {
  return `Sono ${this.nome}`
}
console.log(presenta.call({ nome: 'Anna' }))
```

```uscita
Sono Anna
```

## Correggere TS7053: indice implicito di tipo any {#ts7053-indice}
sintassi: oggetto[chiave]
cosa: Con una chiave di tipo `string` TypeScript non sa se la proprietà esiste: tipizza la chiave con `keyof` oppure descrivi l’oggetto con `Record`.
cerca: TS7053 implicitly has an any type string can't index chiave dinamica
livello: base
prova: esegui
vedi: ts.keyof, ts.record, ts.guardia-chiave

L’errore appariva come `Element implicitly has an 'any' type because expression of type 'string' can't be used to index type`.

```ts
const prezzi = { caffe: 1.2, cornetto: 1.5 }
function prezzo(prodotto: keyof typeof prezzi): number {
  return prezzi[prodotto]
}
console.log(prezzo('caffe'))
```

```uscita
1.2
```

## Correggere TS2367: confronto senza sovrapposizione {#ts2367-nessuna-sovrapposizione}
sintassi: valore === 'letterale'
cosa: Confronti due tipi che non hanno valori in comune: il confronto è sempre falso, quasi sempre per un errore di battitura o un caso tolto dall’unione.
cerca: TS2367 comparison appears unintentional types have no overlap confronto unione
livello: medio
prova: esegui
vedi: ts.unione-letterali, ts.restringi-uguaglianza

L’errore appariva come `This comparison appears to be unintentional because the types 'Stato' and '"aperto"' have no overlap`.

```ts
type Stato = 'nuovo' | 'chiuso'
function descrivi(stato: Stato): string {
  return stato === 'chiuso' ? 'finito' : 'da fare'
}
console.log(descrivi('nuovo'), descrivi('chiuso'))
```

```uscita
da fare finito
```

## Correggere TS2349: espressione non chiamabile {#ts2349-non-chiamabile}
sintassi: valore.proprieta · valore.metodo()
cosa: Hai messo le parentesi dopo qualcosa che non è una funzione: una proprietà come `length` si legge senza chiamarla.
cerca: TS2349 This expression is not callable no call signatures parentesi proprietà
livello: base
prova: esegui
vedi: ts.tipo-funzione, ts.firma-chiamata

L’errore appariva come `This expression is not callable. Type 'Number' has no call signatures`.

```ts
const lunghezza = 'Roma'.length
const maiuscolo = 'Roma'.toUpperCase()
console.log(lunghezza, maiuscolo)
```

```uscita
4 ROMA
```

## Correggere TS18046: il valore è unknown {#ts18046-unknown}
sintassi: if (valore instanceof Tipo) { … }
cosa: Un valore `unknown`, come l’errore in `catch`, non permette alcun accesso: controllane il tipo prima di usarlo.
cerca: TS18046 is of type unknown catch errore useUnknownInCatchVariables controllo instanceof
livello: base
prova: esegui
vedi: ts.use-unknown-catch, ts.unknown, ts.guardia-errore

L’errore appariva come `'errore' is of type 'unknown'` (nelle versioni vecchie TS2571).

```ts
try {
  JSON.parse('{')
} catch (errore) {
  const nome = errore instanceof Error ? errore.name : 'sconosciuto'
  console.log(nome)
}
```

```uscita
SyntaxError
```

## Correggere TS4111: proprietà da firma di indice {#ts4111-firma-indice}
sintassi: oggetto['chiave']
cosa: Con `noPropertyAccessFromIndexSignature` le chiavi di una firma di indice si leggono con le parentesi quadre: si vede che sono dinamiche.
cerca: TS4111 comes from an index signature must be accessed with noPropertyAccessFromIndexSignature
livello: medio
prova: esegui
vedi: ts.firma-indice, ts.controlli-extra

L’errore appariva come `Property 'porta' comes from an index signature, so it must be accessed with ['porta']`.

```ts
const impostazioni: Record<string, string | undefined> = { porta: '8080' }
console.log(impostazioni['porta'], impostazioni['host'])
```

```uscita
8080 undefined
```

## Correggere TS6133: dichiarata ma mai letta {#ts6133-non-usata}
sintassi: (_valore, indice) => indice
cosa: Con `noUnusedLocals` e `noUnusedParameters` un nome inutilizzato è un errore: toglilo oppure fallo iniziare con il trattino basso.
cerca: TS6133 declared but value never read noUnusedLocals noUnusedParameters variabile non usata
livello: base
prova: esegui
vedi: ts.controlli-extra

L’errore appariva come `'valore' is declared but its value is never read`.

```ts
const numeri = [10, 20, 30]
const posizioni = numeri.map((_valore, indice) => indice)
console.log(posizioni)
```

```uscita
[ 0, 1, 2 ]
```

## Correggere TS2554: numero di argomenti errato {#ts2554-numero-argomenti}
sintassi: function f(a: number, b = 0)
cosa: La chiamata ha più o meno argomenti di quelli richiesti: passa quelli mancanti oppure rendi il parametro facoltativo o predefinito.
cerca: TS2554 Expected arguments but got numero argomenti parametro facoltativo predefinito chiamata
livello: base
prova: esegui
vedi: ts.parametro-facoltativo, ts.parametro-predefinito, ts.ts2345-argomento

L’errore appariva come `Expected 2 arguments, but got 1` (`Expected 1-2 arguments, but got 0` se un parametro è facoltativo).

```ts
function somma(a: number, b = 0): number {
  return a + b
}
console.log(somma(5), somma(5, 3))
```

```uscita
5 8
```

## Correggere TS2352: conversione sospetta {#ts2352-conversione}
sintassi: valore as unknown as Tipo
cosa: Con `as` si convertono solo tipi che si sovrappongono: parti da un `unknown` oppure, meglio, controlla il valore con una guardia.
cerca: TS2352 Conversion of type may be a mistake sufficiently overlaps asserzione as
livello: base
prova: esegui
vedi: ts.asserzione-as, ts.asserzione-doppia, ts.guardia-json-parse

L’errore appariva come `Conversion of type 'string' to type 'number' may be a mistake`.

```ts
const valore: unknown = JSON.parse('{"nome":"Anna"}')
const contatto = valore as { nome: string }
console.log(contatto.nome)
```

```uscita
Anna
```

## Correggere TS2305: membro non esportato {#ts2305-membro-non-esportato}
sintassi: import { nomeEsatto } from 'modulo'
cosa: Il modulo non esporta quel nome: controlla l’ortografia, se è un export di default oppure se il nome è cambiato in una nuova versione.
cerca: TS2305 Module has no exported member import nome esportato default named
livello: base
prova: esegui
vedi: ts.esporta-importa, ts.export-default

L’errore appariva come `Module '"node:path"' has no exported member 'estensione'`.

```ts
import { extname } from 'node:path'
console.log(extname('contatti.json'))
```

```uscita
.json
```

## Correggere TS2693: un tipo usato come valore {#ts2693-tipo-come-valore}
sintassi: class Nome { … }
cosa: Un’`interface` esiste solo per il compilatore: per `instanceof` o per creare istanze serve una classe.
cerca: TS2693 only refers to a type used as a value interface instanceof
livello: base
prova: esegui
vedi: ts.interface, ts.restringi-instanceof

L’errore appariva come `'Contatto' only refers to a type, but is being used as a value here`.

```ts
class Contatto {
  constructor(readonly nome: string) {}
}
const valore: unknown = new Contatto('Anna')
console.log(valore instanceof Contatto)
```

```uscita
true
```

## Correggere TS1484: importare un tipo con type {#ts1484-import-tipo}
sintassi: import { funzione, type Tipo } from 'modulo'
cosa: Con `verbatimModuleSyntax` i tipi vanno importati con `type`, così l’import sparisce del tutto dal JavaScript prodotto.
cerca: TS1484 is a type must be imported using type-only verbatimModuleSyntax
livello: medio
prova: esegui
vedi: ts.import-tipo-inline, ts.verbatim-module-syntax, ts.import-type

L’errore appariva come `'Stats' is a type and must be imported using a type-only import when 'verbatimModuleSyntax' is enabled`.

```ts
import { statSync, type Stats } from 'node:fs'
function eCartella(percorso: string): boolean {
  const info: Stats = statSync(percorso)
  return info.isDirectory()
}
console.log(eCartella('.'))
```

```uscita
true
```

## Correggere TS2591: process o require non trovati {#ts2591-tipi-node}
sintassi: "types": ["node"]
cosa: Mancano i tipi di Node: installa `@types/node` e aggiungi `node` all’elenco `types` del `tsconfig.json`, che in TypeScript 7 parte vuoto.
cerca: TS2591 TS2580 Cannot find name process require Buffer node:fs @types/node
livello: base
prova: esegui
vedi: ts.types-opzione, ts.types-node-installa, ts.aumenta-process-env

L’errore appariva come `Cannot find name 'process'. Do you need to install type definitions for node?`, e anche `Cannot find name 'node:fs'` negli import.

```ts
const argomenti = process.argv.slice(2)
console.log(argomenti.length)
```

```uscita
0
```

## Correggere TS2578: @ts-expect-error inutile {#ts2578-expect-error-inutile}
sintassi: // @ts-expect-error motivo
cosa: La direttiva deve sopprimere un errore vero: se la riga sotto compila, TypeScript segnala la direttiva stessa e va tolta.
cerca: TS2578 Unused @ts-expect-error directive direttiva inutilizzata ts-ignore soppressione
livello: medio
prova: esegui
vedi: ts.ts-expect-error

L’errore appariva come `Unused '@ts-expect-error' directive`. Qui la riga sotto sbaglia davvero, e la direttiva è usata.

```ts
// @ts-expect-error il valore non è un numero
const n: number = 'ciao'
console.log(typeof n)
```

```uscita
string
```

## Correggere TS2451: variabile già dichiarata {#ts2451-ridichiarata}
sintassi: export {}
cosa: Due file senza `import` né `export` sono script e condividono lo stesso ambito globale: aggiungi `export {}` per farne moduli con ambito proprio.
cerca: TS2451 Cannot redeclare block-scoped variable script modulo ambito globale file
livello: base
prova: esegui
vedi: ts.module-detection, ts.declare-global

L’errore appariva come `Cannot redeclare block-scoped variable 'nome'`, di solito perché due file usavano lo stesso nome.

```ts
const nome = 'Anna'
console.log(nome)
export {}
```

```uscita
Anna
```

## Correggere TS7016: modulo senza dichiarazioni {#ts7016-senza-dichiarazioni}
sintassi: declare module 'pacchetto' { export function f(…): tipo }
cosa: Il pacchetto è JavaScript senza tipi: installa `@types/…` se esiste, altrimenti scrivi una dichiarazione `.d.ts` con le funzioni che usi.
cerca: TS7016 declaration file module implicitly any pacchetto senza tipi
livello: base
prova: compila
vedi: ts.modulo-con-tipi, ts.modulo-senza-tipi, ts.installa-types

L’errore appariva come `Could not find a declaration file for module 'rubrica-legacy'`, seguito dal percorso del file `.js` che «ha implicitamente tipo any».

```ts prepara
// file: rubrica-legacy.d.ts
declare module 'rubrica-legacy' {
  export function cerca(nome: string): string | undefined
}
```

```ts
import { cerca } from 'rubrica-legacy'
console.log(cerca('Anna') ?? 'non trovato')
```

## Correggere TS5102 e TS5108: opzione rimossa {#ts5102-opzione-rimossa}
sintassi: "paths": { "@/*": ["./src/*"] }
cosa: TypeScript 7 ha tolto le opzioni vecchie, tra cui `baseUrl`, `outFile`, `downlevelIteration`, `target: es5`, `moduleResolution: node` e `module: amd`: cancellale e usa le alternative.
cerca: TS5102 TS5108 removed rimossa baseUrl es5 node10 amd outFile opzione
livello: base
prova: sintassi
vedi: ts.paths-alias, ts.module-resolution-bundler, ts.target

L’errore appariva come `Option 'baseUrl' has been removed. Please remove it from your configuration.`: al posto di `baseUrl` si scrive solo `paths`, con percorsi che iniziano per `./`.

```json
{
  "compilerOptions": {
    "target": "es2022",
    "module": "esnext",
    "moduleResolution": "bundler",
    "paths": { "@/*": ["./src/*"] }
  }
}
```

## Correggere TS5112: file e tsconfig insieme {#ts5112-config-ignorato}
sintassi: npx tsc --ignoreConfig app.ts
cosa: Con un `tsconfig.json` nella cartella, `tsc app.ts` si ferma: usa `-p` per il progetto oppure `--ignoreConfig` per compilare i file indicati senza la configurazione.
cerca: TS5112 tsconfig.json is present but will not be loaded files commandline ignoreConfig
livello: base
prova: sintassi
vedi: ts.tsc-compila-file, ts.tsc-progetto

L’errore appariva come `tsconfig.json is present but will not be loaded if files are specified on commandline. Use '--ignoreConfig' to skip this error.`

```bash
npx tsc --ignoreConfig --noEmit app.ts
```
