---
argomento: java-poi
titolo: Java Apache POI
intro: Apache POI legge e scrive file Excel: `XSSF` per i .xlsx (in memoria), `SXSSF` per scrivere file grandi, `HSSF` per i vecchi .xls. Servono i jar `poi-ooxml` nel classpath. Righe e colonne partono da 0.
---

## Aprire un file Excel {#java-poi-apri}
sintassi: WorkbookFactory.create(new File(percorso)) · wb.getSheet(nome) · wb.getSheetAt(indice)
cosa: `WorkbookFactory.create` riconosce da solo .xlsx e .xls e restituisce un `Workbook`, che va chiuso (`try`). Un `Workbook` si scorre come elenco di `Sheet`.
cerca: poi WorkbookFactory Workbook XSSFWorkbook getSheet getSheetAt aprire leggere xlsx excel maven
concetto: foglio.xlsx-leggi
livello: base
vedi: excel.py-openpyxl-apri

Il file viene letto per intero in memoria: per file molto grandi usa un lettore a eventi (`XSSFReader`).

```java
import java.io.File;
import org.apache.poi.ss.usermodel.*;

try (Workbook wb = WorkbookFactory.create(new File("rubrica.xlsx"))) {
    System.out.println(wb.getNumberOfSheets() + " fogli");
    for (Sheet foglio : wb) System.out.println(foglio.getSheetName() + " " + (foglio.getLastRowNum() + 1));
}
```

```uscita
2 fogli
Contatti 9
Chiamate 9
```

## Leggere il valore di una cella {#java-poi-cella}
sintassi: foglio.getRow(r).getCell(c) · cella.getStringCellValue() · getNumericCellValue() · getBooleanCellValue()
cosa: Riga e colonna partono da 0. Ogni tipo ha il suo metodo: leggere una cella numerica con `getStringCellValue` lancia un’eccezione. Una cella vuota restituisce `null`.
cerca: poi getRow getCell getStringCellValue getNumericCellValue getLocalDateTimeCellValue CellType cella null
concetto: foglio.xlsx-cella
livello: base

```java
import java.io.File;
import org.apache.poi.ss.usermodel.*;

try (Workbook wb = WorkbookFactory.create(new File("rubrica.xlsx"))) {
    Sheet foglio = wb.getSheet("Contatti");
    Row riga = foglio.getRow(1);
    System.out.println(riga.getCell(1).getStringCellValue() + " " + riga.getCell(0).getNumericCellValue());
    System.out.println(riga.getCell(7).getBooleanCellValue() + " " + riga.getCell(8).getLocalDateTimeCellValue().toLocalDate());
    System.out.println(foglio.getRow(8).getCell(4));
}
```

```uscita
Anna 1.0
true 1990-05-12
null
```

## Scorrere le righe e controllare il tipo {#java-poi-righe}
sintassi: for (Row riga : foglio) · cella.getCellType() == CellType.NUMERIC
cosa: Il ciclo `for` sul foglio restituisce le righe esistenti. Controlla sempre che la cella non sia `null` e quale tipo abbia (`NUMERIC`, `STRING`, `FORMULA`, `BLANK`…) prima di leggerla.
cerca: poi Row iterare righe CellType NUMERIC FORMULA controllare tipo cella null ciclo
concetto: foglio.xlsx-righe
livello: base

```java
import java.io.File;
import org.apache.poi.ss.usermodel.*;

try (Workbook wb = WorkbookFactory.create(new File("rubrica.xlsx"))) {
    double minuti = 0;
    for (Row riga : wb.getSheet("Chiamate")) {
        Cell cella = riga.getCell(3);
        if (cella != null && cella.getCellType() == CellType.NUMERIC) minuti += cella.getNumericCellValue();
    }
    System.out.println(minuti);
}
```

```uscita
78.0
```

## Leggere ogni cella come testo formattato {#java-poi-testo-formattato}
sintassi: new DataFormatter().formatCellValue(cella)
cosa: `DataFormatter` restituisce il testo come lo mostra Excel, qualunque sia il tipo: numeri, date secondo il formato della cella, booleani. Evita i `switch` sul tipo quando serve solo mostrare i dati.
cerca: poi DataFormatter formatCellValue testo formattato cella qualunque tipo data numero stringa
concetto: foglio.xlsx-testo
livello: medio

```java
import java.io.File;
import org.apache.poi.ss.usermodel.*;

try (Workbook wb = WorkbookFactory.create(new File("rubrica.xlsx"))) {
    var formato = new DataFormatter();
    for (Cell cella : wb.getSheet("Contatti").getRow(1)) System.out.print(formato.formatCellValue(cella) + "|");
    System.out.println();
}
```

```uscita
1|Anna|Bianchi|333 000 0101|anna@example.com|Roma|Famiglia|TRUE|1990-05-12|
```

## Leggere e valutare una formula {#java-poi-formule-leggi}
sintassi: cella.getCellFormula() · wb.getCreationHelper().createFormulaEvaluator().evaluate(cella)
cosa: `getCellFormula` dà il testo della formula; `getNumericCellValue` il risultato salvato nel file. `FormulaEvaluator` la ricalcola con il motore di POI, che copre quasi tutte le funzioni.
cerca: poi getCellFormula FormulaEvaluator evaluate createFormulaEvaluator formula risultato calcolare cache
concetto: foglio.formula-valore
livello: medio
vedi: excel.trappole-formule-non-calcolate

