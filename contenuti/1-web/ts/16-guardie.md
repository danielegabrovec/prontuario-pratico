---
argomento: guardie
titolo: Guardie di tipo e restringimento
intro: Controlli a runtime che il compilatore capisce: predicati, asserzioni, unknown, null e casi particolari.
---

## Controllare la forma di un unknown {#guardia-unknown-oggetto}
sintassi: typeof v === 'object' && v !== null && 'campo' in v
cosa: Per leggere un campo di un `unknown` prima si esclude `null`, poi si controlla con `in` e infine si verifica il tipo del campo.
cerca: unknown oggetto in null forma controllo proprietà narrowing validare dato esterno
livello: base
prova: esegui
vedi: ts.unknown, ts.restringi-in, ts.guardia-tipo

Dopo `in` il campo è `unknown`: serve un `typeof` per usarlo come testo.

```ts
function haNome(valore: unknown): valore is { nome: string } {
  return typeof valore === 'object' && valore !== null
    && 'nome' in valore && typeof valore.nome === 'string'
}
const dato: unknown = { nome: 'Anna' }
console.log(haNome(dato) ? dato.nome : 'forma diversa')
```

```uscita
Anna
```

## Tipizzare il risultato di JSON.parse {#guardia-json-parse}
sintassi: const letto: unknown = JSON.parse(testo)
cosa: `JSON.parse` restituisce `any`, che spegne i controlli: assegnarlo a `unknown` ti obbliga a verificare la forma prima di usarlo.
cerca: JSON.parse any unknown sicuro validare risposta parse tipo json non fidato
concetto: json.da-testo
livello: base
prova: esegui
vedi: ts.ricetta-risposta-json, ts.guardia-unknown-oggetto

```ts
const testo = '{"porta": 8080}'
const letto: unknown = JSON.parse(testo)
if (typeof letto === 'object' && letto !== null && 'porta' in letto) {
  console.log(letto.porta)
}
```

```uscita
8080
```

## Restringere l’istanza con this is {#guardia-this}
sintassi: eCartella(): this is Cartella
cosa: Un metodo che restituisce `this is Sottoclasse` restringe l’oggetto stesso, senza passarlo come argomento.
cerca: this is guardia metodo classe sottoclasse narrowing predicato istanza
livello: avanzato
prova: esegui
vedi: ts.guardia-tipo, ts.extends-classe

```ts
class Elemento {
  constructor(readonly nome: string) {}
  eCartella(): this is Cartella {
    return this instanceof Cartella
  }
}
class Cartella extends Elemento {
  figli: Elemento[] = []
}
const radice: Elemento = new Cartella('radice')
if (radice.eCartella()) console.log(radice.figli.length)
```

```uscita
0
```

## Asserire un tipo preciso {#asserzione-tipo-preciso}
sintassi: function f(v: unknown): asserts v is string
cosa: La funzione lancia un errore se il valore non è del tipo atteso; dopo la chiamata il compilatore lo tratta con quel tipo.
cerca: asserts is assertion function tipo preciso lancia errore unknown string restringere
livello: medio
prova: esegui
vedi: ts.funzione-asserzione, ts.asserzione-esiste

La funzione va dichiarata con `function` e richiamata direttamente, non tramite una variabile senza tipo.

```ts
function assicuraTesto(valore: unknown): asserts valore is string {
  if (typeof valore !== 'string') throw new TypeError('serve un testo')
}
const dato: unknown = 'Roma'
assicuraTesto(dato)
console.log(dato.toUpperCase())
```

```uscita
ROMA
```

## Togliere il valore mancante con un’asserzione {#asserzione-esiste}
sintassi: asserts valore is T
cosa: Una funzione generica che lancia se il valore è `null` o `undefined`: dopo la chiamata il tipo non è più nullo.
cerca: asserts non nullo esiste assertDefined find undefined lancia errore generica
livello: medio
prova: esegui
vedi: ts.funzione-asserzione, ts.non-null

