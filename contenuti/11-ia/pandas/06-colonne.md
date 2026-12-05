---
argomento: colonne
titolo: Colonne: aggiungere, rinominare, convertire
intro: Creare colonne nuove, rinominarle, toglierle e cambiarne il tipo; categorie, fasce e colonne dummy.
---

## Aggiungere una colonna {#col-aggiungi}
sintassi: df['nuova'] = valore | serie | lista
cosa: Assegnando a un nome nuovo si crea la colonna: un valore solo viene ripetuto, una lista deve avere una voce per riga.
cerca: nuova colonna aggiungere creare assegnare costante lista add column
livello: base

```python
import pandas as pd

df = pd.read_csv('rubrica.csv', usecols=['nome', 'citta'])
df['paese'] = 'Italia'
df['posizione'] = range(1, len(df) + 1)
print(df.head(2).values.tolist())
```

```uscita
[['Anna', 'Roma', 'Italia', 1], ['Marco', 'Milano', 'Italia', 2]]
```

## Calcolare una colonna da altre {#col-calcola}
sintassi: df['totale'] = df['a'] * df['b']
cosa: Le operazioni tra colonne agiscono riga per riga, senza cicli: somma, prodotto, divisione, confronti.
cerca: calcolo colonna aritmetica operazioni vettoriali formula somma prodotto derivata
concetto: dati.aritmetica
livello: base

```python
import pandas as pd

ordini = pd.DataFrame({'quantita': [2, 5, 3], 'prezzo': [1.5, 2.0, 4.0]})
ordini['totale'] = ordini['quantita'] * ordini['prezzo']
ordini['con_iva'] = (ordini['totale'] * 1.22).round(2)
print(ordini['totale'].tolist(), ordini['con_iva'].tolist())
```

```uscita
[3.0, 10.0, 12.0] [3.66, 12.2, 14.64]
```

## Aggiungere colonne con assign {#col-assign}
sintassi: df.assign(nuova=valore, altra=lambda d: …)
cosa: Restituisce una nuova tabella con le colonne aggiunte, senza modificare l’originale: adatta alle catene di metodi.
cerca: assign lambda catena method chaining nuova colonna senza modificare immutabile pipeline
livello: medio

```python
import pandas as pd

df = pd.read_csv('rubrica.csv', usecols=['nome', 'cognome'])
completo = df.assign(
    nome_completo=lambda d: d['nome'] + ' ' + d['cognome'],
    iniziali=lambda d: d['nome'].str[0] + d['cognome'].str[0],
)
print(completo.columns.tolist(), df.columns.tolist())
print(completo.loc[0, 'nome_completo'], completo.loc[0, 'iniziali'])
```

```uscita
['nome', 'cognome', 'nome_completo', 'iniziali'] ['nome', 'cognome']
Anna Bianchi AB
```

## Inserire una colonna in una posizione {#col-insert}
sintassi: df.insert(posizione, 'nome', valori)
cosa: `insert` mette la colonna dove vuoi invece che in fondo; modifica la tabella sul posto e restituisce `None`.
cerca: insert posizione colonna in mezzo inizio ordine colonne aggiungere prima
livello: medio

```python
import pandas as pd

df = pd.DataFrame({'nome': ['Anna', 'Marco'], 'citta': ['Roma', 'Milano']})
df.insert(1, 'cognome', ['Bianchi', 'Conti'])
print(df.columns.tolist())
```

```uscita
['nome', 'cognome', 'citta']
```

## Rinominare alcune colonne {#col-rinomina}
sintassi: df.rename(columns={'vecchio': 'nuovo'})
cosa: Restituisce una tabella con i nomi cambiati; i nomi non presenti nel dizionario restano uguali.
cerca: rename rinominare colonne cambiare nome intestazione columns dizionario
concetto: dati.rinomina
livello: base

```python
import pandas as pd

df = pd.read_csv('rubrica.csv', usecols=['nome', 'citta'])
df = df.rename(columns={'nome': 'Nome', 'citta': 'Città'})
print(df.columns.tolist())
```

```uscita
['Nome', 'Città']
```

## Rinominare tutte le colonne con una regola {#col-rinomina-tutte}
sintassi: df.columns = df.columns.str.lower().str.replace(' ', '_')
cosa: Le colonne sono un indice di testi: con `.str` puoi pulire tutti i nomi in una volta sola.
cerca: nomi colonne minuscolo maiuscolo spazi underscore snake_case pulire intestazioni strip
livello: medio

