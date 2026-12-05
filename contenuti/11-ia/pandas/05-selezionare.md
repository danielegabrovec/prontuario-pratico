---
argomento: selezionare
titolo: Selezionare e filtrare
intro: Scegliere colonne, righe e singoli valori con [], loc e iloc; filtrare con maschere, isin, between e query.
---

## Scegliere una colonna {#sel-colonna}
sintassi: df['colonna'] · df.colonna
cosa: Con le parentesi quadre e il nome si ottiene una Series. La forma `df.colonna` funziona solo se il nome è semplice e non collide con un metodo.
cerca: colonna series estrarre accedere nome colonna punto bracket selezionare
livello: base

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
nomi = df['nome']
print(type(nomi).__name__, nomi.tolist()[:3])
```

```uscita
Series ['Anna', 'Marco', 'Giulia']
```

## Scegliere più colonne {#sel-colonne}
sintassi: df[['colonna', 'colonna']]
cosa: Con una lista di nomi (doppie parentesi) si ottiene un DataFrame con le sole colonne scelte, nell’ordine dato.
cerca: più colonne lista di colonne sottoinsieme riordinare colonne doppie parentesi subset
concetto: dati.seleziona-colonne
livello: base

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
piccola = df[['cognome', 'nome']]
print(type(piccola).__name__, piccola.shape)
print(piccola.iloc[0].tolist())
```

```uscita
DataFrame (8, 2)
['Bianchi', 'Anna']
```

## Selezionare righe e colonne per etichetta {#sel-loc}
sintassi: df.loc[righe, colonne]
cosa: `loc` lavora con le etichette dell’indice e i nomi delle colonne; le fette includono entrambi gli estremi.
cerca: loc etichetta label selezionare righe colonne fetta slice indice inclusivo
livello: base

```python
import pandas as pd

df = pd.read_csv('rubrica.csv', index_col='nome')
print(df.loc['Anna', 'citta'])
print(df.loc['Marco':'Luca', ['cognome', 'citta']])
```

```uscita
Roma
       cognome   citta
nome                  
Marco    Conti  Milano
Giulia   Amato  Torino
Luca     Ferri  Milano
```

## Selezionare righe e colonne per posizione {#sel-iloc}
sintassi: df.iloc[righe, colonne]
cosa: `iloc` usa le posizioni (da 0) e, come le liste di Python, esclude l’estremo finale della fetta.
cerca: iloc posizione indice numerico riga n fetta slice primo ultimo -1 selezionare
concetto: dati.fetta
livello: base

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
print(df.iloc[0, 1])
print(df.iloc[-1, 1], df.iloc[1:3, 1].tolist())
print(df.iloc[[0, 2], [1, 5]].values.tolist())
```

```uscita
Anna
Davide ['Marco', 'Giulia']
[['Anna', 'Roma'], ['Giulia', 'Torino']]
```

## Leggere un singolo valore con at e iat {#sel-at}
sintassi: df.at[etichetta, colonna] · df.iat[riga, colonna]
cosa: Leggono o scrivono una sola cella, più veloci di `loc` e `iloc` quando serve un solo valore.
cerca: at iat cella singolo valore scalare etichetta posizione leggere scrivere cella
concetto: dati.leggi-elemento
livello: avanzato

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
print(df.at[2, 'nome'], df.iat[2, 1])
df.at[2, 'citta'] = 'Genova'
print(df.at[2, 'citta'])
```

```uscita
Giulia Giulia
Genova
```

