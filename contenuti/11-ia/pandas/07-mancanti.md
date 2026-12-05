---
argomento: mancanti
titolo: Valori mancanti
intro: Trovare, contare, riempire, eliminare e interpolare i valori che mancano (NaN, NaT, NA).
---

## Contare i valori mancanti per colonna {#mancanti-conta}
sintassi: df.isna().sum()
cosa: `isna` dà una tabella di True e False; sommandola per colonna conti i buchi di ciascuna.
cerca: isna isnull sum contare mancanti nan null per colonna buchi missing values
concetto: dati.valori-mancanti
livello: base

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
mancanti = df.isna().sum()
print(mancanti[mancanti > 0].to_dict())
```

```uscita
{'email': 1, 'citta': 1, 'gruppo': 1, 'nato': 1}
```

## Calcolare la percentuale di mancanti {#mancanti-percentuale}
sintassi: df.isna().mean() * 100
cosa: La media di una colonna di True e False è la quota di mancanti: moltiplicata per 100 diventa una percentuale.
cerca: percentuale mancanti quota proporzione isna mean missing percent completezza qualità
livello: medio

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
quota = (df.isna().mean() * 100).round(1)
print(quota[quota > 0].to_dict())
```

```uscita
{'email': 12.5, 'citta': 12.5, 'gruppo': 12.5, 'nato': 12.5}
```

## Trovare le righe con almeno un buco {#mancanti-righe}
sintassi: df[df.isna().any(axis=1)]
cosa: `any(axis=1)` controlla ogni riga: è vero se almeno una delle sue celle manca.
cerca: righe incomplete almeno un mancante any axis isna buchi dati sporchi
livello: base

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
incomplete = df[df.isna().any(axis=1)]
print(incomplete['nome'].tolist())
```

```uscita
['Sara', 'Davide']
```

## Riempire i mancanti con un valore {#mancanti-fillna}
sintassi: df.fillna(valore) · s.fillna(valore)
cosa: Sostituisce ogni mancante con il valore dato; applicato a una sola colonna cambia solo quella.
cerca: fillna riempire sostituire valore predefinito default mancanti nan riempimento
concetto: dati.riempi-mancanti
livello: base
vedi: numpy.dtype-nan-sostituisci

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
df['citta'] = df['citta'].fillna('Sconosciuta')
print(df['citta'].tolist()[4], df['citta'].isna().sum())
```

```uscita
Sconosciuta 0
```

## Riempire colonne diverse con valori diversi {#mancanti-fillna-dizionario}
sintassi: df.fillna({'colonna': valore, …})
cosa: Con un dizionario ogni colonna ha il suo valore di riserva, e le colonne non nominate restano come sono.
cerca: fillna dizionario valori per colonna riempire più colonne default diversi
livello: medio

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
df = df.fillna({'citta': 'n.d.', 'email': 'nessuna', 'gruppo': 'Senza gruppo'})
print(df.loc[7, ['email', 'gruppo']].tolist())
print(df.isna().sum().sum())
```

```uscita
['nessuna', 'Senza gruppo']
1
```

## Riempire con la media o la mediana {#mancanti-media}
sintassi: s.fillna(s.mean()) · s.fillna(s.median())
cosa: Per i numeri si usa spesso un valore tipico calcolato sulla colonna stessa, che ignora i mancanti.
cerca: media mediana imputazione riempire statistica fillna mean median stima moda
livello: base

```python
import pandas as pd

minuti = pd.Series([12, None, 7, 25, None])
print(minuti.fillna(minuti.mean()).round(1).tolist())
print(minuti.fillna(minuti.median()).tolist())
```

```uscita
[12.0, 14.7, 7.0, 25.0, 14.7]
[12.0, 12.0, 7.0, 25.0, 12.0]
```

## Riempire con il valore precedente o successivo {#mancanti-ffill}
sintassi: s.ffill() · s.bfill()
cosa: `ffill` ripete l’ultimo valore noto in avanti, `bfill` usa il prossimo valore noto all’indietro.
cerca: ffill bfill forward backward fill propagare ultimo valore serie temporale buchi
livello: medio

```python
import pandas as pd

prezzo = pd.Series([10.0, None, None, 12.0, None])
print(prezzo.ffill().tolist())
print(prezzo.bfill().tolist())
```

```uscita
[10.0, 10.0, 10.0, 12.0, 12.0]
[10.0, 12.0, 12.0, 12.0, nan]
```

## Eliminare le righe con mancanti {#mancanti-dropna}
sintassi: df.dropna()
cosa: Toglie ogni riga con almeno un mancante. Con tabelle larghe può eliminare quasi tutto: controlla prima quante righe restano.
cerca: dropna eliminare righe incomplete rimuovere nan cancellare mancanti drop
concetto: dati.togli-mancanti
livello: base

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
completa = df.dropna()
print(len(df), len(completa))
print(completa['nome'].tolist())
```

