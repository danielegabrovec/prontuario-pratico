---
argomento: cs-closedxml
titolo: C# ClosedXML
intro: ClosedXML legge, modifica e scrive file .xlsx con un’API semplice, costruita sopra Open XML SDK. Si aggiunge con `#:package ClosedXML@0.105.1` (o `dotnet add package ClosedXML`). Calcola le formule, ma non crea grafici.
---

## Aprire un file Excel {#cs-closedxml-apri}
sintassi: new XLWorkbook(percorso) · wb.Worksheets · wb.Worksheet(nome | numero)
cosa: `XLWorkbook` apre il file; `Worksheets` elenca i fogli e `Worksheet("nome")` ne prende uno (anche per numero, da 1). Il file si chiude con `Dispose`, quindi usa `using`.
cerca: closedxml XLWorkbook Worksheets Worksheet aprire leggere xlsx excel LastRowUsed nuget
concetto: foglio.xlsx-leggi
livello: base
vedi: excel.py-openpyxl-apri

```csharp
#:package ClosedXML@0.105.1

using ClosedXML.Excel;

using var wb = new XLWorkbook("rubrica.xlsx");
Console.WriteLine(string.Join(", ", wb.Worksheets.Select(f => f.Name)));
Console.WriteLine(wb.Worksheet("Contatti").LastRowUsed()?.RowNumber());
```

```uscita
Contatti, Chiamate
9
```

## Leggere il valore di una cella {#cs-closedxml-cella}
sintassi: ws.Cell("B2").GetString() · ws.Cell(riga, colonna).GetDouble() · .GetDateTime() · .IsEmpty()
cosa: `Cell` si indica con le coordinate in testo o con riga e colonna da 1. I metodi `GetString`, `GetDouble`, `GetDateTime` e `GetBoolean` convertono il valore; `IsEmpty` dice se la cella è vuota.
cerca: closedxml Cell GetString GetDouble GetDateTime IsEmpty leggere cella valore coordinate data
concetto: foglio.xlsx-cella
livello: base

```csharp
#:package ClosedXML@0.105.1

using ClosedXML.Excel;

using var wb = new XLWorkbook("rubrica.xlsx");
var ws = wb.Worksheet("Contatti");
Console.WriteLine(ws.Cell("B2").GetString() + " " + ws.Cell(2, 3).GetString());
Console.WriteLine(ws.Cell("E9").IsEmpty());
Console.WriteLine(ws.Cell("I2").GetDateTime().ToString("yyyy-MM-dd") + " " + ws.Cell("A2").GetDouble());
```

```uscita
Anna Bianchi
True
1990-05-12 1
```

## Leggere le righe in una lista di oggetti {#cs-closedxml-righe}
sintassi: ws.RowsUsed().Skip(1).Select(r => new T(r.Cell(2).GetString(), …))
cosa: `RowsUsed` restituisce solo le righe con dati; con `Skip(1)` salti l’intestazione. Per ogni riga leggi le celle per numero di colonna e costruisci l’oggetto.
cerca: closedxml RowsUsed righe lista oggetti record Linq Skip intestazione cella colonna leggere
concetto: foglio.xlsx-record
livello: base

```csharp
#:package ClosedXML@0.105.1

using ClosedXML.Excel;

using var wb = new XLWorkbook("rubrica.xlsx");
var contatti = wb.Worksheet("Contatti").RowsUsed().Skip(1)
    .Select(r => new Contatto(r.Cell(2).GetString(), r.Cell(6).GetString())).ToList();
Console.WriteLine($"{contatti.Count} {contatti[0].Nome} [{contatti[4].Citta}]");

record Contatto(string Nome, string Citta);
```

```uscita
8 Anna []
```

## Leggere formule e risultati {#cs-closedxml-formule-leggi}
sintassi: cella.HasFormula · cella.FormulaA1 · cella.GetDouble()
cosa: Una cella con formula ha `HasFormula` vero e la formula in `FormulaA1` (senza il segno `=`). Il valore si legge come per le altre celle: ClosedXML usa quello salvato nel file o ricalcola.
cerca: closedxml HasFormula FormulaA1 formula risultato valore calcolato leggere cella
concetto: foglio.formula-valore
livello: medio
vedi: excel.trappole-formule-non-calcolate

