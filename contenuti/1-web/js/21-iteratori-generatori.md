---
argomento: iteratori-generatori
titolo: Iteratori e generatori
intro: function*, yield, iteratori manuali, for await…of, generatori asincroni e i metodi degli iteratori.
---

## Produrre valori uno alla volta con function* {#generatore-base}
sintassi: function* nome() { yield valore }
cosa: Un generatore è una funzione che si ferma a ogni `yield` e riprende da lì alla richiesta successiva. Chiamarla restituisce un iteratore: lo scorri con `for…of` o con lo spread.
cerca: generatore function* yield iteratore generator lazy valori uno alla volta
concetto: ciclo.generatore
livello: medio
vedi: js.generatore-next, js.generatore-infinito
ex: pl:javascript/js-ref-protocolli-collezioni#1

```js
function* tre() {
  yield 'uno'
  yield 'due'
  yield 'tre'
}
for (const numero of tre()) console.log(numero)
console.log([...tre()].length)
```

```uscita
uno
due
tre
3
```

## Avanzare a mano con next() {#generatore-next}
sintassi: iteratore.next() → { value, done }
cosa: Ogni `next()` esegue il generatore fino al prossimo `yield` e restituisce `{ value, done }`. Quando `done` è `true` il generatore ha finito e `value` è `undefined`.
cerca: next value done iteratore passo manuale risultato generatore protocollo
livello: medio
vedi: js.generatore-base, js.iteratore-manuale

```js
function* coppia() {
  yield 1
  yield 2
}
const generatore = coppia()
console.log(generatore.next(), generatore.next(), generatore.next())
```

```uscita
{ value: 1, done: false } { value: 2, done: false } { value: undefined, done: true }
```

## Creare una sequenza infinita {#generatore-infinito}
sintassi: function* nome() { while (true) { yield … } }
cosa: Il generatore calcola un valore solo quando serve, quindi può descrivere una sequenza senza fine. Prendi quanti valori vuoi con `take`, `break` o la destrutturazione.
cerca: infinito sequenza fibonacci lazy pigro take while true generatore senza fine
livello: medio
vedi: js.iteratore-take-drop

`take` e `toArray` sono metodi degli iteratori, disponibili da ES2025: prima si usava `break` dentro un `for…of`.

```js
function* fibonacci() {
  let a = 0
  let b = 1
  while (true) {
    yield a
    const prossimo = a + b
    a = b
    b = prossimo
  }
}
console.log(fibonacci().take(6).toArray())
```

```uscita
[ 0, 1, 1, 2, 3, 5 ]
```

## Delegare a un altro iterabile con yield* {#yield-delega}
sintassi: yield* iterabile
cosa: `yield*` passa uno a uno tutti i valori di un altro generatore o iterabile come se fossero tuoi. Serve per comporre generatori o per percorrere strutture annidate.
cerca: yield* delega delegare comporre generatori ricorsione albero iterabile
livello: medio
vedi: js.generatore-base

```js
function* cifre() { yield 1; yield 2 }
function* lettere() { yield 'a'; yield 'b' }
function* tutto() {
  yield* cifre()
  yield* lettere()
}
console.log([...tutto()])
```

```uscita
[ 1, 2, 'a', 'b' ]
```

## Mandare valori dentro un generatore {#generatore-input}
sintassi: iteratore.next(valore) · const x = yield …
cosa: Il valore passato a `next(valore)` diventa il risultato dell’espressione `yield` ferma. Il primo `next()` serve solo ad avviare il generatore: il suo argomento è ignorato.
cerca: next valore yield bidirezionale coroutine ricevere input generatore passare dati
livello: avanzato
vedi: js.generatore-next

```js
function* accumula() {
  let totale = 0
  while (true) {
    const numero = yield totale
    totale += numero
  }
}
const somma = accumula()
somma.next()
console.log(somma.next(5).value, somma.next(10).value)
```

```uscita
5 15
```

## Fare pulizia quando un generatore si interrompe {#generatore-return}
sintassi: try { yield … } finally { … }
cosa: Con `break` o un errore nel `for…of`, JavaScript chiama `return()` sul generatore: i blocchi `finally` girano comunque. Ci chiudi file e connessioni.
cerca: return finally break generatore interrotto pulizia chiusura risorse for of uscita anticipata
livello: avanzato
vedi: js.generatore-base, js.finally-pulizia

```js
function* righe() {
  try {
    yield 'a'
    yield 'b'
  } finally {
    console.log('pulizia')
  }
}
for (const riga of righe()) {
  console.log(riga)
  break
}
```

