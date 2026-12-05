---
argomento: avanzati
titolo: Tipi avanzati
intro: Tipi condizionali, infer, tipi mappati, template literal, tipi ricorsivi e branded types.
---

## Scegliere un tipo con una condizione {#tipo-condizionale}
sintassi: T extends U ? Se : Altrimenti
cosa: Un tipo condizionale sceglie fra due tipi in base a una relazione tra tipi, come un `if` valutato dal compilatore.
cerca: conditional type extends ternario tipo condizionale condizione tipi ramo ?:
livello: medio
prova: esegui
ex: pl:typescript/ts-rif-generici-e-trasformazioni#8
vedi: ts.condizionale-distributivo, ts.infer

Si possono annidare come i ternari: si legge da sinistra a destra.

```ts
type TipoDi<T> = T extends string ? 'testo' : T extends number ? 'numero' : 'altro'
const a: TipoDi<string> = 'testo'
const b: TipoDi<number> = 'numero'
const c: TipoDi<boolean> = 'altro'
console.log(a, b, c)
```

```uscita
testo numero altro
```

## Capire i tipi condizionali distributivi {#condizionale-distributivo}
sintassi: T extends U ? X : Y · [T] extends [U] ? X : Y
cosa: Con un `T` nudo a sinistra di `extends`, il tipo si applica a ogni membro di un’unione; racchiuso tra `[ ]` si valuta una volta sola.
cerca: distributivo distributive conditional unione membri never [T] extends distribuzione
livello: avanzato
prova: esegui
vedi: ts.tipo-condizionale, ts.omit-unione

```ts
type InArray<T> = T extends unknown ? T[] : never
type InUnArray<T> = [T] extends [unknown] ? T[] : never
const distribuito: InArray<string | number> = ['a']
const unico: InUnArray<string | number> = ['a', 1]
console.log(distribuito, unico)
```

```uscita
[ 'a' ] [ 'a', 1 ]
```

## Ricavare un tipo con infer {#infer}
sintassi: T extends (…) => infer R ? R : never
cosa: `infer` dà un nome a una parte del tipo che il compilatore scopre confrontandolo: qui il tipo restituito da una funzione.
cerca: infer inferire estrarre tipo condizionale ricavare ritorno ReturnType parte nome
livello: medio
prova: esegui
ex: pl:typescript/ts-rif-generici-e-trasformazioni#9
vedi: ts.returntype, ts.infer-array-elemento

`ReturnType` è scritto proprio così.

```ts
type Risultato<F> = F extends (...args: never[]) => infer R ? R : never
function somma(a: number, b: number) {
  return a + b
}
const totale: Risultato<typeof somma> = somma(2, 3)
console.log(totale)
```

```uscita
5
```

## Estrarre il tipo degli elementi di un array {#infer-array-elemento}
sintassi: T extends readonly (infer U)[] ? U : T
cosa: Se `T` è un array, `U` è il tipo dei suoi elementi; altrimenti il tipo resta quello di partenza.
cerca: infer array elemento unwrap estrarre tipo elementi readonly lista condizionale
livello: avanzato
prova: esegui
vedi: ts.infer, ts.indice-numero

Per gli array esiste anche la scorciatoia `T[number]`.

```ts
type Elemento<T> = T extends readonly (infer U)[] ? U : T
const nomi = ['Anna', 'Marco']
const primo: Elemento<typeof nomi> = nomi[0]
const unico: Elemento<number> = 5
console.log(primo, unico)
```

```uscita
Anna 5
```

## Limitare ciò che infer può ricavare {#infer-vincolo}
sintassi: infer U extends Tipo
cosa: Un vincolo su `infer` accetta il confronto solo se il pezzo ricavato è del tipo richiesto; altrimenti vince il ramo `else`.
cerca: infer extends vincolo tupla primo elemento condizionale ricavare tipo specifico
livello: avanzato
prova: esegui
da: TypeScript 4.7
vedi: ts.infer

```ts
type PrimoTesto<T> = T extends [infer P extends string, ...unknown[]] ? P : 'nessuno'
const ok: PrimoTesto<['Anna', 34]> = 'Anna'
const no: PrimoTesto<[number, string]> = 'nessuno'
console.log(ok, no)
```

```uscita
Anna nessuno
```

## Costruire un tipo da un altro con un tipo mappato {#tipo-mappato}
sintassi: { [K in keyof T]: Nuovo }
cosa: Un tipo mappato scorre le chiavi di un tipo e ne costruisce un altro, cambiando il tipo di ogni proprietà.
cerca: mapped type keyof in K mappato trasformare proprietà tipo derivato scorrere chiavi
livello: medio
prova: esegui
ex: pl:typescript/ts-rif-generici-e-trasformazioni#7
vedi: ts.keyof, ts.mappato-modificatori

