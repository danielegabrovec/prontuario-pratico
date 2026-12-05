---
argomento: raggruppare
titolo: Raggruppare e riepilogare
intro: Contare, sommare e calcolare statistiche per colonna, per riga e per gruppo: value_counts, groupby con agg, transform e filter, percentuali e correlazione.
---

## Calcolare somma, media e altri riepiloghi {#raggr-riepiloghi}
sintassi: s.sum() · .mean() · .median() · .min() · .max() · .std() · .quantile(q)
cosa: Ogni riepilogo riduce una colonna a un solo numero e salta i valori mancanti.
cerca: somma media mediana minimo massimo deviazione standard quantile aggregazione riepilogo colonna
livello: base

```python
import pandas as pd

chiamate = pd.read_excel('rubrica.xlsx', sheet_name='Chiamate', skipfooter=1)
minuti = chiamate['minuti']
print(minuti.sum(), minuti.min(), minuti.max(), minuti.median())
print(round(minuti.mean(), 2), round(minuti.quantile(0.9), 1))
```

```uscita
78 3 25 9.0
11.14 20.8
```

## Contare quante volte compare ogni valore {#raggr-value-counts}
sintassi: s.value_counts(normalize=False, dropna=True)
cosa: Conta le occorrenze di ogni valore, dal più frequente. Con `normalize=True` restituisce le frazioni, con `dropna=False` conta anche i mancanti.
cerca: value_counts frequenza contare occorrenze conteggio istogramma distribuzione valori più comuni moda
concetto: dati.conta-valori
livello: base
vedi: numpy.agg-unique, pandas.grafico-barre

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
print(df['citta'].value_counts().to_dict())
print(df['gruppo'].value_counts(normalize=True).round(2).to_dict())
print(df['citta'].value_counts(dropna=False).iloc[-1])
```

```uscita
{'Roma': 2, 'Milano': 2, 'Torino': 1, 'Napoli': 1, 'Bologna': 1}
{'Amici': 0.43, 'Famiglia': 0.29, 'Lavoro': 0.29}
1
```

## Raggruppare e sommare {#raggr-somma}
sintassi: df.groupby('colonna')['valore'].sum()
cosa: `groupby` divide le righe per valore della chiave e applica la funzione a ogni gruppo: il risultato ha una riga per gruppo.
cerca: groupby raggruppare somma per gruppo group by sql aggregazione totale categoria sumif
concetto: dati.raggruppa
livello: base

```python
import pandas as pd

chiamate = pd.read_excel('rubrica.xlsx', sheet_name='Chiamate', skipfooter=1)
per_contatto = chiamate.groupby('contatto')['minuti'].sum()
print(per_contatto.to_dict())
```

```uscita
{'Anna Bianchi': 19, 'Giulia Amato': 25, 'Luca Ferri': 9, 'Marco Conti': 22, 'Paolo Galli': 3}
```

## Calcolare più statistiche in una volta {#raggr-agg}
sintassi: df.groupby('chiave')['valore'].agg(['sum', 'mean', 'count'])
cosa: `agg` accetta una lista di funzioni (come testi o come funzioni): ognuna diventa una colonna del risultato.
cerca: agg aggregate più funzioni sum mean count min max statistiche per gruppo
livello: base

```python
import pandas as pd

chiamate = pd.read_excel('rubrica.xlsx', sheet_name='Chiamate', skipfooter=1)
risultato = chiamate.groupby('contatto')['minuti'].agg(['count', 'sum', 'max'])
print(risultato.loc['Anna Bianchi'].tolist())
print(risultato.columns.tolist())
```

```uscita
[2, 19, 12]
['count', 'sum', 'max']
```

## Dare un nome alle colonne del risultato {#raggr-agg-nome}
sintassi: df.groupby('chiave').agg(nome=('colonna', 'funzione'), …)
cosa: Le aggregazioni con nome scelgono sia la colonna sia la funzione, e danno al risultato i nomi che vuoi.
cerca: named aggregation agg nome colonna risultato rinominare tuple aggregazione per colonna diversa
livello: medio

```python
import pandas as pd

