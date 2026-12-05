---
argomento: scope-closure
titolo: Scope, hoisting, closure e this
intro: Dove vive una variabile, che cosa viene sollevato, come una funzione ricorda il suo ambiente e che cosa vale this.
---

## Tenere le variabili locali a una funzione {#scope-funzione}
sintassi: function nome() { const locale = … }
cosa: Una variabile dichiarata dentro una funzione esiste solo lì: fuori dalla funzione non si vede e ogni chiamata ne crea una nuova.
cerca: scope locale ambito funzione variabile visibile ReferenceError not defined
livello: base
vedi: js.ambito-blocco, js.scope-catena

```js
function calcolaTotale(prezzi) {
  let totale = 0
  for (const prezzo of prezzi) totale += prezzo
  return totale
}
console.log(calcolaTotale([10, 5]))
try {
  console.log(totale)
} catch (errore) {
  console.log(errore.name, errore.message)
}
```

```uscita
15
ReferenceError totale is not defined
```

## Cercare un nome nella catena degli scope {#scope-catena}
sintassi: scope interno → scope esterno → modulo → globale
cosa: Per trovare un nome JavaScript guarda nello scope corrente e poi in quelli esterni, uno alla volta, fermandosi alla prima corrispondenza.
cerca: scope chain catena ambiti annidati lookup variabile esterna lessicale
livello: base
vedi: js.scope-lessicale, js.scope-shadowing

```js
const saluto = 'Ciao'
function esterna() {
  const nome = 'Anna'
  function interna() {
    return `${saluto} ${nome}`
  }
  return interna()
}
console.log(esterna())
```

```uscita
Ciao Anna
```

## Nascondere una variabile esterna {#scope-shadowing}
sintassi: const nome = … // stesso nome in uno scope interno
cosa: Una variabile interna con lo stesso nome di una esterna la nasconde (shadowing): la esterna non cambia e torna visibile appena esci dallo scope interno.
cerca: shadowing oscurare stesso nome variabile interna esterna omonima no-shadow
livello: base
vedi: js.scope-catena, js.ambito-blocco

```js
const nome = 'globale'
function mostra() {
  const nome = 'locale'
  return nome
}
{
  const nome = 'blocco'
  console.log(nome)
}
console.log(mostra(), nome)
```

```uscita
blocco
locale globale
```

## Assegnare a una variabile mai dichiarata {#scope-non-dichiarata}
sintassi: nome = valore // senza let, const o var
cosa: Nei moduli ES e in modalità strict l’assegnazione a un nome non dichiarato lancia `ReferenceError`. Nel vecchio codice senza strict creava una variabile globale per sbaglio.
cerca: variabile globale accidentale implicita ReferenceError is not defined dimenticato let
livello: base
vedi: js.use-strict, js.strict-differenze

```js
function salva() {
  risultato = 42
}
try {
  salva()
} catch (errore) {
  console.log(errore.name, errore.message)
}
```

```uscita
ReferenceError risultato is not defined
```

## Capire lo scope lessicale delle funzioni {#scope-lessicale}
sintassi: function f() { … } // vede le variabili del posto in cui è definita
cosa: Lo scope è lessicale: una funzione risolve i nomi guardando dove è stata scritta, non da dove viene chiamata.
cerca: scope lessicale static scoping chiamata definizione variabile funzione ambiente dinamico
livello: base
vedi: js.scope-catena, js.closure

```js
const nome = 'Anna'
function salutaAnna() {
  return `Ciao ${nome}`
}
function esegui() {
  const nome = 'Marco'
  return salutaAnna()
}
console.log(esegui())
```

```uscita
Ciao Anna
```

## Usare le variabili al livello alto di un modulo {#scope-modulo}
sintassi: var, let e const in cima a un file .mjs
cosa: In un modulo ES le dichiarazioni in cima al file restano nel modulo, anche con `var`. Non diventano proprietà di `globalThis`, come invece succede negli script classici del browser.
cerca: modulo scope globale var globalThis window proprietà script classico top-level
livello: medio
vedi: js.global-this, js.modulo-browser

```js
var contatore = 1
const nome = 'Anna'
console.log(globalThis.contatore, globalThis.nome)
```

```uscita
undefined undefined
```

## Calcolare un predefinito dai parametri precedenti {#scope-parametri-predefiniti}
sintassi: function f(a, b = a + 1) { … }
cosa: Un valore predefinito è un’espressione calcolata a ogni chiamata e può usare i parametri che lo precedono. Non può usare quelli che vengono dopo.
cerca: parametri default valore predefinito dipende altro parametro scope ordine espressione
livello: base
vedi: js.parametri-predefiniti

