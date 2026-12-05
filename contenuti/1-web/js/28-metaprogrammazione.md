---
argomento: metaprogrammazione
titolo: Proxy, Reflect, simboli e descrittori
intro: Intercettare le operazioni sugli oggetti con Proxy e Reflect, controllare le proprietà con i descrittori, congelare, nascondere e liberare la memoria.
---

## Dare un valore predefinito alle chiavi mancanti {#meta-proxy-predefiniti}
sintassi: new Proxy(bersaglio, { get(bersaglio, chiave) { … } })
cosa: Un `Proxy` con la trappola `get` risponde al posto dell’oggetto. Qui le chiavi mancanti valgono `0`, così contare con `++` funziona subito.
cerca: Proxy get trap valore predefinito defaultdict contatore chiave mancante intercettare lettura
livello: medio
vedi: js.conta-occorrenze, js.meta-proxy-set-validazione

```js
const conteggi = new Proxy({}, {
  get: (bersaglio, chiave) => (chiave in bersaglio ? bersaglio[chiave] : 0),
})
conteggi.mele++
conteggi.mele++
console.log(conteggi.mele, conteggi.pere)
```

```uscita
2 0
```

## Validare le scritture con un Proxy {#meta-proxy-set-validazione}
sintassi: set(bersaglio, chiave, valore) { …; return true }
cosa: La trappola `set` intercetta ogni assegnazione: puoi rifiutare i valori sbagliati lanciando un errore. Deve restituire `true` quando la scrittura è consentita.
cerca: Proxy set trap validazione assegnazione controllo tipo rifiutare valore proprietà
livello: medio
vedi: js.classe-setter-validazione, js.meta-proxy-osservabile

```js
const contatto = new Proxy({}, {
  set(bersaglio, chiave, valore) {
    if (chiave === 'eta' && !Number.isInteger(valore)) throw new TypeError('eta deve essere intera')
    bersaglio[chiave] = valore
    return true
  },
})
contatto.eta = 30
try { contatto.eta = 'trenta' } catch (errore) { console.log(errore.message) }
console.log(contatto.eta)
```

```uscita
eta deve essere intera
30
```

## Nascondere proprietà con has, ownKeys e delete {#meta-proxy-has-delete}
sintassi: has · ownKeys · deleteProperty
cosa: Oltre a `get` e `set` un Proxy intercetta `in`, `Object.keys` e `delete`. Così un campo con prefisso `_` diventa invisibile e le cancellazioni si possono vietare.
cerca: Proxy has ownKeys deleteProperty nascondere proprietà private underscore in keys delete trap
livello: avanzato
vedi: js.meta-reflect-base, js.meta-reflect-ownkeys

```js
const visibile = (chiave) => typeof chiave !== 'string' || !chiave.startsWith('_')
const segreto = new Proxy({ nome: 'Anna', _pin: 1234 }, {
  has: (bersaglio, chiave) => visibile(chiave) && chiave in bersaglio,
  deleteProperty: () => false,
  ownKeys: (bersaglio) => Reflect.ownKeys(bersaglio).filter(visibile),
})
console.log('nome' in segreto, '_pin' in segreto)
console.log(Object.keys(segreto))
console.log(Reflect.deleteProperty(segreto, 'nome'))
```

```uscita
true false
[ 'nome' ]
false
```

## Avvisare quando un oggetto cambia {#meta-proxy-osservabile}
sintassi: new Proxy(oggetto, { set(…) { avvisa(); return Reflect.set(…) } })
cosa: Avvolgi lo stato in un Proxy: a ogni scrittura la trappola chiama una funzione. È l’idea alla base della reattività di molti framework.
cerca: Proxy osservabile reattivo observable stato cambia notifica set trap callback reactivity
livello: medio
vedi: js.meta-proxy-set-validazione, js.pattern-observer

```js
function osserva(oggetto, quandoCambia) {
  return new Proxy(oggetto, {
    set(bersaglio, chiave, valore) {
      quandoCambia(chiave, bersaglio[chiave], valore)
      return Reflect.set(bersaglio, chiave, valore)
    },
  })
}
const stato = osserva({ contatore: 0 }, (chiave, prima, dopo) => console.log(`${chiave}: ${prima} -> ${dopo}`))
stato.contatore++
stato.nome = 'Anna'
```

