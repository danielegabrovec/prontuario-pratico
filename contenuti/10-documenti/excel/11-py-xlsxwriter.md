---
argomento: py-xlsxwriter
titolo: Python XlsxWriter: creare file Excel
intro: XlsxWriter solo scrive file .xlsx nuovi (non legge e non modifica): in cambio è veloce, ha molte funzioni di formattazione e usa poca memoria. Si installa con `pip install xlsxwriter`. Gli esempi rileggono il risultato con openpyxl.
---

## Creare un file Excel con XlsxWriter {#py-xlsxwriter-nuovo}
sintassi: xlsxwriter.Workbook(percorso) · wb.add_worksheet(nome) · ws.write(riga, colonna, valore) · wb.close()
cosa: `write` accetta le coordinate come `'A1'` o come riga e colonna da 0. Il file esiste solo dopo `close()`: senza, non viene scritto niente.
cerca: xlsxwriter Workbook add_worksheet write close creare xlsx nuovo scrivere pip install
concetto: foglio.xlsx-scrivi
livello: base
vedi: excel.py-openpyxl-nuovo

`write` riconosce da solo numeri, testi, date, booleani e formule (stringhe con `=`).

```python
import openpyxl
import xlsxwriter

wb = xlsxwriter.Workbook('nuovo.xlsx')
ws = wb.add_worksheet('Contatti')
ws.write('A1', 'nome')
ws.write(0, 1, 'citta')
ws.write(1, 0, 'Anna')
ws.write(1, 1, 'Roma')
wb.close()
print(openpyxl.load_workbook('nuovo.xlsx')['Contatti']['B2'].value)
```

```uscita
Roma
```

## Scrivere righe e colonne intere {#py-xlsxwriter-righe}
sintassi: ws.write_row(riga, colonna, lista) · ws.write_column(riga, colonna, lista)
cosa: `write_row` scrive una lista in orizzontale e `write_column` in verticale, a partire dalla cella indicata. Con `with` il file si chiude da solo.
cerca: xlsxwriter write_row write_column scrivere lista riga colonna enumerate ciclo dati
concetto: foglio.xlsx-aggiungi-riga
livello: base

```python
import openpyxl
import xlsxwriter

with xlsxwriter.Workbook('righe.xlsx') as wb:
    ws = wb.add_worksheet()
    ws.write_row(0, 0, ['nome', 'citta'])
    for r, (nome, citta) in enumerate([('Anna', 'Roma'), ('Marco', 'Milano')], start=1):
        ws.write_row(r, 0, [nome, citta])
    ws.write_column('D1', [1, 2, 3])
print(openpyxl.load_workbook('righe.xlsx').active.dimensions)
```

```uscita
A1:D3
```

## Formattare le celle con add_format {#py-xlsxwriter-formato}
sintassi: wb.add_format({'bold': True, 'bg_color': '#DDEBF7', 'border': 1, 'align': 'center'})
cosa: Un formato si crea una volta con `add_format` e si passa come ultimo argomento di `write`. Raccoglie carattere, colore, sfondo, bordo e allineamento.
cerca: xlsxwriter add_format formato bold font_color bg_color border align grassetto colore sfondo bordo
concetto: foglio.stile-cella
livello: base
vedi: excel.py-openpyxl-font

I colori si scrivono `#RRGGBB`. Un formato si riusa su quante celle vuoi.

```python
import openpyxl
import xlsxwriter

wb = xlsxwriter.Workbook('stile.xlsx')
ws = wb.add_worksheet()
titolo = wb.add_format({'bold': True, 'font_color': '#FF0000', 'bg_color': '#DDEBF7', 'border': 1, 'align': 'center'})
ws.write('A1', 'Rubrica', titolo)
wb.close()
c = openpyxl.load_workbook('stile.xlsx').active['A1']
print(c.font.b, c.fill.fgColor.rgb[2:], c.border.left.style, c.alignment.horizontal)
```

```uscita
True DDEBF7 thin center
```

## Formattare numeri, valute e percentuali {#py-xlsxwriter-formato-numero}
sintassi: wb.add_format({'num_format': '#,##0.00 "€"'})
cosa: `num_format` usa i codici di formato di Excel, scritti all’inglese (`,` migliaia, `.` decimali). Excel li mostra secondo le impostazioni regionali del computer.
cerca: xlsxwriter num_format formato numero valuta euro percentuale decimali migliaia codice
concetto: foglio.formato-numero
livello: base
vedi: excel.py-openpyxl-formato-numero

