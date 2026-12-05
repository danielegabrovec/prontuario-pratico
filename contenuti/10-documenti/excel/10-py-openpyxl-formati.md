---
argomento: py-openpyxl-formati
titolo: Python openpyxl: stili, formule e grafici
intro: Stili, larghezze, riquadri bloccati, filtri, convalide, formattazione condizionale, formule, grafici e immagini con openpyxl. Gli esempi salvano il file e lo rileggono per mostrare che il formato è stato scritto.
---

## Impostare grassetto, colore e dimensione {#py-openpyxl-font}
sintassi: cella.font = Font(bold=True, italic=False, size=12, color='FF0000', name='Calibri')
cosa: `Font` descrive il carattere della cella. Gli stili sono immutabili: per cambiarne uno crei un nuovo `Font` e lo assegni alla cella. I colori sono esadecimali `RRGGBB`.
cerca: openpyxl Font bold grassetto colore size dimensione carattere stile testo cella italic
concetto: foglio.stile-cella
livello: base
vedi: excel.py-xlsxwriter-formato

```python
import openpyxl
from openpyxl.styles import Font

wb = openpyxl.Workbook()
ws = wb.active
ws['A1'] = 'Rubrica'
ws['A1'].font = Font(bold=True, size=14, color='FF0000')
wb.save('stile.xlsx')
f = openpyxl.load_workbook('stile.xlsx').active['A1'].font
print(f.b, f.sz, f.color.rgb[2:])
```

```uscita
True 14.0 FF0000
```

## Colorare lo sfondo di una cella {#py-openpyxl-sfondo}
sintassi: cella.fill = PatternFill(fill_type='solid', fgColor='DDEBF7')
cosa: Lo sfondo è un `PatternFill`: con `fill_type='solid'` il colore di riempimento è `fgColor`. Senza `fill_type` non si vede niente.
cerca: openpyxl PatternFill fill sfondo colore riempimento cella solid fgColor start_color
concetto: foglio.sfondo
livello: base

```python
import openpyxl
from openpyxl.styles import PatternFill

wb = openpyxl.Workbook()
ws = wb.active
ws['A1'] = 'nome'
ws['A1'].fill = PatternFill(fill_type='solid', fgColor='DDEBF7')
wb.save('sfondo.xlsx')
r = openpyxl.load_workbook('sfondo.xlsx').active['A1'].fill
print(r.fill_type, r.fgColor.rgb[2:])
```

```uscita
solid DDEBF7
```

## Disegnare i bordi {#py-openpyxl-bordi}
sintassi: cella.border = Border(left=Side(style='thin'), right=…, top=…, bottom=…)
cosa: Un `Border` ha quattro lati, ognuno con un `Side` che dà stile (`thin`, `medium`, `dashed`…) e colore. I lati non indicati restano senza bordo.
cerca: openpyxl Border Side bordo thin medium cornice cella linea bottom top
concetto: foglio.bordo
livello: base

```python
import openpyxl
from openpyxl.styles import Border, Side

wb = openpyxl.Workbook()
ws = wb.active
ws['A1'] = 'nome'
ws['A1'].border = Border(bottom=Side(style='thin', color='000000'))
wb.save('bordi.xlsx')
b = openpyxl.load_workbook('bordi.xlsx').active['A1'].border
print(b.bottom.style, b.bottom.color.rgb[2:])
```

```uscita
thin 000000
```

## Allineare e mandare a capo il testo {#py-openpyxl-allineamento}
sintassi: cella.alignment = Alignment(horizontal='center', vertical='top', wrap_text=True)
cosa: `Alignment` regola l’allineamento orizzontale e verticale, il rientro e il testo a capo (`wrap_text`). Il testo a capo ingrandisce l’altezza della riga solo se non è fissata.
cerca: openpyxl Alignment horizontal vertical center wrap_text a capo allineamento testo cella rientro
concetto: foglio.allineamento
livello: base

```python
import openpyxl
from openpyxl.styles import Alignment

wb = openpyxl.Workbook()
ws = wb.active
ws['A1'] = 'Un testo molto lungo che va a capo'
ws['A1'].alignment = Alignment(horizontal='center', vertical='top', wrap_text=True)
wb.save('allinea.xlsx')
a = openpyxl.load_workbook('allinea.xlsx').active['A1'].alignment
print(a.horizontal, a.vertical, a.wrap_text)
```