```uscita
a
pulizia
```

## Scrivere un iteratore a mano {#iteratore-manuale}
sintassi: [Symbol.iterator]() { return { next() { … } } }
cosa: Un iteratore è un oggetto con un metodo `next()` che restituisce `{ value, done }`. Un iterabile è un oggetto che ha `[Symbol.iterator]()`, il quale restituisce un iteratore.
cerca: iteratore manuale next Symbol.iterator protocollo iterable value done personalizzato
livello: avanzato
vedi: js.simbolo-iterator, js.generatore-next
ex: pl:javascript/js-ref-protocolli-collezioni#2

```js
const conto = {
  [Symbol.iterator]() {
    let n = 0
    return {
      next: () => (n < 3 ? { value: n++, done: false } : { value: undefined, done: true }),
    }
  },
}
console.log([...conto])
```

```uscita
[ 0, 1, 2 ]
```

## Generare un intervallo di numeri con un generatore {#iteratore-intervallo}
sintassi: function* intervallo(da, a, passo) { … }
cosa: JavaScript non ha `range`: un generatore lo costruisce senza creare l’array intero. Va bene anche per intervalli enormi che scorri con `for…of`.
cerca: range intervallo numeri sequenza passo da a generatore python range
concetto: ciclo.intervallo
livello: medio
vedi: js.intervallo-numeri, js.generatore-base

```js
function* intervallo(da, a, passo = 1) {
  for (let n = da; n <= a; n += passo) yield n
}
console.log([...intervallo(1, 10, 3)])
```

```uscita
[ 1, 4, 7, 10 ]
```

## Scorrere un array con keys, values ed entries {#iteratori-array}
sintassi: elenco.keys() · elenco.values() · elenco.entries()
cosa: Restituiscono iteratori, non array: li scorri con `for…of`, li converti con lo spread o li usi con i metodi degli iteratori. `entries` dà coppie `[posizione, valore]`.
cerca: entries keys values iteratore array posizione indice coppie for of
livello: base
vedi: js.for-of-entries, js.iteratore-helpers

```js
const nomi = ['Anna', 'Marco']
for (const [posizione, nome] of nomi.entries()) {
  console.log(posizione, nome)
}
console.log([...nomi.keys()], nomi.values().next())
```

```uscita
0 Anna
1 Marco
[ 0, 1 ] { value: 'Anna', done: false }
```

## Evitare di scorrere due volte un iteratore {#iteratore-consumato}
sintassi: const it = elenco.values()
cosa: Dopo averlo scorso, un iteratore è esaurito: una seconda lettura dà niente. Per scorrere più volte chiedi un iteratore nuovo oppure salva i valori in un array.
cerca: iteratore esaurito consumato riutilizzare una sola volta gotcha generatore vuoto secondo giro
livello: medio
vedi: js.iteratori-array

```js
const it = [1, 2, 3].values()
console.log([...it], [...it])
```

```uscita
[ 1, 2, 3 ] []
```

## Concatenare map, filter e take su un iteratore {#iteratore-helpers}
sintassi: iteratore.map(f).filter(f).take(n).toArray()
cosa: Gli iteratori hanno `map`, `filter` e altri metodi come gli array, ma lavorano in modo pigro: un elemento alla volta, senza array intermedi. `toArray()` chiude la catena.
cerca: iterator helpers map filter take toArray pigro lazy catena iteratore metodi
livello: medio
da: ES2025
vedi: js.iteratore-take-drop, js.iteratore-riduci

```js
const risultato = [1, 2, 3, 4, 5, 6]
  .values()
  .filter((n) => n % 2 === 0)
  .map((n) => n * 10)
  .toArray()
console.log(risultato)
```

```uscita
[ 20, 40, 60 ]
```

## Saltare e prendere con drop e take {#iteratore-take-drop}
sintassi: iteratore.drop(n) · iteratore.take(n)
cosa: `drop(n)` salta i primi `n` elementi, `take(n)` si ferma dopo `n`. Insieme ritagliano una finestra anche su una sequenza infinita.
cerca: drop take saltare prendere primi n finestra paginazione iteratore infinito slice
livello: medio
da: ES2025
vedi: js.generatore-infinito

```js
function* naturali() {
  let n = 1
  while (true) yield n++
}
console.log(naturali().drop(2).take(3).toArray())
```

```uscita
[ 3, 4, 5 ]
```

