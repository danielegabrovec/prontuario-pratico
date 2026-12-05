---
argomento: oggetti
titolo: Oggetti e classi
intro: Oggetti letterali, Object.*, copie, getter e setter, classi, campi privati ed ereditarietà. Per mixin, statici e tecniche avanzate vedi «Classi: modelli e tecniche».
---

## Creare un oggetto {#oggetto-crea}
sintassi: const oggetto = { chiave: valore, … }
cosa: Un oggetto letterale raggruppa coppie nome-valore tra graffe. È il modo più comune per rappresentare un record come un contatto.
cerca: oggetto letterale record struttura proprietà chiave valore graffe object
concetto: oggetto.crea
livello: base
vedi: js.oggetto-leggi, js.oggetto-struttura

I valori possono essere di qualunque tipo: numeri, testi, array, altri oggetti, funzioni.

```js
const contatto = {
  nome: 'Anna',
  cognome: 'Bianchi',
  gruppi: ['Famiglia', 'Amici'],
}
console.log(contatto.nome, contatto.gruppi.length)
```

```uscita
Anna 2
```

## Leggere una proprietà {#oggetto-leggi}
sintassi: oggetto.chiave · oggetto['chiave'] · oggetto[variabile]
cosa: Il punto serve quando conosci il nome; le parentesi quadre quando il nome è in una variabile o contiene spazi e trattini. Una chiave assente dà `undefined`.
cerca: accedere proprietà punto parentesi quadre notazione chiave dinamica undefined
livello: base
vedi: js.accesso-sicuro, js.oggetto-chiave-calcolata

```js
const contatto = { nome: 'Marco', 'codice-fiscale': 'XYZ' }
const campo = 'nome'
console.log(contatto.nome, contatto[campo], contatto['codice-fiscale'], contatto.eta)
```

```uscita
Marco Marco XYZ undefined
```

## Aggiungere o cambiare una proprietà {#oggetto-aggiungi}
sintassi: oggetto.chiave = valore
cosa: L’assegnazione crea la proprietà se non esiste e la sostituisce se esiste. Funziona anche su un oggetto `const`: il nome è bloccato, il contenuto no.
cerca: assegnare modificare aggiornare scrivere nuova proprietà campo set
livello: base
vedi: js.object-freeze

```js
const contatto = { nome: 'Giulia' }
contatto.cognome = 'Amato'
contatto.nome = 'Giulia Maria'
console.log(contatto)
```

```uscita
{ nome: 'Giulia Maria', cognome: 'Amato' }
```

## Togliere una proprietà {#oggetto-elimina}
sintassi: delete oggetto.chiave
cosa: `delete` rimuove la proprietà e restituisce `true`. Per ottenere una copia senza alcune chiavi usa la destrutturazione con `…resto`.
cerca: delete rimuovere cancellare eliminare chiave proprietà omit escludere
livello: base
vedi: js.destruttura-resto
ex: rp:js/7#9

```js
const contatto = { nome: 'Luca', telefono: '333 000 0104', eta: 41 }
delete contatto.telefono
const { eta, ...senzaEta } = contatto
console.log(contatto, senzaEta)
```

```uscita
{ nome: 'Luca', eta: 41 } { nome: 'Luca' }
```

## Abbreviare le proprietà di un oggetto {#oggetto-abbreviato}
sintassi: { nome, eta } al posto di { nome: nome, eta: eta }
cosa: Se la variabile ha lo stesso nome della chiave, scrivi il nome una sola volta. Vale anche per i metodi: `saluta() { … }`.
cerca: shorthand abbreviazione scorciatoia chiave uguale variabile metodo breve
livello: base
ex: rp:js/7#1

```js
const nome = 'Sara'
const eta = 29
const persona = { nome, eta, saluta() { return `Ciao, sono ${nome}` } }
console.log(persona.saluta(), persona.eta)
```

```uscita
Ciao, sono Sara 29
```

## Calcolare il nome di una chiave {#oggetto-chiave-calcolata}
sintassi: { [espressione]: valore }
cosa: Le parentesi quadre nella definizione usano il risultato di un’espressione come nome della chiave. Utile per costruire oggetti da dati dinamici.
cerca: computed property chiave dinamica variabile nome costruire parentesi quadre
livello: medio
vedi: js.object-from-entries

```js
const campo = 'email'
const contatto = { [campo]: 'paolo@example.com', [`${campo}Lavoro`]: 'paolo@example.org' }
console.log(contatto)
```

