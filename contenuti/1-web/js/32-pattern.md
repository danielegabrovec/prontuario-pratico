---
argomento: pattern
titolo: Pattern di progettazione
intro: Le soluzioni ricorrenti in JavaScript: modulo, fabbrica, singleton, observer, strategy, comando, stati, middleware e altri.
---

## Nascondere lo stato con il pattern modulo {#pattern-modulo}
sintassi: const modulo = (() => { let privato; return { pubblico } })()
cosa: Una funzione eseguita subito crea uno scope: le variabili restano private e viene restituito solo l’oggetto con le funzioni pubbliche. Oggi un file ES module fa lo stesso con `export`.
cerca: pattern modulo IIFE stato privato incapsulamento API pubblica closure revealing module
livello: base
vedi: js.closure-condivisa, js.iife

```js
const contatore = (() => {
  let valore = 0
  return {
    incrementa: () => ++valore,
    leggi: () => valore,
  }
})()
contatore.incrementa()
contatore.incrementa()
console.log(contatore.leggi(), contatore.valore)
```

```uscita
2 undefined
```

## Creare oggetti senza new con una fabbrica {#pattern-fabbrica}
sintassi: function crea(tipo, …) { return { … } }
cosa: Una funzione fabbrica sceglie quale oggetto creare in base ai parametri e nasconde i dettagli di costruzione. Può restituire oggetti semplici o istanze di classi diverse.
cerca: factory fabbrica creare oggetti tipo funzione costruttore alternativa switch registro tipi
livello: base
vedi: js.closure-fabbrica, js.classe-fabbrica-statica

```js
function creaForma(tipo, misura) {
  const forme = {
    quadrato: () => ({ tipo, area: misura ** 2 }),
    cerchio: () => ({ tipo, area: Math.round(Math.PI * misura ** 2) }),
  }
  if (!forme[tipo]) throw new Error(`forma sconosciuta: ${tipo}`)
  return forme[tipo]()
}
console.log(creaForma('quadrato', 3), creaForma('cerchio', 2))
```

```uscita
{ tipo: 'quadrato', area: 9 } { tipo: 'cerchio', area: 13 }
```

## Avere una sola istanza con il singleton {#pattern-singleton}
sintassi: static #istanza · static prendi() { return (Classe.#istanza ??= new Classe()) }
cosa: Il singleton garantisce un’unica istanza condivisa, per esempio per la configurazione. In JavaScript un modulo che esporta un oggetto è già un singleton, perché viene eseguito una volta sola.
cerca: singleton istanza unica condivisa configurazione static modulo cache oggetto globale
concetto: oggetto.singleton
livello: base
vedi: js.modulo-una-volta, js.classe-static

```js
class Configurazione {
  static #istanza
  valori = {}
  static prendi() {
    return (Configurazione.#istanza ??= new Configurazione())
  }
}
Configurazione.prendi().valori.tema = 'scuro'
console.log(Configurazione.prendi().valori, Configurazione.prendi() === Configurazione.prendi())
```

```uscita
{ tema: 'scuro' } true
```

## Avvisare gli iscritti con EventTarget {#pattern-observer}
sintassi: class X extends EventTarget { … this.dispatchEvent(new CustomEvent(nome, { detail })) }
cosa: `EventTarget` e `CustomEvent` ci sono nel browser e in Node. Estendendo `EventTarget` un oggetto emette eventi a cui altri si iscrivono con `addEventListener`, senza conoscersi.
cerca: observer osservatore EventTarget CustomEvent addEventListener dispatchEvent eventi iscrizione notifica
concetto: oggetto.osservatore
livello: medio
vedi: js.pattern-pubsub, js.pattern-emitter-node, dom.custom-event

```js
class Rubrica extends EventTarget {
  #nomi = []
  aggiungi(nome) {
    this.#nomi.push(nome)
    this.dispatchEvent(new CustomEvent('aggiunto', { detail: nome }))
  }
}
const rubrica = new Rubrica()
rubrica.addEventListener('aggiunto', (evento) => console.log('nuovo contatto:', evento.detail))
rubrica.aggiungi('Anna')
rubrica.aggiungi('Marco')
```

```uscita
nuovo contatto: Anna
nuovo contatto: Marco
```

## Avvisare gli iscritti con EventEmitter {#pattern-emitter-node}
sintassi: emettitore.on(evento, funzione) · .once · .emit(evento, dati)
cosa: Su Node `EventEmitter` è la versione classica dell’observer: `on` si iscrive, `once` ascolta una sola volta, `emit` chiama tutti gli iscritti in ordine.
cerca: EventEmitter Node events on once emit listenerCount ascoltatori eventi observer
concetto: oggetto.osservatore
livello: medio
vedi: js.pattern-observer

