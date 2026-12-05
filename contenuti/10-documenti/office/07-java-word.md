---
argomento: java-word
titolo: Word con Java (Apache POI XWPF)
intro: Creare, leggere e modificare file .docx con la parte XWPF di Apache POI: XWPFDocument, paragrafi, run e tabelle.
---

## Creare un documento Word {#java-xwpf-crea}
sintassi: new XWPFDocument() · doc.createParagraph().createRun().setText(testo) · doc.write(flusso)
cosa: `XWPFDocument` è il documento in memoria; `createParagraph` e `createRun` aggiungono contenuto in fondo. `write` lo scrive su un flusso di uscita.
cerca: XWPFDocument XWPFParagraph XWPFRun createParagraph createRun write poi apache nuovo file docx
concetto: documento.docx-crea
livello: base
vedi: office.py-docx-crea, office.js-docx-crea, office.cs-word-crea

La libreria è `org.apache.poi:poi-ooxml` (Maven): XWPF serve per i `.docx`. Per i vecchi `.doc` c’è HWPF, nel modulo `poi-scratchpad`.

```java
import java.io.FileInputStream;
import java.io.FileOutputStream;
import org.apache.poi.xwpf.usermodel.XWPFDocument;

try (XWPFDocument doc = new XWPFDocument(); FileOutputStream out = new FileOutputStream("saluto.docx")) {
    doc.createParagraph().createRun().setText("Ciao dal Prontuario");
    doc.write(out);
}
try (FileInputStream in = new FileInputStream("saluto.docx"); XWPFDocument doc = new XWPFDocument(in)) {
    System.out.println(doc.getParagraphs().get(0).getText());
}
```

```uscita
Ciao dal Prontuario
```

## Aprire un documento Word {#java-xwpf-apri}
sintassi: new XWPFDocument(new FileInputStream(percorso)) · doc.getParagraphs() · doc.getTables()
cosa: Il costruttore con un flusso di ingresso carica il file. Paragrafi e tabelle del corpo sono due liste distinte; chiudi sempre il documento.
cerca: XWPFDocument FileInputStream getParagraphs getTables aprire leggere docx try with resources
concetto: documento.docx-apri
livello: base
vedi: office.py-docx-apri, office.cs-word-apri

```java
import java.io.FileInputStream;
import org.apache.poi.xwpf.usermodel.XWPFDocument;

try (FileInputStream in = new FileInputStream("rubrica.docx"); XWPFDocument doc = new XWPFDocument(in)) {
    System.out.println(doc.getParagraphs().size() + " paragrafi, " + doc.getTables().size() + " tabella");
}
```

```uscita
8 paragrafi, 1 tabella
```

## Leggere paragrafi e stili {#java-xwpf-leggi}
sintassi: p.getText() · p.getStyle() · p.getRuns()
cosa: `getText` dà il testo del paragrafo, `getStyle` l’identificatore dello stile (`Heading1`) oppure `null` se non ce n’è uno.
cerca: XWPFParagraph getText getStyle getRuns leggere testo paragrafi stile titoli estrarre
concetto: documento.docx-leggi
livello: base
vedi: office.py-docx-leggi-testo, office.js-mammoth-testo, office.cs-word-leggi

```java
import java.io.FileInputStream;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;

try (FileInputStream in = new FileInputStream("rubrica.docx"); XWPFDocument doc = new XWPFDocument(in)) {
    for (XWPFParagraph p : doc.getParagraphs()) {
        if (p.getStyle() != null && !p.getStyle().equals("ListBullet")) {
            System.out.println(p.getStyle() + " | " + p.getText());
        }
    }
}
```

```uscita
Title | Rubrica di prova
Heading1 | Contatti
Heading1 | Chiamate
```

## Leggere una tabella {#java-xwpf-leggi-tabella}
sintassi: doc.getTables().get(0).getRows() · riga.getTableCells() · cella.getText()
cosa: Tabella, riga e cella sono tre livelli di liste: `getRows` e `getTableCells`. Il testo della cella è una sola stringa.
cerca: XWPFTable XWPFTableRow XWPFTableCell getRows getTableCells leggere tabella righe celle
concetto: documento.docx-leggi-tabella
livello: base
vedi: office.py-docx-leggi-tabella, office.js-mammoth-tabella, office.cs-word-leggi-tabella

```java
import java.io.FileInputStream;
import java.util.ArrayList;
import java.util.List;
import org.apache.poi.xwpf.usermodel.*;

try (FileInputStream in = new FileInputStream("rubrica.docx"); XWPFDocument doc = new XWPFDocument(in)) {
    for (XWPFTableRow riga : doc.getTables().get(0).getRows().subList(0, 3)) {
        List<String> celle = new ArrayList<>();
        for (XWPFTableCell cella : riga.getTableCells()) celle.add(cella.getText());
        System.out.println(String.join(" | ", celle));
    }
}
```

```uscita
Nome | Telefono | Email | Città
Anna Bianchi | 333 000 0101 | anna@example.com | Roma
Marco Conti | 333 000 0102 | marco@example.com | Milano
```