```uscita
{ email: 'paolo@example.com', emailLavoro: 'paolo@example.org' }
```

## Mettere un metodo in un oggetto {#oggetto-metodo}
sintassi: { nome() { … } } · { nome: function () { … } }
cosa: Una funzione dentro un oggetto è un metodo; `this` è l’oggetto su cui lo chiami. Con una freccia `this` non è l’oggetto: per i metodi usa la forma breve.
cerca: metodo funzione dentro oggetto this freccia method
concetto: oggetto.metodo
livello: base
vedi: js.this-metodo, js.this-freccia

```js
const conto = {
  saldo: 100,
  versa(importo) {
    this.saldo += importo
    return this
  },
}
console.log(conto.versa(50).saldo)
```

```uscita
150
```

## Verificare se una proprietà esiste {#oggetto-ha-proprieta}
sintassi: Object.hasOwn(oggetto, 'chiave') · 'chiave' in oggetto
cosa: `Object.hasOwn` dice se la chiave è propria dell’oggetto, anche con valore `undefined`. Confrontare con `undefined` non distingue i due casi.
cerca: esiste chiave hasOwn in operatore controllare presente proprietà undefined
concetto: mappa.contiene-chiave
livello: base
da: ES2022
vedi: js.prototipo-propria, js.oggetto-leggi
ex: rp:js/7#8

```js
const contatto = { nome: 'Elena', telefono: undefined }
console.log(Object.hasOwn(contatto, 'telefono'))
console.log(Object.hasOwn(contatto, 'email'))
console.log(contatto.telefono === contatto.email)
```

```uscita
true
false
true
```

## Elencare le chiavi di un oggetto {#object-keys}
sintassi: Object.keys(oggetto)
cosa: Restituisce un array con i nomi delle proprietà proprie ed enumerabili, come testi.
cerca: chiavi nomi proprietà keys elencare oggetto array
concetto: mappa.chiavi
livello: base
vedi: js.object-values, js.object-entries, js.map-chiavi-valori
ex: rp:js/7#5

```js
const prezzi = { latte: 1.2, pane: 2.5, uova: 3.1 }
console.log(Object.keys(prezzi))
console.log(Object.keys(prezzi).length)
```

```uscita
[ 'latte', 'pane', 'uova' ]
3
```

## Elencare i valori di un oggetto {#object-values}
sintassi: Object.values(oggetto)
cosa: Restituisce un array con i valori delle proprietà proprie ed enumerabili, nello stesso ordine delle chiavi.
cerca: valori values elencare oggetto array somma totale
concetto: mappa.valori
livello: base
vedi: js.object-keys, js.somma-campo

```js
const prezzi = { latte: 1.2, pane: 2.5, uova: 3.1 }
const totale = Object.values(prezzi).reduce((somma, p) => somma + p, 0)
console.log(Object.values(prezzi), totale.toFixed(2))
```

```uscita
[ 1.2, 2.5, 3.1 ] 6.80
```

## Elencare le coppie chiave-valore {#object-entries}
sintassi: Object.entries(oggetto)
cosa: Restituisce un array di coppie `[chiave, valore]`. Si combina con `for…of` e la destrutturazione per scorrere un oggetto.
cerca: entries coppie chiave valore scorrere oggetto ciclo destrutturazione
concetto: mappa.scorri
livello: base
vedi: js.for-of-entries, js.ciclo-oggetto, js.object-from-entries
ex: rp:js/7#6

```js
const prezzi = { latte: 1.2, pane: 2.5 }
for (const [prodotto, euro] of Object.entries(prezzi)) {
  console.log(`${prodotto}: ${euro}`)
}
```

```uscita
latte: 1.2
pane: 2.5
```

## Creare un oggetto da coppie {#object-from-entries}
sintassi: Object.fromEntries(coppie)
cosa: Fa il contrario di `Object.entries`: costruisce un oggetto da un array di coppie o da una `Map`. Accetta qualunque iterabile di coppie.
cerca: fromEntries coppie array oggetto indice mappa convertire dizionario
concetto: mappa.da-coppie
livello: medio
da: ES2019
vedi: js.object-entries, js.indice-per-id, js.map-da-coppie
ex: rp:js/7#7

```js
const coppie = [['nome', 'Davide'], ['cognome', 'Marini']]
console.log(Object.fromEntries(coppie))
console.log(Object.fromEntries(new Map([['a', 1]])))
```

