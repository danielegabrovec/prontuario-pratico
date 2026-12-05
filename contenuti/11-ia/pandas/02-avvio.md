---
argomento: avvio
titolo: Avvio: Series, DataFrame e primo sguardo
intro: Importare pandas, creare una Series o un DataFrame e guardare una tabella: righe, forma, tipi e statistiche.
---

## Importare pandas {#avvio-import}
sintassi: import pandas as pd
cosa: Il pacchetto si chiama `pandas`; per convenzione si importa con l’abbreviazione `pd`.
cerca: import pip install ModuleNotFoundError alias pd libreria
concetto: dati.importa
livello: base
vedi: numpy.avvio-import

Se vedi `ModuleNotFoundError: No module named 'pandas'`, installalo con `pip install pandas` nell’ambiente attivo.

```python
import pandas as pd

tabella = pd.DataFrame({'nome': ['Anna', 'Marco']})
print(type(tabella).__name__, tabella.shape)
```

```uscita
DataFrame (2, 1)
```

## Vedere la versione di pandas {#avvio-versione}
sintassi: pd.__version__
cosa: Restituisce il numero di versione installato, come testo.
cerca: version installata numero release controllare aggiornare
livello: base
uscita: varia

```python
import pandas as pd

print(pd.__version__)
print(int(pd.__version__.split('.')[0]) >= 3)
```

## Creare una Series {#serie-crea}
sintassi: pd.Series(dati, index=etichette, name=nome)
cosa: Una Series è una colonna di valori dello stesso tipo, con un’etichetta (indice) per ogni valore.
cerca: serie colonna vettore etichette index name creare nuova
concetto: dati.crea-da-lista
livello: base

```python
import pandas as pd

minuti = pd.Series([12, 4, 7], index=['Anna', 'Marco', 'Giulia'], name='minuti')
print(minuti)
print(minuti['Marco'])
```

```uscita
Anna      12
Marco      4
Giulia     7
Name: minuti, dtype: int64
4
```

## Creare un DataFrame da un dizionario {#df-da-dizionario}
sintassi: pd.DataFrame({'colonna': valori, …})
cosa: Ogni chiave del dizionario diventa una colonna; le liste devono avere la stessa lunghezza.
cerca: DataFrame dict dizionario di liste colonne creare tabella from_dict costruire
concetto: dati.tabella-crea
livello: base

```python
import pandas as pd

contatti = pd.DataFrame({
    'nome': ['Anna', 'Marco', 'Giulia'],
    'citta': ['Roma', 'Milano', 'Torino'],
})
print(contatti)
```

```uscita
     nome   citta
0    Anna    Roma
1   Marco  Milano
2  Giulia  Torino
```

## Creare un DataFrame da una lista di record {#df-da-record}
sintassi: pd.DataFrame([{'colonna': valore, …}, …])
cosa: Una lista di dizionari dà una riga per dizionario; le chiavi mancanti diventano `NaN`.
cerca: records lista di dizionari json from_records riga per riga NaN chiavi
livello: base

```python
import pandas as pd

record = [
    {'nome': 'Anna', 'citta': 'Roma'},
    {'nome': 'Sara'},
]
print(pd.DataFrame(record))
```

```uscita
   nome citta
0  Anna  Roma
1  Sara   NaN
```

## Creare un DataFrame da liste e colonne {#df-da-liste}
sintassi: pd.DataFrame(righe, columns=[nomi])
cosa: Con una lista di liste (o tuple) si danno i nomi delle colonne con `columns`.
cerca: lista di liste tuple righe columns nomi colonne numpy array matrice creare
livello: base

```python
import pandas as pd

righe = [('Anna', 12), ('Marco', 4), ('Giulia', 25)]
chiamate = pd.DataFrame(righe, columns=['nome', 'minuti'])
print(chiamate)
```

```uscita
     nome  minuti
0    Anna      12
1   Marco       4
2  Giulia      25
```