```js
function crea(nome, saluto = `Ciao ${nome}`, lunghezza = saluto.length) {
  return { saluto, lunghezza }
}
console.log(crea('Anna'))
console.log(crea('Anna', 'Hey'))
```

```uscita
{ saluto: 'Ciao Anna', lunghezza: 9 }
{ saluto: 'Hey', lunghezza: 3 }
```

## Capire l’errore «is not a function» con var {#hoisting-funzioni}
sintassi: var nome = function () { … } // il nome è sollevato come undefined
cosa: Una dichiarazione `function` è sollevata con il suo corpo. Con `var` è sollevato solo il nome, che vale `undefined` fino alla riga dell’assegnazione: chiamarlo prima dà `TypeError`.
cerca: hoisting sollevamento var TypeError chiamare prima undefined is not a function
livello: base
vedi: js.function-espressione, js.hoisting-var, js.tdz-errore

Con `let` e `const` l’errore è invece un `ReferenceError`.

```js
console.log(somma(2, 3))
try {
  console.log(moltiplica(2, 3))
} catch (errore) {
  console.log(errore.name, errore.message)
}
function somma(a, b) {
  return a + b
}
var moltiplica = function (a, b) {
  return a * b
}
```

```uscita
5
TypeError moltiplica is not a function
```

## Leggere una var prima dell’assegnazione {#hoisting-var}
sintassi: console.log(x); var x = 5
cosa: La dichiarazione `var` è sollevata e inizializzata a `undefined`, quindi leggerla prima non dà errore ma un valore sbagliato. Con `let` e `const` si ottiene invece un errore chiaro.
cerca: var hoisting undefined sollevamento dichiarazione prima assegnazione trappola
livello: base
vedi: js.var-vecchio, js.tdz-errore

```js
console.log(totale)
var totale = 5
console.log(totale)
```

```uscita
undefined
5
```

## Dichiarare una classe prima di usarla {#hoisting-classi}
sintassi: class Nome { … } // dichiarare prima di usare
cosa: Le classi stanno nella zona morta temporale come `let`: `new Contatto()` prima della dichiarazione lancia `ReferenceError`.
cerca: class hoisting classe prima dichiarazione ReferenceError TDZ new before initialization
livello: medio
vedi: js.tdz-errore, js.classe-crea

```js
try {
  new Contatto('Anna')
} catch (errore) {
  console.log(errore.name, errore.message)
}
class Contatto {
  constructor(nome) {
    this.nome = nome
  }
}
console.log(new Contatto('Anna').nome)
```

```uscita
ReferenceError Cannot access 'Contatto' before initialization
Anna
```

## Controllare un nome senza rischiare l’errore {#typeof-non-dichiarata}
sintassi: typeof nome
cosa: `typeof` su un nome mai dichiarato restituisce `'undefined'` invece di lanciare `ReferenceError`. Serve a verificare se esiste un oggetto opzionale, come `process` che c’è solo in Node.
cerca: typeof variabile inesistente esiste process ambiente browser node controllare globale
livello: base
vedi: js.typeof-tipo, js.global-this

```js
console.log(typeof variabileInesistente)
console.log(typeof process === 'undefined' ? 'browser' : 'node')
```

```uscita
undefined
node
```

## Creare funzioni specializzate con una fabbrica {#closure-fabbrica}
sintassi: const crea = (parametro) => (altro) => …
cosa: Una funzione che restituisce un’altra funzione fissa il parametro esterno in una closure: dalla stessa fabbrica nascono funzioni diverse.
cerca: factory fabbrica funzione restituisce funzione closure specializzare configurare higher order
livello: base
vedi: js.closure, js.applicazione-parziale

```js
const creaSaluto = (formula) => (nome) => `${formula}, ${nome}!`
const ciao = creaSaluto('Ciao')
const buongiorno = creaSaluto('Buongiorno')
console.log(ciao('Anna'))
console.log(buongiorno('Marco'))
```

```uscita
Ciao, Anna!
Buongiorno, Marco!
```

## Condividere una variabile tra più funzioni {#closure-condivisa}
sintassi: function crea() { let stato; return { leggi, scrivi } }
cosa: Le funzioni create nella stessa chiamata condividono le variabili esterne. Ogni nuova chiamata della fabbrica crea uno stato indipendente.
cerca: closure condivisa stato privato conto saldo metodi oggetto incapsulamento fabbrica
livello: base
vedi: js.contatore-closure, js.pattern-modulo

