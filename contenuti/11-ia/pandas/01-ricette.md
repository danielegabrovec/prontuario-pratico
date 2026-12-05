---
argomento: ricette
titolo: Ricette pronte
intro: Le cose che si fanno più spesso con pandas, complete e da copiare: pulire una tabella, convertire formati e preparare un report.
---

## Pulire una tabella sporca {#ricetta-pulisci}
tipo: ricetta
cosa: Una rubrica con spazi, maiuscole a caso, telefoni scritti in modi diversi, date sbagliate e righe doppie, riportata in ordine.
cerca: pulizia dati data cleaning normalizzare duplicati spazi telefono date sporco ripulire dataset
livello: medio
vedi: pandas.testo-strip, pandas.testo-solo-cifre, pandas.dup-elimina

### 1. Leggere i dati così come sono
cosa: Si legge tutto come testo con `dtype=str`: nessun tipo viene indovinato prima di aver guardato i dati.

```python
df = pd.read_csv(io.StringIO(testo), dtype=str)
```

### 2. Pulire i testi
cosa: `strip` toglie gli spazi, `title` e `lower` uniformano le maiuscole, un’espressione regolare lascia solo le cifre del telefono.

```python
df['nome'] = df['nome'].str.strip().str.title()
df['telefono'] = df['telefono'].str.replace(r'\D', '', regex=True)
```

### 3. Convertire le date
cosa: Con `errors='coerce'` le date impossibili diventano `NaT` e si possono contare.

```python
df['nato'] = pd.to_datetime(df['nato'], format='%d/%m/%Y', errors='coerce')
```

### 4. Togliere i doppioni
cosa: Si tiene una riga per ogni nome ed email e si rinumerano le righe.

```python
df = df.drop_duplicates(subset=['nome', 'email']).reset_index(drop=True)
```

### Completo

```python
import io

import pandas as pd

testo = '''nome,telefono,email,nato
 anna bianchi ,333-000-0101,ANNA@Example.com,12/05/1990
Marco Conti,333 000 0102,marco@example.com,03/11/1985
anna bianchi,333 000 0101,anna@example.com,12/05/1990
Sara Bruni,,sara@example.com,boh
'''

df = pd.read_csv(io.StringIO(testo), dtype=str)
df['nome'] = df['nome'].str.strip().str.title()
df['telefono'] = df['telefono'].str.replace(r'\D', '', regex=True)
df['email'] = df['email'].str.lower()
df['nato'] = pd.to_datetime(df['nato'], format='%d/%m/%Y', errors='coerce')
df = df.drop_duplicates(subset=['nome', 'email']).reset_index(drop=True)

print(df['nome'].tolist())
print(df['telefono'].tolist())
print(df['nato'].isna().tolist())
```

## Creare un report Excel dalla rubrica {#ricetta-report-excel}
tipo: ricetta
cosa: Unisce contatti e chiamate, somma i minuti per persona e salva un file Excel con intestazione, larghezze, formato dei numeri e filtro.
cerca: report excel xlsx groupby merge totale minuti xlsxwriter formattato esportare riepilogo
livello: avanzato
vedi: pandas.report-excel-formattato, pandas.unisci-merge, pandas.raggr-agg-nome

### 1. Leggere i due fogli
cosa: `sheet_name=None` restituisce un dizionario con una tabella per foglio; `skipfooter=1` scarta la riga dei totali.

```python
contatti = pd.read_excel('rubrica.xlsx', sheet_name='Contatti')
chiamate = pd.read_excel('rubrica.xlsx', sheet_name='Chiamate', skipfooter=1)
```

### 2. Sommare i minuti per contatto
cosa: Una riga per ogni contatto con numero di chiamate e minuti totali.

```python
totali = chiamate.groupby('contatto_id').agg(
    telefonate=('minuti', 'count'), minuti=('minuti', 'sum'))
```

### 3. Unire e ordinare
cosa: Un `merge` a sinistra tiene anche chi non ha chiamate; i mancanti diventano zero.

```python
report = contatti[['id', 'nome', 'cognome', 'citta']].merge(
    totali, left_on='id', right_index=True, how='left')
```

### 4. Scrivere il file formattato
cosa: Con `xlsxwriter` si impostano larghezze, riquadro bloccato e filtro dopo `to_excel`.

```python
with pd.ExcelWriter('report.xlsx', engine='xlsxwriter') as scrittore:
    report.to_excel(scrittore, sheet_name='Report', index=False)
```

### Completo

```python
import pandas as pd

contatti = pd.read_excel('rubrica.xlsx', sheet_name='Contatti')
chiamate = pd.read_excel('rubrica.xlsx', sheet_name='Chiamate', skipfooter=1)

totali = chiamate.groupby('contatto_id').agg(
    telefonate=('minuti', 'count'),
    minuti=('minuti', 'sum'),
)
report = contatti[['id', 'nome', 'cognome', 'citta']].merge(
    totali, left_on='id', right_index=True, how='left')
report[['telefonate', 'minuti']] = report[['telefonate', 'minuti']].fillna(0).astype(int)
report = report.sort_values('minuti', ascending=False)

with pd.ExcelWriter('report.xlsx', engine='xlsxwriter') as scrittore:
    report.to_excel(scrittore, sheet_name='Report', index=False)
    foglio = scrittore.sheets['Report']
    foglio.set_column('B:C', 14)
    foglio.set_column('D:D', 12)
    foglio.freeze_panes(1, 0)
    foglio.autofilter(0, 0, len(report), len(report.columns) - 1)

letto = pd.read_excel('report.xlsx')
print(letto.shape)
print(letto[['nome', 'minuti']].head(3).values.tolist())
print(int(letto['minuti'].sum()))
```

## Convertire un CSV in Excel, JSON e Parquet {#ricetta-converti-formati}
sintassi: df.to_excel(…) · df.to_json(…) · df.to_parquet(…)
cosa: Si legge il file una volta sola e lo si salva in più formati; ogni formato ha la sua funzione `to_*`.
cerca: convertire csv in xlsx json parquet conversione formato esportare salvare più formati
concetto: foglio.csv-in-xlsx
livello: base
vedi: pandas.csv-leggi, pandas.excel-scrivi, pandas.json-scrivi, pandas.parquet, excel.py-ricetta-csv-xlsx

```python
import pandas as pd

df = pd.read_csv('rubrica.csv', parse_dates=['nato'])
df.to_excel('rubrica-nuova.xlsx', index=False)
df.to_json('rubrica-nuova.json', orient='records', force_ascii=False, date_format='iso')
df.to_parquet('rubrica-nuova.parquet')
for formato in [pd.read_excel('rubrica-nuova.xlsx'), pd.read_json('rubrica-nuova.json'),
                pd.read_parquet('rubrica-nuova.parquet')]:
    print(formato.shape)
```

```uscita
(8, 9)
(8, 9)
(8, 9)
```
