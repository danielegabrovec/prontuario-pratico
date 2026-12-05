---
argomento: collezioni-avanzate
titolo: Collezioni: casi pratici e trappole
intro: Ordinamenti complessi, array con buchi, Map con chiavi particolari, confronti tra elenchi e piccole ricette quotidiane.
---

## Usare un array come pila o come coda {#coll-pila-coda}
sintassi: push/pop (pila) · push/shift (coda)
cosa: Con `push` e `pop` l’array è una pila (l’ultimo entrato esce per primo); con `push` e `shift` una coda (il primo entrato esce per primo). `shift` su array molto grandi è lento.
cerca: pila stack coda queue LIFO FIFO push pop shift array struttura dati
concetto: lista.pila-coda
livello: base
vedi: js.array-pop, js.array-push

```js
const pila = []
pila.push('a')
pila.push('b')
console.log(pila.pop(), pila)
const coda = []
coda.push('a')
coda.push('b')
console.log(coda.shift(), coda)
```

```uscita
b [ 'a' ]
a [ 'b' ]
```

## Verificare se due array sono uguali {#coll-array-uguali}
sintassi: a.length === b.length && a.every((valore, i) => valore === b[i])
cosa: `===` su due array confronta i riferimenti, quindi è sempre falso per array distinti. Confronta lunghezza ed elementi, oppure `JSON.stringify` per dati semplici.
cerca: confrontare array uguali uguaglianza elementi every JSON.stringify contenuto stesso array
concetto: lista.uguali
livello: base
vedi: js.confronta-oggetti, js.uguale-stretto

```js
const uguali = (a, b) => a.length === b.length && a.every((valore, i) => valore === b[i])
console.log([1, 2] === [1, 2], uguali([1, 2], [1, 2]), uguali([1, 2], [2, 1]))
console.log(JSON.stringify([1, 2]) === JSON.stringify([1, 2]))
```

```uscita
false true false
true
```

## Sfruttare la stabilità dell’ordinamento {#coll-ordinamento-stabile}
sintassi: elenco.toSorted(confronto)
cosa: A parità di chiave, `sort` e `toSorted` mantengono l’ordine di partenza. Ordinando prima per un criterio e poi per un altro, il secondo prevale e il primo decide i pari.
cerca: sort stabile stable ordine di partenza parità doppio ordinamento due passaggi
livello: base
vedi: js.ordina-piu-campi, js.ordina-copia

```js
const contatti = [
  { nome: 'Anna', citta: 'Roma' }, { nome: 'Marco', citta: 'Milano' },
  { nome: 'Giulia', citta: 'Roma' }, { nome: 'Luca', citta: 'Milano' },
]
const perNome = contatti.toSorted((a, b) => a.nome.localeCompare(b.nome))
const perCitta = perNome.toSorted((a, b) => a.citta.localeCompare(b.citta))
console.log(perCitta.map((c) => `${c.citta} ${c.nome}`))
```

```uscita
[ 'Milano Luca', 'Milano Marco', 'Roma Anna', 'Roma Giulia' ]
```

## Ordinare con criteri in direzioni diverse {#coll-asc-desc}
sintassi: (a, b) => b.campo1 - a.campo1 || a.campo2.localeCompare(b.campo2)
cosa: Scambia `a` e `b` per l’ordine decrescente. Con `||` il secondo criterio entra in gioco solo quando il primo dà zero.
cerca: ordinare decrescente crescente più criteri direzioni miste sort comparatore minuti nome
livello: base
vedi: js.ordina-piu-campi

```js
const chiamate = [
  { nome: 'Anna', minuti: 12 }, { nome: 'Paolo', minuti: 25 }, { nome: 'Luca', minuti: 12 },
]
const ordinate = chiamate.toSorted((a, b) => b.minuti - a.minuti || a.nome.localeCompare(b.nome))
console.log(ordinate.map((c) => `${c.nome}:${c.minuti}`))
```

```uscita
[ 'Paolo:25', 'Anna:12', 'Luca:12' ]
```

## Ordinare numeri con valori mancanti {#coll-ordina-mancanti}
sintassi: (a, b) => (a ?? Infinity) - (b ?? Infinity)
cosa: Nella sottrazione `null` vale 0, quindi finisce all’inizio. Con `?? Infinity` i valori mancanti vanno in fondo. `undefined` è sempre ultimo, senza passare dal confronto.
cerca: sort null undefined valori mancanti numeri ordinare in fondo nullish comparatore NaN
livello: avanzato
vedi: js.valore-riserva, js.coll-ordinamento-stabile

```js
const voti = [7, null, 3, 9, undefined]
console.log(voti.toSorted((a, b) => a - b))
console.log(voti.toSorted((a, b) => (a ?? Infinity) - (b ?? Infinity)))
```

```uscita
[ null, 3, 7, 9, undefined ]
[ 3, 7, 9, null, undefined ]
```

