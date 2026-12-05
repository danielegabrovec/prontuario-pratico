---
argomento: ricette
titolo: Ricette pronte
intro: Conversioni e report completi, passo per passo: da CSV a Excel e da Excel a CSV in Python, JavaScript, C#, Java e Go, più un riepilogo con totali e grafico.
---

## Convertire un CSV in Excel con openpyxl {#py-ricetta-csv-xlsx}
tipo: ricetta
cosa: Trasforma la rubrica CSV in un foglio Excel con tipi veri (numeri, booleani, date), intestazione in grassetto, larghezze adatte, riquadro bloccato e filtro.
cerca: csv in excel xlsx convertire openpyxl formattare intestazione larghezza colonne esportare
concetto: foglio.csv-in-xlsx
livello: medio
vedi: excel.py-csv-tipi, excel.py-openpyxl-nuovo, excel.py-openpyxl-font

### 1. Leggere il CSV
cosa: `csv.reader` restituisce liste di testi; la prima riga è l’intestazione.

```python
with open('rubrica.csv', newline='', encoding='utf-8') as file:
    righe = list(csv.reader(file))
```

### 2. Scrivere le righe con i tipi giusti
cosa: Converti id, booleano e data prima di `append`: il CSV contiene solo testi. I campi vuoti diventano celle vuote.

```python
ws.append([int(r[0]), *(c or None for c in r[1:7]), r[7] == 'vero',
           date.fromisoformat(r[8]) if r[8] else None])
```

### 3. Formattare
cosa: Grassetto e sfondo sulla prima riga, formato data sull’ultima colonna, larghezze dal contenuto, riquadro bloccato e filtro.

```python
ws.freeze_panes = 'A2'
ws.auto_filter.ref = ws.dimensions
```

### Completo

```python
import csv
from datetime import date

import openpyxl
from openpyxl.styles import Font, PatternFill

with open('rubrica.csv', newline='', encoding='utf-8') as file:
    righe = list(csv.reader(file))

wb = openpyxl.Workbook()
ws = wb.active
ws.title = 'Contatti'
ws.append(righe[0])
for r in righe[1:]:
    ws.append([int(r[0]), *(c or None for c in r[1:7]), r[7] == 'vero',
               date.fromisoformat(r[8]) if r[8] else None])

for cella in ws[1]:
    cella.font = Font(bold=True)
    cella.fill = PatternFill('solid', fgColor='DDEBF7')
for riga in ws.iter_rows(min_row=2, min_col=9, max_col=9):
    riga[0].number_format = 'dd/mm/yyyy'
for colonna in ws.columns:
    ws.column_dimensions[colonna[0].column_letter].width = max(len(str(c.value or '')) for c in colonna) + 2
ws.freeze_panes = 'A2'
ws.auto_filter.ref = ws.dimensions
wb.save('rubrica-formattata.xlsx')
print(ws.dimensions, ws.max_row - 1)
```

```uscita
A1:I9 8
```

## Creare un riepilogo con totali e grafico {#py-ricetta-riepilogo-grafico}
tipo: ricetta
cosa: Legge le chiamate da un file Excel, somma i minuti per contatto, scrive un nuovo foglio ordinato con una formula di totale e un grafico a barre.
cerca: report riepilogo totali somma per contatto grafico barre foglio nuovo openpyxl defaultdict
livello: medio
vedi: excel.py-openpyxl-grafico-barre, excel.py-openpyxl-formula

### 1. Sommare i minuti per contatto
cosa: Un `defaultdict(int)` accumula i minuti; si leggono solo le righe dei dati, senza la riga del totale.

```python
totali = defaultdict(int)
for _, contatto, _, minuti in chiamate.iter_rows(min_row=2, max_row=8, values_only=True):
    totali[contatto] += minuti
```

### 2. Scrivere il foglio di riepilogo
cosa: Le righe si ordinano dal totale più alto; l’ultima riga contiene una formula `SUM` sull’intervallo appena scritto.

```python
riepilogo.append(['Totale', f'=SUM(B2:B{n})'])
```

### 3. Aggiungere il grafico
cosa: Il grafico legge i valori dalla colonna dei minuti e le etichette dalla colonna dei nomi.

```python
riepilogo.add_chart(grafico, 'D2')
```

### Completo

