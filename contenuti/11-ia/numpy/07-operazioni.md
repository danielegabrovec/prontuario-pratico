---
argomento: operazioni
titolo: Operazioni, broadcasting e confronti
intro: Calcolo su tutto l’array senza cicli: aritmetica, broadcasting, funzioni universali, confronti e arrotondamenti.
---

## Calcolare elemento per elemento {#op-aritmetica}
sintassi: a + b, a - b, a * b, a / b, a // b, a % b, a ** b
cosa: Gli operatori agiscono su ogni coppia di elementi nella stessa posizione; con un numero solo, lo applicano a ogni elemento.
cerca: somma prodotto divisione operatori vettoriali elemento per elemento scalare potenza modulo
concetto: dati.aritmetica
livello: base

`*` moltiplica elemento per elemento; il prodotto tra matrici è `@`.

```python
import numpy as np

a = np.array([1, 2, 3])
b = np.array([10, 20, 30])
print(a + b, a * b)
print(b / a, b // 4, b % 7)
print(a ** 2, a * 10)
```

```uscita
[11 22 33] [10 40 90]
[10. 10. 10.] [2 5 7] [3 6 2]
[1 4 9] [10 20 30]
```

## Capire il broadcasting {#op-broadcasting}
sintassi: a + b con forme diverse
cosa: Se le forme sono diverse NumPy le allinea da destra e «stira» gli assi di lunghezza 1 finché combaciano.
cerca: broadcasting trasmissione forme diverse stirare allineare riga colonna tabella
concetto: dati.broadcasting
livello: medio

Una colonna `(3, 1)` e una riga `(3,)` diventano una tabella `(3, 3)`.

```python
import numpy as np

colonna = np.array([[1], [2], [3]])
riga = np.array([10, 20, 30])
somma = colonna + riga
print(somma)
print(colonna.shape, riga.shape, somma.shape)
```

```uscita
[[11 21 31]
 [12 22 32]
 [13 23 33]]
(3, 1) (3,) (3, 3)
```

## Sottrarre la media a ogni colonna {#op-broadcasting-media}
sintassi: a - a.mean(axis=0)
cosa: La media per colonna ha un asse in meno ma si adatta alle righe grazie al broadcasting: il caso più comune.
cerca: centrare dati sottrarre media colonna normalizzare standardizzare broadcasting righe
livello: medio

```python
import numpy as np

a = np.array([[1.0, 2.0, 3.0], [3.0, 4.0, 5.0]])
print(a.mean(axis=0))
print(a - a.mean(axis=0))
```

```uscita
[2. 3. 4.]
[[-1. -1. -1.]
 [ 1.  1.  1.]]
```

## Capire l’errore di broadcasting {#op-broadcasting-errore}
sintassi: ValueError: operands could not be broadcast together
cosa: Le forme sono compatibili se, da destra, ogni coppia di misure è uguale oppure una delle due vale 1; altrimenti `ValueError`.
cerca: ValueError operands could not be broadcast together shapes errore forme incompatibili
livello: medio

Per sommare un vettore a ogni riga di una matrice la sua lunghezza deve essere pari al numero di colonne.

```python
import numpy as np

try:
    np.ones(3) + np.ones(4)
except ValueError as errore:
    print(str(errore).strip())
print((np.ones((2, 3)) + np.ones(3)).shape)
```

```uscita
operands could not be broadcast together with shapes (3,) (4,)
(2, 3)
```

## Applicare funzioni matematiche a tutto l’array {#op-ufunc}
sintassi: np.sqrt(a), np.exp(a), np.log(a), np.sin(a)
cosa: Le funzioni universali (`ufunc`) lavorano su ogni elemento in codice compilato: radice, esponenziale, logaritmi, trigonometria.
cerca: ufunc sqrt exp log log10 sin cos funzioni matematiche universali vettoriale
concetto: dati.funzioni
livello: base

```python
import numpy as np

x = np.array([0, 1, 4, 9])
print(np.sqrt(x))
print(np.log10([1, 10, 100]))
print(np.round(np.exp([0, 1, 2]), 3))
print(np.sin(np.pi / 2))
```

```uscita
[0. 1. 2. 3.]
[0. 1. 2.]
[1.    2.718 7.389]
1.0
```