```uscita
center top True
```

## Impostare il formato di numeri e date {#py-openpyxl-formato-numero}
sintassi: cella.number_format = '#,##0.00' | '0.0%' | 'dd/mm/yyyy' | '#,##0.00 "€"'
cosa: Il formato cambia come Excel mostra il valore, non il valore. I codici sono quelli inglesi: virgola per le migliaia e punto per i decimali. Excel li traduce nel formato del computer.
cerca: openpyxl number_format formato numero percentuale valuta euro data decimali migliaia codice formato
concetto: foglio.formato-numero
livello: base
vedi: excel.trappole-numeri-testo

```python
import openpyxl

wb = openpyxl.Workbook()
ws = wb.active
ws['A1'], ws['A2'] = 1234.5, 0.256
ws['A1'].number_format = '#,##0.00 "€"'
ws['A2'].number_format = '0.0%'
wb.save('numeri.xlsx')
nuovo = openpyxl.load_workbook('numeri.xlsx').active
print(nuovo['A1'].number_format, nuovo['A2'].number_format)
```

```uscita
#,##0.00 "€" 0.0%
```

## Definire uno stile con nome {#py-openpyxl-stile-nome}
sintassi: NamedStyle(name='titolo', font=…, fill=…) · wb.add_named_style(stile) · cella.style = 'titolo'
cosa: Uno stile con nome raccoglie font, riempimento e allineamento: lo registri una volta nella cartella e lo applichi a tante celle con una riga. Cambiandolo, cambiano tutte.
cerca: openpyxl NamedStyle add_named_style stile con nome riutilizzare formato intestazione cella style
livello: medio

```python
import openpyxl
from openpyxl.styles import Font, NamedStyle

wb = openpyxl.Workbook()
ws = wb.active
wb.add_named_style(NamedStyle(name='titolo', font=Font(bold=True, size=14)))
ws['A1'] = 'Rubrica'
ws['A1'].style = 'titolo'
wb.save('stili.xlsx')
cella = openpyxl.load_workbook('stili.xlsx').active['A1']
print(cella.style, cella.font.b)
```

```uscita
titolo True
```

## Impostare larghezza di colonne e altezza di righe {#py-openpyxl-larghezza}
sintassi: ws.column_dimensions['B'].width = 24 · ws.row_dimensions[1].height = 30
cosa: La larghezza è in caratteri e l’altezza in punti. Si impostano sul foglio, non sulla cella. Una colonna non impostata resta alla larghezza predefinita.
cerca: openpyxl column_dimensions width row_dimensions height larghezza colonna altezza riga ridimensionare
concetto: foglio.larghezza
livello: base

```python
import openpyxl

wb = openpyxl.Workbook()
ws = wb.active
ws.column_dimensions['B'].width = 24
ws.row_dimensions[1].height = 30
wb.save('larghezze.xlsx')
nuovo = openpyxl.load_workbook('larghezze.xlsx').active
print(nuovo.column_dimensions['B'].width, nuovo.row_dimensions[1].height)
```

```uscita
24.0 30.0
```

## Adattare la larghezza al contenuto {#py-openpyxl-larghezza-auto}
sintassi: max(len(str(c.value or '')) for c in colonna) + 2
cosa: openpyxl non misura il testo: stima la larghezza dalla cella più lunga di ogni colonna e aggiungi un piccolo margine. Con caratteri larghi o in grassetto la stima è approssimata.
cerca: openpyxl autofit larghezza automatica adattare colonne contenuto column_letter ws.columns max len
concetto: foglio.larghezza-auto
livello: medio

```python
import openpyxl

ws = openpyxl.load_workbook('rubrica.xlsx')['Contatti']
for colonna in ws.columns:
    lunghezza = max(len(str(c.value or '')) for c in colonna)
    ws.column_dimensions[colonna[0].column_letter].width = lunghezza + 2
print(ws.column_dimensions['B'].width, ws.column_dimensions['E'].width)
```

```uscita
8.0 20.0
```

## Unire più celle {#py-openpyxl-unisci}
sintassi: ws.merge_cells('A1:C1') · ws.unmerge_cells('A1:C1')
cosa: Unisce un intervallo in una sola cella: il valore resta nella cella in alto a sinistra e le altre vengono svuotate. Le celle unite si leggono con `ws.merged_cells.ranges`.
cerca: openpyxl merge_cells unmerge_cells unire celle intervallo merged_cells titolo centrato
concetto: foglio.unisci
livello: base

