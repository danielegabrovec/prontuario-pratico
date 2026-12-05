---
argomento: funzioni
titolo: Funzioni
intro: Tipi dei parametri e del ritorno, facoltativi, rest, tipi di funzione, overload e this.
---

## Annotare parametri e ritorno di una funzione {#tipi-parametri-ritorno}
sintassi: function nome(parametro: tipo): tipoRitorno { … }
cosa: Ogni parametro ha il suo tipo e dopo le parentesi scrivi quello del valore restituito.
cerca: function funzione parametri tipo ritorno firma annotare definire
concetto: funzione.definisci
livello: base
prova: esegui
vedi: ts.ritorno-dedotto, ts.argomenti-sbagliati

```ts
function somma(a: number, b: number): number {
  return a + b
}
console.log(somma(2, 3))
```

```uscita
5
```

## Lasciare dedurre il tipo di ritorno {#ritorno-dedotto}
sintassi: function nome(parametro: tipo) { return … }
cosa: Se ometti il tipo di ritorno, TypeScript lo ricava dalle istruzioni `return`.
cerca: inferenza ritorno dedotto return type inference omettere tipo di ritorno
livello: base
prova: esegui
vedi: ts.tipi-parametri-ritorno

Nelle funzioni che altri file importano conviene scrivere il ritorno: il contratto resta stabile anche se cambi il corpo.

```ts
function quadrato(n: number) {
  return n * n
}
const risultato: number = quadrato(4)
console.log(risultato)
```

```uscita
16
```

## Rendere facoltativo un parametro {#parametro-facoltativo}
sintassi: function f(a: tipo, b?: tipo)
cosa: Il punto interrogativo permette di omettere l’argomento; dentro la funzione il suo tipo include `undefined`.
cerca: optional parameter facoltativo opzionale parametro ? argomento omesso
livello: base
prova: esegui
vedi: ts.parametro-predefinito

I parametri facoltativi vanno dopo quelli obbligatori.

```ts
function saluta(nome: string, titolo?: string): string {
  return titolo ? `${titolo} ${nome}` : nome
}
console.log(saluta('Rossi', 'Dott.'), saluta('Anna'))
```

```uscita
Dott. Rossi Anna
```

## Dare un valore predefinito a un parametro {#parametro-predefinito}
sintassi: function f(a: tipo, b = valore)
cosa: Un valore predefinito rende il parametro facoltativo e ne fa dedurre il tipo senza annotazione.
cerca: default parameter valore predefinito parametro default argomento omesso
concetto: funzione.parametri-predefiniti
livello: base
prova: esegui
vedi: ts.parametro-facoltativo

```ts
function potenza(base: number, esponente = 2): number {
  return base ** esponente
}
console.log(potenza(5), potenza(2, 10))
```

```uscita
25 1024
```

## Accettare un numero variabile di argomenti {#parametri-rest}
sintassi: function f(...nome: tipo[])
cosa: Un parametro rest raccoglie tutti gli argomenti rimasti in un array: il suo tipo è sempre un array.
cerca: rest parameters ...args variadic numero variabile argomenti array spread
concetto: funzione.parametri-variabili
livello: base
prova: esegui
vedi: ts.parametri-tupla

```ts
function somma(...numeri: number[]): number {
  return numeri.reduce((totale, n) => totale + n, 0)
}
console.log(somma(), somma(1, 2, 3))
```

```uscita
0 6
```

## Descrivere il tipo di una funzione {#tipo-funzione}
sintassi: type Nome = (parametro: tipo) => tipoRitorno
cosa: Il tipo di una funzione elenca parametri e ritorno: serve per variabili, parametri e proprietà.
cerca: function type tipo funzione freccia => alias firma variabile funzione
concetto: funzione.tipo-funzione
livello: base
prova: esegui
vedi: ts.freccia-tipata, ts.callback

Nel tipo i nomi dei parametri servono solo a documentare: non devono coincidere con quelli della funzione.

```ts
type Operazione = (a: number, b: number) => number
const somma: Operazione = (a, b) => a + b
const prodotto: Operazione = (a, b) => a * b
console.log(somma(3, 4), prodotto(3, 4))
```

```uscita
7 12
```

## Tipizzare una funzione freccia {#freccia-tipata}
sintassi: const nome = (parametro: tipo): tipoRitorno => espressione
cosa: Nelle frecce annoti i parametri tra parentesi; il tipo di ritorno si scrive prima della freccia.
cerca: arrow function freccia tipizzata lambda annotare parametri ritorno anonima
concetto: funzione.anonima
livello: base
prova: esegui
vedi: ts.tipo-funzione

```ts
const raddoppia = (n: number): number => n * 2
const saluta = (nome: string) => `Ciao, ${nome}`
console.log(raddoppia(21), saluta('Anna'))
```

```uscita
42 Ciao, Anna
```