```uscita
contatore: 0 -> 1
nome: undefined -> Anna
```

## Usare indici negativi sugli array {#meta-proxy-indici-negativi}
sintassi: nomi[-1]
cosa: Un Proxy trasforma `array[-1]` nell’ultimo elemento, come in Python. Per il semplice caso dell’ultimo elemento esiste già `array.at(-1)`.
cerca: Proxy array indici negativi ultimo elemento negative index python slice at
livello: medio
vedi: js.array-at

```js
const negativi = (array) => new Proxy(array, {
  get(bersaglio, chiave, ricevitore) {
    if (typeof chiave === 'string' && /^-\d+$/.test(chiave)) {
      return bersaglio[bersaglio.length + Number(chiave)]
    }
    return Reflect.get(bersaglio, chiave, ricevitore)
  },
})
const nomi = negativi(['Anna', 'Marco', 'Giulia'])
console.log(nomi[-1], nomi[-2], nomi[0], nomi.length)
```

```uscita
Giulia Marco Anna 3
```

## Intercettare le chiamate di una funzione {#meta-proxy-apply}
sintassi: new Proxy(funzione, { apply(bersaglio, contesto, argomenti) { … } })
cosa: La trappola `apply` scatta a ogni chiamata della funzione avvolta: puoi registrare gli argomenti, misurare il tempo o cambiare il risultato.
cerca: Proxy apply trap funzione chiamata log argomenti wrapper decorare misurare
livello: medio
vedi: js.closure-conta-chiamate, js.meta-reflect-nei-trap

```js
function registrata(funzione) {
  return new Proxy(funzione, {
    apply(bersaglio, contesto, argomenti) {
      console.log(`chiamata ${bersaglio.name}(${argomenti.join(', ')})`)
      return Reflect.apply(bersaglio, contesto, argomenti)
    },
  })
}
const somma = registrata(function somma(a, b) { return a + b })
console.log(somma(2, 3))
```

```uscita
chiamata somma(2, 3)
5
```

## Disattivare un Proxy con revocable {#meta-proxy-revocabile}
sintassi: const { proxy, revoke } = Proxy.revocable(bersaglio, gestore)
cosa: Dopo `revoke()` ogni accesso al proxy lancia `TypeError`. Serve a dare accesso temporaneo a un oggetto e poi toglierlo.
cerca: Proxy.revocable revoke revocare accesso temporaneo capability disattivare proxy
livello: avanzato
vedi: js.meta-proxy-sola-lettura

```js
const { proxy, revoke } = Proxy.revocable({ nome: 'Anna' }, {})
console.log(proxy.nome)
revoke()
try {
  proxy.nome
} catch (errore) {
  console.log(errore.name, errore.message)
}
```

```uscita
Anna
TypeError Cannot perform 'get' on a proxy that has been revoked
```

## Creare una vista in sola lettura {#meta-proxy-sola-lettura}
sintassi: new Proxy(oggetto, { set() { throw … } })
cosa: A differenza di `Object.freeze` un Proxy non modifica l’oggetto originale: chi usa la vista non può scrivere, chi ha l’originale sì. Gli oggetti annidati vanno avvolti a loro volta.
cerca: Proxy sola lettura readonly vista immutabile profonda freeze alternativa set deleteProperty
livello: medio
vedi: js.object-freeze, js.meta-freeze-profondo

```js
function soloLettura(oggetto) {
  return new Proxy(oggetto, {
    get(bersaglio, chiave) {
      const valore = Reflect.get(bersaglio, chiave)
      return typeof valore === 'object' && valore !== null ? soloLettura(valore) : valore
    },
    set() { throw new TypeError('sola lettura') },
    deleteProperty() { throw new TypeError('sola lettura') },
  })
}
const config = soloLettura({ db: { porta: 5432 } })
console.log(config.db.porta)
try { config.db.porta = 1 } catch (errore) { console.log(errore.message) }
```

```uscita
5432
sola lettura
```

