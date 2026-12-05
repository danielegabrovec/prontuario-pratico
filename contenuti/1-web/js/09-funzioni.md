---
argomento: funzioni
titolo: Funzioni
intro: Dichiarare funzioni, passare parametri, closure, callback, this e le tecniche più usate.
---

## Dichiarare una funzione {#function-dichiarazione}
sintassi: function nome(parametri) { return valore }
cosa: Definisce una funzione con un nome. Le dichiarazioni sono «sollevate»: puoi chiamarle anche prima della riga in cui sono scritte.
cerca: function dichiarazione definire metodo procedura return parametri
concetto: funzione.definisci
livello: base
vedi: js.funzione-freccia, js.function-espressione
ex: rp:js/9#1

```js
function somma(a, b) {
  return a + b
}
console.log(somma(2, 3))
```

```uscita
5
```

## Scrivere una funzione freccia {#funzione-freccia}
sintassi: (a, b) => a + b
cosa: Sintassi compatta: se il corpo è una sola espressione il `return` è implicito. Non ha un proprio `this`.
cerca: arrow function freccia lambda compatta => espressione corta
livello: base
vedi: js.this-freccia, js.freccia-oggetto
ex: rp:js/9#2

```js
const quadrato = (x) => x * x
const somma = (a, b) => a + b
const saluta = () => 'Ciao'
console.log(quadrato(4), somma(2, 3), saluta())
```

```uscita
16 5 Ciao
```

## Distinguere funzione dichiarata e assegnata {#function-espressione}
sintassi: const nome = function (parametri) { … }
cosa: Una funzione assegnata a una `const` esiste solo dalla riga in cui è scritta: prima di allora è nella zona morta e lancia un `ReferenceError`.
cerca: function expression espressione hoisting sollevamento dichiarazione differenza
livello: medio
vedi: js.function-dichiarazione, js.tdz-errore

```js
console.log(doppio(4))
function doppio(n) {
  return n * 2
}
try {
  console.log(triplo(4))
} catch (errore) {
  console.log(errore.name)
}
const triplo = function (n) {
  return n * 3
}
```

```uscita
8
ReferenceError
```

## Restituire più valori {#restituisci-piu-valori}
sintassi: return [a, b] · return { a, b }
cosa: Una funzione restituisce un solo valore: per averne più d’uno restituisci un array o un oggetto e destrutturalo al momento della chiamata.
cerca: più valori restituire tupla array oggetto destrutturare return multiplo
concetto: funzione.restituisci-piu
livello: base
vedi: js.destruttura-array, js.destruttura-oggetto

```js
const estremi = (n) => [Math.min(...n), Math.max(...n)]
const [minimo, massimo] = estremi([4, 9, 2])
const statistiche = (n) => ({ somma: n.reduce((a, b) => a + b, 0), quanti: n.length })
const { somma, quanti } = statistiche([4, 9, 2])
console.log(minimo, massimo, somma, quanti)
```

```uscita
2 9 15 3
```

## Dare un valore predefinito a un parametro {#parametri-predefiniti}
sintassi: function f(parametro = valore) { … }
cosa: Il valore predefinito si usa quando l’argomento manca o è `undefined`, non quando è `null` o `0`.
cerca: default parametro opzionale predefinito argomento mancante undefined
concetto: funzione.parametri-predefiniti
livello: base
ex: rp:js/9#3

```js
const saluta = (nome = 'amico', saluto = 'Ciao') => `${saluto} ${nome}`
console.log(saluta())
console.log(saluta('Anna'))
console.log(saluta(undefined, 'Buongiorno'))
```

```uscita
Ciao amico
Ciao Anna
Buongiorno amico
```

## Passare i parametri per nome con un oggetto {#destruttura-parametri}
sintassi: function f({ a, b = 1 } = {}) { … }
cosa: Destrutturare l’oggetto nei parametri permette di chiamare `f({ b: 2 })` senza ricordare l’ordine, con valori predefiniti per i campi omessi.
cerca: parametri nominati named arguments oggetto opzioni destrutturare config
concetto: funzione.parametri-nominati
livello: medio
vedi: js.destruttura-oggetto, js.parametri-predefiniti

Il `= {}` finale permette di chiamare la funzione anche senza argomenti.

```js
function crea({ nome, citta = 'Roma', preferito = false } = {}) {
  return `${nome} ${citta} ${preferito}`
}
console.log(crea({ nome: 'Anna' }))
console.log(crea({ nome: 'Marco', citta: 'Milano', preferito: true }))
```