```js
function creaConto(saldoIniziale) {
  let saldo = saldoIniziale
  const versa = (importo) => {
    saldo += importo
  }
  const leggi = () => saldo
  return { versa, leggi }
}
const conto = creaConto(100)
conto.versa(50)
console.log(conto.leggi())
console.log(creaConto(0).leggi())
```

```uscita
150
0
```

## Capire che la closure vede il valore attuale {#closure-cattura-variabile}
sintassi: () => variabileEsterna
cosa: Una closure cattura la variabile, non il suo valore di quel momento: se la variabile cambia dopo, la funzione vede il nuovo valore.
cerca: closure variabile catturata valore aggiornato riferimento non copia stato cambia
livello: base
vedi: js.closure, js.ciclo-closure

```js
let prezzo = 10
const mostra = () => `prezzo: ${prezzo}`
console.log(mostra())
prezzo = 20
console.log(mostra())
```

```uscita
prezzo: 10
prezzo: 20
```

## Contare quante volte si chiama una funzione {#closure-conta-chiamate}
sintassi: function conta(funzione) { let n = 0; return (...a) => { n++; return funzione(...a) } }
cosa: Una funzione che ne avvolge un’altra può tenere in una closure un contatore, senza modificare la funzione originale.
cerca: contare chiamate wrapper decorare funzione statistiche spy closure contatore
livello: medio
vedi: js.mock-fn, js.closure

```js
function contaChiamate(funzione) {
  let chiamate = 0
  const avvolta = (...argomenti) => {
    chiamate++
    return funzione(...argomenti)
  }
  avvolta.chiamate = () => chiamate
  return avvolta
}
const somma = contaChiamate((a, b) => a + b)
somma(1, 2)
somma(3, 4)
console.log(somma.chiamate())
```

```uscita
2
```

## Passare un metodo come callback senza perdere this {#this-perso-callback}
sintassi: setTimeout(this.metodo.bind(this)) · setTimeout(() => this.metodo())
cosa: Passare `this.metodo` a un’altra funzione ne stacca il `this`. Si risolve con `bind` oppure con una funzione freccia che chiama il metodo.
cerca: this perso callback bind freccia setTimeout addEventListener metodo contesto errore undefined
livello: medio
vedi: js.bind-call-apply, js.this-freccia, js.classe-metodo-freccia

```js
const timer = {
  nome: 'sveglia',
  avvia() {
    setTimeout(this.suona, 5)
    setTimeout(this.suona.bind(this), 10)
    setTimeout(() => this.suona(), 15)
  },
  suona() {
    console.log('suona', this?.nome)
  },
}
timer.avvia()
```

```uscita
suona undefined
suona sveglia
suona sveglia
```

## Chiamare un costruttore senza new {#this-new}
sintassi: new Funzione(argomenti)
cosa: Con `new` il `this` di una funzione costruttore è l’oggetto nuovo. Senza `new`, in strict mode, `this` è `undefined` e l’assegnazione lancia un errore.
cerca: new costruttore dimenticato this undefined TypeError Cannot set properties funzione costruttore
livello: base
vedi: js.classe-costruttore, js.classe-new-target

```js
function Contatto(nome) {
  this.nome = nome
}
console.log(new Contatto('Anna').nome)
try {
  Contatto('Marco')
} catch (errore) {
  console.log(errore.name, errore.message)
}
```

```uscita
Anna
TypeError Cannot set properties of undefined (setting 'nome')
```

## Leggere il this al livello alto di un modulo {#this-modulo}
sintassi: console.log(this) // in un file .mjs
cosa: Al livello più alto di un modulo ES `this` è `undefined`; in un file CommonJS è `module.exports`. Non usarlo per raggiungere l’oggetto globale: c’è `globalThis`.
cerca: this top level modulo esm undefined commonjs module.exports globalThis livello alto
livello: medio
vedi: js.global-this, js.commonjs-esm

```js
console.log(this)
const freccia = () => this
console.log(freccia())
```

```uscita
undefined
undefined
```

## Usare un metodo di array su un testo {#this-prestito}
sintassi: Array.prototype.metodo.call(valore, …)
cosa: I metodi di `Array.prototype` funzionano su qualsiasi oggetto con `length` e indici: con `call` li presti a testi e oggetti simili ad array.
cerca: Array.prototype call prestito array-like arguments metodo prendere in prestito NodeList stringa
livello: medio
vedi: js.array-like, js.bind-call-apply