```uscita
{ nome: 'Davide', cognome: 'Marini' }
{ a: 1 }
```

## Trasformare i valori di un oggetto {#oggetto-trasforma-valori}
sintassi: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, f(v)]))
cosa: Non esiste un `map` per gli oggetti: si passa da `entries`, si trasforma ogni coppia e si torna all’oggetto con `fromEntries`.
cerca: map oggetto trasformare valori filtrare chiavi entries fromEntries pipeline
livello: medio
vedi: js.object-entries, js.object-from-entries

```js
const prezzi = { latte: 1.2, pane: 2.5, uova: 3.1 }
const scontati = Object.fromEntries(
  Object.entries(prezzi).map(([nome, euro]) => [nome, euro * 0.9]),
)
console.log(scontati.pane.toFixed(2), Object.keys(scontati))
```

```uscita
2.25 [ 'latte', 'pane', 'uova' ]
```

## Copiare un oggetto {#oggetto-copia}
sintassi: { ...oggetto } · Object.assign({}, oggetto)
cosa: Fa una copia superficiale: le proprietà sono copiate, ma gli oggetti annidati restano condivisi con l’originale. Per una copia completa usa `structuredClone`.
cerca: clonare duplicare copia superficiale shallow spread assign condiviso riferimento
concetto: oggetto.copia
livello: base
vedi: js.copia-profonda, js.spread-oggetto, js.object-assign

```js
const originale = { nome: 'Anna', gruppi: ['Famiglia'] }
const copia = { ...originale }
copia.nome = 'Anna B.'
copia.gruppi.push('Amici')
console.log(originale)
```

```uscita
{ nome: 'Anna', gruppi: [ 'Famiglia', 'Amici' ] }
```

## Unire oggetti con Object.assign {#object-assign}
sintassi: Object.assign(destinazione, origine1, origine2, …)
cosa: Copia le proprietà delle origini nella destinazione, da sinistra a destra: le ultime vincono. Modifica la destinazione, quindi di solito il primo argomento è `{}`.
cerca: assign unire merge combinare oggetti sovrascrivere predefiniti opzioni
livello: medio
vedi: js.spread-oggetto, js.oggetto-copia

```js
const predefiniti = { lingua: 'it', tema: 'chiaro' }
const scelte = { tema: 'scuro' }
const opzioni = Object.assign({}, predefiniti, scelte)
console.log(opzioni, predefiniti)
```

```uscita
{ lingua: 'it', tema: 'scuro' } { lingua: 'it', tema: 'chiaro' }
```

## Conoscere i limiti di structuredClone {#structuredclone-limiti}
sintassi: structuredClone(valore)
cosa: Le funzioni non si possono copiare e lanciano `DataCloneError`. Le istanze di classe diventano oggetti semplici: perdono prototipo e metodi.
cerca: structuredClone errore funzione classe prototipo DataCloneError metodi persi
livello: avanzato
vedi: js.copia-profonda, js.json-copia-confronto

```js
class Punto { constructor(x) { this.x = x } }
console.log(structuredClone(new Punto(1)) instanceof Punto)
try {
  structuredClone({ saluta() {} })
} catch (errore) {
  console.log(errore.name)
}
```

```uscita
false
DataCloneError
```

## Impedire modifiche con Object.freeze {#object-freeze}
sintassi: Object.freeze(oggetto)
cosa: Rende l’oggetto immutabile: non si aggiungono, tolgono o cambiano proprietà. Nei moduli (modalità strict) il tentativo lancia `TypeError`. Il blocco è solo superficiale.
cerca: freeze immutabile congelare costante isFrozen sola lettura bloccare
concetto: oggetto.congela
livello: medio
vedi: js.enum-freeze, js.object-seal

```js
const config = Object.freeze({ lingua: 'it', limiti: { max: 5 } })
try {
  config.lingua = 'en'
} catch (errore) {
  console.log(errore.name)
}
config.limiti.max = 9
console.log(Object.isFrozen(config), config.lingua, config.limiti.max)
```

```uscita
TypeError
true it 9
```

## Bloccare la struttura con Object.seal {#object-seal}
sintassi: Object.seal(oggetto)
cosa: Con `seal` i valori esistenti si possono ancora cambiare, ma non si aggiungono né tolgono proprietà. È una via di mezzo tra niente e `freeze`.
cerca: seal sigillare preventExtensions struttura fissa non estendibile isSealed
livello: avanzato
vedi: js.object-freeze

