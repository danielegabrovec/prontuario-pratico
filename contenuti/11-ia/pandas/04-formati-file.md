---
argomento: formati-file
titolo: Excel, JSON, database, Parquet, HTML e XML
intro: Ogni formato ha una funzione read_* e una to_*: Excel, ODS, JSON, SQL, Parquet, HTML e XML.
---

## Leggere un foglio Excel {#excel-leggi}
sintassi: pd.read_excel(percorso, sheet_name=0, header=0)
cosa: Legge un `.xlsx` in un DataFrame; se non dici il foglio prende il primo. Serve `openpyxl`.
cerca: read_excel xlsx excel aprire foglio openpyxl leggere cartella di lavoro importare dataframe
concetto: foglio.xlsx-leggi
livello: base
vedi: excel.py-openpyxl-apri

```python
import pandas as pd

df = pd.read_excel('rubrica.xlsx')
print(df.shape)
print(df[['id', 'preferito', 'nato']].dtypes)
```

```uscita
(8, 9)
id                    int64
preferito              bool
nato         datetime64[us]
dtype: object
```

## Scegliere il foglio da leggere {#excel-sheet-name}
sintassi: pd.read_excel(percorso, sheet_name='Nome' | indice | [nomi] | None)
cosa: Un nome o un indice dà un DataFrame; una lista o `None` danno un dizionario nome → DataFrame.
cerca: sheet_name fogli più fogli tutti i fogli dizionario di tabelle per nome
concetto: foglio.xlsx-fogli
livello: base

```python
import pandas as pd

chiamate = pd.read_excel('rubrica.xlsx', sheet_name='Chiamate')
tutti = pd.read_excel('rubrica.xlsx', sheet_name=None)
print(chiamate.shape)
print({nome: t.shape for nome, t in tutti.items()})
```

```uscita
(8, 4)
{'Contatti': (8, 9), 'Chiamate': (8, 4)}
```

## Elencare i fogli di un file Excel {#excel-nomi-fogli}
sintassi: pd.ExcelFile(percorso).sheet_names
cosa: `ExcelFile` apre il file una volta sola: elenchi i fogli e ne leggi quanti vuoi passando l’oggetto a `read_excel`.
cerca: ExcelFile sheet_names elenco fogli nomi dei fogli aprire una volta
livello: base

```python
import pandas as pd

with pd.ExcelFile('rubrica.xlsx') as xls:
    print(xls.sheet_names)
    contatti = pd.read_excel(xls, sheet_name='Contatti', usecols=['nome', 'citta'])
print(contatti.shape)
```

```uscita
['Contatti', 'Chiamate']
(8, 2)
```

## Leggere un intervallo di celle {#excel-intervallo}
sintassi: pd.read_excel(percorso, usecols='A:D', skiprows=n, nrows=n)
cosa: `usecols` accetta lettere di colonna di Excel (`'A:D'`); con `skiprows` e `nrows` ritagli le righe.
cerca: intervallo celle usecols A:D skiprows nrows ritagliare range excel lettere colonne
livello: medio

```python
import pandas as pd

df = pd.read_excel('rubrica.xlsx', sheet_name='Chiamate', usecols='A:D', nrows=3)
print(df.shape, list(df.columns))
```

```uscita
(3, 4) ['contatto_id', 'contatto', 'giorno', 'minuti']
```

## Leggere i risultati delle formule {#excel-formule}
sintassi: pd.read_excel(percorso, sheet_name='…', skipfooter=1)
cosa: pandas legge il valore memorizzato dell’ultimo calcolo, non la formula; `skipfooter` scarta una riga di totale.
cerca: formula valore calcolato cache totale somma skipfooter =SUM formule excel cella
concetto: foglio.formula-valore
livello: medio

Se il file è stato scritto da codice e mai aperto in Excel, le formule non hanno ancora un valore memorizzato e arrivano come `NaN`.

```python
import pandas as pd

df = pd.read_excel('rubrica.xlsx', sheet_name='Chiamate')
ultima = df.iloc[-1]
print(ultima['contatto_id'], int(ultima['minuti']))
senza_totale = pd.read_excel('rubrica.xlsx', sheet_name='Chiamate', skipfooter=1)
print(len(senza_totale), senza_totale['minuti'].sum())
```

```uscita
Totale 78
7 78
```

## Scrivere un file Excel {#excel-scrivi}
sintassi: df.to_excel(percorso, sheet_name='Foglio1', index=False)
cosa: Salva la tabella in un `.xlsx`; con `index=False` non scrive i numeri di riga.
cerca: to_excel salvare esportare xlsx scrivere excel foglio openpyxl index false
concetto: foglio.xlsx-scrivi
livello: base
vedi: pandas.excel-piu-fogli, excel.py-xlsxwriter-nuovo

