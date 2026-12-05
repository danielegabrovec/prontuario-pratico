---
argomento: tipi-avanzati
titolo: Tipi avanzati
intro: Tipi che ne costruiscono altri: infer ricorsivi, percorsi di oggetti, tuple, utility di uso comune, varianza e simboli unici.
---

## Scartare le Promise annidate con infer {#infer-promise-ricorsivo}
sintassi: type Scarta<T> = T extends Promise<infer U> ? Scarta<U> : T
cosa: Un tipo condizionale ricorsivo estrae il valore dentro una Promise, anche annidata: è la versione scritta a mano di `Awaited`.
cerca: infer Promise ricorsivo Awaited scartare unwrap tipo condizionale valore interno annidata
livello: medio
prova: esegui
vedi: ts.awaited, ts.infer

```ts
type Scarta<T> = T extends Promise<infer U> ? Scarta<U> : T
type Dentro = Scarta<Promise<Promise<number>>>
const valore: Dentro = 42
console.log(valore + 1)
```

```uscita
43
```

## Ricavare il primo argomento di una funzione {#infer-primo-argomento}
sintassi: F extends (primo: infer P, ...resto: any[]) => any ? P : never
cosa: Con `infer` nella posizione di un parametro si ricava il tipo di un argomento preciso: `Parameters` fa lo stesso per tutti insieme.
cerca: infer parametro funzione primo argomento Parameters tipo condizionale estrarre firma
livello: medio
prova: esegui
vedi: ts.parameters, ts.infer

```ts
type PrimoArgomento<F> = F extends (primo: infer P, ...resto: any[]) => any ? P : never
function ripeti(nome: string, volte: number): string {
  return nome.repeat(volte)
}
const nome: PrimoArgomento<typeof ripeti> = 'Anna'
console.log(nome, ripeti(nome, 2))
```

```uscita
Anna AnnaAnna
```

## Dividere un testo in una tupla con un separatore {#infer-divisione-testo}
sintassi: S extends `${infer A}${D}${infer B}` ? [A, ...Dividi<B, D>] : [S]
cosa: Un tipo ricorsivo spezza un testo letterale in una tupla di parti: come `split`, ma nel sistema dei tipi.
cerca: split tipo template literal ricorsivo tupla dividere stringa separatore infer parsing
livello: avanzato
prova: esegui
vedi: ts.template-infer, ts.tupla-variadica

```ts
type Dividi<S extends string, D extends string> =
  S extends `${infer A}${D}${infer B}` ? [A, ...Dividi<B, D>] : [S]
const parti: Dividi<'a,b,c', ','> = ['a', 'b', 'c']
console.log(parti.length)
```

```uscita
3
```

## Convertire snake_case in camelCase nei tipi {#camel-case-tipo}
sintassi: type CamelCase<S> = S extends `${infer T}_${infer U}` ? … : S
cosa: Con `infer`, `Capitalize` e la ricorsione si trasformano i nomi delle chiavi: utile per adattare i dati di un’API.
cerca: camelCase snake_case template literal Capitalize chiavi API trasformare nomi tipo ricorsivo
livello: medio
prova: esegui
vedi: ts.maiuscole-tipo, ts.mappato-as

```ts
type CamelCase<S extends string> =
  S extends `${infer T}_${infer U}` ? `${T}${Capitalize<CamelCase<U>>}` : S
const chiave: CamelCase<'nome_completo_utente'> = 'nomeCompletoUtente'
console.log(chiave)
```

```uscita
nomeCompletoUtente
```

## Ricavare i percorsi di un oggetto {#percorsi-oggetto}
sintassi: type Percorsi<T> = { [K in keyof T & string]: … }[keyof T & string]
cosa: Un tipo ricorsivo elenca i percorsi con il punto, come `indirizzo.citta`: i nomi sbagliati diventano errori di compilazione.
cerca: percorsi oggetto path dot notation lodash get chiavi annidate tipo ricorsivo template
livello: avanzato
prova: esegui
vedi: ts.tipo-ricorsivo, ts.valore-da-percorso

