---
argomento: generici
titolo: Protocolli e duck typing
intro: JavaScript non ha interfacce né generici: usa protocolli basati su metodi e simboli noti.
---

## Usare il duck typing al posto delle interfacce {#duck-typing}
sintassi: typeof oggetto.metodo === 'function'
cosa: In JavaScript un oggetto va bene se ha i metodi che servono, qualunque sia la sua classe. Controlli l’esistenza del metodo e lo chiami.
cerca: duck typing anatra interfaccia implicita metodo typeof function polimorfismo
concetto: interfaccia.implementa
livello: base
vedi: js.interfaccia-controlla, js.thenable

```js
const anatra = { parla: () => 'qua' }
const robot = { parla: () => 'bip' }
const sasso = {}
const faParlare = (x) => (typeof x.parla === 'function' ? x.parla() : 'silenzio')
console.log(faParlare(anatra), faParlare(robot), faParlare(sasso))
```

```uscita
qua bip silenzio
```

## Controllare che un oggetto rispetti un’interfaccia {#interfaccia-controlla}
sintassi: metodi.every((m) => typeof oggetto?.[m] === 'function')
cosa: Senza interfacce dichiarate, il contratto è un elenco di nomi di metodi. Una piccola funzione verifica che ci siano tutti prima di usare l’oggetto.
cerca: interfaccia contratto verificare metodi implementa every protocollo validare
concetto: interfaccia.definisci
livello: medio
vedi: js.duck-typing

```js
const implementa = (oggetto, ...metodi) =>
  metodi.every((m) => typeof oggetto?.[m] === 'function')
const archivio = { salva() {}, carica() {} }
console.log(implementa(archivio, 'salva', 'carica'))
console.log(implementa({}, 'salva'), implementa(null, 'salva'))
```

```uscita
true
false false
```

## Verificare se un valore è iterabile {#iterabile-verifica}
sintassi: typeof valore?.[Symbol.iterator] === 'function'
cosa: Un valore è iterabile se ha un metodo `Symbol.iterator`. Lo sono array, testi, `Map`, `Set` e i generatori; gli oggetti semplici e i numeri no.
cerca: iterabile iterable Symbol.iterator controllare for of spread protocollo verifica
livello: medio
vedi: js.iterabile-usi, js.simbolo-iterator

```js
const eIterabile = (v) => typeof v?.[Symbol.iterator] === 'function'
console.log(eIterabile([1]), eIterabile('ciao'), eIterabile(new Map()))
console.log(eIterabile({}), eIterabile(42), eIterabile(null))
```

```uscita
true true true
false false false
```

## Sapere dove si usano gli iterabili {#iterabile-usi}
sintassi: [...iterabile] · const [a, b] = iterabile · Array.from(iterabile)
cosa: Lo stesso protocollo alimenta `for…of`, lo spread, la destrutturazione degli array, `Array.from`, `new Set` e `Promise.all`. Rendi iterabile il tuo oggetto e funziona con tutti.
cerca: iterabile spread destrutturazione Array.from for of Set protocollo iterazione
livello: base
vedi: js.simbolo-iterator, js.iterabile-verifica

```js
const insieme = new Set([3, 1, 3, 2])
console.log([...insieme], Math.max(...insieme))
const [primo, secondo] = insieme
console.log(primo, secondo, Array.from(insieme, (n) => n * 2))
```

```uscita
[ 3, 1, 2 ] 3
3 1 [ 6, 2, 4 ]
```

## Rendere iterabile una classe {#simbolo-iterator}
sintassi: *[Symbol.iterator]() { yield … }
cosa: Un metodo con chiave `Symbol.iterator` che restituisce un iteratore rende l’oggetto utilizzabile in `for…of` e con lo spread. Un generatore è il modo più corto per scriverlo.
cerca: Symbol.iterator iterabile classe generatore yield for of personalizzato
concetto: ciclo.iterabile
livello: medio
vedi: js.iteratore-manuale, js.generatore-base

Senza punto e virgola, una riga che comincia con `[` o `*` si fonde con la precedente. Dopo un campo come `x = 1` metti il metodo prima, oppure un `;`.

