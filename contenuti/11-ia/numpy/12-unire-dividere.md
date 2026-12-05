---
argomento: unire-dividere
titolo: Unire, dividere e ripetere
intro: Concatenare e impilare array, aggiungere o togliere elementi, dividere in parti, ripetere e separare dati di prova.
---

## Unire array lungo un asse {#unisci-concatenate}
sintassi: np.concatenate([a, b], axis=0)
cosa: Accoda gli array lungo un asse esistente; tutti gli altri assi devono avere la stessa lunghezza.
cerca: concatenate unire accodare giuntare affiancare array concatenare matrici
concetto: dati.concatena
livello: base

```python
import numpy as np

a = np.array([[1, 2], [3, 4]])
b = np.array([[5, 6]])
c = np.array([[9], [8]])
print(np.concatenate([a, b]))
print(np.concatenate([a, c], axis=1))
```

```uscita
[[1 2]
 [3 4]
 [5 6]]
[[1 2 9]
 [3 4 8]]
```

## Impilare array creando un asse nuovo {#unisci-stack}
sintassi: np.stack([a, b], axis=0), np.vstack, np.hstack
cosa: `stack` mette gli array uno sull’altro in un nuovo asse; `vstack` e `hstack` accodano per righe o per colonne.
cerca: stack vstack hstack impilare sovrapporre verticale orizzontale nuovo asse
concetto: dati.impila
livello: base

```python
import numpy as np

x = np.array([1, 2, 3])
y = np.array([4, 5, 6])
print(np.stack([x, y]).shape)
print(np.stack([x, y], axis=1))
print(np.vstack([x, y]).shape)
print(np.hstack([x, y]))
```

```uscita
(2, 3)
[[1 4]
 [2 5]
 [3 6]]
(2, 3)
[1 2 3 4 5 6]
```

## Aggiungere una colonna a una matrice {#unisci-colonna}
sintassi: np.column_stack([m, colonna]), np.c_[m, colonna]
cosa: Affianca vettori o matrici come colonne; i vettori semplici vengono trattati come colonne senza dover cambiare la forma.
cerca: column_stack c_ aggiungere colonna affiancare vettori feature colonna di uni bias
livello: medio

```python
import numpy as np

m = np.array([[1, 2], [3, 4]])
print(np.column_stack([m, [9, 8]]))
print(np.c_[np.ones(2), m])
```

```uscita
[[1 2 9]
 [3 4 8]]
[[1. 1. 2.]
 [1. 3. 4.]]
```

## Aggiungere, inserire e togliere elementi {#unisci-append}
sintassi: np.append(a, x), np.insert(a, i, x), np.delete(a, i)
cosa: Restituiscono sempre un array nuovo; gli array NumPy hanno dimensione fissa, quindi in un ciclo ricopiano tutto ogni volta.
cerca: append insert delete aggiungere inserire togliere rimuovere elemento array dinamico
concetto: lista.aggiungi-fondo
livello: base

Per costruire un array a pezzi, raccogli i valori in una lista Python e convertila alla fine.

```python
import numpy as np

v = np.array([1, 2, 3])
print(np.append(v, 4))
print(np.insert(v, 1, 99))
print(np.delete(v, 0))
print(v)
```

```uscita
[1 2 3 4]
[ 1 99  2  3]
[2 3]
[1 2 3]
```

## Dividere un array in parti {#unisci-split}
sintassi: np.split(a, n_o_indici), np.array_split(a, n)
cosa: `split` divide in parti uguali o nei punti indicati; `array_split` accetta anche numeri non divisibili, con parti quasi uguali.
cerca: split array_split dividere spezzare parti blocchi suddividere hsplit vsplit
concetto: dati.dividi-parti
livello: medio

```python
import numpy as np

v = np.arange(6)
for parte in np.split(v, [2, 5]):
    print(parte)
for parte in np.array_split(np.arange(7), 3):
    print(parte)
```

```uscita
[0 1]
[2 3 4]
[5]
[0 1 2]
[3 4]
[5 6]
```

## Ripetere ogni elemento {#unisci-repeat}
sintassi: np.repeat(a, volte, axis=None)
cosa: Ripete ciascun elemento di seguito, o ogni riga/colonna se indichi `axis`.
cerca: repeat ripetere duplicare ogni elemento replicare righe colonne
livello: medio

```python
import numpy as np

print(np.repeat([1, 2], 3))
m = np.array([[1, 2], [3, 4]])
print(np.repeat(m, 2, axis=0))
```

```uscita
[1 1 1 2 2 2]
[[1 2]
 [1 2]
 [3 4]
 [3 4]]
```

## Ripetere un intero blocco {#unisci-tile}
sintassi: np.tile(a, volte)
cosa: Ripete tutto l’array come una piastrella; con una tupla ripete lungo più assi.
cerca: tile piastrelle ripetere blocco pattern scacchiera replicare array intero
livello: medio

```python
import numpy as np

print(np.tile([1, 2], 3))
print(np.tile([1, 2], (2, 2)))
```

```uscita
[1 2 1 2 1 2]
[[1 2 1 2]
 [1 2 1 2]]
```

## Dividere i dati in addestramento e prova {#unisci-train-test}
sintassi: indici = rng.permutation(n); a[indici[:k]]
cosa: Mescola gli indici con un seme fisso e li divide in due gruppi senza sovrapposizioni.
cerca: train test split addestramento prova validazione campione dividere dati machine learning
livello: medio

```python
import numpy as np

rng = np.random.default_rng(0)
dati = np.arange(10) * 10
indici = rng.permutation(len(dati))
prova = dati[indici[:3]]
addestramento = dati[indici[3:]]
print(len(addestramento), len(prova))
print(np.intersect1d(addestramento, prova).size)
```

```uscita
7 3
0
```
