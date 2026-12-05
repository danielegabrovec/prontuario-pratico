---
argomento: creare
titolo: Creare array
intro: Array da liste, zeri, uni, sequenze, matrici speciali, griglie e copie.
---

## Creare un array da una lista {#crea-da-lista}
sintassi: np.array(lista, dtype=None)
cosa: Converte una lista (anche annidata) in un array; il tipo dei valori viene scelto dagli elementi.
cerca: array numpy creare vettore lista convertire list to array matrice annidata
concetto: dati.crea-da-lista
livello: base

Una lista di liste con la stessa lunghezza dà un array a due assi.

```python
import numpy as np

vettore = np.array([10, 20, 30])
matrice = np.array([[1, 2, 3], [4, 5, 6]])
print(vettore)
print(matrice)
```

```uscita
[10 20 30]
[[1 2 3]
 [4 5 6]]
```

## Creare un array di zeri {#crea-zeros}
sintassi: np.zeros(forma, dtype=float)
cosa: Crea un array della forma indicata con tutti i valori a `0.0`; la forma è un intero o una tupla.
cerca: zeros zeri vuoto inizializzare azzerato matrice nulla
concetto: dati.zeri
livello: base

```python
import numpy as np

print(np.zeros(3))
print(np.zeros((2, 3), dtype=int))
```

```uscita
[0. 0. 0.]
[[0 0 0]
 [0 0 0]]
```

## Creare un array di uni {#crea-ones}
sintassi: np.ones(forma, dtype=float)
cosa: Crea un array con tutti i valori a `1.0`, utile come punto di partenza per moltiplicare o sommare.
cerca: ones uni uno tutti uno inizializzare matrice di uni
concetto: dati.zeri
livello: base

```python
import numpy as np

a = np.ones((2, 2))
print(a)
print(a * 5)
```

```uscita
[[1. 1.]
 [1. 1.]]
[[5. 5.]
 [5. 5.]]
```

## Riempire un array con un valore {#crea-full}
sintassi: np.full(forma, valore)
cosa: Crea un array pieno dello stesso valore; il tipo segue il valore (intero, decimale, booleano).
cerca: full riempire costante valore fisso fill inizializzare nan
concetto: lista.riempi
livello: base

```python
import numpy as np

print(np.full((2, 3), 7))
print(np.full(3, np.nan))
```

```uscita
[[7 7 7]
 [7 7 7]]
[nan nan nan]
```

## Creare un array non inizializzato {#crea-empty}
sintassi: np.empty(forma)
cosa: Riserva la memoria senza scrivere valori: è il più veloce, ma contiene numeri a caso fino a che non lo riempi.
cerca: empty vuoto memoria non inizializzato veloce riservare
livello: avanzato

Non leggere i valori prima di averli scritti: il contenuto è imprevedibile.

```python
import numpy as np

a = np.empty((2, 3))
a[:] = 4
print(a.shape, a.sum())
```

```uscita
(2, 3) 24.0
```

## Creare una sequenza con un passo {#crea-arange}
sintassi: np.arange(inizio, fine, passo)
cosa: Come `range`, ma restituisce un array e accetta anche passi decimali; la fine è esclusa.
cerca: arange range sequenza intervallo passo step numeri consecutivi
concetto: dati.intervallo
livello: base

Con passi decimali il numero di elementi può sorprendere per gli arrotondamenti: in quel caso preferisci `linspace`.

```python
import numpy as np

print(np.arange(5))
print(np.arange(2, 11, 3))
print(np.arange(0, 1, 0.25))
```

```uscita
[0 1 2 3 4]
[2 5 8]
[0.   0.25 0.5  0.75]
```

## Creare punti equidistanti {#crea-linspace}
sintassi: np.linspace(inizio, fine, quanti, endpoint=True)
cosa: Divide un intervallo in un numero preciso di punti, con la fine inclusa (salvo `endpoint=False`).
cerca: linspace punti equidistanti intervallo suddividere griglia campioni
concetto: dati.punti-equidistanti
livello: base

```python
import numpy as np

print(np.linspace(0, 1, 5))
print(np.linspace(0, 10, 4, endpoint=False))
```

```uscita
[0.   0.25 0.5  0.75 1.  ]
[0.  2.5 5.  7.5]
```

## Creare punti su scala logaritmica {#crea-logspace}
sintassi: np.logspace(esp_inizio, esp_fine, quanti)
cosa: Crea valori equidistanti negli esponenti: `logspace(0, 3, 4)` dà `10**0 … 10**3`.
cerca: logspace logaritmica geomspace potenze di dieci scala log
livello: avanzato