```js
class Rubrica {
  constructor(...nomi) { this.nomi = nomi }
  *[Symbol.iterator]() { yield* this.nomi }
}
const rubrica = new Rubrica('Anna', 'Marco', 'Giulia')
for (const nome of rubrica) console.log(nome)
console.log([...rubrica].length)
```

```uscita
Anna
Marco
Giulia
3
```

## Rendere un oggetto iterabile con for await {#simbolo-async-iterator}
sintassi: async *[Symbol.asyncIterator]() { yield … }
cosa: `Symbol.asyncIterator` è il gemello asincrono: l’oggetto si scorre con `for await…of` e ogni valore può arrivare con ritardo.
cerca: Symbol.asyncIterator for await asincrono iterabile flusso generatore asincrono
livello: avanzato
vedi: js.for-await, js.generatore-async

```js
const flusso = {
  async *[Symbol.asyncIterator]() {
    yield 'uno'
    yield 'due'
  },
}
for await (const valore of flusso) console.log(valore)
```

```uscita
uno
due
```

## Convertire un oggetto in primitivo {#simbolo-to-primitive}
sintassi: [Symbol.toPrimitive](suggerimento) { … }
cosa: Il metodo riceve `'string'`, `'number'` o `'default'` a seconda del contesto (template, moltiplicazione, `+`) e restituisce il valore primitivo da usare.
cerca: toPrimitive conversione primitivo hint number string default operatori oggetto
livello: avanzato
vedi: js.valueof-confronto, js.classe-to-string

```js
const prezzo = {
  euro: 12.5,
  [Symbol.toPrimitive](tipo) {
    return tipo === 'string' ? `${this.euro} euro` : this.euro
  },
}
console.log(`${prezzo}`, prezzo + 1, prezzo * 2)
```

```uscita
12.5 euro 13.5 25
```

## Confrontare oggetti con valueOf {#valueof-confronto}
sintassi: valueOf() { return numero }
cosa: Gli operatori `<`, `>` e `+` chiamano `valueOf` quando non c’è `Symbol.toPrimitive`. Restituendo un numero, i tuoi oggetti diventano confrontabili e sommabili.
cerca: valueOf confronto maggiore minore somma oggetto numero ordinare durata
livello: avanzato
vedi: js.simbolo-to-primitive

```js
class Durata {
  constructor(minuti) { this.minuti = minuti }
  valueOf() { return this.minuti }
}
console.log(new Durata(90) > new Durata(60), new Durata(30) + new Durata(15))
```

```uscita
true 45
```

## Cambiare la descrizione con toStringTag {#simbolo-to-string-tag}
sintassi: get [Symbol.toStringTag]() { return 'Nome' }
cosa: `Object.prototype.toString` usa questo valore per costruire `[object Nome]`. Serve per riconoscere i tuoi oggetti nei log e nei confronti di tipo.
cerca: toStringTag object Object toString tipo etichetta descrizione simbolo
livello: avanzato
vedi: js.classe-to-string

```js
class Rubrica {
  get [Symbol.toStringTag]() { return 'Rubrica' }
}
console.log(String(new Rubrica()))
console.log(Object.prototype.toString.call(new Map()))
```

```uscita
[object Rubrica]
[object Map]
```

## Personalizzare instanceof {#simbolo-has-instance}
sintassi: static [Symbol.hasInstance](valore) { … }
cosa: `x instanceof Classe` chiama `Classe[Symbol.hasInstance](x)`. Ridefinendolo, `instanceof` può controllare una regola qualunque, anche su valori che non sono oggetti.
cerca: hasInstance instanceof personalizzare controllo tipo regola simbolo static
livello: avanzato
vedi: js.classe-instanceof

```js
class Pari {
  static [Symbol.hasInstance](n) { return Number.isInteger(n) && n % 2 === 0 }
}
console.log(4 instanceof Pari, 3 instanceof Pari)
```

```uscita
true false
```

## Usare un oggetto con then come una Promise {#thenable}
sintassi: { then(risolvi, rifiuta) { … } }
cosa: Qualunque oggetto con un metodo `then` è trattato come una Promise da `await` e da `Promise.resolve`. Succede senza controllare la classe: è duck typing.
cerca: thenable then promise-like await Promise.resolve duck typing compatibile
livello: avanzato
vedi: js.duck-typing, js.promise-crea

