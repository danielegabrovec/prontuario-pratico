---
argomento: csv-python
titolo: CSV in Python (modulo csv)
intro: Il modulo csv della libreria standard: niente da installare. Regola fissa: apri sempre il file con newline=''.
---

## Leggere un CSV riga per riga {#py-csv-reader}
sintassi: csv.reader(file, delimiter=',')
cosa: `csv.reader` restituisce ogni riga come lista di testi; la prima riga è l’intestazione, che si salta con `next`.
cerca: csv reader leggere righe liste intestazione next newline utf-8 tabella
concetto: foglio.csv-leggi
livello: base
vedi: py.csv-leggi, formati.csv-python-leggi, pandas.csv-leggi

Tutti i valori arrivano come stringhe, anche i numeri e le date: convertili tu.

```python
import csv

with open('rubrica.csv', newline='', encoding='utf-8') as file:
    lettore = csv.reader(file)
    intestazione = next(lettore)
    righe = list(lettore)
print(intestazione[:3])
print(len(righe), righe[0][1], righe[0][2])
```

```uscita
['id', 'nome', 'cognome']
8 Anna Bianchi
```

## Leggere un CSV come dizionari {#py-csv-dict}
sintassi: csv.DictReader(file, fieldnames=None)
cosa: `DictReader` usa la prima riga come nomi delle colonne: ogni riga diventa un dizionario e si legge per nome, non per posizione.
cerca: DictReader dizionari colonne nome filtrare righe tabella header
concetto: foglio.csv-leggi-record
livello: base
vedi: py.csv-leggi, excel.py-csv-reader

```python
import csv

with open('rubrica.csv', newline='', encoding='utf-8') as file:
    preferiti = [r['nome'] for r in csv.DictReader(file) if r['preferito'] == 'vero']
print(preferiti)
```

```uscita
['Anna', 'Giulia', 'Paolo']
```

## Scrivere righe in un CSV {#py-csv-writer}
sintassi: csv.writer(file).writerow(riga) · .writerows(righe)
cosa: `writer` trasforma le liste in righe CSV e aggiunge da solo le virgolette dove servono. Chiude le righe con `\r\n`.
cerca: csv writer writerow writerows scrivere righe salvare esportare tabella
concetto: foglio.csv-scrivi
livello: base
vedi: py.csv-scrivi, excel.py-csv-dictwriter

```python
import csv

righe = [['nome', 'telefono'], ['Anna', '333 000 0101'], ['Marco', '333 000 0102']]
with open('telefoni.csv', 'w', newline='', encoding='utf-8') as file:
    csv.writer(file).writerows(righe)
print(open('telefoni.csv', encoding='utf-8').read(), end='')
```

```uscita
nome,telefono
Anna,333 000 0101
Marco,333 000 0102
```

## Scrivere solo alcune colonne {#py-csv-dictwriter}
sintassi: csv.DictWriter(file, fieldnames=[…], extrasaction='ignore')
cosa: `DictWriter` scrive i dizionari nell’ordine di `fieldnames`. Con `extrasaction='ignore'` le chiavi che non sono nell’elenco vengono scartate, senza errore.
cerca: DictWriter fieldnames extrasaction ignore restval colonne scegliere sottoinsieme ValueError
concetto: foglio.csv-scrivi-record
livello: base
vedi: py.csv-scrivi, excel.py-csv-dict

Senza `extrasaction='ignore'`, una chiave in più fa lanciare `ValueError`.

```python
import csv

with open('rubrica.csv', newline='', encoding='utf-8') as sorgente:
    contatti = list(csv.DictReader(sorgente))
with open('nomi.csv', 'w', newline='', encoding='utf-8') as destinazione:
    scrittore = csv.DictWriter(destinazione, fieldnames=['nome', 'citta'], extrasaction='ignore')
    scrittore.writeheader()
    scrittore.writerows(contatti[:3])
print(open('nomi.csv', encoding='utf-8').read(), end='')
```

```uscita
nome,citta
Anna,Roma
Marco,Milano
Giulia,Torino
```

## Scrivere un CSV per Excel italiano {#py-csv-excel-scrivi}
sintassi: open(percorso, 'w', newline='', encoding='utf-8-sig') · csv.writer(file, delimiter=';')
cosa: Excel italiano apre bene un CSV con il punto e virgola come separatore e il BOM all’inizio: `utf-8-sig` aggiunge il BOM da solo.
cerca: excel italiano punto e virgola bom utf-8-sig accenti doppio clic aprire csv
concetto: foglio.csv-excel-scrivi
livello: base
vedi: excel.trappole-bom, excel.trappole-separatore, pandas.csv-excel-scrivi