```csharp
#:package ClosedXML@0.105.1

using ClosedXML.Excel;

using var wb = new XLWorkbook("rubrica.xlsx");
var cella = wb.Worksheet("Chiamate").Cell("D9");
Console.WriteLine($"{cella.HasFormula} {cella.FormulaA1} {cella.GetDouble()}");
```

```uscita
True SUM(D2:D8) 78
```

## Creare un file Excel nuovo {#cs-closedxml-nuovo}
sintassi: new XLWorkbook() · wb.Worksheets.Add(nome) · cella.Value = valore · wb.SaveAs(percorso)
cosa: Crei la cartella senza argomenti, aggiungi un foglio e assegni i valori alle celle: testi, numeri, date e booleani sono convertiti da soli. `SaveAs` scrive il file.
cerca: closedxml nuovo creare xlsx Worksheets.Add Value SaveAs scrivere salvare file excel
concetto: foglio.xlsx-scrivi
livello: base

```csharp
#:package ClosedXML@0.105.1

using ClosedXML.Excel;

using var wb = new XLWorkbook();
var ws = wb.Worksheets.Add("Contatti");
ws.Cell("A1").Value = "nome";
ws.Cell(1, 2).Value = "citta";
ws.Cell("A2").Value = "Anna";
ws.Cell("B2").Value = "Roma";
wb.SaveAs("nuovo.xlsx");
using var letto = new XLWorkbook("nuovo.xlsx");
Console.WriteLine(letto.Worksheet("Contatti").Cell("B2").GetString());
```

```uscita
Roma
```

## Scrivere una lista di oggetti come tabella {#cs-closedxml-tabella}
sintassi: ws.Cell("A1").InsertTable(elenco) · ws.Cell("A1").InsertData(elenco)
cosa: `InsertTable` scrive intestazione (i nomi delle proprietà) e una riga per oggetto, e crea una tabella Excel con filtri. `InsertData` scrive solo i dati, senza intestazione né tabella.
cerca: closedxml InsertTable InsertData lista oggetti tabella scrivere elenco record proprietà intestazione
concetto: foglio.xlsx-scrivi-record
livello: base

```csharp
#:package ClosedXML@0.105.1

using ClosedXML.Excel;

var contatti = new List<Contatto> { new("Anna", "Roma", 12), new("Marco", "Milano", 4) };
using var wb = new XLWorkbook();
wb.Worksheets.Add("Chiamate").Cell("A1").InsertTable(contatti);
wb.SaveAs("record.xlsx");
using var letto = new XLWorkbook("record.xlsx");
var ws = letto.Worksheet("Chiamate");
Console.WriteLine(ws.Cell("A1").GetString() + " " + ws.Cell("C3").GetString());

record Contatto(string Nome, string Citta, int Minuti);
```

```uscita
Nome 4
```

## Impostare lo stile di una cella {#cs-closedxml-stile}
sintassi: cella.Style.Font.Bold · .Fill.BackgroundColor · .Border.BottomBorder · .Alignment.Horizontal · .NumberFormat.Format
cosa: Lo stile si cambia con le proprietà di `cella.Style`: carattere, sfondo, bordi, allineamento e formato numerico. Lo stesso `Style` esiste su righe, colonne e intervalli.
cerca: closedxml Style Font Bold Fill BackgroundColor Border Alignment NumberFormat stile cella colore
concetto: foglio.stile-cella
livello: base

```csharp
#:package ClosedXML@0.105.1

using ClosedXML.Excel;

using var wb = new XLWorkbook();
var cella = wb.Worksheets.Add("Stile").Cell("A1");
cella.Value = 1234.5;
cella.Style.NumberFormat.Format = "#,##0.00";
cella.Style.Font.Bold = true;
cella.Style.Fill.BackgroundColor = XLColor.FromHtml("#DDEBF7");
cella.Style.Border.BottomBorder = XLBorderStyleValues.Thin;
wb.SaveAs("stile.xlsx");
using var letto = new XLWorkbook("stile.xlsx");
var s = letto.Worksheet("Stile").Cell("A1").Style;
Console.WriteLine($"{s.Font.Bold} {s.Fill.BackgroundColor.Color.Name} {s.Border.BottomBorder} {s.NumberFormat.Format}");
```

