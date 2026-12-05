---
argomento: java
titolo: PDF in Java (Apache PDFBox)
intro: PDFBox 3 legge, crea e modifica PDF. Si apre con Loader.loadPDF, si disegna con PDPageContentStream e si salva con save. Gli esempi usano importazioni con asterisco per restare corti.
---

## Scrivere testo con font e colore {#java-testo-font}
sintassi: cs.setFont(font, dimensione) · cs.setNonStrokingColor(r, g, b) · cs.showText(testo)
cosa: Il testo va tra `beginText` e `endText`. I font standard si creano con `new PDType1Font(Standard14Fonts.FontName.…)`; i colori vanno da 0 a 1.
cerca: PDFBox PDPageContentStream setFont showText newLineAtOffset PDType1Font Standard14Fonts colore testo grassetto
concetto: documento.pdf-testo-aggiungi
livello: base
vedi: pdf.java-immagine

```java
import org.apache.pdfbox.pdmodel.*;
import org.apache.pdfbox.pdmodel.font.*;
try (PDDocument doc = new PDDocument()) {
    doc.addPage(new PDPage());
    var cs = new PDPageContentStream(doc, doc.getPage(0));
    cs.beginText();
    cs.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA_BOLD), 20);
    cs.setNonStrokingColor(0.1f, 0.3f, 0.6f);
    cs.newLineAtOffset(72, 760);
    cs.showText("Titolo in blu");
    cs.endText();
    cs.close();
    doc.save("testo.pdf");
    System.out.println(doc.getNumberOfPages());
}
```

```uscita
1
```

## Inserire un’immagine {#java-immagine}
sintassi: PDImageXObject.createFromFile(file, doc) · cs.drawImage(immagine, x, y, w, h)
cosa: `createFromFile` legge PNG o JPEG e lo incorpora nel documento; `drawImage` lo disegna con l’angolo in basso a sinistra in `(x, y)`.
cerca: PDFBox PDImageXObject createFromFile drawImage immagine logo png jpg inserire foto
concetto: documento.pdf-immagine-aggiungi
livello: base

```java
import org.apache.pdfbox.pdmodel.*;
import org.apache.pdfbox.pdmodel.graphics.image.PDImageXObject;

try (PDDocument doc = new PDDocument()) {
    PDPage pagina = new PDPage();
    doc.addPage(pagina);
    PDImageXObject logo = PDImageXObject.createFromFile("logo.png", doc);
    try (PDPageContentStream cs = new PDPageContentStream(doc, pagina)) {
        cs.drawImage(logo, 72, 650, 120, 120);
    }
    doc.save("logo.pdf");
    System.out.println(logo.getWidth() + "x" + logo.getHeight());
}
```

```uscita
256x256
```

## Contare le pagine {#java-pagine}
sintassi: doc.getNumberOfPages() · doc.getPage(indice).getMediaBox()
cosa: `getNumberOfPages` dà il numero di pagine; `getPage` restituisce la pagina (da 0) e `getMediaBox` il suo formato in punti.
cerca: PDFBox getNumberOfPages getPage getMediaBox contare pagine dimensioni formato larghezza altezza aprire loadPDF
concetto: documento.pdf-pagine
livello: base

```java
import java.io.File;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;

try (PDDocument doc = Loader.loadPDF(new File("rubrica.pdf"))) {
    System.out.println(doc.getNumberOfPages());
    var formato = doc.getPage(0).getMediaBox();
    System.out.println(Math.round(formato.getWidth()) + " x " + Math.round(formato.getHeight()));
}
```

```uscita
2
595 x 842
```

## Dividere un PDF in file per pagina {#java-dividi}
sintassi: new Splitter().split(doc)
cosa: `Splitter` restituisce una lista di documenti, uno per pagina (con `setSplitAtPage(n)` ne crei da `n` pagine). Ognuno va salvato e chiuso.
cerca: PDFBox Splitter split dividere pagina per pagina separare file singoli setSplitAtPage
concetto: documento.pdf-dividi
livello: medio
vedi: pdf.r-py-dividi

