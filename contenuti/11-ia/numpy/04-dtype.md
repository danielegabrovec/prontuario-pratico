---
argomento: dtype
titolo: Tipi di dato (dtype)
intro: Tipi interi e decimali, conversioni, NaN, infinito, testo, booleani e array strutturati.
---

## Vedere il tipo dei valori {#dtype-vedi}
sintassi: a.dtype
cosa: Ogni array ha un solo tipo per tutti i valori: interi (`int64`), decimali (`float64`), booleani (`bool`), testo (`<U5`).
cerca: dtype tipo valori int64 float64 type controllare numpy tipi
concetto: dati.tipo
livello: base

Gli interi Python diventano `int64`, i decimali `float64`; un solo decimale rende decimale tutto l’array.

```python
import numpy as np

print(np.array([1, 2, 3]).dtype)
print(np.array([1, 2, 3.5]).dtype)
print(np.array([True, False]).dtype)
```

```uscita
int64
float64
bool
```

## Scegliere il tipo alla creazione {#dtype-scegli}
sintassi: np.array(lista, dtype=np.float32)
cosa: Con `dtype` imponi il tipo; accetta oggetti (`np.int8`), nomi (`'int8'`) e sigle (`'i1'`, `'f4'`).
cerca: dtype float32 int8 uint8 impostare tipo creazione memoria risparmiare
livello: base

`float32` e `int8` occupano meno memoria: utili con molti dati o con la GPU.

```python
import numpy as np

a = np.array([1, 2, 3], dtype=np.float32)
b = np.zeros(3, dtype='int8')
print(a.dtype, a.itemsize)
print(b.dtype, b.itemsize)
```

```uscita
float32 4
int8 1
```

## Convertire il tipo di un array {#dtype-astype}
sintassi: a.astype(tipo, copy=True)
cosa: Restituisce una copia con un altro tipo; l’array originale non cambia.
cerca: astype convertire cast tipo int float conversione cambiare dtype
concetto: dati.converti-tipo
livello: base

```python
import numpy as np

a = np.array([1, 2, 3])
b = a.astype(float)
c = a.astype(str)
print(b, b.dtype)
print(c, c.dtype)
```

```uscita
[1. 2. 3.] float64
['1' '2' '3'] <U21
```

## Convertire da decimale a intero {#dtype-float-int}
sintassi: a.astype(int), np.round(a), np.floor(a)
cosa: `astype(int)` taglia i decimali verso lo zero; per arrotondare usa prima `np.round`, `np.floor` o `np.ceil`.
cerca: troncare arrotondare float to int round floor ceil decimali tagliare
livello: base

```python
import numpy as np

a = np.array([2.7, -2.7, 0.5])
print(a.astype(int))
print(np.round(a))
print(np.floor(a), np.ceil(a))
```

```uscita
[ 2 -2  0]
[ 3. -3.  0.]
[ 2. -3.  0.] [ 3. -2.  1.]
```

## Conoscere i limiti dei tipi interi {#dtype-iinfo}
sintassi: np.iinfo(np.int32).min, .max
cosa: Restituisce il minimo e il massimo rappresentabili da un tipo intero; oltre si ricomincia da capo (overflow).
cerca: iinfo limiti massimo minimo int8 int32 uint8 overflow range
livello: medio

```python
import numpy as np

for tipo in (np.int8, np.uint8, np.int32):
    info = np.iinfo(tipo)
    print(tipo.__name__, info.min, info.max)
```

```uscita
int8 -128 127
uint8 0 255
int32 -2147483648 2147483647
```

## Conoscere la precisione dei decimali {#dtype-finfo}
sintassi: np.finfo(np.float32).eps
cosa: Dà la precisione (`eps`, il più piccolo scarto distinguibile da 1), il massimo e il minimo dei tipi decimali.
cerca: finfo eps precisione epsilon float32 float64 massimo decimale
livello: avanzato

```python
import numpy as np

print(np.finfo(np.float32).eps)
print(np.finfo(np.float64).eps)
print(np.finfo(np.float32).max)
```

```uscita
1.1920929e-07
2.220446049250313e-16
3.4028235e+38
```

## Confrontare float32 e float64 {#dtype-precisione}
sintassi: np.float32(x), np.float64(x)
cosa: `float32` ha circa 7 cifre significative, `float64` circa 16: lo stesso numero si salva in modo diverso.
cerca: precisione float32 float64 cifre significative errore arrotondamento 0.1
livello: medio

```python
import numpy as np

x32 = np.float32(0.1)
x64 = np.float64(0.1)
print(float(x32))
print(float(x64))
print(x32 == x64)
```

```uscita
0.10000000149011612
0.1
False
```

## Riconoscere i valori mancanti NaN {#dtype-nan}
sintassi: np.isnan(a), np.nan
cosa: `NaN` («non è un numero») segna un valore mancante o un calcolo non valido; non è mai uguale a se stesso, quindi `==` non serve.
cerca: nan isnan mancante null missing not a number confronto nan==nan
concetto: dati.valori-mancanti
livello: base