```uscita
True ffddebf7 Thin #,##0.00
```

## Scrivere una formula e calcolarla {#cs-closedxml-formula}
sintassi: cella.FormulaA1 = "SUM(A1:A3)" · cella.Value
cosa: A differenza di altre librerie, ClosedXML ha un motore di calcolo: leggendo il valore di una cella con formula la calcola. Le funzioni sono in inglese e le formule si scrivono senza `=`.
cerca: closedxml FormulaA1 formula calcolare SUM motore di calcolo valutare risultato cella Evaluate
concetto: foglio.formula
livello: medio

Non tutte le funzioni di Excel sono implementate: le più rare danno errore al calcolo.

```csharp
#:package ClosedXML@0.105.1

using ClosedXML.Excel;

using var wb = new XLWorkbook();
var ws = wb.Worksheets.Add("Formule");
ws.Cell("A1").Value = 10;
ws.Cell("A2").Value = 20;
ws.Cell("A3").Value = 30;
ws.Cell("A4").FormulaA1 = "SUM(A1:A3)";
Console.WriteLine(ws.Cell("A4").GetDouble() + " " + ws.Cell("A4").FormulaA1);
```

```uscita
60 SUM(A1:A3)
```

## Impostare larghezza di colonne e altezza di righe {#cs-closedxml-larghezza}
sintassi: ws.Column(1).Width = 20 · ws.Row(1).Height = 30 · ws.Columns().AdjustToContents()
cosa: Larghezza (in caratteri) e altezza (in punti) si impostano su `Column` e `Row`. `AdjustToContents` calcola la larghezza dal contenuto già scritto: chiamalo dopo aver riempito il foglio.
cerca: closedxml Column Width Row Height AdjustToContents larghezza colonna altezza riga adattare autofit
concetto: foglio.larghezza
livello: base

```csharp
#:package ClosedXML@0.105.1

using ClosedXML.Excel;

using var wb = new XLWorkbook();
var ws = wb.Worksheets.Add("Larghezze");
ws.Column(1).Width = 20;
ws.Row(1).Height = 30;
ws.Cell("B1").Value = "Un testo piuttosto lungo";
ws.Column(2).AdjustToContents();
wb.SaveAs("larghezze.xlsx");
using var letto = new XLWorkbook("larghezze.xlsx");
var f = letto.Worksheet("Larghezze");
Console.WriteLine($"{f.Column(1).Width} {f.Row(1).Height} {f.Column(2).Width > 15}");
```

```uscita
20 30 True
```

## Unire più celle {#cs-closedxml-unisci}
sintassi: ws.Range("A1:C1").Merge() · ws.Range("A1:C1").Unmerge()
cosa: `Merge` unisce l’intervallo in una cella sola; il valore da mostrare va nella prima cella. Gli intervalli uniti sono in `ws.MergedRanges`.
cerca: closedxml Merge Unmerge MergedRanges unire celle intervallo Range titolo centrato
concetto: foglio.unisci
livello: base

```csharp
#:package ClosedXML@0.105.1

using ClosedXML.Excel;

using var wb = new XLWorkbook();
var ws = wb.Worksheets.Add("Unite");
ws.Cell("A1").Value = "Rubrica";
ws.Range("A1:C1").Merge();
wb.SaveAs("unite.xlsx");
using var letto = new XLWorkbook("unite.xlsx");
Console.WriteLine(letto.Worksheet("Unite").MergedRanges.First().RangeAddress);
```

```uscita
A1:C1
```

## Bloccare la prima riga e attivare il filtro {#cs-closedxml-blocca}
sintassi: ws.SheetView.FreezeRows(1) · ws.Range("A1:B3").SetAutoFilter()
cosa: `FreezeRows` e `FreezeColumns` bloccano le prime righe o colonne. `SetAutoFilter` sull’intervallo dell’intestazione e dei dati mette le frecce di filtro.
cerca: closedxml FreezeRows FreezeColumns SetAutoFilter SheetView bloccare riquadri filtro automatico
concetto: foglio.blocca
livello: base