## Ordinare per data {#coll-ordina-date}
sintassi: (a, b) => new Date(a.quando) - new Date(b.quando)
cosa: Sottrarre due `Date` dà la differenza in millisecondi. Le date ISO in testo si ordinano anche con `localeCompare`, perché l’ordine alfabetico coincide con quello cronologico.
cerca: ordinare date cronologico sort Date ISO stringa differenza millisecondi localeCompare eventi
livello: base
vedi: js.ordina-per-campo, js.data-confronta

```js
const eventi = [
  { titolo: 'Cena', quando: '2027-06-10T20:00:00Z' },
  { titolo: 'Riunione', quando: '2027-05-03T09:00:00Z' },
]
console.log(eventi.toSorted((a, b) => new Date(a.quando) - new Date(b.quando)).map((e) => e.titolo))
console.log(eventi.toSorted((a, b) => a.quando.localeCompare(b.quando)).map((e) => e.titolo))
```

```uscita
[ 'Riunione', 'Cena' ]
[ 'Riunione', 'Cena' ]
```

## Riempire un array senza riferimenti condivisi {#coll-fill-riferimenti}
sintassi: Array.from({ length: n }, () => [])
cosa: `new Array(3).fill([])` mette lo stesso array in tutte le posizioni: modificarne uno li modifica tutti. Per valori separati usa `Array.from` con una funzione.
cerca: fill array riferimento condiviso matrice righe stesso oggetto trappola new Array Array.from
concetto: lista.riempi
livello: base
vedi: js.matrice-2d, js.argomenti-riferimento

```js
const sbagliata = new Array(3).fill([])
sbagliata[0].push('x')
console.log(sbagliata)
const corretta = Array.from({ length: 3 }, () => [])
corretta[0].push('x')
console.log(corretta)
```

```uscita
[ [ 'x' ], [ 'x' ], [ 'x' ] ]
[ [ 'x' ], [], [] ]
```

## Trovare tutte le posizioni di un valore {#coll-tutte-posizioni}
sintassi: elenco.flatMap((valore, i) => (valore === cerca ? [i] : []))
cosa: `indexOf` restituisce solo la prima posizione e `lastIndexOf` l’ultima. Per averle tutte usa `flatMap` o un ciclo.
cerca: tutte le posizioni indici occorrenze indexOf lastIndexOf flatMap trovare ogni indice valore
livello: base
vedi: js.array-index-of, js.array-flat-map

```js
const lettere = ['a', 'b', 'a', 'c', 'a']
const posizioni = lettere.flatMap((lettera, i) => (lettera === 'a' ? [i] : []))
console.log(posizioni)
console.log(lettere.indexOf('a'), lettere.lastIndexOf('a'))
```

```uscita
[ 0, 2, 4 ]
0 4
```

## Cercare NaN: includes e indexOf {#coll-includes-nan}
sintassi: elenco.includes(NaN) · elenco.indexOf(NaN)
cosa: `NaN` non è uguale a sé stesso: `indexOf` non lo trova mai, `includes` sì perché usa un confronto diverso, lo stesso di `Object.is`.
cerca: NaN includes indexOf trovare NaN Object.is uguaglianza SameValueZero array not a number
livello: avanzato
vedi: js.array-includes, js.object-is

```js
const valori = [1, NaN, 3]
console.log(valori.indexOf(NaN), valori.includes(NaN))
console.log(NaN === NaN, Object.is(NaN, NaN))
```

```uscita
-1 true
false true
```

## Riconoscere gli array con buchi {#coll-array-sparsi}
sintassi: [1, , 3] · new Array(3)
cosa: Un array può avere posizioni vuote, diverse da `undefined`: `forEach` e `map` le saltano, `Array.from` e lo spread le riempiono con `undefined`. Evita di crearli.
cerca: array sparse buchi empty item new Array vuoto forEach salta posizioni vuote
livello: avanzato
vedi: js.array-crea, js.coll-fill-riferimenti

```js
const buchi = [1, , 3]
console.log(buchi, buchi.length, 1 in buchi)
buchi.forEach((valore, i) => console.log('forEach', i, valore))
console.log(buchi.map((valore) => valore * 2), Array.from(buchi))
```

```uscita
[ 1, <1 empty item>, 3 ] 3 false
forEach 0 1
forEach 2 3
[ 2, <1 empty item>, 6 ] [ 1, undefined, 3 ]
```

## Usare una chiave composta in una Map {#coll-chiave-composta}
sintassi: map.set(`${a}|${b}`, valore)
cosa: Una `Map` confronta le chiavi per identità: un array come chiave non si ritrova mai con un array nuovo. Per chiavi composte costruisci un testo unico.
cerca: Map chiave composta due valori coppia chiave array tupla testo identità riferimento
livello: avanzato
vedi: js.map-crea, js.coll-oggetti-chiave-map

```js
const chiamate = new Map()
const chiave = (anno, mese) => `${anno}-${mese}`
chiamate.set(chiave(2027, 6), 3)
chiamate.set(chiave(2027, 7), 5)
console.log(chiamate.get(chiave(2027, 6)), chiamate.has(chiave(2027, 8)))
console.log(new Map([[[2027, 6], 3]]).get([2027, 6]))
```

```uscita
3 false
undefined
```