`np.geomspace(1, 1000, 4)` dà gli stessi valori partendo dai limiti veri.

```python
import numpy as np

print(np.logspace(0, 3, 4))
print(np.geomspace(1, 1000, 4))
```

```uscita
[   1.   10.  100. 1000.]
[   1.   10.  100. 1000.]
```

## Creare la matrice identità {#crea-eye}
sintassi: np.eye(n, k=0), np.identity(n)
cosa: Una matrice quadrata con uni sulla diagonale e zeri altrove; `k` sposta la diagonale.
cerca: eye identity identità matrice unità diagonale uni
livello: base

```python
import numpy as np

print(np.eye(3))
print(np.eye(3, k=1, dtype=int))
```

```uscita
[[1. 0. 0.]
 [0. 1. 0.]
 [0. 0. 1.]]
[[0 1 0]
 [0 0 1]
 [0 0 0]]
```

## Creare o leggere una diagonale {#crea-diag}
sintassi: np.diag(valori_o_matrice)
cosa: Con un vettore costruisce una matrice con quei valori sulla diagonale; con una matrice estrae la diagonale.
cerca: diag diagonale estrarre matrice diagonale trace diagonal
livello: medio

```python
import numpy as np

d = np.diag([1, 2, 3])
print(d)
print(np.diag(d))
```

```uscita
[[1 0 0]
 [0 2 0]
 [0 0 3]]
[1 2 3]
```

## Creare un array con la forma di un altro {#crea-like}
sintassi: np.zeros_like(a), np.ones_like(a), np.full_like(a, v)
cosa: Crea un array nuovo con la stessa forma e lo stesso tipo di `a`, senza copiarne i valori.
cerca: zeros_like ones_like full_like empty_like stessa forma modello copiare forma
livello: medio

```python
import numpy as np

a = np.array([[1, 2], [3, 4]])
print(np.zeros_like(a))
print(np.full_like(a, 9))
```

```uscita
[[0 0]
 [0 0]]
[[9 9]
 [9 9]]
```

## Creare un array da una funzione degli indici {#crea-fromfunction}
sintassi: np.fromfunction(funzione, forma, dtype=int)
cosa: Chiama la funzione una sola volta con gli array degli indici di ogni asse; serve per tabelle calcolate.
cerca: fromfunction indici funzione tabella pitagorica generare da formula
livello: avanzato

Senza `dtype=int` gli indici arrivano come numeri decimali.

```python
import numpy as np

tabella = np.fromfunction(lambda i, j: (i + 1) * (j + 1), (3, 4), dtype=int)
print(tabella)
```

```uscita
[[ 1  2  3  4]
 [ 2  4  6  8]
 [ 3  6  9 12]]
```

## Creare una griglia di coordinate {#crea-meshgrid}
sintassi: X, Y = np.meshgrid(x, y)
cosa: Da due vettori di coordinate costruisce due matrici con tutte le combinazioni, utili per funzioni di due variabili.
cerca: meshgrid griglia coordinate x y combinazioni grafico superficie ogrid
livello: avanzato

```python
import numpy as np

X, Y = np.meshgrid([1, 2, 3], [10, 20])
print(X)
print(Y)
print(X + Y)
```

```uscita
[[1 2 3]
 [1 2 3]]
[[10 10 10]
 [20 20 20]]
[[11 12 13]
 [21 22 23]]
```

## Copiare un array {#crea-copia}
sintassi: a.copy(), np.copy(a)
cosa: Crea un array indipendente con gli stessi valori; `b = a` invece non copia, dà solo un secondo nome.
cerca: copy copia duplicare clonare deepcopy riferimento alias indipendente
concetto: dati.copia
livello: base

```python
import numpy as np

a = np.array([1, 2, 3])
b = a
c = a.copy()
a[0] = 99
print(b, c)
```

```uscita
[99  2  3] [1 2 3]
```

## Creare un array da un generatore {#crea-fromiter}
sintassi: np.fromiter(iteratore, dtype, count=-1)
cosa: Costruisce un array da un iteratore o generatore senza passare da una lista intermedia.
cerca: fromiter generatore iteratore generator lazy stream senza lista
livello: avanzato

```python
import numpy as np

quadrati = np.fromiter((n * n for n in range(6)), dtype=int)
print(quadrati)
```

```uscita
[ 0  1  4  9 16 25]
```