```uscita
Anna Roma false
Marco Milano true
```

## Accettare un numero variabile di argomenti {#rest-parametri}
sintassi: function f(...argomenti) { … }
cosa: Il parametro rest raccoglie gli argomenti rimanenti in un vero array. Deve essere l’ultimo parametro.
cerca: rest parametri variadic argomenti infiniti quanti argomenti arguments tre puntini
concetto: funzione.parametri-variabili
livello: base
vedi: js.spread-array
ex: rp:js/9#4

```js
const somma = (...numeri) => numeri.reduce((a, b) => a + b, 0)
function unisci(separatore, ...parole) {
  return parole.join(separatore)
}
console.log(somma(1, 2, 3, 4), unisci('-', 'a', 'b', 'c'))
```

```uscita
10 a-b-c
```

## Passare una funzione come argomento {#callback}
sintassi: funzione(argomento, (parametri) => { … })
cosa: Una funzione che riceve un’altra funzione, detta callback, e la richiama quando serve: è il cuore di `map`, `filter`, `setTimeout` e degli eventi.
cerca: callback funzione di ordine superiore higher order passare funzione parametro
concetto: funzione.passa-funzione
livello: base
vedi: js.funzione-anonima
ex: pl:javascript/js-cap6-funzioni#8

```js
function ripeti(volte, azione) {
  for (let i = 1; i <= volte; i++) azione(i)
}
ripeti(3, (giro) => console.log('giro', giro))
```

```uscita
giro 1
giro 2
giro 3
```

## Scrivere una funzione senza nome {#funzione-anonima}
sintassi: function (x) { … } · (x) => …
cosa: Una funzione anonima si scrive dove serve, di solito come argomento. La freccia è la forma più breve.
cerca: anonima senza nome inline lambda espressione funzione al volo
concetto: funzione.anonima
livello: base
vedi: js.callback, js.funzione-freccia

```js
const nomi = ['anna', 'marco']
const grandi = nomi.map(function (n) {
  return n.toUpperCase()
})
const brevi = nomi.map((n) => n.toUpperCase())
console.log(grandi, brevi)
```

```uscita
[ 'ANNA', 'MARCO' ] [ 'ANNA', 'MARCO' ]
```

## Creare una funzione che ricorda dei valori {#closure}
sintassi: const f = (n) => (x) => x * n
cosa: Una funzione interna continua a vedere le variabili della funzione che l’ha creata, anche dopo che questa è terminata: si chiama closure.
cerca: closure chiusura ambito lessicale funzione fabbrica factory ricorda variabili
concetto: funzione.chiusura
livello: medio
vedi: js.contatore-closure, js.closure-fabbrica, js.closure-condivisa
ex: rp:js/9#5

```js
const moltiplicaPer = (n) => (x) => x * n
const doppio = moltiplicaPer(2)
const triplo = moltiplicaPer(3)
console.log(doppio(21), triplo(5))
```

```uscita
42 15
```

## Tenere uno stato privato con una closure {#contatore-closure}
sintassi: function crea() { let stato = 0; return () => ++stato }
cosa: La variabile interna non è raggiungibile dall’esterno: solo la funzione restituita può leggerla e cambiarla. Ogni chiamata a `crea` ha il suo stato.
cerca: contatore stato privato incapsulamento closure counter nascosto
livello: medio
vedi: js.closure

```js
function creaContatore() {
  let conto = 0
  return () => ++conto
}
const a = creaContatore()
const b = creaContatore()
console.log(a(), a(), a(), b())
```

```uscita
1 2 3 1
```

## Eseguire una funzione appena scritta {#iife}
sintassi: (() => { … })()
cosa: Una IIFE definisce e chiama subito una funzione, per avere variabili locali o un valore calcolato in più passi.
cerca: iife immediately invoked function expression autoinvocata funzione immediata scope
livello: medio
ex: pl:javascript/js-cap6-funzioni#6

Nei moduli ES serve poco, perché ogni file ha già il suo ambito.

```js
const risultato = (() => {
  const segreto = 21
  return segreto * 2
})()
console.log(risultato)
```

```uscita
42
```

