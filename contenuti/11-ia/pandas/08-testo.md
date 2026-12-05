---
argomento: testo
titolo: Testo: il metodo .str
intro: Pulire, cercare, dividere ed estrarre testo da una colonna intera con l’accessore .str, senza cicli.
---

## Cambiare maiuscole e minuscole {#testo-maiuscole}
sintassi: s.str.lower() · s.str.upper() · s.str.title() · s.str.capitalize()
cosa: Applicano la trasformazione a ogni testo della colonna; i mancanti restano mancanti.
cerca: lower upper title capitalize casefold maiuscolo minuscolo normalizzare caso str
livello: base

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
print(df['citta'].str.upper().tolist()[:3])
print(df['cognome'].str.lower().tolist()[:2])
print(pd.Series(['maria rossi']).str.title().tolist())
```

```uscita
['ROMA', 'MILANO', 'TORINO']
['bianchi', 'conti']
['Maria Rossi']
```

## Togliere gli spazi ai bordi {#testo-strip}
sintassi: s.str.strip() · s.str.lstrip() · s.str.rstrip()
cosa: Elimina spazi (o i caratteri indicati) all’inizio e alla fine di ogni testo: il primo passo di ogni pulizia.
cerca: strip trim spazi bianchi pulire lstrip rstrip caratteri iniziali finali
livello: base

```python
import pandas as pd

nomi = pd.Series(['  Anna ', 'Marco  ', ' Giulia'])
print(nomi.str.strip().tolist())
print(pd.Series(['--ciao--']).str.strip('-').tolist())
```

```uscita
['Anna', 'Marco', 'Giulia']
['ciao']
```

## Contare i caratteri di un testo {#testo-len}
sintassi: s.str.len()
cosa: Restituisce la lunghezza di ogni testo; per i mancanti il risultato è `NaN`, quindi la colonna diventa decimale.
cerca: len lunghezza caratteri contare numero lettere str.len più lungo
livello: base

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
lunghezze = df['nome'].str.len()
print(lunghezze.tolist())
print(df.loc[lunghezze.idxmax(), 'nome'])
```

```uscita
[4, 5, 6, 4, 4, 5, 5, 6]
Giulia
```

## Cercare un testo dentro una colonna {#testo-contains}
sintassi: s.str.contains(testo, case=True, regex=True, na=False)
cosa: Dà True per i valori che contengono il testo. Con `regex=False` il testo è letterale, con `case=False` ignora le maiuscole.
cerca: contains cercare filtrare contiene like sql substring regex case insensitive
livello: base

Con le espressioni regolari accese un punto o una parentesi hanno un significato speciale: per un testo letterale usa `regex=False`.

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
con_mi = df[df['citta'].str.contains('MI', case=False, na=False)]
print(con_mi['nome'].tolist())
print(df['email'].str.contains('@example.com', regex=False).sum())
```

```uscita
['Marco', 'Luca']
7
```

## Controllare come inizia o finisce un testo {#testo-startswith}
sintassi: s.str.startswith(prefisso) · s.str.endswith(suffisso)
cosa: Veri se il testo comincia o finisce con il prefisso indicato; accettano anche una tupla di alternative.
cerca: startswith endswith prefisso suffisso inizia finisce comincia termina filtrare
livello: base

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
print(df[df['nome'].str.startswith('A')]['nome'].tolist())
print(df['cognome'].str.endswith(('i', 'a')).sum())
```

```uscita
['Anna']
7
```

