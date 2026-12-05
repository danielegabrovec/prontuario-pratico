---
argomento: generici
titolo: Tipi generici
intro: Funzioni, interfacce e classi che lavorano con qualsiasi tipo, con vincoli, keyof e tipi indicizzati.
---

## Scrivere una funzione generica {#generico-funzione}
sintassi: function nome<T>(parametro: T): T
cosa: Un parametro di tipo `<T>` è un segnaposto: la funzione funziona con qualsiasi tipo e lo conserva tra ingresso e uscita.
cerca: generics generico funzione tipo parametro <T> template riuso qualsiasi tipo
concetto: interfaccia.generico-funzione
livello: base
prova: esegui
vedi: ts.generico-inferenza, ts.vincolo-extends

La lettera `T` è solo una convenzione: puoi usare un nome più chiaro, per esempio `Elemento`.

```ts
function primo<T>(elementi: T[]): T | undefined {
  return elementi[0]
}
const nome: string | undefined = primo(['Anna', 'Marco'])
console.log(nome, primo([]))
```

```uscita
Anna undefined
```

## Dedurre o indicare il tipo generico {#generico-inferenza}
sintassi: funzione<Tipo>(argomento)
cosa: Di solito il compilatore ricava `T` dagli argomenti; con le parentesi angolari lo fissi a mano.
cerca: inferenza argomento tipo esplicito type argument funzione<number> chiamata generica
livello: base
prova: esegui
vedi: ts.generico-funzione, ts.vincolo-violato

Scrivere `identita<number>('x')` è un errore: `'x'` non è un numero.

```ts
function identita<T>(valore: T): T {
  return valore
}
const testo = identita('ciao')
const numero = identita<number>(5)
console.log(testo, numero)
```

```uscita
ciao 5
```

## Usare più parametri di tipo {#piu-parametri-tipo}
sintassi: function f<A, B>(a: A, b: B): [A, B]
cosa: Una funzione generica può avere più segnaposto, ognuno dedotto in modo indipendente.
cerca: più parametri tipo generics multipli A B coppia tuple generica <K, V>
livello: base
prova: esegui
vedi: ts.coppia-generica

```ts
function coppia<A, B>(primo: A, secondo: B): [A, B] {
  return [primo, secondo]
}
const voce = coppia('Anna', 34)
console.log(voce[0].toUpperCase(), voce[1] + 1)
```

```uscita
ANNA 35
```

## Trasformare un array in modo generico {#map-generica}
sintassi: function trasforma<T, U>(elementi: T[], f: (e: T) => U): U[]
cosa: `T` è il tipo degli elementi in ingresso e `U` quello dei risultati: il compilatore li ricava dalla callback.
cerca: map generica trasformare array callback T U funzione ordine superiore
concetto: lista.trasforma
livello: base
prova: esegui
vedi: ts.callback

```ts
function trasforma<T, U>(elementi: T[], funzione: (elemento: T) => U): U[] {
  const risultato: U[] = []
  for (const e of elementi) risultato.push(funzione(e))
  return risultato
}
console.log(trasforma(['Anna', 'Marco'], (nome) => nome.length))
```

```uscita
[ 4, 5 ]
```

## Filtrare un array in modo generico {#filtra-generica}
sintassi: function filtra<T>(elementi: T[], condizione: (e: T) => boolean): T[]
cosa: Restituisce un array dello stesso tipo di quello in ingresso, qualunque esso sia.
cerca: filter generico filtra array condizione predicato T elementi
concetto: lista.filtra
livello: base
prova: esegui
vedi: ts.map-generica

```ts
function filtra<T>(elementi: T[], condizione: (elemento: T) => boolean): T[] {
  return elementi.filter(condizione)
}
console.log(filtra([3, 8, 12, 5], (n) => n > 4))
```

```uscita
[ 8, 12, 5 ]
```

## Limitare i tipi ammessi con extends {#vincolo-extends}
sintassi: function f<T extends Tipo>(valore: T)
cosa: Un vincolo dice che `T` deve essere almeno quel tipo: dentro la funzione puoi usarne le proprietà.
cerca: constraint vincolo extends generics limitare tipi ammessi bound
concetto: interfaccia.vincolo
livello: base
prova: esegui
vedi: ts.vincolo-proprieta, ts.vincolo-violato

Con il vincolo, `piuLungo` accetta sia stringhe sia array: entrambi hanno `length`.

```ts
function piuLungo<T extends { length: number }>(a: T, b: T): T {
  return a.length >= b.length ? a : b
}
console.log(piuLungo('Anna', 'Giulia'), piuLungo([1, 2, 3], [4]))
```

```uscita
Giulia [ 1, 2, 3 ]
```

