---
argomento: indicizzare
titolo: Indicizzare, fette e maschere
intro: Leggere e modificare parti di un array con indici, fette, maschere booleane, indici interi e where.
---

## Leggere un elemento di una matrice {#idx-elemento}
sintassi: a[riga, colonna]
cosa: Gli indici di tutti gli assi vanno nella stessa parentesi, separati da virgole; quelli negativi contano dal fondo.
cerca: indice elemento riga colonna accesso a[i,j] ultimo negativo
concetto: dati.leggi-elemento
livello: base

`a[1, 2]` è più veloce e più chiaro di `a[1][2]`, che crea prima un array intermedio.

```python
import numpy as np

a = np.array([[10, 20, 30], [40, 50, 60], [70, 80, 90]])
print(a[1, 2])
print(a[-1, -1])
print(a[0])
```

```uscita
60
90
[10 20 30]
```

## Estrarre una fetta {#idx-fetta}
sintassi: a[inizio:fine]
cosa: Prende gli elementi da `inizio` a `fine` escluso; ogni parte si può omettere.
cerca: slice slicing fetta sottoarray intervallo inizio fine primi ultimi
concetto: dati.fetta
livello: base

```python
import numpy as np

v = np.arange(10)
print(v[2:5])
print(v[:3], v[7:])
print(v[-3:])
```

```uscita
[2 3 4]
[0 1 2] [7 8 9]
[7 8 9]
```

## Estrarre righe e colonne {#idx-fetta-2d}
sintassi: a[righe, colonne]
cosa: Ogni asse ha la sua fetta; `:` da solo vuol dire «tutto»: `a[:, 1]` è la seconda colonna.
cerca: riga colonna sottomatrice blocco estrarre colonna slicing 2d
livello: base

```python
import numpy as np

a = np.array([[10, 20, 30], [40, 50, 60], [70, 80, 90]])
print(a[1])
print(a[:, 1])
print(a[:2, 1:])
```

```uscita
[40 50 60]
[20 50 80]
[[20 30]
 [50 60]]
```

## Usare un passo nella fetta {#idx-passo}
sintassi: a[inizio:fine:passo]
cosa: Il terzo numero salta elementi; un passo negativo percorre l’array al contrario.
cerca: passo step salto invertire reverse a[::-1] elementi alterni pari dispari
livello: base

```python
import numpy as np

v = np.arange(10)
print(v[::2])
print(v[1:8:3])
print(v[::-1])
```

```uscita
[0 2 4 6 8]
[1 4 7]
[9 8 7 6 5 4 3 2 1 0]
```

## Capire che una fetta è una vista {#idx-vista}
sintassi: b = a[2:5]; b.copy()
cosa: Una fetta non copia i dati: scrivere nella fetta cambia l’array originale; per staccarla usa `.copy()`.
cerca: vista view copia fetta modifica originale alias shares memory trappola
concetto: dati.vista-copia
livello: medio

```python
import numpy as np

v = np.arange(6)
vista = v[1:4]
copia = v[1:4].copy()
vista[0] = 99
copia[1] = -5
print(v)
print(np.shares_memory(v, vista), np.shares_memory(v, copia))
```

```uscita
[ 0 99  2  3  4  5]
True False
```

## Filtrare con una maschera booleana {#idx-maschera}
sintassi: a[a > valore]
cosa: Un confronto produce un array di `True` e `False`; usato come indice tiene solo gli elementi veri.
cerca: maschera booleana filtro condizione boolean mask filtrare elementi maggiori
concetto: dati.filtra
livello: base

L’estrazione con maschera restituisce sempre una copia a un asse.

```python
import numpy as np

v = np.array([5, 12, 7, 20, 3])
maschera = v > 6
print(maschera)
print(v[maschera])
```

```uscita
[False  True  True  True False]
[12  7 20]
```

## Combinare più condizioni {#idx-condizioni}
sintassi: a[(a > x) & (a < y)], |, ~
cosa: Unisci le maschere con `&` (e), `|` (o), `~` (non), ognuna tra parentesi; `and` e `or` non funzionano sugli array.
cerca: and or not condizioni multiple operatori booleani truth value ambiguous
concetto: dati.filtra
livello: base

Con `and` ottieni `ValueError: The truth value of an array with more than one element is ambiguous`.

```python
import numpy as np

v = np.array([5, 12, 7, 20, 3])
print(v[(v > 4) & (v < 15)])
print(v[(v < 6) | (v > 15)])
print(v[~(v > 6)])
```

```uscita
[ 5 12  7]
[ 5 20  3]
[5 3]
```

## Scegliere elementi con una lista di indici {#idx-fancy}
sintassi: a[[i, j, k]]
cosa: Una lista (o array) di interi come indice prende quegli elementi, anche ripetuti e in qualsiasi ordine; il risultato è una copia.
cerca: fancy indexing lista indici posizioni scegliere elementi ordine take
concetto: dati.seleziona-indici
livello: medio

```python
import numpy as np

v = np.array([10, 20, 30, 40, 50])
print(v[[0, 2, 4]])
print(v[[4, 0, 0]])
```

