---
argomento: date
titolo: Date e intervalli di tempo
intro: I tipi datetime64 e timedelta64: creare date, fare calcoli, contare i giorni lavorativi e gestire le date mancanti.
---

## Creare una data {#data-crea}
sintassi: np.datetime64('2027-05-03')
cosa: Crea una data a partire da un testo ISO; l’unità (`D` giorno, `M` mese, `m` minuto…) dipende da quanti dettagli scrivi.
cerca: datetime64 data creare iso unità giorno mese minuto timestamp
concetto: data.crea
livello: base

```python
import numpy as np

giorno = np.datetime64('2027-05-03')
mese = np.datetime64('2027-05')
ora = np.datetime64('2027-05-03T10:30')
print(giorno, giorno.dtype)
print(mese.dtype, ora.dtype)
print(ora)
```

```uscita
2027-05-03 datetime64[D]
datetime64[M] datetime64[m]
2027-05-03T10:30
```

## Creare una sequenza di date {#data-intervallo}
sintassi: np.arange(inizio, fine, dtype='datetime64[D]')
cosa: Come `arange` per i numeri: genera tutte le date tra due estremi (fine esclusa), con il passo dell’unità scelta.
cerca: arange date sequenza intervallo giorni mesi calendario serie temporale range
livello: medio

```python
import numpy as np

print(np.arange('2027-05-01', '2027-05-04', dtype='datetime64[D]'))
print(np.arange('2027-01', '2027-04', dtype='datetime64[M]'))
```

```uscita
['2027-05-01' '2027-05-02' '2027-05-03']
['2027-01' '2027-02' '2027-03']
```

## Calcolare la differenza tra due date {#data-differenza}
sintassi: data2 - data1 / np.timedelta64(1, 'D')
cosa: Sottraendo due date ottieni un `timedelta64`; dividendolo per un’unità ottieni un numero.
cerca: timedelta64 differenza giorni sottrarre date durata intervallo giorni tra due date
concetto: data.differenza
livello: base

```python
import numpy as np

a = np.datetime64('2027-05-03')
b = np.datetime64('2027-07-01')
delta = b - a
print(delta)
print(delta.astype(int))
print(delta / np.timedelta64(1, 'D'))
```

```uscita
59 days
59
59.0
```

## Aggiungere giorni o mesi a una data {#data-aggiungi}
sintassi: data + np.timedelta64(n, 'D' | 'M')
cosa: Somma un intervallo con la sua unità; funziona anche su interi array di date.
cerca: aggiungere giorni mesi timedelta64 sommare data scadenza spostare data
concetto: data.aggiungi
livello: base

Con le unità di mese la data resta in mesi: `2027-01` più 2 mesi è `2027-03`.

```python
import numpy as np

d = np.datetime64('2027-01-31')
print(d + np.timedelta64(30, 'D'))
print(np.datetime64('2027-01') + np.timedelta64(2, 'M'))
date = np.array(['2027-05-03', '2027-06-10'], dtype='datetime64[D]')
print(date + np.timedelta64(7, 'D'))
```

```uscita
2027-03-02
2027-03
['2027-05-10' '2027-06-17']
```

## Contare i giorni lavorativi {#data-lavorativi}
sintassi: np.busday_count(da, a), np.is_busday(d), np.busday_offset(d, n)
cosa: Conta o sposta le date saltando sabato e domenica; con `holidays=[…]` salta anche le festività.
cerca: busday_count is_busday busday_offset giorni lavorativi festivi weekend feriali calendario
livello: medio

```python
import numpy as np

print(np.is_busday('2027-06-12'))
print(np.busday_count('2027-06-07', '2027-06-14'))
print(np.busday_offset('2027-06-11', 1))
```

```uscita
False
5
2027-06-14
```

## Calcolare l’età da una data di nascita {#data-eta}
sintassi: ((oggi - nati) / np.timedelta64(1, 'D') / 365.2425).astype(int)
cosa: Con un array di date di nascita calcoli l’età di tutti in una volta: giorni trascorsi diviso la lunghezza media dell’anno.
cerca: età anni calcolare compleanno nascita array date giorni trascorsi
concetto: data.eta
livello: medio

Il calcolo è approssimato: nei giorni vicini al compleanno l’età può risultare sbagliata di un anno.

```python
import numpy as np

nati = np.array(['1990-05-12', '1985-11-03', '1998-02-21'], dtype='datetime64[D]')
oggi = np.datetime64('2027-06-01')
eta = ((oggi - nati) / np.timedelta64(1, 'D') / 365.2425).astype(int)
print(eta)
```

```uscita
[37 41 29]
```

## Gestire le date mancanti con NaT {#data-nat}
sintassi: np.datetime64('NaT'), np.isnat(a)
cosa: `NaT` («non è un tempo») è il valore mancante delle date, come `NaN` per i numeri; `np.isnat` lo riconosce.
cerca: NaT isnat data mancante vuota null not a time datetime64 filtrare
concetto: dati.valori-mancanti
livello: medio

```python
import numpy as np

nato = np.array(['1990-05-12', 'NaT', '1985-11-03'], dtype='datetime64[D]')
print(np.isnat(nato))
print(nato[~np.isnat(nato)])
print(nato.min())
```

```uscita
[False  True False]
['1990-05-12' '1985-11-03']
NaT
```