`Partial`, `Pick` e `Record` sono tipi mappati.

```ts
interface Contatto {
  nome: string
  eta: number
}
type Colonne<T> = { [K in keyof T]: T[K][] }
const tabella: Colonne<Contatto> = { nome: ['Anna', 'Marco'], eta: [34, 41] }
console.log(tabella)
```

```uscita
{ nome: [ 'Anna', 'Marco' ], eta: [ 34, 41 ] }
```

## Aggiungere o togliere readonly e ? {#mappato-modificatori}
sintassi: { -readonly [K in keyof T]-?: T[K] }
cosa: Con `-` togli un modificatore e con `+` lo aggiungi: qui il tipo diventa modificabile e senza proprietà facoltative.
cerca: -readonly -? +readonly modificatori mappati rimuovere readonly opzionale Mutable
livello: avanzato
prova: esegui
vedi: ts.tipo-mappato, ts.required

```ts
interface Contatto {
  readonly id: number
  nome?: string
}
type Modificabile<T> = { -readonly [K in keyof T]-?: T[K] }
const c: Modificabile<Contatto> = { id: 1, nome: 'Anna' }
c.id = 2
console.log(c)
```

```uscita
{ id: 2, nome: 'Anna' }
```

## Rinominare le chiavi in un tipo mappato {#mappato-as}
sintassi: { [K in keyof T as NuovaChiave]: T[K] }
cosa: La clausola `as` cambia il nome di ogni chiave, spesso con un template literal, mantenendo il tipo del valore.
cerca: key remapping as rinominare chiavi tipo mappato prefisso template string & K
livello: avanzato
prova: esegui
da: TypeScript 4.1
vedi: ts.tipo-mappato, ts.template-literal

`string & K` serve perché le chiavi possono anche essere numeri o simboli.

```ts
interface Contatto {
  nome: string
  eta: number
}
type Prefisso<T> = { [K in keyof T as `contatto_${string & K}`]: T[K] }
const c: Prefisso<Contatto> = { contatto_nome: 'Anna', contatto_eta: 34 }
console.log(c)
```

```uscita
{ contatto_nome: 'Anna', contatto_eta: 34 }
```

## Tenere solo le proprietà di un certo tipo {#mappato-filtra-chiavi}
sintassi: { [K in keyof T as T[K] extends X ? K : never]: T[K] }
cosa: Se `as` produce `never`, la chiave sparisce: così filtri le proprietà in base al tipo del loro valore.
cerca: filtrare chiavi per tipo valore never as mappato selezionare proprietà solo stringhe
livello: avanzato
prova: esegui
vedi: ts.mappato-as, ts.pick

```ts
interface Contatto {
  nome: string
  eta: number
  email: string
}
type SoloTesto<T> = { [K in keyof T as T[K] extends string ? K : never]: T[K] }
const t: SoloTesto<Contatto> = { nome: 'Anna', email: 'anna@example.com' }
console.log(t)
```

```uscita
{ nome: 'Anna', email: 'anna@example.com' }
```

## Descrivere testi con un template literal type {#template-literal}
sintassi: type Nome = `prefisso-${string}`
cosa: Un template literal type descrive i testi che seguono un modello: una parte fissa e una variabile.
cerca: template literal type stringa modello pattern prefisso ${string} testo vincolato
livello: medio
prova: esegui
da: TypeScript 4.1
vedi: ts.template-unione, ts.maiuscole-tipo

```ts
type Evento = `evento-${string}`
type Misura = `${number}px`
const e: Evento = 'evento-avvio'
const m: Misura = '16px'
console.log(e, m)
```

```uscita
evento-avvio 16px
```

## Combinare più unioni di testi {#template-unione}
sintassi: type T = `${A}-${B}`
cosa: Con unioni dentro il template ottieni tutte le combinazioni: due valori per due valori danno quattro testi.
cerca: template literal unione combinazioni prodotto cartesiano testi classi css varianti
livello: avanzato
prova: esegui
vedi: ts.template-literal, ts.unione-letterali

```ts
type Lato = 'alto' | 'basso'
type Colore = 'rosso' | 'blu'
type Classe = `${Lato}-${Colore}`
const classi: Classe[] = ['alto-rosso', 'alto-blu', 'basso-rosso', 'basso-blu']
console.log(classi.length)
```

```uscita
4
```

