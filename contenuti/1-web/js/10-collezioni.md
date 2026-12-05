---
argomento: collezioni
titolo: Array, Map e Set
intro: Le collezioni di JavaScript: array e i loro metodi, mappe, insiemi e WeakMap.
---

## Creare un array {#array-crea}
sintassi: [elemento, elemento, …] · new Array(n).fill(valore)
cosa: Un array è una sequenza ordinata e modificabile di valori di qualunque tipo. Si crea quasi sempre con le parentesi quadre.
cerca: array lista elenco vettore creare nuovo vuoto fill
concetto: lista.crea
livello: base
vedi: js.array-from
ex: pl:javascript/js-cap3-array1d#1

`new Array(3)` crea tre posti vuoti, non tre `undefined`: riempili con `fill`.

```js
const nomi = ['Anna', 'Marco', 'Giulia']
const vuoto = []
const zeri = new Array(3).fill(0)
console.log(nomi.length, vuoto, zeri)
```

```uscita
3 [] [ 0, 0, 0 ]
```

## Contare gli elementi di un array {#array-lunghezza}
sintassi: elenco.length
cosa: Restituisce quanti elementi contiene. Assegnarle un valore più piccolo taglia l’array; con `0` lo svuota.
cerca: lunghezza length quanti elementi dimensione svuotare conta size
concetto: lista.lunghezza
livello: base
ex: pl:javascript/js-cap3-array1d#13

```js
const nomi = ['Anna', 'Marco']
console.log(nomi.length)
nomi.length = 0
console.log(nomi)
```

```uscita
2
[]
```

## Leggere un elemento per posizione {#array-leggi}
sintassi: elenco[posizione]
cosa: La posizione parte da 0. Fuori dai limiti non c’è errore: il risultato è `undefined`.
cerca: indice posizione accesso elemento parentesi quadre leggere primo
concetto: lista.leggi
livello: base
ex: pl:javascript/js-cap3-array1d#3

```js
const nomi = ['Anna', 'Marco', 'Giulia']
console.log(nomi[0], nomi[2], nomi[5])
```

```uscita
Anna Giulia undefined
```

## Modificare un elemento {#array-modifica}
sintassi: elenco[posizione] = valore
cosa: Sostituisce il valore in quella posizione. Anche con `const` l’array si può modificare: `const` blocca solo il nome.
cerca: cambiare sostituire assegnare elemento indice modificare valore array
concetto: lista.modifica
livello: base
vedi: js.array-with
ex: pl:javascript/js-cap3-array1d#4

```js
const nomi = ['Anna', 'Marco']
nomi[1] = 'Luca'
console.log(nomi)
```

```uscita
[ 'Anna', 'Luca' ]
```

## Leggere l’ultimo elemento {#array-at}
sintassi: elenco.at(-1)
cosa: `at` accetta indici negativi che contano dalla fine: `-1` è l’ultimo elemento, `-2` il penultimo.
cerca: ultimo elemento coda penultimo indice negativo at length - 1
concetto: lista.ultimo
livello: base
da: ES2022
ex: rp:js/5#17

Senza `at` si scrive `elenco[elenco.length - 1]`.

```js
const nomi = ['Anna', 'Marco', 'Giulia']
console.log(nomi.at(-1), nomi.at(0), nomi.at(-4))
```

```uscita
Giulia Anna undefined
```

## Aggiungere in fondo a un array {#array-push}
sintassi: elenco.push(elemento, …)
cosa: Aggiunge uno o più elementi in coda e restituisce la nuova lunghezza. Modifica l’array.
cerca: aggiungere append push fondo coda inserire elemento
concetto: lista.aggiungi-fondo
livello: base
vedi: js.array-unisci, js.elenco-aggiungi
ex: rp:js/6#1

```js
const nomi = ['Anna']
const lunghezza = nomi.push('Marco', 'Giulia')
console.log(nomi, lunghezza)
```

```uscita
[ 'Anna', 'Marco', 'Giulia' ] 3
```

## Aggiungere all’inizio di un array {#array-unshift}
sintassi: elenco.unshift(elemento, …)
cosa: Inserisce uno o più elementi in testa e sposta gli altri in avanti. Modifica l’array.
cerca: unshift aggiungere inizio testa prepend inserire primo
concetto: lista.aggiungi-inizio
livello: base
ex: rp:js/6#3

```js
const nomi = ['Marco']
nomi.unshift('Anna')
console.log(nomi)
```

```uscita
[ 'Anna', 'Marco' ]
```