```java
import java.io.File;
import java.util.List;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.multipdf.Splitter;
import org.apache.pdfbox.pdmodel.PDDocument;

try (PDDocument doc = Loader.loadPDF(new File("rubrica.pdf"))) {
    List<PDDocument> parti = new Splitter().split(doc);
    for (int i = 0; i < parti.size(); i++) {
        parti.get(i).save("parte-" + (i + 1) + ".pdf");
        parti.get(i).close();
    }
    System.out.println(parti.size() + " file");
}
```

```uscita
2 file
```

## Ruotare una pagina {#java-ruota}
sintassi: pagina.setRotation(gradi)
cosa: `setRotation` accetta multipli di 90 e sostituisce la rotazione precedente; `getRotation` la legge.
cerca: PDFBox setRotation getRotation ruotare pagina 90 180 orientamento landscape
concetto: documento.pdf-ruota
livello: base

```java
import java.io.File;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;

try (PDDocument doc = Loader.loadPDF(new File("rubrica.pdf"))) {
    doc.getPage(1).setRotation(90);
    doc.save("ruotato.pdf");
    System.out.println(doc.getPage(0).getRotation() + " " + doc.getPage(1).getRotation());
}
```

```uscita
0 90
```

## Leggere e scrivere i metadati {#java-metadati}
sintassi: doc.getDocumentInformation().getTitle() · .setTitle(testo)
cosa: `PDDocumentInformation` contiene titolo, autore, oggetto, parole chiave, creatore e date. Dopo averlo modificato si salva il documento.
cerca: PDFBox PDDocumentInformation getTitle setTitle setAuthor setKeywords metadati proprietà
concetto: documento.pdf-metadati-scrivi
livello: medio

```java
import java.io.File;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDDocumentInformation;

try (PDDocument doc = Loader.loadPDF(new File("rubrica.pdf"))) {
    PDDocumentInformation info = doc.getDocumentInformation();
    System.out.println(info.getTitle() + " | " + info.getAuthor());
    info.setTitle("Rubrica 2027");
    doc.save("titolo.pdf");
}
```

```uscita
Rubrica | Prontuario Pratico
```

## Proteggere con password {#java-cifra}
sintassi: doc.protect(new StandardProtectionPolicy(proprietario, utente, permessi))
cosa: `AccessPermission` elenca ciò che è consentito (stampa, copia, modifica). Con `setEncryptionKeyLength(256)` si usa AES a 256 bit. Per riaprire il file passi la password a `Loader.loadPDF`.
cerca: PDFBox protect StandardProtectionPolicy AccessPermission password cifrare setEncryptionKeyLength permessi
concetto: documento.pdf-cifra
livello: medio
vedi: pdf.r-py-cifra

```java
import java.io.File;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.encryption.*;
try (PDDocument doc = Loader.loadPDF(new File("rubrica.pdf"))) {
    AccessPermission permessi = new AccessPermission();
    permessi.setCanPrint(false);
    StandardProtectionPolicy politica = new StandardProtectionPolicy("proprietario", "segreto", permessi);
    politica.setEncryptionKeyLength(256);
    doc.protect(politica);
    doc.save("protetto.pdf");
}
try (PDDocument aperto = Loader.loadPDF(new File("protetto.pdf"), "segreto")) {
    System.out.println(aperto.isEncrypted() + " " + aperto.getNumberOfPages());
}
```

```uscita
true 2
```

## Leggere tutto il testo di un PDF con PDFBox {#java-testo-tutto}
sintassi: new PDFTextStripper().getText(doc)
cosa: `PDFTextStripper` restituisce il testo di tutto il documento in una sola `String`, con un ritorno a capo per riga. Per un intervallo di pagine o una zona vedi le voci vicine.
cerca: PDFBox PDFTextStripper getText estrarre testo pdf leggere contenuto intero documento java
concetto: documento.pdf-testo
livello: base
vedi: pdf.java-testo-pagine, pdf.java-testo-zona, pdf.r-cs-testo