## Creare nomi di metodi da nomi di proprietà {#getter-tipi}
sintassi: { [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K] }
cosa: Un tipo mappato con `as` e `Capitalize` costruisce da una forma i suoi getter: `nome` diventa `getNome`.
cerca: getter generati Capitalize mappato as template nomi metodi get set proprietà
livello: avanzato
prova: esegui
vedi: ts.mappato-as, ts.maiuscole-tipo

```ts
interface Contatto {
  nome: string
  eta: number
}
type Getter<T> = { [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K] }
const g: Getter<Contatto> = { getNome: () => 'Anna', getEta: () => 34 }
console.log(g.getNome(), g.getEta())
```

```uscita
Anna 34
```

## Spezzare un testo nel tipo con infer {#template-infer}
sintassi: T extends `${infer A}@${infer B}` ? [A, B] : never
cosa: `infer` dentro un template literal divide un tipo testo in parti, come una piccola espressione regolare per i tipi.
cerca: infer template literal dividere split parsing tipo testo email separatore parti
livello: avanzato
prova: esegui
vedi: ts.template-literal, ts.infer, ts.infer-divisione-testo

```ts
type Parti<T> = T extends `${infer Nome}@${infer Dominio}` ? [Nome, Dominio] : never
const parti: Parti<'anna@example.com'> = ['anna', 'example.com']
console.log(parti)
```

```uscita
[ 'anna', 'example.com' ]
```

## Scrivere un tipo ricorsivo {#tipo-ricorsivo}
sintassi: type Nome = … | Nome[] | { [k: string]: Nome }
cosa: Un alias può richiamare se stesso: è il modo di descrivere strutture annidate di profondità qualsiasi, come il JSON.
cerca: ricorsivo recursive type ricorsione json albero annidato alias riferimento se stesso
livello: medio
prova: esegui
vedi: ts.ricorsione-tipata, ts.deep-readonly

```ts
type Json = string | number | boolean | null | Json[] | { [chiave: string]: Json }
const dati: Json = {
  nome: 'Anna',
  tag: ['famiglia', 'amici'],
  extra: { attivo: true },
}
console.log(JSON.stringify(dati))
```

```uscita
{"nome":"Anna","tag":["famiglia","amici"],"extra":{"attivo":true}}
```

## Rendere readonly anche gli oggetti annidati {#deep-readonly}
sintassi: type Profondo<T> = { readonly [K in keyof T]: Profondo<T[K]> }
cosa: Un tipo mappato ricorsivo applica `readonly` a ogni livello, mentre `Readonly<T>` si ferma al primo.
cerca: DeepReadonly readonly profondo ricorsivo annidato immutabile congelato mappato ricorsione
livello: avanzato
prova: esegui
vedi: ts.readonly-tipo, ts.tipo-ricorsivo

Scrivere `c.server.porta = 1` è un errore. Il vincolo esiste solo per il compilatore: per bloccare l’oggetto a runtime serve `Object.freeze`.

```ts
type Profondo<T> = { readonly [K in keyof T]: Profondo<T[K]> }
interface Config {
  server: { porta: number; host: string }
  tag: string[]
}
const c: Profondo<Config> = { server: { porta: 80, host: 'localhost' }, tag: ['a'] }
console.log(c.server.porta, c.tag)
```

```uscita
80 [ 'a' ]
```

## Distinguere tipi con la stessa forma: branded type {#branded}
sintassi: type Marcato = number & { readonly __marca: 'Nome' }
cosa: Aggiungi al tipo una «marca» finta: due identificatori con la stessa forma, come `IdUtente` e `IdOrdine`, diventano tipi diversi e non si scambiano per errore.
cerca: branded type nominal opaque marca tipo nominale id distinguere identificatori
livello: avanzato
prova: esegui
vedi: ts.branded-costruttore, ts.unique-symbol, ts.intersezione

La marca non esiste a runtime: è solo un’etichetta per il compilatore. `cercaUtente(ordine)` è un errore di compilazione; per creare il valore solo dopo un controllo usa un costruttore con validazione.

```ts
type IdUtente = number & { readonly __marca: 'IdUtente' }
type IdOrdine = number & { readonly __marca: 'IdOrdine' }
const utente = 7 as IdUtente
const ordine = 7 as IdOrdine
function cercaUtente(id: IdUtente): string {
  return `utente ${id}`
}
console.log(cercaUtente(utente), ordine + 1)
```

```uscita
utente 7 8
```

## Trasformare un’unione in intersezione {#unione-in-intersezione}
sintassi: UnioneInIntersezione<A | B> → A & B
cosa: Un classico trucco con `infer` in posizione controvariante: dalle unioni di oggetti ricava un oggetto con tutte le proprietà.
cerca: UnionToIntersection unione intersezione controvarianza infer trucco funzione parametro
livello: avanzato
prova: esegui
vedi: ts.intersezione, ts.infer