## Creare metodi al volo con un Proxy {#meta-proxy-metodi-dinamici}
sintassi: new Proxy({}, { get: (bersaglio, nome) => (…argomenti) => … })
cosa: Con `get` che restituisce una funzione, l’oggetto risponde a qualsiasi nome di metodo. È la base di client di API e di costruttori di query con sintassi a punti.
cerca: Proxy metodi dinamici method_missing noSuchMethod catch-all api client nome metodo qualsiasi
livello: medio
vedi: js.meta-proxy-predefiniti

```js
const api = new Proxy({}, {
  get: (bersaglio, nome) => (...argomenti) => `${String(nome)}(${argomenti.join(', ')})`,
})
console.log(api.saluta('Anna', 2))
console.log(api.qualsiasiCosa())
```

```uscita
saluta(Anna, 2)
qualsiasiCosa()
```

## Capire cosa vede un Proxy con push {#meta-proxy-array-push}
sintassi: new Proxy([], { set(…) { … } })
cosa: `push` su un array con Proxy scatena due `set`: uno per l’indice nuovo e uno per `length`. Chi osserva un array deve ignorare o raggruppare la seconda scrittura.
cerca: Proxy array push set length indice osservare array reattività trap metodi mutanti
livello: medio
vedi: js.meta-proxy-osservabile

```js
const registro = []
const nomi = new Proxy([], {
  set(bersaglio, chiave, valore) {
    registro.push(`${String(chiave)} = ${valore}`)
    return Reflect.set(bersaglio, chiave, valore)
  },
})
nomi.push('Anna')
console.log(registro)
```

```uscita
[ '0 = Anna', 'length = 1' ]
```

## Usare una Map dentro un Proxy {#meta-proxy-this-incompatibile}
sintassi: valore.bind(bersaglio)
cosa: I metodi di `Map` e `Set` usano slot interni che il Proxy non ha: `proxy.set(…)` lancia `TypeError`. Nella trappola `get` lega le funzioni al bersaglio con `bind`.
cerca: Proxy Map Set incompatible receiver TypeError bind metodi slot interni Method called
livello: avanzato
vedi: js.meta-proxy-predefiniti, js.map-crea

```js
const mappa = new Proxy(new Map(), {})
try { mappa.set('a', 1) } catch (errore) { console.log(errore.message) }
const corretta = new Proxy(new Map(), {
  get(bersaglio, chiave) {
    const valore = Reflect.get(bersaglio, chiave, bersaglio)
    return typeof valore === 'function' ? valore.bind(bersaglio) : valore
  },
})
corretta.set('a', 1)
console.log(corretta.get('a'), corretta.size)
```

```uscita
Method Map.prototype.set called on incompatible receiver #<Map>
1 1
```

## Usare Reflect al posto degli operatori {#meta-reflect-base}
sintassi: Reflect.has · Reflect.get · Reflect.set · Reflect.deleteProperty
cosa: `Reflect` ha una funzione per ogni operazione di base. A differenza degli operatori, `set` e `deleteProperty` restituiscono `true` o `false` invece di lanciare errori.
cerca: Reflect has get set deleteProperty ownKeys operazioni oggetto funzione booleano meta
livello: medio
vedi: js.meta-reflect-nei-trap, js.oggetto-ha-proprieta

```js
const contatto = { nome: 'Anna' }
console.log(Reflect.has(contatto, 'nome'), Reflect.get(contatto, 'nome'))
console.log(Reflect.set(contatto, 'citta', 'Roma'), Reflect.ownKeys(contatto))
console.log(Reflect.deleteProperty(Object.freeze({ a: 1 }), 'a'))
```

```uscita
true Anna
true [ 'nome', 'citta' ]
false
```

## Inoltrare con Reflect dentro una trappola {#meta-reflect-nei-trap}
sintassi: Reflect.get(bersaglio, chiave, ricevitore)
cosa: Dentro un trap usa `Reflect` con il `ricevitore` per eseguire l’operazione normale. Così i getter dell’oggetto vedono il Proxy come `this` e passano anch’essi dalle trappole.
cerca: Reflect receiver ricevitore Proxy get trap getter this inoltrare comportamento predefinito
livello: avanzato
vedi: js.meta-reflect-base, js.meta-proxy-predefiniti