```js
import { EventEmitter } from 'node:events'
const emettitore = new EventEmitter()
emettitore.on('nuovo', (nome) => console.log('arrivato', nome))
emettitore.once('nuovo', () => console.log('solo la prima volta'))
emettitore.emit('nuovo', 'Anna')
emettitore.emit('nuovo', 'Marco')
console.log(emettitore.listenerCount('nuovo'))
```

```uscita
arrivato Anna
solo la prima volta
arrivato Marco
1
```

## Scambiare eventi con un bus publish/subscribe {#pattern-pubsub}
sintassi: bus.su(evento, funzione) → funzione che annulla · bus.emetti(evento, dati)
cosa: Un bus tiene gli ascoltatori per nome di evento. `su` restituisce la funzione che annulla l’iscrizione, per non dimenticare mai l’annullamento.
cerca: pub sub publish subscribe bus eventi iscrizione annullare unsubscribe emettere Map Set
livello: medio
vedi: js.pattern-observer

```js
function creaBus() {
  const ascoltatori = new Map()
  return {
    su(evento, funzione) {
      if (!ascoltatori.has(evento)) ascoltatori.set(evento, new Set())
      ascoltatori.get(evento).add(funzione)
      return () => ascoltatori.get(evento).delete(funzione)
    },
    emetti: (evento, dati) => ascoltatori.get(evento)?.forEach((f) => f(dati)),
  }
}
const bus = creaBus()
const smetti = bus.su('saluto', (nome) => console.log('ciao', nome))
bus.emetti('saluto', 'Anna')
console.log(smetti())
```

```uscita
ciao Anna
true
```

## Scegliere l’algoritmo con il pattern strategy {#pattern-strategy}
sintassi: const strategie = { nome: (dati) => … }
cosa: Invece di una catena di `if`, tieni le varianti di un algoritmo in un oggetto di funzioni e scegli quella giusta per nome. Aggiungere una variante non tocca il resto.
cerca: strategy strategia algoritmo intercambiabile tabella funzioni sconto if switch sostituire
livello: base
vedi: js.tabella-funzioni, js.mappa-al-posto-switch

```js
const sconti = {
  nessuno: (prezzo) => prezzo,
  percentuale: (prezzo) => prezzo * 0.9,
  fisso: (prezzo) => Math.max(0, prezzo - 5),
}
const calcola = (prezzo, strategia) => sconti[strategia](prezzo)
console.log(calcola(50, 'nessuno'), calcola(50, 'percentuale'), calcola(50, 'fisso'))
```

```uscita
50 45 45
```

## Annullare le azioni con il pattern comando {#pattern-comando-annulla}
sintassi: esegui(comando) · annulla()
cosa: Ogni azione è una funzione che trasforma lo stato. Salvare lo stato precedente prima di eseguirla permette di annullare, e di ripetere con una seconda pila.
cerca: comando undo redo annulla ripeti storia editor command pattern pila stato precedente
livello: avanzato
vedi: js.fn-imposta-percorso

```js
class Editor {
  testo = ''
  #storia = []
  esegui(comando) {
    this.#storia.push(this.testo)
    this.testo = comando(this.testo)
  }
  annulla() { this.testo = this.#storia.pop() ?? this.testo }
}
const editor = new Editor()
editor.esegui((testo) => testo + 'Ciao')
editor.esegui((testo) => testo + ' mondo')
console.log(editor.testo)
editor.annulla()
console.log(editor.testo)
```

```uscita
Ciao mondo
Ciao
```

## Descrivere una macchina a stati con una tabella {#pattern-macchina-stati}
sintassi: transizioni[stato][evento] → nuovo stato
cosa: Una tabella dice quali eventi sono ammessi in ogni stato e dove portano. Così le sequenze non valide vengono rifiutate in un solo punto.
cerca: macchina stati state machine transizioni workflow bozza pubblicato evento stato finito FSM
livello: avanzato
vedi: js.mappa-al-posto-switch

```js
const transizioni = {
  bozza: { invia: 'inRevisione' },
  inRevisione: { approva: 'pubblicato', rifiuta: 'bozza' },
  pubblicato: {},
}
function vai(stato, evento) {
  const prossimo = transizioni[stato][evento]
  if (!prossimo) throw new Error(`da ${stato} non si può ${evento}`)
  return prossimo
}
let stato = vai('bozza', 'invia')
stato = vai(stato, 'approva')
console.log(stato)
try { vai(stato, 'invia') } catch (errore) { console.log(errore.message) }
```

```uscita
pubblicato
da pubblicato non si può invia
```