## Filtrare le righe con una condizione {#filtra-condizione}
sintassi: df[df['colonna'] == valore]
cosa: Il confronto produce una maschera di True e False; indicandola tra parentesi quadre restano solo le righe vere.
cerca: filtrare righe maschera booleana condizione where uguale maggiore confronto filter subset dataframe
concetto: dati.filtra
livello: base
vedi: pandas.filtra-combina, pandas.filtra-query

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
maschera = df['citta'] == 'Roma'
print(maschera.tolist())
print(df[maschera]['nome'].tolist())
```

```uscita
[True, False, False, False, False, False, False, True]
['Anna', 'Davide']
```

## Combinare più condizioni {#filtra-combina}
sintassi: df[(cond1) & (cond2)] · | per «o» · ~ per «non»
cosa: Usa `&`, `|` e `~` (non `and`, `or`, `not`) e metti ogni condizione tra parentesi, per la precedenza degli operatori.
cerca: and or not combinare condizioni parentesi ambiguous truth value ValueError negazione
livello: base

Con `and` ottieni `ValueError: The truth value of a Series is ambiguous`.

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
milano_lavoro = df[(df['citta'] == 'Milano') & (df['gruppo'] == 'Lavoro')]
print(milano_lavoro['nome'].tolist())
print(df[(df['citta'] == 'Roma') | (df['citta'] == 'Napoli')]['nome'].tolist())
print(df[~(df['preferito'] == 'vero')]['nome'].tolist())
```

```uscita
['Marco', 'Luca']
['Anna', 'Paolo', 'Davide']
['Marco', 'Luca', 'Sara', 'Elena', 'Davide']
```

## Filtrare con più valori possibili {#filtra-isin}
sintassi: df[df['colonna'].isin([valori])]
cosa: `isin` è vero quando il valore compare nella lista: l’equivalente di `IN` in SQL.
cerca: isin in lista valori multipli sql IN appartiene elenco filtrare
livello: base
vedi: numpy.ord-isin

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
scelti = df[df['citta'].isin(['Roma', 'Torino'])]
print(scelti['nome'].tolist())
print(df[~df['citta'].isin(['Roma', 'Torino'])]['nome'].tolist())
```

```uscita
['Anna', 'Giulia', 'Davide']
['Marco', 'Luca', 'Sara', 'Paolo', 'Elena']
```

## Filtrare un intervallo con between {#filtra-between}
sintassi: s.between(minimo, massimo, inclusive='both')
cosa: Vero per i valori compresi tra due estremi; `inclusive` può essere `both`, `neither`, `left` o `right`.
cerca: between intervallo range compreso tra minimo massimo date numeri estremi inclusive
livello: medio

```python
import pandas as pd

df = pd.read_csv('rubrica.csv', parse_dates=['nato'])
anni_90 = df[df['nato'].between('1990-01-01', '1999-12-31')]
print(anni_90['nome'].tolist())
print(df['id'].between(2, 4, inclusive='neither').sum())
```

```uscita
['Anna', 'Giulia', 'Davide']
1
```

## Filtrare con query {#filtra-query}
sintassi: df.query('colonna == "valore" and altra > n')
cosa: `query` scrive il filtro come testo, con `and`, `or` e `not` al posto di `&`, `|`, `~`: più leggibile per condizioni lunghe.
cerca: query espressione testo filtro leggibile and or eval filtrare stringa condizione
livello: base

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
risultato = df.query('citta == "Milano" and id > 2')
print(risultato['nome'].tolist())
```

```uscita
['Luca']
```

## Usare variabili Python dentro query {#filtra-query-variabile}
sintassi: df.query('colonna == @variabile') · df.query('`nome colonna` > 1')
cosa: Il prefisso `@` richiama una variabile Python; i nomi di colonna con spazi vanno tra apici inversi.
cerca: query @ variabile esterna backtick spazi nome colonna local_dict parametro
livello: avanzato

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
citta = 'Napoli'
minimo = 5
print(df.query('citta == @citta')['nome'].tolist())
print(df.query('id >= @minimo and citta.notna()')['nome'].tolist())
```

```uscita
['Paolo']
['Paolo', 'Elena', 'Davide']
```

## Trovare le righe con valori mancanti o presenti {#filtra-notna}
sintassi: df[df['colonna'].isna()] · df[df['colonna'].notna()]
cosa: `isna` è vero dove manca il valore, `notna` dove c’è. Un confronto `== None` o `== np.nan` non funziona.
cerca: isna notna null nan mancanti presenti filtrare vuoti is null email mancante
livello: base

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
print(df[df['email'].isna()]['nome'].tolist())
print(len(df[df['citta'].notna()]))
```

