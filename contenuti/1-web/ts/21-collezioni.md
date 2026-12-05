---
argomento: collezioni
titolo: Array, tuple, Map e Set tipizzati
intro: Le collezioni con i tipi: array e tuple, versioni di sola lettura, Map e Set, firme di indice, i metodi di Object, generatori e iterabili.
---

## Scrivere un array di unioni con le parentesi {#array-unione-parentesi}
sintassi: (string | number)[] · Array<string | number>
cosa: `(string | number)[]` è un array di elementi misti; `string | number[]` è invece un testo oppure un array di numeri.
cerca: array unione parentesi Array<T> elementi misti precedenza sintassi tipo lista
livello: base
prova: esegui
vedi: ts.array-tipo, ts.unione

```ts
const misti: (string | number)[] = ['a', 1, 'b']
const alternativa: Array<string | number> = [2, 'c']
const unoOAltro: string | number[] = [1, 2]
console.log(misti.length, alternativa.length, unoOAltro)
```

```uscita
3 2 [ 1, 2 ]
```

## Dichiarare tuple con elementi di resto {#tupla-resto}
sintassi: type Riga = [nome: string, ...voti: number[]]
cosa: Una tupla può iniziare con elementi fissi e finire con un resto di lunghezza libera: utile per righe di tabella e parametri.
cerca: tuple rest resto elementi variabili lunghezza ...number[] riga destrutturare
livello: medio
prova: esegui
vedi: ts.tupla-etichette, ts.parametri-rest

```ts
type Riga = [nome: string, ...voti: number[]]
const riga: Riga = ['Anna', 8, 7, 9]
const [nome, ...voti] = riga
console.log(nome, voti.reduce((a, b) => a + b, 0) / voti.length)
```

```uscita
Anna 8
```

## Accettare ogni array con un parametro readonly {#readonlyarray-parametro}
sintassi: function f(valori: readonly number[])
cosa: Un parametro `readonly` accetta sia array modificabili sia di sola lettura e promette di non toccarli; il contrario non vale.
cerca: readonly parametro array sola lettura accettare immutabile funzione promessa non modificare
livello: base
prova: esegui
vedi: ts.array-sola-lettura, ts.tupla-readonly

Un parametro `number[]` rifiuta un array `readonly`: dichiarare `readonly` è la scelta più flessibile per chi chiama.

```ts
function somma(valori: readonly number[]): number {
  return valori.reduce((totale, valore) => totale + valore, 0)
}
const modificabile = [1, 2, 3]
const bloccato: readonly number[] = [4, 5]
console.log(somma(modificabile), somma(bloccato))
```

```uscita
6 9
```

## Usare Map e Set di sola lettura {#readonlymap-set}
sintassi: ReadonlyMap<K, V> · ReadonlySet<T>
cosa: Le interfacce di sola lettura espongono `get`, `has` e i cicli, ma non `set`, `add` o `delete`: ideali per esporre dati interni senza permetterne la modifica.
cerca: ReadonlyMap ReadonlySet sola lettura immutabile Map Set esporre getter tipi
livello: medio
prova: esegui
vedi: ts.array-sola-lettura, ts.mappa-tipata

```ts
const prezzi: ReadonlyMap<string, number> = new Map([['caffe', 1.2], ['cornetto', 1.5]])
const tag: ReadonlySet<string> = new Set(['dolce', 'caldo'])
console.log(prezzi.get('caffe'), tag.has('dolce'))
```

```uscita
1.2 true
```

## Scegliere tra Record e Map {#record-o-map}
sintassi: Record<string, T> · Map<K, V>
cosa: `Record` descrive oggetti semplici e dati JSON; `Map` serve per chiavi dinamiche, chiavi che non sono testi, `size` e ordine di inserimento.
cerca: Record Map differenza scegliere oggetto dizionario chiavi dinamiche size JSON quando usare
livello: base
prova: esegui
vedi: ts.record, ts.mappa-tipata

`Map` non si converte in JSON da sola: serve `Object.fromEntries`.

```ts
const comeRecord: Record<string, number> = { anna: 1 }
const comeMappa = new Map<string, number>([['anna', 1]])
comeRecord['marco'] = 2
comeMappa.set('marco', 2)
console.log(Object.keys(comeRecord).length, comeMappa.size)
```

```uscita
2 2
```

## Usare una Map con i tipi di chiave e valore {#mappa-tipata}
sintassi: new Map<K, V>()
cosa: Con i parametri di tipo `get` restituisce `V | undefined` e le coppie dei cicli sono tipizzate: va gestito il caso della chiave assente.
cerca: Map generica get undefined set has chiave valore for of destrutturare coppie
livello: base
prova: esegui
vedi: ts.record, ts.record-o-map

