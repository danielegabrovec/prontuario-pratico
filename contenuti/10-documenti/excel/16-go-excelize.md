---
argomento: go-excelize
titolo: Go Excelize
intro: Excelize legge e scrive file .xlsx in Go, con stili, formule, immagini, grafici e lettura e scrittura a flusso. Si aggiunge con `go get github.com/xuri/excelize/v2`. Gli esempi sono frammenti senza `main`.
---

## Aprire un file Excel {#go-excelize-apri}
sintassi: excelize.OpenFile(percorso) · f.GetSheetList() · f.GetCellValue(foglio, "B2")
cosa: `OpenFile` apre il file e restituisce `*excelize.File`, da chiudere con `Close`. `GetCellValue` restituisce sempre una stringa, già formattata come la mostra Excel.
cerca: excelize OpenFile GetSheetList GetCellValue aprire leggere xlsx excel go get File Close
concetto: foglio.xlsx-leggi
livello: base
vedi: excel.py-openpyxl-apri

```go
import (
	"fmt"
	"github.com/xuri/excelize/v2"
)

f, err := excelize.OpenFile("rubrica.xlsx")
if err != nil {
	panic(err)
}
defer f.Close()
b2, _ := f.GetCellValue("Contatti", "B2")
fmt.Println(f.GetSheetList(), b2)
```

```uscita
[Contatti Chiamate] Anna
```

## Leggere tutte le righe di un foglio {#go-excelize-righe}
sintassi: f.GetRows(foglio) → [][]string
cosa: `GetRows` restituisce una lista di righe, ciascuna una lista di stringhe. Le celle vuote in fondo a una riga non compaiono: una riga può essere più corta delle altre.
cerca: excelize GetRows righe slice stringhe leggere foglio intero celle vuote riga corta
concetto: foglio.xlsx-righe
livello: base

```go
import (
	"fmt"
	"github.com/xuri/excelize/v2"
)

f, _ := excelize.OpenFile("rubrica.xlsx")
defer f.Close()
righe, _ := f.GetRows("Contatti")
fmt.Println(len(righe), righe[0][:3], righe[1][8], len(righe[5]))
```

```uscita
9 [id nome cognome] 1990-05-12 8
```

## Leggere un file grande riga per riga {#go-excelize-flusso-lettura}
sintassi: rows, _ := f.Rows(foglio) · for rows.Next() { colonne, _ := rows.Columns() } · rows.Close()
cosa: `Rows` restituisce un iteratore: ogni `Next` carica una riga sola. Chiudi sempre `rows` con `Close`, perché tiene aperto un file temporaneo.
cerca: excelize Rows Next Columns Close iteratore flusso file grande memoria riga
concetto: foglio.xlsx-flusso
livello: avanzato

```go
import (
	"fmt"
	"github.com/xuri/excelize/v2"
)

f, _ := excelize.OpenFile("rubrica.xlsx")
defer f.Close()
rows, _ := f.Rows("Contatti")
defer rows.Close()
var ultima []string
for rows.Next() {
	ultima, _ = rows.Columns()
}
fmt.Println(ultima[1], ultima[2])
```

```uscita
Davide Marini
```

## Creare un file Excel nuovo {#go-excelize-nuovo}
sintassi: excelize.NewFile() · f.SetCellValue(foglio, "A1", valore) · f.NewSheet(nome) · f.SaveAs(percorso)
cosa: `NewFile` crea una cartella con il foglio `Sheet1`. `SetCellValue` accetta testi, numeri, booleani e date. `SaveAs` scrive il file.
cerca: excelize NewFile SetCellValue NewSheet SetSheetName SaveAs creare xlsx nuovo scrivere
concetto: foglio.xlsx-scrivi
livello: base

```go
import (
	"fmt"
	"github.com/xuri/excelize/v2"
)

f := excelize.NewFile()
defer f.Close()
f.SetSheetName("Sheet1", "Contatti")
f.SetCellValue("Contatti", "A1", "nome")
f.SetCellValue("Contatti", "A2", "Anna")
f.SetCellValue("Contatti", "B2", 12)
f.NewSheet("Chiamate")
f.SaveAs("nuovo.xlsx")
v, _ := f.GetCellValue("Contatti", "A2")
fmt.Println(f.GetSheetList(), v)
```

```uscita
[Contatti Chiamate] Anna
```

