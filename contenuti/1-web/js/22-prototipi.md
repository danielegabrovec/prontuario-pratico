---
argomento: prototipi
titolo: Prototipi
intro: Come funziona l’ereditarietà sotto le classi: catena dei prototipi, Object.create e funzioni costruttore.
---

## Percorrere la catena dei prototipi {#prototipo-catena}
sintassi: Object.getPrototypeOf(oggetto)
cosa: Ogni oggetto ha un prototipo, a sua volta un oggetto, e così via fino a `null`. Se una proprietà non c’è nell’oggetto, JavaScript la cerca lungo questa catena.
cerca: prototype prototipo catena getPrototypeOf proto ereditarietà ricerca proprietà null
livello: medio
vedi: js.object-create, js.prototipo-propria
ex: pl:javascript/js-cap7-classi-oop#6

```js
class Persona {}
const persona = new Persona()
console.log(Object.getPrototypeOf(persona) === Persona.prototype)
console.log(Object.getPrototypeOf(Persona.prototype) === Object.prototype)
console.log(Object.getPrototypeOf(Object.prototype))
```

```uscita
true
true
null
```

## Creare un oggetto con un prototipo scelto {#object-create}
sintassi: Object.create(prototipo)
cosa: Crea un oggetto vuoto il cui prototipo è quello indicato: l’oggetto eredita da lì metodi e proprietà senza copiarli. È l’ereditarietà senza classi.
cerca: Object.create prototipo ereditare oggetto senza classi delegazione nuovo oggetto
livello: medio
vedi: js.prototipo-catena, js.proto-letterale

```js
const animale = {
  parla() { return `${this.nome} fa un verso` },
}
const cane = Object.create(animale)
cane.nome = 'Rex'
console.log(cane.parla(), Object.getPrototypeOf(cane) === animale)
```

```uscita
Rex fa un verso true
```

## Impostare il prototipo in un oggetto letterale {#proto-letterale}
sintassi: { __proto__: altroOggetto, … }
cosa: Dentro le graffe di un oggetto letterale, la chiave `__proto__` imposta il prototipo. È una scorciatoia di `Object.create`; fuori dai letterali evita `__proto__` e usa `Object.getPrototypeOf`.
cerca: __proto__ prototipo letterale impostare setPrototypeOf scorciatoia ereditare dunder
livello: avanzato
vedi: js.object-create

```js
const animale = { verso: 'bau' }
const cane = { __proto__: animale, nome: 'Rex' }
console.log(cane.verso, Object.getPrototypeOf(cane) === animale)
```

```uscita
bau true
```

## Creare un oggetto senza prototipo {#oggetto-senza-prototipo}
sintassi: Object.create(null)
cosa: Un oggetto con prototipo `null` non eredita nulla, nemmeno `toString`: va bene come dizionario puro, senza conflitti con i nomi di `Object.prototype`.
cerca: Object.create null dizionario puro senza prototipo chiavi sicure toString hasOwnProperty
livello: avanzato
vedi: js.map-crea, js.object-create

```js
const conteggi = Object.create(null)
conteggi.toString = 3
console.log(conteggi.toString, 'toString' in {}, Object.getPrototypeOf(conteggi))
```

```uscita
3 true null
```

## Distinguere proprietà proprie ed ereditate {#prototipo-propria}
sintassi: Object.hasOwn(o, 'chiave') · 'chiave' in o
cosa: `in` e `for…in` guardano anche i prototipi, `Object.hasOwn` e `Object.keys` solo l’oggetto stesso. Se ti servono solo le proprietà dell’oggetto, usa queste ultime.
cerca: hasOwn in keys for in propria ereditata enumerabile differenza prototipo
livello: medio
vedi: js.oggetto-ha-proprieta, js.prototipo-catena

```js
const base = { colore: 'blu' }
const figlio = Object.create(base)
figlio.nome = 'x'
console.log('colore' in figlio, Object.hasOwn(figlio, 'colore'), Object.keys(figlio))
for (const chiave in figlio) console.log(chiave)
```

```uscita
true false [ 'nome' ]
nome
colore
```

## Sovrascrivere una proprietà ereditata {#prototipo-oscura}
sintassi: oggetto.chiave = valore
cosa: Scrivere una proprietà crea una proprietà propria, anche se la chiave esiste nel prototipo (salvo un setter): quella del prototipo non cambia, viene solo oscurata. Con `delete` torna visibile.
cerca: shadowing oscurare proprietà ereditata assegnazione prototipo delete sovrascrivere
livello: avanzato
vedi: js.prototipo-propria

```js
const base = { stato: 'attivo' }
const a = Object.create(base)
a.stato = 'sospeso'
console.log(a.stato, base.stato)
delete a.stato
console.log(a.stato)
```

```uscita
sospeso attivo
attivo
```

## Aggiungere metodi al prototipo {#prototipo-metodi}
sintassi: Funzione.prototype.metodo = function () { … }
cosa: Un metodo messo sul prototipo di una funzione costruttore è condiviso da tutte le istanze: esiste una sola copia in memoria. È ciò che fa `class` dietro le quinte.
cerca: prototype metodi condivisi funzione costruttore new istanza vecchia sintassi memoria
livello: medio
vedi: js.classe-metodo, js.eredita-prototipo
ex: pl:javascript/js-cap7-classi-oop#6