## Togliere l’ultimo o il primo elemento {#array-pop}
sintassi: elenco.pop() · elenco.shift()
cosa: `pop` rimuove e restituisce l’ultimo elemento, `shift` il primo. Su un array vuoto restituiscono `undefined`.
cerca: pop shift togliere rimuovere ultimo primo estrarre coda testa pila
concetto: lista.rimuovi-fondo
livello: base
ex: rp:js/6#2

```js
const nomi = ['Anna', 'Marco', 'Giulia']
console.log(nomi.pop(), nomi.shift())
console.log(nomi)
```

```uscita
Giulia Anna
[ 'Marco' ]
```

## Inserire elementi in una posizione {#array-inserisci}
sintassi: elenco.splice(posizione, 0, elemento, …)
cosa: Con `0` come secondo argomento `splice` non toglie niente e inserisce gli elementi indicati prima della posizione data.
cerca: inserire posizione splice in mezzo aggiungere dentro indice
concetto: lista.inserisci
livello: medio
vedi: js.array-rimuovi-posizione
ex: rp:js/6#5

```js
const nomi = ['Anna', 'Giulia']
nomi.splice(1, 0, 'Sara', 'Paolo')
console.log(nomi)
```

```uscita
[ 'Anna', 'Sara', 'Paolo', 'Giulia' ]
```

## Rimuovere un elemento per posizione {#array-rimuovi-posizione}
sintassi: elenco.splice(posizione, quanti)
cosa: Toglie dall’array `quanti` elementi a partire dalla posizione e li restituisce. `toSpliced` fa lo stesso su una copia.
cerca: rimuovere eliminare indice splice posizione cancellare toSpliced
concetto: lista.rimuovi-posizione
livello: medio
da: ES2023

```js
const nomi = ['Anna', 'Marco', 'Giulia', 'Luca']
const tolti = nomi.splice(1, 2)
console.log(tolti, nomi)
console.log(['a', 'b', 'c'].toSpliced(1, 1))
```

```uscita
[ 'Marco', 'Giulia' ] [ 'Anna', 'Luca' ]
[ 'a', 'c' ]
```

## Rimuovere un valore da un array {#array-rimuovi-valore}
sintassi: elenco.filter((e) => e !== valore)
cosa: Con `filter` ottieni un nuovo array senza il valore, e senza tutte le sue ripetizioni. Con `indexOf` e `splice` togli solo la prima occorrenza.
cerca: rimuovere valore eliminare elemento uguale togliere da array filter indexOf
concetto: lista.rimuovi-valore
livello: base
vedi: js.elenco-togli

```js
const nomi = ['Anna', 'Marco', 'Giulia', 'Marco']
const senzaMarco = nomi.filter((n) => n !== 'Marco')
const posizione = nomi.indexOf('Marco')
if (posizione !== -1) nomi.splice(posizione, 1)
console.log(senzaMarco, nomi)
```

```uscita
[ 'Anna', 'Giulia' ] [ 'Anna', 'Giulia', 'Marco' ]
```

## Unire più array {#array-unisci}
sintassi: [...a, ...b] · a.concat(b) · a.push(...b)
cosa: Spread e `concat` creano un array nuovo; `push(...b)` aggiunge in coda all’array esistente.
cerca: unire concatenare concat spread aggiungere molti elementi estendere
concetto: lista.unisci
livello: base
vedi: js.array-push
ex: rp:js/5#14

```js
const amici = ['Giulia', 'Sara']
const colleghi = ['Marco', 'Luca']
console.log([...amici, ...colleghi])
console.log(amici.concat(colleghi, ['Paolo']))
amici.push(...colleghi)
console.log(amici.length)
```

```uscita
[ 'Giulia', 'Sara', 'Marco', 'Luca' ]
[ 'Giulia', 'Sara', 'Marco', 'Luca', 'Paolo' ]
4
```

## Verificare se un array contiene un valore {#array-includes}
sintassi: elenco.includes(valore)
cosa: Restituisce `true` se il valore c’è, confrontando con `===`; trova anche `NaN`. Per gli oggetti usa `some`.
cerca: contiene includes presente esiste indexOf appartenenza array
concetto: lista.contiene
livello: base
vedi: js.array-some
ex: rp:js/5#7

```js
const nomi = ['Anna', 'Marco']
console.log(nomi.includes('Anna'), nomi.includes('anna'), [NaN].includes(NaN))
```

```uscita
true false true
```

## Trovare la posizione di un elemento {#array-index-of}
sintassi: elenco.indexOf(valore) · elenco.findIndex((e) => condizione)
cosa: `indexOf` cerca un valore preciso, `findIndex` il primo che rispetta una condizione. Se non trovano niente restituiscono `-1`.
cerca: indice posizione indexOf findIndex trovare dove cercare lastIndexOf
concetto: lista.cerca-posizione
livello: base
ex: rp:js/5#4