```python
import pandas as pd

df = pd.read_csv('rubrica.csv', usecols=['nome', 'citta', 'nato'], parse_dates=['nato'])
df.to_excel('copia.xlsx', sheet_name='Contatti', index=False)
indietro = pd.read_excel('copia.xlsx')
print(indietro.shape, indietro['nato'].dtype)
```

```uscita
(8, 3) datetime64[us]
```

## Scrivere più fogli nello stesso file {#excel-piu-fogli}
sintassi: with pd.ExcelWriter(percorso) as scrittore: df.to_excel(scrittore, sheet_name='…')
cosa: `ExcelWriter` tiene il file aperto: ogni `to_excel` aggiunge un foglio, e alla fine il file si chiude da solo.
cerca: ExcelWriter più fogli sheet_name aggiungere foglio cartella più tabelle report excel
concetto: foglio.xlsx-aggiungi-foglio
livello: base

```python
import pandas as pd

contatti = pd.read_csv('rubrica.csv', usecols=['id', 'nome'])
chiamate = pd.read_excel('rubrica.xlsx', sheet_name='Chiamate', skipfooter=1)
with pd.ExcelWriter('report.xlsx') as scrittore:
    contatti.to_excel(scrittore, sheet_name='Contatti', index=False)
    chiamate.to_excel(scrittore, sheet_name='Chiamate', index=False)
print(pd.ExcelFile('report.xlsx').sheet_names)
```

```uscita
['Contatti', 'Chiamate']
```

## Aggiungere un foglio a un file esistente {#excel-aggiungi-foglio}
sintassi: pd.ExcelWriter(percorso, engine='openpyxl', mode='a', if_sheet_exists='replace')
cosa: Con `mode='a'` il file resta com’è e si aggiunge un foglio; `if_sheet_exists` decide cosa fare se esiste già.
cerca: ExcelWriter mode a append if_sheet_exists replace overlay aggiungere foglio sostituire foglio
concetto: foglio.xlsx-modifica
livello: avanzato

Solo `openpyxl` sa riaprire un file esistente: con `xlsxwriter`, spesso il motore predefinito in scrittura, arriva `Append mode is not supported`.

```python
import pandas as pd

pd.DataFrame({'x': [1]}).to_excel('cartella.xlsx', sheet_name='Uno', index=False)
with pd.ExcelWriter('cartella.xlsx', engine='openpyxl', mode='a',
                    if_sheet_exists='replace') as scrittore:
    pd.DataFrame({'y': [2, 3]}).to_excel(scrittore, sheet_name='Due', index=False)
    pd.DataFrame({'z': [9]}).to_excel(scrittore, sheet_name='Uno', index=False)
print(pd.ExcelFile('cartella.xlsx').sheet_names)
print(pd.read_excel('cartella.xlsx', sheet_name='Uno').columns.tolist())
```

```uscita
['Uno', 'Due']
['z']
```

## Leggere e scrivere un file ODS {#ods-leggi}
sintassi: pd.read_excel(percorso, engine='odf') · df.to_excel('file.ods', engine='odf')
cosa: I fogli di LibreOffice (`.ods`) si leggono come Excel, con il motore `odf` (pacchetto `odfpy`).
cerca: ods libreoffice opendocument odf odfpy engine calc foglio di calcolo
concetto: foglio.ods-leggi
livello: avanzato
vedi: excel.py-ods-pandas

```python
import pandas as pd

df = pd.read_excel('rubrica.ods', engine='odf', sheet_name='Chiamate')
print(df.shape)
df.head(2).to_excel('copia.ods', engine='odf', index=False)
print(pd.read_excel('copia.ods', engine='odf').shape)
```

```uscita
(7, 4)
(2, 4)
```

## Leggere un JSON di record {#json-leggi}
sintassi: pd.read_json(origine, orient='records', lines=False)
cosa: Un JSON con una lista di oggetti diventa una tabella; con `lines=True` legge un oggetto per riga (JSON Lines).
cerca: read_json json records orient lines jsonl ndjson leggere api risposta
concetto: dati.da-json
livello: base
vedi: py.json-loads, py.json-lines, pandas.json-normalize

```python
import io

import pandas as pd

testo = '[{"nome": "Anna", "minuti": 12}, {"nome": "Marco", "minuti": 4}]'
df = pd.read_json(io.StringIO(testo))
righe = '{"nome": "Anna"}\n{"nome": "Marco"}\n'
print(df['minuti'].tolist(), len(pd.read_json(io.StringIO(righe), lines=True)))
```

```uscita
[12, 4] 2
```