```js
const risposta = { then(risolvi) { risolvi(42) } }
console.log(await risposta)
Promise.resolve(risposta).then((valore) => console.log(valore + 1))
```

```uscita
42
43
```

## Nascondere una proprietà con un simbolo {#simbolo-chiave}
sintassi: const chiave = Symbol('nome') · oggetto[chiave]
cosa: Una proprietà con chiave simbolo non compare in `Object.keys`, nei cicli `for…in` né in `JSON.stringify`. Serve per metadati che non devono mescolarsi ai dati.
cerca: Symbol chiave nascosta metadati proprietà privata convenzione getOwnPropertySymbols
livello: avanzato
vedi: js.symbol-unico

```js
const interno = Symbol('interno')
const contatto = { nome: 'Anna', [interno]: 'dato riservato' }
console.log(Object.keys(contatto), JSON.stringify(contatto))
console.log(contatto[interno], Object.getOwnPropertySymbols(contatto).length)
```

```uscita
[ 'nome' ] {"nome":"Anna"}
dato riservato 1
```

## Usare un oggetto simile a un array {#array-like}
sintassi: Array.from({ length: n, 0: …, 1: … })
cosa: Un array-like ha `length` e chiavi numeriche ma non i metodi degli array. `Array.from` lo converte; `Array.prototype.map.call` lo usa senza convertirlo.
cerca: array-like arguments NodeList length simile array from call prestito metodi
livello: medio
vedi: js.array-from, js.this-prestito

```js
const simile = { 0: 'a', 1: 'b', length: 2 }
console.log(Array.from(simile))
console.log(Array.prototype.map.call(simile, (x) => x.toUpperCase()))
```

```uscita
[ 'a', 'b' ]
[ 'A', 'B' ]
```

## Scrivere funzioni che accettano qualsiasi tipo {#funzione-generica}
sintassi: const primo = (iterabile) => { for (const x of iterabile) return x }
cosa: JavaScript non ha generici: una funzione lavora con qualunque tipo purché rispetti il protocollo usato. Questa prende il primo elemento di un array, un testo o un insieme.
cerca: generico generics funzione qualunque tipo iterabile polimorfismo parametrico
concetto: interfaccia.generico-funzione
livello: base
vedi: js.iterabile-usi

```js
const primo = (iterabile) => {
  for (const elemento of iterabile) return elemento
}
console.log(primo([7, 8]), primo('xyz'), primo(new Set([true])), primo([]))
```

```uscita
7 x true undefined
```

## Chiudere le risorse in automatico con using {#simbolo-dispose}
sintassi: using risorsa = valore · [Symbol.dispose]() { … }
cosa: `using` chiama `[Symbol.dispose]()` alla fine del blocco, anche se c’è un errore. È il modo moderno di chiudere file, connessioni e lock.
cerca: using dispose Symbol.dispose risorsa chiudere pulizia blocco scope raii
concetto: errore.risorsa
livello: avanzato
da: Node 24
vedi: js.using-asincrono, js.finally-pulizia

```js
class Connessione {
  [Symbol.dispose]() { console.log('chiusa') }
}
{
  using connessione = new Connessione()
  console.log('uso la connessione')
}
console.log('fuori dal blocco')
```

```uscita
uso la connessione
chiusa
fuori dal blocco
```

## Chiudere una risorsa in modo asincrono {#using-asincrono}
sintassi: await using risorsa = valore · async [Symbol.asyncDispose]() { … }
cosa: Come `using`, ma per risorse che si chiudono in modo asincrono: il blocco aspetta la fine di `Symbol.asyncDispose` prima di proseguire.
cerca: await using asyncDispose asincrono risorsa chiudere pulizia promise
livello: avanzato
da: Node 24
vedi: js.simbolo-dispose

```js
class Archivio {
  async [Symbol.asyncDispose]() {
    await new Promise((fine) => setTimeout(fine, 10))
    console.log('archivio chiuso')
  }
}
{
  await using archivio = new Archivio()
  console.log('lavoro')
}
console.log('fine')
```

```uscita
lavoro
archivio chiuso
fine
```