È l’alternativa chiara all’operatore `!`: se manca, l’errore dice che cosa.

```ts
function assicuraEsiste<T>(valore: T | null | undefined, nome: string): asserts valore is T {
  if (valore === null || valore === undefined) throw new Error(`${nome} mancante`)
}
const trovato = ['Anna', 'Marco'].find((nome) => nome === 'Marco')
assicuraEsiste(trovato, 'contatto')
console.log(trovato.length)
```

```uscita
5
```

## Sfruttare i predicati dedotti da TypeScript {#guardia-dedotta}
sintassi: elenco.filter((v) => v !== null)
cosa: Da TypeScript 5.5 una freccia con un controllo semplice viene riconosciuta come guardia: `filter` restituisce l’array ristretto senza annotazioni.
cerca: inferred type predicate filter dedotto automatico null undefined 5.5 restringe array
livello: medio
prova: esegui
vedi: ts.guardia-filtro, ts.filtra-nonnullable

Non funziona con `(v) => !!v` sui testi: la stringa vuota è falsa ma non è `null`.

```ts
const valori = ['Anna', null, 'Marco', undefined]
const nomi = valori.filter((v) => v !== null && v !== undefined)
const maiuscoli: string[] = nomi.map((nome) => nome.toUpperCase())
console.log(maiuscoli)
```

```uscita
[ 'ANNA', 'MARCO' ]
```

## Accettare un valore o una funzione che lo calcola {#guardia-funzione}
sintassi: typeof valore === 'function'
cosa: `typeof` con `'function'` separa una funzione dal resto dell’unione: nel ramo vero puoi chiamarla.
cerca: typeof function funzione o valore lazy pigro callback narrowing chiamare unione
livello: base
prova: esegui
vedi: ts.restringi-typeof, ts.callback-facoltativa

```ts
function testo(valore: string | (() => string)): string {
  return typeof valore === 'function' ? valore() : valore
}
console.log(testo('fisso'), testo(() => 'calcolato'))
```

```uscita
fisso calcolato
```

## Escludere null dopo typeof object {#guardia-typeof-null}
sintassi: typeof valore === 'object'
cosa: In JavaScript `typeof null` vale `'object'`: il ramo restringe a `object | null`, quindi `null` va escluso a parte.
cerca: typeof null object trappola narrowing oggetto nullo controllo errore classico
livello: base
prova: esegui
vedi: ts.restringi-typeof, ts.restringi-uguaglianza

```ts
function descrivi(valore: string | object | null): string {
  if (typeof valore === 'object') {
    return valore === null ? 'niente' : 'oggetto'
  }
  return valore
}
console.log(descrivi(null), descrivi({}), descrivi('ciao'))
```

```uscita
niente oggetto ciao
```

## Leggere il messaggio di un errore sconosciuto {#guardia-errore}
sintassi: if (errore instanceof Error) { errore.message }
cosa: In `catch` l’errore è `unknown`: `instanceof Error` dà accesso a `message`, ma chi lancia può anche passare un testo o altro.
cerca: catch unknown instanceof Error message errore sconosciuto funzione utility stringa
concetto: errore.messaggio
livello: base
prova: esegui
vedi: ts.use-unknown-catch, ts.restringi-instanceof

```ts
function messaggio(errore: unknown): string {
  if (errore instanceof Error) return errore.message
  if (typeof errore === 'string') return errore
  return 'errore sconosciuto'
}
try {
  JSON.parse('{rotto')
} catch (errore) {
  console.log(messaggio(errore).length > 0, messaggio('x'), messaggio(42))
}
```

```uscita
true x errore sconosciuto
```

## Scrivere una guardia per un array di un tipo {#guardia-array-tipo}
sintassi: valore is string[]
cosa: Combina `Array.isArray` e `every`: se tutti gli elementi passano il controllo, il valore è un array di quel tipo.
cerca: array di stringhe guardia every isArray unknown elenco validare json tipo
livello: medio
prova: esegui
vedi: ts.restringi-array-isarray, ts.guardia-tipo