```js
const scheda = Object.seal({ voto: 7 })
scheda.voto = 8
try {
  scheda.note = 'ok'
} catch (errore) {
  console.log(errore.name)
}
console.log(scheda, Object.isSealed(scheda))
```

```uscita
TypeError
{ voto: 8 } true
```

## Definire una proprietà con Object.defineProperty {#object-define-property}
sintassi: Object.defineProperty(oggetto, 'chiave', { value, writable, enumerable, configurable })
cosa: Permette di controllare una proprietà nei dettagli. I flag omessi valgono `false`: la proprietà nasce non modificabile e nascosta a `Object.keys` e a `JSON.stringify`.
cerca: descrittore defineProperty writable enumerable configurable getOwnPropertyDescriptor nascosta
livello: avanzato
vedi: js.oggetto-getter

```js
const contatto = { nome: 'Anna' }
Object.defineProperty(contatto, 'id', { value: 7, enumerable: false })
console.log(contatto.id, Object.keys(contatto), JSON.stringify(contatto))
console.log(Object.getOwnPropertyDescriptor(contatto, 'id').writable)
```

```uscita
7 [ 'nome' ] {"nome":"Anna"}
false
```

## Prevedere l’ordine delle chiavi di un oggetto {#oggetto-ordine-chiavi}
sintassi: Object.keys(oggetto)
cosa: Le chiavi che sono numeri interi vengono per prime, in ordine crescente; poi le altre, nell’ordine di inserimento. Se l’ordine conta usa una `Map`.
cerca: ordine chiavi numeri interi inserimento sorted keys sorpresa map
livello: medio
vedi: js.map-crea, js.object-keys

```js
const voci = { b: 1, 2: 'due', a: 2, 1: 'uno' }
console.log(Object.keys(voci))
```

```uscita
[ '1', '2', 'b', 'a' ]
```

## Convertire un oggetto in JSON {#json-stringify}
sintassi: JSON.stringify(valore, sostituto, rientro)
cosa: Trasforma un oggetto in testo JSON. `undefined` e le funzioni vengono omessi, le date diventano testo ISO. Il terzo argomento rientra l’output; il secondo, se è un array, elenca le chiavi da tenere.
cerca: JSON stringify serializzare oggetto testo indentare pretty print replacer toJSON salvare
concetto: json.in-testo
livello: base
vedi: js.json-parse, js.classe-to-string, js.json-indentazione, js.json-replacer-funzione
ex: rp:js/14#1

```js
const contatto = { nome: 'Anna', nota: undefined, quando: new Date(Date.UTC(2026, 0, 15)) }
console.log(JSON.stringify(contatto))
console.log(JSON.stringify({ nome: 'Anna', gruppi: ['Famiglia'] }, null, 2))
console.log(JSON.stringify({ nome: 'Anna', eta: 31 }, ['nome']))
```

```uscita
{"nome":"Anna","quando":"2026-01-15T00:00:00.000Z"}
{
  "nome": "Anna",
  "gruppi": [
    "Famiglia"
  ]
}
{"nome":"Anna"}
```

## Leggere un testo JSON {#json-parse}
sintassi: JSON.parse(testo, riattivatore)
cosa: Trasforma un testo JSON in valori JavaScript. Se il testo non è JSON valido lancia `SyntaxError`: avvolgilo in un `try`. Il secondo argomento può convertire i valori, per esempio in `Date`.
cerca: JSON parse leggere deserializzare testo oggetto reviver SyntaxError non valido
concetto: json.da-testo
livello: base
vedi: js.json-stringify, js.catch-senza-variabile, js.json-reviver-date, js.json-errore-parse
ex: rp:js/14#2

```js
const testo = '{"nome":"Anna","iscritto":"2026-01-15"}'
const contatto = JSON.parse(testo, (chiave, valore) =>
  chiave === 'iscritto' ? new Date(valore) : valore)
console.log(contatto.iscritto.getUTCFullYear())
try {
  JSON.parse(`{'a': 1}`)
} catch (errore) {
  console.log(errore.name)
}
```

```uscita
2026
SyntaxError
```

## Calcolare una proprietà con un getter {#oggetto-getter}
sintassi: { get nome() { return … }, set nome(valore) { … } }
cosa: Un getter si legge come una proprietà ma esegue una funzione: calcola il valore al momento. Senza setter la proprietà è di sola lettura.
cerca: get set accessor proprietà calcolata sola lettura letterale
livello: medio
vedi: js.classe-getter-setter