```python
import pandas as pd

df = pd.DataFrame({'Nome Completo': ['Anna Bianchi'], ' Città ': ['Roma']})
df.columns = df.columns.str.strip().str.lower().str.replace(' ', '_')
print(df.columns.tolist())
```

```uscita
['nome_completo', 'città']
```

## Togliere colonne {#col-drop}
sintassi: df.drop(columns=['colonna', …])
cosa: Restituisce la tabella senza le colonne indicate. Un nome inesistente dà `KeyError`, salvo `errors='ignore'`.
cerca: drop togliere eliminare rimuovere colonne cancellare KeyError errors ignore
concetto: dati.togli-colonna
livello: base

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
corta = df.drop(columns=['telefono', 'email', 'nato'])
print(corta.columns.tolist())
print(df.drop(columns=['non_esiste'], errors='ignore').shape)
```

```uscita
['id', 'nome', 'cognome', 'citta', 'gruppo', 'preferito']
(8, 9)
```

## Riordinare le colonne {#col-riordina}
sintassi: df[['colonna', 'colonna', …]]
cosa: Indicando i nomi nell’ordine voluto ottieni le colonne riordinate; quelle non nominate spariscono.
cerca: riordinare ordine colonne spostare prima ultima reindex columns elenco
livello: base

```python
import pandas as pd

df = pd.read_csv('rubrica.csv', usecols=['id', 'nome', 'citta'])
cambio = df[['citta', 'nome', 'id']]
print(cambio.columns.tolist())
ultime = ['id'] + [c for c in df.columns if c != 'id']
print(df[ultime].columns.tolist())
```

```uscita
['citta', 'nome', 'id']
['id', 'nome', 'citta']
```

## Convertire il tipo di una colonna {#col-astype}
sintassi: s.astype(tipo) · df.astype({'colonna': tipo})
cosa: Converte i valori in un altro tipo (`int`, `float`, `str`, `bool`, `'category'`). Fallisce se un valore non è convertibile.
cerca: astype cast convertire tipo int float str intero decimale testo ValueError
concetto: dati.converti-tipo
livello: base

```python
import pandas as pd

df = pd.DataFrame({'id': ['1', '2', '3'], 'peso': [60, 72, 55]})
df = df.astype({'id': int, 'peso': float})
print(df.dtypes.astype(str).to_dict())
print(df['peso'].astype(str).tolist())
```

```uscita
{'id': 'int64', 'peso': 'float64'}
['60.0', '72.0', '55.0']
```

## Convertire testi in numeri senza errori {#col-to-numeric}
sintassi: pd.to_numeric(serie, errors='coerce')
cosa: Con `errors='coerce'` i valori che non sono numeri diventano `NaN` invece di fermare il programma.
cerca: to_numeric coerce numeri da testo convertire errori non numerico NaN pulire colonna
livello: base
vedi: pandas.col-astype

```python
import pandas as pd

testo = pd.Series(['12', '4', 'n.d.', '7'])
numeri = pd.to_numeric(testo, errors='coerce')
print(numeri.tolist(), numeri.dtype)
```

```uscita
[12.0, 4.0, nan, 7.0] float64
```

## Trasformare «vero» e «falso» in booleani {#col-booleano}
sintassi: s.map({'vero': True, 'falso': False})
cosa: `map` con un dizionario traduce i valori; quelli non presenti nel dizionario diventano `NaN`.
cerca: booleano bool vero falso sì no map traduzione convertire true false
livello: medio

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
df['preferito'] = df['preferito'].map({'vero': True, 'falso': False})
print(df['preferito'].dtype, df['preferito'].sum())
```

```uscita
bool 3
```

## Usare il tipo category {#col-category}
sintassi: s.astype('category') · s.cat.categories
cosa: Per colonne con pochi valori ripetuti (città, gruppi) `category` consuma meno memoria e permette un ordine proprio.
cerca: category categoria categorical memoria cat.categories ordinato ordered pochi valori ripetuti
livello: medio

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
gruppo = df['gruppo'].astype('category')
print(gruppo.cat.categories.tolist(), gruppo.dtype)
ordine = pd.CategoricalDtype(['Lavoro', 'Amici', 'Famiglia'], ordered=True)
print(df['gruppo'].astype(ordine).max())
```

```uscita
['Amici', 'Famiglia', 'Lavoro'] category
Famiglia
```

## Usare tipi che ammettono i mancanti {#col-tipi-nullable}
sintassi: s.astype('Int64') · 'string' · 'boolean'
cosa: I tipi con l’iniziale maiuscola tengono gli interi (e i booleani) anche con valori mancanti, che diventano `<NA>`.
cerca: Int64 nullable boolean string NA intero con mancanti convert_dtypes pd.NA
livello: avanzato

```python
import pandas as pd