## Aggiungere un titolo {#java-xwpf-titolo}
sintassi: p.setStyle("Heading1")
cosa: `setStyle` prende l’identificatore di uno stile che deve esistere nel documento: un file creato da Word li ha, un `new XWPFDocument()` vuoto no.
cerca: setStyle Heading1 titolo stile paragrafo createParagraph aggiungere capitolo
concetto: documento.docx-titolo
livello: base
vedi: office.py-docx-titolo, office.js-docx-titolo, office.cs-word-titolo

```java
import java.io.FileInputStream;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;

try (FileInputStream in = new FileInputStream("rubrica.docx"); XWPFDocument doc = new XWPFDocument(in)) {
    XWPFParagraph titolo = doc.createParagraph();
    titolo.setStyle("Heading1");
    titolo.createRun().setText("Appendice");
    System.out.println(titolo.getStyle() + " | " + titolo.getText());
}
```

```uscita
Heading1 | Appendice
```

## Testo in grassetto, corsivo, colore {#java-xwpf-formato}
sintassi: run.setBold(true) · run.setItalic(true) · run.setColor("C00000") · run.setFontSize(14) · run.setFontFamily("Arial")
cosa: Il formato si imposta sul `XWPFRun`. Il colore è un esadecimale senza `#` e la dimensione è in punti.
cerca: XWPFRun setBold setItalic setColor setFontSize setFontFamily setUnderline grassetto corsivo colore
concetto: documento.docx-formato-testo
livello: base
vedi: office.py-docx-run-formato, office.js-docx-formato, office.cs-word-formato

```java
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFRun;

try (XWPFDocument doc = new XWPFDocument()) {
    XWPFRun run = doc.createParagraph().createRun();
    run.setText("Attenzione");
    run.setBold(true);
    run.setItalic(true);
    run.setColor("C00000");
    run.setFontSize(14);
    run.setFontFamily("Arial");
    System.out.println(run.isBold() + " " + run.getColor() + " " + run.getFontSize());
}
```

```uscita
true C00000 14
```

## Allineare e spaziare un paragrafo {#java-xwpf-allinea}
sintassi: p.setAlignment(ParagraphAlignment.CENTER) · p.setSpacingAfter(240) · p.setIndentationLeft(567)
cosa: Allineamento, spazio e rientri sono metodi del paragrafo. Spazi e rientri sono in twip: 20 per punto.
cerca: ParagraphAlignment setAlignment setSpacingAfter setIndentationLeft setSpacingBetween allineare centrato interlinea rientro
concetto: documento.docx-allinea
livello: medio
vedi: office.py-docx-allinea, office.js-docx-allinea, office.cs-word-allinea

```java
import org.apache.poi.xwpf.usermodel.ParagraphAlignment;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;

try (XWPFDocument doc = new XWPFDocument()) {
    XWPFParagraph p = doc.createParagraph();
    p.setAlignment(ParagraphAlignment.CENTER);
    p.setSpacingAfter(240);
    p.setIndentationLeft(567);
    p.createRun().setText("Rubrica 2027");
    System.out.println(p.getAlignment());
}
```

```uscita
CENTER
```

## Creare una tabella {#java-xwpf-tabella}
sintassi: doc.createTable(righe, colonne) · tabella.getRow(0).getCell(0).setText(testo) · tabella.createRow()
cosa: `createTable` crea la griglia già con le celle; `createRow` aggiunge una riga in fondo con lo stesso numero di colonne.
cerca: XWPFTable createTable getRow getCell setText createRow tabella righe celle colonne
concetto: documento.docx-tabella
livello: base
vedi: office.py-docx-tabella, office.js-docx-tabella, office.cs-word-tabella

```java
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFTable;
import org.apache.poi.xwpf.usermodel.XWPFTableRow;

try (XWPFDocument doc = new XWPFDocument()) {
    XWPFTable tabella = doc.createTable(1, 2);
    tabella.getRow(0).getCell(0).setText("Nome");
    tabella.getRow(0).getCell(1).setText("Città");
    XWPFTableRow riga = tabella.createRow();
    riga.getCell(0).setText("Anna Bianchi");
    riga.getCell(1).setText("Roma");
    System.out.println(tabella.getNumberOfRows() + " righe");
}
```

```uscita
2 righe
```

## Inserire un’immagine {#java-xwpf-immagine}
sintassi: run.addPicture(flusso, XWPFDocument.PICTURE_TYPE_PNG, nome, Units.toEMU(larghezza), Units.toEMU(altezza))
cosa: Si aggiunge a un `run`: servono flusso dei byte, tipo, nome e dimensione in EMU. `Units.toEMU` converte i punti in EMU (1 punto = 12700 EMU).
cerca: addPicture PICTURE_TYPE_PNG Units toEMU immagine foto logo inserire getAllPictures
concetto: documento.docx-immagine
livello: medio
vedi: office.py-docx-immagine, office.js-docx-immagine, office.cs-word-immagine