## Scrivere una funzione ricorsiva {#ricorsione}
sintassi: function f(n) { if (caso base) return …; return f(n - 1) }
cosa: Una funzione che chiama se stessa su un problema più piccolo. Serve sempre un caso base che ferma le chiamate, altrimenti si supera il limite dello stack.
cerca: ricorsione ricorsiva fattoriale caso base chiamata ricorsiva stack
concetto: funzione.ricorsione
livello: medio
ex: pl:javascript/js-cap6-funzioni#7

```js
function fattoriale(n) {
  if (n <= 1) return 1
  return n * fattoriale(n - 1)
}
console.log(fattoriale(5), fattoriale(10))
```

```uscita
120 3628800
```

## Percorrere dati annidati con la ricorsione {#ricorsione-annidata}
sintassi: Array.isArray(voce) ? voce.reduce(…) : caso base
cosa: Quando una voce può contenere altre voci, come una cartella con sottocartelle, la ricorsione segue la forma dei dati.
cerca: albero annidato cartelle ricorsione array dentro array nidificato conta
livello: medio
vedi: js.ricorsione, js.array-flat

```js
const cartella = ['a.txt', ['b.txt', ['c.txt']], 'd.txt']
function contaFile(voce) {
  if (!Array.isArray(voce)) return 1
  return voce.reduce((somma, v) => somma + contaFile(v), 0)
}
console.log(contaFile(cartella))
```

```uscita
4
```

## Memorizzare i risultati di una funzione {#memoizza}
sintassi: const cache = new Map(); if (!cache.has(n)) cache.set(n, calcola(n))
cosa: Una `Map` dentro una closure ricorda i risultati già calcolati: la stessa chiamata non viene rifatta. Rende veloce la ricorsione ripetitiva.
cerca: memoize memoizzazione cache risultati fibonacci prestazioni map
concetto: funzione.memoizza
livello: avanzato
vedi: js.closure, js.fn-memoize-chiave

```js
function memoizza(funzione) {
  const cache = new Map()
  return (n) => {
    if (!cache.has(n)) cache.set(n, funzione(n))
    return cache.get(n)
  }
}
const fib = memoizza((n) => (n < 2 ? n : fib(n - 1) + fib(n - 2)))
console.log(fib(50))
```

```uscita
12586269025
```

## Comporre più funzioni da destra a sinistra {#compose}
sintassi: (...funzioni) => (valore) => funzioni.reduceRight((v, f) => f(v), valore)
cosa: Crea una funzione che applica le altre da destra a sinistra, come in matematica: `componi(f, g)(x)` vale `f(g(x))`. Per l’ordine da sinistra a destra vedi `pipe`.
cerca: compose composizione funzioni destra sinistra reduceRight f(g(x)) catena trasformazioni
concetto: funzione.composizione
livello: avanzato
vedi: js.fn-pipe, js.callback

```js
const componi = (...funzioni) => (valore) => funzioni.reduceRight((v, f) => f(v), valore)
const doppio = (n) => n * 2
const piuUno = (n) => n + 1
console.log(componi(doppio, piuUno)(5))
console.log(componi(piuUno, doppio)(5))
```

```uscita
12
11
```

## Capire a cosa si riferisce this in un metodo {#this-metodo}
sintassi: oggetto.metodo()
cosa: In un metodo `this` è l’oggetto a sinistra del punto al momento della chiamata. Se estrai il metodo in una variabile, quel legame si perde.
cerca: this contesto metodo perso undefined chiamata staccata oggetto
livello: medio
vedi: js.bind-call-apply, js.this-freccia, js.this-perso-callback

```js
const contatto = {
  nome: 'Anna',
  saluta() {
    return this?.nome
  },
}
const staccata = contatto.saluta
console.log(contatto.saluta(), staccata())
```

```uscita
Anna undefined
```

## Usare this dentro una funzione freccia {#this-freccia}
sintassi: metodo() { return elenco.map((x) => this.campo) }
cosa: Una freccia non ha il proprio `this`: usa quello della funzione che la contiene. Per questo è comoda come callback dentro un metodo.
cerca: this freccia arrow lessicale callback metodo map contesto
livello: medio
vedi: js.this-metodo

```js
const gruppo = {
  nome: 'Amici',
  membri: ['Giulia', 'Sara'],
  elenca() {
    return this.membri.map((m) => `${m} (${this.nome})`)
  },
}
console.log(gruppo.elenca())
```

```uscita
[ 'Giulia (Amici)', 'Sara (Amici)' ]
```

