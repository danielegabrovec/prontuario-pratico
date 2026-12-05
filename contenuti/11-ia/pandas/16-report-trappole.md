---
argomento: report-trappole
titolo: Trappole, prestazioni e report
intro: Copy-on-write, assegnazioni che non funzionano, allineamento degli indici, memoria, cicli lenti e un report Excel formattato.
---

## Capire la copy-on-write di pandas 3 {#trappola-copy}
sintassi: df2 = df[['a']] · df2.loc[0, 'a'] = valore
cosa: In pandas 3 ogni tabella o colonna ricavata da un’altra si comporta come una copia: modificarla non cambia l’originale e `SettingWithCopyWarning` non esiste più.
cerca: SettingWithCopyWarning copy-on-write copia vista view modificare originale cow cambia anche
concetto: dati.vista-copia
livello: medio
vedi: pandas.df-copy, pandas.trappola-chained, numpy.idx-vista

Per cambiare l’originale scrivi su di lui: `df.loc[riga, 'a'] = valore`.

```python
import pandas as pd

df = pd.DataFrame({'a': [1, 2, 3], 'b': [10, 20, 30]})
parte = df[['a']]
parte.loc[0, 'a'] = 99
colonna = df['b']
colonna.iloc[0] = -1
print(df['a'].tolist(), df['b'].tolist())
print(parte['a'].tolist())
```

```uscita
[1, 2, 3] [10, 20, 30]
[99, 2, 3]
```

## Evitare l’assegnazione concatenata {#trappola-chained}
sintassi: df.loc[maschera, 'colonna'] = valore (non df[maschera]['colonna'] = valore)
cosa: Con due parentesi in fila la prima crea una copia temporanea: la modifica va persa e pandas 3 avvisa con `ChainedAssignmentError`. Usa un solo `loc`.
cerca: chained assignment ChainedAssignmentError doppie parentesi modifica non funziona loc assegnare maschera
livello: medio
vedi: pandas.sel-loc-assegna, pandas.trappola-copy

```python
import warnings

import pandas as pd

df = pd.DataFrame({'nome': ['Anna', 'Marco'], 'minuti': [12, 4]})
with warnings.catch_warnings(record=True) as avvisi:
    warnings.simplefilter('always')
    df[df['minuti'] > 5]['minuti'] = 0
print(df['minuti'].tolist(), [type(a.message).__name__ for a in avvisi])
df.loc[df['minuti'] > 5, 'minuti'] = 0
print(df['minuti'].tolist())
```

```uscita
[12, 4] ['ChainedAssignmentError']
[0, 4]
```

## Capire l’allineamento sull’indice {#trappola-allineamento}
sintassi: serie1 + serie2 (allineate per etichetta) · serie.to_numpy()
cosa: Le operazioni tra Series e DataFrame accoppiano i valori per etichetta, non per posizione: dopo un filtro gli indici non coincidono e compaiono `NaN`.
cerca: allineamento indice index alignment NaN inattesi reset_index operazioni tra serie etichette
livello: medio
vedi: pandas.indice-set, pandas.riga-drop

```python
import pandas as pd

minuti = pd.Series([12, 4, 7], index=[0, 1, 2])
filtrati = minuti[minuti > 5]
altra = pd.Series([100, 200], index=[0, 1])
print((filtrati + altra).tolist())
print((filtrati.reset_index(drop=True) + altra).tolist())
print(filtrati.to_numpy()[:2] + altra.to_numpy())
```

```uscita
[112.0, nan, nan]
[112, 207]
[112 207]
```

## Misurare e ridurre la memoria {#report-memoria}
sintassi: df.memory_usage(deep=True).sum() · astype('category') · pd.to_numeric(downcast='integer')
cosa: `deep=True` conta anche il contenuto dei testi. Categorie e interi piccoli riducono molto la memoria delle tabelle grandi.
cerca: memoria memory_usage deep ridurre risparmiare category downcast tipi piccoli int8 ram
livello: avanzato

```python
import pandas as pd

df = pd.DataFrame({'citta': ['Roma', 'Milano', 'Torino'] * 1000, 'n': range(3000)})
prima = df.memory_usage(deep=True).sum()
df['citta'] = df['citta'].astype('category')
df['n'] = pd.to_numeric(df['n'], downcast='integer')
dopo = df.memory_usage(deep=True).sum()
print(df['n'].dtype, dopo < prima)
```

```uscita
int16 True
```

## Evitare i cicli riga per riga {#report-iterrows}
sintassi: df['a'] * df['b'] invece di for _, riga in df.iterrows()
cosa: Un ciclo su `iterrows` è decine di volte più lento delle operazioni su colonne intere, che danno lo stesso risultato.
cerca: iterrows itertuples ciclo for lento prestazioni vettorizzare performance velocità loop
livello: medio
vedi: pandas.applica-righe, pandas.col-calcola

```python
import pandas as pd

df = pd.DataFrame({'quantita': [2, 5, 3], 'prezzo': [1.5, 2.0, 4.0]})
lento = [riga['quantita'] * riga['prezzo'] for _, riga in df.iterrows()]
veloce = df['quantita'] * df['prezzo']
print(sum(lento), veloce.sum())
```

```uscita
25.0 25.0
```

## Esportare un report Excel formattato {#report-excel-formattato}
sintassi: pd.ExcelWriter(file, engine='xlsxwriter') · scrittore.book · scrittore.sheets[foglio]
cosa: Dopo `to_excel` si lavora sul foglio di `xlsxwriter`: larghezza colonne, formato dei numeri, riquadro bloccato e filtro automatico.
cerca: excel formattato report xlsxwriter larghezza colonne formato numero freeze_panes autofilter intestazione grassetto
livello: avanzato
vedi: pandas.ricetta-report-excel, excel.py-xlsxwriter-formato, excel.py-xlsxwriter-blocca

```python
import pandas as pd

df = pd.read_excel('rubrica.xlsx', sheet_name='Chiamate', skipfooter=1)
with pd.ExcelWriter('report-formattato.xlsx', engine='xlsxwriter',
                    datetime_format='dd/mm/yyyy') as scrittore:
    df.to_excel(scrittore, sheet_name='Chiamate', index=False)
    foglio = scrittore.sheets['Chiamate']
    foglio.set_column('B:B', 18)
    foglio.set_column('C:C', 12)
    foglio.freeze_panes(1, 0)
    foglio.autofilter(0, 0, len(df), len(df.columns) - 1)
print(pd.read_excel('report-formattato.xlsx')['giorno'].dt.strftime('%d/%m/%Y').iloc[0])
```

```uscita
03/05/2027
```