```ts
type Percorsi<T> = {
  [K in keyof T & string]: T[K] extends object ? K | `${K}.${Percorsi<T[K]>}` : K
}[keyof T & string]
interface Contatto {
  nome: string
  indirizzo: { citta: string; cap: string }
}
const percorso: Percorsi<Contatto> = 'indirizzo.citta'
console.log(percorso)
```

```uscita
indirizzo.citta
```

## Ricavare il tipo del valore a un percorso {#valore-da-percorso}
sintassi: type Valore<T, P extends string> = …
cosa: Dato un oggetto e un percorso con il punto, il tipo scende livello per livello e restituisce il tipo della proprietà trovata.
cerca: percorso valore tipo get path ricorsivo infer indicizzato annidato proprietà profonda
livello: avanzato
prova: esegui
vedi: ts.percorsi-oggetto, ts.tipo-indicizzato

```ts
type Valore<T, P extends string> = P extends `${infer K}.${infer Resto}`
  ? K extends keyof T ? Valore<T[K], Resto> : never
  : P extends keyof T ? T[P] : never
interface Contatto {
  indirizzo: { citta: string }
}
const citta: Valore<Contatto, 'indirizzo.citta'> = 'Roma'
console.log(citta)
```

```uscita
Roma
```

## Separare testa, coda e ultimo di una tupla {#tupla-testa-coda}
sintassi: T extends [infer H, ...infer R] ? H : never
cosa: Con `infer` e il resto di una tupla si separano il primo elemento, il resto o l’ultimo: sono i mattoni per ogni tipo ricorsivo sulle tuple.
cerca: tupla head tail last primo ultimo resto infer variadica elementi estrarre
livello: avanzato
prova: esegui
vedi: ts.tupla-variadica, ts.tupla-inversa

```ts
type Testa<T extends unknown[]> = T extends [infer H, ...unknown[]] ? H : never
type Coda<T extends unknown[]> = T extends [unknown, ...infer R] ? R : []
type Ultimo<T extends unknown[]> = T extends [...unknown[], infer U] ? U : never
type Voce = [string, number, boolean]
const a: Testa<Voce> = 'x'
const b: Coda<Voce> = [1, true]
const c: Ultimo<Voce> = false
console.log(a, b, c)
```

```uscita
x [ 1, true ] false
```

## Invertire una tupla {#tupla-inversa}
sintassi: type Inverti<T> = T extends [infer P, ...infer R] ? [...Inverti<R>, P] : []
cosa: La ricorsione prende il primo elemento e lo mette in fondo al risultato: alla fine la tupla è nell’ordine opposto.
cerca: reverse invertire tupla ricorsione ordine opposto variadica infer tipo
livello: avanzato
prova: esegui
vedi: ts.tupla-testa-coda, ts.tupla-variadica

```ts
type Inverti<T extends unknown[]> = T extends [infer P, ...infer R] ? [...Inverti<R>, P] : []
const invertita: Inverti<[string, number, boolean]> = [true, 1, 'x']
console.log(invertita)
```

```uscita
[ true, 1, 'x' ]
```

## Creare una tupla di lunghezza N {#tupla-lunghezza-n}
sintassi: type TuplaDi<T, N extends number, R extends T[] = []>
cosa: Un tipo ricorsivo accumula elementi fino a raggiungere `N`: `TuplaDi<number, 3>` è `[number, number, number]`.
cerca: tupla lunghezza fissa N elementi ricorsione length vettore rgb coordinate tipo
livello: avanzato
prova: esegui
vedi: ts.tupla, ts.tupla-testa-coda

```ts
type TuplaDi<T, N extends number, R extends T[] = []> =
  R['length'] extends N ? R : TuplaDi<T, N, [...R, T]>
type Rgb = TuplaDi<number, 3>
const colore: Rgb = [255, 128, 0]
console.log(colore.length)
```

```uscita
3
```