```uscita
['Davide']
7
```

## Contare le righe che rispettano una condizione {#filtra-conta}
sintassi: (df['colonna'] > n).sum() · .mean()
cosa: Una maschera si somma come numeri (True vale 1): `sum` conta le righe, `mean` dà la quota.
cerca: contare condizione sum mean percentuale quante righe maschera booleana proporzione
livello: medio

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
preferiti = df['preferito'] == 'vero'
print(preferiti.sum(), round(preferiti.mean() * 100, 1))
```

```uscita
3 37.5
```

## Controllare se qualche riga o tutte rispettano {#filtra-any-all}
sintassi: maschera.any() · maschera.all()
cosa: `any` è vero se almeno una riga rispetta la condizione, `all` se la rispettano tutte.
cerca: any all almeno uno tutti esiste controllare verificare condizione booleano
livello: base

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
print((df['citta'] == 'Roma').any(), (df['id'] > 0).all(), df['email'].notna().all())
```

```uscita
True True False
```

## Filtrare con una funzione {#filtra-lambda}
sintassi: df.loc[lambda d: d['colonna'] > n]
cosa: Una funzione riceve la tabella corrente: serve a filtrare a metà di una catena di metodi, senza una variabile intermedia.
cerca: lambda callable loc catena pipe filtro intermedio method chaining funzione
livello: avanzato

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
risultato = (
    df.assign(lunghezza=df['nome'].str.len())
    .loc[lambda d: d['lunghezza'] > 5, ['nome', 'lunghezza']]
)
print(risultato.values.tolist())
```

```uscita
[['Giulia', 6], ['Davide', 6]]
```

## Scegliere le colonne per tipo {#sel-dtypes}
sintassi: df.select_dtypes(include=[…], exclude=[…])
cosa: Restituisce solo le colonne di certi tipi: `'number'` per i numeri, `'str'` per i testi, `'datetime'` per le date.
cerca: select_dtypes tipo colonne numeriche solo numeri testo datetime include exclude
livello: medio

```python
import pandas as pd

df = pd.read_csv('rubrica.csv', parse_dates=['nato'])
print(df.select_dtypes(include='number').columns.tolist())
print(df.select_dtypes(include='datetime').columns.tolist())
print(len(df.select_dtypes(include='str').columns))
```

```uscita
['id']
['nato']
7
```

## Scegliere le colonne per nome con filter {#sel-filter}
sintassi: df.filter(items=[…]) · df.filter(like='testo') · df.filter(regex='…')
cosa: Seleziona colonne in base a una parte del nome o a un’espressione regolare, utile con tabelle larghe.
cerca: filter like regex colonne nome parziale pattern selezionare prefisso suffisso
livello: medio

```python
import pandas as pd

df = pd.DataFrame({'tel_casa': [1], 'tel_ufficio': [2], 'nome': ['Anna']})
print(df.filter(like='tel').columns.tolist())
print(df.filter(regex='^n').columns.tolist())
```

```uscita
['tel_casa', 'tel_ufficio']
['nome']
```

## Modificare valori selezionati con loc {#sel-loc-assegna}
sintassi: df.loc[condizione, 'colonna'] = valore
cosa: Assegna il valore alle sole righe della maschera, in una colonna sola. È il modo giusto: `df[maschera]['colonna'] = …` non cambia la tabella.
cerca: assegnare modificare celle condizione loc aggiornare valori update set condizionale
livello: base
vedi: pandas.trappola-chained

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
df.loc[df['citta'].isna(), 'citta'] = 'Sconosciuta'
df.loc[df['citta'] == 'Milano', 'citta'] = 'Milano (MI)'
print(df['citta'].tolist())
```