```python
import openpyxl

wb = openpyxl.Workbook()
ws = wb.active
ws['A1'] = 'Rubrica'
ws.merge_cells('A1:C1')
wb.save('unite.xlsx')
nuovo = openpyxl.load_workbook('unite.xlsx').active
print([str(r) for r in nuovo.merged_cells.ranges])
```

```uscita
['A1:C1']
```

## Bloccare le righe e le colonne iniziali {#py-openpyxl-blocca}
sintassi: ws.freeze_panes = 'A2'
cosa: Blocca tutto ciò che sta sopra e a sinistra della cella indicata: `'A2'` blocca la prima riga, `'B2'` la prima riga e la prima colonna. `None` toglie il blocco.
cerca: openpyxl freeze_panes bloccare riquadri riga intestazione colonna scorrimento fissare
concetto: foglio.blocca
livello: base

```python
import openpyxl

wb = openpyxl.Workbook()
ws = wb.active
ws.append(['nome', 'citta'])
ws.freeze_panes = 'A2'
wb.save('blocco.xlsx')
print(openpyxl.load_workbook('blocco.xlsx').active.freeze_panes)
```

```uscita
A2
```

## Attivare il filtro automatico {#py-openpyxl-filtro}
sintassi: ws.auto_filter.ref = 'A1:I9' · ws.auto_filter.ref = ws.dimensions
cosa: Mette le frecce di filtro sull’intestazione dell’intervallo. Il filtro non filtra niente da solo: ordina e nasconde solo quando l’utente lo usa in Excel.
cerca: openpyxl auto_filter ref filtro automatico intestazione frecce filtrare ordinare dimensions
concetto: foglio.filtro
livello: base

```python
import openpyxl

wb = openpyxl.Workbook()
ws = wb.active
ws.append(['nome', 'citta'])
ws.append(['Anna', 'Roma'])
ws.auto_filter.ref = ws.dimensions
wb.save('filtro.xlsx')
print(openpyxl.load_workbook('filtro.xlsx').active.auto_filter.ref)
```

```uscita
A1:B2
```

## Limitare i valori con un menu a tendina {#py-openpyxl-convalida-elenco}
sintassi: DataValidation(type='list', formula1='"A,B,C"') · ws.add_data_validation(dv) · dv.add('G2:G100')
cosa: La convalida dati mostra un menu a tendina e rifiuta altri valori. L’elenco è una stringa tra virgolette con le voci separate da virgola; `add` indica le celle interessate.
cerca: openpyxl DataValidation convalida dati elenco menu a tendina dropdown list add_data_validation
concetto: foglio.convalida
livello: medio

```python
import openpyxl
from openpyxl.worksheet.datavalidation import DataValidation

wb = openpyxl.Workbook()
ws = wb.active
dv = DataValidation(type='list', formula1='"Famiglia,Amici,Lavoro"', allow_blank=True)
dv.error, dv.showErrorMessage = 'Scegli un gruppo dall’elenco', True
ws.add_data_validation(dv)
dv.add('G2:G100')
wb.save('convalida.xlsx')
letto = openpyxl.load_workbook('convalida.xlsx').active.data_validations.dataValidation[0]
print(letto.type, letto.sqref, letto.formula1)
```

```uscita
list G2:G100 "Famiglia,Amici,Lavoro"
```

## Colorare le celle che superano una soglia {#py-openpyxl-condizionale}
sintassi: ws.conditional_formatting.add('D2:D8', CellIsRule(operator='greaterThan', formula=['10'], fill=…))
cosa: Una regola di formattazione condizionale applica uno stile alle celle che soddisfano la condizione e lo toglie quando non vale più. `CellIsRule` confronta il valore con una formula o un numero.
cerca: openpyxl conditional_formatting CellIsRule formattazione condizionale soglia maggiore colore regola celle
concetto: foglio.condizionale
livello: medio