```python
import openpyxl
import xlsxwriter

wb = xlsxwriter.Workbook('numeri.xlsx')
ws = wb.add_worksheet()
ws.write('A1', 1234.5, wb.add_format({'num_format': '#,##0.00 "€"'}))
ws.write('A2', 0.256, wb.add_format({'num_format': '0.0%'}))
wb.close()
f = openpyxl.load_workbook('numeri.xlsx').active
print(f['A1'].number_format, f['A2'].number_format)
```

```uscita
#,##0.00 "€" 0.0%
```

## Scrivere le date {#py-xlsxwriter-data}
sintassi: ws.write_datetime(cella, datetime, formato) · Workbook(file, {'default_date_format': 'dd/mm/yyyy'})
cosa: Una data va scritta con un formato data, altrimenti Excel mostra il numero seriale. Con l’opzione `default_date_format` il formato vale per tutte le date della cartella.
cerca: xlsxwriter write_datetime date datetime formato data default_date_format numero seriale excel
concetto: foglio.xlsx-data
livello: base
vedi: excel.trappole-date-seriali

```python
from datetime import date, datetime

import openpyxl
import xlsxwriter

wb = xlsxwriter.Workbook('date.xlsx', {'default_date_format': 'dd/mm/yyyy'})
ws = wb.add_worksheet()
ws.write_datetime('A1', datetime(2027, 5, 3, 10, 30))
ws.write('A2', date(2027, 6, 10))
wb.close()
f = openpyxl.load_workbook('date.xlsx').active
print(f['A1'].value, f['A2'].value, f['A2'].number_format)
```

```uscita
2027-05-03 10:30:00 2027-06-10 00:00:00 dd/mm/yyyy
```

## Scrivere una formula con il suo risultato {#py-xlsxwriter-formula}
sintassi: ws.write_formula(cella, '=SUM(A1:A3)', formato, valore)
cosa: XlsxWriter non calcola: salva il risultato `0` e chiede a Excel di ricalcolare all’apertura. Passando `valore` salvi il risultato corretto, che i programmi che non ricalcolano leggono subito.
cerca: xlsxwriter write_formula formula valore risultato cache ricalcolare SUM visualizzatore anteprima
concetto: foglio.formula
livello: medio
vedi: excel.trappole-formule-non-calcolate

Le funzioni si scrivono in inglese, con la virgola come separatore degli argomenti.

```python
import openpyxl
import xlsxwriter

wb = xlsxwriter.Workbook('formule.xlsx')
ws = wb.add_worksheet()
ws.write_column('A1', [10, 20, 30])
ws.write_formula('A4', '=SUM(A1:A3)', None, 60)
wb.close()
formula = openpyxl.load_workbook('formule.xlsx').active['A4'].value
valore = openpyxl.load_workbook('formule.xlsx', data_only=True).active['A4'].value
print(formula, valore)
```

```uscita
=SUM(A1:A3) 60
```

## Impostare larghezza di colonne e altezza di righe {#py-xlsxwriter-larghezza}
sintassi: ws.set_column('A:A', 20) · ws.set_column(1, 3, 12) · ws.set_row(0, 30) · ws.autofit()
cosa: `set_column` accetta una lettera, un intervallo (`'B:D'`) o due indici numerici; `set_row` l’altezza in punti. `autofit()` stima le larghezze dal contenuto già scritto: chiamalo alla fine.
cerca: xlsxwriter set_column set_row larghezza altezza colonna riga autofit adattare ridimensionare
concetto: foglio.larghezza
livello: base

```python
import openpyxl
import xlsxwriter

wb = xlsxwriter.Workbook('larghezze.xlsx')
ws = wb.add_worksheet()
ws.set_column('A:A', 20)
ws.set_row(0, 30)
ws.write('A1', 'Rubrica')
wb.close()
f = openpyxl.load_workbook('larghezze.xlsx').active
print(int(f.column_dimensions['A'].width), f.row_dimensions[1].height)
```

```uscita
20 30.0
```

## Unire più celle {#py-xlsxwriter-unisci}
sintassi: ws.merge_range('A1:C1', testo, formato)
cosa: `merge_range` unisce l’intervallo e scrive il valore nella cella unita con il formato indicato. Non usare `write` sulle celle già unite.
cerca: xlsxwriter merge_range unire celle intervallo titolo centrato formato
concetto: foglio.unisci
livello: base
vedi: excel.py-openpyxl-unisci

```python
import openpyxl
import xlsxwriter

wb = xlsxwriter.Workbook('unite.xlsx')
ws = wb.add_worksheet()
ws.merge_range('A1:C1', 'Rubrica', wb.add_format({'bold': True, 'align': 'center'}))
wb.close()
f = openpyxl.load_workbook('unite.xlsx').active
print([str(r) for r in f.merged_cells.ranges], f['A1'].value)
```