```ts
const rubrica = new Map<string, { email: string }>()
rubrica.set('Anna', { email: 'anna@example.com' })
const trovato = rubrica.get('Anna')
console.log(trovato?.email)
for (const [nome, { email }] of rubrica) console.log(nome, email)
```

```uscita
anna@example.com
Anna anna@example.com
```

## Fare unione e intersezione con i metodi di Set {#set-operazioni}
sintassi: a.union(b) · a.intersection(b) · a.difference(b)
cosa: I `Set` hanno metodi per unione, intersezione e differenza: restituiscono un nuovo `Set<T>` senza trasformarli in array.
cerca: Set union intersection difference symmetricDifference isSubsetOf insiemi operazioni ES2025
concetto: insieme.unione
livello: medio
prova: esegui
vedi: ts.lib, ts.mappa-tipata

Servono Node 22 o successivo e `lib` con `es2025` o `esnext`.

```ts
const a = new Set([1, 2, 3])
const b = new Set([3, 4])
console.log(a.union(b), a.intersection(b), a.difference(b))
```

```uscita
Set(4) { 1, 2, 3, 4 } Set(1) { 3 } Set(2) { 1, 2 }
```

## Unire una firma di indice a proprietà note {#firma-indice-note}
sintassi: { [chiave: string]: number; totale: number }
cosa: In un tipo con firma di indice le proprietà con nome devono avere un tipo compatibile con il valore della firma.
cerca: firma di indice index signature proprietà note compatibile TS2411 dizionario campi
livello: medio
prova: esegui
vedi: ts.firma-indice, ts.ts4111-firma-indice

Con `nome: string` accanto a `[k: string]: number` il compilatore dà errore: il tipo del campo non rientra nella firma.

```ts
interface Punteggi {
  [giocatore: string]: number
  totale: number
}
const p: Punteggi = { anna: 3, marco: 5, totale: 8 }
console.log(p.anna, p['totale'])
```

```uscita
3 8
```

## Leggere un elemento che può mancare {#elemento-puo-mancare}
sintassi: const x: T | undefined = elenco[indice]
cosa: Fuori misura un array restituisce `undefined`, ma il tipo dice `T` (salvo `noUncheckedIndexedAccess`): dichiarare `| undefined` rende onesto il codice.
cerca: indice fuori misura undefined array elemento mancante accesso noUncheckedIndexedAccess controllo
concetto: lista.leggi
livello: base
prova: esegui
vedi: ts.nouncheckedindexedaccess, ts.accesso-opzionale

```ts
const nomi = ['Anna', 'Marco']
const terzo: string | undefined = nomi[2]
console.log(terzo?.toUpperCase() ?? 'assente')
```

```uscita
assente
```

## Leggere dalla fine con at {#array-at}
sintassi: elenco.at(-1)
cosa: `at` accetta indici negativi e restituisce sempre `T | undefined`: è il modo più sicuro per leggere l’ultimo elemento.
cerca: at indice negativo ultimo elemento array last undefined penultimo ES2022
concetto: lista.ultimo
livello: base
prova: esegui
vedi: ts.elemento-puo-mancare, ts.accesso-opzionale

```ts
const nomi = ['Anna', 'Marco', 'Giulia']
const ultimo = nomi.at(-1)
console.log(ultimo?.toUpperCase(), nomi.at(10))
```

```uscita
GIULIA undefined
```

## Tipizzare le chiavi di Object.keys {#chiavi-tipate}
sintassi: Object.keys(oggetto) as Array<keyof typeof oggetto>
cosa: `Object.keys` dà `string[]` perché un oggetto può avere più chiavi di quelle dichiarate: il cast a `keyof` è corretto solo se sai che non ce ne sono altre.
cerca: Object.keys string[] keyof cast chiavi oggetto tipate TS7053 iterare oggetto
concetto: mappa.chiavi
livello: base
prova: esegui
vedi: ts.scorrere-oggetto, ts.entries-tipate, ts.keyof, ts.ricetta-chiavi-oggetto

```ts
const prezzi = { caffe: 1.2, cornetto: 1.5 }
const chiavi = Object.keys(prezzi) as Array<keyof typeof prezzi>
for (const chiave of chiavi) {
  console.log(chiave, prezzi[chiave].toFixed(2))
}
```

```uscita
caffe 1.20
cornetto 1.50
```

## Scrivere una funzione entries con chiavi tipate {#entries-tipate}
sintassi: function voci<T extends object>(o: T): [keyof T, T[keyof T]][]
cosa: Un piccolo helper restituisce le coppie con il tipo delle chiavi e dei valori dell’oggetto, al posto di `[string, any]`.
cerca: Object.entries tipate helper keyof coppie chiave valore generico iterare oggetto tipo
livello: avanzato
prova: esegui
vedi: ts.chiavi-tipate, ts.tipo-indicizzato