```uscita
8 6
['Anna', 'Marco', 'Giulia', 'Luca', 'Paolo', 'Elena']
```

## Eliminare righe con mancanti in certe colonne {#mancanti-dropna-subset}
sintassi: df.dropna(subset=[…], how='any' | 'all', thresh=n)
cosa: `subset` limita il controllo ad alcune colonne; `how='all'` toglie solo le righe vuote del tutto; `thresh` chiede almeno `n` valori presenti.
cerca: dropna subset how all any thresh soglia colonne specifiche eliminare condizionale
livello: medio

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
print(len(df.dropna(subset=['email'])))
print(len(df.dropna(subset=['citta', 'nato'], how='all')))
print(len(df.dropna(thresh=9)))
```

```uscita
7
7
6
```

## Eliminare le colonne con troppi mancanti {#mancanti-colonne}
sintassi: df.dropna(axis=1, thresh=n)
cosa: Con `axis=1` il controllo passa alle colonne: `thresh` è il numero minimo di valori presenti per tenerle.
cerca: dropna axis 1 colonne vuote troppi mancanti thresh togliere colonne quasi vuote
livello: avanzato

```python
import pandas as pd

df = pd.DataFrame({'a': [1, 2, 3, 4], 'b': [None, None, None, 1], 'c': [None] * 4})
print(df.dropna(axis=1, thresh=2).columns.tolist())
print(df.dropna(axis=1, how='all').columns.tolist())
```

```uscita
['a']
['a', 'b']
```

## Interpolare i valori mancanti {#mancanti-interpola}
sintassi: s.interpolate(method='linear')
cosa: Stima i valori mancanti partendo da quelli vicini: con il metodo lineare traccia una retta tra i due estremi noti.
cerca: interpolate interpolazione lineare stimare buchi serie temporale method time limit
livello: medio

```python
import pandas as pd

temperatura = pd.Series([10.0, None, None, 16.0, 17.0])
print(temperatura.interpolate().tolist())
```

```uscita
[10.0, 12.0, 14.0, 16.0, 17.0]
```

## Trasformare stringhe vuote in mancanti {#mancanti-vuoti}
sintassi: df.replace('', pd.NA) · s.str.strip().replace('', pd.NA)
cosa: Una cella con solo spazi o testo vuoto non è `NaN` per pandas: va convertita per poterla contare e riempire.
cerca: stringa vuota spazi blank empty string replace NA nan trasformare
livello: medio

```python
import io

import pandas as pd

testo = 'nome,citta\nAnna,"  "\nMarco,Milano\n'
df = pd.read_csv(io.StringIO(testo))
print(df['citta'].isna().sum())
df['citta'] = df['citta'].str.strip().replace('', pd.NA)
print(df['citta'].isna().tolist())
```

```uscita
0
[True, False]
```

## Capire la differenza tra NaN, None, NaT e NA {#mancanti-tipi}
sintassi: np.nan · None · pd.NaT · pd.NA
cosa: `NaN` marca i numeri e i testi mancanti, `NaT` le date; `pd.NA` è il marcatore dei tipi con iniziale maiuscola. Si controllano tutti con `isna`.
cerca: nan none nat na differenza mancante float nullo null tipi marcatori pd.isna
livello: avanzato
vedi: numpy.dtype-nan, pandas.col-tipi-nullable

```python
import numpy as np
import pandas as pd

valori = pd.Series([1, None, np.nan])
date = pd.Series(pd.to_datetime(['2027-05-03', None]))
print(valori.isna().tolist(), date.isna().tolist())
print(np.nan == np.nan, pd.isna(np.nan), pd.isna(pd.NaT))
```

```uscita
[False, True, True] [False, True]
False True True
```

## Sommare e fare la media ignorando i mancanti {#mancanti-somma}
sintassi: s.sum(skipna=True) · s.mean(skipna=False)
cosa: Somme, medie e conteggi di pandas saltano i mancanti; con `skipna=False` un solo `NaN` rende `NaN` il risultato.
cerca: skipna somma media ignorare nan sum mean count min_count risultato nan aggregazioni
livello: medio

```python
import pandas as pd

minuti = pd.Series([12, None, 7])
print(minuti.sum(), minuti.mean(), minuti.count(), len(minuti))
print(minuti.sum(skipna=False))
```

```uscita
19.0 9.5 2 3
nan
```