## Dare un indice personalizzato {#df-indice-crea}
sintassi: pd.DataFrame(dati, index=etichette)
cosa: L’indice sono le etichette delle righe; se non lo dai, pandas numera le righe da 0.
cerca: index etichette righe indice personalizzato RangeIndex nomi di riga
livello: medio

```python
import pandas as pd

tabella = pd.DataFrame({'citta': ['Roma', 'Milano']}, index=['Anna', 'Marco'])
print(tabella)
print(tabella.loc['Marco', 'citta'])
```

```uscita
        citta
Anna     Roma
Marco  Milano
Milano
```

## Vedere le prime o le ultime righe {#df-head}
sintassi: df.head(n) · df.tail(n)
cosa: `head` mostra le prime `n` righe (5 se non lo dici), `tail` le ultime.
cerca: prime righe ultime righe anteprima head tail anteprima dati guardare
concetto: dati.primi-righe
livello: base

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
print(df[['nome', 'citta']].head(3))
print(df[['nome', 'citta']].tail(2))
```

```uscita
     nome   citta
0    Anna    Roma
1   Marco  Milano
2  Giulia  Torino
     nome    citta
6   Elena  Bologna
7  Davide     Roma
```

## Conoscere la forma di una tabella {#df-shape}
sintassi: df.shape · len(df) · df.size
cosa: `shape` è la coppia (righe, colonne); `len(df)` conta le righe; `size` è righe per colonne.
cerca: dimensioni quante righe quante colonne numero righe len shape size ndim
concetto: dati.forma
livello: base

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
print(df.shape, len(df), df.size)
```

```uscita
(8, 9) 8 72
```

## Leggere i tipi delle colonne {#df-dtypes}
sintassi: df.dtypes
cosa: Mostra il tipo di ogni colonna. In pandas 3 i testi hanno tipo `str`, i numeri interi `int64`, i decimali `float64`.
cerca: dtype tipi colonne str object int64 float64 bool datetime64 category
concetto: dati.tipo
livello: base
vedi: pandas.col-astype, numpy.dtype-astype

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
print(df[['id', 'nome', 'nato']].dtypes)
```

```uscita
id      int64
nome      str
nato      str
dtype: object
```

## Riassumere una tabella con info {#df-info}
sintassi: df.info()
cosa: Stampa righe, colonne, tipo e numero di valori non nulli per ogni colonna: il modo più rapido per vedere i buchi.
cerca: info non-null conteggio valori presenti memoria riepilogo struttura colonne
livello: base
vedi: pandas.mancanti-conta, pandas.df-dtypes

```python
import pandas as pd

df = pd.read_csv('rubrica.csv', usecols=['id', 'nome', 'citta'])
df.info(memory_usage=False)
```

```uscita
<class 'pandas.DataFrame'>
RangeIndex: 8 entries, 0 to 7
Data columns (total 3 columns):
 #   Column  Non-Null Count  Dtype
---  ------  --------------  -----
 0   id      8 non-null      int64
 1   nome    8 non-null      str  
 2   citta   7 non-null      str  
dtypes: int64(1), str(2)
```

## Calcolare le statistiche con describe {#df-describe}
sintassi: df.describe(include=…)
cosa: Per le colonne numeriche dà conteggio, media, deviazione, minimo, quartili e massimo; con `include='all'` anche i testi.
cerca: statistiche descrittive media mediana quartili std min max riepilogo numerico summary percentili
concetto: dati.statistiche
livello: base

```python
import pandas as pd

chiamate = pd.DataFrame({'minuti': [12, 4, 7, 25, 3, 18, 9]})
print(chiamate.describe().round(2))
```

```uscita
       minuti
count    7.00
mean    11.14
std      7.95
min      3.00
25%      5.50
50%      9.00
75%     15.00
max     25.00
```

## Leggere nomi delle colonne e indice {#df-columns-index}
sintassi: df.columns · df.index
cosa: `columns` contiene i nomi delle colonne, `index` le etichette delle righe; entrambi si possono trasformare in lista.
cerca: nomi colonne elenco colonne lista columns index etichette intestazione header
livello: base

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
print(list(df.columns))
print(df.index)
```

