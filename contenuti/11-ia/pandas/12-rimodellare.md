---
argomento: rimodellare
titolo: Rimodellare: pivot, melt e tabelle incrociate
intro: Cambiare la forma di una tabella: da lunga a larga e viceversa, con pivot_table, melt, unstack, crosstab ed explode.
---

## Creare una tabella pivot con aggregazione {#pivot-table}
sintassi: df.pivot_table(index='riga', columns='colonna', values='valore', aggfunc='sum')
cosa: Mette i valori di una colonna come righe, quelli di un’altra come colonne e aggrega i numeri nelle celle: una tabella incrociata alla Excel.
cerca: pivot_table tabella pivot excel incrociata aggfunc index columns values riepilogo righe colonne
concetto: dati.pivot
livello: medio
vedi: pandas.pivot-margini, pandas.crosstab, pandas.melt

```python
import pandas as pd

chiamate = pd.read_excel('rubrica.xlsx', sheet_name='Chiamate', skipfooter=1)
chiamate['mese'] = chiamate['giorno'].dt.strftime('%m')
tabella = chiamate.pivot_table(index='contatto', columns='mese',
                               values='minuti', aggfunc='sum', fill_value=0)
print(tabella.columns.tolist())
print(tabella.loc['Anna Bianchi'].tolist(), tabella.shape)
```

```uscita
['05', '06', '07']
[12, 7, 0] (5, 3)
```

## Aggiungere i totali a una pivot {#pivot-margini}
sintassi: df.pivot_table(…, margins=True, margins_name='Totale')
cosa: `margins=True` aggiunge una riga e una colonna con i totali; `margins_name` ne sceglie il nome.
cerca: margins totali righe colonne totale generale pivot_table margins_name somme finali
livello: medio

```python
import pandas as pd

chiamate = pd.read_excel('rubrica.xlsx', sheet_name='Chiamate', skipfooter=1)
chiamate['mese'] = chiamate['giorno'].dt.strftime('%m')
tabella = chiamate.pivot_table(index='contatto', columns='mese', values='minuti',
                               aggfunc='sum', fill_value=0, margins=True,
                               margins_name='Totale')
print(tabella.loc['Totale'].tolist())
```

```uscita
[16, 35, 27, 78]
```

## Allargare una tabella senza aggregare {#pivot-semplice}
sintassi: df.pivot(index='riga', columns='colonna', values='valore')
cosa: Come `pivot_table` ma senza calcoli: ogni coppia riga-colonna deve comparire una volta sola, altrimenti arriva un `ValueError`.
cerca: pivot largo wide long to wide index columns values duplicati ValueError reshape
livello: avanzato

```python
import pandas as pd

lungo = pd.DataFrame({
    'contatto': ['Anna', 'Anna', 'Marco', 'Marco'],
    'mese': ['maggio', 'giugno', 'maggio', 'giugno'],
    'minuti': [12, 7, 4, 18],
})
largo = lungo.pivot(index='contatto', columns='mese', values='minuti')
print(largo.columns.tolist())
print(largo.loc['Marco', 'giugno'])
```

```uscita
['giugno', 'maggio']
18
```

## Trasformare colonne in righe con melt {#melt}
sintassi: df.melt(id_vars=[…], value_vars=[…], var_name='…', value_name='…')
cosa: L’operazione inversa del pivot: le colonne di misure diventano righe con una colonna per il nome e una per il valore.
cerca: melt largo lungo unpivot wide long colonne in righe id_vars tidy
concetto: dati.melt
livello: medio

```python
import pandas as pd

largo = pd.DataFrame({'contatto': ['Anna', 'Marco'], 'maggio': [12, 4], 'giugno': [7, 18]})
lungo = largo.melt(id_vars='contatto', var_name='mese', value_name='minuti')
print(lungo.shape, lungo.columns.tolist())
print(lungo.values.tolist())
```

```uscita
(4, 3) ['contatto', 'mese', 'minuti']
[['Anna', 'maggio', 12], ['Marco', 'maggio', 4], ['Anna', 'giugno', 7], ['Marco', 'giugno', 18]]
```

## Spostare un livello dell’indice con unstack {#unstack}
sintassi: s.unstack(livello) · df.stack()
cosa: Un risultato di `groupby` con due chiavi ha un indice a due livelli: `unstack` porta il secondo livello nelle colonne, `stack` fa il contrario.
cerca: unstack stack indice multilivello multiindex livello colonne righe groupby due chiavi
livello: avanzato

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
conteggio = df.groupby(['gruppo', 'preferito']).size()
largo = conteggio.unstack(fill_value=0)
print(largo.columns.tolist())
print(largo.loc['Amici'].tolist())
print(largo.stack().shape)
```

```uscita
['falso', 'vero']
[2, 1]
(6,)
```

## Contare le combinazioni di due colonne {#crosstab}
sintassi: pd.crosstab(righe, colonne, normalize=False, margins=False)
cosa: Una tabella di contingenza: conta quante righe hanno ogni coppia di valori. Con `normalize='index'` mostra le quote per riga.
cerca: crosstab contingenza tabella incrociata frequenze due variabili conteggio combinazioni normalize
livello: medio

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
incrocio = pd.crosstab(df['gruppo'], df['preferito'])
print(incrocio.to_dict('index'))
quote = pd.crosstab(df['gruppo'], df['preferito'], normalize='index').round(2)
print(quote.loc['Famiglia'].tolist())
```

```uscita
{'Amici': {'falso': 2, 'vero': 1}, 'Famiglia': {'falso': 0, 'vero': 2}, 'Lavoro': {'falso': 2, 'vero': 0}}
[0.0, 1.0]
```

## Scambiare righe e colonne {#trasponi}
sintassi: df.T · df.transpose()
cosa: Ribalta la tabella: le righe diventano colonne. Utile per leggere una riga larga come elenco verticale.
cerca: trasposta transpose T ruotare righe colonne ribaltare scambiare assi
concetto: dati.trasponi
livello: base
vedi: numpy.forma-trasponi

```python
import pandas as pd

df = pd.read_csv('rubrica.csv', usecols=['nome', 'citta', 'gruppo']).head(2)
print(df.T.shape)
print(df.iloc[0].to_dict())
```

```uscita
(3, 2)
{'nome': 'Anna', 'citta': 'Roma', 'gruppo': 'Famiglia'}
```

## Trasformare una lista in una riga per elemento {#explode}
sintassi: df.explode('colonna')
cosa: Quando una cella contiene una lista, `explode` crea una riga per ogni elemento, ripetendo gli altri valori.
cerca: explode lista in cella una riga per elemento espandere tag unnest
livello: medio
vedi: pandas.testo-split

```python
import pandas as pd

df = pd.DataFrame({'nome': ['Anna', 'Marco'], 'tag': ['famiglia,amici', 'lavoro']})
df['tag'] = df['tag'].str.split(',')
lungo = df.explode('tag', ignore_index=True)
print(lungo.values.tolist())
```

```uscita
[['Anna', 'famiglia'], ['Anna', 'amici'], ['Marco', 'lavoro']]
```
