---
argomento: complessita
titolo: Complessità degli algoritmi
intro: Come si misura e si stima il costo di un algoritmo: notazione O, cicli, ricorsione, costo ammortizzato, tempi degli ordinamenti e spazio.
---

## Leggere la notazione O grande {#complessita-notazione-o}
sintassi: T(n) = O(f(n))
cosa: `O(f(n))` dice come cresce il numero di operazioni al crescere di `n`: contano solo il termine che cresce più in fretta e non le costanti.
cerca: big o notazione asintotica crescita costo tempo operazioni classi di complessità
livello: base
vedi: algoritmi.complessita-omega-theta, algoritmi.complessita-ciclo-semplice

`3n² + 5n + 7` è `O(n²)`: per `n` grandi gli altri termini non pesano. Due algoritmi con la stessa `O` possono comunque differire nei tempi reali.

```js
const n = 1000
const log = Math.ceil(Math.log2(n))
console.log('O(1)', 1)
console.log('O(log n)', log)
console.log('O(n)', n)
console.log('O(n log n)', n * log)
console.log('O(n²)', n ** 2)
```

```uscita
O(1) 1
O(log n) 10
O(n) 1000
O(n log n) 10000
O(n²) 1000000
```

## Distinguere O, Ω e Θ {#complessita-omega-theta}
sintassi: O(f) limite superiore · Ω(f) limite inferiore · Θ(f) limite stretto
cosa: `O` limita la crescita dall’alto, `Ω` dal basso e `Θ` da entrambi i lati. Non sono il caso peggiore e il migliore: quelli sono scenari, queste sono misure di crescita.
cerca: omega theta big o limite superiore inferiore stretto caso migliore peggiore
livello: medio
vedi: algoritmi.complessita-notazione-o, algoritmi.ricerca-lineare

La ricerca lineare ha costo `Θ(1)` se l’elemento è il primo e `Θ(n)` se manca: si può dire che nel complesso è `O(n)` e `Ω(1)`.

```python
def confronti(elenco, cercato):
    totale = 0
    for valore in elenco:
        totale += 1
        if valore == cercato:
            break
    return totale


dati = [5, 3, 8, 1, 9]
print('migliore', confronti(dati, 5))
print('peggiore', confronti(dati, 7))
```

```uscita
migliore 1
peggiore 5
```

## Stimare la complessità di un ciclo {#complessita-ciclo-semplice}
sintassi: for (i = inizio; i < n; i += passo) · for (i = 1; i < n; i *= 2)
cosa: Un ciclo che avanza di una quantità fissa fa circa `n / passo` giri, cioè `O(n)`; se la variabile raddoppia a ogni giro, i giri sono circa `log₂ n`.
cerca: complessità ciclo for iterazioni lineare logaritmico passo raddoppio contare giri
livello: base
vedi: algoritmi.complessita-cicli-annidati, algoritmi.complessita-notazione-o

Il passo costante non cambia la classe: `i += 3` è ancora `O(n)`. Conta i giri della variabile di controllo, non le righe del corpo.

```js
const n = 1000
let lineare = 0
for (let i = 0; i < n; i++) lineare++
let passoTre = 0
for (let i = 0; i < n; i += 3) passoTre++
let doppio = 0
for (let i = 1; i < n; i *= 2) doppio++
console.log(lineare, passoTre, doppio)
```

```uscita
1000 334 10
```

## Stimare la complessità di cicli annidati {#complessita-cicli-annidati}
sintassi: for (i…) { for (j…) { … } }
cosa: Con cicli annidati i giri si moltiplicano: due cicli da `n` fanno `n²` giri; se il ciclo interno parte da `i` fanno `n(n+1)/2`, ancora `O(n²)`; con un raddoppio interno `n log n`.
cerca: cicli annidati nested loops quadratico triangolo somma di gauss n al quadrato
livello: base
vedi: algoritmi.complessita-ciclo-semplice, algoritmi.ordina-bolle

Se i giri del ciclo interno dipendono da `i`, non puoi solo moltiplicare: somma i giri di ogni `i`, come nel triangolo. In caso di dubbio conta i giri con un contatore, come qui.