## Sostituire parte di un testo {#testo-replace}
sintassi: s.str.replace(cercato, nuovo, regex=False)
cosa: Sostituisce le occorrenze in ogni testo; con `regex=True` il testo cercato è un’espressione regolare.
cerca: str.replace sostituire testo regex pattern cambiare caratteri sub
livello: base
vedi: pandas.col-replace, pandas.testo-solo-cifre

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
sigle = df['telefono'].str.replace(' ', '-', regex=False)
print(sigle.tolist()[0])
print(df['email'].str.replace('@example.com', '@azienda.it', regex=False).tolist()[0])
```

```uscita
333-000-0101
anna@azienda.it
```

## Pulire un telefono con un’espressione regolare {#testo-solo-cifre}
sintassi: s.str.replace(r'\D', '', regex=True)
cosa: `\D` indica ogni carattere che non è una cifra: sostituendolo con niente restano i soli numeri.
cerca: regex solo cifre numeri telefono pulire D rimuovere spazi trattini normalizzare
livello: medio

```python
import pandas as pd

telefoni = pd.Series(['333 000 0101', '+39 333-000-0102', '(06) 1234'])
print(telefoni.str.replace(r'\D', '', regex=True).tolist())
```

```uscita
['3330000101', '393330000102', '061234']
```

## Dividere un testo in colonne {#testo-split}
sintassi: s.str.split(separatore, n=…, expand=True)
cosa: Con `expand=True` ogni parte diventa una colonna; senza, ogni riga contiene una lista.
cerca: split dividere separare spezzare colonne expand dominio email nome cognome
livello: base
vedi: pandas.explode

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
parti = df['email'].str.split('@', expand=True)
print(parti.shape, parti[1].dropna().unique().tolist())
print(df['telefono'].str.split(' ', n=1).str[1].tolist()[:2])
```

```uscita
(8, 2) ['example.com']
['000 0101', '000 0102']
```

## Prendere una parte di un testo {#testo-fetta}
sintassi: s.str[inizio:fine] · s.str.slice(inizio, fine) · s.str.get(posizione)
cosa: Le fette funzionano come sulle stringhe Python, applicate a tutta la colonna.
cerca: slice substring fetta primi caratteri iniziale ultimi caratteri indice posizione str.get
livello: medio

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
print(df['cognome'].str[:3].tolist()[:3])
print(df['nome'].str[0].tolist()[:3], df['telefono'].str[-4:].tolist()[:2])
```

```uscita
['Bia', 'Con', 'Ama']
['A', 'M', 'G'] ['0101', '0102']
```

## Estrarre una parte con un’espressione regolare {#testo-extract}
sintassi: s.str.extract(r'(gruppo)', expand=True)
cosa: Prende il contenuto dei gruppi tra parentesi del primo risultato: ogni gruppo diventa una colonna.
cerca: extract regex gruppi catturare estrarre pattern parentesi named group colonne
livello: medio

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
estratto = df['email'].str.extract(r'^(?P<utente>\w+)@(?P<dominio>[\w.]+)$')
print(estratto.columns.tolist())
print(estratto.iloc[0].tolist())
```

```uscita
['utente', 'dominio']
['anna', 'example.com']
```

## Estrarre tutte le occorrenze {#testo-findall}
sintassi: s.str.findall(pattern) · s.str.extractall(pattern)
cosa: `findall` mette in una lista tutte le corrispondenze di ogni riga; `extractall` le dispone una per riga con un indice a due livelli.
cerca: findall extractall tutte le occorrenze regex numeri hashtag pattern ripetuti
livello: avanzato

```python
import pandas as pd

nota = pd.Series(['chiamare il 333 e il 06', 'nessun numero'])
print(nota.str.findall(r'\d+').tolist())
print(nota.str.extractall(r'(\d+)')[0].tolist())
```

```uscita
[['333', '06'], []]
['333', '06']
```