```python
from collections import defaultdict

import openpyxl
from openpyxl.chart import BarChart, Reference

wb = openpyxl.load_workbook('rubrica.xlsx')
chiamate = wb['Chiamate']
totali = defaultdict(int)
for _, contatto, _, minuti in chiamate.iter_rows(min_row=2, max_row=8, values_only=True):
    totali[contatto] += minuti

riepilogo = wb.create_sheet('Riepilogo')
riepilogo.append(['contatto', 'minuti'])
for contatto, minuti in sorted(totali.items(), key=lambda voce: -voce[1]):
    riepilogo.append([contatto, minuti])
n = riepilogo.max_row
riepilogo.append(['Totale', f'=SUM(B2:B{n})'])

grafico = BarChart()
grafico.title = 'Minuti per contatto'
grafico.add_data(Reference(riepilogo, min_col=2, min_row=1, max_row=n), titles_from_data=True)
grafico.set_categories(Reference(riepilogo, min_col=1, min_row=2, max_row=n))
riepilogo.add_chart(grafico, 'D2')
wb.save('riepilogo.xlsx')
print(riepilogo['A2'].value, riepilogo['B2'].value, riepilogo.cell(row=n + 1, column=2).value)
```

```uscita
Giulia Amato 25 =SUM(B2:B6)
```

## Convertire un Excel in CSV con punto e virgola {#py-ricetta-xlsx-csv}
tipo: ricetta
cosa: Esporta il foglio dei contatti in un CSV con punto e virgola e BOM, convertendo le date in gg/mm/aaaa e i booleani in testo.
cerca: excel in csv xlsx convertire esportare openpyxl utf-8-sig punto e virgola date
concetto: foglio.xlsx-in-csv
livello: medio
vedi: excel.py-csv-excel-scrivi, excel.py-openpyxl-righe

### 1. Leggere il foglio
cosa: `iter_rows(values_only=True)` dà i valori già convertiti: date come `datetime`, booleani come `bool`, celle vuote come `None`.

```python
ws = openpyxl.load_workbook('rubrica.xlsx')['Contatti']
```

### 2. Convertire i valori in testo
cosa: Una piccola funzione decide come scrivere ogni tipo: vuoto per `None`, `vero`/`falso` per i booleani, `gg/mm/aaaa` per le date.

```python
def testo(valore):
    if isinstance(valore, datetime):
        return valore.strftime('%d/%m/%Y')
    return valore
```

### 3. Scrivere il CSV
cosa: `utf-8-sig` aggiunge il BOM e `delimiter=';'` il separatore che Excel italiano si aspetta.

```python
scrittore = csv.writer(file, delimiter=';')
```

### Completo

```python
import csv
from datetime import datetime

import openpyxl

ws = openpyxl.load_workbook('rubrica.xlsx')['Contatti']


def testo(valore):
    if valore is None:
        return ''
    if isinstance(valore, bool):
        return 'vero' if valore else 'falso'
    if isinstance(valore, datetime):
        return valore.strftime('%d/%m/%Y')
    return valore


with open('rubrica-da-excel.csv', 'w', newline='', encoding='utf-8-sig') as file:
    scrittore = csv.writer(file, delimiter=';')
    for riga in ws.iter_rows(values_only=True):
        scrittore.writerow([testo(v) for v in riga])
with open('rubrica-da-excel.csv', newline='', encoding='utf-8-sig') as file:
    print(file.read().splitlines()[1])
```

```uscita
1;Anna;Bianchi;333 000 0101;anna@example.com;Roma;Famiglia;vero;12/05/1990
```

## Convertire un CSV in Excel con ExcelJS {#js-ricetta-csv-xlsx}
tipo: ricetta
cosa: Legge la rubrica CSV con Papa Parse e la scrive in un file Excel con ExcelJS: colonne con larghezza, tipi veri, intestazione in grassetto, riquadro bloccato e filtro.
cerca: csv in excel xlsx convertire exceljs papaparse node esportare tabella colonne larghezza
concetto: foglio.csv-in-xlsx
livello: medio
vedi: excel.js-csv-papaparse-leggi, excel.js-exceljs-colonne

### 1. Leggere il CSV
cosa: Con `header: true` Papa Parse restituisce oggetti e, in `meta.fields`, i nomi delle colonne nell’ordine del file.

```js
const { data, meta } = Papa.parse(testo, { header: true, skipEmptyLines: true })
```

### 2. Definire le colonne
cosa: `ws.columns` fissa intestazione, chiave e larghezza di ogni colonna; poi `addRow` accetta gli oggetti.

```js
ws.columns = meta.fields.map((campo) => ({ header: campo, key: campo, width: 16 }))
```