```python
import openpyxl
from openpyxl.formatting.rule import CellIsRule
from openpyxl.styles import PatternFill

ws = openpyxl.load_workbook('rubrica.xlsx')['Chiamate']
rosso = PatternFill(start_color='FFC7CE', end_color='FFC7CE', fill_type='solid')
ws.conditional_formatting.add('D2:D8', CellIsRule(operator='greaterThan', formula=['10'], fill=rosso))
ws.parent.save('condizionale.xlsx')
regola = openpyxl.load_workbook('condizionale.xlsx')['Chiamate'].conditional_formatting
print([(str(c.sqref), c.rules[0].type) for c in regola])
```

```uscita
[('D2:D8', 'cellIs')]
```

## Evidenziare un’intera riga con una formula {#py-openpyxl-condizionale-formula}
sintassi: FormulaRule(formula=['$H2=TRUE'], font=…, fill=…)
cosa: `FormulaRule` applica lo stile all’intervallo quando la formula è vera. La formula si scrive per la prima cella dell’intervallo, con le colonne bloccate da `$`, e vale per tutte le righe.
cerca: openpyxl FormulaRule formattazione condizionale formula riga intera evidenziare preferiti espressione
concetto: foglio.condizionale-formula
livello: avanzato

```python
import openpyxl
from openpyxl.formatting.rule import FormulaRule
from openpyxl.styles import Font

wb = openpyxl.load_workbook('rubrica.xlsx')
ws = wb['Contatti']
ws.conditional_formatting.add('A2:I9', FormulaRule(formula=['$H2=TRUE'], font=Font(bold=True)))
wb.save('preferiti.xlsx')
regola = openpyxl.load_workbook('preferiti.xlsx')['Contatti'].conditional_formatting
print([(str(c.sqref), c.rules[0].formula) for c in regola])
```

```uscita
[('A2:I9', ['$H2=TRUE'])]
```

## Scrivere una formula {#py-openpyxl-formula}
sintassi: ws['D10'] = '=SUM(D2:D9)'
cosa: Una stringa che comincia con `=` diventa una formula. I nomi delle funzioni sono sempre inglesi (`SUM`, `IF`, `VLOOKUP`) e gli argomenti sono separati da virgola, anche se Excel è in italiano.
cerca: openpyxl formula scrivere SUM AVERAGE IF funzione inglese virgola somma cella uguale
concetto: foglio.formula
livello: base
vedi: excel.trappole-formule-non-calcolate

openpyxl non calcola la formula: il risultato compare quando il file viene aperto in Excel.

```python
import openpyxl

wb = openpyxl.Workbook()
ws = wb.active
for n in (10, 20, 30):
    ws.append([n])
ws['A4'] = '=SUM(A1:A3)'
ws['B4'] = '=IF(A4>50, "alto", "basso")'
wb.save('formule.xlsx')
nuovo = openpyxl.load_workbook('formule.xlsx').active
print(nuovo['A4'].value, nuovo['B4'].value)
```

```uscita
=SUM(A1:A3) =IF(A4>50, "alto", "basso")
```

## Inserire un grafico a barre {#py-openpyxl-grafico-barre}
sintassi: BarChart() · grafico.add_data(Reference(…), titles_from_data=True) · grafico.set_categories(…) · ws.add_chart(grafico, 'F2')
cosa: Un grafico usa riferimenti a intervalli del foglio: i dati (con l’intestazione come titolo della serie) e le categorie per l’asse. `add_chart` lo ancora alla cella indicata.
cerca: openpyxl BarChart grafico barre Reference add_data set_categories add_chart colonne istogramma
concetto: foglio.grafico
livello: medio

```python
import openpyxl
from openpyxl.chart import BarChart, Reference

wb = openpyxl.load_workbook('rubrica.xlsx')
ws = wb['Chiamate']
grafico = BarChart()
grafico.title = 'Minuti per chiamata'
grafico.add_data(Reference(ws, min_col=4, min_row=1, max_row=8), titles_from_data=True)
grafico.set_categories(Reference(ws, min_col=2, min_row=2, max_row=8))
ws.add_chart(grafico, 'F2')
wb.save('grafico.xlsx')
print(openpyxl.load_workbook('grafico.xlsx')['Chiamate']._charts[0].title is not None)
```

```uscita
True
```

## Inserire un grafico a torta {#py-openpyxl-grafico-torta}
sintassi: PieChart() · grafico.add_data(dati, titles_from_data=True) · grafico.set_categories(etichette)
cosa: Il grafico a torta usa una sola serie: i valori e le etichette delle fette. Funziona bene con pochi valori positivi che sommati hanno senso.
cerca: openpyxl PieChart torta grafico fette etichette Reference percentuali add_chart
concetto: foglio.grafico-torta
livello: medio