```js
const base = { _nome: 'Anna', get nome() { return this._nome } }
const proxy = new Proxy(base, {
  get(bersaglio, chiave, ricevitore) {
    console.log('letto', chiave)
    return Reflect.get(bersaglio, chiave, ricevitore)
  },
})
console.log(proxy.nome)
```

```uscita
letto nome
letto _nome
Anna
```

## Elencare tutte le chiavi con Reflect.ownKeys {#meta-reflect-ownkeys}
sintassi: Reflect.ownKeys(oggetto)
cosa: Restituisce tutte le chiavi proprie: testi (anche non enumerabili) e simboli, mentre `Object.keys` mostra solo i testi enumerabili.
cerca: Reflect.ownKeys chiavi simboli non enumerabili getOwnPropertyNames elencare tutte proprietà
livello: medio
vedi: js.object-keys, js.meta-simboli-elenca

```js
const id = Symbol('id')
const contatto = { nome: 'Anna', [id]: 1 }
Object.defineProperty(contatto, 'nascosta', { value: 1, enumerable: false })
console.log(Object.keys(contatto))
console.log(Reflect.ownKeys(contatto))
```

```uscita
[ 'nome' ]
[ 'nome', 'nascosta', Symbol(id) ]
```

## Condividere un simbolo con Symbol.for {#meta-simbolo-registro}
sintassi: Symbol.for(chiave) · Symbol.keyFor(simbolo)
cosa: `Symbol()` crea sempre un simbolo nuovo. `Symbol.for` consulta un registro globale: la stessa chiave dà lo stesso simbolo, anche tra moduli diversi.
cerca: Symbol.for keyFor registro globale simbolo condiviso description chiave condivisa moduli
livello: avanzato
vedi: js.symbol-unico

```js
const a = Symbol.for('rubrica.id')
const b = Symbol.for('rubrica.id')
console.log(a === b, Symbol('x') === Symbol('x'))
console.log(Symbol.keyFor(a), a.description)
```

```uscita
true false
rubrica.id rubrica.id
```

## Elencare le proprietà con chiave simbolo {#meta-simboli-elenca}
sintassi: Object.getOwnPropertySymbols(oggetto)
cosa: Le chiavi simbolo non compaiono in `Object.keys`, `for…in` e `JSON.stringify`. Per trovarle serve `Object.getOwnPropertySymbols` o `Reflect.ownKeys`.
cerca: simboli proprietà getOwnPropertySymbols chiave simbolo nascosta keys JSON elencare Symbol
livello: medio
vedi: js.simbolo-chiave, js.meta-reflect-ownkeys

```js
const id = Symbol('id')
const contatto = { nome: 'Anna', [id]: 7 }
console.log(Object.keys(contatto), JSON.stringify(contatto))
console.log(Object.getOwnPropertySymbols(contatto), contatto[id])
```

```uscita
[ 'nome' ] {"nome":"Anna"}
[ Symbol(id) ] 7
```

## Leggere i descrittori di una proprietà {#meta-descrittori-leggi}
sintassi: Object.getOwnPropertyDescriptor(oggetto, chiave)
cosa: Ogni proprietà ha tre attributi: `writable`, `enumerable` e `configurable`. Quelle create con l’assegnazione sono tutte vere, quelle di `defineProperty` tutte false se non indicato.
cerca: descrittore proprietà getOwnPropertyDescriptor writable enumerable configurable attributi
livello: medio
vedi: js.object-define-property, js.meta-descrittori-copia

```js
const contatto = { nome: 'Anna' }
Object.defineProperty(contatto, 'id', { value: 1 })
console.log(Object.getOwnPropertyDescriptor(contatto, 'nome'))
console.log(Object.getOwnPropertyDescriptor(contatto, 'id'))
```

```uscita
{ value: 'Anna', writable: true, enumerable: true, configurable: true }
{ value: 1, writable: false, enumerable: false, configurable: false }
```

## Nascondere una proprietà a keys e JSON {#meta-non-enumerabile}
sintassi: Object.defineProperty(oggetto, chiave, { value, enumerable: false })
cosa: Una proprietà non enumerabile esiste e si legge, ma sparisce da `Object.keys`, `for…in`, spread e JSON. È utile per cache e dati interni.
cerca: non enumerabile enumerable false nascondere proprietà keys JSON spread defineProperty cache
livello: medio
vedi: js.object-define-property, js.meta-descrittori-leggi