Senza BOM Excel legge il file come ANSI e le lettere accentate si rovinano.

```python
import csv

righe = [['nome', 'prezzo'], ['Caffè', '1,20'], ['Tè', '0,90']]
with open('prezzi.csv', 'w', newline='', encoding='utf-8-sig') as file:
    csv.writer(file, delimiter=';').writerows(righe)
dati = open('prezzi.csv', 'rb').read()
print(dati[:3], dati.count(b';'))
```

```uscita
b'\xef\xbb\xbf' 3
```

## Leggere un CSV esportato da Excel italiano {#py-csv-excel-leggi}
sintassi: open(percorso, newline='', encoding='utf-8-sig') · csv.DictReader(file, delimiter=';')
cosa: Con `utf-8-sig` il BOM sparisce; senza, il primo nome di colonna comincia con un carattere invisibile e `riga['id']` dà `KeyError`.
cerca: excel csv bom utf-8-sig delimiter punto virgola keyerror invisibile ufeff
concetto: foglio.csv-excel-leggi
livello: base
vedi: py.csv-punto-e-virgola, py.io-utf8-sig, pandas.csv-excel-leggi

```python
import csv

with open('rubrica-excel.csv', newline='', encoding='utf-8-sig') as file:
    righe = list(csv.DictReader(file, delimiter=';'))
print(len(righe), list(righe[0])[0], righe[0]['nato'])
```

```uscita
8 id 12/05/1990
```

## Convertire i tipi dopo la lettura {#py-csv-tipi}
sintassi: int(testo) · date.fromisoformat(testo) · testo == 'vero'
cosa: Il CSV non ha tipi: tutto arriva come testo. Convertili subito dopo la lettura e gestisci i campi vuoti con un valore predefinito.
cerca: csv tipi conversione int date fromisoformat booleano campo vuoto None stringa numero
concetto: foglio.csv-tipi
livello: medio
vedi: excel.trappole-numeri-testo

```python
import csv
from datetime import date

with open('rubrica.csv', newline='', encoding='utf-8') as file:
    contatti = [
        {'id': int(r['id']), 'nome': r['nome'], 'preferito': r['preferito'] == 'vero',
         'nato': date.fromisoformat(r['nato']) if r['nato'] else None}
        for r in csv.DictReader(file)
    ]
print(contatti[0])
print(contatti[4]['nome'], contatti[4]['nato'])
```

```uscita
{'id': 1, 'nome': 'Anna', 'preferito': True, 'nato': datetime.date(1990, 5, 12)}
Sara None
```

## Leggere le date gg/mm/aaaa di un CSV {#py-csv-data-italiana}
sintassi: datetime.strptime(testo, '%d/%m/%Y').date()
cosa: Un CSV di Excel italiano scrive le date come `12/05/1990`: giorno prima del mese. `strptime` con `%d/%m/%Y` le converte in date vere; i campi vuoti vanno gestiti a parte.
cerca: data italiana gg/mm/aaaa strptime %d/%m/%Y formato csv excel giorno mese convertire
concetto: foglio.csv-tipi
livello: base
vedi: excel.py-csv-excel-leggi, excel.trappole-date-seriali

Con `fromisoformat` la data `12/05/1990` darebbe errore: vuole `1990-05-12`.

```python
import csv
from datetime import datetime

with open('rubrica-excel.csv', newline='', encoding='utf-8-sig') as file:
    nati = [datetime.strptime(r['nato'], '%d/%m/%Y').date() if r['nato'] else None
            for r in csv.DictReader(file, delimiter=';')]
print(nati[0], nati[4])
print([n.year for n in nati if n])
```

```uscita
1990-05-12 None
[1990, 1985, 1998, 1979, 1965, 2001, 1993]
```

## Mettere i testi tra virgolette {#py-csv-virgolette}
sintassi: csv.writer(file, quoting=csv.QUOTE_ALL | QUOTE_NONNUMERIC | QUOTE_MINIMAL | QUOTE_NONE)
cosa: Di norma le virgolette compaiono solo dove servono (`QUOTE_MINIMAL`). `QUOTE_NONNUMERIC` quota tutti i testi e lascia nudi i numeri; `QUOTE_ALL` quota tutto.
cerca: quoting QUOTE_ALL QUOTE_NONNUMERIC virgolette doppi apici testo numeri escapechar
concetto: foglio.csv-virgolette
livello: medio