```js
const nomi = ['Anna', 'Marco', 'Giulia']
console.log(nomi.indexOf('Marco'), nomi.indexOf('Zoe'))
console.log(nomi.findIndex((n) => n.startsWith('G')))
```

```uscita
1 -1
2
```

## Trovare il primo elemento che rispetta una regola {#array-find}
sintassi: elenco.find((elemento) => condizione)
cosa: Restituisce il primo elemento per cui la funzione è vera, oppure `undefined`. `findLast` parte dalla fine.
cerca: find trovare cercare primo elemento condizione oggetto findLast
concetto: lista.trova
livello: base
vedi: js.array-find-last
ex: rp:js/5#3

```js
const contatti = [
  { nome: 'Anna', citta: 'Roma' },
  { nome: 'Marco', citta: 'Milano' },
]
console.log(contatti.find((c) => c.citta === 'Milano'))
console.log(contatti.find((c) => c.citta === 'Torino'))
```

```uscita
{ nome: 'Marco', citta: 'Milano' }
undefined
```

## Tenere solo gli elementi che servono {#array-filter}
sintassi: elenco.filter((elemento) => condizione)
cosa: Crea un nuovo array con gli elementi per cui la funzione restituisce un valore vero. L’originale non cambia.
cerca: filtrare filter selezionare condizione scartare tenere sottoinsieme
concetto: lista.filtra
livello: base
vedi: js.array-find
ex: rp:js/5#2

```js
const eta = [17, 34, 12, 41, 29]
console.log(eta.filter((n) => n >= 18))
```

```uscita
[ 34, 41, 29 ]
```

## Trasformare ogni elemento {#array-map}
sintassi: elenco.map((elemento, indice) => nuovoValore)
cosa: Crea un nuovo array con il risultato della funzione applicata a ogni elemento. Ha sempre la stessa lunghezza dell’originale.
cerca: map trasformare convertire applicare ogni elemento nuovo array proiezione
concetto: lista.trasforma
livello: base
ex: rp:js/5#1

`['1', '2', '3'].map(parseInt)` dà `[1, NaN, NaN]`, perché `map` passa anche l’indice come base: scrivi `map((t) => parseInt(t, 10))`.

```js
const contatti = [{ nome: 'Anna', eta: 34 }, { nome: 'Marco', eta: 41 }]
console.log(contatti.map((c) => c.nome))
console.log([1, 2, 3].map((n, i) => n * i))
```

```uscita
[ 'Anna', 'Marco' ]
[ 0, 2, 6 ]
```

## Ridurre un array a un solo valore {#array-reduce}
sintassi: elenco.reduce((accumulatore, elemento) => nuovoAccumulatore, iniziale)
cosa: Scorre l’array portando con sé un accumulatore: serve per totali, conteggi, oggetti costruiti da un elenco.
cerca: reduce ridurre accumulatore totale fold aggregare un solo valore
concetto: lista.riduci
livello: medio
ex: rp:js/5#8

Dai sempre il valore iniziale: senza, un array vuoto lancia un errore.

```js
const carrello = [{ prezzo: 10, qta: 2 }, { prezzo: 5, qta: 3 }]
const totale = carrello.reduce((somma, riga) => somma + riga.prezzo * riga.qta, 0)
console.log(totale)
```

```uscita
35
```

## Sommare gli elementi di un array {#array-somma}
sintassi: elenco.reduce((a, b) => a + b, 0)
cosa: JavaScript non ha una funzione `sum`: la somma si ottiene con `reduce` partendo da `0`.
cerca: somma totale sommare numeri sum addizione array
concetto: lista.somma
livello: base
vedi: js.array-reduce, js.somma-campo

```js
const spese = [12.5, 8, 5.5]
console.log(spese.reduce((a, b) => a + b, 0))
```

```uscita
26
```

## Contare gli elementi che rispettano una regola {#array-conta-se}
sintassi: elenco.filter((e) => condizione).length
cosa: Filtra gli elementi che interessano e ne leggi la lunghezza.
cerca: contare quanti count condizione filter length conteggio
concetto: lista.conta
livello: base
vedi: js.array-filter

```js
const eta = [17, 34, 12, 41, 29]
console.log(eta.filter((n) => n >= 18).length)
```

```uscita
3
```

## Trovare l’elemento più grande {#array-massimo}
sintassi: Math.max(...elenco) · elenco.reduce((a, b) => (b.campo > a.campo ? b : a))
cosa: Per un array di numeri è sufficiente `Math.max` con lo spread; per trovare l’oggetto con il valore più alto serve `reduce`.
cerca: massimo minimo max più grande più alto maggiore oggetto con valore massimo
concetto: lista.massimo
livello: medio
vedi: js.math-max

