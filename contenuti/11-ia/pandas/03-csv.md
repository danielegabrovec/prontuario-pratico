---
argomento: csv
titolo: Leggere e scrivere file CSV
intro: Leggere un CSV (anche all’italiana o a pezzi) e scriverlo: separatori, decimali, codifiche, tipi, date e valori mancanti.
---

## Leggere un file CSV {#csv-leggi}
sintassi: pd.read_csv(percorso, sep=',', header=0, encoding='utf-8')
cosa: Legge un file CSV in un DataFrame: la prima riga diventa l’intestazione e i tipi vengono indovinati.
cerca: read_csv csv aprire file leggere tabella importare caricare dataframe virgola comma separated
concetto: dati.leggi-csv
livello: base
vedi: excel.py-csv-dict, excel.py-csv-reader

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
print(df.shape)
print(df[['id', 'nome', 'citta']].head(3))
```

```uscita
(8, 9)
   id    nome   citta
0   1    Anna    Roma
1   2   Marco  Milano
2   3  Giulia  Torino
```

## Cambiare separatore e decimali {#csv-sep-decimale}
sintassi: pd.read_csv(origine, sep=';', decimal=',', thousands='.')
cosa: Per i file all’italiana il separatore è `;` e il decimale è la virgola: senza `decimal` i numeri restano testo.
cerca: separatore punto e virgola semicolon delimiter decimal virgola migliaia thousands tsv tab
livello: base
vedi: pandas.csv-excel-leggi, excel.trappole-separatore

```python
import io

import pandas as pd

testo = 'articolo;prezzo\npenna;1,50\nquaderno;2,25\n'
sbagliato = pd.read_csv(io.StringIO(testo), sep=';')
giusto = pd.read_csv(io.StringIO(testo), sep=';', decimal=',')
print(sbagliato['prezzo'].dtype, giusto['prezzo'].dtype, giusto['prezzo'].sum())
```

```uscita
str float64 3.75
```

## Leggere un CSV esportato da Excel italiano {#csv-excel-leggi}
sintassi: pd.read_csv(percorso, sep=';', encoding='utf-8-sig', decimal=',', dayfirst=True)
cosa: Excel italiano salva con `;`, UTF-8 con BOM e date `gg/mm/aaaa`: tre opzioni e il file si legge bene.
cerca: excel italiano csv bom utf-8-sig punto e virgola dayfirst gg/mm/aaaa esportato
concetto: foglio.csv-excel-leggi
livello: base
vedi: excel.py-csv-excel-leggi

`utf-8-sig` toglie l’eventuale BOM, altrimenti il primo nome di colonna può iniziare con un carattere invisibile.

```python
import pandas as pd

df = pd.read_csv('rubrica-excel.csv', sep=';', encoding='utf-8-sig',
                 parse_dates=['nato'], dayfirst=True)
print(df.shape, df['nato'].dtype)
print(df.loc[0, 'nome'], df.loc[0, 'preferito'], df.loc[0, 'nato'].date())
```

```uscita
(8, 9) datetime64[us]
Anna sì 1990-05-12
```

## Leggere solo alcune colonne {#csv-usecols}
sintassi: pd.read_csv(percorso, usecols=['colonna', …])
cosa: Carica solo le colonne indicate: meno memoria e lettura più rapida.
cerca: usecols colonne selezionare leggere alcune colonne meno memoria filtrare in lettura
livello: medio

```python
import pandas as pd

df = pd.read_csv('rubrica.csv', usecols=['nome', 'citta'])
print(list(df.columns), len(df))
```

```uscita
['nome', 'citta'] 8
```

## Leggere un CSV senza intestazione {#csv-senza-intestazione}
sintassi: pd.read_csv(origine, header=None, names=[nomi])
cosa: Con `header=None` la prima riga è un dato; `names` assegna i nomi alle colonne.
cerca: header none names senza intestazione nomi colonne prima riga dati
concetto: foglio.csv-senza-intestazione
livello: base
vedi: excel.py-csv-senza-intestazione

```python
import io

import pandas as pd

testo = 'Anna,12\nMarco,4\n'
df = pd.read_csv(io.StringIO(testo), header=None, names=['nome', 'minuti'])
print(df['minuti'].sum(), list(df.columns))
```

```uscita
16 ['nome', 'minuti']
```

## Leggere un CSV da un testo {#csv-da-testo}
sintassi: pd.read_csv(io.StringIO(testo))
cosa: `StringIO` fa passare un testo per un file: comodo per prove e per dati scaricati in memoria.
cerca: StringIO stringa testo memoria file in memoria io csv da stringa
concetto: foglio.csv-stringa
livello: medio
vedi: excel.py-csv-da-stringa

```python
import io

import pandas as pd

testo = 'nome,minuti\nAnna,12\nMarco,4\n'
df = pd.read_csv(io.StringIO(testo))
print(df['minuti'].tolist())
```

```uscita
[12, 4]
```

## Scegliere i tipi in lettura {#csv-dtype}
sintassi: pd.read_csv(percorso, dtype={'colonna': tipo})
cosa: `dtype` forza il tipo di una colonna: serve per conservare gli zeri iniziali di CAP e codici.
cerca: dtype zeri iniziali cap codice stringa tipo colonna leading zeros forzare tipo
concetto: foglio.csv-tipi
livello: base
vedi: excel.py-csv-tipi, excel.trappole-numeri-testo

```python
import io

