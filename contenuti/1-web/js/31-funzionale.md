---
argomento: funzionale
titolo: Programmazione funzionale
intro: Funzioni pure, immutabilità, pipe, currying, utilità per oggetti e array e funzioni che ne costruiscono altre.
---

## Scrivere funzioni di ordine superiore {#fn-ordine-superiore}
sintassi: const avvolgi = (funzione) => (...argomenti) => funzione(...argomenti)
cosa: Una funzione di ordine superiore riceve una funzione, ne restituisce una, o fa entrambe le cose. `map`, `filter` e `reduce` ne sono esempi; qui ne scrivi una che avvolge un’altra aggiungendo un log.
cerca: higher order function ordine superiore restituire funzione wrapper avvolgere decorare
livello: base
vedi: js.callback, js.closure-fabbrica

```js
const conLog = (funzione) => (...argomenti) => {
  const risultato = funzione(...argomenti)
  console.log(`${funzione.name}(${argomenti.join(', ')}) = ${risultato}`)
  return risultato
}
function somma(a, b) {
  return a + b
}
const sommaConLog = conLog(somma)
console.log(sommaConLog(2, 3) + 1)
```

```uscita
somma(2, 3) = 5
6
```

## Distinguere funzioni pure e impure {#fn-pura}
sintassi: (argomenti) => risultato // stesso input, stesso output, nessun effetto
cosa: Una funzione pura dipende solo dai suoi argomenti e non cambia nulla fuori da sé: è facile da testare e da riusare. Quella impura legge o modifica uno stato esterno.
cerca: funzione pura impura effetti collaterali side effect stato esterno deterministica testabile
livello: base
vedi: js.fn-mutazione-argomenti

```js
let totale = 0
const impura = (n) => {
  totale += n
  return totale
}
const pura = (somma, n) => somma + n
console.log(impura(5), impura(5))
console.log(pura(0, 5), pura(0, 5))
```

```uscita
5 10
5 5
```

## Non modificare gli argomenti ricevuti {#fn-mutazione-argomenti}
sintassi: return [...elenco, nuovo]
cosa: Oggetti e array arrivano per riferimento: `push` dentro una funzione cambia anche l’array di chi la chiama. Restituisci una copia nuova.
cerca: mutazione argomenti side effect push riferimento copia spread immutabile funzione array parametro
livello: base
vedi: js.argomenti-riferimento, js.elenco-aggiungi

```js
function aggiungiMutando(elenco, nome) {
  elenco.push(nome)
  return elenco
}
const aggiungiPura = (elenco, nome) => [...elenco, nome]
const nomi = ['Anna']
aggiungiPura(nomi, 'Marco')
console.log(nomi)
aggiungiMutando(nomi, 'Luca')
console.log(nomi)
```

```uscita
[ 'Anna' ]
[ 'Anna', 'Luca' ]
```

## Aggiornare un oggetto annidato senza mutarlo {#fn-annidato-immutabile}
sintassi: { ...stato, livello: { ...stato.livello, campo: nuovo } }
cosa: Con lo spread copi ogni livello lungo il percorso da cambiare; quello che non cambia resta condiviso. Con molti livelli librerie come Immer lo semplificano.
cerca: immutabile oggetto annidato nested spread aggiornare stato redux copia profonda livello immer
livello: medio
vedi: js.spread-oggetto, js.fn-imposta-percorso

```js
const stato = { utente: { nome: 'Anna', indirizzo: { citta: 'Roma' } }, tema: 'chiaro' }
const nuovo = {
  ...stato,
  utente: { ...stato.utente, indirizzo: { ...stato.utente.indirizzo, citta: 'Milano' } },
}
console.log(stato.utente.indirizzo.citta, nuovo.utente.indirizzo.citta)
console.log(nuovo.tema === stato.tema)
```

```uscita
Roma Milano
true
```

## Impostare un valore in un percorso senza mutare {#fn-imposta-percorso}
sintassi: impostaIn(oggetto, ['a', 'b'], valore)
cosa: Una funzione ricorsiva copia solo i livelli lungo il percorso e restituisce un oggetto nuovo: l’originale resta intatto.
cerca: set path immutabile setIn lodash set percorso annidato aggiornare campo profondo ricorsione
livello: avanzato
vedi: js.fn-annidato-immutabile, js.json-percorso

```js
function impostaIn(oggetto, [chiave, ...resto], valore) {
  if (resto.length === 0) return { ...oggetto, [chiave]: valore }
  return { ...oggetto, [chiave]: impostaIn(oggetto[chiave] ?? {}, resto, valore) }
}
const stato = { utente: { nome: 'Anna' } }
const nuovo = impostaIn(stato, ['utente', 'citta'], 'Roma')
console.log(stato)
console.log(nuovo)
```