Con `QUOTE_NONNUMERIC` in lettura il modulo converte in `float` i campi non quotati.

```python
import csv
import sys

scrittore = csv.writer(sys.stdout, quoting=csv.QUOTE_NONNUMERIC, lineterminator='\n')
scrittore.writerow(['Anna', 'Roma', 42, 1.5])
```

```uscita
"Anna","Roma",42,1.5
```

## Leggere un CSV da una stringa {#py-csv-da-stringa}
sintassi: csv.DictReader(testo.splitlines())
cosa: Il lettore accetta qualunque sequenza di righe: una stringa scaricata o incollata si passa con `splitlines()`, senza creare file.
cerca: csv stringa splitlines testo in memoria StringIO risposta http parse
concetto: foglio.csv-stringa
livello: medio
vedi: py.io-csv-stringio

Se i campi contengono a capo tra virgolette, usa `io.StringIO(testo, newline='')`: `splitlines()` li spezzerebbe.

```python
import csv

testo = 'nome,citta\nAnna,Roma\nMarco,Milano\n'
for riga in csv.DictReader(testo.splitlines()):
    print(riga['nome'], riga['citta'])
```

```uscita
Anna Roma
Marco Milano
```

## Leggere un CSV senza intestazione {#py-csv-senza-intestazione}
sintassi: csv.DictReader(file, fieldnames=['a', 'b', …])
cosa: Se il file non ha la riga dei nomi, passa tu `fieldnames`: la prima riga viene allora letta come dato e non come intestazione.
cerca: csv senza intestazione header fieldnames nomi colonne headerless prima riga dati
concetto: foglio.csv-senza-intestazione
livello: medio
vedi: pandas.csv-senza-intestazione

```python
import csv

testo = 'Anna,Roma\nMarco,Milano\n'
righe = list(csv.DictReader(testo.splitlines(), fieldnames=['nome', 'citta']))
print(len(righe), righe[0])
```

```uscita
2 {'nome': 'Anna', 'citta': 'Roma'}
```

## Contare le righe per valore {#py-csv-conta}
sintassi: Counter(r['colonna'] for r in csv.DictReader(file))
cosa: `Counter` conta quante righe hanno lo stesso valore in una colonna: la base di ogni riepilogo. `most_common(n)` restituisce i più frequenti.
cerca: counter contare raggruppare group by frequenza riepilogo colonna most_common
concetto: foglio.csv-conta
livello: medio

```python
import csv
from collections import Counter

with open('rubrica.csv', newline='', encoding='utf-8') as file:
    conteggio = Counter(r['citta'] for r in csv.DictReader(file) if r['citta'])
print(conteggio.most_common(2))
```

```uscita
[('Roma', 2), ('Milano', 2)]
```

## Indovinare il separatore {#py-csv-sniffer}
sintassi: csv.Sniffer().sniff(campione, delimiters=',;\t')
cosa: `Sniffer` guarda un campione del file e deduce separatore e virgolette. Limita `delimiters` ai candidati reali, altrimenti sbaglia più spesso.
cerca: sniffer sniff delimiter dialetto rilevare separatore automatico csv sconosciuto
concetto: foglio.csv-separatore-auto
livello: avanzato

Va bene per file di origine ignota; se conosci l’origine, scrivi il separatore direttamente.

```python
import csv

with open('rubrica-excel.csv', newline='', encoding='utf-8-sig') as file:
    dialetto = csv.Sniffer().sniff(file.read(1024), delimiters=',;\t')
    file.seek(0)
    righe = list(csv.reader(file, dialetto))
print(repr(dialetto.delimiter), len(righe))
```

```uscita
';' 9
```

## Registrare un dialetto con nome {#py-csv-dialetto}
sintassi: csv.register_dialect(nome, delimiter=';', …)
cosa: Un dialetto raccoglie separatore, virgolette e fine riga sotto un nome: lo scrivi una volta e lo passi a `reader` e `writer` con `dialect='nome'`.
cerca: register_dialect dialect dialetto delimiter quotechar lineterminator riutilizzare impostazioni csv
livello: avanzato

```python
import csv

csv.register_dialect('excel-it', delimiter=';', lineterminator='\r\n')
with open('rubrica-excel.csv', newline='', encoding='utf-8-sig') as file:
    print(next(csv.reader(file, dialect='excel-it'))[:3])
```

```uscita
['id', 'nome', 'cognome']
```