```js
const rettangolo = {
  base: 4,
  altezza: 3,
  get area() { return this.base * this.altezza },
}
rettangolo.base = 10
console.log(rettangolo.area)
```

```uscita
30
```

## Definire una struttura dati semplice {#oggetto-struttura}
sintassi: const creaPunto = (x, y) => ({ x, y })
cosa: Per dati senza comportamento serve solo un oggetto letterale creato da una funzione. Le parentesi attorno alle graffe dicono che è un oggetto e non il corpo della freccia.
cerca: record struttura dati funzione fabbrica factory struct tupla oggetto semplice
concetto: oggetto.struttura-dati
livello: base
vedi: js.oggetto-crea, js.freccia-oggetto

```js
const creaContatto = (nome, email) => ({ nome, email, preferito: false })
const contatti = [
  creaContatto('Anna', 'anna@example.com'),
  creaContatto('Marco', 'marco@example.com'),
]
console.log(contatti[1])
```

```uscita
{ nome: 'Marco', email: 'marco@example.com', preferito: false }
```

## Dichiarare una classe {#classe-crea}
sintassi: class Nome { … }
cosa: Una classe è un modello per creare oggetti con gli stessi campi e metodi. Si istanzia con `new`. Le classi non si possono chiamare senza `new`.
cerca: class classe istanza new modello oop dichiarare oggetto
concetto: oggetto.classe
livello: base
vedi: js.classe-costruttore, js.classe-metodo
ex: pl:javascript/js-cap7-classi-oop#1

```js
class Contatto {
  nome = 'senza nome'
}
const c = new Contatto()
console.log(c, typeof Contatto)
```

```uscita
Contatto { nome: 'senza nome' } function
```

## Inizializzare un oggetto con il costruttore {#classe-costruttore}
sintassi: class Nome { constructor(parametri) { this.campo = … } }
cosa: `constructor` viene eseguito a ogni `new` e inizializza l’istanza. Ce ne può essere uno solo per classe.
cerca: constructor costruttore inizializzare this new parametri istanza
concetto: oggetto.costruttore
livello: base
vedi: js.classe-crea, js.classe-campi
ex: pl:javascript/js-cap7-classi-oop#1

```js
class Contatto {
  constructor(nome, email) {
    this.nome = nome
    this.email = email
  }
}
console.log(new Contatto('Giulia', 'giulia@example.com'))
```

```uscita
Contatto { nome: 'Giulia', email: 'giulia@example.com' }
```

## Dichiarare i campi di una classe {#classe-campi}
sintassi: class Nome { campo = valorePredefinito }
cosa: I campi dichiarati nel corpo della classe nascono a ogni `new`, prima del costruttore (nelle classi figlie, dopo `super()`). Servono per i valori predefiniti e per le frecce che ricordano `this`.
cerca: campo field proprietà istanza valore predefinito inizializzatore freccia this
livello: medio
vedi: js.classe-costruttore, js.classe-privato, js.classe-metodo-freccia

```js
class Carrello {
  prodotti = []
  aggiungi = (nome) => this.prodotti.push(nome)
}
const carrello = new Carrello()
const { aggiungi } = carrello
aggiungi('latte')
console.log(carrello.prodotti)
```

```uscita
[ 'latte' ]
```

## Scrivere i metodi di una classe {#classe-metodo}
sintassi: class Nome { metodo(parametri) { … } }
cosa: I metodi si scrivono senza `function`, sono condivisi da tutte le istanze (stanno nel prototipo) e usano `this`. Restituire `this` permette di concatenare le chiamate.
cerca: metodo method this concatenare fluent chaining istanza prototipo
concetto: oggetto.metodo
livello: base
vedi: js.this-metodo, js.prototipo-metodi
ex: pl:javascript/js-cap7-classi-oop#2

```js
class Totale {
  somma = 0
  aggiungi(n) {
    this.somma += n
    return this
  }
}
console.log(new Totale().aggiungi(5).aggiungi(7).somma)
```

```uscita
12
```