## Rendere leggibile un tipo con Semplifica {#semplifica-tipo}
sintassi: type Semplifica<T> = { [K in keyof T]: T[K] } & {}
cosa: Un’intersezione si mostra come `A & B` nei messaggi e nei suggerimenti: Semplifica la «appiattisce» in un unico oggetto.
cerca: Prettify Simplify intersezione appiattire leggibile tooltip tipo oggetto unico mappato
livello: medio
prova: esegui
vedi: ts.intersezione, ts.tipo-mappato

```ts
type Semplifica<T> = { [K in keyof T]: T[K] } & {}
type Anagrafica = { nome: string }
type Contatti = { eta: number }
type Unito = Semplifica<Anagrafica & Contatti>
const persona: Unito = { nome: 'Anna', eta: 34 }
console.log(persona)
```

```uscita
{ nome: 'Anna', eta: 34 }
```

## Richiedere almeno una proprietà {#almeno-uno}
sintassi: type AlmenoUno<T> = …
cosa: Un tipo che accetta oggetti con tutte le proprietà facoltative, ma ne pretende almeno una: `{}` non compila.
cerca: RequireAtLeastOne almeno una proprietà obbligatoria facoltative opzioni email telefono tipo
livello: medio
prova: esegui
vedi: ts.partial, ts.condizionale-distributivo

```ts
type AlmenoUno<T, K extends keyof T = keyof T> =
  K extends keyof T ? Required<Pick<T, K>> & Partial<Omit<T, K>> : never
interface Recapito {
  email?: string
  telefono?: string
}
const a: AlmenoUno<Recapito> = { email: 'anna@example.com' }
const b: AlmenoUno<Recapito> = { telefono: '333 000 0101' }
console.log(a, b)
```

```uscita
{ email: 'anna@example.com' } { telefono: '333 000 0101' }
```

## Rendere le proprietà mutuamente esclusive {#esclusivo-xor}
sintassi: type Esclusivo<T, U> = (T & Senza<U, T>) | (U & Senza<T, U>)
cosa: Con `never` facoltativo sulle chiavi dell’altro tipo, l’oggetto può avere le proprietà di un gruppo o dell’altro, ma non entrambe.
cerca: XOR esclusivo either or mutuamente esclusive proprietà never unione opzioni alternative
livello: avanzato
prova: esegui
vedi: ts.unione, ts.intersezione

```ts
type Senza<T, U> = { [K in Exclude<keyof T, keyof U>]?: never }
type Esclusivo<T, U> = (T & Senza<U, T>) | (U & Senza<T, U>)
type Colore = Esclusivo<{ hex: string }, { rgb: [number, number, number] }>
const a: Colore = { hex: '#f00' }
const b: Colore = { rgb: [255, 0, 0] }
console.log(a, b)
```

```uscita
{ hex: '#f00' } { rgb: [ 255, 0, 0 ] }
```

## Rendere facoltative solo alcune proprietà {#parziale-per-chiavi}
sintassi: type ParzialePer<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>
cosa: `Partial` rende facoltativo tutto; questa utility lo fa solo per le chiavi indicate e lascia obbligatorie le altre.
cerca: PartialBy Partial alcune proprietà facoltative Omit Pick bozza utility personalizzata chiavi
livello: medio
prova: esegui
vedi: ts.partial, ts.combinare-utility

```ts
type ParzialePer<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>
interface Contatto {
  nome: string
  email: string
  eta: number
}
const bozza: ParzialePer<Contatto, 'email' | 'eta'> = { nome: 'Marco' }
console.log(bozza)
```

```uscita
{ nome: 'Marco' }
```

## Sostituire il tipo di alcune proprietà {#sovrascrivi-tipo}
sintassi: type Sovrascrivi<T, U> = Omit<T, keyof U> & U
cosa: Toglie da `T` le chiavi presenti in `U` e le riaggiunge con il nuovo tipo: utile per adattare un modello ai dati ricevuti.
cerca: Overwrite sostituire tipo proprietà Omit sovrascrivere campo modificare tipo chiave override
livello: medio
prova: esegui
vedi: ts.omit, ts.intersezione