## Iniettare le dipendenze con un parametro {#iniezione-dipendenze}
sintassi: function creaServizio({ dipendenza1, dipendenza2 }) { … }
cosa: Il codice riceve ciò che gli serve (database, orologio, rete) come argomento invece di crearlo o importarlo. Nei test passi versioni finte.
cerca: dependency injection iniezione dipendenze parametri test finto mock inversione controllo orologio
livello: medio
vedi: js.classe-composizione, js.mock-fn

```js
function creaServizio({ leggiContatti, adesso = () => new Date() }) {
  return {
    saluto() {
      const [primo] = leggiContatti()
      return `Ciao ${primo} (${adesso().getUTCFullYear()})`
    },
  }
}
const finto = creaServizio({
  leggiContatti: () => ['Anna'],
  adesso: () => new Date('2027-01-01T00:00:00Z'),
})
console.log(finto.saluto())
```

```uscita
Ciao Anna (2027)
```

## Costruire un oggetto a passi con un builder {#pattern-builder}
sintassi: new Builder().campo(a).altro(b).costruisci()
cosa: Il builder raccoglie le opzioni con metodi concatenabili e le controlla tutte insieme in `costruisci()`, che restituisce l’oggetto finito.
cerca: builder costruttore passi opzioni fluent costruisci validare oggetto complesso richiesta
livello: avanzato
vedi: js.classe-concatenabili, js.classe-opzioni-costruttore

```js
class RichiestaBuilder {
  #dati = { metodo: 'GET', intestazioni: {} }
  url(valore) { this.#dati.url = valore; return this }
  metodo(valore) { this.#dati.metodo = valore; return this }
  intestazione(nome, valore) { this.#dati.intestazioni[nome] = valore; return this }
  costruisci() {
    if (!this.#dati.url) throw new Error('url obbligatorio')
    return structuredClone(this.#dati)
  }
}
const richiesta = new RichiestaBuilder().url('/contatti').metodo('POST').intestazione('x-id', '1').costruisci()
console.log(richiesta)
try { new RichiestaBuilder().costruisci() } catch (errore) { console.log(errore.message) }
```

```uscita
{ metodo: 'POST', intestazioni: { 'x-id': '1' }, url: '/contatti' }
url obbligatorio
```

## Avvolgere una funzione con un decorator {#pattern-decorator}
sintassi: const nuova = decora(funzione)
cosa: Una funzione che riceve una funzione e ne restituisce una migliorata (con log, cache, valore di riserva) senza modificare l’originale.
cerca: decorator decoratore funzione wrapper avvolgere comportamento riserva try catch higher order
livello: medio
vedi: js.closure-conta-chiamate, js.json-errore-parse

```js
const conRiserva = (funzione, riserva) => (...argomenti) => {
  try {
    return funzione(...argomenti)
  } catch {
    return riserva
  }
}
const leggi = conRiserva(JSON.parse, null)
console.log(leggi('{"a":1}'), leggi('rotto'))
```

```uscita
{ a: 1 } null
```

## Adattare un’interfaccia con un adapter {#pattern-adapter}
sintassi: const adattatore = { nuovoMetodo() { return trasforma(vecchia.metodo()) } }
cosa: Un adattatore traduce i dati o i metodi di un’API vecchia o esterna nella forma che il tuo codice si aspetta, in un solo punto.
cerca: adapter adattatore trasformare API esterna formato dati legacy mappatura interfaccia anti-corruzione
livello: medio
vedi: js.destruttura-oggetto

```js
const apiVecchia = { getUser: () => ({ first_name: 'Anna', last_name: 'Bianchi' }) }
const adattatore = {
  leggiContatto() {
    const { first_name: nome, last_name: cognome } = apiVecchia.getUser()
    return { nome, cognome, nomeCompleto: `${nome} ${cognome}` }
  },
}
console.log(adattatore.leggiContatto())
```

```uscita
{ nome: 'Anna', cognome: 'Bianchi', nomeCompleto: 'Anna Bianchi' }
```

## Creare un registro di plugin {#pattern-plugin-registro}
sintassi: registra(nome, funzione) · registro.get(nome)
cosa: Una `Map` associa un nome a un’implementazione: chi aggiunge un formato non modifica il codice che lo usa (principio aperto/chiuso).
cerca: plugin registro registry estensione formati esportare nome funzione Map aperto chiuso
livello: medio
vedi: js.pattern-strategy

```js
const formati = new Map()
const registra = (nome, funzione) => formati.set(nome, funzione)
registra('json', (dati) => JSON.stringify(dati))
registra('csv', (dati) => Object.values(dati).join(','))
function esporta(nome, dati) {
  const funzione = formati.get(nome)
  if (!funzione) throw new Error(`formato non registrato: ${nome}`)
  return funzione(dati)
}
console.log(esporta('json', { a: 1, b: 2 }), esporta('csv', { a: 1, b: 2 }))
```

```uscita
{"a":1,"b":2} 1,2
```