```js
const eta = [17, 34, 12, 41, 29]
console.log(Math.max(...eta))
const persone = [{ nome: 'Anna', eta: 34 }, { nome: 'Marco', eta: 41 }]
console.log(persone.reduce((a, b) => (b.eta > a.eta ? b : a)).nome)
```

```uscita
41
Marco
```

## Ordinare una copia di un array {#ordina-copia}
sintassi: elenco.toSorted(confronto)
cosa: Restituisce un nuovo array ordinato e lascia intatto l’originale. Senza funzione di confronto ordina i valori come testi: `10` viene prima di `9`.
cerca: sort ordinare ordinamento copia toSorted numeri crescente confronto
concetto: lista.ordina
livello: base
da: ES2023
vedi: js.ordina-sul-posto, js.ordina-per-campo

Per i numeri usa sempre `(a, b) => a - b`; per i testi `a.localeCompare(b, 'it')`.

```js
const numeri = [10, 9, 1, 100]
console.log(numeri.toSorted())
console.log(numeri.toSorted((a, b) => a - b))
console.log(numeri)
```

```uscita
[ 1, 10, 100, 9 ]
[ 1, 9, 10, 100 ]
[ 10, 9, 1, 100 ]
```

## Ordinare l’array stesso {#ordina-sul-posto}
sintassi: elenco.sort(confronto)
cosa: Ordina l’array sul posto e lo restituisce. Cambia l’originale: nei progetti con stato immutabile usa `toSorted`.
cerca: sort sul posto in place modificare ordinare decrescente mutazione
concetto: lista.ordina
livello: base
vedi: js.ordina-copia
ex: rp:js/6#6

```js
const eta = [41, 25, 33]
const risultato = eta.sort((a, b) => b - a)
console.log(eta, risultato === eta)
```

```uscita
[ 41, 33, 25 ] true
```

## Invertire l’ordine di un array {#array-inverti}
sintassi: elenco.toReversed() · elenco.reverse()
cosa: `toReversed` restituisce una copia rovesciata; `reverse` rovescia l’array stesso.
cerca: inverti rovescia reverse contrario ordine inverso toReversed
concetto: lista.inverti
livello: base
da: ES2023
ex: rp:js/5#10

```js
const numeri = [1, 2, 3]
console.log(numeri.toReversed(), numeri)
numeri.reverse()
console.log(numeri)
```

```uscita
[ 3, 2, 1 ] [ 1, 2, 3 ]
[ 3, 2, 1 ]
```

## Estrarre una parte di un array {#array-slice}
sintassi: elenco.slice(inizio, fine)
cosa: Restituisce una copia degli elementi da `inizio` a `fine` escluso. Con valori negativi si conta dalla fine; senza argomenti copia tutto.
cerca: slice sottoinsieme fetta porzione ritagliare primi ultimi n elementi
concetto: lista.fetta
livello: base
ex: rp:js/5#13

```js
const nomi = ['Anna', 'Marco', 'Giulia', 'Luca']
console.log(nomi.slice(1, 3), nomi.slice(-2))
console.log(nomi.slice(0, 2))
```

```uscita
[ 'Marco', 'Giulia' ] [ 'Giulia', 'Luca' ]
[ 'Anna', 'Marco' ]
```

## Copiare un array {#array-copia}
sintassi: [...elenco] · elenco.slice() · structuredClone(elenco)
cosa: Spread e `slice` fanno una copia superficiale: gli oggetti dentro restano condivisi. Per copiarli davvero usa `structuredClone`.
cerca: copia clonare duplicare shallow deep spread slice array indipendente
concetto: lista.copia
livello: medio
vedi: js.copia-profonda

```js
const originale = [{ id: 1 }, { id: 2 }]
const superficiale = [...originale]
const profonda = structuredClone(originale)
originale[0].id = 99
console.log(superficiale[0].id, profonda[0].id)
```

```uscita
99 1
```

## Appiattire un array di array {#array-flat}
sintassi: elenco.flat(profondità)
cosa: Porta in un solo livello gli array annidati. Il valore predefinito è 1; con `Infinity` si appiattisce tutto.
cerca: flat appiattire annidato nested flatten matrice unire sotto array
concetto: lista.appiattisci
livello: medio
da: ES2019
ex: pl:javascript/js-cap3-array2d-oggetti#6

```js
const annidato = [1, [2, [3, [4]]]]
console.log(annidato.flat())
console.log(annidato.flat(Infinity))
```

```uscita
[ 1, 2, [ 3, [ 4 ] ] ]
[ 1, 2, 3, 4 ]
```

