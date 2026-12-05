---
argomento: applicare
titolo: Applicare funzioni e finestre mobili
intro: Applicare funzioni a colonne e righe, e calcolare medie mobili, totali progressivi, differenze e variazioni.
---

## Applicare una funzione a ogni valore {#applica-colonna}
sintassi: s.apply(funzione) · s.map(funzione o dizionario)
cosa: Chiama la funzione su ogni valore e raccoglie i risultati in una nuova Series. Se esiste un metodo vettoriale equivalente, è molto più veloce.
cerca: apply map funzione per ogni valore lambda trasformare colonna applicare funzione propria
concetto: dati.applica
livello: base
vedi: pandas.applica-righe, pandas.applica-map-df, pandas.col-booleano

```python
import pandas as pd

def sigla(nome):
    return nome[:2].upper()

df = pd.read_csv('rubrica.csv')
print(df['nome'].apply(sigla).tolist()[:3])
print(df['id'].map(lambda n: n * 10).tolist()[:3])
```

```uscita
['AN', 'MA', 'GI']
[10, 20, 30]
```

## Applicare una funzione a ogni riga {#applica-righe}
sintassi: df.apply(funzione, axis=1)
cosa: Con `axis=1` la funzione riceve ogni riga come Series: serve quando il risultato dipende da più colonne con una logica che non si scrive in modo vettoriale.
cerca: apply axis riga per riga funzione più colonne lambda iterare righe
livello: medio
vedi: pandas.report-iterrows, pandas.applica-colonna

```python
import pandas as pd

def etichetta(riga):
    if pd.isna(riga['citta']):
        return riga['nome'] + ' (città ignota)'
    return riga['nome'] + ' di ' + riga['citta']

df = pd.read_csv('rubrica.csv')
print(df.apply(etichetta, axis=1).tolist()[3:5])
```

```uscita
['Luca di Milano', 'Sara (città ignota)']
```

## Calcolare una media mobile {#applica-rolling}
sintassi: s.rolling(finestra, min_periods=n).mean()
cosa: Calcola la funzione su una finestra di `n` valori consecutivi che scorre lungo la colonna: le prime righe sono `NaN` finché la finestra non è piena.
cerca: rolling media mobile moving average finestra scorrevole window smoothing min_periods
concetto: dati.finestra-mobile
livello: medio
vedi: pandas.applica-rolling-date, numpy.ricetta-media-mobile

```python
import pandas as pd

minuti = pd.Series([12, 4, 7, 25, 3, 18, 9])
print(minuti.rolling(3).mean().round(1).tolist())
print(minuti.rolling(3, min_periods=1).sum().tolist())
```

```uscita
[nan, nan, 7.7, 12.0, 11.7, 15.3, 10.0]
[12.0, 16.0, 23.0, 36.0, 35.0, 46.0, 30.0]
```

## Calcolare totali e massimi progressivi {#applica-cumsum}
sintassi: s.cumsum() · s.cummax() · s.expanding().mean()
cosa: `cumsum` somma tutti i valori fino alla riga corrente; `cummax` tiene il massimo visto finora; `expanding` fa lo stesso con ogni funzione.
cerca: cumsum cumulata progressivo totale parziale running total cummax expanding somma corrente
livello: medio
vedi: numpy.agg-cumsum

```python
import pandas as pd

minuti = pd.Series([12, 4, 7, 25, 3])
print(minuti.cumsum().tolist())
print(minuti.cummax().tolist())
print(minuti.expanding().mean().round(1).tolist())
```

```uscita
[12, 16, 23, 48, 51]
[12, 12, 12, 25, 25]
[12.0, 8.0, 7.7, 12.0, 10.2]
```

## Confrontare con il valore precedente {#applica-shift}
sintassi: s.shift(n) · s.diff(n) · s.pct_change()
cosa: `shift` sposta i valori di `n` posizioni, `diff` calcola la differenza con la riga precedente e `pct_change` la variazione percentuale (come frazione).
cerca: shift diff pct_change precedente successivo variazione differenza lag lead crescita
livello: medio
vedi: numpy.agg-diff

```python
import pandas as pd

vendite = pd.Series([100, 120, 90, 135])
print(vendite.shift(1).tolist())
print(vendite.diff().tolist())
print((vendite.pct_change() * 100).round(1).tolist())
```

```uscita
[nan, 100.0, 120.0, 90.0]
[nan, 20.0, -30.0, 45.0]
[nan, 20.0, -25.0, 50.0]
```

## Applicare una funzione a ogni cella {#applica-map-df}
sintassi: df.map(funzione)
cosa: `DataFrame.map` chiama la funzione su ogni cella della tabella. Prende il posto di `applymap`, che in pandas 3 non esiste più.
cerca: applymap map dataframe cella elemento per elemento tutta tabella formattare funzione
livello: medio
vedi: pandas.applica-colonna, pandas.applica-righe

Per una sola colonna usa `s.map` o i metodi vettoriali: sono più veloci.

```python
import pandas as pd

voti = pd.DataFrame({'maggio': [1.234, 2.5], 'giugno': [3.14159, 4.0]})
testo = voti.map(lambda v: f'{v:.1f}')
print(testo.values.tolist())
print(hasattr(pd.DataFrame, 'applymap'))
```

```uscita
[['1.2', '3.1'], ['2.5', '4.0']]
False
```

## Calcolare una finestra mobile sul tempo {#applica-rolling-date}
sintassi: s.rolling('7D').sum() · s.rolling('30D').mean()
cosa: Con le date nell’indice la finestra si indica in giorni (`'7D'`): ogni valore somma o media le righe degli ultimi 7 giorni, quante siano.
cerca: rolling date finestra giorni 7D 30D media mobile settimanale ultimi offset temporale
livello: avanzato
vedi: pandas.applica-rolling, pandas.data-resample

L’indice deve essere di tipo data e ordinato, altrimenti `rolling` solleva `ValueError`.

```python
import pandas as pd

chiamate = pd.read_excel('rubrica.xlsx', sheet_name='Chiamate', skipfooter=1)
minuti = chiamate.set_index('giorno')['minuti']
print(minuti.rolling('7D').sum().tolist())
print(minuti.rolling('30D').mean().round(1).tolist())
```

```uscita
[12.0, 16.0, 7.0, 32.0, 35.0, 18.0, 27.0]
[12.0, 8.0, 7.0, 16.0, 11.7, 13.2, 12.4]
```
