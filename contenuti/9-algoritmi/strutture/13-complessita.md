---
argomento: complessita
titolo: Complessità e costi
intro: La notazione O grande, i costi tipici delle operazioni su ogni struttura, il costo ammortizzato e il baratto tra spazio e tempo.
---

## Capire la notazione O grande {#sd-o-grande}
sintassi: O(f(n)) · n = dimensione dell’input
cosa: O grande dice come cresce il numero di operazioni quando cresce n, non quanti secondi servono: raddoppiare n raddoppia, quadruplica o non cambia il costo.
cerca: big O notazione complessità crescita costo asintotica efficienza algoritmo analisi
livello: base
vedi: strutture.sd-o-n, strutture.sd-o-n-quadro

Si tiene il termine che cresce più in fretta e si ignorano le costanti: `3n² + 5n + 2` è `O(n²)`.

```python
def un_ciclo(n):
    passi = 0
    for _ in range(n):
        passi += 1
    return passi

def due_cicli(n):
    passi = 0
    for _ in range(n):
        for _ in range(n):
            passi += 1
    return passi

for n in (100, 200):
    print(n, un_ciclo(n), due_cicli(n))
```

```uscita
100 100 10000
200 200 40000
```

## Costo costante O(1) {#sd-o-1}
sintassi: O(1)
cosa: Il numero di operazioni non dipende da n: leggere un elemento per indice o per chiave costa lo stesso con 10 elementi e con 10 milioni.
cerca: costante constant time accesso indice chiave hash lettura array
livello: base
vedi: strutture.sd-o-grande, strutture.sd-hash-python

```python
def primo(elenco):
    passi = 1
    return elenco[0], passi

print(primo(range(10)), primo(range(10_000_000)))
```

```uscita
(0, 1) (0, 1)
```

## Costo logaritmico O(log n) {#sd-o-log-n}
sintassi: O(log n)
cosa: A ogni passo si scarta metà del lavoro: con n = 1024 bastano 10 passi, raddoppiando n se ne aggiunge uno solo.
cerca: logaritmico logarithmic dimezzare ricerca binaria albero bilanciato heap passi
livello: base
vedi: strutture.sd-o-n, strutture.sd-bst-impl

```python
def passi_dimezzando(n):
    passi = 0
    while n > 1:
        n //= 2
        passi += 1
    return passi

print(passi_dimezzando(1024), passi_dimezzando(2048))
```

```uscita
10 11
```

## Costo lineare O(n) {#sd-o-n}
sintassi: O(n)
cosa: Si guarda ogni elemento una volta: raddoppiando n si raddoppia il lavoro. È il costo di una ricerca in una lista non ordinata.
cerca: lineare linear scorrere ricerca lista non ordinata ciclo singolo somma massimo
livello: base
vedi: strutture.sd-o-caso-peggiore, strutture.sd-o-log-n

```python
def passi_ricerca(elenco, valore):
    passi = 0
    for elemento in elenco:
        passi += 1
        if elemento == valore:
            break
    return passi

print(passi_ricerca(range(1000), -1), passi_ricerca(range(2000), -1))
```

```uscita
1000 2000
```

## Costo n log n {#sd-o-n-log-n}
sintassi: O(n log n)
cosa: n passi per ognuno dei log n livelli: è il costo dei buoni ordinamenti (merge sort, heap sort, `sorted`). Raddoppiare n costa poco più del doppio.
cerca: linearitmico n log n ordinamento merge sort quicksort divide et impera sorted
livello: medio
vedi: strutture.sd-heap-sort, strutture.sd-o-n-quadro

```python
def passi_fusione(n):
    if n <= 1:
        return 0
    return n + 2 * passi_fusione(n // 2)

print(passi_fusione(1024), passi_fusione(2048))
```

```uscita
10240 22528
```

## Costo quadratico O(n²) {#sd-o-n-quadro}
sintassi: O(n²)
cosa: Due cicli annidati che guardano tutte le coppie: raddoppiando n il lavoro quadruplica. Va bene fino a poche migliaia di elementi.
cerca: quadratico quadratic cicli annidati coppie confronti bubble sort selection sort
livello: medio
vedi: strutture.sd-o-n-log-n

```python
def confronti_coppie(elenco):
    confronti = 0
    for i in range(len(elenco)):
        for j in range(i + 1, len(elenco)):
            confronti += 1
    return confronti

print(confronti_coppie(range(100)), confronti_coppie(range(200)))
```

```uscita
4950 19900
```