```uscita
['A1:C1'] Rubrica
```

## Bloccare la prima riga e attivare il filtro {#py-xlsxwriter-blocca}
sintassi: ws.freeze_panes(1, 0) · ws.autofilter('A1:B2')
cosa: `freeze_panes(riga, colonna)` blocca le righe e le colonne sopra e a sinistra di quella posizione; `autofilter` mette le frecce di filtro sull’intervallo.
cerca: xlsxwriter freeze_panes autofilter bloccare riquadri filtro automatico intestazione
concetto: foglio.blocca
livello: base
vedi: excel.py-openpyxl-blocca

```python
import openpyxl
import xlsxwriter

wb = xlsxwriter.Workbook('blocco.xlsx')
ws = wb.add_worksheet()
ws.write_row('A1', ['nome', 'citta'])
ws.write_row('A2', ['Anna', 'Roma'])
ws.freeze_panes(1, 0)
ws.autofilter('A1:B2')
wb.close()
f = openpyxl.load_workbook('blocco.xlsx').active
print(f.freeze_panes, f.auto_filter.ref)
```

```uscita
A2 A1:B2
```

## Aggiungere un menu a tendina {#py-xlsxwriter-convalida}
sintassi: ws.data_validation('G2:G100', {'validate': 'list', 'source': […]})
cosa: `data_validation` limita i valori ammessi: `list` mostra il menu a tendina, `integer` e `decimal` fissano un intervallo, `date` limiti di data. `error_message` spiega l’errore.
cerca: xlsxwriter data_validation convalida elenco menu a tendina dropdown list source error_message
concetto: foglio.convalida
livello: medio
vedi: excel.py-openpyxl-convalida-elenco

```python
import openpyxl
import xlsxwriter

wb = xlsxwriter.Workbook('convalida.xlsx')
ws = wb.add_worksheet()
ws.data_validation('G2:G100', {'validate': 'list', 'source': ['Famiglia', 'Amici', 'Lavoro'],
                               'error_message': 'Scegli un gruppo'})
wb.close()
dv = openpyxl.load_workbook('convalida.xlsx').active.data_validations.dataValidation[0]
print(dv.type, dv.sqref, dv.formula1)
```

```uscita
list G2:G100 "Famiglia,Amici,Lavoro"
```

## Colorare le celle in base al valore {#py-xlsxwriter-condizionale}
sintassi: ws.conditional_format(intervallo, {'type': 'cell', 'criteria': '>', 'value': 10, 'format': formato})
cosa: La formattazione condizionale applica un formato alle celle che soddisfano il criterio. Oltre a `cell` ci sono i tipi `3_color_scale`, `data_bar`, `top` e `formula`.
cerca: xlsxwriter conditional_format formattazione condizionale criteria value scala colori data_bar soglia
concetto: foglio.condizionale
livello: medio
vedi: excel.py-openpyxl-condizionale

```python
import openpyxl
import xlsxwriter

wb = xlsxwriter.Workbook('condizionale.xlsx')
ws = wb.add_worksheet()
ws.write_column('A1', [5, 12, 30])
rosso = wb.add_format({'bg_color': '#FFC7CE', 'font_color': '#9C0006'})
ws.conditional_format('A1:A3', {'type': 'cell', 'criteria': '>', 'value': 10, 'format': rosso})
wb.close()
regole = openpyxl.load_workbook('condizionale.xlsx').active.conditional_formatting
print([(str(c.sqref), c.rules[0].type) for c in regole])
```

```uscita
[('A1:A3', 'cellIs')]
```

## Inserire un grafico {#py-xlsxwriter-grafico}
sintassi: wb.add_chart({'type': 'column'}) · grafico.add_series({…}) · ws.insert_chart('D2', grafico)
cosa: Il grafico si costruisce con `add_series` indicando nome, categorie e valori come riferimenti ai fogli (`'=Chiamate!$B$1:$B$3'`). Tipi: `column`, `bar`, `line`, `pie`, `scatter`, `area`.
cerca: xlsxwriter add_chart add_series insert_chart grafico colonne barre linee torta categories values
concetto: foglio.grafico
livello: medio
vedi: excel.py-openpyxl-grafico-barre