```python
import openpyxl
from openpyxl.chart import PieChart, Reference

wb = openpyxl.Workbook()
ws = wb.active
for riga in [('gruppo', 'contatti'), ('Famiglia', 2), ('Amici', 3), ('Lavoro', 2)]:
    ws.append(riga)
torta = PieChart()
torta.add_data(Reference(ws, min_col=2, min_row=1, max_row=4), titles_from_data=True)
torta.set_categories(Reference(ws, min_col=1, min_row=2, max_row=4))
ws.add_chart(torta, 'D2')
wb.save('torta.xlsx')
print(len(openpyxl.load_workbook('torta.xlsx').active._charts))
```

```uscita
1
```

## Inserire un’immagine {#py-openpyxl-immagine}
sintassi: Image('logo.png') · ws.add_image(immagine, 'E2')
cosa: `Image` richiede Pillow (`pip install pillow`). Imposta `width` e `height` in pixel prima di aggiungerla; la cella indicata è l’angolo in alto a sinistra.
cerca: openpyxl Image add_image inserire immagine logo png Pillow foglio ancorare
concetto: foglio.immagine
livello: medio

```python
import zipfile

import openpyxl
from openpyxl.drawing.image import Image

wb = openpyxl.Workbook()
ws = wb.active
logo = Image('logo.png')
logo.width = logo.height = 64
ws.add_image(logo, 'B2')
wb.save('immagine.xlsx')
print([n for n in zipfile.ZipFile('immagine.xlsx').namelist() if 'media' in n])
```

```uscita
['xl/media/image1.png']
```

## Trasformare un intervallo in tabella Excel {#py-openpyxl-tabella}
sintassi: Table(displayName='Rubrica', ref='A1:I9') · ws.add_table(tabella)
cosa: Una tabella Excel ha filtri, righe a fasce e un nome da usare nelle formule. Le intestazioni devono essere testi e diverse fra loro; non sovrapporre un filtro automatico.
cerca: openpyxl Table TableStyleInfo add_table tabella excel displayName righe fasce nome
concetto: foglio.tabella
livello: medio

```python
import openpyxl
from openpyxl.worksheet.table import Table, TableStyleInfo

wb = openpyxl.load_workbook('rubrica.xlsx')
ws = wb['Contatti']
ws.auto_filter.ref = None
tabella = Table(displayName='Rubrica', ref='A1:I9')
tabella.tableStyleInfo = TableStyleInfo(name='TableStyleMedium9', showRowStripes=True)
ws.add_table(tabella)
wb.save('tabella.xlsx')
print(openpyxl.load_workbook('tabella.xlsx')['Contatti'].tables['Rubrica'].ref)
```

```uscita
A1:I9
```

## Aggiungere un collegamento ipertestuale {#py-openpyxl-link}
sintassi: cella.hyperlink = 'https://…' · cella.style = 'Hyperlink'
cosa: Assegna l’indirizzo alla proprietà `hyperlink` della cella. Per l’aspetto da collegamento (blu e sottolineato) applica lo stile predefinito `Hyperlink`. Vale anche `mailto:`.
cerca: openpyxl hyperlink collegamento ipertestuale link url mailto cella stile Hyperlink
concetto: foglio.collegamento
livello: base

```python
import openpyxl

wb = openpyxl.Workbook()
ws = wb.active
ws['A1'] = 'Scrivi ad Anna'
ws['A1'].hyperlink = 'mailto:anna@example.com'
ws['A1'].style = 'Hyperlink'
wb.save('link.xlsx')
print(openpyxl.load_workbook('link.xlsx').active['A1'].hyperlink.target)
```

```uscita
mailto:anna@example.com
```

## Aggiungere un commento a una cella {#py-openpyxl-commento}
sintassi: cella.comment = Comment(testo, autore)
cosa: Il commento compare come nota gialla al passaggio del mouse. `width` e `height` del `Comment` ne cambiano la dimensione.
cerca: openpyxl Comment commento nota cella autore annotazione tooltip
livello: base