## Impostare stile e formato di una cella {#go-excelize-stile}
sintassi: id, _ := f.NewStyle(&excelize.Style{ Font, Fill, NumFmt }) · f.SetCellStyle(foglio, "A1", "A1", id)
cosa: Lo stile si crea una volta con `NewStyle`, che restituisce un numero, e si applica a un intervallo con `SetCellStyle`. `NumFmt: 4` è il formato predefinito `#,##0.00`.
cerca: excelize NewStyle SetCellStyle Style Font Fill NumFmt grassetto colore sfondo formato numero
concetto: foglio.stile-cella
livello: base

```go
import (
	"fmt"
	"github.com/xuri/excelize/v2"
)

f := excelize.NewFile()
id, _ := f.NewStyle(&excelize.Style{
	Font:   &excelize.Font{Bold: true, Color: "FF0000"},
	Fill:   excelize.Fill{Type: "pattern", Color: []string{"DDEBF7"}, Pattern: 1},
	NumFmt: 4,
})
f.SetCellValue("Sheet1", "A1", 1234.5)
f.SetCellStyle("Sheet1", "A1", "A1", id)
testo, _ := f.GetCellValue("Sheet1", "A1")
fmt.Println(testo)
```

```uscita
1,234.50
```

## Scrivere una formula e calcolarla {#go-excelize-formula}
sintassi: f.SetCellFormula(foglio, "A4", "SUM(A1:A3)") · f.CalcCellValue(foglio, "A4")
cosa: La formula si scrive senza `=` e con i nomi inglesi. `CalcCellValue` la calcola con il motore interno della libreria, senza passare da Excel; il file salvato non contiene però il risultato.
cerca: excelize SetCellFormula CalcCellValue GetCellFormula formula calcolare SUM risultato motore
concetto: foglio.formula
livello: medio
vedi: excel.trappole-formule-non-calcolate

```go
import (
	"fmt"
	"github.com/xuri/excelize/v2"
)

f := excelize.NewFile()
for i, n := range []int{10, 20, 30} {
	f.SetCellValue("Sheet1", fmt.Sprintf("A%d", i+1), n)
}
f.SetCellFormula("Sheet1", "A4", "SUM(A1:A3)")
risultato, _ := f.CalcCellValue("Sheet1", "A4")
formula, _ := f.GetCellFormula("Sheet1", "A4")
fmt.Println(formula, risultato)
```

```uscita
SUM(A1:A3) 60
```

## Impostare larghezza di colonne e altezza di righe {#go-excelize-larghezza}
sintassi: f.SetColWidth(foglio, "A", "B", 20) · f.SetRowHeight(foglio, 1, 30)
cosa: `SetColWidth` vuole la lettera della prima e dell’ultima colonna dell’intervallo; `SetRowHeight` il numero di riga (da 1) e l’altezza in punti.
cerca: excelize SetColWidth SetRowHeight GetColWidth larghezza colonna altezza riga ridimensionare
concetto: foglio.larghezza
livello: base

```go
import (
	"fmt"
	"github.com/xuri/excelize/v2"
)

f := excelize.NewFile()
f.SetColWidth("Sheet1", "A", "B", 20)
f.SetRowHeight("Sheet1", 1, 30)
larghezza, _ := f.GetColWidth("Sheet1", "A")
altezza, _ := f.GetRowHeight("Sheet1", 1)
fmt.Println(larghezza, altezza)
```

```uscita
20 30
```

## Unire più celle {#go-excelize-unisci}
sintassi: f.MergeCell(foglio, "A1", "C1") · f.GetMergeCells(foglio) · f.UnmergeCell(…)
cosa: `MergeCell` unisce l’intervallo indicato dalla cella iniziale e finale. `GetMergeCells` restituisce le unioni, con le coordinate e il valore.
cerca: excelize MergeCell UnmergeCell GetMergeCells unire celle intervallo titolo GetStartAxis
concetto: foglio.unisci
livello: base

```go
import (
	"fmt"
	"github.com/xuri/excelize/v2"
)

f := excelize.NewFile()
f.SetCellValue("Sheet1", "A1", "Rubrica")
f.MergeCell("Sheet1", "A1", "C1")
unite, _ := f.GetMergeCells("Sheet1")
fmt.Println(unite[0].GetStartAxis(), unite[0].GetEndAxis(), unite[0].GetCellValue())
```

```uscita
A1 C1 Rubrica
```