```python
import zipfile

import xlsxwriter

wb = xlsxwriter.Workbook('grafico.xlsx')
ws = wb.add_worksheet('Chiamate')
ws.write_column('A1', ['Anna', 'Marco', 'Giulia'])
ws.write_column('B1', [12, 4, 25])
grafico = wb.add_chart({'type': 'column'})
grafico.add_series({'name': 'Minuti', 'categories': '=Chiamate!$A$1:$A$3', 'values': '=Chiamate!$B$1:$B$3'})
ws.insert_chart('D2', grafico)
wb.close()
print([n for n in zipfile.ZipFile('grafico.xlsx').namelist() if 'charts/' in n])
```

```uscita
['xl/charts/chart1.xml']
```

## Inserire un’immagine {#py-xlsxwriter-immagine}
sintassi: ws.insert_image('B2', 'logo.png', {'x_scale': 0.5, 'y_scale': 0.5})
cosa: `insert_image` ancora l’immagine alla cella; `x_scale` e `y_scale` la ridimensionano. Formati accettati: PNG, JPEG, GIF, BMP. Non serve Pillow.
cerca: xlsxwriter insert_image immagine logo png scala x_scale inserire foto foglio
concetto: foglio.immagine
livello: medio

```python
import zipfile

import xlsxwriter

wb = xlsxwriter.Workbook('immagine.xlsx')
ws = wb.add_worksheet()
ws.insert_image('B2', 'logo.png', {'x_scale': 0.25, 'y_scale': 0.25})
wb.close()
print([n for n in zipfile.ZipFile('immagine.xlsx').namelist() if 'media' in n])
```

```uscita
['xl/media/image1.png']
```

## Creare una tabella Excel con i dati {#py-xlsxwriter-tabella}
sintassi: ws.add_table('A1:C4', {'columns': […], 'data': righe, 'style': 'Table Style Medium 9', 'name': …})
cosa: `add_table` scrive in un colpo intestazioni e dati e li trasforma in una tabella Excel con filtri e righe a fasce. L’intervallo deve contenere intestazione e righe.
cerca: xlsxwriter add_table tabella excel columns header data style name filtri fasce
concetto: foglio.tabella
livello: medio

```python
import openpyxl
import xlsxwriter

wb = xlsxwriter.Workbook('tabella.xlsx')
ws = wb.add_worksheet()
ws.add_table('A1:C3', {
    'columns': [{'header': 'nome'}, {'header': 'citta'}, {'header': 'minuti'}],
    'data': [['Anna', 'Roma', 12], ['Marco', 'Milano', 4]],
    'style': 'Table Style Medium 9', 'name': 'Chiamate'})
wb.close()
t = openpyxl.load_workbook('tabella.xlsx').active.tables['Chiamate']
print(t.name, t.ref)
```

```uscita
Chiamate A1:C3
```

## Scrivere un file grande con poca memoria {#py-xlsxwriter-memoria-costante}
sintassi: xlsxwriter.Workbook(file, {'constant_memory': True})
cosa: In modalità `constant_memory` ogni riga va su disco appena si passa alla successiva: la memoria resta bassa anche con milioni di righe. Le righe vanno scritte in ordine e non si torna indietro.
cerca: xlsxwriter constant_memory file grandi memoria milioni righe streaming ordine veloce
concetto: foglio.xlsx-scrivi-flusso
livello: avanzato
vedi: excel.py-openpyxl-solo-scrittura

```python
import openpyxl
import xlsxwriter

wb = xlsxwriter.Workbook('grande.xlsx', {'constant_memory': True})
ws = wb.add_worksheet()
for riga in range(10000):
    ws.write_row(riga, 0, [riga, riga * 2, f'riga {riga}'])
wb.close()
ws = openpyxl.load_workbook('grande.xlsx', read_only=True).active
print(sum(1 for _ in ws.iter_rows()))
```

```uscita
10000
```

## Creare il file in memoria senza scrivere su disco {#py-xlsxwriter-in-memoria}
sintassi: xlsxwriter.Workbook(BytesIO(), {'in_memory': True})
cosa: Passando un `BytesIO` il file nasce in memoria: utile per far scaricare l’Excel da un sito web senza file temporanei. Con `getvalue()` ottieni i byte da inviare.
cerca: xlsxwriter BytesIO in_memory scaricare web risposta http senza file temporaneo flask django
concetto: foglio.xlsx-byte
livello: medio
vedi: excel.js-exceljs-buffer, excel.cs-closedxml-memoria, excel.java-poi-memoria, excel.go-excelize-buffer, excel.rust-xlsxwriter-buffer

```python
import io

import xlsxwriter

buffer = io.BytesIO()
wb = xlsxwriter.Workbook(buffer, {'in_memory': True})
wb.add_worksheet().write('A1', 'Ciao')
wb.close()
dati = buffer.getvalue()
print(dati[:2], len(dati) > 1000)
```

```uscita
b'PK' True
```