## Concatenare funzioni middleware {#pattern-middleware}
sintassi: (contesto, avanti) => { …; avanti(); … }
cosa: Ogni funzione della catena riceve il contesto e una funzione `avanti` che passa il controllo alla successiva: può fare cose prima e dopo. È il modello di Express, Koa e Redux.
cerca: middleware catena next avanti express koa pipeline richiesta chain of responsibility contesto
concetto: rete.middleware
livello: avanzato
vedi: js.fn-pipe

```js
function creaCatena(...middleware) {
  return (contesto) => {
    const esegui = (i) => middleware[i]?.(contesto, () => esegui(i + 1))
    return esegui(0)
  }
}
const catena = creaCatena(
  (ctx, avanti) => { console.log('prima'); avanti(); console.log('dopo') },
  (ctx) => { console.log('gestore', ctx.url) },
)
catena({ url: '/contatti' })
```

```uscita
prima
gestore /contatti
dopo
```

## Evitare i controlli null con un oggetto nullo {#pattern-oggetto-nullo}
sintassi: cerca(id) ?? oggettoNullo
cosa: Invece di restituire `null` e controllarlo ovunque, restituisci un oggetto con la stessa interfaccia e un comportamento neutro.
cerca: null object oggetto nullo pattern ospite valore predefinito evitare controlli null nullish
livello: avanzato
vedi: js.valore-riserva, js.accesso-sicuro

```js
const utenteNullo = { nome: 'ospite', puoModificare: () => false }
const utenti = new Map([['anna', { nome: 'Anna', puoModificare: () => true }]])
const cerca = (id) => utenti.get(id) ?? utenteNullo
console.log(cerca('anna').puoModificare(), cerca('x').puoModificare(), cerca('x').nome)
```

```uscita
true false ospite
```

## Unire le opzioni con i valori predefiniti {#pattern-opzioni}
sintassi: { ...predefinite, ...opzioni }
cosa: Unisci le opzioni dell’utente a quelle predefinite con lo spread: le ultime vincono. Attenzione: una chiave presente con valore `undefined` cancella il valore predefinito.
cerca: opzioni predefinite config default merge spread impostazioni oggetto options undefined sovrascrive
livello: base
vedi: js.spread-oggetto, js.classe-opzioni-costruttore

```js
const predefinite = { porta: 3000, host: 'localhost', debug: false }
function avvia(opzioni = {}) {
  const config = { ...predefinite, ...opzioni }
  console.log(config)
}
avvia({ porta: 8080 })
avvia()
```

```uscita
{ porta: 8080, host: 'localhost', debug: false }
{ porta: 3000, host: 'localhost', debug: false }
```

## Nascondere l’accesso ai dati con un repository {#pattern-repository}
sintassi: class Repository { salva() · trova() · tutti() }
cosa: Il resto del programma parla con un oggetto che offre `salva` e `trova`, senza sapere se i dati sono in memoria, in un file o in un database: cambiare archivio non tocca il resto.
cerca: repository dati accesso persistenza archivio memoria Map database astrazione crud
livello: avanzato
vedi: js.iniezione-dipendenze

```js
class RepositoryContatti {
  #righe = new Map()
  salva(contatto) { this.#righe.set(contatto.id, contatto); return contatto }
  trova(id) { return this.#righe.get(id) ?? null }
  tutti() { return [...this.#righe.values()] }
}
const repo = new RepositoryContatti()
repo.salva({ id: 1, nome: 'Anna' })
repo.salva({ id: 2, nome: 'Marco' })
console.log(repo.trova(2), repo.trova(9), repo.tutti().length)
```

```uscita
{ id: 2, nome: 'Marco' } null 2
```

## Gestire lo stato con un reducer {#pattern-reducer}
sintassi: (stato, azione) => nuovoStato
cosa: Una funzione pura riceve lo stato e un’azione e restituisce lo stato nuovo. Lo stato cambia in un solo punto ed è facile da testare, come in Redux e in `useReducer`.
cerca: reducer redux azione stato dispatch useReducer funzione pura switch tipo azione store
livello: medio
vedi: js.fn-pura, react.reducer-base

```js
function reducer(stato, azione) {
  switch (azione.tipo) {
    case 'aggiungi': return [...stato, azione.nome]
    case 'rimuovi': return stato.filter((nome) => nome !== azione.nome)
    default: return stato
  }
}
let contatti = []
contatti = reducer(contatti, { tipo: 'aggiungi', nome: 'Anna' })
contatti = reducer(contatti, { tipo: 'aggiungi', nome: 'Marco' })
contatti = reducer(contatti, { tipo: 'rimuovi', nome: 'Anna' })
console.log(contatti)
```

```uscita
[ 'Marco' ]
```