## Trasformare e appiattire con flatMap {#array-flat-map}
sintassi: elenco.flatMap((elemento) => array)
cosa: Applica una funzione a ogni elemento e appiattisce di un livello il risultato: equivale a `map` seguito da `flat`.
cerca: flatMap map flat un elemento molti risultati espandere
livello: medio
ex: rp:js/5#16

```js
const frasi = ['una nota', 'due note']
console.log(frasi.flatMap((frase) => frase.split(' ')))
```

```uscita
[ 'una', 'nota', 'due', 'note' ]
```

## Verificare se qualcuno rispetta una regola {#array-some}
sintassi: elenco.some((elemento) => condizione)
cosa: Restituisce `true` appena trova un elemento che soddisfa la condizione e si ferma. Su un array vuoto è sempre `false`.
cerca: some almeno uno qualcuno esiste condizione any presenza
concetto: condizione.qualcuno
livello: base
ex: rp:js/5#5

```js
const eta = [17, 34, 12]
console.log(eta.some((n) => n >= 18), [].some((n) => n >= 18))
```

```uscita
true false
```

## Verificare che tutti rispettino una regola {#array-every}
sintassi: elenco.every((elemento) => condizione)
cosa: Restituisce `true` solo se la condizione vale per ogni elemento. Su un array vuoto è `true`, perché nessun elemento la viola.
cerca: every tutti ognuno ciascuno condizione all verificare tutti gli elementi
concetto: condizione.tutti
livello: base
ex: rp:js/5#6

```js
const eta = [17, 34, 12]
console.log(eta.every((n) => n >= 10), eta.every((n) => n >= 18), [].every(() => false))
```

```uscita
true false true
```

## Creare un array da un altro tipo di dati {#array-from}
sintassi: Array.from(iterabile, funzione)
cosa: Converte testi, `Set`, `Map` e oggetti con una `length` in array; il secondo argomento trasforma ogni elemento, come `map`.
cerca: Array.from convertire iterabile set nodelist length generare sequenza
livello: base
vedi: js.intervallo-numeri
ex: rp:js/5#18

```js
console.log(Array.from('ciao'))
console.log(Array.from(new Set([1, 2, 2, 3])))
console.log(Array.from({ length: 3 }, (_, i) => i * 10))
```

```uscita
[ 'c', 'i', 'a', 'o' ]
[ 1, 2, 3 ]
[ 0, 10, 20 ]
```

## Verificare se un valore è un array {#array-is-array}
sintassi: Array.isArray(valore)
cosa: Restituisce `true` solo per gli array: `typeof` darebbe `'object'` sia per gli array sia per gli altri oggetti.
cerca: isArray verifica tipo è un array typeof oggetto array controllo
livello: base
vedi: js.typeof-tipo
ex: rp:js/5#19

```js
console.log(Array.isArray([]), Array.isArray({}), typeof [])
```

```uscita
true false object
```

## Cambiare un elemento in una copia {#array-with}
sintassi: elenco.with(posizione, valore)
cosa: Restituisce un nuovo array con un solo elemento sostituito; l’originale non cambia. Con indici negativi conta dalla fine.
cerca: with sostituire copia immutabile cambiare elemento senza modificare
livello: medio
da: ES2023
vedi: js.array-modifica, js.elenco-cambia
ex: rp:js/5#11

```js
const nomi = ['Anna', 'Marco', 'Giulia']
const nuovi = nomi.with(1, 'Luca')
console.log(nuovi, nomi)
```

```uscita
[ 'Anna', 'Luca', 'Giulia' ] [ 'Anna', 'Marco', 'Giulia' ]
```

## Creare una matrice di righe e colonne {#matrice-2d}
sintassi: Array.from({ length: righe }, () => Array(colonne).fill(0))
cosa: Una matrice è un array di array: si legge con `matrice[riga][colonna]`. Crea ogni riga con una funzione, per non condividere lo stesso array.
cerca: matrice tabella griglia 2d bidimensionale righe colonne array di array
livello: medio
ex: pl:javascript/js-cap3-array2d-oggetti#1

`Array(3).fill(Array(3).fill(0))` ripete lo stesso array tre volte: cambiarne uno cambia tutti.

```js
const griglia = Array.from({ length: 3 }, () => Array(3).fill(0))
griglia[1][2] = 5
console.log(griglia)
console.log(griglia[1][2], griglia.length, griglia[0].length)
```

```uscita
[ [ 0, 0, 0 ], [ 0, 0, 5 ], [ 0, 0, 0 ] ]
5 3 3
```

## Creare una Map {#map-crea}
sintassi: new Map([[chiave, valore], …])
cosa: Una `Map` associa chiavi a valori, mantiene l’ordine di inserimento e accetta chiavi di qualunque tipo, oggetti compresi.
cerca: map mappa dizionario chiave valore coppie associativo hash
concetto: mappa.crea
livello: base
vedi: js.map-da-coppie
ex: rp:js/11#3