```ts
function voci<T extends object>(oggetto: T): [keyof T, T[keyof T]][] {
  return Object.entries(oggetto) as [keyof T, T[keyof T]][]
}
const stock = { mele: 3, pere: 0 }
for (const [nome, quantita] of voci(stock)) {
  console.log(nome, quantita)
}
```

```uscita
mele 3
pere 0
```

## Trasformare un oggetto con fromEntries {#fromentries-tipo}
sintassi: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, f(v)]))
cosa: `fromEntries` costruisce un nuovo oggetto da coppie: il tipo risultante è una mappa `{ [chiave: string]: valore }`, senza i nomi esatti delle chiavi.
cerca: Object.fromEntries entries map trasformare oggetto valori nuovo oggetto coppie tipo risultato
concetto: mappa.da-coppie
livello: medio
prova: esegui
vedi: ts.chiavi-tipate, ts.record

```ts
const prezzi = { caffe: 1.2, cornetto: 1.5 }
const scontati = Object.fromEntries(
  Object.entries(prezzi).map(([nome, prezzo]) => [nome, Math.round(prezzo * 90) / 100]),
)
console.log(scontati)
```

```uscita
{ caffe: 1.08, cornetto: 1.35 }
```

## Trovare un elemento con il tipo ristretto {#find-guardia}
sintassi: elenco.find((x): x is Tipo => condizione)
cosa: Con un predicato di tipo `find` restituisce direttamente la variante cercata di un’unione, non l’unione intera.
cerca: find guardia predicato unione discriminata Extract restringere elemento trovato array
concetto: lista.trova
livello: base
prova: esegui
vedi: ts.guardia-filtro, ts.estrai-membro-unione

```ts
type Forma = { tipo: 'cerchio'; raggio: number } | { tipo: 'quadrato'; lato: number }
const forme: Forma[] = [{ tipo: 'quadrato', lato: 2 }, { tipo: 'cerchio', raggio: 1 }]
const cerchio = forme.find((f): f is Extract<Forma, { tipo: 'cerchio' }> => f.tipo === 'cerchio')
console.log(cerchio?.raggio)
```

```uscita
1
```

## Appiattire gli array con flat e flatMap {#flat-flatmap}
sintassi: elenco.flat() · elenco.flatMap(funzione)
cosa: `flat` toglie un livello di annidamento e `flatMap` trasforma e appiattisce in un solo passaggio: il tipo risultante è `T[]`.
cerca: flat flatMap appiattire array annidati matrice unire livello string[][] ES2019
concetto: lista.appiattisci
livello: base
prova: esegui
vedi: ts.matrice, ts.array-tipo

```ts
const gruppi: string[][] = [['Anna', 'Marco'], ['Giulia']]
const tutti: string[] = gruppi.flat()
const lunghezze = gruppi.flatMap((gruppo) => gruppo.map((nome) => nome.length))
console.log(tutti, lunghezze)
```

```uscita
[ 'Anna', 'Marco', 'Giulia' ] [ 4, 5, 6 ]
```

## Usare reduce con il valore iniziale {#reduce-iniziale}
sintassi: elenco.reduce((acc, v) => …, valoreIniziale)
cosa: Senza valore iniziale `reduce` lancia un errore su un array vuoto; con il valore iniziale il tipo dell’accumulatore è quello che scegli.
cerca: reduce valore iniziale array vuoto TypeError accumulatore tipo somma riduzione generico
concetto: lista.riduci
livello: base
prova: esegui
vedi: ts.map-generica, ts.ricetta-conteggio

```ts
const numeri: number[] = []
const somma = numeri.reduce((acc, n) => acc + n, 0)
const frasi = ['ciao', 'mondo'].reduce<string[]>((acc, parola) => [...acc, parola.toUpperCase()], [])
console.log(somma, frasi)
```

```uscita
0 [ 'CIAO', 'MONDO' ]
```

## Ordinare un array di oggetti {#ordina-oggetti}
sintassi: elenco.toSorted((a, b) => a.campo.localeCompare(b.campo))
cosa: `toSorted` restituisce una copia ordinata senza toccare l’originale; per i testi usa `localeCompare`, per i numeri la differenza.
cerca: sort toSorted ordinare array oggetti localeCompare comparatore copia ES2023 campo
concetto: lista.ordina-per
livello: base
prova: esegui
vedi: ts.array-tipo, ts.copia-spread

```ts
interface Contatto {
  nome: string
  eta: number
}
const contatti: Contatto[] = [{ nome: 'Marco', eta: 29 }, { nome: 'Anna', eta: 34 }]
const perNome = contatti.toSorted((a, b) => a.nome.localeCompare(b.nome))
const perEta = contatti.toSorted((a, b) => a.eta - b.eta)
console.log(perNome[0].nome, perEta[0].nome)
```