```ts
type Sovrascrivi<T, U> = Omit<T, keyof U> & U
interface Utente {
  id: number
  nome: string
}
const utente: Sovrascrivi<Utente, { id: string }> = { id: 'u-1', nome: 'Anna' }
console.log(utente.id.toUpperCase())
```

```uscita
U-1
```

## Impedire la distribuzione con [T] {#condizionale-non-distributivo}
sintassi: [T] extends [U] ? A : B
cosa: Racchiudere `T` in una tupla fa valutare l’unione intera in un colpo solo, invece di un membro alla volta.
cerca: distributive conditional non distributivo tupla [T] extends [U] unione never evitare
livello: medio
prova: esegui
vedi: ts.condizionale-distributivo, ts.tipo-condizionale

```ts
type Distribuito<T> = T extends string ? 'testo' : 'altro'
type Unico<T> = [T] extends [string] ? 'testo' : 'altro'
const d: Distribuito<string | number> = 'testo'
const u: Unico<string | number> = 'altro'
console.log(d, u)
```

```uscita
testo altro
```

## Riconoscere never e any nei tipi {#tipo-never-any}
sintassi: [T] extends [never] · 0 extends 1 & T
cosa: Due controlli di tipo identificano `never` e `any`, che con un condizionale normale darebbero risultati sorprendenti.
cerca: IsNever IsAny never any controllo condizionale tipo vuoto
livello: avanzato
prova: esegui
vedi: ts.condizionale-non-distributivo, ts.tipo-uguale

```ts
type EVuoto<T> = [T] extends [never] ? true : false
type EAny<T> = 0 extends 1 & T ? true : false
const a: EVuoto<never> = true
const b: EVuoto<string> = false
const c: EAny<any> = true
const d: EAny<unknown> = false
console.log(a, b, c, d)
```

```uscita
true false true false
```

## Marcare un tipo con unique symbol {#unique-symbol}
sintassi: declare const marca: unique symbol
cosa: Un simbolo di tipo `unique symbol` è distinto da ogni altro: come chiave di una proprietà marca un tipo in modo che nessun oggetto lo imiti per caso.
cerca: unique symbol simbolo unico marca brand nominale tipo opaco declare
livello: medio
prova: esegui
vedi: ts.branded, ts.branded-costruttore

```ts
declare const marcaEuro: unique symbol
type Euro = number & { readonly [marcaEuro]: true }
const euro = (n: number) => n as Euro
function incassa(importo: Euro): string {
  return `incasso ${importo}`
}
console.log(incassa(euro(5)))
```

```uscita
incasso 5
```

## Annotare la varianza con in e out {#varianza-in-out}
sintassi: interface Lettore<out T> · interface Scrittore<in T>
cosa: `out` dichiara che `T` compare solo in uscita e `in` solo in ingresso: il compilatore controlla la dichiarazione e confronta i tipi più in fretta.
cerca: varianza variance in out covarianza controvarianza generico annotazione TypeScript 4.7 assegnabilità
livello: avanzato
prova: esegui
vedi: ts.interfaccia-generica, ts.void-callback

```ts
interface Lettore<out T> { leggi(): T }
interface Scrittore<in T> { scrivi(valore: T): void }
const lettoreTesto: Lettore<string> = { leggi: () => 'ciao' }
const lettoreGenerico: Lettore<string | number> = lettoreTesto
const scrittoreGenerico: Scrittore<string | number> = { scrivi: (v) => console.log(v) }
const scrittoreTesto: Scrittore<string> = scrittoreGenerico
scrittoreTesto.scrivi(String(lettoreGenerico.leggi()))
```

```uscita
ciao
```

## Dare un this agli oggetti con ThisType {#this-type-utility}
sintassi: metodi: M & ThisType<D & M>
cosa: `ThisType<T>` dice che dentro i metodi di un oggetto letterale `this` ha il tipo `T`: così funzionano le API in stile Vue, con dati e metodi separati.
cerca: ThisType noImplicitThis this oggetto letterale metodi dati Vue opzioni contesto utility
livello: avanzato
prova: esegui
vedi: ts.this-tipo, ts.this-polimorfico