## Applicare una funzione Python a ogni elemento {#op-vectorize}
sintassi: np.vectorize(funzione, otypes=[tipo])(a)
cosa: `vectorize` fa chiamare la tua funzione su ogni elemento e raccoglie i risultati in un array. È comodo, ma non più veloce di un ciclo: se puoi, usa `np.where` o le operazioni vettoriali.
cerca: vectorize applicare funzione python ogni elemento map otypes ciclo lambda
livello: medio
vedi: numpy.idx-where, numpy.perf-vettorizza

Il tipo del risultato si deduce dal primo valore: senza `otypes` un risultato decimale può essere troncato a intero.

```python
import numpy as np


def sconto(prezzo):
    return prezzo * 0.9 if prezzo > 50 else prezzo


prezzi = np.array([20, 85, 50, 120])
print(np.vectorize(sconto)(prezzi))
print(np.vectorize(sconto, otypes=[float])(prezzi))
print(np.where(prezzi > 50, prezzi * 0.9, prezzi))
```

```uscita
[ 20  76  50 108]
[ 20.   76.5  50.  108. ]
[ 20.   76.5  50.  108. ]
```

## Applicare una funzione a ogni riga o colonna {#op-apply-axis}
sintassi: np.apply_along_axis(funzione, asse, a)
cosa: Chiama la funzione su ogni riga (`asse=1`) o colonna (`asse=0`) e mette i risultati in un array. Per somme, medie e simili esistono già `sum` e `mean` con `axis`, più veloci.
cerca: apply_along_axis applicare funzione riga colonna asse lambda per ogni riga
livello: medio
vedi: numpy.agg-axis

```python
import numpy as np

m = np.array([[1, 2, 3], [4, 5, 6]])
print(np.apply_along_axis(lambda riga: riga.max() - riga.min(), 1, m))
print(np.apply_along_axis(np.sum, 0, m))
```

```uscita
[2 2]
[5 7 9]
```

## Calcolare potenze e radici {#op-potenze}
sintassi: np.power(a, n), a ** n, np.sqrt(a), np.cbrt(a)
cosa: `**` e `np.power` elevano ogni elemento; un esponente negativo su interi dà errore, usa i decimali.
cerca: potenza radice quadrata cubica power sqrt cbrt esponente negativo interi
concetto: numero.potenza
livello: base

```python
import numpy as np

a = np.array([1, 2, 3])
print(np.power(a, 3))
print(np.cbrt([8, 27]))
try:
    a ** -1
except ValueError as errore:
    print(errore)
print(a.astype(float) ** -1)
```

```uscita
[ 1  8 27]
[2. 3.]
Integers to negative integer powers are not allowed.
[1.         0.5        0.33333333]
```

## Calcolare valore assoluto e segno {#op-abs}
sintassi: np.abs(a), np.sign(a)
cosa: `np.abs` toglie il segno a ogni elemento; `np.sign` restituisce `-1`, `0` o `1`.
cerca: abs assoluto segno sign modulo valore assoluto negativi positivi
concetto: numero.assoluto
livello: base

```python
import numpy as np

a = np.array([-3, 0, 2, -7])
print(np.abs(a))
print(np.sign(a))
```

```uscita
[3 0 2 7]
[-1  0  1 -1]
```

## Arrotondare i valori {#op-arrotonda}
sintassi: np.round(a, decimali), np.floor(a), np.ceil(a)
cosa: Arrotonda ogni elemento; i valori a metà vanno al pari più vicino (`0.5` e `2.5` scendono, `1.5` sale).
cerca: round arrotondare decimali floor ceil trunc rint metà pari bankers rounding
concetto: numero.decimali
livello: base

```python
import numpy as np

a = np.array([1.234, 2.567, 0.5, 1.5, 2.5])
print(np.round(a, 1))
print(np.round(a))
print(np.floor(a), np.ceil(a))
```

```uscita
[1.2 2.6 0.5 1.5 2.5]
[1. 3. 0. 2. 2.]
[1. 2. 0. 1. 2.] [2. 3. 1. 2. 3.]
```

## Confrontare elemento per elemento {#op-confronti}
sintassi: a > b, a == b, a != b
cosa: I confronti restituiscono un array di booleani della stessa forma; non un solo `True` o `False`.
cerca: confronto maggiore minore uguale booleano array confrontare elemento per elemento
concetto: dati.uguali
livello: base