```uscita
Anna Marco
```

## Annotare un array vuoto {#array-vuoto}
sintassi: const nomi: string[] = []
cosa: Un array vuoto senza annotazione ha un tipo che si precisa solo dopo gli inserimenti e in alcuni punti diventa `any[]`: annotalo subito.
cerca: array vuoto never[] any[] TS7034 annotazione tipo inizializzare lista evolving
livello: base
prova: esegui
vedi: ts.array-tipo, ts.inferenza

```ts
const nomi: string[] = []
nomi.push('Anna')
const copie = Array.from({ length: 2 }, () => [] as number[])
console.log(nomi, copie)
```

```uscita
[ 'Anna' ] [ [], [] ]
```

## Descrivere una mappa con solo alcune chiavi {#record-parziale}
sintassi: Partial<Record<Chiave, T>>
cosa: `Record<Chiave, T>` pretende tutte le chiavi: con `Partial` alcune possono mancare e leggerle dà `T | undefined`.
cerca: Partial Record chiavi opzionali mappa incompleta unione chiavi alcune undefined dizionario parziale
livello: medio
prova: esegui
vedi: ts.record-chiavi-fisse, ts.partial

```ts
type Giorno = 'lun' | 'mar' | 'mer'
const orari: Partial<Record<Giorno, string>> = { lun: '9-17' }
console.log(orari.lun, orari.mar ?? 'chiuso')
```

```uscita
9-17 chiuso
```

## Raggruppare con Object.groupBy {#groupby-tipo}
sintassi: Object.groupBy(elenco, (elemento) => chiave)
cosa: Raggruppa gli elementi in un oggetto di array: il tipo è `Partial<Record<K, T[]>>`, perché non tutte le chiavi sono presenti.
cerca: Object.groupBy Map.groupBy raggruppare per chiave categoria ES2024 oggetto di array
concetto: lista.raggruppa
livello: base
prova: esegui
vedi: ts.ricetta-raggruppa, ts.record-parziale

Per chiavi che non sono testi esiste `Map.groupBy`.

```ts
const parole = ['sole', 'sera', 'luna']
const perIniziale = Object.groupBy(parole, (parola) => parola[0])
console.log(perIniziale)
```

```uscita
[Object: null prototype] { s: [ 'sole', 'sera' ], l: [ 'luna' ] }
```

## Tipizzare un generatore con Generator {#generatore-tipato}
sintassi: function* nome(): Generator<Prodotto, Ritorno, Ricevuto>
cosa: Un generatore ha tre parametri di tipo: il valore di `yield`, quello del `return` finale e quello che `next(valore)` rimanda dentro il generatore.
cerca: Generator function* yield next return TNext TReturn iteratore generatore tipo
concetto: ciclo.generatore
livello: medio
prova: esegui
vedi: ts.iterabile-classe, ts.generatore-asincrono, js.generatore-base

Se ne scrivi uno solo, come `Generator<number>`, gli altri due diventano `any`.

```ts
function* conta(fino: number): Generator<number, string, boolean | undefined> {
  for (let i = 1; i <= fino; i++) {
    const fermati = yield i
    if (fermati) return 'interrotto'
  }
  return 'finito'
}
const generatore = conta(3)
console.log(generatore.next().value, generatore.next(true))
```

```uscita
1 { value: 'interrotto', done: true }
```

## Rendere iterabile una classe con Iterable {#iterabile-classe}
sintassi: class Nome implements Iterable<T> { *[Symbol.iterator]() { … } }
cosa: Il metodo `[Symbol.iterator]` rende la classe usabile con `for…of`, lo spread e `Array.from`: `Iterable<T>` ne fissa il tipo degli elementi.
cerca: Iterable Iterator Symbol.iterator for of spread classe iterabile generatore implements
concetto: ciclo.iterabile
livello: medio
prova: esegui
vedi: ts.generatore-tipato, ts.accetta-asynciterable, js.simbolo-iterator

Un generatore (`*[Symbol.iterator]`) è la forma più breve: ogni `yield` produce un elemento di tipo `T`. Senza punto e virgola, un campo scritto subito prima di `*` verrebbe letto come una moltiplicazione.

```ts
class Rubrica implements Iterable<string> {
  constructor(private nomi: string[]) {}
  *[Symbol.iterator](): Generator<string> {
    yield* this.nomi
  }
}
const rubrica = new Rubrica(['Anna', 'Marco'])
for (const nome of rubrica) console.log(nome)
console.log([...rubrica].length, Array.from(rubrica, (n) => n.length))
```

```uscita
Anna
Marco
2 [ 4, 5 ]
```