### 3. Convertire i tipi e salvare
cosa: Id, booleano e data si convertono riga per riga; `writeFile` salva.

```js
ws.addRow({ ...riga, id: Number(riga.id), preferito: riga.preferito === 'vero' })
```

### Completo

```js
import { readFileSync } from 'node:fs'
import ExcelJS from 'exceljs'
import Papa from 'papaparse'

const testo = readFileSync('rubrica.csv', 'utf8')
const { data, meta } = Papa.parse(testo, { header: true, skipEmptyLines: true })

const wb = new ExcelJS.Workbook()
const ws = wb.addWorksheet('Contatti')
ws.columns = meta.fields.map((campo) => ({ header: campo, key: campo, width: 16 }))
for (const riga of data) {
  ws.addRow({
    ...riga,
    id: Number(riga.id),
    preferito: riga.preferito === 'vero',
    nato: riga.nato ? new Date(riga.nato) : null,
  })
}
ws.getColumn('nato').numFmt = 'dd/mm/yyyy'
ws.getRow(1).font = { bold: true }
ws.views = [{ state: 'frozen', ySplit: 1 }]
ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: meta.fields.length } }
await wb.xlsx.writeFile('rubrica-js.xlsx')

const letto = await new ExcelJS.Workbook().xlsx.readFile('rubrica-js.xlsx')
const foglio = letto.getWorksheet('Contatti')
console.log(foglio.rowCount, 'righe', foglio.columnCount, 'colonne')
```

```uscita
9 righe 9 colonne
```

## Convertire un CSV in Excel con ClosedXML {#cs-ricetta-csv-xlsx}
tipo: ricetta
cosa: Legge la rubrica con CsvHelper e la scrive con ClosedXML: i campi numerici diventano numeri, gli altri testi, le celle vuote restano vuote; intestazione in grassetto e riquadro bloccato.
cerca: csv in excel xlsx convertire csvhelper closedxml c# esportare tabella righe ciclo
concetto: foglio.csv-in-xlsx
livello: medio
vedi: excel.cs-csvhelper-manuale, excel.cs-closedxml-nuovo

### 1. Leggere l’intestazione
cosa: `Read` e `ReadHeader` portano CsvHelper sulla riga dei nomi; `HeaderRecord` li restituisce.

```csharp
csv.Read();
csv.ReadHeader();
var intestazione = csv.HeaderRecord!;
```

### 2. Copiare le righe
cosa: Per ogni campo `TryParse` decide se scrivere un numero o un testo; i campi vuoti si saltano.

```csharp
if (int.TryParse(testo, out var numero)) ws.Cell(riga, c + 1).Value = numero;
```

### 3. Rifinire e salvare
cosa: Grassetto sulla prima riga, riquadro bloccato, larghezze adattate al contenuto.

```csharp
ws.SheetView.FreezeRows(1);
ws.Columns().AdjustToContents();
```

### Completo

```csharp
#:package CsvHelper@33.1.0
#:package ClosedXML@0.105.1
#:property PublishAot=false

using System.Globalization;
using ClosedXML.Excel;
using CsvHelper;

using var csv = new CsvReader(new StreamReader("rubrica.csv"), CultureInfo.InvariantCulture);
csv.Read();
csv.ReadHeader();
var intestazione = csv.HeaderRecord!;

using var wb = new XLWorkbook();
var ws = wb.Worksheets.Add("Contatti");
for (var c = 0; c < intestazione.Length; c++)
    ws.Cell(1, c + 1).Value = intestazione[c];

var riga = 1;
while (csv.Read())
{
    riga++;
    for (var c = 0; c < intestazione.Length; c++)
    {
        var testo = csv.GetField(c) ?? "";
        if (int.TryParse(testo, out var numero)) ws.Cell(riga, c + 1).Value = numero;
        else if (testo.Length > 0) ws.Cell(riga, c + 1).Value = testo;
    }
}
ws.Row(1).Style.Font.Bold = true;
ws.SheetView.FreezeRows(1);
ws.Columns().AdjustToContents();
wb.SaveAs("rubrica-cs.xlsx");
Console.WriteLine(ws.RangeUsed()!.RangeAddress);
```

```uscita
A1:I9
```

## Convertire un Excel in CSV con POI {#java-ricetta-xlsx-csv}
tipo: ricetta
cosa: Esporta il foglio dei contatti in un CSV: `DataFormatter` trasforma ogni cella nel testo che Excel mostra, `CSVPrinter` scrive le righe con le virgolette giuste.
cerca: excel in csv xlsx convertire esportare poi DataFormatter CSVPrinter commons-csv java foglio
concetto: foglio.xlsx-in-csv
livello: medio
vedi: excel.java-poi-testo-formattato, excel.java-csv-scrivi

