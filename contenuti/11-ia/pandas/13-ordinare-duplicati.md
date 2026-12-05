---
argomento: ordinare-duplicati
titolo: Ordinare, classificare e duplicati
intro: Ordinare per una o più colonne, prendere i primi n, calcolare classifiche e trovare o togliere le righe doppie.
---

## Ordinare per una colonna {#ordina-colonna}
sintassi: df.sort_values('colonna', ascending=True, na_position='last')
cosa: Restituisce la tabella ordinata, senza cambiare l’originale. I mancanti finiscono in fondo, o in cima con `na_position='first'`.
cerca: sort_values ordinare ordine crescente decrescente ascending order by ordinamento
concetto: dati.ordina
livello: base
vedi: numpy.ord-sort, pandas.ordina-indice

```python
import pandas as pd

df = pd.read_csv('rubrica.csv', parse_dates=['nato'])
piu_vecchi = df.sort_values('nato')
print(piu_vecchi['nome'].tolist())
print(df.sort_values('nome', ascending=False)['nome'].tolist()[:3])
```

```uscita
['Paolo', 'Luca', 'Marco', 'Anna', 'Davide', 'Giulia', 'Elena', 'Sara']
['Sara', 'Paolo', 'Marco']
```

## Ordinare per più colonne {#ordina-piu-colonne}
sintassi: df.sort_values(['a', 'b'], ascending=[True, False])
cosa: Ordina per la prima colonna e, a parità, per la seconda; `ascending` può essere una lista con un verso per colonna.
cerca: sort_values più colonne ordine multiplo order by due criteri direzioni ascending
livello: base

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
ordinata = df.sort_values(['citta', 'cognome'], ascending=[True, False])
print(ordinata[['citta', 'cognome']].head(4).values.tolist())
```

```uscita
[['Bologna', 'Costa'], ['Milano', 'Ferri'], ['Milano', 'Conti'], ['Napoli', 'Galli']]
```

## Ordinare ignorando maiuscole e minuscole {#ordina-key}
sintassi: df.sort_values('colonna', key=lambda s: s.str.casefold())
cosa: Il parametro `key` trasforma i valori solo per confrontarli: l’ordine alfabetico non separa più maiuscole e minuscole.
cerca: key casefold lower ordine alfabetico maiuscole minuscole case insensitive ordinare testo naturale
livello: medio

`casefold` non toglie gli accenti: una parola che inizia con `è` si ordina dopo la `z`.

```python
import pandas as pd

df = pd.DataFrame({'nome': ['anna', 'Zoe', 'Marco', 'bruno']})
print(df.sort_values('nome')['nome'].tolist())
print(df.sort_values('nome', key=lambda s: s.str.casefold())['nome'].tolist())
```

```uscita
['Marco', 'Zoe', 'anna', 'bruno']
['anna', 'bruno', 'Marco', 'Zoe']
```

## Ordinare per indice {#ordina-indice}
sintassi: df.sort_index(ascending=True) · df.sort_index(axis=1)
cosa: Ordina le righe per le etichette dell’indice invece che per una colonna; con `axis=1` ordina i nomi delle colonne.
cerca: sort_index ordinare indice etichette alfabetico colonne axis riordinare righe per etichetta
livello: medio
vedi: pandas.ordina-colonna, pandas.indice-set

```python
import pandas as pd

df = pd.read_csv('rubrica.csv', index_col='nome')
per_id = df.sort_values('id', ascending=False)
print(per_id.index.tolist()[:3])
print(per_id.sort_index().index.tolist()[:3])
print(df[['cognome', 'citta']].sort_index(axis=1).columns.tolist())
```

```uscita
['Davide', 'Elena', 'Paolo']
['Anna', 'Davide', 'Elena']
['citta', 'cognome']
```

## Prendere le righe con i valori più alti o bassi {#ordina-nlargest}
sintassi: df.nlargest(n, 'colonna') · df.nsmallest(n, 'colonna')
cosa: Restituisce le `n` righe con il valore maggiore (o minore): più rapido e più chiaro di ordinare e tagliare.
cerca: nlargest nsmallest top primi massimi minimi classifica limit migliori
concetto: dati.primi-k
livello: medio
vedi: pandas.ordina-idxmax, pandas.raggr-primo

```python
import pandas as pd