```python
import numpy as np

a = np.array([1.0, np.nan, 3.0])
print(np.nan == np.nan)
print(np.isnan(a))
print(a[~np.isnan(a)])
```

```uscita
False
[False  True False]
[1. 3.]
```

## Sostituire i NaN con un valore {#dtype-nan-sostituisci}
sintassi: np.nan_to_num(a, nan=0.0, posinf=…, neginf=…) · a[np.isnan(a)] = valore
cosa: `nan_to_num` cambia i `NaN` (e, se vuoi, gli infiniti) con i valori indicati. Con una maschera assegni invece un valore calcolato, per esempio la media dei dati validi.
cerca: nan_to_num sostituire nan zero riempire mancanti fillna replace posinf media
concetto: dati.riempi-mancanti
livello: base
vedi: numpy.dtype-nan, numpy.agg-nan

Senza argomenti `nan_to_num` mette `0.0` al posto dei `NaN` e i numeri più grandi possibili al posto degli infiniti.

```python
import numpy as np

a = np.array([1.0, np.nan, 3.0, np.inf])
print(np.nan_to_num(a, nan=0.0, posinf=99.0))
b = np.array([1.0, np.nan, 3.0])
b[np.isnan(b)] = b[~np.isnan(b)].mean()
print(b)
```

```uscita
[ 1.  0.  3. 99.]
[1. 2. 3.]
```

## Riconoscere l’infinito {#dtype-inf}
sintassi: np.isinf(a), np.isfinite(a)
cosa: `np.inf` e `-np.inf` nascono da divisioni per zero e overflow; `isfinite` è vero solo per numeri veri.
cerca: inf infinito isinf isfinite divisione per zero overflow errstate
livello: medio

`np.errstate` zittisce o trasforma in errore gli avvisi di calcolo.

```python
import numpy as np

a = np.array([1.0, 0.0, -1.0])
with np.errstate(divide='ignore'):
    r = 1 / a
print(r)
print(np.isinf(r), np.isfinite(r))
```

```uscita
[ 1. inf -1.]
[False  True False] [ True False  True]
```

## Usare i booleani come numeri {#dtype-bool}
sintassi: a.astype(bool), a.sum()
cosa: `True` vale 1 e `False` vale 0: sommare un array booleano conta i veri; `astype(bool)` trasforma ogni numero diverso da 0 in `True`.
cerca: bool booleani contare veri true false somma zero diverso da zero
livello: base

```python
import numpy as np

a = np.array([0, 1, 5, 0, -2])
maschera = a.astype(bool)
print(maschera)
print(maschera.sum(), maschera.mean())
```

```uscita
[False  True  True False  True]
3 0.6
```

## Prevedere il tipo del risultato {#dtype-promozione}
sintassi: np.result_type(tipo1, tipo2)
cosa: Operando su tipi diversi NumPy sceglie il più capiente che non perde informazioni: intero più decimale dà decimale.
cerca: promozione tipo result_type upcasting int float misto tipo risultato
livello: avanzato

```python
import numpy as np

print(np.array([1, 2]) + 0.5)
print(np.result_type(np.int8, np.int16))
print(np.result_type(np.int64, np.float32))
```

```uscita
[1.5 2.5]
int16
float64
```

## Usare array di testo {#dtype-testo}
sintassi: np.array(['a', 'b']), np.char.upper(a)
cosa: Gli array di stringhe hanno tipo `<U` con la lunghezza massima; le funzioni di `np.char` agiscono su tutti gli elementi.
cerca: stringhe testo array str unicode np.char upper lower string
livello: medio

Per tanti testi o per dati misti conviene pandas; qui la lunghezza massima è fissa.

```python
import numpy as np

nomi = np.array(['Anna', 'Marco', 'Giulia'])
print(nomi.dtype)
print(np.char.upper(nomi))
print(np.char.str_len(nomi))
```

```uscita
<U6
['ANNA' 'MARCO' 'GIULIA']
[4 5 6]
```

## Creare un array strutturato {#dtype-strutturato}
sintassi: np.array(righe, dtype=[('nome', 'U10'), ('eta', 'i4')])
cosa: Un array con campi di tipo diverso, come una tabella: ogni campo si legge con il suo nome.
cerca: structured array campi record tabella dtype nomi colonne recarray
livello: avanzato

```python
import numpy as np

tipo = [('nome', 'U10'), ('eta', 'i4')]
contatti = np.array([('Anna', 34), ('Marco', 40)], dtype=tipo)
print(contatti['nome'])
print(contatti['eta'].mean())
print(contatti[0])
```

```uscita
['Anna' 'Marco']
37.0
('Anna', 34)
```

## Usare i numeri complessi {#dtype-complessi}
sintassi: np.array([3+4j]), a.real, a.imag
cosa: NumPy gestisce i numeri complessi (`complex128`); `np.abs` ne dà il modulo.
cerca: complex complessi immaginario real imag modulo abs j
livello: avanzato

```python
import numpy as np

z = np.array([3 + 4j, 1 - 1j])
print(z.dtype)
print(z.real, z.imag)
print(np.abs(z[0]))
```

```uscita
complex128
[3. 1.] [ 4. -1.]
5.0
```
