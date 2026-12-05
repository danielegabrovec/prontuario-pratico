---
argomento: aggregare
titolo: Aggregare: somme, medie, conteggi
intro: Ridurre un array a pochi numeri, anche per riga o colonna: somma, media, deviazione, massimo, valori unici.
---

## Sommare gli elementi {#agg-somma}
sintassi: a.sum(), np.sum(a)
cosa: Somma tutti gli elementi dell’array, di qualsiasi forma; `a.prod()` li moltiplica.
cerca: sum somma totale sommare elementi prod prodotto aggregare
concetto: lista.somma
livello: base

```python
import numpy as np

v = np.array([1, 2, 3, 4])
m = np.array([[1, 2, 3], [4, 5, 6]])
print(v.sum(), m.sum(), v.prod())
```

```uscita
10 21 24
```

## Aggregare lungo un asse {#agg-axis}
sintassi: a.sum(axis=0 | 1)
cosa: Con `axis` l’asse indicato sparisce: `axis=0` somma le righe (un valore per colonna), `axis=1` le colonne (uno per riga).
cerca: axis asse per colonna per riga somma colonne sum axis aggregare
concetto: dati.somma-asse
livello: base

La regola vale per tutte le aggregazioni: `mean`, `min`, `max`, `std`…

```python
import numpy as np

m = np.array([[1, 2, 3], [4, 5, 6]])
print(m.sum(axis=0))
print(m.sum(axis=1))
```

```uscita
[5 7 9]
[ 6 15]
```

## Mantenere gli assi dopo l’aggregazione {#agg-keepdims}
sintassi: a.sum(axis=1, keepdims=True)
cosa: `keepdims=True` lascia l’asse con lunghezza 1: il risultato si combina subito con l’originale grazie al broadcasting.
cerca: keepdims mantenere dimensioni percentuale normalizzare riga proporzioni
livello: medio

```python
import numpy as np

m = np.array([[1, 2, 3], [4, 5, 6]])
totali = m.sum(axis=1, keepdims=True)
print(totali.shape)
print(np.round(m / totali, 2))
```

```uscita
(2, 1)
[[0.17 0.33 0.5 ]
 [0.27 0.33 0.4 ]]
```

## Calcolare la media {#agg-media}
sintassi: a.mean(axis=None)
cosa: Restituisce la media aritmetica, su tutto l’array o lungo un asse; il risultato è sempre decimale.
cerca: media mean average aritmetica media colonne medie
concetto: numero.media
livello: base

Per una media pesata usa `np.average(a, weights=pesi)`.

```python
import numpy as np

m = np.array([[1, 2, 3], [4, 5, 6]])
print(m.mean())
print(m.mean(axis=0))
print(np.average([10, 20], weights=[3, 1]))
```

```uscita
3.5
[2.5 3.5 4.5]
12.5
```

## Calcolare mediana e percentili {#agg-percentili}
sintassi: np.median(a), np.percentile(a, q)
cosa: La mediana è il valore centrale e resiste ai valori estremi; `percentile` accetta una percentuale o un elenco; `quantile` usa frazioni da 0 a 1.
cerca: mediana median percentile quantile quartili percentili mediana valori estremi outlier
livello: medio

```python
import numpy as np

v = np.array([1, 3, 5, 7, 100])
print(np.median(v), v.mean())
print(np.percentile(v, [25, 50, 75]))
print(np.quantile(v, 0.5))
```

```uscita
5.0 23.2
[3. 5. 7.]
5.0
```

## Calcolare deviazione standard e varianza {#agg-std}
sintassi: a.std(ddof=0), a.var(ddof=0)
cosa: Misurano quanto i valori si disperdono attorno alla media; `ddof=1` dà la stima sul campione (divide per n − 1).
cerca: std var deviazione standard varianza ddof campione popolazione dispersione
concetto: dati.deviazione
livello: medio

`np.std` usa `ddof=0` (popolazione), a differenza di pandas che usa `ddof=1`.

```python
import numpy as np

v = np.array([2, 4, 4, 4, 5, 5, 7, 9])
print(v.std(), v.var())
print(round(float(v.std(ddof=1)), 3))
```

```uscita
2.0 4.0
2.138
```

## Calcolare la correlazione tra due serie {#agg-correlazione}
sintassi: np.corrcoef(x, y) · np.cov(x, y)
cosa: `corrcoef` restituisce la matrice di correlazione: la diagonale vale 1 e il numero fuori diagonale va da -1 (opposte) a 1 (crescono insieme). `cov` dà la covarianza.
cerca: corrcoef correlazione pearson covarianza cov relazione tra due serie legame
livello: medio
vedi: numpy.agg-std

Una correlazione alta dice che due serie si muovono insieme, non che una causi l’altra.

```python
import numpy as np

ore = np.array([1, 2, 3, 4, 5])
voti = np.array([50, 55, 70, 80, 95])
matrice = np.corrcoef(ore, voti)
print(np.round(matrice, 3))
print(round(float(matrice[0, 1]), 3))
```

```uscita
[[1.   0.99]
 [0.99 1.  ]]
0.99
```

## Trovare minimo e massimo {#agg-min-max}
sintassi: a.min(axis), a.max(axis), np.ptp(a)
cosa: Restituiscono il valore più piccolo e il più grande, anche per colonna o riga; `np.ptp` dà la differenza tra i due.
cerca: min max minimo massimo ptp range escursione picco
concetto: lista.massimo
livello: base

```python
import numpy as np

m = np.array([[1, 7, 3], [4, 5, 6]])
print(m.min(), m.max())
print(m.max(axis=0))
print(np.ptp(m))
```