gruppo_id = pd.Series([1, 3, None, 2])
print(gruppo_id.dtype)
intero = gruppo_id.astype('Int64')
print(intero.tolist(), intero.isna().sum())
print(pd.Series([1, None, 3]).convert_dtypes().dtype)
```

```uscita
float64
[1, 3, <NA>, 2] 1
Int64
```

## Dividere un numero in fasce {#col-cut}
sintassi: pd.cut(serie, bins=[…], labels=[…], right=True)
cosa: Assegna ogni valore a una fascia; con `labels` dai un nome alle fasce, con `right=False` gli estremi destri sono esclusi.
cerca: cut fasce intervalli bins scaglioni classi età gruppi di età discretizzare labels
livello: medio
vedi: pandas.col-qcut, numpy.ord-digitize

```python
import pandas as pd

df = pd.read_csv('rubrica.csv', parse_dates=['nato'])
eta = 2027 - df['nato'].dt.year
fascia = pd.cut(eta, bins=[0, 30, 50, 120], labels=['giovane', 'adulto', 'senior'])
print(fascia.tolist())
```

```uscita
['adulto', 'adulto', 'giovane', 'adulto', nan, 'senior', 'giovane', 'adulto']
```

## Dividere in gruppi di uguale numerosità {#col-qcut}
sintassi: pd.qcut(serie, q=4, labels=…)
cosa: Come `cut` ma i limiti sono i quantili: ogni fascia contiene più o meno lo stesso numero di righe.
cerca: qcut quantili quartili terzili percentili gruppi uguali decili classifica fasce
livello: avanzato

```python
import pandas as pd

minuti = pd.Series([12, 4, 7, 25, 3, 18, 9, 5])
gruppi = pd.qcut(minuti, q=2, labels=['basso', 'alto'])
print(gruppi.value_counts().to_dict())
```

```uscita
{'basso': 4, 'alto': 4}
```

## Trasformare una colonna in colonne 0/1 {#col-dummies}
sintassi: pd.get_dummies(df['colonna'], dtype=int)
cosa: Crea una colonna per ogni valore distinto, con 1 dove la riga ha quel valore (codifica one-hot).
cerca: get_dummies one-hot dummy variabili indicatore codifica categorie colonne 0 1 prefix
concetto: dati.one-hot
livello: medio

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
dummies = pd.get_dummies(df['gruppo'], prefix='gruppo', dtype=int)
print(dummies.columns.tolist())
print(dummies.sum().to_dict())
```

```uscita
['gruppo_Amici', 'gruppo_Famiglia', 'gruppo_Lavoro']
{'gruppo_Amici': 3, 'gruppo_Famiglia': 2, 'gruppo_Lavoro': 2}
```

## Sostituire valori esatti con replace {#col-replace}
sintassi: s.replace(vecchio, nuovo) · s.replace({a: b, …})
cosa: Cambia ogni occorrenza di un valore con un altro; con un dizionario sostituisci più valori in una volta.
cerca: replace sostituire valori dizionario mappa cambiare sostituzione globale tabella intera
livello: medio
vedi: pandas.testo-replace

```python
import pandas as pd

df = pd.read_csv('rubrica.csv', usecols=['nome', 'citta', 'gruppo'])
df = df.replace({'Roma': 'Roma (RM)', 'Lavoro': 'Ufficio'})
print(df['citta'].tolist()[0], df['gruppo'].tolist()[1])
```

```uscita
Roma (RM) Ufficio
```

## Arrotondare e limitare i valori {#col-round-clip}
sintassi: s.round(decimali) · s.clip(lower=minimo, upper=massimo)
cosa: `round` arrotonda ai decimali indicati; `clip` porta i valori fuori limite al minimo o al massimo.
cerca: round arrotondare clip limitare minimo massimo tagliare outlier decimali soglia
concetto: dati.limita
livello: medio
vedi: numpy.op-clip, numpy.op-arrotonda

```python
import pandas as pd

minuti = pd.Series([2.456, 30.2, 12.999, 0.1])
print(minuti.round(1).tolist())
print(minuti.clip(lower=1, upper=20).round(2).tolist())
```

```uscita
[2.5, 30.2, 13.0, 0.1]
[2.46, 20.0, 13.0, 1.0]
```
