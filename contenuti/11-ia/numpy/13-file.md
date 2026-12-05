---
argomento: file
titolo: Salvare e leggere file
intro: Formati .npy e .npz, file di testo e CSV con savetxt, loadtxt e genfromtxt, dati JSON e file binari.
---

## Salvare e caricare un array in formato npy {#file-save}
sintassi: np.save('file.npy', a), np.load('file.npy')
cosa: Salva un solo array in formato binario NumPy, che conserva forma e tipo; `load` lo rilegge identico.
cerca: save load npy salvare caricare array file binario persistere scrivere leggere
concetto: dati.salva-array
livello: base

Il formato `.npy` è veloce e preciso, ma si legge solo con NumPy: per scambiare dati usa un CSV.

```python
import numpy as np

a = np.arange(6, dtype=np.float32).reshape(2, 3)
np.save('prova.npy', a)
b = np.load('prova.npy')
print(b.shape, b.dtype)
print(np.array_equal(a, b))
```

```uscita
(2, 3) float32
True
```

## Salvare più array in un archivio npz {#file-savez}
sintassi: np.savez('file.npz', nome=a, ...), np.savez_compressed(...)
cosa: Mette più array in un solo file, ognuno con il suo nome; `savez_compressed` lo comprime.
cerca: savez npz salvare più array archivio compresso savez_compressed dizionario
livello: medio

```python
import os

import numpy as np

x = np.array([1, 2, 3])
y = np.zeros((2, 2))
np.savez('dati.npz', x=x, y=y)
np.savez_compressed('dati-compressi.npz', x=x)
print(os.path.exists('dati.npz'), os.path.exists('dati-compressi.npz'))
```

```uscita
True True
```

## Leggere un archivio npz {#file-load-npz}
sintassi: with np.load('file.npz') as f: f['nome']
cosa: `np.load` su un `.npz` restituisce un oggetto simile a un dizionario: `files` elenca i nomi e `f['nome']` legge un array.
cerca: load npz leggere archivio files nomi array dizionario with chiavi
livello: medio

Usa `with` per chiudere il file: i dati si leggono solo quando li chiedi.

```python
import numpy as np

np.savez('dati.npz', x=np.array([1, 2, 3]), y=np.zeros((2, 2)))
with np.load('dati.npz') as f:
    print(f.files)
    print(f['x'], f['y'].shape)
```

```uscita
['x', 'y']
[1 2 3] (2, 2)
```

## Scrivere un array in un file di testo {#file-savetxt}
sintassi: np.savetxt('file.csv', a, delimiter=',', fmt='%.2f', header='a,b', comments='')
cosa: Scrive una tabella a una o due dimensioni; `fmt` fissa il formato dei numeri e `header` la riga di intestazione.
cerca: savetxt csv salvare testo esportare tabella delimiter fmt header scrivere csv
livello: base

`comments=''` toglie il `#` che NumPy mette davanti all’intestazione.

```python
import numpy as np

a = np.array([[1.5, 2], [3, 4.25]])
np.savetxt('tabella.csv', a, delimiter=',', fmt='%.2f', header='a,b', comments='')
print(open('tabella.csv').read(), end='')
```

```uscita
a,b
1.50,2.00
3.00,4.25
```

## Leggere una tabella numerica da testo {#file-loadtxt}
sintassi: np.loadtxt(file, delimiter=',', skiprows=0, usecols=None)
cosa: Legge un file di numeri in un array; accetta anche un testo in memoria con `StringIO`.
cerca: loadtxt leggere csv numeri testo skiprows delimiter usecols dtype tabella numerica
concetto: dati.leggi-csv
livello: base

`loadtxt` non accetta dati mancanti: in quel caso usa `genfromtxt`.

```python
import numpy as np
from io import StringIO

testo = 'x,y\n1,2\n3,4\n'
a = np.loadtxt(StringIO(testo), delimiter=',', skiprows=1)
print(a)
print(a.dtype)
```

```uscita
[[1. 2.]
 [3. 4.]]
float64
```