```csharp
#:package ClosedXML@0.105.1

using ClosedXML.Excel;

using var wb = new XLWorkbook();
var ws = wb.Worksheets.Add("Blocco");
ws.Cell("A1").InsertData(new[] { new[] { "nome", "citta" }, new[] { "Anna", "Roma" } });
ws.SheetView.FreezeRows(1);
ws.Range("A1:B2").SetAutoFilter();
wb.SaveAs("blocco.xlsx");
using var letto = new XLWorkbook("blocco.xlsx");
var f = letto.Worksheet("Blocco");
Console.WriteLine($"{f.SheetView.SplitRow} {f.AutoFilter.IsEnabled}");
```

```uscita
1 True
```

## Inserire un’immagine {#cs-closedxml-immagine}
sintassi: ws.AddPicture("logo.png").MoveTo(ws.Cell("B2")).Scale(0.5)
cosa: `AddPicture` carica il file e restituisce l’immagine; `MoveTo` la ancora a una cella e `Scale` la ridimensiona. Le immagini del foglio sono in `ws.Pictures`.
cerca: closedxml AddPicture MoveTo Scale immagine logo png inserire Pictures foto foglio
concetto: foglio.immagine
livello: medio

```csharp
#:package ClosedXML@0.105.1

using ClosedXML.Excel;

using var wb = new XLWorkbook();
var ws = wb.Worksheets.Add("Logo");
ws.AddPicture("logo.png").MoveTo(ws.Cell("B2")).Scale(0.25);
wb.SaveAs("immagine.xlsx");
using var letto = new XLWorkbook("immagine.xlsx");
Console.WriteLine(letto.Worksheet("Logo").Pictures.Count);
```

```uscita
1
```

## Aggiungere, copiare ed eliminare fogli {#cs-closedxml-fogli}
sintassi: wb.Worksheets.Add(nome) · ws.Position = n · ws.CopyTo(nome) · ws.Delete()
cosa: `Add` crea un foglio in fondo e `Position` lo sposta (le posizioni partono da 1); `CopyTo` duplica un foglio con un nuovo nome e `Delete` lo elimina. `ws.Position` dice dove si trova.
cerca: closedxml Worksheets.Add CopyTo Delete Position fogli aggiungere copiare eliminare spostare rinominare
concetto: foglio.xlsx-aggiungi-foglio
livello: base

L’elenco `Worksheets` non segue la posizione dei fogli: per l’ordine reale ordina per `Position`.

```csharp
#:package ClosedXML@0.105.1

using ClosedXML.Excel;

using var wb = new XLWorkbook("rubrica.xlsx");
wb.Worksheet("Chiamate").Delete();
wb.Worksheet("Contatti").CopyTo("Copia");
wb.Worksheets.Add("Appunti").Position = 1;
Console.WriteLine(string.Join(", ", wb.Worksheets.OrderBy(f => f.Position).Select(f => f.Name)));
```

```uscita
Appunti, Contatti, Copia
```

## Creare il file Excel in memoria {#cs-closedxml-memoria}
sintassi: wb.SaveAs(new MemoryStream()) · new XLWorkbook(flusso)
cosa: `SaveAs` accetta anche un `Stream`: il file nasce in memoria e puoi inviarlo in una risposta HTTP. Per aprire un Excel ricevuto da un utente passa lo stream al costruttore di `XLWorkbook`.
cerca: closedxml MemoryStream SaveAs stream memoria scaricare download upload IFormFile risposta http
concetto: foglio.xlsx-byte
livello: medio
vedi: excel.py-xlsxwriter-in-memoria

Prima di rileggere lo stream riporta `Position` a 0.

```csharp
#:package ClosedXML@0.105.1

using ClosedXML.Excel;

using var wb = new XLWorkbook();
wb.Worksheets.Add("Contatti").Cell("A1").Value = "nome";
using var flusso = new MemoryStream();
wb.SaveAs(flusso);
flusso.Position = 0;
using var letto = new XLWorkbook(flusso);
Console.WriteLine($"{flusso.Length > 1000} {letto.Worksheet(1).Name}");
```

```uscita
True Contatti
```