### 1. Aprire il file e il foglio
cosa: `WorkbookFactory.create` apre l’xlsx; il numero di colonne si ricava dalla riga dell’intestazione, perché le righe con celle vuote in fondo sono più corte.

```java
int colonne = wb.getSheet("Contatti").getRow(0).getLastCellNum();
```

### 2. Convertire ogni cella in testo
cosa: `formatCellValue` accetta anche una cella `null` e restituisce una stringa vuota.

```java
campi.add(formato.formatCellValue(riga.getCell(c)));
```

### 3. Scrivere con CSVPrinter
cosa: `printRecord` riceve la lista dei campi e aggiunge le virgolette solo dove servono.

```java
csv.printRecord(campi);
```

### Completo

```java
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.ArrayList;
import org.apache.commons.csv.*;
import org.apache.poi.ss.usermodel.*;

try (Workbook wb = WorkbookFactory.create(new File("rubrica.xlsx"));
     var scrittore = new FileWriter("rubrica-java.csv", StandardCharsets.UTF_8);
     var csv = new CSVPrinter(scrittore, CSVFormat.DEFAULT.builder().setRecordSeparator("\n").get())) {
    var formato = new DataFormatter();
    Sheet foglio = wb.getSheet("Contatti");
    int colonne = foglio.getRow(0).getLastCellNum();
    for (Row riga : foglio) {
        var campi = new ArrayList<String>();
        for (int c = 0; c < colonne; c++) campi.add(formato.formatCellValue(riga.getCell(c)));
        csv.printRecord(campi);
    }
}
var righe = Files.readAllLines(Path.of("rubrica-java.csv"));
System.out.println(righe.size() + " righe");
System.out.println(righe.get(1));
```

```uscita
9 righe
1,Anna,Bianchi,333 000 0101,anna@example.com,Roma,Famiglia,TRUE,1990-05-12
```

## Convertire un CSV in Excel con Excelize {#go-ricetta-csv-xlsx}
tipo: ricetta
cosa: Legge la rubrica con `encoding/csv` e la scrive con Excelize: ogni campo numerico diventa un numero, la prima riga è in grassetto e le colonne hanno una larghezza fissa.
cerca: csv in excel xlsx convertire excelize go encoding/csv esportare tabella SetCellValue stile
concetto: foglio.csv-in-xlsx
livello: medio
vedi: excel.go-csv-leggi, excel.go-excelize-nuovo

### 1. Leggere il CSV
cosa: `ReadAll` restituisce una lista di righe; ogni riga è una lista di testi.

```go
righe, err := csv.NewReader(file).ReadAll()
```

### 2. Scrivere le celle
cosa: `CoordinatesToCellName` converte colonna e riga (da 1) in un indirizzo come `B2`; `Atoi` decide se il campo è un numero.

```go
cella, _ := excelize.CoordinatesToCellName(c+1, r+1)
```

### 3. Stile e salvataggio
cosa: Uno stile con il grassetto si applica alla prima riga; `SaveAs` scrive il file.

```go
f.SetCellStyle("Sheet1", "A1", "I1", stile)
```

### Completo

```go
import (
	"encoding/csv"
	"fmt"
	"os"
	"strconv"

	"github.com/xuri/excelize/v2"
)

file, err := os.Open("rubrica.csv")
if err != nil {
	panic(err)
}
defer file.Close()
righe, err := csv.NewReader(file).ReadAll()
if err != nil {
	panic(err)
}

f := excelize.NewFile()
defer f.Close()
stile, _ := f.NewStyle(&excelize.Style{Font: &excelize.Font{Bold: true}})
for r, riga := range righe {
	for c, testo := range riga {
		cella, _ := excelize.CoordinatesToCellName(c+1, r+1)
		if numero, err := strconv.Atoi(testo); err == nil {
			f.SetCellValue("Sheet1", cella, numero)
		} else {
			f.SetCellValue("Sheet1", cella, testo)
		}
	}
}
f.SetCellStyle("Sheet1", "A1", "I1", stile)
f.SetColWidth("Sheet1", "A", "I", 16)
if err := f.SaveAs("rubrica-go.xlsx"); err != nil {
	panic(err)
}
letto, _ := f.GetRows("Sheet1")
fmt.Println(len(letto), "righe")
```

```uscita
9 righe
```