```java
import java.io.FileInputStream;
import org.apache.poi.util.Units;
import org.apache.poi.xwpf.usermodel.XWPFDocument;

try (XWPFDocument doc = new XWPFDocument(); FileInputStream logo = new FileInputStream("logo.png")) {
    doc.createParagraph().createRun().addPicture(
        logo, XWPFDocument.PICTURE_TYPE_PNG, "logo.png", Units.toEMU(100), Units.toEMU(100));
    System.out.println(doc.getAllPictures().size());
}
```

```uscita
1
```

## Interruzione di pagina {#java-xwpf-interruzione}
sintassi: run.addBreak(BreakType.PAGE) · paragrafo.setPageBreak(true)
cosa: `addBreak` mette l’interruzione dentro un run; `setPageBreak(true)` fa partire il paragrafo su una pagina nuova.
cerca: addBreak BreakType PAGE setPageBreak interruzione pagina nuova pagina salto
livello: base
concetto: documento.docx-interruzione

```java
import org.apache.poi.xwpf.usermodel.BreakType;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFRun;

try (XWPFDocument doc = new XWPFDocument()) {
    XWPFRun run = doc.createParagraph().createRun();
    run.setText("Prima pagina");
    run.addBreak(BreakType.PAGE);
    doc.createParagraph().createRun().setText("Seconda pagina");
    System.out.println(run.getCTR().sizeOfBrArray());
}
```

```uscita
1
```

## Intestazione e piè di pagina {#java-xwpf-intestazione}
sintassi: doc.createHeader(HeaderFooterType.DEFAULT) · doc.createFooter(HeaderFooterType.DEFAULT)
cosa: `createHeader` e `createFooter` restituiscono un contenitore al quale aggiungi paragrafi come nel corpo.
cerca: createHeader createFooter XWPFHeader XWPFFooter HeaderFooterType intestazione piè di pagina
concetto: documento.docx-intestazione
livello: medio
vedi: office.py-docx-intestazione, office.js-docx-intestazione, office.cs-word-intestazione

```java
import org.apache.poi.wp.usermodel.HeaderFooterType;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFFooter;
import org.apache.poi.xwpf.usermodel.XWPFHeader;

try (XWPFDocument doc = new XWPFDocument()) {
    XWPFHeader testata = doc.createHeader(HeaderFooterType.DEFAULT);
    testata.createParagraph().createRun().setText("Rubrica del Prontuario");
    XWPFFooter piede = doc.createFooter(HeaderFooterType.DEFAULT);
    piede.createParagraph().createRun().setText("Documento riservato");
    System.out.println(doc.getHeaderFooterPolicy().getDefaultHeader().getText().trim());
}
```

```uscita
Rubrica del Prontuario
```

## Sostituire un testo {#java-xwpf-sostituisci}
sintassi: run.getText(0) · run.setText(nuovo, 0)
cosa: Percorri i run di ogni paragrafo e riscrivi quelli che contengono il testo. Il secondo argomento di `setText` è la posizione del testo da sostituire, `0` per il primo.
cerca: getText setText run replace sostituire cercare e sostituire segnaposto modello
concetto: documento.docx-sostituisci
livello: base
vedi: office.py-docx-sostituisci, office.cs-word-sostituisci

Senza il `0` in `setText` il testo si accoda invece di sostituire quello esistente.

```java
import java.io.FileInputStream;
import org.apache.poi.xwpf.usermodel.*;

try (FileInputStream in = new FileInputStream("rubrica.docx"); XWPFDocument doc = new XWPFDocument(in)) {
    for (XWPFParagraph p : doc.getParagraphs()) {
        for (XWPFRun run : p.getRuns()) {
            String testo = run.getText(0);
            if (testo != null && testo.contains("Rubrica")) run.setText(testo.replace("Rubrica", "Agenda"), 0);
        }
    }
    System.out.println(doc.getParagraphs().get(0).getText());
}
```

```uscita
Agenda di prova
```

## Impostare titolo e autore {#java-xwpf-proprieta}
sintassi: doc.getProperties().getCoreProperties().setTitle(testo) · .setCreator(autore)
cosa: Le proprietà del file (titolo, autore, parole chiave) stanno in `getCoreProperties`, con un setter e un getter per ognuna.
cerca: getProperties getCoreProperties setTitle setCreator metadati autore titolo proprietà
concetto: documento.docx-proprieta
livello: medio
vedi: office.py-docx-proprieta

```java
import org.apache.poi.ooxml.POIXMLProperties;
import org.apache.poi.xwpf.usermodel.XWPFDocument;

try (XWPFDocument doc = new XWPFDocument()) {
    POIXMLProperties.CoreProperties proprieta = doc.getProperties().getCoreProperties();
    proprieta.setTitle("Rubrica");
    proprieta.setCreator("Prontuario Pratico");
    System.out.println(proprieta.getTitle() + " - " + proprieta.getCreator());
}
```

```uscita
Rubrica - Prontuario Pratico
```