```uscita
1 7
[4 7 6]
6
```

## Trovare la posizione del massimo {#agg-argmax}
sintassi: a.argmax(axis), a.argmin(axis)
cosa: Restituisce l’indice del massimo (o del minimo); se ce ne sono più d’uno, il primo. Senza `axis` conta sull’array appiattito.
cerca: argmax argmin posizione indice massimo minimo dove si trova unravel_index
concetto: dati.massimo
livello: base

```python
import numpy as np

v = np.array([3, 9, 2, 9])
print(v.argmax(), v.argmin())
m = np.array([[1, 7, 3], [4, 5, 9]])
print(m.argmax(axis=1))
print(*np.unravel_index(m.argmax(), m.shape))
```

```uscita
1 2
[1 2]
1 2
```

## Calcolare somme progressive {#agg-cumsum}
sintassi: np.cumsum(a, axis), np.cumprod(a)
cosa: Restituisce un array della stessa forma in cui ogni elemento è la somma (o il prodotto) di tutti quelli fino a lì.
cerca: cumsum cumprod somma cumulativa progressiva running total totale parziale
livello: medio

```python
import numpy as np

print(np.cumsum([1, 2, 3, 4]))
print(np.cumprod([1, 2, 3, 4]))
m = np.array([[1, 2, 3], [4, 5, 6]])
print(m.cumsum(axis=1))
```

```uscita
[ 1  3  6 10]
[ 1  2  6 24]
[[ 1  3  6]
 [ 4  9 15]]
```

## Calcolare le differenze tra elementi vicini {#agg-diff}
sintassi: np.diff(a, n=1, axis=-1)
cosa: Restituisce `a[i+1] - a[i]`: l’array risultante è più corto di uno; con `n=2` si ripete il calcolo.
cerca: diff differenze consecutive variazione delta derivata discreta incremento
livello: medio

```python
import numpy as np

a = np.array([1, 4, 9, 16])
print(np.diff(a))
print(np.diff(a, n=2))
```

```uscita
[3 5 7]
[2 2]
```

## Contare i valori unici {#agg-unique}
sintassi: np.unique(a, return_counts=True)
cosa: Restituisce i valori distinti in ordine crescente e, con `return_counts`, quante volte compare ciascuno.
cerca: unique valori distinti doppioni frequenza conteggio occorrenze contare uniche
concetto: dati.valori-distinti
livello: base

```python
import numpy as np

citta = np.array(['Roma', 'Milano', 'Roma', 'Torino', 'Roma'])
valori, conteggi = np.unique(citta, return_counts=True)
print(valori, conteggi)
print(valori[conteggi.argmax()])
```

```uscita
['Milano' 'Roma' 'Torino'] [1 3 1]
Roma
```

## Contare le occorrenze di numeri interi {#agg-bincount}
sintassi: np.bincount(a, weights=None, minlength=0)
cosa: Per un array di interi non negativi dà quante volte compare ogni valore da 0 in su; con `weights` somma i pesi.
cerca: bincount conteggio frequenze interi istogramma discreto occorrenze pesi
livello: medio

```python
import numpy as np

a = np.array([0, 2, 2, 3, 2])
print(np.bincount(a))
print(np.bincount(a, minlength=6))
print(np.bincount(a, weights=[1.5, 1, 1, 2, 1]))
```

```uscita
[1 0 3 1]
[1 0 3 1 0 0]
[1.5 0.  3.  2. ]
```

## Calcolare un istogramma {#agg-histogram}
sintassi: np.histogram(a, bins)
cosa: Conta quanti valori cadono in ogni fascia; `bins` è un numero di fasce o l’elenco dei bordi. Restituisce conteggi e bordi.
cerca: histogram istogramma fasce classi bins distribuzione frequenze intervalli
livello: medio

L’ultima fascia include il bordo destro; le altre lo escludono.

```python
import numpy as np

dati = np.array([1, 2, 2, 3, 3, 3, 4, 4, 5])
conteggi, bordi = np.histogram(dati, bins=[1, 3, 5, 6])
print(conteggi)
print(bordi)
```

```uscita
[3 5 1]
[1 3 5 6]
```

## Aggregare ignorando i NaN {#agg-nan}
sintassi: np.nanmean(a), np.nansum(a), np.nanmax(a)
cosa: Con un solo `NaN` nei dati `mean`, `sum` e `max` restituiscono `nan`; le versioni `nan…` lo saltano.
cerca: nanmean nansum nanmax nanmin ignorare nan mancanti media con nan nanstd
concetto: dati.valori-mancanti
livello: base

```python
import numpy as np

a = np.array([1.0, np.nan, 3.0])
print(a.mean(), a.sum())
print(np.nanmean(a), np.nansum(a), np.nanmax(a))
```

```uscita
nan nan
2.0 4.0 3.0
```

## Calcolare un totale per gruppo {#agg-gruppo}
sintassi: a[gruppi == g].sum()
cosa: Con `np.unique` ottieni i gruppi e con una maschera aggreghi i valori di ognuno; per molti gruppi usa pandas `groupby`.
cerca: raggruppare gruppo totale per categoria groupby somma per gruppo maschera
concetto: lista.raggruppa
livello: medio

```python
import numpy as np

citta = np.array(['Roma', 'Milano', 'Roma', 'Milano', 'Roma'])
minuti = np.array([12, 4, 7, 18, 3])
for nome in np.unique(citta):
    print(nome, minuti[citta == nome].sum())
```

```uscita
Milano 22
Roma 22
```