```python
import openpyxl
from openpyxl.comments import Comment

wb = openpyxl.Workbook()
ws = wb.active
ws['A1'] = 'Anna'
ws['A1'].comment = Comment('Telefono da verificare', 'Prontuario')
wb.save('commento.xlsx')
c = openpyxl.load_workbook('commento.xlsx').active['A1'].comment
print(c.text, '/', c.author)
```

```uscita
Telefono da verificare / Prontuario
```

## Nascondere righe, colonne e fogli {#py-openpyxl-nascondi}
sintassi: ws.column_dimensions['E'].hidden = True · ws.row_dimensions[3].hidden = True · ws.sheet_state = 'hidden'
cosa: Righe e colonne nascoste restano nel file e nelle formule. Un foglio nascosto si può rendere visibile da Excel; con `'veryHidden'` solo da codice.
cerca: openpyxl hidden nascondere riga colonna foglio sheet_state veryHidden visibilità
livello: medio

```python
import openpyxl

wb = openpyxl.load_workbook('rubrica.xlsx')
wb['Contatti'].column_dimensions['E'].hidden = True
wb['Contatti'].row_dimensions[3].hidden = True
wb['Chiamate'].sheet_state = 'hidden'
wb.save('nascosti.xlsx')
nuovo = openpyxl.load_workbook('nascosti.xlsx')
print(nuovo['Contatti'].column_dimensions['E'].hidden, nuovo['Chiamate'].sheet_state)
```

```uscita
True hidden
```

## Proteggere un foglio {#py-openpyxl-proteggi}
sintassi: ws.protection.sheet = True · cella.protection = Protection(locked=False)
cosa: Con la protezione attiva le celle `locked` (tutte, per impostazione predefinita) non si modificano. Sblocca quelle in cui l’utente può scrivere. La password è facoltativa e non è una vera cifratura.
cerca: openpyxl protection sheet proteggere foglio Protection locked celle bloccate sbloccare password
livello: avanzato

```python
import openpyxl
from openpyxl.styles import Protection

wb = openpyxl.Workbook()
ws = wb.active
ws['A1'].protection = Protection(locked=False)
ws.protection.sheet = True
wb.save('protetto.xlsx')
nuovo = openpyxl.load_workbook('protetto.xlsx').active
print(nuovo.protection.sheet, nuovo['A1'].protection.locked)
```

```uscita
True False
```

## Impostare la stampa {#py-openpyxl-stampa}
sintassi: ws.page_setup.orientation · ws.print_area · ws.print_title_rows · ws.page_setup.fitToWidth
cosa: Orientamento, area di stampa e righe da ripetere in ogni pagina si impostano sul foglio. `print_title_rows = '1:1'` ripete l’intestazione su ogni pagina.
cerca: openpyxl stampa page_setup orientation landscape print_area print_title_rows pagina stampare margini
livello: avanzato

```python
import openpyxl

wb = openpyxl.load_workbook('rubrica.xlsx')
ws = wb['Contatti']
ws.page_setup.orientation = 'landscape'
ws.print_area = 'A1:I9'
ws.print_title_rows = '1:1'
wb.save('stampa.xlsx')
nuovo = openpyxl.load_workbook('stampa.xlsx')['Contatti']
print(nuovo.page_setup.orientation, nuovo.print_area, nuovo.print_title_rows)
```

```uscita
landscape 'Contatti'!$A$1:$I$9 $1:$1
```

## Dare un nome a un intervallo {#py-openpyxl-nome-definito}
sintassi: wb.defined_names['Totale'] = DefinedName('Totale', attr_text="Chiamate!$D$9")
cosa: Un nome definito sostituisce un riferimento difficile da ricordare: nelle formule scrivi `=Totale` invece di `=Chiamate!$D$9`. Si legge e si cambia con `wb.defined_names`.
cerca: openpyxl DefinedName defined_names nome definito intervallo con nome riferimento formula attr_text
livello: avanzato

```python
import openpyxl
from openpyxl.workbook.defined_name import DefinedName

wb = openpyxl.load_workbook('rubrica.xlsx')
wb.defined_names['Totale'] = DefinedName('Totale', attr_text='Chiamate!$D$9')
wb.save('nomi.xlsx')
nomi = openpyxl.load_workbook('nomi.xlsx').defined_names
print(list(nomi), nomi['Totale'].attr_text)
```

```uscita
['Totale'] Chiamate!$D$9
```