```ts
type UnioneInIntersezione<U> =
  (U extends unknown ? (x: U) => void : never) extends (x: infer I) => void ? I : never
type Entrambi = UnioneInIntersezione<{ a: 1 } | { b: 2 }>
const e: Entrambi = { a: 1, b: 2 }
console.log(e)
```

```uscita
{ a: 1, b: 2 }
```

## Unire due tuple di lunghezza qualsiasi {#tupla-variadica}
sintassi: type Unisci<A extends unknown[], B extends unknown[]> = [...A, ...B]
cosa: Le tuple variadiche usano lo spread nei tipi: la tupla risultante conserva il tipo e la posizione di ogni elemento.
cerca: variadic tuple tupla variadica spread ...T concatenare tuple tipi posizionali
livello: avanzato
prova: esegui
da: TypeScript 4.0
vedi: ts.tupla, ts.const-generico

```ts
function unisci<A extends unknown[], B extends unknown[]>(a: [...A], b: [...B]): [...A, ...B] {
  return [...a, ...b]
}
const risultato: [string, number, boolean] = unisci(['Anna', 34], [true])
console.log(risultato)
```

```uscita
[ 'Anna', 34, true ]
```

## Ricavare chiavi e valori di un as const come tipi {#keyof-typeof}
sintassi: keyof typeof oggetto · (typeof oggetto)[Chiave]
cosa: Con `keyof typeof` ottieni le chiavi di un oggetto `as const` e con `(typeof o)[Chiave]` i suoi valori: l’elenco resta in un solo posto.
cerca: keyof typeof chiavi oggetto as const unione valori enum alternativa mappa codici
livello: medio
prova: esegui
vedi: ts.keyof, ts.as-const, ts.ricetta-chiavi-oggetto, ts.ricetta-enum-unione

```ts
const stati = { nuovo: 'N', aperto: 'A', chiuso: 'C' } as const
type Stato = keyof typeof stati
type Codice = (typeof stati)[Stato]
const stato: Stato = 'aperto'
const codice: Codice = stati[stato]
console.log(stato, codice)
```

```uscita
aperto A
```

## Concatenare i metodi con il tipo this {#this-polimorfico}
sintassi: metodo(): this
cosa: Un metodo che restituisce `this` ha il tipo della sottoclasse su cui è chiamato: la catena non perde i metodi aggiunti dopo.
cerca: this polimorfico fluent interface builder concatenare metodi catena sottoclasse return this
livello: avanzato
prova: esegui
vedi: ts.extends-classe, ts.this-tipo

```ts
class Costruttore {
  parti: string[] = []
  aggiungi(testo: string): this {
    this.parti.push(testo)
    return this
  }
}
class Sql extends Costruttore {
  da(tabella: string): this {
    return this.aggiungi(`FROM ${tabella}`)
  }
}
console.log(new Sql().aggiungi('SELECT *').da('contatti').parti.join(' '))
```

```uscita
SELECT * FROM contatti
```

## Costruire un’unione di oggetti da una mappa {#unione-da-mappa}
sintassi: { [K in keyof M]: { tipo: K } & M[K] }[keyof M]
cosa: Da una mappa «nome evento → dati» ottieni l’unione discriminata, senza riscrivere a mano ogni caso.
cerca: unione discriminata mappa eventi tipo mappato indicizzato keyof generare union eventi
livello: avanzato
prova: esegui
vedi: ts.unione-discriminata, ts.tipo-mappato

```ts
interface Eventi {
  click: { x: number }
  tasto: { codice: string }
}
type Evento = { [K in keyof Eventi]: { tipo: K } & Eventi[K] }[keyof Eventi]
const e: Evento = { tipo: 'click', x: 5 }
const f: Evento = { tipo: 'tasto', codice: 'Enter' }
console.log(e, f)
```

```uscita
{ tipo: 'click', x: 5 } { tipo: 'tasto', codice: 'Enter' }
```

## Controllare che due tipi siano uguali {#tipo-uguale}
sintassi: type Uguali<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false
cosa: Un tipo di test dà `true` solo se i due tipi sono identici: serve a verificare i propri tipi, come un test unitario.
cerca: Equal uguaglianza tipi test type-level expect verificare tipo identico utility type testing
livello: avanzato
prova: esegui
vedi: ts.tipo-condizionale

Se il risultato è `false` e lo assegni a `true`, la riga non compila.

```ts
type Uguali<A, B> =
  (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false
const si: Uguali<{ a: 1 }, { a: 1 }> = true
const no: Uguali<string, 'x'> = false
console.log(si, no)
```

```uscita
true false
```
