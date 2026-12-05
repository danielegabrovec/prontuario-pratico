---
argomento: ordinare-cercare
titolo: Ordinare e cercare
intro: Ordinare array e tabelle, ricavare gli indici di ordinamento, cercare in un array ordinato e trovare i valori più grandi.
---

## Ordinare un array {#ord-sort}
sintassi: np.sort(a, axis=-1), a.sort()
cosa: `np.sort` restituisce una copia ordinata; `a.sort()` ordina sul posto; per l’ordine decrescente inverti il risultato con `[::-1]`.
cerca: sort ordinare crescente decrescente ordine alfabetico in place axis sorted
concetto: dati.ordina
livello: base

In una matrice `axis=1` ordina ogni riga, `axis=0` ogni colonna.

```python
import numpy as np

v = np.array([5, 2, 9, 1])
print(np.sort(v))
print(np.sort(v)[::-1])
print(v)
v.sort()
print(v)
m = np.array([[3, 1, 2], [9, 8, 7]])
print(np.sort(m, axis=1))
```

```uscita
[1 2 5 9]
[9 5 2 1]
[5 2 9 1]
[1 2 5 9]
[[1 2 3]
 [7 8 9]]
```

## Ottenere gli indici di ordinamento {#ord-argsort}
sintassi: np.argsort(a)
cosa: Restituisce le posizioni che ordinerebbero l’array: usate come indice riordinano anche altri array paralleli.
cerca: argsort indici ordinamento ordinare per un altro array classifica ranking posizioni
livello: base

Per l’ordine decrescente ordina `-a` oppure inverti gli indici.

```python
import numpy as np

nomi = np.array(['Marco', 'Anna', 'Giulia'])
voti = np.array([25, 30, 22])
ordine = np.argsort(voti)
print(ordine)
print(nomi[ordine])
print(nomi[np.argsort(-voti)])
```

```uscita
[2 0 1]
['Giulia' 'Marco' 'Anna']
['Anna' 'Marco' 'Giulia']
```

## Ordinare le righe di una tabella per una colonna {#ord-tabella}
sintassi: a[np.argsort(a[:, colonna])]
cosa: Ordina la colonna con `argsort` e usa gli indici per riordinare le righe intere, tenendo uniti i dati di ogni riga.
cerca: ordinare tabella righe per colonna matrice sort by column riordinare righe
concetto: lista.ordina-per
livello: base

```python
import numpy as np

a = np.array([[3, 90], [1, 70], [2, 80]])
print(a[np.argsort(a[:, 0])])
print(a[np.argsort(-a[:, 1])])
```

```uscita
[[ 1 70]
 [ 2 80]
 [ 3 90]]
[[ 3 90]
 [ 2 80]
 [ 1 70]]
```

## Ordinare per più criteri {#ord-lexsort}
sintassi: np.lexsort((chiave_secondaria, chiave_primaria))
cosa: Ordina per più chiavi: l’ultima della tupla è quella principale, le precedenti servono a risolvere i pareggi.
cerca: lexsort ordinare più chiavi criteri multipli pareggio secondaria primaria
livello: avanzato

```python
import numpy as np

eta = np.array([30, 25, 30, 25])
nome = np.array(['Zoe', 'Anna', 'Bea', 'Carlo'])
ordine = np.lexsort((nome, eta))
print(ordine)
print(nome[ordine])
```

```uscita
[1 3 2 0]
['Anna' 'Carlo' 'Bea' 'Zoe']
```

## Cercare un valore in un array ordinato {#ord-searchsorted}
sintassi: np.searchsorted(a, valori, side='left')
cosa: Restituisce la posizione in cui inserire il valore per mantenere l’ordine: è una ricerca binaria su tutti i valori insieme.
cerca: searchsorted ricerca binaria bisect posizione inserimento fasce ordinato insert
livello: medio

Con `side='right'` un valore già presente va dopo i suoi uguali.

```python
import numpy as np

v = np.array([10, 20, 30, 40])
print(np.searchsorted(v, 25))
print(np.searchsorted(v, 30), np.searchsorted(v, 30, side='right'))
print(np.searchsorted(v, [5, 45]))
```

```uscita
2
2 3
[0 4]
```

## Assegnare i valori a fasce {#ord-digitize}
sintassi: np.digitize(a, bordi, right=False)
cosa: Per ogni valore restituisce il numero della fascia in cui cade, contando i `bordi` che il valore ha raggiunto o superato. Usato come indice di un elenco di etichette, dà il nome della fascia.
cerca: digitize fasce classi bins intervalli categorie età suddividere etichette bordi
livello: medio
vedi: numpy.ord-searchsorted, numpy.idx-select, numpy.agg-histogram

Con `right=True` il valore uguale a un bordo passa alla fascia precedente.

```python
import numpy as np

eta = np.array([4, 17, 25, 40, 70])
fasce = np.digitize(eta, [18, 65])
etichette = np.array(['minorenne', 'adulto', 'anziano'])
print(fasce)
print(etichette[fasce])
```

```uscita
[0 0 1 1 2]
['minorenne' 'minorenne' 'adulto' 'adulto' 'anziano']
```

## Trovare i valori più grandi o più piccoli {#ord-partition}
sintassi: np.partition(a, k), np.argpartition(a, k)
cosa: Porta al posto giusto il k-esimo elemento e sposta prima i più piccoli: più veloce di ordinare tutto per i primi N.
cerca: partition argpartition top k più grandi più piccoli primi n selezione
concetto: dati.primi-k
livello: avanzato

L’ordine dentro le due metà non è garantito: ordina il pezzo che ti serve.

```python
import numpy as np

v = np.array([7, 1, 9, 3, 8, 2])
print(np.sort(np.partition(v, -3)[-3:]))
print(np.sort(np.partition(v, 2)[:2]))
indici = np.argpartition(v, -2)[-2:]
print(np.sort(v[indici]))
```

```uscita
[7 8 9]
[1 2]
[8 9]
```

## Verificare quali elementi sono in un elenco {#ord-isin}
sintassi: np.isin(a, valori, invert=False)
cosa: Restituisce un array di booleani: vero dove l’elemento compare in `valori`; con `invert=True` il contrario.
cerca: isin contiene appartiene in elenco membership filtrare valori presenti
concetto: lista.contiene
livello: base

```python
import numpy as np

a = np.array([1, 2, 3, 4])
print(np.isin(a, [2, 4, 6]))
print(a[np.isin(a, [2, 4, 6], invert=True)])
```

```uscita
[False  True False  True]
[1 3]
```

## Unire e confrontare insiemi di valori {#ord-insiemi}
sintassi: np.intersect1d(a, b), np.union1d(a, b), np.setdiff1d(a, b)
cosa: Operazioni da insiemi su array: elementi comuni, unione, differenza; il risultato è senza doppioni e ordinato.
cerca: intersect1d union1d setdiff1d setxor1d intersezione unione differenza insiemi comuni
livello: medio

```python
import numpy as np

a = np.array([1, 2, 3, 4])
b = np.array([3, 4, 5])
print(np.intersect1d(a, b))
print(np.union1d(a, b))
print(np.setdiff1d(a, b))
print(np.setxor1d(a, b))
```

```uscita
[3 4]
[1 2 3 4 5]
[1 2]
[1 2 5]
```
