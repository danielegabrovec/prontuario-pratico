---
argomento: classi
titolo: Classi: modelli e tecniche
intro: Oltre le basi di «Oggetti e classi»: this nei metodi, statici, ordine di inizializzazione, mixin, composizione e sottoclassi dei tipi nativi.
---

## Fissare this con un campo freccia {#classe-metodo-freccia}
sintassi: nome = () => { … }
cosa: Un campo di classe con una funzione freccia ha il `this` fissato sull’istanza: puoi passarlo come callback senza `bind`. Costa una funzione in più per ogni istanza.
cerca: this perso metodo freccia campo classe bind callback evento istanza React
livello: base
vedi: js.this-perso-callback, js.classe-campi

```js
class Contatore {
  valore = 0
  incrementa = () => {
    this.valore++
    return this.valore
  }
}
const { incrementa } = new Contatore()
console.log(incrementa(), incrementa())
```

```uscita
1 2
```

## Chiamare una classe senza new {#classe-senza-new}
sintassi: new Classe(argomenti)
cosa: A differenza di una funzione costruttore, una classe chiamata senza `new` lancia sempre `TypeError`: l’errore è chiaro e non crea oggetti sbagliati.
cerca: classe senza new TypeError cannot be invoked without new costruttore dimenticato
livello: base
vedi: js.classe-costruttore, js.this-new

```js
class Contatto {}
try {
  Contatto()
} catch (errore) {
  console.log(errore.name, errore.message)
}
```

```uscita
TypeError Class constructor Contatto cannot be invoked without 'new'
```

## Usare una classe come valore {#classe-espressione}
sintassi: const Nome = class { … }
cosa: Una classe è un valore: puoi assegnarla a una variabile, passarla a una funzione o restituirla. L’espressione di classe prende il nome dalla variabile.
cerca: espressione classe anonima class expression passare classe parametro valore factory
livello: base
vedi: js.classe-crea, js.classe-mixin-funzione

```js
const Punto = class {
  constructor(x, y) {
    this.x = x
    this.y = y
  }
}
const crea = (Classe, ...argomenti) => new Classe(...argomenti)
console.log(crea(Punto, 1, 2), Punto.name)
```

```uscita
Punto { x: 1, y: 2 } Punto
```

## Creare istanze con un metodo statico {#classe-fabbrica-statica}
sintassi: static daTesto(testo) { return new Classe(…) }
cosa: Un metodo statico può funzionare da costruttore alternativo: legge un formato diverso e restituisce l’istanza. Il nome dice che cosa legge (`daTesto`, `daJson`).
cerca: static factory costruttore alternativo from create metodo statico istanza parsing
livello: base
vedi: js.classe-static

```js
class Contatto {
  constructor(nome, email) {
    this.nome = nome
    this.email = email
  }

  static daTesto(riga) {
    const [nome, email] = riga.split(',')
    return new Contatto(nome.trim(), email.trim())
  }
}
console.log(Contatto.daTesto('Anna Bianchi, anna@example.com'))
```

```uscita
Contatto { nome: 'Anna Bianchi', email: 'anna@example.com' }
```

## Ereditare i metodi statici {#classe-statici-ereditati}
sintassi: static crea() { return new this() }
cosa: Le sottoclassi ereditano i metodi statici. Dentro uno statico `this` è la classe da cui lo chiami, quindi `new this()` crea l’istanza giusta.
cerca: static ereditati sottoclasse new this factory metodo statico extends polimorfismo
livello: medio
vedi: js.classe-extends, js.classe-fabbrica-statica

```js
class Base {
  static crea() {
    return new this()
  }

  nome() {
    return 'base'
  }
}
class Figlia extends Base {
  nome() {
    return 'figlia'
  }
}
console.log(Figlia.crea().nome(), Base.crea().nome())
```

```uscita
figlia base
```