## Costo esponenziale O(2ⁿ) {#sd-o-esponenziale}
sintassi: O(2ⁿ)
cosa: Il lavoro raddoppia (o quasi) a ogni elemento in più: la Fibonacci ricorsiva senza memoria ricalcola gli stessi valori e diventa inutilizzabile già con n = 50.
cerca: esponenziale exponential fibonacci ricorsione sottoinsiemi backtracking forza bruta
livello: medio
vedi: strutture.sd-o-spazio-tempo

Le chiamate della Fibonacci crescono come 1,6ⁿ, un po’ meno di 2ⁿ ma sempre in modo esponenziale: qui passano da 21891 a 35421.

```python
chiamate = 0

def fib(n):
    global chiamate
    chiamate += 1
    return n if n < 2 else fib(n - 1) + fib(n - 2)

fib(20)
primo = chiamate
chiamate = 0
fib(21)
print(primo, chiamate)
```

```uscita
21891 35421
```

## Caso migliore, medio e peggiore {#sd-o-caso-peggiore}
sintassi: caso migliore · caso medio · caso peggiore
cosa: Lo stesso algoritmo costa diversamente secondo l’input: nella ricerca lineare il valore può essere subito il primo, a metà, oppure assente. Di norma `O` indica il caso peggiore.
cerca: best case worst case average case caso peggiore ricerca lineare Omega Theta
livello: medio
vedi: strutture.sd-o-n

Ω, Θ e O sono limite inferiore, esatto e superiore del costo: si possono riferire a ognuno dei tre casi, non solo a uno.

```python
def passi_ricerca(elenco, valore):
    passi = 0
    for elemento in elenco:
        passi += 1
        if elemento == valore:
            break
    return passi

dati = list(range(1000))
print(passi_ricerca(dati, 0), passi_ricerca(dati, 499), passi_ricerca(dati, -1))
```

```uscita
1 500 1000
```

## Costo ammortizzato {#sd-o-ammortizzato}
sintassi: costo totale di n operazioni / n
cosa: Poche operazioni costose, pagate da molte economiche: aggiungere a un array dinamico copia tutto solo a ogni raddoppio, quindi in media costa O(1).
cerca: amortized ammortizzato array dinamico raddoppio append media sequenza operazioni
livello: avanzato
vedi: strutture.sd-array-dinamico-impl, strutture.sd-array-js

```python
copie = 0
capacita = 1
for dimensione in range(1000):
    if dimensione == capacita:
        copie += dimensione
        capacita *= 2
print(copie, round(copie / 1000, 2))
```

```uscita
1023 1.02
```

## Scambiare spazio con tempo {#sd-o-spazio-tempo}
sintassi: memoizzazione · tabella dei risultati · lru_cache
cosa: Spesso si guadagna tempo spendendo memoria: salvare i risultati già calcolati porta la Fibonacci da O(2ⁿ) a O(n) al prezzo di O(n) posti in memoria.
cerca: spazio tempo trade-off memoizzazione cache dynamic programming lru_cache memoria
livello: medio
vedi: strutture.sd-o-esponenziale, strutture.sd-lru-cache-python

```python
from functools import lru_cache

chiamate = {'semplice': 0, 'memo': 0}
def fib(n):
    chiamate['semplice'] += 1
    return n if n < 2 else fib(n - 1) + fib(n - 2)

@lru_cache(maxsize=None)
def fib_memo(n):
    chiamate['memo'] += 1
    return n if n < 2 else fib_memo(n - 1) + fib_memo(n - 2)

fib(20)
fib_memo(20)
print(chiamate)
```

```uscita
{'semplice': 21891, 'memo': 21}
```

## Costi di array e array dinamico {#sd-costi-array}
prova: doc
cosa: Accesso per indice in O(1); inserire e togliere in fondo costa O(1) (ammortizzato in aggiunta), in testa o in mezzo O(n) perché sposta gli elementi.
cerca: costi array dinamico vettore accesso ricerca inserimento eliminazione tabella complessità
livello: base
vedi: strutture.sd-array-dinamico-impl, strutture.sd-costi-lista

```text
operazione                   medio            peggiore
accesso per indice           O(1)             O(1)
ricerca di un valore         O(n)             O(n)
aggiunta in fondo            O(1) ammortizz.  O(n)
inserimento in testa/mezzo   O(n)             O(n)
eliminazione in fondo        O(1)             O(1)
eliminazione in testa/mezzo  O(n)             O(n)
spazio                       O(n)             O(n)
```