## Passare una callback tipizzata {#callback}
sintassi: function f(callback: (parametro: tipo) => void)
cosa: Un parametro con tipo di funzione: i parametri della callback che scrivi al momento della chiamata ricevono i tipi da qui.
cerca: callback funzione come parametro higher order passare funzione tipo
concetto: funzione.passa-funzione
livello: base
prova: esegui
vedi: ts.tipo-funzione, ts.void-callback

Quando passi una funzione inline non serve annotare i suoi parametri: arrivano dal contesto.

```ts
function perOgni(nomi: string[], azione: (nome: string, indice: number) => void): void {
  nomi.forEach(azione)
}
perOgni(['Anna', 'Marco'], (nome, i) => console.log(i, nome))
```

```uscita
0 Anna
1 Marco
```

## Passare le opzioni come un solo oggetto {#oggetto-parametri}
sintassi: function f({ a, b = valore }: { a: tipo; b?: tipo })
cosa: Con un solo parametro oggetto, destrutturato, le chiamate diventano leggibili e l’ordine non conta.
cerca: parametri nominati named arguments oggetto opzioni destrutturazione parametro
concetto: funzione.parametri-nominati
livello: base
prova: esegui
vedi: ts.ricetta-funzione-opzioni, ts.destrutturare-tipi

Se il tipo è lungo, dagli un nome con `interface` o `type`.

```ts
function crea({ nome, eta = 18 }: { nome: string; eta?: number }): string {
  return `${nome}, ${eta} anni`
}
console.log(crea({ nome: 'Anna' }), crea({ nome: 'Marco', eta: 41 }))
```

```uscita
Anna, 18 anni Marco, 41 anni
```

## Restituire più valori con una tupla {#ritorno-tupla}
sintassi: function f(): [tipo1, tipo2]
cosa: Il tipo di ritorno è una tupla: chi chiama destruttura il risultato e ogni valore ha il suo tipo.
cerca: restituire più valori tupla ritorno multiplo coppia destrutturazione
concetto: funzione.restituisci-piu
livello: base
prova: esegui
vedi: ts.tupla, ts.ricetta-tupla-coppia

```ts
function dividi(a: number, b: number): [quoziente: number, resto: number] {
  return [Math.floor(a / b), a % b]
}
const [quoziente, resto] = dividi(17, 5)
console.log(quoziente, resto)
```

```uscita
3 2
```

## Scrivere un overload: più firme per una funzione {#overload}
sintassi: function f(a: A): X · function f(a: B): Y · function f(a: A | B): X | Y { … }
cosa: Le firme sopra l’implementazione descrivono i modi ammessi di chiamarla; il ritorno dipende dall’argomento.
cerca: overload sovraccarico più firme signature funzione polimorfa tipo ritorno diverso
concetto: funzione.sovraccarico
livello: medio
prova: esegui
vedi: ts.tipi-parametri-ritorno, ts.unione

L’implementazione finale non è visibile a chi chiama: conta solo l’elenco delle firme.

```ts
function dimezza(valore: number): number
function dimezza(valore: number[]): number[]
function dimezza(valore: number | number[]): number | number[] {
  return Array.isArray(valore) ? valore.map((n) => n / 2) : valore / 2
}
const uno: number = dimezza(8)
const molti: number[] = dimezza([2, 4])
console.log(uno, molti)
```

```uscita
4 [ 1, 2 ]
```

## Dichiarare il tipo di this {#this-tipo}
sintassi: function f(this: Tipo, parametro: tipo)
cosa: Un finto primo parametro chiamato `this` dichiara su quale oggetto la funzione può essere chiamata; sparisce a runtime.
cerca: this parametro tipo this contesto call apply bind noImplicitThis metodo
livello: medio
prova: esegui
vedi: ts.metodi-interfaccia

```ts
interface Contatto { nome: string }
function presenta(this: Contatto, saluto: string): string {
  return `${saluto}, sono ${this.nome}`
}
const anna: Contatto = { nome: 'Anna' }
console.log(presenta.call(anna, 'Ciao'))
```

```uscita
Ciao, sono Anna
```

## Capire le callback che ignorano il ritorno {#void-callback}
sintassi: type Azione = () => void
cosa: Una funzione con ritorno `void` può essere sostituita da una che restituisce qualcosa: il valore viene ignorato.
cerca: void callback ritorno ignorato assegnabilità funzione che restituisce valore forEach
livello: medio
prova: esegui
vedi: ts.void, ts.callback

È il motivo per cui `forEach(x => lista.push(x))` compila anche se `push` restituisce un numero.

```ts
const numeri: number[] = []
type Azione = () => void
const aggiungi: Azione = () => numeri.push(1)
aggiungi()
console.log(numeri)
```

```uscita
[ 1 ]
```