```js
const contatto = { nome: 'Anna' }
Object.defineProperty(contatto, 'cache', { value: 'x', enumerable: false })
console.log(Object.keys(contatto), JSON.stringify(contatto), contatto.cache)
console.log({ ...contatto }, 'cache' in contatto)
```

```uscita
[ 'nome' ] {"nome":"Anna"} x
{ nome: 'Anna' } true
```

## Copiare un oggetto con i suoi getter {#meta-descrittori-copia}
sintassi: Object.defineProperties({}, Object.getOwnPropertyDescriptors(origine))
cosa: Lo spread legge i getter e copia solo il valore del momento. Con i descrittori la copia conserva getter, setter e attributi.
cerca: copiare getter setter descrittori getOwnPropertyDescriptors defineProperties spread perde clonare accessor
livello: medio
vedi: js.spread-oggetto, js.meta-descrittori-leggi

```js
const origine = { nome: 'Anna', get maiuscolo() { return this.nome.toUpperCase() } }
const conSpread = { ...origine }
const fedele = Object.defineProperties({}, Object.getOwnPropertyDescriptors(origine))
conSpread.nome = 'Luca'
fedele.nome = 'Luca'
console.log(conSpread.maiuscolo, fedele.maiuscolo)
```

```uscita
ANNA LUCA
```

## Calcolare un valore solo alla prima lettura {#meta-getter-lazy}
sintassi: get campo() { Object.defineProperty(this, 'campo', { value }) }
cosa: Un getter «pigro» fa il calcolo costoso alla prima lettura e poi sostituisce sé stesso con il valore: dalla seconda volta è una proprietà normale.
cerca: lazy getter inizializzazione pigra cache valore calcolato una volta defineProperty memoizzare proprietà
livello: medio
vedi: js.memoizza, js.oggetto-getter

```js
const rubrica = {
  get contatti() {
    console.log('calcolo...')
    const valore = ['Anna', 'Marco']
    Object.defineProperty(this, 'contatti', { value: valore })
    return valore
  },
}
console.log(rubrica.contatti)
console.log(rubrica.contatti)
```

```uscita
calcolo...
[ 'Anna', 'Marco' ]
[ 'Anna', 'Marco' ]
```

## Congelare un oggetto in profondità {#meta-freeze-profondo}
sintassi: Object.freeze(oggetto) su ogni livello
cosa: `Object.freeze` è superficiale: gli oggetti annidati restano modificabili. Per congelarli tutti serve una funzione ricorsiva.
cerca: freeze profondo deep freeze ricorsivo immutabile annidato isFrozen oggetto congelato
livello: medio
vedi: js.object-freeze, js.meta-freeze-confronto

```js
function congelaTutto(oggetto) {
  Object.values(oggetto).forEach((valore) => {
    if (typeof valore === 'object' && valore !== null) congelaTutto(valore)
  })
  return Object.freeze(oggetto)
}
const config = congelaTutto({ db: { porta: 5432 }, tag: ['a'] })
console.log(Object.isFrozen(config.db), Object.isFrozen(config.tag))
console.log(Object.isFrozen(Object.freeze({ db: { porta: 1 } }).db))
```

```uscita
true true
false
```

## Scegliere tra freeze, seal e preventExtensions {#meta-freeze-confronto}
sintassi: Object.preventExtensions · Object.seal · Object.freeze
cosa: `preventExtensions` vieta di aggiungere, `seal` vieta anche di eliminare, `freeze` vieta pure di modificare i valori. Con `Reflect` vedi l’esito senza errori.
cerca: freeze seal preventExtensions differenze confronto isSealed isExtensible immutabilità livelli
livello: medio
vedi: js.object-freeze, js.object-seal