```uscita
[10 30 50]
[50 10 10]
```

## Scegliere celle con coppie di indici {#idx-fancy-2d}
sintassi: a[righe, colonne]
cosa: Con due liste della stessa lunghezza ottieni le celle `(righe[i], colonne[i])`; con una sola lista scegli intere righe.
cerca: coppie indici celle righe colonne fancy 2d coordinate punti
livello: medio

```python
import numpy as np

a = np.array([[10, 20, 30], [40, 50, 60], [70, 80, 90]])
print(a[[0, 2], [1, 2]])
print(a[[0, 2]])
```

```uscita
[20 90]
[[10 20 30]
 [70 80 90]]
```

## Scegliere righe e colonne insieme {#idx-ix}
sintassi: a[np.ix_(righe, colonne)]
cosa: Costruisce il blocco formato da tutte le combinazioni delle righe e delle colonne indicate.
cerca: ix_ sottomatrice righe colonne combinazioni blocco incrocio
livello: avanzato

```python
import numpy as np

a = np.array([[10, 20, 30], [40, 50, 60], [70, 80, 90]])
print(a[np.ix_([0, 2], [0, 2])])
```

```uscita
[[10 30]
 [70 90]]
```

## Filtrare le righe in base a una colonna {#idx-righe-condizione}
sintassi: a[a[:, colonna] > valore]
cosa: Crea la maschera guardando una sola colonna e la usa per tenere le righe intere.
cerca: filtrare righe condizione colonna tabella maschera righe selezionare
concetto: dati.filtra
livello: base

```python
import numpy as np

a = np.array([[10, 20, 30], [40, 50, 60], [70, 80, 90]])
print(a[a[:, 0] > 20])
print(a[:, a[0] > 10])
```

```uscita
[[40 50 60]
 [70 80 90]]
[[20 30]
 [50 60]
 [80 90]]
```

## Modificare gli elementi scelti da una maschera {#idx-assegna-maschera}
sintassi: a[condizione] = valore
cosa: Assegnando a un indice con maschera cambi sul posto solo gli elementi che la soddisfano.
cerca: sostituire valori condizione assegnare maschera negativi zero clip replace
livello: base

```python
import numpy as np

x = np.array([3, -1, 4, -5, 9])
x[x < 0] = 0
print(x)
x[x > 5] *= 10
print(x)
```

```uscita
[3 0 4 0 9]
[ 3  0  4  0 90]
```

## Assegnare a una fetta {#idx-assegna-fetta}
sintassi: a[inizio:fine] = valore_o_array
cosa: Scrive un numero in tutta la fetta, oppure un array con la stessa lunghezza.
cerca: assegnare fetta scrivere riempire intervallo slice assignment
livello: base

```python
import numpy as np

z = np.zeros(6, dtype=int)
z[1:4] = 7
print(z)
z[::2] = [1, 2, 3]
print(z)
```

```uscita
[0 7 7 7 0 0]
[1 7 2 7 3 0]
```

## Scegliere tra due valori con where {#idx-where}
sintassi: np.where(condizione, se_vero, se_falso)
cosa: Per ogni posizione prende il valore di `se_vero` o di `se_falso`: un `if` applicato a tutto l’array.
cerca: where condizionale if else ternario scegliere sostituire np.where più condizioni
concetto: dati.scegli-se
livello: base
vedi: numpy.idx-select, numpy.idx-condizioni

```python
import numpy as np

voti = np.array([18, 25, 30, 22])
print(np.where(voti >= 24, 'ok', 'no'))
x = np.array([3, -1, 4, -5])
print(np.where(x < 0, 0, x))
```

```uscita
['no' 'ok' 'ok' 'no']
[3 0 4 0]
```

## Scegliere tra più condizioni {#idx-select}
sintassi: np.select(condizioni, valori, default)
cosa: Come una catena di `if / elif / else`: vale la prima condizione vera in ogni posizione.
cerca: select elif catena condizioni multiple fasce categorie classificare where più
livello: medio
vedi: numpy.idx-where, numpy.ord-digitize

```python
import numpy as np

x = np.array([1, 15, 50, 120])
fasce = np.select([x < 10, x < 100], ['piccolo', 'medio'], default='grande')
print(fasce)
```

```uscita
['piccolo' 'medio' 'medio' 'grande']
```

## Trovare le posizioni che soddisfano una condizione {#idx-nonzero}
sintassi: np.nonzero(cond), np.flatnonzero(cond), np.argwhere(cond)
cosa: Restituisce gli indici degli elementi veri: `flatnonzero` per un elenco piatto, `argwhere` come coppie riga-colonna.
cerca: nonzero argwhere flatnonzero posizioni indici dove trovare condizione
concetto: lista.cerca-posizione
livello: medio

```python
import numpy as np

v = np.array([5, 12, 7, 20, 3])
print(np.flatnonzero(v > 6))
a = np.array([[10, 20, 30], [40, 50, 60], [70, 80, 90]])
print(np.argwhere(a > 70))
```

```uscita
[1 2 3]
[[2 1]
 [2 2]]
```