## Descrivere una funzione con proprietà {#firma-chiamata}
sintassi: interface F { (parametro: tipo): tipoRitorno; proprieta: tipo }
cosa: Un’interfaccia con una firma di chiamata descrive un oggetto che si può invocare e che ha anche altre proprietà.
cerca: call signature firma chiamata funzione con proprietà callable interfaccia invocabile
livello: avanzato
prova: esegui
vedi: ts.tipo-funzione

```ts
interface Contatore {
  (): number
  azzera(): void
}
function creaContatore(): Contatore {
  let valore = 0
  return Object.assign(() => ++valore, { azzera: () => { valore = 0 } })
}
const c = creaContatore()
c()
c()
console.log(c())
c.azzera()
console.log(c())
```

```uscita
3
1
```

## Tipizzare una funzione async con Promise {#async-promise}
sintassi: async function f(): Promise<tipo>
cosa: Una funzione `async` restituisce sempre una `Promise`: nel tipo scrivi il valore che la promessa produce.
cerca: async await Promise ritorno funzione asincrona promessa tipo risultato
concetto: asincrono.async-await
livello: base
prova: esegui
vedi: ts.ricetta-async-tipizzata

Si scrive `Promise<string>` anche se nel corpo restituisci una stringa normale.

```ts
async function carica(id: number): Promise<string> {
  return `contatto ${id}`
}
carica(7).then((testo) => console.log(testo))
```

```uscita
contatto 7
```

## Tipizzare gli argomenti come tupla {#parametri-tupla}
sintassi: function f(...args: [a: tipo, b: tipo])
cosa: Un parametro rest con tipo tupla dà a ogni argomento il proprio tipo e un nome documentato.
cerca: rest tupla argomenti tipizzati labeled tuple parametri fissi spread
livello: avanzato
prova: esegui
vedi: ts.parametri-rest, ts.tupla-etichette

Utile per inoltrare gli argomenti di un’altra funzione senza ripeterne i tipi.

```ts
function descrivi(...voce: [nome: string, eta: number]): string {
  const [nome, eta] = voce
  return `${nome} (${eta})`
}
console.log(descrivi('Anna', 34))
```

```uscita
Anna (34)
```

## Scrivere una funzione ricorsiva {#ricorsione-tipata}
sintassi: function f(n: tipo): tipo { … f(n - 1) … }
cosa: In una funzione che richiama se stessa scrivi il tipo di ritorno: il compilatore non sempre riesce a dedurlo.
cerca: ricorsione ricorsiva fattoriale richiama se stessa tipo ritorno implicito any
concetto: funzione.ricorsione
livello: base
prova: esegui
vedi: ts.tipi-parametri-ritorno

Senza annotazione, TypeScript può segnalare che la funzione ha implicitamente tipo `any` perché si riferisce a se stessa.

```ts
function fattoriale(n: number): number {
  return n <= 1 ? 1 : n * fattoriale(n - 1)
}
console.log(fattoriale(5))
```

```uscita
120
```

## Capire l’errore sugli argomenti sbagliati {#argomenti-sbagliati}
sintassi: f(argomento1, argomento2)
cosa: Il compilatore controlla sia il numero sia il tipo degli argomenti rispetto ai parametri dichiarati.
cerca: errore argomenti numero sbagliato TS2554 TS2345 tipo non assegnabile chiamata funzione
livello: base
atteso: errore
vedi: ts.tipi-parametri-ritorno, ts.parametro-facoltativo

Errore: sono attesi 2 argomenti ma ne arriva 1; il tipo `string` non è assegnabile al tipo `number`.

```ts
function somma(a: number, b: number): number {
  return a + b
}
somma(1)
somma('1', 2)
```

## Rendere facoltativa una callback {#callback-facoltativa}
sintassi: callback?: (valore: tipo) => void
cosa: Una callback può essere omessa: la chiami con `?.()` così non fa nulla se manca.
cerca: callback opzionale facoltativa optional call ?.() funzione facoltativa evento
livello: base
prova: esegui
vedi: ts.callback, ts.parametro-facoltativo

```ts
function carica(nome: string, alTermine?: (esito: string) => void): void {
  const esito = `caricato ${nome}`
  alTermine?.(esito)
}
carica('rubrica', console.log)
carica('vuoto')
```

```uscita
caricato rubrica
```

## Restituire una funzione da una funzione {#funzione-restituita}
sintassi: function f(a: tipo): (b: tipo) => tipoRitorno
cosa: Il ritorno è un tipo di funzione: la funzione interna ricorda i parametri della esterna.
cerca: closure chiusura funzione che restituisce funzione currying fabbrica tipo ritorno
concetto: funzione.chiusura
livello: medio
prova: esegui
vedi: ts.tipo-funzione

```ts
function moltiplicatore(fattore: number): (n: number) => number {
  return (n) => n * fattore
}
const triplo = moltiplicatore(3)
console.log(triplo(14))
```

```uscita
42
```