```js
const n = 100
let pieno = 0
let triangolo = 0
let logaritmico = 0
for (let i = 0; i < n; i++) {
  for (let j = 0; j < n; j++) pieno++
  for (let j = i; j < n; j++) triangolo++
  for (let j = 1; j < n; j *= 2) logaritmico++
}
console.log(pieno, triangolo, logaritmico)
```

```uscita
10000 5050 700
```

## Capire il costo ammortizzato {#complessita-ammortizzata}
sintassi: costo ammortizzato = costo totale di n operazioni / n
cosa: Alcune operazioni sono quasi sempre economiche e raramente costose: il costo ammortizzato è la media su una sequenza. Aggiungere in fondo a un array che raddoppia costa `O(1)` ammortizzato.
cerca: amortized analysis array dinamico raddoppio append capacità copie push costo medio
livello: medio
vedi: algoritmi.complessita-notazione-o, strutture.sd-costi-pila-coda

Una singola `append` può costare `O(n)` (quando serve ingrandire l’array), ma in `n` aggiunte le copie totali sono meno di `2n`. Qui si contano le copie in 1000 aggiunte.

```python
capacita = 1
lunghezza = 0
copie = 0
for _ in range(1000):
    if lunghezza == capacita:
        copie += lunghezza
        capacita *= 2
    lunghezza += 1
print(copie, copie / 1000)
```

```uscita
1023 1.023
```

## Stimare il costo di una funzione ricorsiva {#complessita-ricorsione}
sintassi: T(n) = T(n - 1) + T(n - 2) + O(1)
cosa: Il costo di una ricorsione dipende da quante chiamate nascono e da quanto si riduce il problema: due chiamate su `n - 1` e `n - 2` danno crescita esponenziale, una chiamata su `n / 2` dà `O(log n)`.
cerca: ricorsione costo chiamate fibonacci esponenziale dimezzare albero delle chiamate contare
livello: medio
vedi: algoritmi.ricorsione-fibonacci, algoritmi.complessita-teorema-principale

Conta le chiamate con un contatore globale: è il modo più rapido per verificare la stima. Fibonacci ricorsivo ripete lavoro: con la memoizzazione scende a `O(n)`.

```js
let fibChiamate = 0
let metaChiamate = 0
function fib(n) {
  fibChiamate++
  return n < 2 ? n : fib(n - 1) + fib(n - 2)
}
function dimezza(n) {
  metaChiamate++
  if (n > 1) dimezza(Math.floor(n / 2))
}
fib(20)
dimezza(1024)
console.log('fib(20):', fibChiamate, 'dimezza(1024):', metaChiamate)
```

```uscita
fib(20): 21891 dimezza(1024): 11
```

## Usare il teorema principale (master theorem) {#complessita-teorema-principale}
sintassi: T(n) = a · T(n / b) + O(nᵈ)
cosa: Per ricorrenze che dividono il problema in `a` parti di dimensione `n / b` con lavoro `nᵈ` per passo, si confronta `d` con `log_b(a)` per trovare la classe senza svolgere i conti.
cerca: master theorem teorema principale ricorrenze divide et impera merge sort ricerca binaria
livello: avanzato
vedi: algoritmi.complessita-ricorsione, algoritmi.ordina-fusione, algoritmi.ricerca-binaria

Se `d` è minore di `log_b(a)` il costo è `Θ(n^log_b(a))`, se è uguale `Θ(nᵈ log n)`, se è maggiore `Θ(nᵈ)`. Esempi: `a=2, b=2, d=1` (fusione) dà `n log n`; `a=1, b=2, d=0` (ricerca binaria) dà `log n`.

```python
def fusione(n):
    return 0 if n <= 1 else 2 * fusione(n // 2) + n


def binaria(n):
    return 0 if n <= 1 else binaria(n // 2) + 1


print(fusione(1024), binaria(1024))
```

```uscita
10240 10
```