## Vincolare un tipo generico a una proprietà {#vincolo-proprieta}
sintassi: <T extends { id: number }>
cosa: Chiede al tipo generico di avere certe proprietà ma ne conserva il tipo completo nel risultato.
cerca: vincolo proprietà id generico trova per id oggetti con campo extends elenco
livello: medio
prova: esegui
vedi: ts.vincolo-extends

Il risultato è l’oggetto originale con tutti i suoi campi, non solo la parte descritta dal vincolo.

```ts
function trovaPerId<T extends { id: number }>(elenco: T[], id: number): T | undefined {
  return elenco.find((e) => e.id === id)
}
const contatti = [{ id: 1, nome: 'Anna' }, { id: 2, nome: 'Marco' }]
console.log(trovaPerId(contatti, 2)?.nome)
```

```uscita
Marco
```

## Capire l’errore sul vincolo non rispettato {#vincolo-violato}
sintassi: funzione(argomento)
cosa: Se l’argomento non soddisfa il vincolo di `T`, la chiamata non compila.
cerca: errore vincolo generico non assegnabile constraint TS2345 extends violato
livello: medio
atteso: errore
vedi: ts.vincolo-extends

Errore: l’argomento di tipo `number` non è assegnabile al parametro di tipo `{ length: number }`.

```ts
function piuLungo<T extends { length: number }>(a: T, b: T): T {
  return a.length >= b.length ? a : b
}
piuLungo(10, 20)
```

## Ricavare le chiavi di un tipo con keyof {#keyof}
sintassi: keyof Tipo
cosa: Produce l’unione dei nomi delle proprietà di un tipo, come tipi letterali di testo.
cerca: keyof chiavi proprietà nomi unione tipo operatore key of
livello: base
prova: esegui
vedi: ts.chiave-generica, ts.ricetta-chiavi-oggetto

`keyof` lavora sui tipi; per ottenere le chiavi di un valore a runtime usi `Object.keys`.

```ts
interface Contatto {
  nome: string
  eta: number
}
type Campo = keyof Contatto
const campo: Campo = 'eta'
console.log(campo)
```

```uscita
eta
```

## Leggere una proprietà in modo sicuro {#chiave-generica}
sintassi: function leggi<T, K extends keyof T>(oggetto: T, chiave: K): T[K]
cosa: `K extends keyof T` accetta solo chiavi che esistono e il tipo di ritorno è quello di quella proprietà.
cerca: keyof extends chiave generica T[K] accesso proprietà sicuro getter tipizzato
livello: medio
prova: esegui
vedi: ts.keyof, ts.tipo-indicizzato

Chiamare `leggi(anna, 'cognome')` è un errore perché `cognome` non è una chiave.

```ts
function leggi<T, K extends keyof T>(oggetto: T, chiave: K): T[K] {
  return oggetto[chiave]
}
const anna = { nome: 'Anna', eta: 34 }
const eta: number = leggi(anna, 'eta')
console.log(leggi(anna, 'nome'), eta)
```

```uscita
Anna 34
```

## Estrarre una proprietà da ogni elemento {#estrai-proprieta}
sintassi: function estrai<T, K extends keyof T>(elenco: T[], chiave: K): T[K][]
cosa: Restituisce un array con il valore di una proprietà per ogni elemento, con il tipo giusto per quella proprietà.
cerca: pluck estrarre proprietà campo array oggetti map keyof T[K] colonna
livello: medio
prova: esegui
vedi: ts.chiave-generica

```ts
function estrai<T, K extends keyof T>(elenco: T[], chiave: K): T[K][] {
  return elenco.map((e) => e[chiave])
}
const contatti = [{ nome: 'Anna', eta: 34 }, { nome: 'Marco', eta: 41 }]
console.log(estrai(contatti, 'nome'), estrai(contatti, 'eta'))
```

```uscita
[ 'Anna', 'Marco' ] [ 34, 41 ]
```

## Leggere il tipo di una proprietà con T[K] {#tipo-indicizzato}
sintassi: Tipo['proprieta']
cosa: Un tipo indicizzato legge il tipo di una proprietà; si può concatenare per le proprietà annidate.
cerca: indexed access type tipo indicizzato T[K] proprietà tipo annidato lookup
livello: medio
prova: esegui
vedi: ts.chiave-generica, ts.indice-numero

Si può indicizzare anche con un’unione: `Contatto['nome' | 'eta']`.

```ts
interface Contatto {
  nome: string
  indirizzo: { citta: string; cap: string }
}
type Citta = Contatto['indirizzo']['citta']
const citta: Citta = 'Roma'
console.log(citta)
```

```uscita
Roma
```