```uscita
{ utente: { nome: 'Anna' } }
{ utente: { nome: 'Anna', citta: 'Roma' } }
```

## Applicare funzioni in sequenza con pipe {#fn-pipe}
sintassi: pipe(f, g, h)(valore) // h(g(f(valore)))
cosa: `pipe` passa il risultato di una funzione alla successiva, da sinistra a destra. È l’inverso di `compose`, che applica da destra a sinistra, e si legge come una ricetta.
cerca: pipe pipeline sequenza funzioni compose da sinistra destra reduce catena trasformazioni
concetto: funzione.pipe
livello: base
vedi: js.compose, js.fn-pipe-async

```js
const pipe = (...funzioni) => (valore) => funzioni.reduce((risultato, f) => f(risultato), valore)
const pulisci = pipe(
  (testo) => testo.trim(),
  (testo) => testo.toLowerCase(),
  (testo) => testo.replaceAll(' ', '-'),
)
console.log(pulisci('  Anna Bianchi  '))
```

```uscita
anna-bianchi
```

## Concatenare funzioni asincrone in una pipeline {#fn-pipe-async}
sintassi: funzioni.reduce((promessa, f) => promessa.then(f), Promise.resolve(valore))
cosa: Concatenando con `then` il risultato di ogni funzione, anche asincrona, entra nella successiva. L’intera pipeline restituisce una Promise.
cerca: pipe async asincrono pipeline promise then reduce funzioni asincrone sequenza await
livello: medio
vedi: js.fn-pipe, js.promise-then

```js
const pipeAsync = (...funzioni) => (valore) =>
  funzioni.reduce((promessa, f) => promessa.then(f), Promise.resolve(valore))
const leggi = async (id) => ({ id, nome: 'Anna' })
const maiuscolo = async (contatto) => ({ ...contatto, nome: contatto.nome.toUpperCase() })
const elabora = pipeAsync(leggi, maiuscolo, (contatto) => contatto.nome)
console.log(await elabora(1))
```

```uscita
ANNA
```

## Scrivere una funzione con il currying {#fn-curry}
sintassi: const f = (a) => (b) => (c) => …
cosa: Una funzione «curried» prende un argomento alla volta e restituisce la successiva. Fissando i primi argomenti ottieni funzioni specializzate.
cerca: currying curry funzione argomento alla volta funzioni annidate applicazione parziale freccia
concetto: funzione.curry
livello: base
vedi: js.fn-curry-generico, js.applicazione-parziale

```js
const somma = (a) => (b) => (c) => a + b + c
console.log(somma(1)(2)(3))
const piuDieci = somma(5)(5)
console.log(piuDieci(1), piuDieci(2))
```

```uscita
6
11 12
```

## Scrivere una funzione curry generica {#fn-curry-generico}
sintassi: curry(funzione)
cosa: Usa `funzione.length` per sapere quanti argomenti servono: finché mancano restituisce una funzione che ne accumula altri. Va bene con gli argomenti dati uno alla volta o a gruppi.
cerca: curry generico function length arità argomenti accumulare funzione parziale lodash curry
concetto: funzione.curry
livello: avanzato
vedi: js.fn-curry, js.meta-funzione-info

```js
function curry(funzione) {
  return function curried(...argomenti) {
    if (argomenti.length >= funzione.length) return funzione(...argomenti)
    return (...altri) => curried(...argomenti, ...altri)
  }
}
const somma3 = curry((a, b, c) => a + b + c)
console.log(somma3(1)(2)(3), somma3(1, 2)(3), somma3(1)(2, 3))
```

```uscita
6 6 6
```

## Limitare la frequenza con throttle {#fn-throttle}
sintassi: throttle(funzione, intervallo)
cosa: Il throttle lascia passare al massimo una chiamata per intervallo e ignora le altre: va bene per scroll e resize. Il debounce invece aspetta che le chiamate finiscano.
cerca: throttle limitare frequenza chiamate scroll resize rate limit intervallo debounce differenza
concetto: funzione.limita-frequenza
livello: medio
vedi: js.debounce

```js
function throttle(funzione, intervallo) {
  let ultima = -Infinity
  return (...argomenti) => {
    const adesso = performance.now()
    if (adesso - ultima < intervallo) return
    ultima = adesso
    return funzione(...argomenti)
  }
}
const scrivi = throttle(console.log, 50)
scrivi('uno')
scrivi('due')
setTimeout(() => scrivi('tre'), 60)
```