## Ridurre e cercare in un iteratore {#iteratore-riduci}
sintassi: iteratore.reduce(f, iniziale) · some · every · find · forEach
cosa: Come negli array, ma sull’iteratore: `reduce` somma, `some` e `every` verificano, `find` cerca il primo che passa. Consumano l’iteratore, quindi se ne crea uno nuovo per ogni prova.
cerca: reduce some every find forEach iteratore ridurre cercare verificare helpers
livello: medio
da: ES2025
vedi: js.iteratore-helpers

```js
const numeri = () => [4, 8, 15, 16].values()
console.log(numeri().reduce((a, b) => a + b, 0))
console.log(numeri().some((n) => n > 15), numeri().every((n) => n > 4))
console.log(numeri().find((n) => n % 5 === 0))
```

```uscita
43
true false
15
```

## Appiattire con flatMap su un iteratore {#iteratore-flat-map}
sintassi: iteratore.flatMap((x) => iterabile)
cosa: La funzione restituisce un iterabile (un array, un generatore) e i suoi elementi vengono riuniti in un solo flusso. Non accetta un testo: usa `split` o `[...testo]`.
cerca: flatMap iteratore appiattire parole frasi iterable espandere helpers
livello: avanzato
da: ES2025
vedi: js.array-flat-map

```js
const frasi = ['ciao a tutti', 'buona sera'].values()
console.log(frasi.flatMap((frase) => frase.split(' ')).toArray())
```

```uscita
[ 'ciao', 'a', 'tutti', 'buona', 'sera' ]
```

## Avvolgere un iteratore con Iterator.from {#iteratore-from}
sintassi: Iterator.from(iterabileOIteratore)
cosa: Avvolge un iteratore «grezzo» (solo `next()`) o un iterabile in un iteratore vero, che ha `map`, `filter`, `take` e gli altri metodi.
cerca: Iterator.from avvolgere wrap iteratore grezzo next metodi helpers convertire
livello: avanzato
da: ES2025
vedi: js.iteratore-helpers

```js
let n = 0
const grezzo = { next: () => ({ value: n++, done: n > 5 }) }
console.log(Iterator.from(grezzo).map((x) => x * x).toArray())
```

```uscita
[ 0, 1, 4, 9, 16 ]
```

## Dividere un elenco in blocchi con un generatore {#generatore-blocchi}
sintassi: function* aBlocchi(elenco, dimensione) { yield elenco.slice(…) }
cosa: Produce un blocco alla volta invece di costruire l’array di tutti i blocchi. Comodo per elaborare grandi elenchi a lotti, per esempio per inviarli a un servizio.
cerca: blocchi chunk lotti dividere elenco generatore pagine batch slice gruppi
livello: medio
vedi: js.dividi-pagine

```js
function* aBlocchi(elenco, dimensione) {
  for (let i = 0; i < elenco.length; i += dimensione) {
    yield elenco.slice(i, i + dimensione)
  }
}
console.log([...aBlocchi([1, 2, 3, 4, 5], 2)])
```

```uscita
[ [ 1, 2 ], [ 3, 4 ], [ 5 ] ]
```

## Scorrere con for await…of {#for-await}
sintassi: for await (const valore of sorgente) { … }
cosa: Aspetta ogni elemento prima di passare al successivo. Funziona con iterabili asincroni e anche con un array di Promise: i valori arrivano in ordine, non per velocità.
cerca: for await of asincrono iterare promise stream array promesse ciclo attendere
livello: medio
vedi: js.generatore-async, js.simbolo-async-iterator
ex: pl:javascript/js-ref-protocolli-collezioni#3

```js
const promesse = [
  Promise.resolve('a'),
  new Promise((ok) => setTimeout(() => ok('b'), 10)),
]
for await (const valore of promesse) console.log(valore)
```

```uscita
a
b
```

## Scrivere un generatore asincrono {#generatore-async}
sintassi: async function* nome() { yield valore }
cosa: Un generatore dove puoi usare `await` e che si scorre con `for await…of`. Adatto a flussi di dati che arrivano nel tempo: pagine di un’API, righe di un file, eventi.
cerca: async function* generatore asincrono yield await stream pagine api paginazione flusso
livello: avanzato
vedi: js.for-await, js.simbolo-async-iterator
ex: pl:javascript/js-ref-protocolli-collezioni#3

```js
async function* contaFino(n) {
  for (let i = 1; i <= n; i++) {
    await new Promise((ok) => setTimeout(ok, 5))
    yield i
  }
}
for await (const i of contaFino(3)) console.log(i)
```

```uscita
1
2
3
```