```ts
function eElencoDiTesti(valore: unknown): valore is string[] {
  return Array.isArray(valore) && valore.every((v) => typeof v === 'string')
}
const dato: unknown = ['a', 'b']
if (eElencoDiTesti(dato)) {
  console.log(dato.map((testo) => testo.toUpperCase()))
}
```

```uscita
[ 'A', 'B' ]
```

## Controllare che un testo sia una chiave valida {#guardia-chiave}
sintassi: function eChiave(k: string): k is keyof typeof oggetto
cosa: Una guardia con `keyof typeof` trasforma un testo qualsiasi in una chiave dell’oggetto, così l’accesso con parentesi quadre compila.
cerca: keyof guardia chiave testo oggetto hasOwn indicizzare TS7053 accesso dinamico
livello: medio
prova: esegui
vedi: ts.keyof, ts.ts7053-indice

`Object.hasOwn` evita le chiavi ereditate come `toString`, che `in` accetterebbe.

```ts
const prezzi = { caffe: 1.2, cornetto: 1.5 }
function eProdotto(chiave: string): chiave is keyof typeof prezzi {
  return Object.hasOwn(prezzi, chiave)
}
function costo(nome: string): number {
  return eProdotto(nome) ? prezzi[nome] : 0
}
console.log(costo('cornetto'), costo('pizza'))
```

```uscita
1.5 0
```

## Scrivere una guardia per un array non vuoto {#guardia-non-vuoto}
sintassi: elenco is [T, ...T[]]
cosa: Una guardia con una tupla garantisce almeno un elemento: dopo il controllo il primo non può essere `undefined`.
cerca: array non vuoto tupla guardia primo elemento length nonempty noUncheckedIndexedAccess
livello: avanzato
prova: esegui
vedi: ts.nouncheckedindexedaccess, ts.tupla

Con `noUncheckedIndexedAccess` attivo, `nomi[0]` fuori dal controllo sarebbe `string | undefined`.

```ts
function nonVuoto<T>(elenco: T[]): elenco is [T, ...T[]] {
  return elenco.length > 0
}
function primo(nomi: string[]): string {
  return nonVuoto(nomi) ? nomi[0] : 'nessuno'
}
console.log(primo(['Anna', 'Marco']), primo([]))
```

```uscita
Anna nessuno
```

## Gestire ogni variante con una tabella di funzioni {#guardia-tabella}
sintassi: { [K in Forma['tipo']]: (forma: Extract<Forma, { tipo: K }>) => number }
cosa: Un oggetto con una funzione per ogni valore di `tipo` sostituisce lo `switch`: se manca una variante, non compila.
cerca: unione discriminata tabella funzioni mappa gestori Extract mapped type esaustivo
livello: avanzato
prova: esegui
vedi: ts.estrai-membro-unione, ts.switch-discriminata, ts.esaustivita-never

La chiamata richiede un’asserzione perché TypeScript non collega `forma.tipo` al gestore giusto.

```ts
type Forma = { tipo: 'cerchio'; raggio: number } | { tipo: 'quadrato'; lato: number }
type Gestori = { [K in Forma['tipo']]: (forma: Extract<Forma, { tipo: K }>) => number }
const area: Gestori = {
  cerchio: (forma) => Math.round(Math.PI * forma.raggio ** 2),
  quadrato: (forma) => forma.lato ** 2,
}
function calcola(forma: Forma): number {
  return (area[forma.tipo] as (f: Forma) => number)(forma)
}
console.log(calcola({ tipo: 'quadrato', lato: 3 }), calcola({ tipo: 'cerchio', raggio: 1 }))
```

```uscita
9 3
```

## Restringere con switch (true) {#guardia-switch-true}
sintassi: switch (true) { case v === null: … }
cosa: Con `switch (true)` ogni `case` è una condizione libera e restringe il tipo nei casi successivi, come una catena di `if`.
cerca: switch true narrowing condizioni catena case booleano restringere 5.3 alternativa if
livello: medio
prova: esegui
vedi: ts.switch-discriminata, ts.restringi-typeof