import pandas as pd

testo = 'nome,cap\nAnna,00100\nMarco,20121\n'
perso = pd.read_csv(io.StringIO(testo))
intatto = pd.read_csv(io.StringIO(testo), dtype={'cap': str})
print(perso['cap'].tolist(), intatto['cap'].tolist())
```

```uscita
[100, 20121] ['00100', '20121']
```

## Convertire le date mentre leggi un CSV {#csv-parse-dates}
sintassi: pd.read_csv(percorso, parse_dates=['colonna'], date_format='%d/%m/%Y')
cosa: Le colonne indicate diventano `datetime64`; `date_format` dice come sono scritte, per evitare errori giorno/mese.
cerca: parse_dates date_format dayfirst datetime date lettura data nascita formato giorno mese
livello: base
vedi: excel.py-csv-data-italiana, pandas.data-to-datetime

```python
import pandas as pd

df = pd.read_csv('rubrica.csv', parse_dates=['nato'])
print(df['nato'].dtype)
print(df.loc[0, 'nato'].year, df['nato'].isna().sum())
```

```uscita
datetime64[us]
1990 1
```

## Leggere un CSV con una colonna come indice {#csv-index-col}
sintassi: pd.read_csv(percorso, index_col='colonna')
cosa: La colonna indicata diventa l’indice delle righe, così si legge con `df.loc[valore]`.
cerca: index_col indice chiave primaria colonna come indice etichette righe id
livello: medio
vedi: pandas.indice-set

```python
import pandas as pd

df = pd.read_csv('rubrica.csv', index_col='id')
print(df.loc[3, 'nome'], df.index.name)
```

```uscita
Giulia id
```

## Dire quali valori sono mancanti {#csv-na-values}
sintassi: pd.read_csv(percorso, na_values=[…], keep_default_na=True)
cosa: Oltre a campo vuoto, `NA` e `NaN`, puoi dichiarare mancanti altri simboli come `-` o `n.d.`.
cerca: na_values valori mancanti nan null trattino n.d. keep_default_na segnaposto
livello: medio

```python
import io

import pandas as pd

testo = 'nome,citta\nAnna,Roma\nSara,n.d.\nPaolo,\n'
df = pd.read_csv(io.StringIO(testo), na_values=['n.d.'])
print(df['citta'].isna().tolist())
```

```uscita
[False, True, True]
```

## Leggere booleani scritti a parole {#csv-true-values}
sintassi: pd.read_csv(percorso, true_values=['vero'], false_values=['falso'])
cosa: Trasforma parole come `vero` e `falso` (o `sì` e `no`) in veri booleani, a patto che la colonna contenga solo quelle.
cerca: true_values false_values booleani vero falso sì no bool convertire
livello: avanzato

```python
import pandas as pd

df = pd.read_csv('rubrica.csv', true_values=['vero'], false_values=['falso'])
print(df['preferito'].dtype, df['preferito'].sum())
```

```uscita
bool 3
```

## Saltare righe e leggerne poche {#csv-skiprows-nrows}
sintassi: pd.read_csv(percorso, skiprows=n, nrows=n, skipfooter=n)
cosa: `skiprows` salta le prime righe (titoli, note), `nrows` ne legge poche, `skipfooter` scarta le ultime.
cerca: skiprows nrows skipfooter saltare righe intestazione extra leggere prime righe totale finale
livello: medio

```python
import io

import pandas as pd

testo = 'Rubrica di prova\nnome,minuti\nAnna,12\nMarco,4\nTotale,16\n'
df = pd.read_csv(io.StringIO(testo), skiprows=1, skipfooter=1, engine='python')
print(df['nome'].tolist())
print(len(pd.read_csv('rubrica.csv', nrows=3)))
```

```uscita
['Anna', 'Marco']
3
```

## Leggere un CSV grande a pezzi {#csv-chunksize}
sintassi: for pezzo in pd.read_csv(percorso, chunksize=n): …
cosa: Con `chunksize` la lettura restituisce DataFrame di `n` righe alla volta: elabori file più grandi della memoria.
cerca: chunksize iteratore file grande memoria a blocchi streaming flusso pezzi
concetto: foglio.csv-flusso
livello: avanzato

```python
import pandas as pd

totale = 0
for pezzo in pd.read_csv('rubrica.csv', chunksize=3):
    totale += len(pezzo)
    print(len(pezzo), pezzo['nome'].iloc[0])
print(totale)
```

```uscita
3 Anna
3 Luca
2 Elena
8
```

## Leggere un file con un’altra codifica {#csv-encoding}
sintassi: pd.read_csv(percorso, encoding='cp1252')
cosa: Un file salvato da vecchi programmi Windows non è UTF-8: indica `cp1252` o `latin-1` per evitare `UnicodeDecodeError`.
cerca: encoding cp1252 latin-1 iso-8859-1 UnicodeDecodeError accenti caratteri strani codifica
livello: medio
vedi: excel.trappole-codifiche

```python
import pandas as pd

