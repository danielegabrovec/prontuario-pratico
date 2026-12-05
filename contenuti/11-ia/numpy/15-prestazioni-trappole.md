---
argomento: prestazioni-trappole
titolo: Prestazioni e trappole
intro: Vettorizzare invece di ciclare, misurare i tempi e riconoscere gli errori più comuni: copie nascoste, overflow, avvisi e confronti.
---

## Vettorizzare invece di scrivere un ciclo {#perf-vettorizza}
sintassi: a * 1.22 al posto di for x in a
cosa: Un’operazione su tutto l’array gira in codice compilato ed è molte volte più rapida di un ciclo Python che tocca un elemento alla volta.
cerca: vettorizzare ciclo for lento prestazioni velocizzare loop evitare cicli vectorization
livello: base

Sostituisci i `if` dentro il ciclo con maschere o `np.where`.

```python
import numpy as np

prezzi = np.array([10.0, 20.0, 30.0])
con_ciclo = []
for p in prezzi:
    con_ciclo.append(p * 1.22)
vettoriale = prezzi * 1.22
print(np.allclose(con_ciclo, vettoriale))
print(np.round(vettoriale, 2))
```

```uscita
True
[12.2 24.4 36.6]
```

## Misurare quanto è veloce un calcolo {#perf-tempi}
sintassi: time.perf_counter(), timeit.timeit(funzione, number=n)
cosa: Prima di ottimizzare misura: confronta il tempo del ciclo Python con quello dell’operazione su array.
cerca: tempo misurare benchmark perf_counter timeit velocità confronto profilare
livello: medio
uscita: varia

Ripeti la misura più volte: i tempi cambiano a ogni esecuzione.

```python
import time

import numpy as np

a = np.arange(1_000_000)
t0 = time.perf_counter()
somma_python = sum(a.tolist())
t1 = time.perf_counter()
somma_numpy = a.sum()
t2 = time.perf_counter()
print(somma_python == somma_numpy)
print(f'ciclo Python: {t1 - t0:.4f} s, NumPy: {t2 - t1:.6f} s')
```

## Non cambiare l’array ricevuto da una funzione {#trappola-argomento}
sintassi: def f(a): a = a.copy()
cosa: Gli array passano per riferimento: una funzione che scrive in `a` cambia anche l’array di chi la chiama; copia prima se non vuoi.
cerca: funzione argomento modificare riferimento effetto collaterale copy in place parametro
livello: medio

```python
import numpy as np


def azzera_negativi(a, copia=False):
    if copia:
        a = a.copy()
    a[a < 0] = 0
    return a


x = np.array([3, -1, 4])
azzera_negativi(x, copia=True)
print(x)
azzera_negativi(x)
print(x)
```

```uscita
[ 3 -1  4]
[3 0 4]
```

## Capire quando un indice produce una copia {#trappola-copia-fancy}
sintassi: a[maschera][0] = v non funziona; a[maschera] = v sì
cosa: Maschere e liste di indici restituiscono una copia: assegnare al risultato non cambia `a`; assegna direttamente a `a[maschera]`.
cerca: copia maschera assegnazione concatenata chained indexing SettingWithCopy non cambia
livello: medio

```python
import numpy as np

a = np.array([1, 2, 3, 4])
a[a > 2][0] = 99
print(a)
a[a > 2] = 99
print(a)
```

```uscita
[1 2 3 4]
[ 1  2 99 99]
```

## Evitare l’overflow degli interi {#trappola-overflow}
sintassi: a.astype(np.int64)
cosa: Gli interi NumPy hanno un limite per tipo; superato, il conteggio riparte dall’altro estremo, senza errore.
cerca: overflow interi int8 uint8 wrap around limite superato risultato negativo errore silenzioso
livello: medio

Se lavori con valori grandi scegli `int64` o `float64`, oppure controlla i limiti con `np.iinfo`.

```python
import numpy as np

a = np.array([127], dtype=np.int8)
print(a + 1)
b = np.array([250], dtype=np.uint8)
print(b + 10)
print(a.astype(np.int64) + 1)
```

```uscita
[-128]
[4]
[128]
```

## Trasformare gli avvisi di calcolo in errori {#trappola-avvisi}
sintassi: with np.errstate(divide='raise'): …
cosa: Dividere per zero o fare un overflow decimale dà un avviso e `inf` o `nan`; con `np.errstate` puoi ignorarlo o farlo diventare un errore.
cerca: errstate seterr FloatingPointError divide by zero avviso RuntimeWarning invalid value
livello: medio

```python
import numpy as np

a = np.array([1.0, 0.0])
with np.errstate(divide='ignore'):
    print(1 / a)
with np.errstate(divide='raise'):
    try:
        1 / a
    except FloatingPointError as errore:
        print(errore)
```

```uscita
[ 1. inf]
divide by zero encountered in divide
```

## Evitare array con righe di lunghezza diversa {#trappola-irregolari}
sintassi: ValueError: inhomogeneous shape
cosa: Un array regolare vuole righe della stessa lunghezza; con liste irregolari NumPy solleva `ValueError` (o richiede `dtype=object`).
cerca: inhomogeneous shape liste irregolari ragged array righe diverse dtype object ValueError
livello: medio

```python
import numpy as np

try:
    np.array([[1, 2], [3]])
except ValueError as errore:
    print(type(errore).__name__)
irregolare = np.array([[1, 2], [3]], dtype=object)
print(irregolare.shape)
```

```uscita
ValueError
(2,)
```

## Usare un array in un if {#trappola-verita}
sintassi: (a > x).any(), (a > x).all()
cosa: `if a > 1:` con più elementi solleva `ValueError`: dì se ti serve almeno uno o tutti, con `any()` o `all()`.
cerca: truth value ambiguous ValueError if array any all condizione booleano più elementi
livello: base

```python
import numpy as np

a = np.array([1, 2, 3])
try:
    if a > 1:
        pass
except ValueError as errore:
    print(errore)
print((a > 1).any(), (a > 1).all())
```

```uscita
The truth value of an array with more than one element is ambiguous. Use a.any() or a.all()
True False
```