I PDF scansionati non hanno testo: `getText` restituisce una stringa vuota.

```java
import java.io.File;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;

try (PDDocument doc = Loader.loadPDF(new File("rubrica.pdf"))) {
    String testo = new PDFTextStripper().getText(doc);
    System.out.println(testo.lines().findFirst().get());
    System.out.println(testo.contains("Elenco dei contatti"));
}
```

```uscita
Rubrica di prova
true
```

## Leggere il testo di alcune pagine {#java-testo-pagine}
sintassi: stripper.setStartPage(n) · stripper.setEndPage(n) · stripper.getText(doc)
cosa: Le pagine di `PDFTextStripper` si contano da 1. Con `setSortByPosition(true)` il testo segue la posizione sulla pagina anziché l’ordine nel file.
cerca: PDFBox PDFTextStripper setStartPage setEndPage setSortByPosition testo pagina intervallo estrarre
concetto: documento.pdf-testo-pagina
livello: base
vedi: pdf.java-testo-zona

```java
import java.io.File;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;

try (PDDocument doc = Loader.loadPDF(new File("rubrica.pdf"))) {
    PDFTextStripper lettore = new PDFTextStripper();
    lettore.setStartPage(2);
    lettore.setEndPage(2);
    System.out.println(lettore.getText(doc).lines().findFirst().get());
}
```

```uscita
Elenco dei contatti
```

## Leggere il testo di una zona {#java-testo-zona}
sintassi: area.addRegion(nome, new Rectangle2D.Float(x, y, w, h)) · area.extractRegions(pagina)
cosa: `PDFTextStripperByArea` legge solo i rettangoli indicati (in punti, origine in alto a sinistra): utile per moduli e fatture con posizioni fisse.
cerca: PDFBox PDFTextStripperByArea addRegion extractRegions getTextForRegion zona rettangolo area testo fattura
concetto: documento.pdf-testo-zona
livello: avanzato
vedi: pdf.py-pdfplumber-ritaglio

```java
import java.awt.geom.Rectangle2D;
import java.io.File;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripperByArea;

try (PDDocument doc = Loader.loadPDF(new File("rubrica.pdf"))) {
    PDFTextStripperByArea area = new PDFTextStripperByArea();
    area.addRegion("alto", new Rectangle2D.Float(0, 0, 595, 95));
    area.extractRegions(doc.getPage(0));
    System.out.println(area.getTextForRegion("alto").trim());
}
```

```uscita
Rubrica di prova
```

## Convertire una pagina in immagine {#java-pagina-immagine}
sintassi: new PDFRenderer(doc).renderImageWithDPI(indice, dpi)
cosa: Disegna la pagina in un `BufferedImage` alla risoluzione scelta (72 dpi = 1 pixel per punto); poi `ImageIO.write` la salva in PNG o JPEG.
cerca: PDFBox PDFRenderer renderImageWithDPI pagina immagine png anteprima miniatura ImageIO render
concetto: documento.pdf-pagina-immagine
livello: avanzato
vedi: pdf.py-pdfplumber-immagine

```java
import java.awt.image.BufferedImage;
import java.io.File;
import javax.imageio.ImageIO;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.rendering.PDFRenderer;

try (PDDocument doc = Loader.loadPDF(new File("rubrica.pdf"))) {
    BufferedImage pagina = new PDFRenderer(doc).renderImageWithDPI(0, 72);
    ImageIO.write(pagina, "png", new File("pagina1.png"));
    System.out.println(pagina.getWidth() + " x " + pagina.getHeight());
}
```

```uscita
595 x 841
```