```uscita
['id', 'nome', 'cognome', 'telefono', 'email', 'citta', 'gruppo', 'preferito', 'nato']
RangeIndex(start=0, stop=8, step=1)
```

## Estrarre righe a caso {#df-sample}
sintassi: df.sample(n=…, frac=…, random_state=seme)
cosa: Restituisce un campione casuale; con `random_state` il risultato è ripetibile.
cerca: campione casuale random sample mescolare shuffle frac seme riproducibile
livello: medio

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
print(df.sample(n=3, random_state=1)['nome'].tolist())
print(len(df.sample(frac=0.5, random_state=1)))
```

```uscita
['Davide', 'Giulia', 'Marco']
4
```

## Mostrare tutte le colonne di una tabella larga {#df-stampa-larga}
sintassi: pd.set_option('display.max_columns', None) · df.to_string()
cosa: Con tante colonne pandas ne nasconde alcune al centro con «…»; `to_string()` o l’opzione le mostra tutte.
cerca: display max_columns width tabella larga puntini ellissi to_string set_option stampa completa
livello: medio

```python
import pandas as pd

df = pd.read_csv('rubrica.csv').head(2)
print(df.to_string())
pd.set_option('display.width', 200)
pd.set_option('display.max_columns', None)
print(df.shape)
```

```uscita
   id   nome  cognome      telefono              email   citta    gruppo preferito        nato
0   1   Anna  Bianchi  333 000 0101   anna@example.com    Roma  Famiglia      vero  1990-05-12
1   2  Marco    Conti  333 000 0102  marco@example.com  Milano    Lavoro     falso  1985-11-03
(2, 9)
```

## Contare i valori distinti di una colonna {#df-unique}
sintassi: s.unique() · s.nunique()
cosa: `unique` elenca i valori distinti (con `NaN` se c’è), `nunique` li conta ignorando i mancanti.
cerca: distinti unici valori univoci nunique unique distinct quanti valori diversi
concetto: dati.valori-distinti
livello: base
vedi: pandas.raggr-value-counts, numpy.agg-unique

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
print(df['citta'].unique().tolist())
print(df['citta'].nunique())
```

```uscita
['Roma', 'Milano', 'Torino', nan, 'Napoli', 'Bologna']
5
```

## Convertire una tabella in dizionario o in lista {#df-to-dict}
sintassi: df.to_dict(orient='records') · df.values.tolist() · s.tolist()
cosa: `orient='records'` dà una lista di dizionari, uno per riga; `tolist()` trasforma una colonna in lista.
cerca: to_dict records lista di dizionari tolist to_numpy convertire json python liste
livello: medio

```python
import pandas as pd

df = pd.DataFrame({'nome': ['Anna', 'Marco'], 'minuti': [12, 4]})
print(df.to_dict(orient='records'))
print(df['minuti'].tolist(), df.to_numpy().tolist())
```

```uscita
[{'nome': 'Anna', 'minuti': 12}, {'nome': 'Marco', 'minuti': 4}]
[12, 4] [['Anna', 12], ['Marco', 4]]
```

## Copiare una tabella {#df-copy}
sintassi: df.copy()
cosa: Crea una copia indipendente. In pandas 3 ogni sotto-tabella si comporta già come una copia, ma `copy()` rende l’intenzione esplicita.
cerca: copia deep copy duplicare tabella indipendente copy-on-write riferimento
concetto: dati.copia
livello: base
vedi: pandas.trappola-copy, numpy.crea-copia

```python
import pandas as pd

a = pd.DataFrame({'x': [1, 2]})
b = a.copy()
b.loc[0, 'x'] = 99
print(a['x'].tolist(), b['x'].tolist())
```

```uscita
[1, 2] [99, 2]
```