```ts
function classifica(valore: string | number | null): string {
  switch (true) {
    case valore === null: return 'assente'
    case typeof valore === 'string': return `testo di ${valore.length}`
    default: return `numero ${valore.toFixed(1)}`
  }
}
console.log(classifica(null), classifica('ciao'), classifica(2))
```

```uscita
assente testo di 4 numero 2.0
```

## Restringere attraverso l’accesso opzionale {#guardia-accesso-opzionale}
sintassi: if (utente?.profilo) { utente.profilo }
cosa: Un controllo con `?.` esclude `undefined` dall’intero percorso: nel ramo vero sia `utente` sia `profilo` sono presenti.
cerca: optional chaining narrowing ?. restringe percorso profilo nidificato undefined
livello: base
prova: esegui
vedi: ts.accesso-opzionale, ts.restringi-verita

```ts
interface Utente {
  profilo?: { citta: string }
}
function citta(utente: Utente | undefined): string {
  if (utente?.profilo) return utente.profilo.citta
  return 'sconosciuta'
}
console.log(citta({ profilo: { citta: 'Roma' } }), citta(undefined))
```

```uscita
Roma sconosciuta
```

## Restringere il ramo else di una guardia {#guardia-ramo-else}
sintassi: if (eTesto(v)) { … } else { … }
cosa: Con un predicato di tipo anche il ramo `else` si restringe: il tipo diventa ciò che resta dopo aver tolto quello controllato.
cerca: type predicate else ramo falso restringe esclusione resto unione narrowing
livello: base
prova: esegui
vedi: ts.guardia-tipo, ts.unione

```ts
function eTesto(valore: string | number): valore is string {
  return typeof valore === 'string'
}
function lunghezza(valore: string | number): number {
  if (eTesto(valore)) return valore.length
  return valore * 2
}
console.log(lunghezza('ciao'), lunghezza(21))
```

```uscita
4 42
```

## Mantenere il restringimento dentro una callback {#guardia-callback}
sintassi: const fisso = oggetto.campo
cosa: Il controllo su una proprietà (`opzioni.prefisso`) non entra nelle funzioni interne: copia il valore in una `const` prima della callback.
cerca: callback closure narrowing perso proprietà restringimento funzione interna const copia TS2345
livello: medio
prova: esegui
vedi: ts.restringi-assegnazione, ts.uscita-anticipata

Un parametro, o un `let` non riassegnato dopo la callback, resta ristretto (da TypeScript 5.4): una proprietà no, perché l’oggetto potrebbe cambiare.

```ts
interface Opzioni {
  prefisso?: string
}
function filtra(nomi: string[], opzioni: Opzioni): string[] {
  if (opzioni.prefisso === undefined) return nomi
  const prefisso = opzioni.prefisso
  return nomi.filter((nome) => nome.startsWith(prefisso))
}
console.log(filtra(['Anna', 'Marco', 'Aldo'], { prefisso: 'A' }))
```

```uscita
[ 'Anna', 'Aldo' ]
```

## Togliere null e undefined con != null {#guardia-uguale-null}
sintassi: if (valore != null) { … }
cosa: Con un solo uguale `!= null` è falso sia per `null` sia per `undefined` e lascia passare lo `0` e la stringa vuota.
cerca: != null loose equality null undefined controllo entrambi restringere zero stringa vuota
concetto: variabile.controlla-nullo
livello: base
prova: esegui
vedi: ts.restringi-uguaglianza, ts.restringi-verita

È uno dei pochi casi in cui `==` è accettato: il controllo di verità scarterebbe anche `0` e `''`.

```ts
function lunghezza(testo: string | null | undefined): number {
  if (testo != null) return testo.length
  return 0
}
console.log(lunghezza('Roma'), lunghezza(''), lunghezza(null))
```

```uscita
4 0 0
```