```js
const telefoni = new Map([
  ['Anna', '333 000 0101'],
  ['Marco', '333 000 0102'],
])
console.log(telefoni.size)
console.log(telefoni)
```

```uscita
2
Map(2) { 'Anna' => '333 000 0101', 'Marco' => '333 000 0102' }
```

## Leggere un valore da una Map {#map-leggi}
sintassi: mappa.get(chiave)
cosa: Restituisce il valore della chiave o `undefined`. Con `??` indichi un valore di riserva.
cerca: get leggere valore chiave mappa riserva predefinito mancante
concetto: mappa.leggi
livello: base
vedi: js.map-has

```js
const telefoni = new Map([['Anna', '333 000 0101']])
console.log(telefoni.get('Anna'), telefoni.get('Zoe'))
console.log(telefoni.get('Zoe') ?? 'sconosciuto')
```

```uscita
333 000 0101 undefined
sconosciuto
```

## Aggiungere o cambiare una voce di una Map {#map-scrivi}
sintassi: mappa.set(chiave, valore)
cosa: Crea la voce o ne sostituisce il valore, e restituisce la `Map` stessa: puoi concatenare più chiamate.
cerca: set scrivere aggiungere cambiare voce chiave valore aggiornare map
concetto: mappa.scrivi
livello: base

```js
const conteggi = new Map()
conteggi.set('Roma', 1).set('Milano', 2)
conteggi.set('Roma', 10)
console.log(conteggi)
```

```uscita
Map(2) { 'Roma' => 10, 'Milano' => 2 }
```

## Verificare se una Map ha una chiave {#map-has}
sintassi: mappa.has(chiave)
cosa: Restituisce `true` se la chiave esiste, anche quando il valore associato è `undefined`.
cerca: has esiste chiave presente contiene chiave mappa verificare
concetto: mappa.contiene-chiave
livello: base

```js
const telefoni = new Map([['Anna', '333 000 0101']])
console.log(telefoni.has('Anna'), telefoni.has('Zoe'))
```

```uscita
true false
```

## Rimuovere una voce da una Map {#map-delete}
sintassi: mappa.delete(chiave) · mappa.clear()
cosa: `delete` toglie una voce e restituisce `true` se c’era; `clear` svuota la mappa.
cerca: delete rimuovere eliminare voce chiave clear svuotare mappa
concetto: mappa.rimuovi
livello: base

```js
const telefoni = new Map([['Anna', 101], ['Marco', 102]])
console.log(telefoni.delete('Anna'), telefoni.delete('Zoe'), telefoni.size)
telefoni.clear()
console.log(telefoni.size)
```

```uscita
true false 1
0
```

## Elencare le chiavi e i valori di una Map {#map-chiavi-valori}
sintassi: mappa.keys() · mappa.values() · mappa.entries()
cosa: Restituiscono iteratori: con lo spread o `Array.from` li trasformi in array.
cerca: keys values entries chiavi valori elenco coppie mappa array
concetto: mappa.chiavi
livello: base
vedi: js.map-scorri

```js
const telefoni = new Map([['Anna', 101], ['Marco', 102]])
console.log([...telefoni.keys()], [...telefoni.values()])
```

```uscita
[ 'Anna', 'Marco' ] [ 101, 102 ]
```

## Scorrere chiavi e valori di una Map {#map-scorri}
sintassi: for (const [chiave, valore] of mappa) { … }
cosa: Una `Map` è iterabile e produce coppie `[chiave, valore]`, nell’ordine di inserimento. `forEach` riceve invece `(valore, chiave)`.
cerca: iterare ciclo for of map entries scorrere coppie forEach
concetto: mappa.scorri
livello: base
vedi: js.ciclo-oggetto

```js
const telefoni = new Map([['Anna', 101], ['Marco', 102]])
for (const [nome, numero] of telefoni) {
  console.log(nome, numero)
}
```

```uscita
Anna 101
Marco 102
```

## Unire due Map {#map-unisci}
sintassi: new Map([...a, ...b])
cosa: Lo spread produce le coppie di entrambe; se una chiave si ripete vince il valore della seconda mappa.
cerca: unire merge combinare mappe spread concatenare sovrascrivere
concetto: mappa.unisci
livello: medio

```js
const a = new Map([['x', 1], ['y', 2]])
const b = new Map([['y', 20], ['z', 30]])
console.log(new Map([...a, ...b]))
```

```uscita
Map(3) { 'x' => 1, 'y' => 20, 'z' => 30 }
```

