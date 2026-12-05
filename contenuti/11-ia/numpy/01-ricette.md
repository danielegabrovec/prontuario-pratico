---
argomento: ricette
titolo: Ricette pronte
intro: Le cose che si fanno più spesso con NumPy, ognuna completa e da copiare.
---

## Normalizzare i dati {#ricetta-normalizza}
sintassi: (a - a.min()) / (a.max() - a.min()), (a - a.mean()) / a.std()
cosa: Porta i valori nell’intervallo da 0 a 1 (min-max) oppure con media 0 e deviazione 1 (z-score).
cerca: normalizzare scalare min max z-score standardizzare feature scaling machine learning
concetto: dati.normalizza
livello: base

Con più colonne aggiungi `axis=0` a `min`, `max`, `mean` e `std` per normalizzarle una per una.

```python
import numpy as np

v = np.array([10.0, 20.0, 30.0, 40.0])
minmax = (v - v.min()) / (v.max() - v.min())
zscore = (v - v.mean()) / v.std()
print(np.round(minmax, 2))
print(np.round(zscore, 2))
```

```uscita
[0.   0.33 0.67 1.  ]
[-1.34 -0.45  0.45  1.34]
```

## Calcolare una media mobile {#ricetta-media-mobile}
sintassi: np.convolve(a, np.ones(n) / n, mode='valid')
cosa: Calcola la media di ogni finestra di `n` valori consecutivi, per attenuare le oscillazioni di una serie.
cerca: media mobile moving average finestra scorrevole smoothing convolve serie temporale
concetto: dati.finestra-mobile
livello: medio

Con `mode='valid'` il risultato ha `n - 1` valori in meno: solo le finestre complete.

```python
import numpy as np

v = np.array([1, 2, 3, 4, 5, 6])
finestra = 3
media = np.convolve(v, np.ones(finestra) / finestra, mode='valid')
print(np.round(media, 2))
```

```uscita
[2. 3. 4. 5.]
```

## Calcolare le distanze tra tutti i punti {#ricetta-distanze}
sintassi: np.linalg.norm(p[:, None] - p[None, :], axis=-1)
cosa: Con il broadcasting ottieni la tabella delle distanze euclidee tra ogni coppia di punti, senza cicli.
cerca: distanza euclidea matrice distanze punti coordinate pairwise broadcasting cluster
concetto: numero.distanza
livello: medio

```python
import numpy as np

punti = np.array([[0, 0], [3, 4], [6, 8]])
differenze = punti[:, None, :] - punti[None, :, :]
distanze = np.linalg.norm(differenze, axis=-1)
print(distanze)
```

```uscita
[[ 0.  5. 10.]
 [ 5.  0.  5.]
 [10.  5.  0.]]
```

## Trovare il valore più vicino a un numero {#ricetta-piu-vicino}
sintassi: a[np.abs(a - x).argmin()]
cosa: Calcola la distanza di ogni elemento dal valore cercato e prende quello con la distanza minima.
cerca: più vicino nearest closest valore approssimato argmin differenza assoluta
livello: base

```python
import numpy as np

v = np.array([1.0, 4.5, 7.2, 9.9])
x = 6
posizione = np.abs(v - x).argmin()
print(posizione, v[posizione])
```

```uscita
2 7.2
```

## Riconoscere i valori anomali {#ricetta-outlier}
sintassi: a[(a < q1 - 1.5 * iqr) | (a > q3 + 1.5 * iqr)]
cosa: Con il metodo dell’intervallo interquartile segna come anomali i valori troppo lontani dai quartili.
cerca: outlier anomalie valori anomali iqr quartili percentile rilevare estremi
livello: medio

```python
import numpy as np

v = np.array([10, 12, 11, 13, 12, 95])
q1, q3 = np.percentile(v, [25, 75])
iqr = q3 - q1
anomali = v[(v < q1 - 1.5 * iqr) | (v > q3 + 1.5 * iqr)]
print(anomali)
```

```uscita
[95]
```

## Analizzare le chiamate della rubrica {#ricetta-analisi-chiamate}
tipo: ricetta
cosa: Legge le chiamate da un file JSON e calcola i minuti totali per contatto, chi ha parlato di più e la durata media.
cerca: analisi dati json chiamate totali per contatto bincount unique media rubrica
livello: medio
vedi: numpy.agg-unique, numpy.agg-bincount, numpy.file-json

### 1. Leggere il JSON e preparare gli array
cosa: Una colonna di identificativi e una di minuti, convertite in array.

```python
ids = np.array([c['contatto_id'] for c in dati['chiamate']])
minuti = np.array([c['minuti'] for c in dati['chiamate']])
```

### 2. Sommare i minuti per contatto
cosa: `np.unique(..., return_inverse=True)` numera i contatti da 0, così `bincount` può sommare con i pesi.

```python
contatti, indice = np.unique(ids, return_inverse=True)
totali = np.bincount(indice, weights=minuti).astype(int)
```

### 3. Trovare chi ha il totale più alto
cosa: `argmax` dà la posizione del massimo, che serve per recuperare l’identificativo.

```python
migliore = totali.argmax()
```

### Completo

```python
import json

import numpy as np

with open('dati.json', encoding='utf-8') as f:
    dati = json.load(f)

nomi = {c['id']: c['nome'] for c in dati['contatti']}
ids = np.array([c['contatto_id'] for c in dati['chiamate']])
minuti = np.array([c['minuti'] for c in dati['chiamate']])

contatti, indice = np.unique(ids, return_inverse=True)
totali = np.bincount(indice, weights=minuti).astype(int)
for contatto, totale in zip(contatti, totali):
    print(nomi[int(contatto)], totale)

migliore = totali.argmax()
print('Più minuti:', nomi[int(contatti[migliore])])
print('Media per chiamata:', round(float(minuti.mean()), 1))
```

```uscita
Anna 19
Marco 22
Giulia 25
Luca 9
Paolo 3
Più minuti: Giulia
Media per chiamata: 11.1
```
