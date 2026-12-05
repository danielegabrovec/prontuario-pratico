---
argomento: forma
titolo: Forma, assi e trasposizione
intro: Cambiare la forma senza cambiare i dati: reshape, appiattire, trasporre, aggiungere e togliere assi.
---

## Cambiare la forma di un array {#forma-reshape}
sintassi: a.reshape(righe, colonne)
cosa: Dispone gli stessi valori in un’altra forma; il numero totale di elementi deve restare uguale.
cerca: reshape forma shape ridimensionare matrice righe colonne cambiare dimensioni
concetto: dati.rimodella
livello: base

Se i conti non tornano, NumPy solleva `ValueError`. Di norma `reshape` non copia: il nuovo array guarda gli stessi dati.

```python
import numpy as np

a = np.arange(6)
print(a.reshape(2, 3))
try:
    a.reshape(4, 2)
except ValueError as errore:
    print(errore)
```

```uscita
[[0 1 2]
 [3 4 5]]
cannot reshape array of size 6 into shape (4,2)
```

## Lasciare calcolare un asse a NumPy {#forma-reshape-meno1}
sintassi: a.reshape(-1, colonne)
cosa: Un solo `-1` nella forma significa «calcola tu questa misura» in base agli elementi disponibili.
cerca: reshape -1 asse automatico inferire dimensione indovinare
livello: base

```python
import numpy as np

a = np.arange(12)
print(a.reshape(3, -1).shape)
print(a.reshape(-1, 2).shape)
print(a.reshape(2, 2, -1).shape)
```

```uscita
(3, 4)
(6, 2)
(2, 2, 3)
```

## Appiattire un array {#forma-ravel}
sintassi: a.ravel(), a.flatten()
cosa: Porta qualsiasi array a un solo asse; `ravel` restituisce una vista se può, `flatten` copia sempre.
cerca: ravel flatten appiattire una dimensione 1d linearizzare flat vista copia
concetto: dati.appiattisci
livello: base

Modificare il risultato di `ravel` può cambiare l’originale.

```python
import numpy as np

a = np.array([[1, 2], [3, 4]])
r = a.ravel()
f = a.flatten()
r[0] = 99
f[1] = -1
print(a)
```

```uscita
[[99  2]
 [ 3  4]]
```

## Trasporre una matrice {#forma-trasponi}
sintassi: a.T, np.transpose(a)
cosa: Scambia righe e colonne; `a.T` è una vista, non una copia.
cerca: trasposta transpose T righe colonne ruotare matrice scambiare
concetto: dati.trasponi
livello: base

```python
import numpy as np

a = np.arange(6).reshape(2, 3)
print(a.T)
print(a.shape, a.T.shape)
```

```uscita
[[0 3]
 [1 4]
 [2 5]]
(2, 3) (3, 2)
```

## Riordinare gli assi {#forma-transpose-assi}
sintassi: a.transpose(asse0, asse1, asse2), np.swapaxes(a, i, j)
cosa: Con più di due assi indichi il nuovo ordine; `swapaxes` ne scambia soltanto due.
cerca: transpose axes swapaxes permutare assi ordine assi 3d tensore
concetto: dati.riordina-dimensioni
livello: medio

```python
import numpy as np

a = np.zeros((2, 3, 4))
print(a.transpose(2, 0, 1).shape)
print(np.swapaxes(a, 0, 2).shape)
```

```uscita
(4, 2, 3)
(4, 3, 2)
```

## Spostare un asse {#forma-moveaxis}
sintassi: np.moveaxis(a, da, a_posizione)
cosa: Sposta un asse in un’altra posizione lasciando gli altri nell’ordine; comodo per passare da «canali per ultimi» a «canali per primi».
cerca: moveaxis spostare asse canali channels immagini hwc chw
concetto: dati.riordina-dimensioni
livello: avanzato

```python
import numpy as np

immagine = np.zeros((4, 5, 3))
print(np.moveaxis(immagine, -1, 0).shape)
print(np.moveaxis(immagine, 0, -1).shape)
```

```uscita
(3, 4, 5)
(5, 3, 4)
```

## Aggiungere un asse {#forma-newaxis}
sintassi: a[:, np.newaxis], a[np.newaxis, :]
cosa: `np.newaxis` (o `None`) inserisce un asse di lunghezza 1: serve a trasformare un vettore in colonna o riga.
cerca: newaxis None aggiungere dimensione colonna riga expand broadcasting
concetto: dati.aggiungi-dimensione
livello: medio

```python
import numpy as np

v = np.array([1, 2, 3])
print(v.shape)
print(v[:, np.newaxis].shape)
print(v[np.newaxis, :].shape)
```

```uscita
(3,)
(3, 1)
(1, 3)
```