chiamate = pd.read_excel('rubrica.xlsx', sheet_name='Chiamate', skipfooter=1)
riepilogo = chiamate.groupby('contatto').agg(
    telefonate=('minuti', 'count'),
    totale_minuti=('minuti', 'sum'),
    ultima=('giorno', 'max'),
)
print(riepilogo.columns.tolist())
print(riepilogo.loc['Marco Conti', ['telefonate', 'totale_minuti']].tolist())
```

```uscita
['telefonate', 'totale_minuti', 'ultima']
[2, 22]
```

## Raggruppare per più colonne {#raggr-piu-chiavi}
sintassi: df.groupby(['colonna1', 'colonna2'])['valore'].sum()
cosa: Con una lista di chiavi si ottiene un indice a più livelli; `reset_index()` lo riporta in colonne normali.
cerca: groupby più colonne multiindex due chiavi reset_index as_index raggruppare combinazioni
livello: base

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
conteggio = df.groupby(['gruppo', 'preferito']).size().reset_index(name='persone')
print(conteggio.values.tolist())
```

```uscita
[['Amici', 'falso', 2], ['Amici', 'vero', 1], ['Famiglia', 'vero', 2], ['Lavoro', 'falso', 2]]
```

## Contare le righe di ogni gruppo {#raggr-size}
sintassi: df.groupby('chiave').size() · .count()
cosa: `size` conta tutte le righe del gruppo; `count` conta i valori non mancanti di ogni colonna.
cerca: size count contare righe per gruppo differenza non nulli numero elementi gruppo
livello: base

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
print(df.groupby('citta').size().to_dict())
print(df.groupby('gruppo')['email'].count().to_dict())
```

```uscita
{'Bologna': 1, 'Milano': 2, 'Napoli': 1, 'Roma': 2, 'Torino': 1}
{'Amici': 3, 'Famiglia': 2, 'Lavoro': 2}
```

## Aggiungere a ogni riga il valore del suo gruppo {#raggr-transform}
sintassi: df.groupby('chiave')['valore'].transform('sum')
cosa: `transform` restituisce una Series lunga quanto la tabella: ogni riga riceve il risultato del proprio gruppo, utile per percentuali e scarti.
cerca: transform totale gruppo ogni riga window over partition media scarto
livello: avanzato

```python
import pandas as pd

chiamate = pd.read_excel('rubrica.xlsx', sheet_name='Chiamate', skipfooter=1)
chiamate['totale_contatto'] = chiamate.groupby('contatto')['minuti'].transform('sum')
chiamate['quota'] = (chiamate['minuti'] / chiamate['totale_contatto'] * 100).round(1)
print(chiamate[['contatto', 'minuti', 'quota']].head(3).values.tolist())
```

```uscita
[['Anna Bianchi', 12, 63.2], ['Marco Conti', 4, 18.2], ['Anna Bianchi', 7, 36.8]]
```

## Tenere solo i gruppi che rispettano una regola {#raggr-filter}
sintassi: df.groupby('chiave').filter(lambda g: condizione)
cosa: La funzione riceve ogni gruppo e restituisce vero o falso: i gruppi falsi spariscono, con tutte le loro righe.
cerca: filter gruppi condizione having sql tenere gruppi almeno righe
livello: avanzato

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
grandi = df.groupby('citta').filter(lambda g: len(g) >= 2)
print(grandi['nome'].tolist())
```

```uscita
['Anna', 'Marco', 'Luca', 'Davide']
```

## Prendere la prima riga di ogni gruppo {#raggr-primo}
sintassi: df.groupby('chiave').head(n) · .first() · .nth(n)
cosa: `head(n)` tiene le prime `n` righe di ogni gruppo, `first` il primo valore non mancante per colonna. Ordina prima per decidere quale è «primo».
cerca: primo gruppo head first last nth top per gruppo prima ultima riga
livello: medio

```python
import pandas as pd

chiamate = pd.read_excel('rubrica.xlsx', sheet_name='Chiamate', skipfooter=1)
piu_lunga = chiamate.sort_values('minuti', ascending=False).groupby('contatto').head(1)
print(piu_lunga.sort_values('contatto')[['contatto', 'minuti']].values.tolist())
```

```uscita
[['Anna Bianchi', 12], ['Giulia Amato', 25], ['Luca Ferri', 9], ['Marco Conti', 18], ['Paolo Galli', 3]]
```

## Numerare le righe dentro ogni gruppo {#raggr-cumcount}
sintassi: df.groupby('chiave').cumcount() · .rank()
cosa: `cumcount` dà 0, 1, 2… all’interno di ogni gruppo, nell’ordine attuale delle righe: serve per «prima, seconda, terza chiamata».
cerca: cumcount numerare progressivo posizione nel gruppo row_number rank per gruppo ordine
livello: avanzato

