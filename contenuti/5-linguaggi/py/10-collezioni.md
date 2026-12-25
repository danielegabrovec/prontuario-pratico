---
argomento: collezioni
titolo: Collezioni e strumenti specializzati
intro: Scegli una raccolta oppure usa code, contatori e strutture specializzate.
---

## Usare una coda con deque {#deque-coda}
sintassi: collections.deque(iterabile)
cosa: Una `deque` aggiunge e toglie elementi da entrambe le estremità in tempo costante: ideale per code e pile.
cerca: deque coda queue stack appendleft popleft doppia coda FIFO collections
concetto: struttura.deque
livello: medio
vedi: py.thread-queue

```python
from collections import deque

coda = deque(['Anna', 'Marco'])
coda.append('Giulia')
coda.appendleft('Zoe')
print(coda.popleft(), list(coda))
```

```uscita
Zoe ['Anna', 'Marco', 'Giulia']
```

## Creare una tupla con campi nominati {#namedtuple-crea}
sintassi: namedtuple('Nome', ['campo1', 'campo2'])
cosa: Una tupla i cui elementi si leggono anche per nome (`c.nome`): una struttura dati leggera e immutabile.
cerca: namedtuple tupla nominata struttura record campi nome collections immutabile
concetto: oggetto.struttura-dati
livello: medio
vedi: py.namedtuple-typing, py.dataclass-base

```python
from collections import namedtuple

Contatto = namedtuple('Contatto', ['nome', 'citta'])
c = Contatto('Anna', 'Roma')
print(c.nome, c[1])
print(c)
```

```uscita
Anna Roma
Contatto(nome='Anna', citta='Roma')
```

## Spostare una voce con OrderedDict {#ordereddict-sposta}
sintassi: OrderedDict.move_to_end(chiave, last=True)
cosa: I dizionari normali ricordano l’ordine, ma solo `OrderedDict` sa riordinarlo: `move_to_end` porta una chiave in fondo o, con `last=False`, in testa.
cerca: OrderedDict move_to_end ordine riordinare cache lru collections dizionario ordinato
livello: avanzato

```python
from collections import OrderedDict

d = OrderedDict(a=1, b=2, c=3)
d.move_to_end('a')
print(list(d))
d.move_to_end('c', last=False)
print(list(d))
```

```uscita
['b', 'c', 'a']
['c', 'b', 'a']
```

## Cercare in una lista ordinata con bisect {#bisect-ordinata}
sintassi: bisect.bisect_left(lista, valore) · bisect.insort(lista, valore)
cosa: Cerca con la ricerca binaria la posizione di un valore in una lista già ordinata; `insort` inserisce mantenendo l’ordine.
cerca: bisect insort ricerca binaria lista ordinata posizione inserimento ordinato binary search
livello: avanzato

```python
from bisect import bisect_left, insort

voti = [4, 6, 8, 10]
insort(voti, 7)
print(voti, bisect_left(voti, 8))
```

```uscita
[4, 6, 7, 8, 10] 3
```

## Estrarre i più piccoli con heapq {#heapq-minimi}
sintassi: heapq.nsmallest(n, iterabile) · heapq.heappush(heap, x) · heapq.heappop(heap)
cosa: Un heap restituisce sempre il valore minimo: `nsmallest` e `nlargest` estraggono i primi `n`, `heappush` e `heappop` gestiscono una coda di priorità.
cerca: heapq heap coda di priorità minimo nsmallest nlargest heappush heappop priority queue
concetto: struttura.coda-priorita
livello: avanzato

```python
import heapq

numeri = [5, 1, 8, 3, 9]
print(heapq.nsmallest(2, numeri), heapq.nlargest(2, numeri))
coda = []
for n in numeri:
    heapq.heappush(coda, n)
print(heapq.heappop(coda), heapq.heappop(coda))
```

```uscita
[1, 3] [9, 8]
1 3
```

## Contare le occorrenze {#conta-occorrenze}
sintassi: collections.Counter(iterabile)
cosa: Conta quante volte compare ogni valore e restituisce un dizionario speciale.
cerca: contare frequenza istogramma counter most_common occorrenze quante volte
concetto: mappa.conta
livello: medio
vedi: py.dizionario-defaultdict, py.ricetta-conta-parole

`Counter` è una sottoclasse di `dict`: il valore di una chiave mancante è `0`, senza `KeyError`.

```python
from collections import Counter

citta = ['Roma', 'Milano', 'Roma', 'Torino', 'Milano', 'Roma']
conteggio = Counter(citta)
print(conteggio.most_common(2))
```

```uscita
[('Roma', 3), ('Milano', 2)]
```