## Passare da oggetto a Map e viceversa {#map-da-coppie}
sintassi: new Map(Object.entries(oggetto)) · Object.fromEntries(mappa)
cosa: `Object.entries` dà le coppie per costruire una `Map`; `Object.fromEntries` fa il percorso inverso, con chiavi testuali.
cerca: oggetto in map map in oggetto fromEntries entries coppie convertire
concetto: mappa.da-coppie
livello: medio
vedi: js.indice-per-id

```js
const prezzi = { pane: 2, latte: 1.5 }
const mappa = new Map(Object.entries(prezzi))
console.log(mappa.get('latte'), Object.fromEntries(mappa))
```

```uscita
1.5 { pane: 2, latte: 1.5 }
```

## Raggruppare in una Map con Map.groupBy {#map-group-by}
sintassi: Map.groupBy(elenco, (elemento) => chiave)
cosa: Come `Object.groupBy`, ma restituisce una `Map`: le chiavi possono essere di qualunque tipo e l’ordine è quello di comparsa.
cerca: groupBy raggruppare map gruppi categoria chiavi non testuali
livello: avanzato
da: ES2024
vedi: js.raggruppa-per-campo
ex: pl:javascript/js-ref-protocolli-collezioni#7

```js
const eta = [17, 34, 12, 41]
const gruppi = Map.groupBy(eta, (n) => (n >= 18 ? 'adulti' : 'minori'))
console.log(gruppi)
```

```uscita
Map(2) { 'minori' => [ 17, 12 ], 'adulti' => [ 34, 41 ] }
```

## Ordinare una Map {#map-ordinata}
sintassi: new Map([...mappa].sort((a, b) => confronto))
cosa: Una `Map` ricorda l’ordine di inserimento, ma non si ordina da sola: ordina l’array delle coppie e ricostruiscila.
cerca: mappa ordinata sort chiavi ordinare map per valore classifica
concetto: mappa.ordinata
livello: medio

```js
const voti = new Map([['Marco', 7], ['Anna', 9], ['Giulia', 8]])
const perVoto = new Map([...voti].sort((a, b) => b[1] - a[1]))
console.log([...perVoto.keys()])
```

```uscita
[ 'Anna', 'Giulia', 'Marco' ]
```

## Convertire una Map in JSON {#map-in-json}
sintassi: JSON.stringify([...mappa]) · JSON.stringify(Object.fromEntries(mappa))
cosa: `JSON.stringify` non sa scrivere una `Map` e produce `{}`. Convertila prima in array di coppie o in oggetto. Lo stesso vale per `Set`.
cerca: json stringify map vuoto serializzare salvare mappa localStorage set
livello: medio

```js
const m = new Map([['a', 1]])
console.log(JSON.stringify(m))
console.log(JSON.stringify([...m]))
console.log(JSON.stringify(Object.fromEntries(m)))
```

```uscita
{}
[["a",1]]
{"a":1}
```

## Creare un insieme con Set {#set-crea}
sintassi: new Set(iterabile)
cosa: Un `Set` contiene valori senza ripetizioni e verifica l’appartenenza in modo molto veloce. Passando un array, i doppioni spariscono.
cerca: set insieme unici valori senza ripetizioni distinct creare
concetto: insieme.crea
livello: base
vedi: js.doppioni-elenco
ex: rp:js/11#1

```js
const amici = new Set(['Giulia', 'Sara', 'Giulia'])
console.log(amici, amici.size)
console.log([...amici])
```

```uscita
Set(2) { 'Giulia', 'Sara' } 2
[ 'Giulia', 'Sara' ]
```

## Aggiungere un valore a un Set {#set-add}
sintassi: insieme.add(valore)
cosa: Aggiunge il valore se non c’è già, e restituisce il `Set`: le chiamate si possono concatenare.
cerca: add aggiungere inserire valore insieme set
concetto: insieme.aggiungi
livello: base

```js
const amici = new Set()
amici.add('Anna').add('Marco').add('Anna')
console.log(amici.size)
```

```uscita
2
```

## Rimuovere un valore da un Set {#set-delete}
sintassi: insieme.delete(valore) · insieme.clear()
cosa: `delete` toglie il valore e restituisce `true` se c’era; `clear` svuota l’insieme.
cerca: delete rimuovere togliere valore insieme set clear svuotare
concetto: insieme.rimuovi
livello: base

```js
const amici = new Set(['Anna', 'Marco'])
console.log(amici.delete('Anna'), amici.delete('Zoe'))
console.log(amici)
```

```uscita
true false
Set(1) { 'Marco' }
```

## Verificare se un valore è in un Set {#set-has}
sintassi: insieme.has(valore)
cosa: Restituisce `true` se il valore c’è. Con molti elementi è molto più veloce di `includes` su un array.
cerca: has appartenenza contiene presente set insieme veloce lookup
concetto: insieme.contiene
livello: base

