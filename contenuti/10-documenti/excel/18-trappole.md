---
argomento: trappole
titolo: Trappole di Excel e dei CSV
intro: Gli errori più frequenti con Excel italiano: separatori, BOM, codifiche, date seriali, numeri che diventano testo, formule non calcolate. Gli esempi sono in Python, ma il problema è lo stesso in ogni linguaggio.
---

## Gestire punto e virgola e virgola decimale {#trappole-separatore}
sintassi: csv.DictReader(file, delimiter=';') · float(testo.replace(',', '.'))
cosa: Con le impostazioni italiane Excel scrive i CSV con il punto e virgola, perché la virgola è il separatore dei decimali: `1,20` è un numero, ma per Python è un testo da convertire.
cerca: csv excel italiano punto e virgola virgola decimale float replace separatore decimali
livello: base
vedi: excel.py-csv-excel-leggi, excel.py-csv-excel-scrivi

Lo stesso file con un Excel in inglese usa la virgola come separatore e il punto per i decimali: il separatore dipende dalle impostazioni regionali di chi lo salva.

```python
import csv
import io

testo = 'prodotto;prezzo\nCaffe;1,20\nCornetto;0,90\n'
righe = list(csv.DictReader(io.StringIO(testo), delimiter=';'))
totale = sum(float(r['prezzo'].replace(',', '.')) for r in righe)
print(round(totale, 2))
```

```uscita
2.1
```

## Togliere il BOM dal primo nome di colonna {#trappole-bom}
sintassi: open(percorso, newline='', encoding='utf-8-sig')
cosa: Excel salva i CSV UTF-8 con tre byte iniziali (il BOM). Letti come `utf-8` finiscono nel primo nome di colonna e `riga['id']` dà `KeyError`. Con `utf-8-sig` spariscono.
cerca: bom utf-8-sig ufeff byte order mark primo campo keyerror invisibile csv excel
livello: base
vedi: excel.py-csv-excel-leggi

Il BOM serve a Excel per riconoscere l’UTF-8: scrivendo un CSV per Excel va messo, leggendo un CSV da Excel va tolto.

```python
import csv

for codifica in ('utf-8', 'utf-8-sig'):
    with open('rubrica-excel.csv', newline='', encoding=codifica) as file:
        primo = next(csv.reader(file, delimiter=';'))[0]
    print(codifica, primo.encode('utf-8'))
```

```uscita
utf-8 b'\xef\xbb\xbfid'
utf-8-sig b'id'
```

## Leggere un CSV in Windows-1252 {#trappole-codifiche}
sintassi: dati.decode('cp1252') · open(percorso, encoding='cp1252')
cosa: I vecchi Excel e molti gestionali salvano i CSV in Windows-1252 («ANSI»). Letti come UTF-8 danno `UnicodeDecodeError` oppure lettere accentate rovinate (`CaffÃ¨`). Se l’UTF-8 fallisce, prova `cp1252`.
cerca: cp1252 windows-1252 ansi latin-1 iso-8859-1 UnicodeDecodeError codifica accenti rovinati csv
livello: medio

```python
dati = 'Caffè;1,20'.encode('cp1252')
try:
    dati.decode('utf-8')
except UnicodeDecodeError as errore:
    print('utf-8:', errore.reason)
print(ascii(dati.decode('cp1252')))
```

```uscita
utf-8: invalid continuation byte
'Caff\xe8;1,20'
```

## Convertire le date seriali di Excel {#trappole-date-seriali}
sintassi: date(1899, 12, 30) + timedelta(days=numero) · openpyxl.utils.datetime.from_excel(numero)
cosa: Excel salva una data come numero di giorni dal 30 dicembre 1899 (l’origine compensa un errore storico sul 1900 bisestile). Se leggi un numero, la cella non ha un formato data.
cerca: data seriale excel numero giorni 1899 from_excel timedelta 1900 bisestile data come
concetto: foglio.data-seriale
livello: medio
vedi: excel.py-openpyxl-leggi-data

Il formato data si imposta con `number_format`; i file dei Mac più vecchi usano l’origine 1904.

```python
from datetime import date, timedelta

from openpyxl.utils.datetime import from_excel

print(date(1899, 12, 30) + timedelta(days=33005))
print(from_excel(33005))
```

```uscita
1990-05-12
1990-05-12 00:00:00
```

## Conservare gli zeri iniziali di codici e telefoni {#trappole-numeri-testo}
sintassi: cella.value = '00123' · cella.number_format = '@' · cella.data_type
cosa: Una stringa resta testo (`'s'`), un numero perde gli zeri iniziali. Per codici e telefoni scrivi sempre testi. Un CSV aperto con il doppio clic perde gli zeri: importalo come testo.
cerca: zeri iniziali numeri come testo data_type telefono codice cap number_format @ stringa
livello: medio