```js
const lettere = Array.prototype.map.call('abc', (lettera) => lettera.toUpperCase())
console.log(lettere)
const simile = { 0: 'a', 1: 'b', length: 2 }
console.log(Array.prototype.join.call(simile, '-'))
```

```uscita
[ 'A', 'B', 'C' ]
a-b
```

## Chiamare con un array di argomenti {#apply-spread}
sintassi: funzione.apply(this, array) · funzione(...array)
cosa: `apply` passa gli argomenti da un array. Oggi lo spread è più chiaro, e si legge meglio e non richiede il `this`.
cerca: apply array argomenti spread Math.max lista parametri chiamare funzione con array
livello: base
vedi: js.bind-call-apply, js.spread-array

```js
const voti = [6, 9, 4]
console.log(Math.max.apply(null, voti))
console.log(Math.max(...voti))
```

```uscita
9
9
```

## Capire perché un secondo bind non cambia this {#bind-una-volta}
sintassi: funzione.bind(oggetto, …argomenti)
cosa: `bind` restituisce una nuova funzione con `this` fisso: un secondo `bind` non cambia più nulla. La funzione legata ha il nome `bound nome`.
cerca: bind rebind funzione legata bound this fisso secondo bind ignorato name
livello: medio
vedi: js.bind-call-apply

```js
function mostra() {
  return this.nome
}
const legata = mostra.bind({ nome: 'Anna' })
const rilegata = legata.bind({ nome: 'Marco' })
console.log(legata(), rilegata())
console.log(legata.name)
```

```uscita
Anna Anna
bound mostra
```

## Leggere gli argomenti con arguments {#arguments-oggetto}
sintassi: function f() { arguments.length }
cosa: Nelle funzioni normali `arguments` contiene tutti gli argomenti ricevuti, ma non è un array vero. Le funzioni freccia non lo hanno: usa i parametri `...resto`.
cerca: arguments oggetto argomenti funzione array-like rest parametri legacy lunghezza
livello: base
vedi: js.rest-parametri, js.array-like

```js
function somma() {
  console.log(arguments.length, Array.isArray(arguments))
  return Array.from(arguments).reduce((totale, n) => totale + n, 0)
}
console.log(somma(1, 2, 3))
```

```uscita
3 false
6
```

## Capire cosa cambia con la modalità strict {#strict-differenze}
sintassi: 'use strict' · moduli ES · class
cosa: Nei moduli ES e nelle classi il codice è sempre strict: in una funzione normale `this` è `undefined`, mentre nel vecchio codice «sloppy» sarebbe l’oggetto globale.
cerca: strict mode sloppy differenze this globale use strict modulo classe automatico
livello: medio
vedi: js.use-strict, js.strict-errori

```js
const stretta = function () {
  return this
}
const lasca = new Function('return this')
console.log(stretta())
console.log(lasca() === globalThis)
```

```uscita
undefined
true
```

## Far emergere gli errori silenziosi con strict {#strict-errori}
sintassi: oggetto.proprieta = valore // su proprietà bloccata
cosa: Scrivere su una proprietà di sola lettura o su un oggetto congelato, senza strict, non fa nulla in silenzio. Con strict lancia `TypeError`: i bug saltano fuori subito.
cerca: strict TypeError read only freeze silenzioso Cannot assign property errore modifica
livello: base
vedi: js.object-freeze, js.strict-differenze

```js
const congelato = Object.freeze({ nome: 'Anna' })
try {
  congelato.nome = 'Marco'
} catch (errore) {
  console.log(errore.name, errore.message)
}
```

```uscita
TypeError Cannot assign to read only property 'nome' of object '#<Object>'
```

## Dare un this ai metodi di array con thisArg {#this-arg-array}
sintassi: array.map(funzione, thisArg)
cosa: `map`, `filter`, `forEach`, `some`, `every` accettano un secondo argomento che diventa il `this` della funzione normale. Con le funzioni freccia non serve e non ha effetto.
cerca: thisArg map forEach filter secondo argomento this callback contesto array
livello: medio
vedi: js.this-freccia, js.array-map

```js
const sconto = { valore: 0.1 }
const prezzi = [100, 50]
const scontati = prezzi.map(function (prezzo) {
  return prezzo * (1 - this.valore)
}, sconto)
console.log(scontati)
```

```uscita
[ 90, 45 ]
```