Serve `noImplicitThis`, attivo con `strict`.

```ts
type Opzioni<D, M> = { dati: D; metodi: M & ThisType<D & M> }
function crea<D, M>(opzioni: Opzioni<D, M>): D & M {
  return { ...opzioni.dati, ...opzioni.metodi }
}
const contatore = crea({
  dati: { totale: 0 },
  metodi: {
    aggiungi(n: number) {
      this.totale += n
      return this.totale
    },
  },
})
console.log(contatore.aggiungi(5))
```

```uscita
5
```

## Fissare i tipi di una funzione generica {#istanza-espressione}
sintassi: const f = funzione<string> · typeof funzione<string>
cosa: Un’espressione di istanziazione applica i parametri di tipo a una funzione senza chiamarla: ne ricavi una versione specializzata o il suo tipo di ritorno.
cerca: instantiation expression funzione generica specializzare typeof f<string> TypeScript 4.7 ReturnType
livello: medio
prova: esegui
vedi: ts.generico-funzione, ts.returntype

```ts
function incapsula<T>(valore: T): { valore: T } {
  return { valore }
}
const incapsulaTesto = incapsula<string>
type RisultatoTesto = ReturnType<typeof incapsula<string>>
const risultato: RisultatoTesto = incapsulaTesto('Anna')
console.log(risultato.valore.toUpperCase())
```

```uscita
ANNA
```

## Ricavare le chiavi che sono metodi {#chiavi-metodi}
sintassi: { [K in keyof T]: T[K] extends (...args: never[]) => unknown ? K : never }[keyof T]
cosa: Un tipo mappato tiene solo le chiavi i cui valori sono funzioni e le riunisce in un’unione: serve per interfacce e proxy.
cerca: chiavi metodi funzioni keyof filtrare mappato extends function nomi dei metodi classe
livello: medio
prova: esegui
vedi: ts.mappato-filtra-chiavi, ts.keyof

```ts
type ChiaviMetodi<T> = {
  [K in keyof T]: T[K] extends (...args: never[]) => unknown ? K : never
}[keyof T]
class Rubrica {
  nome = 'rubrica'
  aggiungi() {}
  cerca() {}
}
const metodo: ChiaviMetodi<Rubrica> = 'cerca'
console.log(metodo)
```

```uscita
cerca
```

## Applicare un tipo mappato a una tupla {#mappato-tupla}
sintassi: { [K in keyof T]: Trasformazione<T[K]> }
cosa: Applicato a una tupla, un tipo mappato conserva la lunghezza e la posizione: trasforma ogni elemento senza trasformare l’array in un oggetto.
cerca: mapped type tupla homomorphic keyof elementi trasformare posizioni array lunghezza mappato
livello: medio
prova: esegui
vedi: ts.tipo-mappato, ts.tupla

```ts
type ConUndefined<T extends unknown[]> = { [K in keyof T]: T[K] | undefined }
const riga: ConUndefined<[string, number]> = ['Anna', undefined]
console.log(riga)
```

```uscita
[ 'Anna', undefined ]
```

## Suggerire valori ma accettare qualsiasi testo {#letterali-con-suggerimenti}
sintassi: type Colore = 'rosso' | 'verde' | (string & {})
cosa: Con `string & {}` nell’unione l’editor suggerisce i valori letterali e il tipo accetta comunque ogni testo: con `string` semplice l’unione si fonderebbe in `string`.
cerca: string & {} LiteralUnion autocomplete suggerimenti completamento unione aperta testo libero
livello: medio
prova: esegui
vedi: ts.unione-letterali, ts.letterale-modello

Il compilatore non controlla la forma del testo libero: se serve, usa un tipo con modello come `#${string}`.

```ts
type Colore = 'rosso' | 'verde' | (string & {})
function dipingi(colore: Colore): string {
  return `pennello ${colore}`
}
console.log(dipingi('rosso'), dipingi('#ff8800'))
```

```uscita
pennello rosso pennello #ff8800
```