```js
const amici = new Set(['Anna', 'Marco'])
console.log(amici.has('Anna'), amici.has('Zoe'))
```

```uscita
true false
```

## Unire due insiemi {#set-unione}
sintassi: a.union(b)
cosa: Restituisce un nuovo insieme con i valori di entrambi. Prima di Node 22 e dei browser recenti si scrive `new Set([...a, ...b])`.
cerca: unione union insiemi set unire combinare ES2025
concetto: insieme.unione
livello: medio
da: ES2025
vedi: js.set-intersezione, js.set-differenza

```js
const a = new Set([1, 2, 3])
const b = new Set([3, 4])
console.log(a.union(b))
console.log(new Set([...a, ...b]))
```

```uscita
Set(4) { 1, 2, 3, 4 }
Set(4) { 1, 2, 3, 4 }
```

## Trovare gli elementi in comune tra due insiemi {#set-intersezione}
sintassi: a.intersection(b)
cosa: Restituisce un nuovo insieme con i soli valori presenti in entrambi. In alternativa: `new Set([...a].filter((x) => b.has(x)))`.
cerca: intersezione intersection comuni insiemi set in comune
concetto: insieme.intersezione
livello: medio
da: ES2025
vedi: js.set-unione

```js
const a = new Set([1, 2, 3])
const b = new Set([3, 4])
console.log(a.intersection(b))
```

```uscita
Set(1) { 3 }
```

## Trovare gli elementi presenti solo in un insieme {#set-differenza}
sintassi: a.difference(b)
cosa: Restituisce i valori di `a` che non sono in `b`. `symmetricDifference` restituisce quelli presenti in uno solo dei due.
cerca: differenza difference insiemi set solo in uno esclusi sottrarre
concetto: insieme.differenza
livello: medio
da: ES2025
vedi: js.set-unione

```js
const a = new Set([1, 2, 3])
const b = new Set([3, 4])
console.log(a.difference(b), a.symmetricDifference(b))
```

```uscita
Set(2) { 1, 2 } Set(3) { 1, 2, 4 }
```

## Associare dati a un oggetto con WeakMap {#weakmap}
sintassi: new WeakMap() · mappa.set(oggetto, valore)
cosa: Le chiavi sono oggetti tenuti «debolmente»: quando l’oggetto non serve più, la voce sparisce da sola. Non si può scorrere né contare.
cerca: weakmap weakset memoria garbage collector dati privati cache oggetti chiave
livello: avanzato
vedi: js.map-crea
ex: pl:javascript/js-ref-protocolli-collezioni#4

```js
const dati = new WeakMap()
let utente = { nome: 'Anna' }
dati.set(utente, 'sessione privata')
console.log(dati.get(utente), dati.has({}))
utente = null
```

```uscita
sessione privata false
```

## Togliere i valori vuoti da un array {#array-togli-vuoti}
sintassi: elenco.filter(Boolean)
cosa: `filter(Boolean)` scarta tutti i valori falsy: `''`, `null`, `undefined`, `0`, `false` e `NaN`. Se `0` e `false` sono valori validi, scrivi la condizione a mano.
cerca: rimuovere vuoti null undefined stringhe vuote falsy filter Boolean pulire elenco
livello: base
vedi: js.array-filter, js.truthy-falsy

```js
const valori = ['Anna', '', null, 'Marco', undefined, 0, 'Luca']
console.log(valori.filter(Boolean))
console.log(valori.filter((valore) => valore != null && valore !== ''))
```

```uscita
[ 'Anna', 'Marco', 'Luca' ]
[ 'Anna', 'Marco', 0, 'Luca' ]
```

## Dividere un array in blocchi di N elementi {#array-blocchi}
sintassi: Array.from({ length: Math.ceil(n / dimensione) }, (_, i) => elenco.slice(i * dimensione, (i + 1) * dimensione))
cosa: Crea un array di array lunghi al massimo `dimensione`. L’ultimo blocco può essere più corto. Serve per elaborare a lotti, per inviare dati a gruppi o per disporre elementi in righe.
cerca: chunk blocchi lotti batch gruppi dividere array in parti slice righe
concetto: lista.blocchi
livello: medio
vedi: js.generatore-blocchi, js.dividi-pagine, js.array-slice

```js
const aBlocchi = (elenco, dimensione) =>
  Array.from({ length: Math.ceil(elenco.length / dimensione) }, (_, i) =>
    elenco.slice(i * dimensione, (i + 1) * dimensione))
console.log(aBlocchi([1, 2, 3, 4, 5, 6, 7], 3))
```

```uscita
[ [ 1, 2, 3 ], [ 4, 5, 6 ], [ 7 ] ]
```