with open('vecchio.csv', 'w', encoding='cp1252') as f:
    f.write('nome,citta\nNiccolò,Forlì\n')

df = pd.read_csv('vecchio.csv', encoding='cp1252')
print(df.loc[0].tolist())
```

```uscita
['Niccolò', 'Forlì']
```

## Scrivere un file CSV {#csv-scrivi}
sintassi: df.to_csv(percorso, index=False, columns=[…])
cosa: Salva la tabella in CSV; `index=False` evita la colonna in più con i numeri di riga.
cerca: to_csv salvare esportare csv scrivere file index false colonne
concetto: foglio.csv-scrivi
livello: base
vedi: excel.py-csv-writer, pandas.csv-aggiungi

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
df.head(2).to_csv('copia.csv', index=False, columns=['nome', 'citta'])
print(open('copia.csv').read())
```

```uscita
nome,citta
Anna,Roma
Marco,Milano

```

## Ottenere il CSV come testo {#csv-to-csv-testo}
sintassi: df.to_csv(index=False)
cosa: Senza percorso, `to_csv` restituisce il CSV come testo, utile per stamparlo o per inviarlo.
cerca: to_csv stringa testo senza file csv in memoria restituire string lineterminator
livello: base

Su Windows la fine riga predefinita è `\r\n`: con `lineterminator='\n'` il testo è uguale ovunque.

```python
import pandas as pd

df = pd.DataFrame({'nome': ['Anna', 'Marco'], 'minuti': [12, 4]})
testo = df.to_csv(index=False, lineterminator='\n')
print(repr(testo))
```

```uscita
'nome,minuti\nAnna,12\nMarco,4\n'
```

## Scrivere un CSV per Excel italiano {#csv-excel-scrivi}
sintassi: df.to_csv(percorso, sep=';', decimal=',', encoding='utf-8-sig', index=False)
cosa: Excel italiano apre bene un CSV con `;`, virgola decimale e BOM UTF-8, così gli accenti restano giusti.
cerca: excel italiano scrivere csv bom utf-8-sig punto e virgola decimal date_format esportare
concetto: foglio.csv-excel-scrivi
livello: base
vedi: excel.py-csv-excel-scrivi

```python
import pandas as pd

df = pd.DataFrame({'nome': ['Elisabetta'], 'importo': [12.5], 'giorno': pd.to_datetime(['2027-05-03'])})
df.to_csv('per-excel.csv', sep=';', decimal=',', encoding='utf-8-sig',
          index=False, date_format='%d/%m/%Y')
byte = open('per-excel.csv', 'rb').read()
print(byte[:3], byte[3:].decode('utf-8').splitlines()[1])
```

```uscita
b'\xef\xbb\xbf' Elisabetta;12,5;03/05/2027
```

## Aggiungere righe a un CSV esistente {#csv-aggiungi}
sintassi: df.to_csv(percorso, mode='a', header=False, index=False)
cosa: Con `mode='a'` le righe vanno in coda al file invece di sostituirlo; `header=False` evita di ripetere l’intestazione.
cerca: append aggiungere righe accodare csv esistente mode a to_csv non sovrascrivere log
concetto: foglio.csv-aggiungi
livello: medio
vedi: pandas.csv-scrivi, pandas.riga-aggiungi

Se l’ultima riga del file non finisce con un a capo, la nuova riga si attacca alla precedente.

```python
import pandas as pd

pd.DataFrame({'nome': ['Anna'], 'minuti': [12]}).to_csv('chiamate.csv', index=False)
nuove = pd.DataFrame({'nome': ['Giulia'], 'minuti': [25]})
nuove.to_csv('chiamate.csv', mode='a', header=False, index=False)
print(pd.read_csv('chiamate.csv')['nome'].tolist())
```

```uscita
['Anna', 'Giulia']
```

## Leggere più file CSV in una sola tabella {#csv-piu-file}
sintassi: pd.concat(pd.read_csv(f) for f in Path('.').glob('*.csv'), ignore_index=True)
cosa: `glob` elenca i file della cartella; ognuno si legge, si segna da quale file viene e `concat` li incolla uno sotto l’altro.
cerca: glob cartella concat unire csv tutti i file pathlib mensili insieme
livello: medio
vedi: pandas.unisci-concat

`sorted` rende l’ordine stabile: `glob` non garantisce nessun ordine.

```python
from pathlib import Path

import pandas as pd

for mese, minuti in [('01', [5, 7]), ('02', [3])]:
    pd.DataFrame({'minuti': minuti}).to_csv(f'mese-{mese}.csv', index=False)

file = sorted(Path('.').glob('mese-*.csv'))
tutti = pd.concat((pd.read_csv(f).assign(origine=f.stem) for f in file), ignore_index=True)
print(tutti.values.tolist())
```

```uscita
[[5, 'mese-01'], [7, 'mese-01'], [3, 'mese-02']]
```