```java
import java.io.File;
import org.apache.poi.ss.usermodel.*;

try (Workbook wb = WorkbookFactory.create(new File("rubrica.xlsx"))) {
    Cell cella = wb.getSheet("Chiamate").getRow(8).getCell(3);
    System.out.println(cella.getCellFormula() + " " + cella.getNumericCellValue());
    var valutatore = wb.getCreationHelper().createFormulaEvaluator();
    System.out.println(valutatore.evaluate(cella).getNumberValue());
}
```

```uscita
SUM(D2:D8) 78.0
78.0
```

## Creare un file Excel nuovo {#java-poi-nuovo}
sintassi: new XSSFWorkbook() · wb.createSheet(nome) · foglio.createRow(r).createCell(c).setCellValue(valore) · wb.write(flusso)
cosa: Righe e celle vanno create prima di scriverle: `createRow` e `createCell`. `setCellValue` accetta testo, numeri, booleani e date. `write` salva sul flusso di uscita.
cerca: poi XSSFWorkbook createSheet createRow createCell setCellValue write FileOutputStream creare xlsx nuovo
concetto: foglio.xlsx-scrivi
livello: base

```java
import java.io.*;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;

try (Workbook wb = new XSSFWorkbook(); var uscita = new FileOutputStream("nuovo.xlsx")) {
    Sheet foglio = wb.createSheet("Contatti");
    String[][] dati = {{"nome", "citta"}, {"Anna", "Roma"}};
    for (int r = 0; r < dati.length; r++) {
        Row riga = foglio.createRow(r);
        for (int c = 0; c < dati[r].length; c++) riga.createCell(c).setCellValue(dati[r][c]);
    }
    wb.write(uscita);
}
System.out.println(new File("nuovo.xlsx").length() > 0);
```

```uscita
true
```

## Impostare carattere e formato di una cella {#java-poi-stile}
sintassi: CellStyle stile = wb.createCellStyle() · stile.setFont(font) · stile.setDataFormat(…) · cella.setCellStyle(stile)
cosa: Gli stili si creano una volta sul `Workbook` e si applicano a molte celle: Excel ne ammette circa 64.000, non farne uno per cella. Lo sfondo si colora con `setFillForegroundColor` e `setFillPattern`.
cerca: poi CellStyle Font setBold setDataFormat createDataFormat stile cella grassetto formato numero sfondo
concetto: foglio.stile-cella
livello: base

```java
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;

try (Workbook wb = new XSSFWorkbook()) {
    Font grassetto = wb.createFont();
    grassetto.setBold(true);
    CellStyle stile = wb.createCellStyle();
    stile.setFont(grassetto);
    stile.setDataFormat(wb.createDataFormat().getFormat("#,##0.00"));
    Cell cella = wb.createSheet("Stile").createRow(0).createCell(0);
    cella.setCellValue(1234.5);
    cella.setCellStyle(stile);
    System.out.println(cella.getCellStyle().getDataFormatString() + " " + wb.getFontAt(cella.getCellStyle().getFontIndex()).getBold());
}
```

```uscita
#,##0.00 true
```

## Scrivere una formula e calcolarla {#java-poi-formula}
sintassi: cella.setCellFormula("SUM(A1:A3)") · evaluator.evaluateFormulaCell(cella)
cosa: La formula si scrive senza `=` e con i nomi inglesi. POI non la calcola al salvataggio: `evaluateFormulaCell` calcola e memorizza il risultato, così chi apre il file senza Excel lo vede.
cerca: poi setCellFormula evaluateFormulaCell evaluateAll formula SUM calcolare risultato cache scrivere
concetto: foglio.formula
livello: medio

```java
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;

try (Workbook wb = new XSSFWorkbook()) {
    Sheet foglio = wb.createSheet("Formule");
    for (int i = 0; i < 3; i++) foglio.createRow(i).createCell(0).setCellValue(10 * (i + 1));
    Cell somma = foglio.createRow(3).createCell(0);
    somma.setCellFormula("SUM(A1:A3)");
    wb.getCreationHelper().createFormulaEvaluator().evaluateFormulaCell(somma);
    System.out.println(somma.getCellFormula() + " " + somma.getNumericCellValue());
}
```

```uscita
SUM(A1:A3) 60.0
```

## Impostare larghezza di colonne e altezza di righe {#java-poi-larghezza}
sintassi: foglio.setColumnWidth(colonna, caratteri * 256) · riga.setHeightInPoints(punti) · foglio.autoSizeColumn(colonna)
cosa: La larghezza si dà in 256esimi di carattere: per 20 caratteri scrivi `20 * 256`. L’altezza è in punti. `autoSizeColumn` adatta la larghezza al contenuto ma richiede i font di sistema.
cerca: poi setColumnWidth setHeightInPoints autoSizeColumn larghezza colonna altezza riga 256 ridimensionare
concetto: foglio.larghezza
livello: base