```uscita
uno
tre
```

## Memoizzare con più argomenti {#fn-memoize-chiave}
sintassi: const chiave = JSON.stringify(argomenti)
cosa: Con più argomenti la cache ha bisogno di una chiave unica: `JSON.stringify(argomenti)` va bene per valori semplici. Funziona solo con funzioni pure.
cerca: memoize più argomenti chiave cache JSON.stringify memoizzazione funzione pura Map risultati
livello: avanzato
vedi: js.memoizza

```js
function memoizza(funzione) {
  const cache = new Map()
  return (...argomenti) => {
    const chiave = JSON.stringify(argomenti)
    if (!cache.has(chiave)) cache.set(chiave, funzione(...argomenti))
    return cache.get(chiave)
  }
}
let calcoli = 0
const area = memoizza((larghezza, altezza) => { calcoli++; return larghezza * altezza })
console.log(area(3, 4), area(3, 4), calcoli)
```

```uscita
12 12 1
```

## Combinare condizioni come funzioni {#fn-non-e-o}
sintassi: const non = (p) => (...a) => !p(...a)
cosa: Funzioni che ricevono predicati e ne restituiscono uno nuovo (`non`, `e`, `o`) rendono i filtri leggibili e riutilizzabili.
cerca: predicato combinare condizioni and or not filtro funzioni composizione every some negare
livello: base
vedi: js.array-filter, js.logici

```js
const non = (predicato) => (...a) => !predicato(...a)
const e = (...predicati) => (...a) => predicati.every((p) => p(...a))
const o = (...predicati) => (...a) => predicati.some((p) => p(...a))
const pari = (n) => n % 2 === 0
const grande = (n) => n > 10
console.log([4, 7, 12, 15].filter(e(pari, grande)))
console.log([4, 7, 12, 15].filter(o(pari, grande)))
console.log([4, 7, 12, 15].filter(non(pari)))
```

```uscita
[ 12 ]
[ 4, 12, 15 ]
[ 7, 15 ]
```

## Usare la funzione identità e la costante {#fn-identita-costante}
sintassi: const identita = (x) => x · const costante = (v) => () => v
cosa: L’identità restituisce l’argomento, la costante un valore fisso. Sono i mattoni neutri: `filter(Boolean)` toglie i valori falsy, `Array.from({ length }, costante(x))` riempie un array.
cerca: identità identity costante constant filter Boolean funzione neutra Array.from riempire valori falsy
livello: medio
vedi: js.array-from, js.truthy-falsy

```js
const identita = (x) => x
const costante = (valore) => () => valore
console.log([0, 1, '', 'a', null].filter(identita))
console.log([0, 1, '', 'a', null].filter(Boolean))
console.log(Array.from({ length: 3 }, costante('x')))
```

```uscita
[ 1, 'a' ]
[ 1, 'a' ]
[ 'x', 'x', 'x' ]
```

## Guardare dentro una pipeline con tap {#fn-tap}
sintassi: const tap = (osserva) => (valore) => { osserva(valore); return valore }
cosa: `tap` esegue un effetto, come un log, e restituisce il valore invariato: lo infili in mezzo a una catena per controllare i dati senza spezzarla.
cerca: tap debug catena map filter console.log ispezionare pipeline effetto collaterale intermedio
livello: medio
vedi: js.console-log

```js
const tap = (osserva) => (valore) => {
  osserva(valore)
  return valore
}
const risultato = [3, 1, 2]
  .map((n) => n * 2)
  .map(tap((n) => console.log('doppio', n)))
  .filter((n) => n > 2)
console.log(risultato)
```

```uscita
doppio 6
doppio 2
doppio 4
[ 6, 4 ]
```

## Concatenare filter, map e reduce {#fn-catena-array}
sintassi: elenco.filter(…).map(…).reduce(…)
cosa: Ogni metodo restituisce un nuovo array, quindi si possono concatenare: prima si scartano gli elementi, poi si trasformano, infine si riducono a un valore.
cerca: catena filter map reduce concatenare metodi array pipeline totale somma trasformare
livello: base
vedi: js.array-filter, js.array-map, js.array-reduce

```js
const contatti = [
  { nome: 'Anna', chiamate: 12 },
  { nome: 'Marco', chiamate: 4 },
  { nome: 'Paolo', chiamate: 25 },
]
const totale = contatti
  .filter((contatto) => contatto.chiamate > 5)
  .map((contatto) => contatto.chiamate)
  .reduce((somma, chiamate) => somma + chiamate, 0)
console.log(totale)
```

```uscita
37
```