```js
function prova(oggetto) {
  const aggiungi = Reflect.set(oggetto, 'nuovo', 1)
  const cambia = Reflect.set(oggetto, 'nome', 'Marco')
  const elimina = Reflect.deleteProperty(oggetto, 'nome')
  return { aggiungi, cambia, elimina }
}
console.log('preventExtensions', prova(Object.preventExtensions({ nome: 'Anna' })))
console.log('seal', prova(Object.seal({ nome: 'Anna' })))
console.log('freeze', prova(Object.freeze({ nome: 'Anna' })))
```

```uscita
preventExtensions { aggiungi: false, cambia: true, elimina: true }
seal { aggiungi: false, cambia: true, elimina: false }
freeze { aggiungi: false, cambia: false, elimina: false }
```

## Nascondere dati privati con una WeakMap {#meta-weakmap-privati}
sintassi: const privati = new WeakMap(); privati.set(this, dati)
cosa: Prima dei campi `#privati` si nascondevano i dati in una `WeakMap` fuori dalla classe, con l’istanza come chiave. Oggi si usa `#campo`, ma il codice vecchio lo contiene ancora.
cerca: WeakMap dati privati incapsulamento classe prima di # campi privati pattern legacy
livello: medio
vedi: js.weakmap, js.classe-privato

```js
const privati = new WeakMap()
class Conto {
  constructor(saldo) { privati.set(this, { saldo }) }
  leggi() { return privati.get(this).saldo }
}
const conto = new Conto(100)
console.log(conto.leggi(), Object.keys(conto))
```

```uscita
100 []
```

## Eseguire codice quando un oggetto viene eliminato {#meta-finalization-registry}
sintassi: new FinalizationRegistry((valore) => …).register(oggetto, valore)
cosa: Il registro chiama la funzione dopo che il garbage collector ha eliminato l’oggetto, ma senza garanzie su quando, e a volte mai. Non usarlo per la logica del programma.
cerca: FinalizationRegistry garbage collector pulizia oggetto raccolto WeakRef memoria register callback
livello: avanzato
uscita: varia
vedi: js.weakref

```js
const registro = new FinalizationRegistry((etichetta) => {
  console.log('raccolto', etichetta)
})
let temporaneo = { dati: new Array(1000) }
registro.register(temporaneo, 'temporaneo')
temporaneo = null
console.log('registrato')
```

## Conoscere il tipo preciso di un valore {#meta-tipo-preciso}
sintassi: Object.prototype.toString.call(valore)
cosa: `typeof` distingue pochi tipi. Il testo `[object Tipo]` di `Object.prototype.toString` riconosce `Array`, `Null`, `Date`, `RegExp`, `Map` e altri.
cerca: tipo preciso Object.prototype.toString typeof array null date regexp class riconoscere tipo
livello: medio
vedi: js.typeof-tipo, js.simbolo-to-string-tag

```js
const tipo = (valore) => Object.prototype.toString.call(valore).slice(8, -1)
console.log(tipo([]), tipo(null), tipo(new Date()), tipo(/a/), tipo(new Map()), tipo(1n))
```

```uscita
Array Null Date RegExp Map BigInt
```

## Leggere nome e parametri di una funzione {#meta-funzione-info}
sintassi: funzione.name · funzione.length
cosa: `name` è il nome della funzione, anche dedotto dalla variabile. `length` conta i parametri prima del primo con valore predefinito o resto.
cerca: function name length numero parametri arity nome funzione introspezione parametri attesi
livello: medio
vedi: js.applicazione-parziale, js.rest-parametri

```js
function somma(a, b = 0, ...altri) {}
const freccia = (x, y) => x + y
console.log(somma.name, somma.length)
console.log(freccia.name, freccia.length)
console.log((() => {}).name === '')
```

```uscita
somma 1
freccia 2
true
```

## Creare una funzione da un testo {#meta-new-function}
sintassi: new Function('a', 'b', 'return a + b')
cosa: Compila il testo in una funzione che vede solo lo scope globale. Come `eval` è un rischio se il testo viene dall’utente: evitalo, salvo strumenti di sviluppo.
cerca: new Function eval codice da testo dinamico compilare funzione stringa sicurezza injection
livello: avanzato
vedi: js.meta-proxy-metodi-dinamici

```js
const somma = new Function('a', 'b', 'return a + b')
console.log(somma(2, 3), somma.name)
```

```uscita
5 anonymous
```