```java
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;

try (Workbook wb = new XSSFWorkbook()) {
    Sheet foglio = wb.createSheet("Larghezze");
    foglio.setColumnWidth(0, 20 * 256);
    foglio.createRow(0).setHeightInPoints(30);
    System.out.println(foglio.getColumnWidth(0) / 256 + " " + foglio.getRow(0).getHeightInPoints());
}
```

```uscita
20 30.0
```

## Unire più celle {#java-poi-unisci}
sintassi: foglio.addMergedRegion(CellRangeAddress.valueOf("A1:C1"))
cosa: `addMergedRegion` unisce l’intervallo; il valore va scritto nella prima cella. Le regioni unite si leggono con `getMergedRegion(i)` e `getNumMergedRegions()`.
cerca: poi addMergedRegion CellRangeAddress unire celle intervallo merge getMergedRegion titolo
concetto: foglio.unisci
livello: base

```java
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.ss.util.CellRangeAddress;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;

try (Workbook wb = new XSSFWorkbook()) {
    Sheet foglio = wb.createSheet("Unite");
    foglio.createRow(0).createCell(0).setCellValue("Rubrica");
    foglio.addMergedRegion(CellRangeAddress.valueOf("A1:C1"));
    System.out.println(foglio.getMergedRegion(0).formatAsString() + " " + foglio.getNumMergedRegions());
}
```

```uscita
A1:C1 1
```

## Inserire un’immagine {#java-poi-immagine}
sintassi: wb.addPicture(byte, Workbook.PICTURE_TYPE_PNG) · foglio.createDrawingPatriarch().createPicture(ancora, id)
cosa: Prima registri l’immagine nella cartella con `addPicture` (ottieni un indice), poi la posizioni con un `ClientAnchor` e `createPicture`. `resize(scala)` la ridimensiona rispetto alla misura originale.
cerca: poi addPicture createDrawingPatriarch createPicture ClientAnchor resize immagine logo png inserire
concetto: foglio.immagine
livello: medio

```java
import java.nio.file.*;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;

try (Workbook wb = new XSSFWorkbook()) {
    Sheet foglio = wb.createSheet("Logo");
    int id = wb.addPicture(Files.readAllBytes(Path.of("logo.png")), Workbook.PICTURE_TYPE_PNG);
    ClientAnchor ancora = wb.getCreationHelper().createClientAnchor();
    ancora.setCol1(1);
    ancora.setRow1(1);
    foglio.createDrawingPatriarch().createPicture(ancora, id).resize(0.25);
    System.out.println(wb.getAllPictures().size());
}
```

```uscita
1
```

## Scrivere un file grande con SXSSF {#java-poi-flusso}
sintassi: new SXSSFWorkbook(100) · wb.write(uscita) · wb.dispose()
cosa: `SXSSFWorkbook` tiene in memoria solo le ultime 100 righe e scrive le altre su un file temporaneo: si possono creare milioni di righe. Chiama `dispose()` alla fine per cancellare i file temporanei.
cerca: poi SXSSFWorkbook streaming file grandi memoria dispose righe milioni scrivere finestra flusso
concetto: foglio.xlsx-scrivi-flusso
livello: avanzato
vedi: excel.py-xlsxwriter-memoria-costante

Le righe già scritte su disco non si possono più leggere né modificare.

```java
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.streaming.SXSSFWorkbook;

try (SXSSFWorkbook wb = new SXSSFWorkbook(100); var uscita = new java.io.FileOutputStream("grande.xlsx")) {
    Sheet foglio = wb.createSheet("Numeri");
    for (int n = 0; n < 10000; n++) {
        Row riga = foglio.createRow(n);
        riga.createCell(0).setCellValue(n);
        riga.createCell(1).setCellValue(n * 2);
    }
    System.out.println(foglio.getLastRowNum() + 1);
    wb.write(uscita);
    wb.dispose();
}
```

```uscita
10000
```

## Creare il file Excel in memoria {#java-poi-memoria}
sintassi: wb.write(new ByteArrayOutputStream()) · WorkbookFactory.create(new ByteArrayInputStream(byte))
cosa: `write` scrive su qualsiasi `OutputStream`: con `ByteArrayOutputStream` ottieni i byte senza file su disco. Per aprire un Excel ricevuto da un utente passa un `InputStream` a `WorkbookFactory.create`.
cerca: poi ByteArrayOutputStream ByteArrayInputStream byte memoria scaricare download upload servlet http
concetto: foglio.xlsx-byte
livello: medio
vedi: excel.py-xlsxwriter-in-memoria

```java
import java.io.*;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;

var uscita = new ByteArrayOutputStream();
try (Workbook wb = new XSSFWorkbook()) {
    wb.createSheet("Contatti").createRow(0).createCell(0).setCellValue("nome");
    wb.write(uscita);
}
byte[] dati = uscita.toByteArray();
try (Workbook letto = WorkbookFactory.create(new ByteArrayInputStream(dati))) {
    System.out.println((dati.length > 1000) + " " + letto.getSheetAt(0).getSheetName());
}
```

```uscita
true Contatti
```