```python
import openpyxl

ws = openpyxl.Workbook().active
ws['A1'] = '00123'
ws['A2'] = 123
ws['A3'] = '333 000 0101'
ws['A1'].number_format = '@'
print([(c.value, c.data_type) for c in ws['A']])
```

```uscita
[('00123', 's'), (123, 'n'), ('333 000 0101', 's')]
```

## Capire perché una formula non ha risultato {#trappole-formule-non-calcolate}
sintassi: load_workbook(file, data_only=True) → None per le formule mai calcolate
cosa: openpyxl e altre librerie salvano la formula ma non il risultato: il valore letto è `None` finché Excel o LibreOffice non aprono e salvano il file. Se serve il numero, calcolalo nel codice.
cerca: formula non calcolata data_only None cache valore risultato openpyxl ricalcolare fullCalcOnLoad
livello: medio
vedi: excel.py-openpyxl-formule-valori, excel.py-xlsxwriter-formula

Alcune librerie permettono di scrivere anche il risultato (`write_formula(…, value)` in XlsxWriter, `result` in ExcelJS).

```python
import openpyxl

wb = openpyxl.Workbook()
wb.active['A1'] = 5
wb.active['A2'] = '=A1*2'
wb.save('formula.xlsx')
print(openpyxl.load_workbook('formula.xlsx', data_only=True).active['A2'].value)
```

```uscita
None
```

## Scrivere le formule con i nomi inglesi {#trappole-formule-inglesi}
sintassi: '=SUM(A1:A3)' · '=IF(A1>0, "sì", "no")'
cosa: Nel file le funzioni sono sempre inglesi (`SUM`, `IF`) con gli argomenti separati da virgola; Excel italiano le mostra come `SOMMA`, `SE`. Scrivere `=SOMMA(…)` dal codice dà `#NOME?`.
cerca: formula italiano SOMMA SE CERCA.VERT inglese SUM IF nome funzione #NOME? separatore
livello: base

`openpyxl.utils.FORMULAE` è l’insieme dei nomi di funzione riconosciuti.

```python
from openpyxl.utils import FORMULAE

print('SUM' in FORMULAE, 'SOMMA' in FORMULAE, 'IF' in FORMULAE, 'SE' in FORMULAE)
```

```uscita
True False True False
```

## Evitare che un testo diventi una formula {#trappole-csv-injection}
sintassi: if valore.startswith(('=', '+', '-', '@')): valore = "'" + valore
cosa: Excel esegue come formula i campi che iniziano con `=`, `+`, `-` o `@`. Se esporti testi scritti da altri, un campo come `=HYPERLINK(…)` può servire a un attacco: prefissa un apostrofo.
cerca: csv injection formula injection sicurezza esportare excel apostrofo HYPERLINK owasp sanificare
livello: avanzato

In openpyxl lo stesso vale per l’.xlsx: una stringa che comincia con `=` viene scritta come formula.

```python
def sicuro(valore):
    if isinstance(valore, str) and valore[:1] in ('=', '+', '-', '@'):
        return "'" + valore
    return valore


print(sicuro('=1+1'), sicuro('Anna'), sicuro(-5))
```

```uscita
'=1+1 Anna -5
```

## Leggere un vecchio file .xls {#trappole-xls}
sintassi: pandas.read_excel('file.xls') (xlrd) · conversione in .xlsx con LibreOffice
cosa: Il formato `.xls` (fino a Excel 2003) non è `.xlsx`: openpyxl, ExcelJS e ClosedXML lo rifiutano. Lo leggono `xlrd` in Python, `calamine` in Rust, `HSSF` di POI in Java; oppure lo converti in `.xlsx`.
cerca: xls vecchio formato excel 2003 xlrd InvalidFileException HSSF openpyxl non supporta convertire
livello: medio
vedi: excel.libreoffice-converti

```python
import openpyxl
from openpyxl.utils.exceptions import InvalidFileException

try:
    openpyxl.load_workbook('vecchio.xls')
except InvalidFileException as errore:
    print('xlrd' in str(errore))
```

```uscita
True
```

## Conoscere i limiti di un foglio Excel {#trappole-limiti}
sintassi: 1.048.576 righe · 16.384 colonne (XFD) · 32.767 caratteri per cella
cosa: Un foglio ha al massimo 1.048.576 righe e 16.384 colonne; una cella contiene al massimo 32.767 caratteri. Oltre, le librerie ignorano la scrittura o danno errore: usa più fogli o un CSV.
cerca: limite righe 1048576 colonne 16384 XFD 32767 caratteri cella foglio troppo grande
livello: medio

```python
import xlsxwriter

wb = xlsxwriter.Workbook('limiti.xlsx')
ws = wb.add_worksheet()
print(ws.write(1048575, 16383, 'ultima cella'), ws.write(1048576, 0, 'oltre il limite'))
wb.close()
```

```uscita
0 -1
```