## Ricavare il tipo degli elementi di un array {#indice-numero}
sintassi: T[number]
cosa: Indicizzare un array con `number` dà il tipo dei suoi elementi; con una tupla `as const` è l’unione dei valori.
cerca: T[number] elemento array tipo elementi typeof indice numero unione valori
livello: medio
prova: esegui
vedi: ts.tipo-indicizzato, ts.ricetta-enum-unione

```ts
const giorni = ['lun', 'mar', 'mer'] as const
type Giorno = typeof giorni[number]
type Elemento<T extends readonly unknown[]> = T[number]
const uno: Elemento<typeof giorni> = 'mar'
const due: Giorno = 'lun'
console.log(uno, due)
```

```uscita
mar lun
```

## Dare un valore predefinito al tipo generico {#generico-default}
sintassi: interface Nome<T = tipo>
cosa: Un parametro di tipo può avere un valore predefinito, usato quando non lo indichi tra le parentesi angolari.
cerca: default generic parametro tipo predefinito <T = string> generico opzionale
livello: medio
prova: esegui
vedi: ts.interfaccia-generica

```ts
interface Risposta<T = string> {
  codice: number
  dati: T
}
const testo: Risposta = { codice: 200, dati: 'ok' }
const numeri: Risposta<number[]> = { codice: 200, dati: [1, 2] }
console.log(testo.dati, numeri.dati)
```

```uscita
ok [ 1, 2 ]
```

## Scrivere un’interfaccia generica {#interfaccia-generica}
sintassi: interface Nome<T> { campo: T }
cosa: Un’interfaccia con un parametro di tipo descrive strutture uguali che contengono dati diversi.
cerca: interfaccia generica generic interface Scatola contenitore parametro tipo struttura
concetto: interfaccia.generico-tipo
livello: base
prova: esegui
vedi: ts.alias-generico, ts.generico-default

```ts
interface Scatola<T> {
  contenuto: T
}
const dolce: Scatola<string> = { contenuto: 'cornetto' }
const numeri: Scatola<number[]> = { contenuto: [1, 2, 3] }
console.log(dolce.contenuto, numeri.contenuto.length)
```

```uscita
cornetto 3
```

## Scrivere un alias di tipo generico {#alias-generico}
sintassi: type Nome<T> = …
cosa: Un alias con parametro di tipo costruisce tipi riutilizzabili: unioni, oggetti, funzioni.
cerca: type alias generico Opzionale Nullable generic type alias parametro riuso
livello: base
prova: esegui
vedi: ts.interfaccia-generica

```ts
type Opzionale<T> = T | null
type Elenco<T> = { elementi: T[]; totale: number }
const eta: Opzionale<number> = null
const nomi: Elenco<string> = { elementi: ['Anna', 'Marco'], totale: 2 }
console.log(eta, nomi.totale)
```

```uscita
null 2
```

## Scrivere un tipo risultato generico {#risultato-generico}
sintassi: type Risultato<T, E = string> = { ok: true; valore: T } | { ok: false; errore: E }
cosa: Un’unione discriminata con due parametri di tipo: uno per il valore e uno per l’errore, che per default è `string`.
cerca: Result Either risultato generico ok errore unione discriminata generics esito
concetto: errore.risultato
livello: medio
prova: esegui
vedi: ts.ricetta-ok-errore, ts.unione-discriminata

```ts
type Risultato<T, E = string> = { ok: true; valore: T } | { ok: false; errore: E }
function leggiEta(testo: string): Risultato<number> {
  const n = Number(testo)
  return Number.isNaN(n) ? { ok: false, errore: 'non è un numero' } : { ok: true, valore: n }
}
const r = leggiEta('34')
console.log(r.ok ? r.valore : r.errore, leggiEta('x'))
```

```uscita
34 { ok: false, errore: 'non è un numero' }
```

## Scrivere un contenitore generico con vincolo {#archivio-generico}
sintassi: interface Archivio<T extends { id: number }>
cosa: Un’interfaccia generica può avere un vincolo: l’archivio accetta solo elementi con un `id` numerico.
cerca: repository archivio contenitore generico vincolo id interfaccia extends collezione
livello: avanzato
prova: esegui
vedi: ts.vincolo-proprieta, ts.interfaccia-generica

```ts
interface Archivio<T extends { id: number }> {
  aggiungi(elemento: T): void
  trova(id: number): T | undefined
}
function creaArchivio<T extends { id: number }>(): Archivio<T> {
  const elementi: T[] = []
  return {
    aggiungi: (elemento) => { elementi.push(elemento) },
    trova: (id) => elementi.find((e) => e.id === id),
  }
}
const rubrica = creaArchivio<{ id: number; nome: string }>()
rubrica.aggiungi({ id: 1, nome: 'Anna' })
console.log(rubrica.trova(1)?.nome)
```

```uscita
Anna
```