```uscita
['Roma', 'Milano (MI)', 'Torino', 'Milano (MI)', 'Sconosciuta', 'Napoli', 'Bologna', 'Roma']
```

## Sostituire valori con where e mask {#sel-where}
sintassi: s.where(condizione, altro) · s.mask(condizione, altro)
cosa: `where` mantiene i valori dove la condizione è vera e mette `altro` altrove; `mask` fa il contrario.
cerca: where mask sostituire condizione limite clip altrimenti else tenere valori
livello: medio
vedi: pandas.sel-np-where

```python
import pandas as pd

minuti = pd.Series([12, 4, 25, 3])
print(minuti.where(minuti >= 5, 0).tolist())
print(minuti.mask(minuti > 20, 20).tolist())
```

```uscita
[12, 0, 25, 0]
[12, 4, 20, 3]
```

## Scegliere tra due valori con np.where {#sel-np-where}
sintassi: np.where(condizione, se_vero, se_falso)
cosa: Come un «se» applicato a tutta la colonna: restituisce un array con il valore per vero e quello per falso.
cerca: np.where if else condizione colonna etichetta se allora altrimenti numpy ternario
concetto: dati.condizionale
livello: base
vedi: numpy.idx-where, pandas.sel-where, pandas.sel-np-select

```python
import numpy as np
import pandas as pd

df = pd.read_csv('rubrica.csv')
df['tipo'] = np.where(df['preferito'] == 'vero', 'preferito', 'normale')
print(df['tipo'].value_counts().to_dict())
```

```uscita
{'normale': 5, 'preferito': 3}
```

## Scegliere tra più valori con np.select {#sel-np-select}
sintassi: np.select([cond1, cond2], [valore1, valore2], default=…)
cosa: Prova le condizioni in ordine e usa il valore della prima vera; `default` copre il resto.
cerca: np.select più condizioni fasce categorie scaglioni elif if else classi etichette
livello: medio
vedi: numpy.idx-select, pandas.col-cut

```python
import numpy as np
import pandas as pd

minuti = pd.Series([12, 4, 25, 3, 18])
fascia = np.select([minuti >= 20, minuti >= 10], ['lunga', 'media'], default='breve')
print(fascia.tolist())
```

```uscita
['media', 'breve', 'lunga', 'breve', 'media']
```

## Usare una colonna come indice {#indice-set}
sintassi: df.set_index('colonna') · df.reset_index()
cosa: `set_index` sposta una colonna nell’indice per cercare con `loc`; `reset_index` la riporta tra le colonne.
cerca: set_index reset_index indice colonna come indice riportare colonna chiave etichette drop
livello: base

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
per_id = df.set_index('id')
print(per_id.loc[4, 'nome'], per_id.index.name)
print(per_id.reset_index().columns[0])
```

```uscita
Luca id
id
```

## Eliminare una o più righe {#riga-drop}
sintassi: df.drop(index=[etichette]) · df[condizione] · df.iloc[:-n]
cosa: `drop(index=…)` toglie le righe con quelle etichette. Per togliere in base a un valore è più semplice tenere le righe giuste con un filtro.
cerca: drop righe eliminare togliere cancellare rimuovere index etichetta ultima prima delete row
livello: base
vedi: pandas.filtra-condizione, pandas.col-drop, pandas.mancanti-dropna

Dopo l’eliminazione le etichette restano quelle di prima: `reset_index(drop=True)` le rinumera da 0.

```python
import pandas as pd

df = pd.read_csv('rubrica.csv', usecols=['id', 'nome', 'citta'])
print(df.drop(index=[0, 2])['nome'].tolist())
print(df[df['citta'].notna()]['nome'].tolist())
print(len(df.iloc[:-1]), len(df.iloc[1:]))
```

```uscita
['Marco', 'Luca', 'Sara', 'Paolo', 'Elena', 'Davide']
['Anna', 'Marco', 'Giulia', 'Luca', 'Paolo', 'Elena', 'Davide']
7 7
```