```js
function Contatto(nome) { this.nome = nome }
Contatto.prototype.saluta = function () { return `Ciao, sono ${this.nome}` }
const a = new Contatto('Anna')
const b = new Contatto('Marco')
console.log(a.saluta(), a.saluta === b.saluta)
```

```uscita
Ciao, sono Anna true
```

## Ereditare con i prototipi {#eredita-prototipo}
sintassi: Object.setPrototypeOf(Figlia.prototype, Madre.prototype)
cosa: Prima di `class` si collegavano i prototipi a mano e si chiamava il costruttore della madre con `Madre.call(this, …)`. Oggi `extends` fa lo stesso: tienilo come riferimento per leggere codice vecchio.
cerca: ereditarietà prototipale setPrototypeOf call costruttore madre figlia vecchio codice pre-ES6
livello: avanzato
vedi: js.classe-extends, js.prototipo-metodi

```js
function Persona(nome) { this.nome = nome }
Persona.prototype.saluta = function () { return `Ciao ${this.nome}` }
function Cliente(nome, codice) {
  Persona.call(this, nome)
  this.codice = codice
}
Object.setPrototypeOf(Cliente.prototype, Persona.prototype)
const cliente = new Cliente('Sara', 7)
console.log(cliente.saluta(), cliente instanceof Persona)
```

```uscita
Ciao Sara true
```

## Capire che le classi sono funzioni con prototipo {#classe-zucchero}
sintassi: Classe.prototype
cosa: `class` è una sintassi più comoda sopra i prototipi: la classe è una funzione e i suoi metodi stanno in `Classe.prototype`, condivisi dalle istanze.
cerca: class zucchero sintattico typeof function prototype metodi getOwnPropertyNames elencare metodi
livello: medio
vedi: js.prototipo-metodi, js.classe-crea

```js
class Contatto {
  saluta() { return 'ciao' }
}
console.log(typeof Contatto, Contatto.prototype.saluta === new Contatto().saluta)
console.log(Object.getOwnPropertyNames(Contatto.prototype))
```

```uscita
function true
[ 'constructor', 'saluta' ]
```

## Sapere da quale costruttore nasce un oggetto {#prototipo-constructor}
sintassi: oggetto.constructor · oggetto.constructor.name
cosa: Il prototipo ha una proprietà `constructor` che punta alla funzione o classe che lo ha creato. Il nome è utile nei log; per i controlli di tipo preferisci `instanceof`.
cerca: constructor name classe nome costruttore tipo oggetto riconoscere debug
livello: medio
vedi: js.classe-instanceof

```js
class Contatto {}
const contatto = new Contatto()
console.log(contatto.constructor.name, contatto.constructor === Contatto)
console.log([].constructor === Array)
```

```uscita
Contatto true
true
```

## Verificare se un oggetto è prototipo di un altro {#is-prototype-of}
sintassi: prototipo.isPrototypeOf(oggetto)
cosa: Restituisce `true` se `prototipo` compare nella catena di `oggetto`. È come `instanceof`, ma funziona anche senza una funzione costruttore.
cerca: isPrototypeOf prototipo catena verificare istanza senza classe instanceof oggetto
livello: avanzato
vedi: js.classe-instanceof, js.object-create

```js
const animale = {}
const cane = Object.create(animale)
console.log(animale.isPrototypeOf(cane), Object.prototype.isPrototypeOf(cane))
console.log(cane.isPrototypeOf(animale))
```

```uscita
true true
false
```

## Aggiungere comportamento con un mixin {#mixin-prototipo}
sintassi: Object.assign(Classe.prototype, mixin)
cosa: Un mixin è un oggetto di metodi copiato sul prototipo di una classe: dà a classi diverse lo stesso comportamento senza una catena di `extends`.
cerca: mixin composizione Object.assign prototype metodi condividere comportamento ereditarietà multipla
livello: avanzato
vedi: js.object-assign

```js
const volante = {
  vola() { return `${this.nome} vola` },
}
class Uccello {
  constructor(nome) { this.nome = nome }
}
Object.assign(Uccello.prototype, volante)
console.log(new Uccello('Tweety').vola())
```

```uscita
Tweety vola
```

## Evitare di modificare i prototipi nativi {#prototipo-nativi}
sintassi: Array.prototype.metodo = …  // da evitare
cosa: Aggiungere metodi a `Array.prototype` o `Object.prototype` li dà a tutti, ma compaiono nei cicli `for…in` e possono scontrarsi con future funzioni del linguaggio. Scrivi una funzione normale.
cerca: monkey patch prototipo nativo Array.prototype estendere sconsigliato for in inquinamento gotcha
livello: avanzato
vedi: js.prototipo-propria, js.classe-estendi-array

```js
Array.prototype.ultimo = function () { return this.at(-1) }
console.log([1, 2, 3].ultimo())
for (const chiave in [10]) console.log(chiave)
delete Array.prototype.ultimo
```

```uscita
3
0
ultimo
```