## Unire due colonne di testo {#testo-unisci}
sintassi: df['a'] + ' ' + df['b'] · s.str.cat(altra, sep=' ')
cosa: Il segno `+` concatena colonne di testo riga per riga; `str.cat` permette un separatore e di gestire i mancanti.
cerca: concatenare unire colonne testo nome cognome cat join sep full name
livello: base
vedi: pandas.testo-join-colonna, pandas.raggr-unisci-testi

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
completo = df['nome'] + ' ' + df['cognome']
print(completo.tolist()[:2])
print(df['nome'].str.cat(df['citta'], sep=' - ', na_rep='?').tolist()[3:5])
```

```uscita
['Anna Bianchi', 'Marco Conti']
['Luca - Milano', 'Sara - ?']
```

## Unire i testi di una colonna in uno solo {#testo-join-colonna}
sintassi: ', '.join(s) · s.str.cat(sep=', ')
cosa: Un separatore di Python con `join` mette in fila tutti i valori di una colonna: utile per elenchi in un messaggio.
cerca: join unire elenco testo unico virgola lista nomi aggregare str.cat sep
livello: medio
vedi: pandas.raggr-unisci-testi

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
amici = df[df['gruppo'] == 'Amici']['nome']
print(', '.join(amici))
print(amici.str.cat(sep=' + '))
```

```uscita
Giulia, Sara, Elena
Giulia + Sara + Elena
```

## Riempire un testo con zeri o caratteri {#testo-zfill}
sintassi: s.str.zfill(larghezza) · s.str.pad(larghezza, side='left', fillchar='.')
cosa: `zfill` aggiunge zeri a sinistra fino alla larghezza data; `pad` fa lo stesso con un carattere a scelta.
cerca: zfill pad zeri iniziali riempire larghezza fissa codice cap padding allineare
livello: medio

```python
import pandas as pd

ids = pd.Series([7, 42, 105]).astype(str)
print(ids.str.zfill(4).tolist())
print(ids.str.pad(5, side='left', fillchar='.').tolist())
```

```uscita
['0007', '0042', '0105']
['....7', '...42', '..105']
```

## Contare le occorrenze di un carattere {#testo-count}
sintassi: s.str.count(pattern)
cosa: Conta quante volte il pattern compare in ogni testo; per un carattere speciale usa `\` davanti.
cerca: count occorrenze quante volte lettera vocali contare caratteri regex frequenza
livello: base

```python
import pandas as pd

nomi = pd.Series(['Anna', 'Marco', 'Giulia'])
print(nomi.str.count('a').tolist(), nomi.str.count('[aeiou]').tolist())
```

```uscita
[1, 1, 1] [1, 2, 4]
```

## Togliere gli accenti {#testo-accenti}
sintassi: s.str.normalize('NFKD').str.encode('ascii', 'ignore').str.decode('ascii')
cosa: La normalizzazione scompone le lettere accentate; la codifica ASCII scarta gli accenti e restano le lettere semplici.
cerca: accenti diacritici normalize unicode ascii rimuovere accenti città perché nfkd
livello: avanzato

```python
import pandas as pd

citta = pd.Series(['Forlì', 'Perugia', 'Niccolò'])
pulito = citta.str.normalize('NFKD').str.encode('ascii', 'ignore').str.decode('ascii')
print(pulito.tolist())
```

```uscita
['Forli', 'Perugia', 'Niccolo']
```

## Capire cosa succede ai mancanti nei metodi .str {#testo-mancanti}
sintassi: s.str.metodo(…, na=valore)
cosa: Su un valore mancante i metodi `.str` restituiscono mancante (le funzioni booleane come `contains` danno `False`): usa `na=` per scegliere.
cerca: na mancanti nan str metodi propagano contains false AttributeError accessor
livello: medio

Se la colonna contiene numeri o altri tipi e non solo testi, `.str` solleva `AttributeError: Can only use .str accessor with string values`.

```python
import pandas as pd

df = pd.read_csv('rubrica.csv')
print(df['citta'].str.len().tolist()[3:6])
print(df['citta'].str.contains('a').tolist()[3:6])
try:
    print(df['id'].str.len())
except AttributeError as errore:
    print(errore)
```

```uscita
[6.0, nan, 6.0]
[True, False, True]
Can only use .str accessor with string values, not integer
```