## Appiattire un JSON annidato {#json-normalize}
sintassi: pd.json_normalize(dati, record_path=…, meta=[…], sep='.')
cosa: Trasforma oggetti annidati in colonne piatte (`indirizzo.citta`); `record_path` e `meta` aprono le liste interne.
cerca: json_normalize annidato nested record_path meta appiattire flatten dizionari liste api
livello: medio

```python
import pandas as pd

dati = [
    {'nome': 'Anna', 'indirizzo': {'citta': 'Roma', 'cap': '00100'}},
    {'nome': 'Marco', 'indirizzo': {'citta': 'Milano', 'cap': '20121'}},
]
print(pd.json_normalize(dati).columns.tolist())
gruppi = [{'gruppo': 'Amici', 'membri': [{'nome': 'Giulia'}, {'nome': 'Sara'}]}]
print(pd.json_normalize(gruppi, record_path='membri', meta=['gruppo']).values.tolist())
```

```uscita
['nome', 'indirizzo.citta', 'indirizzo.cap']
[['Giulia', 'Amici'], ['Sara', 'Amici']]
```

## Leggere un file JSON con più tabelle {#json-file-annidato}
sintassi: pd.json_normalize(json.load(f)['chiave'])
cosa: Il file `dati.json` contiene tre liste (gruppi, contatti, chiamate): le leggi con `json` e ne fai un DataFrame per lista.
cerca: dati.json file json più liste chiavi json.load contatti chiamate gruppi
livello: medio

```python
import json

import pandas as pd

with open('dati.json', encoding='utf-8') as f:
    dati = json.load(f)
contatti = pd.json_normalize(dati['contatti'])
chiamate = pd.json_normalize(dati['chiamate'])
print(contatti.shape, chiamate.shape)
print(contatti['preferito'].dtype)
```

```uscita
(8, 9) (7, 4)
bool
```

## Scrivere un file JSON {#json-scrivi}
sintassi: df.to_json(percorso, orient='records', indent=2, force_ascii=False)
cosa: `orient='records'` produce una lista di oggetti, uno per riga; `force_ascii=False` lascia gli accenti leggibili.
cerca: to_json orient records indent force_ascii date_format salvare json esportare api
livello: base
vedi: py.json-indent, py.json-ensure-ascii

```python
import pandas as pd

df = pd.DataFrame({'nome': ['Niccolò'], 'minuti': [12]})
print(df.to_json(orient='records', force_ascii=False))
print(df.to_json(orient='split', force_ascii=False))
```

```uscita
[{"nome":"Niccolò","minuti":12}]
{"columns":["nome","minuti"],"index":[0],"data":[["Niccolò",12]]}
```

## Leggere una tabella dal database con una query {#sql-leggi}
sintassi: pd.read_sql(query, connessione, params=…)
cosa: `read_sql` esegue una query e restituisce un DataFrame. Passa i valori con `params`, mai incollandoli nel testo.
cerca: read_sql read_sql_query sqlite3 query database select parametri params leggere tabella
livello: base
vedi: dbcodice.py-sqlite-tutte, pandas.sql-sqlalchemy

```python
import sqlite3

import pandas as pd

with sqlite3.connect('rubrica.sqlite') as con:
    df = pd.read_sql('SELECT nome, citta FROM contatti WHERE citta = ?', con, params=('Milano',))
print(df['nome'].tolist())
```

```uscita
['Marco', 'Luca']
```

## Scrivere una tabella nel database {#sql-scrivi}
sintassi: df.to_sql(nome, connessione, if_exists='fail', index=False)
cosa: Crea la tabella e inserisce le righe; `if_exists` può essere `fail`, `replace` o `append`.
cerca: to_sql scrivere database sqlite tabella if_exists replace append salvare insert
livello: medio
vedi: dbcodice.py-sqlite-blocchi

```python
import sqlite3

import pandas as pd

df = pd.DataFrame({'nome': ['Anna', 'Marco'], 'minuti': [12, 4]})
with sqlite3.connect('prova.sqlite') as con:
    df.to_sql('totali', con, if_exists='replace', index=False)
    print(pd.read_sql('SELECT SUM(minuti) AS totale FROM totali', con)['totale'][0])
```

```uscita
16
```

## Collegarsi con SQLAlchemy {#sql-sqlalchemy}
sintassi: create_engine('sqlite:///file.sqlite') · pd.read_sql_table(tabella, engine)
cosa: Con un `engine` di SQLAlchemy pandas parla con ogni database. `read_sql_table` legge una tabella intera.
cerca: sqlalchemy create_engine engine read_sql_table sqlite url connessione database
livello: medio
vedi: dbcodice.sa-core-connetti