```python
import pandas as pd

chiamate = pd.read_excel('rubrica.xlsx', sheet_name='Chiamate', skipfooter=1)
chiamate['numero'] = chiamate.groupby('contatto').cumcount() + 1
print(chiamate[chiamate['contatto'] == 'Anna Bianchi']['numero'].tolist())
```

```uscita
[1, 2]
```

## Unire i testi di ogni gruppo {#raggr-unisci-testi}
sintassi: df.groupby('chiave')['colonna'].agg(', '.join)
cosa: Con `join` come funzione ottieni, per ogni gruppo, un solo testo con tutti i valori: i nomi dei membri di ogni gruppo.
cerca: join testo gruppo elenco nomi concatenare string_agg group_concat aggregare testi lista
livello: avanzato

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
membri = df.groupby('gruppo')['nome'].agg(', '.join)
print(membri.to_dict())
```

```uscita
{'Amici': 'Giulia, Sara, Elena', 'Famiglia': 'Anna, Paolo', 'Lavoro': 'Marco, Luca'}
```

## Calcolare la percentuale sul totale {#raggr-percentuale}
sintassi: s / s.sum() * 100
cosa: Dividendo ogni valore per il totale si ottiene la quota; con `groupby` il totale si calcola per gruppo.
cerca: percentuale quota sul totale incidenza proporzione share percent of total
livello: medio

```python
import pandas as pd

chiamate = pd.read_excel('rubrica.xlsx', sheet_name='Chiamate', skipfooter=1)
per_contatto = chiamate.groupby('contatto')['minuti'].sum()
quota = (per_contatto / per_contatto.sum() * 100).round(1)
print(quota.sort_values(ascending=False).head(2).to_dict())
```

```uscita
{'Giulia Amato': 32.1, 'Marco Conti': 28.2}
```

## Tenere i mancanti come gruppo a parte {#raggr-dropna-false}
sintassi: df.groupby('chiave', dropna=False)
cosa: Di norma le righe con la chiave mancante spariscono dal risultato; con `dropna=False` formano un gruppo `NaN`.
cerca: groupby dropna false nan chiave mancante gruppo senza valore righe perse scomparse
livello: avanzato

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
print(df.groupby('gruppo').size().sum())
print(df.groupby('gruppo', dropna=False).size().sum())
```

```uscita
7
8
```

## Sommare per riga invece che per colonna {#raggr-somma-righe}
sintassi: df.sum(axis=1) · df[['a', 'b']].sum(axis=1) · df.mean(axis=1)
cosa: Di norma `sum` scende lungo ogni colonna; con `axis=1` scorre le colonne di ogni riga e dà un totale per riga.
cerca: somma per riga axis 1 totale orizzontale sum media colonne celle
concetto: dati.somma-asse
livello: base
vedi: pandas.raggr-riepiloghi, numpy.agg-axis

Se la tabella ha anche colonne di testo, scegli prima le colonne numeriche.

```python
import pandas as pd

mesi = pd.DataFrame({'maggio': [12, 4], 'giugno': [7, 18]}, index=['Anna', 'Marco'])
print(mesi.sum().to_dict())
print(mesi.sum(axis=1).to_dict())
mesi['totale'] = mesi[['maggio', 'giugno']].sum(axis=1)
print(mesi['totale'].tolist())
```

```uscita
{'maggio': 16, 'giugno': 25}
{'Anna': 19, 'Marco': 22}
[19, 22]
```

## Calcolare la correlazione tra colonne {#raggr-correlazione}
sintassi: s1.corr(s2) · df.corr(numeric_only=True)
cosa: Misura quanto due colonne variano insieme, da -1 (opposte) a 1 (concordi); su una tabella intera dà la matrice di tutte le coppie.
cerca: corr correlazione pearson spearman matrice correlazioni legame tra colonne covarianza relazione
livello: medio
vedi: numpy.agg-correlazione

Una correlazione alta non prova che una colonna causi l’altra.

```python
import pandas as pd

ore = pd.DataFrame({'studio': [1, 2, 3, 4, 5], 'voto': [18, 24, 21, 27, 30],
                    'pause': [4, 2, 5, 3, 1]})
print(round(ore['studio'].corr(ore['voto']), 2))
print(ore.corr().round(2).loc['voto'].to_dict())
```

```uscita
0.9
{'studio': 0.9, 'voto': 1.0, 'pause': -0.8}
```