## Inserire un’immagine {#go-excelize-immagine}
sintassi: f.AddPicture(foglio, "B2", "logo.png", &excelize.GraphicOptions{ScaleX: 0.25, ScaleY: 0.25})
cosa: `AddPicture` legge il file e lo ancora alla cella; `GraphicOptions` regola scala, posizione e testo alternativo. Serve l’import anonimo del decodificatore (`image/png`, `image/jpeg`…).
cerca: excelize AddPicture GraphicOptions ScaleX GetPictureCells immagine logo png inserire foto foglio
concetto: foglio.immagine
livello: medio

```go
import (
	"fmt"
	_ "image/png"
	"github.com/xuri/excelize/v2"
)

f := excelize.NewFile()
opzioni := &excelize.GraphicOptions{ScaleX: 0.25, ScaleY: 0.25}
fmt.Println(f.AddPicture("Sheet1", "B2", "logo.png", opzioni))
f.SaveAs("immagine.xlsx")
g, _ := excelize.OpenFile("immagine.xlsx")
celle, _ := g.GetPictureCells("Sheet1")
fmt.Println(celle)
```

```uscita
<nil>
[B2]
```

## Inserire un grafico {#go-excelize-grafico}
sintassi: f.AddChart(foglio, "D2", &excelize.Chart{ Type: excelize.Col, Series: […] })
cosa: Il grafico descrive tipo e serie; ogni serie indica nome, categorie e valori come intervalli di un foglio. `AddChart` lo posiziona nella cella indicata e restituisce un errore se qualcosa non va.
cerca: excelize AddChart Chart ChartSeries Col Pie Line grafico colonne torta categorie valori
concetto: foglio.grafico
livello: medio

```go
import (
	"fmt"
	"github.com/xuri/excelize/v2"
)

f := excelize.NewFile()
f.SetSheetRow("Sheet1", "A1", &[]interface{}{"Anna", 12})
f.SetSheetRow("Sheet1", "A2", &[]interface{}{"Marco", 4})
serie := excelize.ChartSeries{Name: "Minuti", Categories: "Sheet1!$A$1:$A$2", Values: "Sheet1!$B$1:$B$2"}
fmt.Println(f.AddChart("Sheet1", "D2", &excelize.Chart{Type: excelize.Col, Series: []excelize.ChartSeries{serie}}))
```

```uscita
<nil>
```

## Scrivere un file grande a flusso {#go-excelize-flusso-scrittura}
sintassi: sw, _ := f.NewStreamWriter(foglio) · sw.SetRow("A1", valori) · sw.Flush()
cosa: `StreamWriter` scrive le righe in ordine crescente senza tenerle in memoria. Alla fine chiama `Flush`, altrimenti il foglio resta vuoto. `CoordinatesToCellName` converte colonna e riga in `A1`.
cerca: excelize NewStreamWriter SetRow Flush CoordinatesToCellName file grande memoria flusso scrivere
concetto: foglio.xlsx-scrivi-flusso
livello: avanzato
vedi: excel.py-xlsxwriter-memoria-costante

```go
import (
	"fmt"
	"github.com/xuri/excelize/v2"
)

f := excelize.NewFile()
sw, _ := f.NewStreamWriter("Sheet1")
for riga := 1; riga <= 10000; riga++ {
	cella, _ := excelize.CoordinatesToCellName(1, riga)
	sw.SetRow(cella, []interface{}{riga, riga * 2})
}
sw.Flush()
f.SaveAs("grande.xlsx")
rows, _ := f.GetRows("Sheet1")
fmt.Println(len(rows))
```

```uscita
10000
```

## Creare il file Excel in memoria {#go-excelize-buffer}
sintassi: f.WriteToBuffer() → *bytes.Buffer · excelize.OpenReader(lettore)
cosa: `WriteToBuffer` restituisce il file in un `bytes.Buffer` senza scriverlo su disco, per esempio per una risposta HTTP. `OpenReader` apre un Excel già in memoria o ricevuto in un upload.
cerca: excelize WriteToBuffer OpenReader bytes.Buffer memoria scaricare download upload http.ResponseWriter senza file
concetto: foglio.xlsx-byte
livello: medio
vedi: excel.py-xlsxwriter-in-memoria

```go
import (
	"bytes"
	"fmt"

	"github.com/xuri/excelize/v2"
)

f := excelize.NewFile()
f.SetSheetName("Sheet1", "Contatti")
f.SetCellValue("Contatti", "A1", "nome")
buffer, _ := f.WriteToBuffer()
letto, _ := excelize.OpenReader(bytes.NewReader(buffer.Bytes()))
fmt.Println(buffer.Len() > 1000, letto.GetSheetList())
```

```uscita
true [Contatti]
```
