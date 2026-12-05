---
argomento: avvio
titolo: Avvio, array e liste, stampa
intro: Importare NumPy, leggere gli attributi di un array, confrontarlo con una lista e controllare come si stampa.
---

## Importare NumPy {#avvio-import}
sintassi: import numpy as np
cosa: Il pacchetto si chiama `numpy`; per convenzione si importa con l’abbreviazione `np`.
cerca: import pip install ModuleNotFoundError alias np libreria
concetto: dati.importa
livello: base

Se vedi `ModuleNotFoundError: No module named 'numpy'`, installa il pacchetto con `pip install numpy` nell’ambiente attivo.

```python
import numpy as np

a = np.array([1, 2, 3])
print(type(a).__name__, a)
```

```uscita
ndarray [1 2 3]
```

## Vedere la versione di NumPy {#avvio-versione}
sintassi: np.__version__
cosa: Restituisce il numero di versione della libreria installata, come testo.
cerca: version installata numero release controllare
livello: base
uscita: varia

```python
import numpy as np

print(np.__version__)
print(int(np.__version__.split('.')[0]) >= 2)
```

## Leggere gli attributi di un array {#avvio-attributi}
sintassi: a.ndim, a.shape, a.size, a.dtype
cosa: Ogni array conosce il numero di assi, la forma, il numero di elementi e il tipo dei valori.
cerca: ndim shape size dtype itemsize nbytes dimensioni proprietà informazioni
concetto: dati.forma
livello: base

`shape` è una tupla con la lunghezza di ogni asse; `size` è il loro prodotto.

```python
import numpy as np

a = np.array([[1, 2, 3], [4, 5, 6]])
print(a.ndim, a.shape, a.size)
print(a.dtype, a.itemsize, a.nbytes)
```

```uscita
2 (2, 3) 6
int64 8 48
```

## Confrontare un array con una lista {#avvio-array-lista}
sintassi: np.array(lista)
cosa: Una lista contiene oggetti qualsiasi; un array contiene valori dello stesso tipo e calcola su tutti insieme.
cerca: list differenza python lista vettorizzare moltiplicare ciclo for
livello: base

Con una lista `* 2` ripete gli elementi; con un array raddoppia i valori.

```python
import numpy as np

lista = [1, 2, 3]
array = np.array(lista)
print(lista * 2)
print(array * 2)
print(array + array)
```

```uscita
[1, 2, 3, 1, 2, 3]
[2 4 6]
[2 4 6]
```

## Capire perché NumPy è veloce {#avvio-veloce}
sintassi: a.nbytes
cosa: I valori stanno in un blocco di memoria compatto e il ciclo gira in codice compilato, non in Python.
cerca: velocità prestazioni memoria contigua c compilato vettorizzazione perché
livello: medio

Mille interi `int64` occupano 8000 byte; una lista Python tiene mille puntatori a oggetti separati.

```python
import numpy as np

a = np.arange(1000)
print(a.nbytes, a.flags['C_CONTIGUOUS'])
print(a.sum() == sum(range(1000)))
```

```uscita
8000 True
True
```

## Distinguere array e scalari NumPy {#avvio-scalari}
sintassi: a[0], a.item()
cosa: Leggere un elemento dà uno scalare NumPy (`np.int64`, `np.float64`); `.item()` lo converte in un numero Python.
cerca: scalare np.float64 np.int64 item tipo python numero converte
livello: medio

```python
import numpy as np

a = np.array([1.5, 2.5])
x = a[0]
print(type(x).__name__, type(x.item()).__name__)
print(isinstance(x, float))
```

```uscita
float64 float
True
```

## Controllare se un valore è un array {#avvio-isinstance}
sintassi: isinstance(x, np.ndarray)
cosa: Verifica il tipo; `np.ndim(x)` dà il numero di assi anche per liste e numeri semplici.
cerca: ndarray tipo controllo ndim isscalar verificare è un array
livello: medio

```python
import numpy as np

a = np.zeros((2, 2))
print(isinstance(a, np.ndarray), isinstance([1, 2], np.ndarray))
print(np.ndim(5), np.ndim([1, 2]), np.ndim(a))
```

```uscita
True False
0 1 2
```

## Stampare un array {#avvio-stampa}
sintassi: print(a), repr(a)
cosa: `print` mostra i valori senza virgole; `repr` (o l’ultima riga della console) mostra anche `array(...)` e il tipo se serve.
cerca: stampa print repr mostrare output visualizzare formato
livello: base

```python
import numpy as np

a = np.array([0.5, 1.5, 2.5])
print(a)
print(repr(a))
print(a.tolist())
```

```uscita
[0.5 1.5 2.5]
array([0.5, 1.5, 2.5])
[0.5, 1.5, 2.5]
```

## Regolare la stampa dei decimali {#avvio-printoptions}
sintassi: np.set_printoptions(precision=2, suppress=True)
cosa: Cambia quante cifre decimali si vedono e se i numeri molto piccoli compaiono in notazione scientifica.
cerca: set_printoptions precision suppress decimali notazione scientifica arrotondare stampa
livello: medio

Cambia solo la stampa, non i valori. `np.printoptions(...)` come blocco `with` applica l’impostazione solo lì dentro.

```python
import numpy as np

a = np.array([1 / 3, 2 / 3, 1e-8])
print(a)
with np.printoptions(precision=2, suppress=True):
    print(a)
```

```uscita
[3.33333333e-01 6.66666667e-01 1.00000000e-08]
[0.33 0.67 0.  ]
```

## Stampare un array grande per intero {#avvio-stampa-intera}
sintassi: np.set_printoptions(threshold=n)
cosa: Oltre 1000 elementi NumPy abbrevia la stampa con `...`; con `threshold=sys.maxsize` li vedi tutti. Con un `threshold` basso succede il contrario: l’abbreviazione parte prima.
cerca: threshold abbreviato puntini tutti gli elementi array lungo stampa completa sys.maxsize
livello: medio

```python
import sys

import numpy as np

a = np.arange(2000)
print(len(str(a)))
with np.printoptions(threshold=sys.maxsize):
    print(len(str(a)))
with np.printoptions(threshold=5, edgeitems=2):
    print(np.arange(10))
```

```uscita
35
10143
[0 1 ... 8 9]
```

## Leggere la guida di una funzione {#avvio-aiuto}
sintassi: help(np.funzione), np.funzione?
cosa: `help` mostra la documentazione di una funzione; ogni funzione NumPy ha un testo di aiuto con parametri ed esempi.
cerca: help docstring documentazione info guida aiuto doc
livello: base

```python
import numpy as np

testo = np.mean.__doc__
print(testo is not None, 'axis' in testo)
```

```uscita
True True
```