```python
import numpy as np

a = np.array([1, 5, 3])
b = np.array([2, 5, 1])
print(a > b)
print(a == b)
print(a != 3)
```

```uscita
[False False  True]
[False  True False]
[ True  True False]
```

## Verificare se almeno uno o tutti la rispettano {#op-any-all}
sintassi: np.any(cond), np.all(cond), np.count_nonzero(cond)
cosa: `any` è vero se almeno un elemento lo è, `all` se lo sono tutti; `count_nonzero` conta i veri. Accettano `axis`.
cerca: any all almeno uno tutti contare veri condizione count_nonzero esiste
livello: base

```python
import numpy as np

a = np.array([1, 5, 3, 8])
print((a > 4).any(), (a > 4).all())
print(np.all(a > 0), np.count_nonzero(a > 2))
m = np.array([[1, 2], [0, 4]])
print((m > 0).all(axis=1))
```

```uscita
True False
True 3
[ True False]
```

## Verificare se due array sono uguali {#op-array-equal}
sintassi: np.array_equal(a, b)
cosa: Restituisce un solo `True` o `False`: vero se le forme coincidono e tutti i valori sono uguali.
cerca: array_equal uguali confronto completo identici stesso contenuto forme diverse
concetto: dati.uguali
livello: base

```python
import numpy as np

a = np.array([1, 2, 3])
print(np.array_equal(a, a.copy()))
print(np.array_equal(a, [1, 2, 4]))
print(np.array_equal(a, [[1, 2, 3]]))
```

```uscita
True
False
False
```

## Confrontare numeri decimali {#op-allclose}
sintassi: np.isclose(a, b, rtol, atol), np.allclose(a, b)
cosa: Tiene conto degli errori di arrotondamento: due decimali sono «uguali» se la differenza è molto piccola.
cerca: isclose allclose tolleranza float uguaglianza 0.1+0.2 errore arrotondamento confronto decimali
concetto: dati.uguali
livello: base

`==` tra decimali calcolati può fallire: `0.1 + 0.2` non è esattamente `0.3`.

```python
import numpy as np

print(0.1 + 0.2 == 0.3)
print(np.isclose(0.1 + 0.2, 0.3))
a = np.array([0.1 + 0.2, 1.0])
print(np.allclose(a, [0.3, 1.0]))
print(np.isclose(a, [0.3, 1.1]))
```

```uscita
False
True
True
[ True False]
```

## Limitare i valori a un intervallo {#op-clip}
sintassi: np.clip(a, minimo, massimo)
cosa: Porta al minimo i valori troppo piccoli e al massimo quelli troppo grandi; gli altri non cambiano.
cerca: clip limitare intervallo saturare tagliare minimo massimo clamp
concetto: dati.limita
livello: base

```python
import numpy as np

a = np.array([-5, 3, 12, 8])
print(np.clip(a, 0, 10))
print(np.clip(a, 0, None))
```

```uscita
[ 0  3 10  8]
[ 0  3 12  8]
```

## Prendere il maggiore tra due array {#op-maximum}
sintassi: np.maximum(a, b), np.minimum(a, b)
cosa: Confronta elemento per elemento e tiene il maggiore (o il minore); non è `np.max`, che riduce un solo array.
cerca: maximum minimum massimo minimo elemento per elemento fmax relu confronto
concetto: numero.massimo
livello: medio

```python
import numpy as np

a = np.array([1, 5, 3])
b = np.array([4, 2, 6])
print(np.maximum(a, b))
print(np.minimum(a, b))
print(np.maximum(a - 2, 0))
```

```uscita
[4 5 6]
[1 2 3]
[0 3 1]
```

## Modificare un array sul posto {#op-sul-posto}
sintassi: a += b, np.add(a, b, out=a)
cosa: Gli operatori `+=`, `*=` scrivono nello stesso array senza crearne un altro; il tipo di `a` non cambia, quindi sommare decimali a interi dà errore.
cerca: sul posto in place out += risparmiare memoria UFuncTypeError cannot cast same_kind
livello: medio

```python
import numpy as np

a = np.array([1, 2, 3])
a += 10
np.multiply(a, 2, out=a)
print(a)
try:
    a += 0.5
except TypeError as errore:
    print(isinstance(errore, TypeError))
```

```uscita
[22 24 26]
True
```