```python
import pandas as pd
from sqlalchemy import create_engine

engine = create_engine('sqlite:///rubrica.sqlite')
chiamate = pd.read_sql_table('chiamate', engine)
print(chiamate.shape, chiamate['minuti'].sum())
```

```uscita
(7, 4) 78
```

## Leggere da PostgreSQL {#sql-postgres}
sintassi: create_engine(os.environ['PG_SQLALCHEMY_URL']) · pd.read_sql(query, engine)
cosa: Con PostgreSQL l’indirizzo si legge da una variabile d’ambiente, mai scritta nel codice.
cerca: postgresql postgres psycopg engine url DATABASE_URL variabile ambiente server database
livello: avanzato
vedi: dbcodice.py-pg-apri

L’indirizzo ha la forma `postgresql+psycopg://utente:password@host:5432/database` e va ricavato dalla configurazione del tuo ambiente.

```python
import os

import pandas as pd
from sqlalchemy import create_engine

engine = create_engine(os.environ['PG_SQLALCHEMY_URL'])
df = pd.read_sql('SELECT nome, citta FROM contatti ORDER BY id LIMIT 2', engine)
print(df['nome'].tolist())
```

```uscita
['Anna', 'Marco']
```

## Salvare e leggere in formato Parquet {#parquet}
sintassi: df.to_parquet(percorso) · pd.read_parquet(percorso, columns=[…])
cosa: Parquet è un formato binario a colonne: più piccolo e veloce del CSV, e conserva i tipi. Serve `pyarrow`.
cerca: parquet pyarrow to_parquet read_parquet formato colonnare binario veloce compresso tipi
livello: avanzato

```python
import os

import pandas as pd

df = pd.read_csv('rubrica.csv', parse_dates=['nato'])
df.to_parquet('rubrica.parquet')
indietro = pd.read_parquet('rubrica.parquet', columns=['nome', 'nato'])
print(indietro.shape, indietro['nato'].dtype, os.path.getsize('rubrica.parquet') > 0)
```

```uscita
(8, 2) datetime64[us] True
```

## Leggere le tabelle di una pagina HTML {#html-leggi}
sintassi: pd.read_html(percorso o StringIO, match='testo')
cosa: Restituisce una lista di DataFrame, uno per ogni `<table>` della pagina. Serve `lxml`.
cerca: read_html tabella html pagina web scraping table lxml leggere tabelle elenco
livello: medio
vedi: md.py-bs4-tabella

```python
import pandas as pd

tabelle = pd.read_html('pagina.html')
print(len(tabelle), tabelle[0].shape)
print(list(tabelle[0].columns))
```

```uscita
1 (8, 5)
['Nome', 'Cognome', 'Telefono', 'Email', 'Città']
```

## Leggere un file XML {#xml-leggi}
sintassi: pd.read_xml(percorso, xpath='.//elemento')
cosa: Con `xpath` scegli quali elementi ripetuti diventano righe; attributi ed elementi figli diventano colonne.
cerca: read_xml xml xpath elementi attributi lxml leggere file xml tabella
livello: avanzato
vedi: xml.py-lxml-xpath

```python
import pandas as pd

df = pd.read_xml('rubrica.xml', xpath='.//contatto')
print(df.shape)
print(df[['id', 'nome', 'cognome']].head(2).values.tolist())
```

```uscita
(8, 9)
[[1, 'Anna', 'Bianchi'], [2, 'Marco', 'Conti']]
```

## Scrivere una tabella come HTML {#html-scrivi}
sintassi: df.to_html(percorso, index=False)
cosa: Genera il codice `<table>` della tabella: utile per un’email o una pagina di report.
cerca: to_html html tabella report email pagina scrivere table index border classes
livello: medio

```python
import pandas as pd

df = pd.DataFrame({'nome': ['Anna'], 'minuti': [12]})
html = df.to_html(index=False)
print(html.splitlines()[0], '<td>Anna</td>' in html)
```

```uscita
<table border="1" class="dataframe"> True
```

## Scrivere una tabella in Markdown {#markdown-scrivi}
sintassi: df.to_markdown(index=False)
cosa: Restituisce la tabella come testo Markdown (con le barre verticali), pronto per un file `.md` o un messaggio. Serve il pacchetto `tabulate`.
cerca: to_markdown markdown tabulate tabella md github readme pipe table scrivere
livello: medio
prova: doc
vedi: pandas.html-scrivi

Senza `tabulate` arriva un `ImportError`: installalo con `pip install tabulate`.

```python
import pandas as pd

df = pd.DataFrame({'nome': ['Anna', 'Marco'], 'minuti': [12, 4]})
print(df.to_markdown(index=False))
```