## Leggere i tre argomenti del callback di map {#fn-callback-argomenti}
sintassi: elenco.map((elemento, indice, array) => …)
cosa: `map`, `filter`, `forEach`, `some` e `every` chiamano la funzione con tre argomenti: elemento, indice e array. Una funzione che accetta più parametri del previsto può comportarsi in modo strano.
cerca: callback argomenti indice array map forEach filter tre parametri elemento index parseInt
livello: base
vedi: js.array-map, js.trappola-parseint-map

```js
['a', 'b'].map((elemento, indice, array) => console.log(elemento, indice, array))
```

```uscita
a 0 [ 'a', 'b' ]
b 1 [ 'a', 'b' ]
```

## Scegliere o escludere campi di un oggetto {#fn-pick-omit}
sintassi: pick(oggetto, ['a', 'b']) · omit(oggetto, ['c'])
cosa: Due utilità classiche scritte con `Object.fromEntries`: `pick` tiene solo i campi indicati, `omit` li toglie. Nessuna modifica all’oggetto originale.
cerca: pick omit lodash campi oggetto selezionare escludere proprietà fromEntries sottoinsieme
livello: base
vedi: js.object-from-entries, js.json-solo-campi

```js
const pick = (oggetto, chiavi) => Object.fromEntries(chiavi.filter((c) => c in oggetto).map((c) => [c, oggetto[c]]))
const omit = (oggetto, chiavi) => Object.fromEntries(Object.entries(oggetto).filter(([c]) => !chiavi.includes(c)))
const contatto = { nome: 'Anna', email: 'anna@example.com', password: 'x' }
console.log(pick(contatto, ['nome', 'email']))
console.log(omit(contatto, ['email', 'password']))
```

```uscita
{ nome: 'Anna', email: 'anna@example.com' }
{ nome: 'Anna' }
```

## Dividere un elenco in due gruppi {#fn-partition}
sintassi: partition(elenco, predicato) → [veri, falsi]
cosa: Con un solo passaggio separi gli elementi che rispettano la regola da quelli che non la rispettano, senza fare due `filter`.
cerca: partition dividere due gruppi soddisfano non soddisfano filter reduce separare pari dispari
concetto: lista.partiziona
livello: medio
vedi: js.array-filter, js.fn-groupby-aggrega

```js
const partition = (elenco, predicato) => elenco.reduce(
  ([si, no], x) => (predicato(x) ? [[...si, x], no] : [si, [...no, x]]),
  [[], []],
)
const [pari, dispari] = partition([1, 2, 3, 4, 5], (n) => n % 2 === 0)
console.log(pari, dispari)
```

```uscita
[ 2, 4 ] [ 1, 3, 5 ]
```

## Raggruppare e poi sommare ogni gruppo {#fn-groupby-aggrega}
sintassi: Object.groupBy(elenco, funzione) → Object.entries(…).map(…)
cosa: `Object.groupBy` forma i gruppi; con `Object.entries`, `map` e `Object.fromEntries` calcoli un valore per ciascuno, come in un `GROUP BY` di SQL.
cerca: groupBy sommare gruppo aggregare totale per chiave group by sql entries
livello: medio
vedi: js.raggruppa-per-campo, js.map-group-by

```js
const chiamate = [
  { chi: 'Anna', minuti: 12 }, { chi: 'Marco', minuti: 4 }, { chi: 'Anna', minuti: 7 },
]
const perPersona = Object.groupBy(chiamate, (chiamata) => chiamata.chi)
const totali = Object.entries(perPersona)
  .map(([chi, voci]) => [chi, voci.reduce((somma, voce) => somma + voce.minuti, 0)])
console.log(Object.fromEntries(totali))
```

```uscita
{ Anna: 19, Marco: 4 }
```

## Unire due elenchi in coppie con zip {#fn-zip}
sintassi: a.map((valore, i) => [valore, b[i]])
cosa: `zip` accoppia gli elementi nella stessa posizione di due array. Con `Object.fromEntries` ottieni un oggetto chiave-valore.
cerca: zip accoppiare due array coppie fromEntries oggetto da due elenchi python
concetto: lista.accoppia
livello: base
vedi: js.ciclo-coppie, js.object-from-entries

```js
const zip = (a, b) => a.map((valore, i) => [valore, b[i]])
const nomi = ['Anna', 'Marco']
const citta = ['Roma', 'Milano']
console.log(zip(nomi, citta))
console.log(Object.fromEntries(zip(nomi, citta)))
```

```uscita
[ [ 'Anna', 'Roma' ], [ 'Marco', 'Milano' ] ]
{ Anna: 'Roma', Marco: 'Milano' }
```