## Leggere alcune colonne di un CSV {#file-rubrica}
sintassi: np.loadtxt(file, delimiter=',', skiprows=1, usecols=(1, 5), dtype=str)
cosa: Con `usecols` leggi solo le colonne che servono e con `dtype=str` anche i testi; le altre colonne non vengono analizzate.
cerca: csv colonne usecols rubrica testo dtype str leggere nomi città skiprows
concetto: dati.leggi-csv
livello: medio

Con `encoding='utf-8'` le lettere accentate si leggono bene anche in Windows.

```python
import numpy as np

ids = np.loadtxt('rubrica.csv', delimiter=',', skiprows=1, usecols=0, dtype=int)
testi = np.loadtxt('rubrica.csv', delimiter=',', skiprows=1,
                   usecols=(1, 5), dtype=str, encoding='utf-8')
print(ids)
print(testi[:3])
```

```uscita
[1 2 3 4 5 6 7 8]
[['Anna' 'Roma']
 ['Marco' 'Milano']
 ['Giulia' 'Torino']]
```

## Leggere un CSV con colonne e dati mancanti {#file-genfromtxt}
sintassi: np.genfromtxt(file, delimiter=',', names=True, dtype=None, filling_values=0)
cosa: Come `loadtxt`, ma gestisce i campi vuoti (`nan` o il valore di `filling_values`) e con `names=True` usa la prima riga come nomi di colonna.
cerca: genfromtxt csv dati mancanti vuoti nan filling_values names intestazione colonne
concetto: dati.leggi-csv
livello: medio

```python
import numpy as np

with open('m.csv', 'w') as f:
    f.write('1,2,\n4,,6\n')
print(np.genfromtxt('m.csv', delimiter=','))
print(np.genfromtxt('m.csv', delimiter=',', filling_values=0))
r = np.genfromtxt('rubrica.csv', delimiter=',', names=True, dtype=None, encoding='utf-8')
print(r.dtype.names[:3], r['nome'][:3])
print(r['citta'][4] == '')
```

```uscita
[[ 1.  2. nan]
 [ 4. nan  6.]]
[[1. 2. 0.]
 [4. 0. 6.]]
('id', 'nome', 'cognome') ['Anna' 'Marco' 'Giulia']
True
```

## Portare dati da un file JSON in un array {#file-json}
sintassi: np.array([r['campo'] for r in dati])
cosa: Leggi il JSON con il modulo `json` e converti la colonna che ti serve in un array per calcolare.
cerca: json array leggere convertire lista dizionari colonna numeri tolist json.load
concetto: dati.da-json
livello: base

Nel verso opposto `a.tolist()` dà una lista Python che `json.dumps` sa scrivere.

```python
import json

import numpy as np

with open('dati.json', encoding='utf-8') as f:
    dati = json.load(f)
minuti = np.array([c['minuti'] for c in dati['chiamate']])
print(minuti, minuti.sum())
print(json.dumps(minuti[:3].tolist()))
```

```uscita
[12  4  7 25  3 18  9] 78
[12, 4, 7]
```

## Scrivere e leggere byte grezzi {#file-tofile}
sintassi: a.tofile('file.bin'), np.fromfile('file.bin', dtype=tipo)
cosa: Scrive i valori così come stanno in memoria, senza intestazione; forma e tipo vanno ricordati da te per rileggerli.
cerca: tofile fromfile binario raw byte grezzi file binari dtype endianness
livello: avanzato

```python
import os

import numpy as np

a = np.arange(5, dtype=np.int32)
a.tofile('grezzi.bin')
print(os.path.getsize('grezzi.bin'))
print(np.fromfile('grezzi.bin', dtype=np.int32))
```

```uscita
20
[0 1 2 3 4]
```

## Leggere un file enorme senza caricarlo tutto {#file-memmap}
sintassi: np.load('file.npy', mmap_mode='r')
cosa: Mappa il file su disco come se fosse un array: legge dalla memoria solo le parti a cui accedi.
cerca: memmap mmap_mode file grande memoria disco lettura parziale big data
livello: avanzato

```python
import numpy as np

np.save('grande.npy', np.arange(1000))
m = np.load('grande.npy', mmap_mode='r')
print(type(m).__name__, m[10:13])
print(m.sum())
```

```uscita
memmap [10 11 12]
499500
```