## Scrivere una classe generica {#classe-generica}
sintassi: class Nome<T> { … }
cosa: Una classe con parametro di tipo: ogni istanza decide il tipo dei dati che contiene alla creazione.
cerca: classe generica class generic pila stack coda contenitore new Pila<T>
livello: medio
prova: esegui
vedi: ts.interfaccia-generica

```ts
class Pila<T> {
  private elementi: T[] = []
  metti(elemento: T): void { this.elementi.push(elemento) }
  togli(): T | undefined { return this.elementi.pop() }
}
const pila = new Pila<string>()
pila.metti('Anna')
pila.metti('Marco')
console.log(pila.togli(), pila.togli(), pila.togli())
```

```uscita
Marco Anna undefined
```

## Scrivere una funzione freccia generica {#freccia-generica}
sintassi: const f = <T>(valore: T): T => valore
cosa: Le parentesi angolari vanno prima dei parametri; nei file `.tsx` scrivi `<T,>` per non confonderle con un tag.
cerca: arrow function generica freccia <T,> tsx generic arrow parentesi angolari
livello: medio
prova: esegui
vedi: ts.generico-funzione

```ts
const identita = <T>(valore: T): T => valore
const ultimo = <T>(elementi: T[]): T | undefined => elementi[elementi.length - 1]
console.log(identita('ciao'), ultimo([1, 2, 3]))
```

```uscita
ciao 3
```

## Restituire una Promise generica {#promise-generica}
sintassi: function f<T>(valore: T): Promise<T>
cosa: Una funzione che restituisce `Promise<T>` conserva il tipo del valore anche dopo l’attesa.
cerca: Promise generica asincrono setTimeout ritardo valore tipo T promessa
concetto: asincrono.promessa
livello: medio
prova: esegui
vedi: ts.async-promise, ts.promise-tipo

```ts
function dopo<T>(valore: T, millisecondi: number): Promise<T> {
  return new Promise((risolvi) => setTimeout(() => risolvi(valore), millisecondi))
}
dopo('pronto', 10).then((testo) => console.log(testo.toUpperCase()))
```

```uscita
PRONTO
```

## Scambiare i due valori di una tupla {#coppia-generica}
sintassi: function scambia<A, B>([a, b]: [A, B]): [B, A]
cosa: I tipi della tupla in ingresso e in uscita sono legati: i segnaposto si scambiano insieme ai valori.
cerca: swap scambiare tupla coppia generica A B invertire destrutturazione
livello: medio
prova: esegui
vedi: ts.piu-parametri-tipo, ts.tupla

```ts
function scambia<A, B>([a, b]: [A, B]): [B, A] {
  return [b, a]
}
const [eta, nome] = scambia(['Anna', 34])
console.log(eta, nome)
```

```uscita
34 Anna
```

## Creare un oggetto da una classe generica {#costruttore-generico}
sintassi: function crea<T>(classe: new () => T): T
cosa: Il tipo `new () => T` descrive una classe che si può istanziare senza argomenti: la funzione restituisce l’istanza.
cerca: costruttore generico new T classe istanza factory fabbrica tipo costruttore
livello: avanzato
prova: esegui
vedi: ts.generico-funzione

```ts
function crea<T>(classe: new () => T): T {
  return new classe()
}
class Contatto {
  nome = 'Anna'
}
console.log(crea(Contatto).nome, crea(Date) instanceof Date)
```

```uscita
Anna true
```

## Mantenere i valori letterali con const T {#const-generico}
sintassi: function f<const T>(valore: T): T
cosa: Il modificatore `const` fa dedurre a `T` il tipo più preciso, come se l’argomento fosse scritto con `as const`.
cerca: const type parameter generic letterale as const inferenza precisa tupla readonly
livello: avanzato
prova: esegui
da: TypeScript 5.0
vedi: ts.as-const

```ts
function elenca<const T extends readonly string[]>(valori: T): T {
  return valori
}
const giorni = elenca(['lun', 'mar'])
const primo: 'lun' = giorni[0]
console.log(primo)
```

```uscita
lun
```

## Capire quando un generico non serve {#generico-inutile}
sintassi: function f<T extends tipo>(x: T)
cosa: Se `T` compare una volta sola, la funzione generica non aggiunge niente a una con il tipo scritto direttamente.
cerca: generico inutile semplificare parametro tipo usato una volta overengineering
livello: medio
prova: esegui
vedi: ts.generico-funzione

Un generico serve quando lega tra loro due o più posizioni: parametro e ritorno, oppure due parametri.

```ts
function stampa<T extends string>(testo: T): void {
  console.log(testo)
}
function stampaSemplice(testo: string): void {
  console.log(testo)
}
stampa('a')
stampaSemplice('b')
```

```uscita
a
b
```