## Nascondere un metodo statico {#classe-statico-privato}
sintassi: static #metodo() { … } · static #campo
cosa: `static #nome` nasconde un metodo o un campo della classe: solo il codice dentro la classe può usarlo.
cerca: static privato #metodo campo statico privato nascosto classe interno
livello: medio
vedi: js.classe-privato, js.classe-static

```js
class Id {
  static #contatore = 0

  static #prossimo() {
    return ++Id.#contatore
  }

  static nuovo() {
    return `ID-${Id.#prossimo()}`
  }
}
console.log(Id.nuovo(), Id.nuovo())
```

```uscita
ID-1 ID-2
```

## Esporre un valore calcolato in sola lettura {#classe-getter-calcolato}
sintassi: get nome() { return … }
cosa: Un getter senza setter produce un valore derivato che non si può assegnare: in strict mode scrivere lancia `TypeError`.
cerca: getter sola lettura read only proprietà calcolata derivata area setter mancante TypeError
livello: base
vedi: js.classe-getter-setter

```js
class Rettangolo {
  larghezza = 3
  altezza = 4
  get area() {
    return this.larghezza * this.altezza
  }
}
const r = new Rettangolo()
console.log(r.area)
try {
  r.area = 1
} catch (errore) {
  console.log(errore.name, errore.message)
}
```

```uscita
12
TypeError Cannot set property area of #<Rettangolo> which has only a getter
```

## Validare un valore con un setter {#classe-setter-validazione}
sintassi: set nome(valore) { … }
cosa: Un setter intercetta ogni assegnazione: controlla il valore e lo salva in un campo privato. Lo stato non può diventare incoerente.
cerca: setter validazione controllo valore campo privato proprietà assegnazione invariante
livello: base
vedi: js.classe-getter-setter, js.classe-privato

```js
class Contatto {
  #email = ''
  get email() { return this.#email }
  set email(valore) {
    if (!valore.includes('@')) throw new Error('email non valida')
    this.#email = valore
  }
}
const c = new Contatto()
c.email = 'anna@example.com'
console.log(c.email)
try { c.email = 'sbagliata' } catch (errore) { console.log(errore.message) }
```

```uscita
anna@example.com
email non valida
```

## Capire l’ordine di inizializzazione di una classe {#classe-ordine-init}
sintassi: class B extends A { campo = …; constructor() { super() } }
cosa: Prima gira il costruttore della classe base, con i suoi campi; poi, appena `super()` ritorna, si inizializzano i campi della derivata e infine il resto del suo costruttore.
cerca: ordine inizializzazione campi costruttore super classe base derivata campo istanza sequenza
livello: avanzato
vedi: js.classe-campi, js.classe-sovrascrivi

```js
class Base {
  campo = console.log('campo base')
  constructor() {
    console.log('costruttore base')
  }
}
class Derivata extends Base {
  campo = console.log('campo derivata')
  constructor() {
    super()
    console.log('costruttore derivata')
  }
}
new Derivata()
```

```uscita
campo base
costruttore base
campo derivata
costruttore derivata
```

## Chiamare super prima di usare this {#classe-super-prima-this}
sintassi: constructor() { super(); this.campo = … }
cosa: Nel costruttore di una classe derivata `this` non esiste finché non chiami `super()`. Usarlo prima lancia `ReferenceError`.
cerca: super prima di this ReferenceError Must call super constructor derived costruttore extends
livello: medio
vedi: js.classe-extends, js.classe-sovrascrivi

```js
class Animale {
  constructor(nome) {
    this.nome = nome
  }
}
class Cane extends Animale {
  constructor(nome) {
    try { this.razza = 'meticcio' } catch (errore) { console.log(errore.name) }
    super(nome)
  }
}
console.log(new Cane('Rex').nome)
```

```uscita
ReferenceError
Rex
```

## Usare super in un oggetto letterale {#super-oggetto-letterale}
sintassi: { __proto__: base, metodo() { super.metodo() } }
cosa: `super` funziona nei metodi abbreviati di un oggetto letterale e punta al suo prototipo, non solo nelle classi.
cerca: super oggetto letterale __proto__ prototipo metodo abbreviato ereditare senza classe
livello: medio
vedi: js.proto-letterale, js.classe-sovrascrivi

```js
const base = {
  saluta() {
    return 'ciao'
  },
}
const figlio = {
  __proto__: base,
  saluta() {
    return `${super.saluta()} dal figlio`
  },
}
console.log(figlio.saluta())
```

```uscita
ciao dal figlio
```

## Comporre invece di ereditare {#classe-composizione}
sintassi: constructor(dipendenza) { this.#dipendenza = dipendenza }
cosa: Se un oggetto «ha» un altro oggetto non serve `extends`: lo ricevi nel costruttore e lo usi. Così lo puoi sostituire facilmente, anche nei test.
cerca: composizione ereditarietà has-a dipendenza iniettare oggetto delegare extends alternativa
concetto: oggetto.composizione
livello: base
vedi: js.classe-extends, js.iniezione-dipendenze

```js
class Registro {
  scrivi(messaggio) { console.log(`[log] ${messaggio}`) }
}
class Rubrica {
  #registro
  constructor(registro) { this.#registro = registro }
  aggiungi(nome) { this.#registro.scrivi(`aggiunto ${nome}`) }
}
new Rubrica(new Registro()).aggiungi('Anna')
```

```uscita
[log] aggiunto Anna
```

## Comporre classi con una funzione mixin {#classe-mixin-funzione}
sintassi: const Mixin = (Base) => class extends Base { … }
cosa: Una funzione che riceve una classe e ne restituisce una derivata aggiunge funzioni a qualsiasi base. Si possono impilare più mixin.
cerca: mixin classe funzione extends Base composizione capacità comportamenti multipli ereditarietà
livello: medio
vedi: js.mixin-prototipo, js.classe-espressione

```js
const ConData = (Base) => class extends Base {
  creato = '2027-01-01'
}
const Serializzabile = (Base) => class extends Base {
  serializza() { return JSON.stringify(this) }
}
class Contatto {
  nome = 'Anna'
}
class ContattoCompleto extends Serializzabile(ConData(Contatto)) {}
console.log(new ContattoCompleto().serializza())
```

```uscita
{"nome":"Anna","creato":"2027-01-01"}
```

## Concatenare le chiamate ai metodi {#classe-concatenabili}
sintassi: metodo() { …; return this }
cosa: Un metodo che restituisce `this` permette di concatenare le chiamate in una sola espressione (interfaccia fluente).
cerca: fluent interface method chaining concatenare chiamate return this catena metodi
livello: base
vedi: js.pattern-builder

```js
class Ricerca {
  #parti = []
  da(tabella) {
    this.#parti.push(`FROM ${tabella}`)
    return this
  }
  dove(condizione) {
    this.#parti.push(`WHERE ${condizione}`)
    return this
  }
  testo() { return this.#parti.join(' ') }
}
console.log(new Ricerca().da('contatti').dove("citta = 'Roma'").testo())
```

```uscita
FROM contatti WHERE citta = 'Roma'
```

## Estendere Map con valori predefiniti {#classe-estendi-map}
sintassi: class Nome extends Map { get(chiave) { … } }
cosa: Le classi native come `Map`, `Set`, `Array` ed `Error` si possono estendere. Qui `get` restituisce un valore di riserva per le chiavi mancanti.
cerca: extends Map valore predefinito defaultdict sottoclasse Map chiave mancante super.get
livello: medio
vedi: js.classe-estendi-array, js.map-leggi

```js
class MappaPredefinita extends Map {
  constructor(predefinito) {
    super()
    this.predefinito = predefinito
  }

  get(chiave) {
    return this.has(chiave) ? super.get(chiave) : this.predefinito()
  }
}
const conteggi = new MappaPredefinita(() => 0)
conteggi.set('a', 5)
console.log(conteggi.get('a'), conteggi.get('b'), conteggi.size)
```

```uscita
5 0 1
```

## Elencare i metodi di una classe {#classe-elenca-metodi}
sintassi: Object.getOwnPropertyNames(Classe.prototype)
cosa: I metodi non sono enumerabili, quindi `Object.keys` non li mostra. `getOwnPropertyNames` sul prototipo elenca quelli di istanza, sulla classe quelli statici.
cerca: elencare metodi classe getOwnPropertyNames prototype riflessione introspezione metodi statici
livello: medio
vedi: js.object-keys, js.prototipo-metodi

```js
class Contatto {
  saluta() {}
  elimina() {}
  static crea() {}
}
console.log(Object.getOwnPropertyNames(Contatto.prototype))
console.log(Object.getOwnPropertyNames(Contatto))
```

```uscita
[ 'constructor', 'saluta', 'elimina' ]
[ 'length', 'name', 'prototype', 'crea' ]
```

## Definire un oggetto valore immutabile {#classe-immutabile}
sintassi: Object.freeze(this) · metodo che restituisce una nuova istanza
cosa: Un oggetto valore non cambia mai: congeli `this` nel costruttore e i metodi «di modifica» restituiscono una nuova istanza.
cerca: immutabile value object freeze this nuova istanza with punto coordinate non modificabile
concetto: oggetto.immutabile
livello: medio
vedi: js.object-freeze, js.elenco-cambia

```js
class Punto {
  constructor(x, y) {
    this.x = x
    this.y = y
    Object.freeze(this)
  }

  conX(x) {
    return new Punto(x, this.y)
  }
}
const p = new Punto(1, 2)
const q = p.conX(5)
console.log(p, q)
```

```uscita
Punto { x: 1, y: 2 } Punto { x: 5, y: 2 }
```

## Definire un enum con una classe {#classe-enum}
sintassi: static VALORE = new Classe(…)
cosa: Con i campi statici crei un numero fisso di istanze con nome. Si confrontano con `===`, portano dati e metodi, e `instanceof` le riconosce.
cerca: enum classe costanti statiche istanze fisse valori ammessi stato tipo enumerato
livello: medio
vedi: js.enum-freeze, js.classe-static

```js
class Stato {
  static ATTIVO = new Stato('attivo')
  static SOSPESO = new Stato('sospeso')

  constructor(nome) {
    this.nome = nome
  }

  toString() {
    return this.nome
  }
}
console.log(String(Stato.ATTIVO), Stato.ATTIVO === Stato.ATTIVO, Stato.SOSPESO instanceof Stato)
```

```uscita
attivo true true
```

## Calcolare il nome di un metodo {#classe-nome-calcolato}
sintassi: [espressione]() { … } · static [espressione]() { … }
cosa: Le parentesi quadre permettono di scegliere il nome di un metodo con un’espressione o con un simbolo, anche per i metodi statici.
cerca: metodo calcolato computed method name nome dinamico quadre simbolo classe
livello: medio
vedi: js.oggetto-chiave-calcolata

```js
const azione = 'elimina'
class Rubrica {
  [azione]() {
    return 'eliminato'
  }

  static ['crea' + 'Vuota']() {
    return new Rubrica()
  }
}
console.log(new Rubrica().elimina(), Rubrica.creaVuota() instanceof Rubrica)
```

```uscita
eliminato true
```

## Sapere che i campi privati non si copiano {#classe-privato-invisibile}
sintassi: #nome
cosa: I campi privati sono invisibili a `Object.keys`, a `JSON.stringify` e allo spread, e leggerli da fuori è un errore di sintassi. Per esporli serve un metodo o `toJSON`.
cerca: privato JSON.stringify spread keys non enumerabile #campo SyntaxError visibile copia
livello: medio
vedi: js.classe-privato, js.json-tojson

```js
class Conto {
  #saldo = 100
  titolare = 'Anna'
}
const conto = new Conto()
console.log(JSON.stringify(conto), Object.keys(conto))
console.log({ ...conto })
try {
  eval('conto.#saldo')
} catch (errore) {
  console.log(errore.name)
}
```

```uscita
{"titolare":"Anna"} [ 'titolare' ]
{ titolare: 'Anna' }
SyntaxError
```

## Obbligare le sottoclassi a implementare un metodo {#classe-astratta-metodi}
sintassi: metodo() { throw new Error('da implementare') }
cosa: JavaScript non ha metodi astratti. Il metodo della base lancia un errore con il nome della classe: chi eredita lo deve ridefinire.
cerca: metodo astratto abstract da implementare sottoclasse errore template method classe base
livello: medio
vedi: js.classe-new-target, js.classe-sovrascrivi

```js
class Forma {
  area() {
    throw new Error(`${this.constructor.name} deve implementare area()`)
  }
  descrivi() { return `${this.constructor.name}: ${this.area()}` }
}
class Quadrato extends Forma {
  lato = 3
  area() { return this.lato ** 2 }
}
class Vuota extends Forma {}
console.log(new Quadrato().descrivi())
try { new Vuota().descrivi() } catch (errore) { console.log(errore.message) }
```

```uscita
Quadrato: 9
Vuota deve implementare area()
```

## Passare le opzioni al costruttore con un oggetto {#classe-opzioni-costruttore}
sintassi: constructor({ a, b = valore } = {})
cosa: Con un solo parametro oggetto, destrutturato con valori predefiniti, le chiamate restano leggibili anche con molte opzioni e non conta l’ordine.
cerca: costruttore opzioni oggetto parametri nominati destrutturazione valori predefiniti options config
livello: base
vedi: js.destruttura-parametri, js.classe-costruttore

```js
class Contatto {
  constructor({ nome, citta = 'Roma', preferito = false } = {}) {
    Object.assign(this, { nome, citta, preferito })
  }
}
console.log(new Contatto({ nome: 'Anna' }))
console.log(new Contatto({ nome: 'Marco', citta: 'Milano' }))
```

```uscita
Contatto { nome: 'Anna', citta: 'Roma', preferito: false }
Contatto { nome: 'Marco', citta: 'Milano', preferito: false }
```

## Usare super in un getter {#classe-super-getter}
sintassi: get nome() { return super.nome + … }
cosa: `super.proprieta` legge anche i getter della classe base: la derivata li può ampliare senza riscriverli.
cerca: super getter ereditato proprietà classe base estendere getter descrizione override
livello: medio
vedi: js.classe-sovrascrivi, js.classe-getter-setter

```js
class Persona {
  get descrizione() {
    return 'persona'
  }
}
class Studente extends Persona {
  get descrizione() {
    return `${super.descrizione} + studente`
  }
}
console.log(new Studente().descrizione)
```

```uscita
persona + studente
```

## Scegliere il tipo restituito da map e filter {#classe-species}
sintassi: static get [Symbol.species]() { return Array }
cosa: `map`, `filter` e `slice` creano il risultato con il costruttore della sottoclasse. `Symbol.species` permette di scegliere un’altra classe.
cerca: Symbol.species sottoclasse Array map filter risultato costruttore extends Array tipo restituito
livello: avanzato
vedi: js.classe-estendi-array

```js
class Lista extends Array {
  somma() {
    return this.reduce((totale, n) => totale + n, 0)
  }
}
class ListaSemplice extends Array {
  static get [Symbol.species]() {
    return Array
  }
}
console.log(Lista.from([1, 2, 3]).map((n) => n * 2).somma())
console.log(ListaSemplice.from([1, 2]).map((n) => n) instanceof ListaSemplice)
```

```uscita
12
false
```