## Nascondere campi e metodi con # {#classe-privato}
sintassi: class Nome { #campo = 0; #metodo() { … } }
cosa: Il prefisso `#` rende il nome visibile solo dentro la classe: da fuori leggerlo è un errore di sintassi. È una privacy vera, non una convenzione.
cerca: privato private hash incapsulamento nascosto campo # metodo privato
concetto: oggetto.privato
livello: medio
vedi: js.classe-getter-setter, js.classe-privato-in, js.classe-privato-invisibile
ex: pl:javascript/js-cap7-classi-oop#3

```js
class Conto {
  #saldo = 0
  versa(importo) { this.#saldo += importo }
  get saldo() { return this.#saldo }
}
const conto = new Conto()
conto.versa(80)
console.log(conto.saldo, Object.keys(conto))
```

```uscita
80 []
```

## Controllare un campo privato con in {#classe-privato-in}
sintassi: #campo in oggetto
cosa: Dentro la classe, `#campo in oggetto` dice se l’oggetto è stato creato da quella classe. È più robusto di `instanceof`, che si può ingannare.
cerca: brand check privato in verificare istanza campo # appartiene
livello: avanzato
da: ES2022
vedi: js.classe-privato, js.classe-instanceof

```js
class Token {
  #valore = 1
  static valido(oggetto) { return #valore in oggetto }
}
console.log(Token.valido(new Token()), Token.valido({}))
```

```uscita
true false
```

## Definire metodi e campi statici {#classe-static}
sintassi: class Nome { static campo = …; static metodo() { … } }
cosa: Ciò che è `static` appartiene alla classe, non alle istanze: si chiama come `Nome.metodo()`. Serve per utilità e costruttori alternativi.
cerca: static statico metodo classe factory costruttore alternativo contatore
concetto: oggetto.metodo-statico
livello: medio
vedi: js.classe-static-blocco, js.classe-fabbrica-statica, js.classe-statici-ereditati

```js
class Contatto {
  static creati = 0
  static da(testo) {
    const [nome, email] = testo.split(',')
    Contatto.creati++
    return new Contatto(nome, email)
  }
  constructor(nome, email) { this.nome = nome; this.email = email }
}
console.log(Contatto.da('Paolo,paolo@example.com'), Contatto.creati)
```

```uscita
Contatto { nome: 'Paolo', email: 'paolo@example.com' } 1
```

## Inizializzare una classe con un blocco static {#classe-static-blocco}
sintassi: class Nome { static { … } }
cosa: Un blocco `static { … }` gira una volta, quando la classe viene definita. Serve per inizializzazioni che non stanno in una sola espressione.
cerca: static block inizializzazione classe una volta setup tabella
livello: avanzato
da: ES2022
vedi: js.classe-static

```js
class Colori {
  static elenco
  static {
    Colori.elenco = ['rosso', 'verde'].map((c) => c.toUpperCase())
  }
}
console.log(Colori.elenco)
```

```uscita
[ 'ROSSO', 'VERDE' ]
```

## Definire getter e setter in una classe {#classe-getter-setter}
sintassi: get nome() { … } · set nome(valore) { … }
cosa: Il getter espone un valore calcolato, il setter intercetta le assegnazioni e può validarle. Si usano come proprietà normali, senza parentesi.
cerca: getter setter accessor proprietà validazione calcolata get set
concetto: oggetto.proprieta
livello: medio
vedi: js.classe-privato, js.oggetto-getter
ex: pl:javascript/js-cap7-classi-oop#4

```js
class Termometro {
  #celsius = 0
  get fahrenheit() { return this.#celsius * 1.8 + 32 }
  set celsius(valore) {
    if (valore < -273.15) throw new RangeError('Troppo freddo')
    this.#celsius = valore
  }
}
const t = new Termometro()
t.celsius = 100
console.log(t.fahrenheit)
```

```uscita
212
```

## Estendere una classe con extends {#classe-extends}
sintassi: class Figlia extends Madre { constructor(…) { super(…) } }
cosa: `extends` eredita campi e metodi della madre. Nel costruttore della figlia chiama `super(…)` prima di usare `this`, altrimenti è un errore.
cerca: extends super ereditarietà sottoclasse figlia madre padre ereditare
concetto: oggetto.eredita
livello: base
vedi: js.classe-sovrascrivi, js.classe-instanceof
ex: pl:javascript/js-cap7-classi-oop#5

```js
class Persona {
  constructor(nome) { this.nome = nome }
}
class Cliente extends Persona {
  constructor(nome, codice) {
    super(nome)
    this.codice = codice
  }
}
console.log(new Cliente('Sara', 'C-12'))
```

```uscita
Cliente { nome: 'Sara', codice: 'C-12' }
```

## Ridefinire un metodo e chiamare super {#classe-sovrascrivi}
sintassi: super.metodo(argomenti)
cosa: La figlia può riscrivere un metodo della madre. Con `super.metodo()` riusa la versione originale e ci aggiunge qualcosa.
cerca: override sovrascrivere ridefinire super metodo polimorfismo madre
concetto: oggetto.sovrascrivi
livello: medio
vedi: js.classe-extends

```js
class Persona {
  presenta() { return 'Sono una persona' }
}
class Cliente extends Persona {
  presenta() { return `${super.presenta()} e sono un cliente` }
}
console.log(new Cliente().presenta())
```

```uscita
Sono una persona e sono un cliente
```

## Verificare di che classe è un oggetto {#classe-instanceof}
sintassi: oggetto instanceof Classe
cosa: Restituisce `true` se `Classe.prototype` compare nella catena dei prototipi dell’oggetto, quindi anche per le classi madri. Non funziona sui valori primitivi.
cerca: instanceof tipo classe verificare istanza appartiene catena prototipi
concetto: oggetto.istanza-di
livello: base
vedi: js.prototipo-catena, js.classe-privato-in
ex: pl:javascript/js-cap7-classi-oop#5

```js
class Persona {}
class Cliente extends Persona {}
const c = new Cliente()
console.log(c instanceof Cliente, c instanceof Persona, c instanceof Array, 'x' instanceof String)
```

```uscita
true true false false
```

## Rappresentare un oggetto come testo {#classe-to-string}
sintassi: toString() { … }
cosa: Definisci `toString` e il tuo oggetto si converte in testo nei template literal e nelle concatenazioni. Per il JSON usa invece `toJSON`.
cerca: toString testo stringa rappresentazione stampa toJSON template literal conversione
concetto: oggetto.testo
livello: medio
vedi: js.simbolo-to-primitive, js.json-stringify

```js
class Contatto {
  constructor(nome, email) { this.nome = nome; this.email = email }
  toString() { return `${this.nome} <${this.email}>` }
  toJSON() { return { nome: this.nome } }
}
const c = new Contatto('Anna', 'anna@example.com')
console.log(`${c}`, JSON.stringify(c))
```

```uscita
Anna <anna@example.com> {"nome":"Anna"}
```

## Definire l’uguaglianza tra oggetti {#classe-uguale}
sintassi: uguale(altro) { return … }
cosa: `===` confronta i riferimenti, non il contenuto: due oggetti uguali ma distinti sono diversi. Scrivi un metodo `uguale` che confronta i campi che contano.
cerca: equals uguaglianza confronto oggetti contenuto riferimento valore uguali
concetto: oggetto.uguaglianza
livello: medio
vedi: js.confronta-oggetti, js.object-is

```js
class Punto {
  constructor(x, y) { this.x = x; this.y = y }
  uguale(altro) { return this.x === altro.x && this.y === altro.y }
}
const a = new Punto(1, 2)
const b = new Punto(1, 2)
console.log(a === b, a.uguale(b))
```

```uscita
false true
```

## Estendere un tipo già esistente {#classe-estendi-array}
sintassi: class Nome extends Array { … }
cosa: Si può estendere `Array`, `Map`, `Error` e altri tipi nativi aggiungendo metodi. I metodi come `map` restituiscono istanze della nuova classe.
cerca: extends Array Map sottoclasse tipo nativo aggiungere metodi pila estensione
concetto: oggetto.estensione
livello: avanzato
vedi: js.classe-extends, js.errore-classe, js.classe-species, js.classe-estendi-map

```js
class Pila extends Array {
  cima() { return this.at(-1) }
}
const pila = Pila.of(1, 2, 3)
console.log(pila.cima(), pila.length, pila.map((n) => n * 2) instanceof Pila)
```

```uscita
3 3 true
```

## Impedire di istanziare una classe astratta {#classe-new-target}
sintassi: new.target
cosa: Dentro il costruttore `new.target` è la classe chiamata con `new`. Confrontandolo con la classe madre puoi impedire di istanziarla direttamente.
cerca: astratta abstract new.target impedire istanziare classe base costruttore
concetto: oggetto.classe-astratta
livello: avanzato
vedi: js.classe-extends

```js
class Forma {
  constructor() {
    if (new.target === Forma) throw new TypeError('Forma è astratta')
  }
}
class Cerchio extends Forma {}
console.log(new Cerchio() instanceof Forma)
try {
  new Forma()
} catch (errore) {
  console.log(errore.message)
}
```

```uscita
true
Forma è astratta
```

## Verificare se un oggetto è vuoto {#oggetto-vuoto}
sintassi: Object.keys(oggetto).length === 0
cosa: Un oggetto `{}` è truthy, quindi `if (oggetto)` non è sufficiente: conta le chiavi proprie con `Object.keys`. Lo stesso controllo vale per un array vuoto, che ha zero chiavi.
cerca: oggetto vuoto empty object isEmpty keys length controllare senza proprietà
concetto: mappa.vuota
livello: base
vedi: js.object-keys, js.trappola-array-vuoto

```js
const eVuoto = (oggetto) => Object.keys(oggetto).length === 0
console.log(eVuoto({}), eVuoto({ nome: 'Anna' }), eVuoto([]))
console.log(Boolean({}))
```

```uscita
true false true
true
```

## Invertire chiavi e valori di un oggetto {#oggetto-inverti}
sintassi: Object.fromEntries(Object.entries(oggetto).map(([chiave, valore]) => [valore, chiave]))
cosa: Scambia ogni coppia da `[chiave, valore]` a `[valore, chiave]` e ricostruisce l’oggetto. Se due chiavi hanno lo stesso valore, nel risultato resta solo l’ultima.
cerca: invertire scambiare chiavi valori reverse lookup dizionario inverso entries fromEntries
concetto: mappa.inverti
livello: medio
vedi: js.oggetto-trasforma-valori, js.object-from-entries

```js
const sigle = { it: 'Italia', fr: 'Francia', es: 'Spagna' }
const inverso = Object.fromEntries(
  Object.entries(sigle).map(([chiave, valore]) => [valore, chiave]),
)
console.log(inverso)
console.log(inverso.Francia)
```

```uscita
{ Italia: 'it', Francia: 'fr', Spagna: 'es' }
fr
```

## Unire due oggetti in profondità {#oggetto-merge-profondo}
sintassi: unisci(base, aggiunte) // ricorsiva sugli oggetti annidati
cosa: Lo spread `{ ...a, ...b }` sostituisce un intero oggetto annidato. Con una funzione ricorsiva unisci invece livello per livello e tieni le chiavi che `aggiunte` non nomina. L’originale non cambia.
cerca: deep merge unire annidati ricorsiva configurazione predefiniti opzioni lodash merge spread
livello: avanzato
vedi: js.spread-oggetto, js.pattern-opzioni, js.fn-annidato-immutabile

```js
const eOggetto = (v) => typeof v === 'object' && v !== null && !Array.isArray(v)
function unisci(base, aggiunte) {
  const risultato = { ...base }
  for (const [chiave, valore] of Object.entries(aggiunte)) {
    risultato[chiave] =
      eOggetto(valore) && eOggetto(base[chiave]) ? unisci(base[chiave], valore) : valore
  }
  return risultato
}
const predefinite = { tema: { colore: 'blu', font: 'serif' }, lingua: 'it' }
console.log(unisci(predefinite, { tema: { colore: 'rosso' } }))
console.log(predefinite.tema.colore)
```

```uscita
{ tema: { colore: 'rosso', font: 'serif' }, lingua: 'it' }
blu
```

## Confrontare due oggetti in profondità {#oggetto-uguale-profondo}
sintassi: isDeepStrictEqual(a, b)
cosa: `util.isDeepStrictEqual` di Node confronta contenuto e tipi di oggetti, array, date, `Map` e `Set`, senza badare all’ordine delle chiavi. Il trucco con `JSON.stringify` invece dipende da quell’ordine.
cerca: deep equal uguaglianza profonda isDeepStrictEqual isEqual confrontare oggetti array date node util
concetto: operatore.uguaglianza-profonda
livello: medio
vedi: js.confronta-oggetti, js.assert-deep-equal, js.json-chiavi-ordinate

```js
import { isDeepStrictEqual } from 'node:util'

const a = { nome: 'Anna', tag: ['a', 'b'], quando: new Date(0) }
const b = { quando: new Date(0), tag: ['a', 'b'], nome: 'Anna' }
console.log(a === b, JSON.stringify(a) === JSON.stringify(b))
console.log(isDeepStrictEqual(a, b), isDeepStrictEqual(a, { ...b, nome: 'Marco' }))
```

```uscita
false false
true false
```