## Usare oggetti come chiavi con una Map {#coll-oggetti-chiave-map}
sintassi: new Map([[oggetto, valore]])
cosa: Le chiavi di un oggetto sono sempre testi: due oggetti diversi diventano entrambi `'[object Object]'`. `Map` accetta qualsiasi valore come chiave, oggetti compresi.
cerca: Map chiave oggetto object Object chiavi testo differenza mappa associare dati
livello: medio
vedi: js.map-crea, js.weakmap

```js
const anna = { nome: 'Anna' }
const marco = { nome: 'Marco' }
const comeOggetto = { [anna]: 1, [marco]: 2 }
console.log(Object.keys(comeOggetto))
const comeMappa = new Map([[anna, 1], [marco, 2]])
console.log(comeMappa.get(anna), comeMappa.size)
```

```uscita
[ '[object Object]' ]
1 2
```

## Ricordare gli oggetti già visti con WeakSet {#coll-weakset-visti}
sintassi: const visti = new WeakSet(); visti.add(oggetto); visti.has(oggetto)
cosa: Un `WeakSet` ricorda oggetti senza impedire che vengano eliminati dalla memoria. Va bene per marcare i nodi già visitati in strutture con cicli.
cerca: WeakSet visti visitati cicli oggetti già elaborati grafo lista circolare memoria weak
livello: avanzato
vedi: js.weakmap, js.json-circolare

```js
const visti = new WeakSet()
function conta(nodo) {
  if (!nodo || visti.has(nodo)) return 0
  visti.add(nodo)
  return 1 + conta(nodo.successivo)
}
const a = { nome: 'A' }
const b = { nome: 'B', successivo: a }
a.successivo = b
console.log(conta(a))
```

```uscita
2
```

## Verificare che l’elenco contenga tutti i valori {#coll-contiene-tutti}
sintassi: richiesti.every((valore) => elenco.includes(valore))
cosa: `every` con `includes` controlla che ogni valore richiesto sia presente. Con insiemi grandi `isSubsetOf` è più rapido.
cerca: contiene tutti every includes sottoinsieme permessi richiesti isSubsetOf verificare presenza
livello: base
vedi: js.array-every, js.set-sottoinsieme

```js
const richiesti = ['lettura', 'scrittura']
const permessi = ['lettura', 'scrittura', 'admin']
console.log(richiesti.every((permesso) => permessi.includes(permesso)))
console.log(new Set(richiesti).isSubsetOf(new Set(permessi)))
console.log(['lettura', 'x'].every((permesso) => permessi.includes(permesso)))
```

```uscita
true
true
false
```

## Trovare elementi comuni e differenze tra array {#coll-elementi-comuni}
sintassi: a.filter((x) => b.includes(x)) · a.filter((x) => !b.includes(x))
cosa: Con `filter` e `includes` ottieni intersezione e differenza di due array. Con elenchi lunghi converti in `Set`, dove la ricerca è molto più rapida.
cerca: intersezione differenza due array elementi comuni filter includes Set confronto elenchi diff
livello: base
vedi: js.set-intersezione, js.array-filter

```js
const a = ['Anna', 'Marco', 'Luca']
const b = ['Luca', 'Giulia', 'Anna']
console.log(a.filter((nome) => b.includes(nome)))
console.log([...new Set(a).intersection(new Set(b))])
console.log(a.filter((nome) => !b.includes(nome)))
```

```uscita
[ 'Anna', 'Luca' ]
[ 'Anna', 'Luca' ]
[ 'Marco' ]
```

## Prendere i primi N dopo l’ordinamento {#coll-top-n}
sintassi: elenco.toSorted(confronto).slice(0, n)
cosa: Ordina una copia in senso decrescente e prendi i primi `n` con `slice`: classifica, ultimi arrivi, elementi più costosi.
cerca: top N primi classifica migliori slice toSorted punteggi ranking più alti limite
concetto: lista.primi-n
livello: base
vedi: js.array-slice, js.ordina-copia

```js
const punteggi = [
  { nome: 'Anna', punti: 40 }, { nome: 'Marco', punti: 75 },
  { nome: 'Paolo', punti: 60 }, { nome: 'Luca', punti: 90 },
]
const primi = punteggi.toSorted((a, b) => b.punti - a.punti).slice(0, 2)
console.log(primi.map((punteggio) => punteggio.nome))
```

```uscita
[ 'Luca', 'Marco' ]
```

## Trasporre una matrice {#coll-trasposta}
sintassi: matrice[0].map((_, colonna) => matrice.map((riga) => riga[colonna]))
cosa: Le righe diventano colonne: per ogni colonna della prima riga raccogli il valore di tutte le righe.
cerca: matrice trasposta transpose righe colonne array 2D ruotare tabella scambiare map
concetto: lista.trasponi
livello: medio
vedi: js.matrice-2d

```js
const matrice = [
  [1, 2, 3],
  [4, 5, 6],
]
const trasposta = matrice[0].map((_, colonna) => matrice.map((riga) => riga[colonna]))
console.log(trasposta)
```

```uscita
[ [ 1, 4 ], [ 2, 5 ], [ 3, 6 ] ]
```