## Confrontare i tempi degli algoritmi di ordinamento {#complessita-tabella-ordinamenti}
sintassi: algoritmo | migliore | medio | peggiore | spazio
cosa: Tabella di riferimento dei costi dei principali ordinamenti per confronto: nessuno può fare meglio di `O(n log n)` nel caso medio.
cerca: sorting complexity ordinamento tabella bubble insertion selection merge quick heap costi
livello: medio
vedi: algoritmi.ordina-fusione, algoritmi.ordina-quick, algoritmi.ordina-heap, algoritmi.ordina-stabilita

Il rapido (quicksort) è il più veloce in pratica ma ha il caso peggiore quadratico; fusione e heap garantiscono `n log n`. La fusione richiede memoria extra proporzionale a `n`; sono stabili bolle, inserimento e fusione, non selezione, rapido e heap.

```js
const tabella = [
  ['bolle', 'O(n)', 'O(n²)', 'O(n²)', 'O(1)'],
  ['inserimento', 'O(n)', 'O(n²)', 'O(n²)', 'O(1)'],
  ['selezione', 'O(n²)', 'O(n²)', 'O(n²)', 'O(1)'],
  ['fusione', 'O(n log n)', 'O(n log n)', 'O(n log n)', 'O(n)'],
  ['rapido', 'O(n log n)', 'O(n log n)', 'O(n²)', 'O(log n)'],
  ['heap', 'O(n log n)', 'O(n log n)', 'O(n log n)', 'O(1)'],
]
console.log('algoritmo | migliore | medio | peggiore | spazio')
for (const riga of tabella) console.log(riga.join(' | '))
```

```uscita
algoritmo | migliore | medio | peggiore | spazio
bolle | O(n) | O(n²) | O(n²) | O(1)
inserimento | O(n) | O(n²) | O(n²) | O(1)
selezione | O(n²) | O(n²) | O(n²) | O(1)
fusione | O(n log n) | O(n log n) | O(n log n) | O(n)
rapido | O(n log n) | O(n log n) | O(n²) | O(log n)
heap | O(n log n) | O(n log n) | O(n log n) | O(1)
```

## Contare lo spazio usato dalla ricorsione {#complessita-spazio-ricorsione}
sintassi: spazio = memoria aggiuntiva oltre ai dati di ingresso
cosa: Lo spazio aggiuntivo conta anche la pila delle chiamate: una ricorsione profonda `n` usa `O(n)` di memoria, mentre lo stesso calcolo con un ciclo ne usa `O(1)`.
cerca: spazio memoria aggiuntiva stack ricorsione profondità stack overflow in place sul posto
livello: medio
vedi: algoritmi.ricorsione-coda, algoritmi.ricorsione-limite-stack

Con una profondità troppo grande si ottiene un errore di pila piena (stack overflow). La ricorsione in coda non risolve il problema in JavaScript e in Python.

```js
let attuale = 0
let massima = 0

function somma(n) {
  attuale++
  massima = Math.max(massima, attuale)
  const risultato = n === 0 ? 0 : n + somma(n - 1)
  attuale--
  return risultato
}

console.log(somma(1000), massima)
```

```uscita
500500 1001
```

## Capire quando la complessità conta davvero {#complessita-quando-conta}
sintassi: costo reale = costante · f(n)
cosa: La notazione O ignora le costanti: per `n` piccoli un algoritmo quadratico leggero può battere uno lineare pesante. Conta quando `n` cresce, o quando i dati sono molti.
cerca: costanti nascoste n piccolo prestazioni ottimizzazione prematura misurare soglia profiling
livello: medio
vedi: algoritmi.complessita-notazione-o, ricette.prestazioni-misura-js

Prima di scegliere un algoritmo più complicato chiediti quanto è grande `n` e misura il tempo reale. Qui un costo `100 · n` perde contro `n²` finché `n` resta sotto 100.

```js
const lineare = (n) => 100 * n
const quadratico = (n) => n * n
let soglia = 1
while (quadratico(soglia) <= lineare(soglia)) soglia++
console.log('il quadratico peggiora da n =', soglia)
```

```uscita
il quadratico peggiora da n = 101
```