## Aggiungere testo a un PDF esistente {#java-sopra}
sintassi: new PDPageContentStream(doc, pagina, AppendMode.APPEND, true, true)
cosa: Con `APPEND` il nuovo contenuto si aggiunge sopra quello esistente (l’ultimo `true` comprime): serve per numeri di pagina, timbri e scritte.
cerca: PDFBox AppendMode APPEND aggiungere testo pdf esistente timbro sovrapporre modificare
concetto: documento.pdf-testo-aggiungi
livello: avanzato
vedi: pdf.js-pdflib-numeri

```java
import java.io.File;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.*;
import org.apache.pdfbox.pdmodel.font.*;
try (PDDocument doc = Loader.loadPDF(new File("rubrica.pdf"))) {
    var cs = new PDPageContentStream(doc, doc.getPage(0), PDPageContentStream.AppendMode.APPEND, true, true);
    cs.beginText();
    cs.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA), 10);
    cs.newLineAtOffset(280, 30);
    cs.showText("Copia controllata");
    cs.endText();
    cs.close();
    doc.save("timbrato.pdf");
    System.out.println(doc.getNumberOfPages());
}
```

```uscita
2
```

## Elencare i campi di un modulo {#java-campi}
sintassi: doc.getDocumentCatalog().getAcroForm().getFields()
cosa: `getAcroForm` restituisce `null` se il PDF non ha un modulo. Ogni campo ha nome completo, valore e una classe che indica il tipo (`PDTextField`, `PDComboBox`, `PDCheckBox`).
cerca: PDFBox PDAcroForm getFields PDField campi modulo getFullyQualifiedName tipi form elencare
concetto: documento.pdf-modulo-leggi
livello: avanzato
vedi: pdf.r-java-modulo

```java
import java.io.File;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.interactive.form.*;

try (PDDocument doc = Loader.loadPDF(new File("modulo.pdf"))) {
    PDAcroForm modulo = doc.getDocumentCatalog().getAcroForm();
    for (PDField campo : modulo.getFields()) {
        System.out.println(campo.getFullyQualifiedName() + " " + campo.getClass().getSimpleName());
    }
}
```

```uscita
nome PDTextField
cognome PDTextField
email PDTextField
telefono PDTextField
gruppo PDComboBox
preferito PDCheckBox
note PDTextField
```

## Appiattire un modulo {#java-appiattisci}
sintassi: modulo.flatten()
cosa: `flatten` trasforma i campi in contenuto fisso: dopo la chiamata il modulo non è più modificabile. Imposta i valori prima.
cerca: PDFBox flatten appiattire modulo campi non modificabili setValue stampa definitivo AcroForm
concetto: documento.pdf-modulo-appiattisci
livello: avanzato

```java
import java.io.File;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.interactive.form.PDAcroForm;

try (PDDocument doc = Loader.loadPDF(new File("modulo.pdf"))) {
    PDAcroForm modulo = doc.getDocumentCatalog().getAcroForm();
    modulo.getField("nome").setValue("Anna");
    modulo.flatten();
    doc.save("piatto.pdf");
    System.out.println(modulo.getFields().size() + " campi rimasti");
}
```

```uscita
0 campi rimasti
```

## Salvare in memoria o in uno stream {#java-memoria}
sintassi: doc.save(OutputStream) · Loader.loadPDF(byte[])
cosa: `save` accetta anche un `OutputStream` (una risposta HTTP, un `ByteArrayOutputStream`); `loadPDF` legge direttamente un array di byte.
cerca: PDFBox save OutputStream ByteArrayOutputStream byte array memoria loadPDF stream risposta http
concetto: documento.pdf-memoria
livello: medio

```java
import java.io.ByteArrayOutputStream;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.*;

ByteArrayOutputStream uscita = new ByteArrayOutputStream();
try (PDDocument doc = new PDDocument()) {
    doc.addPage(new PDPage());
    doc.save(uscita);
}
try (PDDocument riletto = Loader.loadPDF(uscita.toByteArray())) {
    System.out.println(riletto.getNumberOfPages() + " pagina, " + (uscita.size() > 100));
}
```

```uscita
1 pagina, true
```