## Aggiungere un asse con expand_dims {#forma-expand-dims}
sintassi: np.expand_dims(a, axis)
cosa: Come `np.newaxis`, ma indichi la posizione con un numero: più leggibile quando l’asse è una variabile.
cerca: expand_dims aggiungere asse dimensione batch unsqueeze
concetto: dati.aggiungi-dimensione
livello: medio

```python
import numpy as np

a = np.ones((3, 4))
print(np.expand_dims(a, 0).shape)
print(np.expand_dims(a, -1).shape)
```

```uscita
(1, 3, 4)
(3, 4, 1)
```

## Togliere gli assi di lunghezza 1 {#forma-squeeze}
sintassi: a.squeeze(axis=None)
cosa: Elimina gli assi di lunghezza 1; con `axis` ne togli solo uno e, se non è lungo 1, ottieni un errore.
cerca: squeeze rimuovere asse dimensione 1 batch ridurre dimensioni
concetto: dati.rimuovi-dimensione
livello: medio

```python
import numpy as np

a = np.zeros((1, 3, 1))
print(a.squeeze().shape)
print(a.squeeze(axis=0).shape)
```

```uscita
(3,)
(3, 1)
```

## Scegliere l’ordine di riempimento {#forma-ordine}
sintassi: a.reshape(forma, order='C' | 'F')
cosa: `'C'` riempie per righe (predefinito), `'F'` per colonne come in Fortran e MATLAB.
cerca: order C F fortran matlab riempire per colonne per righe ordine memoria
livello: avanzato

```python
import numpy as np

a = np.arange(6)
print(a.reshape(2, 3))
print(a.reshape(2, 3, order='F'))
```

```uscita
[[0 1 2]
 [3 4 5]]
[[0 2 4]
 [1 3 5]]
```

## Ripetere i valori per riempire una nuova forma {#forma-resize}
sintassi: np.resize(a, nuova_forma)
cosa: Crea un array della forma richiesta ripetendo i dati da capo se mancano: diverso da `reshape`, che esige gli stessi elementi.
cerca: resize ridimensionare ripetere riempire tagliare forma nuova
livello: avanzato

```python
import numpy as np

a = np.array([1, 2, 3])
print(np.resize(a, (2, 4)))
print(np.resize(a, 2))
```

```uscita
[[1 2 3 1]
 [2 3 1 2]]
[1 2]
```

## Capovolgere e ruotare un array {#forma-flip}
sintassi: np.flip(a, axis), np.rot90(a)
cosa: `flip` inverte l’ordine lungo un asse; `rot90` ruota di 90 gradi in senso antiorario.
cerca: flip rot90 capovolgere ruotare specchio invertire fliplr flipud
concetto: lista.inverti
livello: medio

```python
import numpy as np

a = np.arange(6).reshape(2, 3)
print(np.flip(a, axis=1))
print(np.rot90(a))
```

```uscita
[[2 1 0]
 [5 4 3]]
[[2 5]
 [1 4]
 [0 3]]
```

## Creare un vettore riga o colonna {#forma-riga-colonna}
sintassi: v.reshape(1, -1), v.reshape(-1, 1)
cosa: Un array a un asse non è né riga né colonna; per le operazioni con matrici dagli un secondo asse.
cerca: vettore riga colonna row column vector 2d reshape 1d to 2d
livello: base

```python
import numpy as np

v = np.array([1, 2, 3])
riga = v.reshape(1, -1)
colonna = v.reshape(-1, 1)
print(riga.shape, colonna.shape)
print(colonna @ riga)
```

```uscita
(1, 3) (3, 1)
[[1 2 3]
 [2 4 6]
 [3 6 9]]
```

## Aggiungere un bordo a un array {#forma-pad}
sintassi: np.pad(a, larghezza, constant_values=0)
cosa: Circonda l’array di valori costanti (o ripetuti, riflessi) su tutti i lati; è tipico dell’elaborazione di immagini.
cerca: pad bordo cornice padding riempire margini immagine zero padding
livello: medio

```python
import numpy as np

a = np.ones((2, 2), dtype=int)
print(np.pad(a, 1))
print(np.pad(a, ((0, 1), (0, 0)), constant_values=9))
```

```uscita
[[0 0 0 0]
 [0 1 1 0]
 [0 1 1 0]
 [0 0 0 0]]
[[1 1]
 [1 1]
 [9 9]]
```

## Leggere un array a tre assi {#forma-3d}
sintassi: a[i, j, k], a[..., k]
cosa: Con tre assi, come in un’immagine (altezza, larghezza, canali), ogni indice sceglie un asse; `...` sta per «tutti gli assi che mancano».
cerca: 3d tre assi tensore immagine rgb canali ellissi ellipsis
livello: medio

```python
import numpy as np

img = np.zeros((4, 5, 3), dtype=np.uint8)
img[..., 0] = 255
print(img.shape, img[0, 0])
print(img[..., 0].shape)
```

```uscita
(4, 5, 3) [255   0   0]
(4, 5)
```