## Costi di lista collegata {#sd-costi-lista}
prova: doc
cosa: Inserire e togliere in un punto già raggiunto costa O(1), ma arrivarci costa O(n): niente accesso per indice. Con il puntatore alla coda anche l’aggiunta in fondo è O(1).
cerca: costi lista collegata linked list accesso ricerca inserimento eliminazione tabella complessità
livello: base
vedi: strutture.sd-lista-collegata-impl, strutture.sd-costi-array

```text
operazione                       costo
accesso per posizione            O(n)
ricerca di un valore             O(n)
inserimento in testa             O(1)
inserimento in coda              O(1) con puntatore alla coda, O(n) senza
inserimento dopo un nodo noto    O(1)
eliminazione di un nodo noto     O(1) se doppia, O(n) se semplice
spazio                           O(n)
```

## Costi di pila e coda {#sd-costi-pila-coda}
prova: doc
cosa: Pila e coda hanno solo operazioni agli estremi, tutte O(1) se costruite su array circolare, lista o `deque`; la ricerca di un valore resta O(n).
cerca: costi pila coda stack queue push pop enqueue dequeue tabella complessità
livello: base
vedi: strutture.sd-pila-impl, strutture.sd-coda-circolare

```text
operazione             pila    coda
aggiungi (push/accoda) O(1)    O(1)
togli (pop/togli)      O(1)    O(1)
leggi la cima/testa    O(1)    O(1)
ricerca di un valore   O(n)    O(n)
spazio                 O(n)    O(n)
```

## Costi di tabella hash {#sd-costi-hash}
prova: doc
cosa: Cerca, inserisci ed elimina costano O(1) in media; nel caso peggiore, con troppe collisioni, O(n). Non c’è ordine: il minimo e il massimo costano O(n).
cerca: costi tabella hash dizionario mappa collisioni ricerca inserimento eliminazione tabella complessità
livello: base
vedi: strutture.sd-tabella-hash-impl, strutture.sd-costi-albero

```text
operazione          medio      peggiore
ricerca per chiave  O(1)       O(n)
inserimento         O(1)       O(n)
eliminazione        O(1)       O(n)
minimo/massimo      O(n)       O(n)
scorrere in ordine  O(n log n) O(n log n)
spazio              O(n)       O(n)
```

## Costi di albero di ricerca {#sd-costi-albero}
prova: doc
cosa: In un albero bilanciato (rosso-nero, AVL) cerca, inserisci ed elimina costano O(log n); in un albero di ricerca semplice, se sbilanciato, fino a O(n).
cerca: costi albero ricerca BST bilanciato AVL rosso-nero ricerca inserimento eliminazione tabella complessità
livello: medio
vedi: strutture.sd-bst-impl, strutture.sd-costi-hash

```text
operazione          bilanciato   BST semplice (peggiore)
ricerca             O(log n)     O(n)
inserimento         O(log n)     O(n)
eliminazione        O(log n)     O(n)
minimo/massimo      O(log n)     O(n)
visita in ordine    O(n)         O(n)
spazio              O(n)         O(n)
```

## Costi di heap {#sd-costi-heap}
prova: doc
cosa: Leggere il minimo costa O(1); inserire ed estrarre il minimo O(log n); costruire un heap da n valori O(n). Cercare un valore qualsiasi costa O(n).
cerca: costi heap coda priorità priority queue minimo massimo estrai inserisci tabella complessità
livello: medio
vedi: strutture.sd-heap-impl, strutture.sd-heap-heapify

```text
operazione               costo
leggi il minimo          O(1)
inserisci                O(log n)
estrai il minimo         O(log n)
costruisci da n valori   O(n)
ricerca di un valore     O(n)
spazio                   O(n)
```

## Costi di grafo {#sd-costi-grafo}
prova: doc
cosa: Con n nodi e m archi la lista di adiacenza occupa O(n + m) e scorre i vicini in O(grado); la matrice occupa O(n²) ma risponde «c’è l’arco?» in O(1).
cerca: costi grafo lista adiacenza matrice archi vicini spazio tabella complessità nodi
livello: medio
vedi: strutture.sd-grafo-impl, strutture.sd-grafo-matrice-c

```text
operazione             lista di adiacenza   matrice
spazio                 O(n + m)             O(n²)
aggiungi un arco       O(1)                 O(1)
esiste l’arco a-b?     O(grado)             O(1)
elenca i vicini        O(grado)             O(n)
visita completa        O(n + m)             O(n²)
```