chiamate = pd.read_excel('rubrica.xlsx', sheet_name='Chiamate', skipfooter=1)
piu_lunghe = chiamate.nlargest(3, 'minuti')
print(piu_lunghe[['contatto', 'minuti']].values.tolist())
print(chiamate.nsmallest(1, 'minuti')['contatto'].tolist())
```

```uscita
[['Giulia Amato', 25], ['Marco Conti', 18], ['Anna Bianchi', 12]]
['Paolo Galli']
```

## Trovare la riga con il valore più alto {#ordina-idxmax}
sintassi: s.idxmax() · s.idxmin() · df.loc[s.idxmax()]
cosa: Restituisce l’etichetta dell’indice dove si trova il massimo (o il minimo); con `loc` ricavi tutta la riga, o il nome del gruppo se la Series viene da un `groupby`.
cerca: idxmax idxmin argmax posizione massimo minimo riga chi ha valore più alto
concetto: dati.massimo
livello: medio
vedi: pandas.ordina-nlargest, numpy.agg-argmax

```python
import pandas as pd

chiamate = pd.read_excel('rubrica.xlsx', sheet_name='Chiamate', skipfooter=1)
posto = chiamate['minuti'].idxmax()
print(posto, chiamate.loc[posto, 'contatto'])
totali = chiamate.groupby('contatto')['minuti'].sum()
print(totali.idxmax(), totali.idxmin())
```

```uscita
3 Giulia Amato
Giulia Amato Paolo Galli
```

## Calcolare una classifica {#ordina-rank}
sintassi: s.rank(method='min', ascending=False)
cosa: Assegna a ogni valore la sua posizione in classifica; `method` decide come trattare i pari merito (`min`, `dense`, `first`, `average`).
cerca: rank classifica posizione pari merito dense min first average graduatoria punteggio
livello: medio

```python
import pandas as pd

punti = pd.Series([90, 75, 90, 60], index=['Anna', 'Marco', 'Giulia', 'Luca'])
print(punti.rank(ascending=False, method='min').astype(int).to_dict())
print(punti.rank(ascending=False, method='dense').astype(int).to_dict())
```

```uscita
{'Anna': 1, 'Marco': 3, 'Giulia': 1, 'Luca': 4}
{'Anna': 1, 'Marco': 2, 'Giulia': 1, 'Luca': 3}
```

## Trovare le righe duplicate {#dup-trova}
sintassi: df.duplicated(subset=None, keep='first')
cosa: Restituisce True per le righe che ripetono una riga già vista; con `keep=False` marca tutte le copie, anche la prima.
cerca: duplicated duplicati righe doppie ripetute trovare doppioni subset keep false
livello: base

```python
import pandas as pd

df = pd.DataFrame({
    'nome': ['Anna', 'Marco', 'Anna', 'Giulia'],
    'citta': ['Roma', 'Milano', 'Roma', 'Torino'],
})
print(df.duplicated().tolist())
print(df.duplicated(subset='nome', keep=False).tolist())
print(df['nome'].is_unique)
```

```uscita
[False, False, True, False]
[True, False, True, False]
False
```

## Eliminare le righe duplicate {#dup-elimina}
sintassi: df.drop_duplicates(subset=None, keep='first')
cosa: Tiene una sola riga per ogni combinazione di valori. Con `subset` conta solo alcune colonne, con `keep='last'` conserva l’ultima.
cerca: drop_duplicates eliminare duplicati rimuovere doppioni distinct univoci keep last ultima occorrenza
concetto: dati.deduplica
livello: base

```python
import pandas as pd

df = pd.DataFrame({
    'nome': ['Anna', 'Marco', 'Anna'],
    'telefono': ['333 000 0101', '333 000 0102', '333 000 9999'],
})
print(df.drop_duplicates(subset='nome')['telefono'].tolist())
print(df.drop_duplicates(subset='nome', keep='last')['telefono'].tolist())
```

```uscita
['333 000 0101', '333 000 0102']
['333 000 0102', '333 000 9999']
```