## Fissare this con call, apply e bind {#bind-call-apply}
sintassi: f.call(oggetto, a, b) · f.apply(oggetto, [a, b]) · f.bind(oggetto)
cosa: `call` e `apply` eseguono la funzione con un `this` scelto; `bind` restituisce una nuova funzione con `this` già fissato.
cerca: bind call apply this contesto fissare prestare metodo
livello: avanzato
vedi: js.this-metodo, js.applicazione-parziale

```js
function presenta(saluto) {
  return `${saluto}, sono ${this.nome}`
}
const anna = { nome: 'Anna' }
console.log(presenta.call(anna, 'Ciao'))
console.log(presenta.apply(anna, ['Salve']))
const legata = presenta.bind(anna)
console.log(legata('Buongiorno'))
```

```uscita
Ciao, sono Anna
Salve, sono Anna
Buongiorno, sono Anna
```

## Scegliere la funzione da chiamare con una tabella {#tabella-funzioni}
sintassi: const azioni = { nome: funzione }; azioni[nome]()
cosa: Le funzioni sono valori: puoi metterle in un oggetto o in un array e scegliere quale chiamare con una chiave, al posto di un `switch`.
cerca: dispatch tabella funzioni oggetto di funzioni comandi mappa operazioni
livello: medio
vedi: js.mappa-al-posto-switch

```js
const operazioni = {
  somma: (a, b) => a + b,
  prodotto: (a, b) => a * b,
}
const scelta = 'prodotto'
console.log(operazioni[scelta](6, 7))
console.log(Object.keys(operazioni))
```

```uscita
42
[ 'somma', 'prodotto' ]
```

## Capire cosa succede agli argomenti passati {#argomenti-riferimento}
sintassi: f(oggetto) modifica l’originale · f(numero) no
cosa: I valori semplici sono copiati; di array e oggetti si copia il riferimento, quindi la funzione può modificare gli originali. Riassegnare il parametro non cambia mai la variabile di chi chiama.
cerca: passaggio per valore riferimento argomenti modifica originale effetti collaterali mutazione
livello: medio

```js
function aggiungi(elenco) {
  elenco.push('Marco')
}
function riassegna(numero) {
  numero = 99
}
const nomi = ['Anna']
let n = 1
aggiungi(nomi)
riassegna(n)
console.log(nomi, n)
```

```uscita
[ 'Anna', 'Marco' ] 1
```

## Eseguire una funzione una sola volta {#una-sola-volta}
sintassi: function unaVolta(funzione) { let fatto = false; return () => { … } }
cosa: Una closure con un indicatore impedisce che la funzione sia eseguita più di una volta, anche se la chiami ripetutamente: utile per inizializzazioni.
cerca: once una sola volta inizializzazione singleton evitare doppia esecuzione
livello: avanzato
vedi: js.contatore-closure

```js
function unaVolta(funzione) {
  let fatto = false
  return () => {
    if (fatto) return
    fatto = true
    funzione()
  }
}
const connetti = unaVolta(() => console.log('connessione'))
connetti()
connetti()
```

```uscita
connessione
```

## Fissare alcuni argomenti di una funzione {#applicazione-parziale}
sintassi: f.bind(null, a) · const g = (a) => (b) => …
cosa: Crea una funzione più specifica da una più generale, fissando i primi argomenti con `bind` oppure scrivendo funzioni che restituiscono funzioni (currying).
cerca: currying applicazione parziale partial application bind argomenti fissati
concetto: funzione.applicazione-parziale
livello: avanzato
vedi: js.bind-call-apply, js.closure, js.fn-curry

```js
const somma = (a, b, c) => a + b + c
const piu10 = somma.bind(null, 10)
console.log(piu10(1, 2))
const sconto = (percentuale) => (prezzo) => prezzo * (1 - percentuale / 100)
console.log(sconto(20)(50))
```

```uscita
13
40
```

## Restituire un oggetto da una funzione freccia {#freccia-oggetto}
sintassi: (n) => ({ valore: n })
cosa: Le graffe dopo la freccia aprono il corpo della funzione, non un oggetto. Per restituire un oggetto letterale mettilo tra parentesi tonde.
cerca: arrow function oggetto letterale parentesi undefined graffe restituire oggetto
livello: medio
vedi: js.funzione-freccia

```js
const sbagliata = (n) => { valore: n }
const giusta = (n) => ({ valore: n })
console.log(sbagliata(1), giusta(1))
```

```uscita
undefined { valore: 1 }
```
