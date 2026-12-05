---
argomento: ricette
titolo: Ricette: le operazioni più cercate sui PDF
intro: Creare, unire, dividere, ruotare, timbrare, proteggere e compilare. Le stesse operazioni si ritrovano nei file per linguaggio; qui c’è la versione più breve in ogni linguaggio (Python, JavaScript, C#, Java, Go, Rust).
---

## Creare un PDF con reportlab {#r-py-reportlab}
sintassi: canvas.Canvas(file) · c.drawString(x, y, testo) · c.save()
cosa: Il canvas è la pagina: `drawString` scrive il testo a partire dal punto `(x, y)`, con l’origine in basso a sinistra e le misure in punti. `save` chiude e scrive il file.
cerca: reportlab creare pdf generare nuovo documento canvas drawString testo crea python
concetto: documento.pdf-crea
livello: base
vedi: pdf.py-rl-font, pdf.py-rl-paragrafi, pdf.r-py-fpdf

```python
from pypdf import PdfReader
from reportlab.pdfgen import canvas

c = canvas.Canvas('ciao.pdf')
c.drawString(72, 760, 'Ciao dal PDF')
c.save()
print(PdfReader('ciao.pdf').pages[0].extract_text())
```

```uscita
Ciao dal PDF
```

## Creare un PDF con fpdf2 {#r-py-fpdf}
sintassi: pdf = FPDF() · pdf.add_page() · pdf.cell(text=…) · pdf.output(file)
cosa: fpdf2 ragiona a celle e righe, in millimetri: va bene per documenti lineari. Prima di scrivere servono una pagina e un font.
cerca: fpdf2 creare pdf generare nuovo documento FPDF add_page cell output python crea
concetto: documento.pdf-crea
livello: base
vedi: pdf.py-fpdf-font, pdf.py-fpdf-multicell, pdf.r-py-reportlab

```python
from fpdf import FPDF
from pypdf import PdfReader

pdf = FPDF()
pdf.add_page()
pdf.set_font('Helvetica', size=14)
pdf.cell(text='Rubrica con fpdf2')
pdf.output('f.pdf')
print(PdfReader('f.pdf').pages[0].extract_text())
```

```uscita
Rubrica con fpdf2
```

## Creare un PDF con pdf-lib {#r-js-crea}
sintassi: await PDFDocument.create() · doc.addPage([larghezza, altezza]) · pagina.drawText(testo, opzioni) · await doc.save()
cosa: pdf-lib crea il documento in memoria: `addPage` aggiunge una pagina (in punti), `drawText` scrive il testo e `save` restituisce i byte da scrivere su file.
cerca: pdf-lib creare pdf generare nuovo documento PDFDocument drawText javascript node crea
concetto: documento.pdf-crea
livello: base
vedi: pdf.js-pdflib-testo, pdf.js-pdflib-memoria, pdf.r-py-reportlab

```js
import { writeFileSync } from 'node:fs'
import { PDFDocument, StandardFonts } from 'pdf-lib'

const doc = await PDFDocument.create()
const font = await doc.embedFont(StandardFonts.Helvetica)
const pagina = doc.addPage([595, 842])
pagina.drawText('Ciao dal PDF', { x: 72, y: 760, size: 18, font })
const byte = await doc.save()
writeFileSync('ciao.pdf', byte)
console.log((await PDFDocument.load(byte)).getPageCount(), 'pagina')
```

```uscita
1 pagina
```

## Creare un PDF con QuestPDF {#r-cs-crea}
sintassi: Document.Create(d => d.Page(p => p.Content().Text(testo))).GeneratePdf(file)
cosa: QuestPDF descrive la pagina con blocchi (margini, contenuto, testo) e `GeneratePdf` la scrive. Prima va dichiarata la licenza: `LicenseType.Community` è gratuita sotto una certa soglia di fatturato.
cerca: QuestPDF creare pdf generare nuovo documento Document.Create GeneratePdf c# crea fluent
concetto: documento.pdf-crea
livello: base
vedi: pdf.cs-questpdf-memoria, pdf.cs-questpdf-tabella, pdf.cs-pdfpig-crea

```csharp
#:package QuestPDF@2026.9.2
using QuestPDF.Fluent;
using QuestPDF.Infrastructure;

QuestPDF.Settings.License = LicenseType.Community;
Document.Create(d => d.Page(p =>
{
    p.Margin(40);
    p.Content().Text("Ciao dal PDF").FontSize(18);
})).GeneratePdf("ciao.pdf");
Console.WriteLine(new FileInfo("ciao.pdf").Length > 500);
```

```uscita
True
```

## Creare un PDF con PDFBox {#r-java-crea}
sintassi: new PDDocument() · doc.addPage(new PDPage()) · new PDPageContentStream(doc, pagina) · doc.save(file)
cosa: Si crea un documento, si aggiunge una pagina e si scrive nel suo flusso di contenuto: il testo sta tra `beginText` e `endText`. Il flusso va chiuso prima di `save`.
cerca: PDFBox creare pdf generare nuovo documento PDDocument PDPage content stream java crea
concetto: documento.pdf-crea
livello: base
vedi: pdf.java-testo-font, pdf.java-immagine, pdf.java-memoria

```java
import org.apache.pdfbox.pdmodel.*;
import org.apache.pdfbox.pdmodel.font.*;
try (PDDocument doc = new PDDocument()) {
    PDPage pagina = new PDPage();
    doc.addPage(pagina);
    try (PDPageContentStream cs = new PDPageContentStream(doc, pagina)) {
        cs.beginText();
        cs.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA), 18);
        cs.newLineAtOffset(72, 760);
        cs.showText("Ciao dal PDF");
        cs.endText();
    }
    doc.save("ciao.pdf");
    System.out.println(doc.getNumberOfPages() + " pagina");
}
```

```uscita
1 pagina
```

## Creare un PDF con fpdf {#r-go-crea}
sintassi: pdf := fpdf.New("P", "mm", "A4", "") · pdf.AddPage() · pdf.Cell(larghezza, altezza, testo) · pdf.OutputFileAndClose(file)
cosa: fpdf ragiona a pagine e celle, in millimetri. Prima del testo servono una pagina e un font; `OutputFileAndClose` scrive il file e chiude il documento.
cerca: fpdf go-pdf creare pdf generare nuovo documento AddPage Cell SetFont go crea
concetto: documento.pdf-crea
livello: base
vedi: pdf.go-fpdf-font, pdf.go-fpdf-tabella, pdf.go-fpdf-accenti

```go
import (
	"fmt"

	"github.com/go-pdf/fpdf"
)

pdf := fpdf.New("P", "mm", "A4", "")
pdf.AddPage()
pdf.SetFont("Helvetica", "B", 18)
pdf.Cell(0, 10, "Ciao dal PDF")
err := pdf.OutputFileAndClose("ciao.pdf")
fmt.Println(err, pdf.PageCount())
```

```uscita
<nil> 1
```

## Creare un PDF con printpdf {#r-rust-crea}
sintassi: PdfDocument::new(titolo) · PdfPage::new(Mm(larghezza), Mm(altezza), operazioni) · doc.with_pages(pagine).save(…)
cosa: In printpdf 0.13 la pagina è una lista di operazioni (`Op`): si apre una sezione di testo, si sceglie il font, si scrive e si chiude. `save` restituisce i byte del file.
cerca: printpdf creare pdf generare nuovo documento PdfDocument PdfPage Op rust crea
concetto: documento.pdf-crea
livello: base
vedi: pdf.rust-printpdf-testo, pdf.rust-printpdf-pagine, pdf.rust-lopdf-pagine

```rust
use printpdf::*;

let mut doc = PdfDocument::new("Ciao");
let ops = vec![
    Op::StartTextSection,
    Op::SetTextCursor { pos: Point::new(Mm(20.0), Mm(270.0)) },
    Op::SetFont { font: PdfFontHandle::Builtin(BuiltinFont::Helvetica), size: Pt(18.0) },
    Op::ShowText { items: vec![TextItem::Text("Ciao dal PDF".to_string())] },
    Op::EndTextSection,
];
let pagine = vec![PdfPage::new(Mm(210.0), Mm(297.0), ops)];
let byte = doc.with_pages(pagine).save(&PdfSaveOptions::default(), &mut Vec::new());
std::fs::write("ciao.pdf", &byte)?;
println!("{}", lopdf::Document::load_mem(&byte)?.get_pages().len());
```

```uscita
1
```

## Creare un report con tabella e totale {#r-py-report}
tipo: ricetta
cosa: Un report delle chiamate registrate con reportlab: titolo, tabella a righe alternate, riga del totale in grassetto e numero di pagina in fondo.
cerca: report fattura tabella totale reportlab platypus pdf chiamate stampa elenco impaginare
livello: medio
vedi: pdf.py-rl-tabella-stile, pdf.py-rl-intestazione

### 1. Preparare i dati
cosa: Le righe sono liste: la prima è l’intestazione, l’ultima il totale calcolato con `sum`.

```python
chiamate = [('Anna Bianchi', '2027-05-03', 12), ('Marco Conti', '2027-05-04', 4)]
totale = sum(minuti for _, _, minuti in chiamate)
righe = [['Contatto', 'Giorno', 'Minuti']] + [list(c) for c in chiamate]
righe.append(['Totale', '', totale])
```

### 2. Dare lo stile alla tabella
cosa: `TableStyle` colora l’intestazione, alterna i colori delle righe e mette in grassetto l’ultima.

```python
stile = TableStyle([
    ('BACKGROUND', (0, 0), (-1, 0), colors.lightblue),
    ('ROWBACKGROUNDS', (0, 1), (-1, -2), [colors.white, colors.whitesmoke]),
    ('FONTNAME', (0, -1), (-1, -1), 'Helvetica-Bold'),
])
```

### 3. Numerare le pagine
cosa: La funzione `piede` riceve il canvas a ogni pagina e disegna il numero.

```python
def piede(c, doc):
    c.setFont('Helvetica', 9)
    c.drawCentredString(297, 30, f'Pagina {doc.page}')
```

### Completo

```python
from pypdf import PdfReader
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

chiamate = [
    ('Anna Bianchi', '2027-05-03', 12), ('Marco Conti', '2027-05-04', 4),
    ('Anna Bianchi', '2027-06-10', 7), ('Giulia Amato', '2027-06-11', 25),
    ('Paolo Galli', '2027-06-12', 3), ('Marco Conti', '2027-07-01', 18),
    ('Luca Ferri', '2027-07-02', 9),
]
totale = sum(minuti for _, _, minuti in chiamate)
righe = [['Contatto', 'Giorno', 'Minuti']] + [list(c) for c in chiamate]
righe.append(['Totale', '', totale])

tabella = Table(righe, colWidths=[200, 120, 80])
tabella.setStyle(TableStyle([
    ('BACKGROUND', (0, 0), (-1, 0), colors.lightblue),
    ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
    ('ROWBACKGROUNDS', (0, 1), (-1, -2), [colors.white, colors.whitesmoke]),
    ('FONTNAME', (0, -1), (-1, -1), 'Helvetica-Bold'),
    ('ALIGN', (2, 0), (2, -1), 'RIGHT'),
]))


def piede(c, doc):
    c.setFont('Helvetica', 9)
    c.drawCentredString(297, 30, f'Pagina {doc.page}')


stili = getSampleStyleSheet()
storia = [Paragraph('Chiamate registrate', stili['Title']), Spacer(1, 12), tabella]
SimpleDocTemplate('report.pdf', pagesize=A4, title='Chiamate').build(
    storia, onFirstPage=piede, onLaterPages=piede)

testo = PdfReader('report.pdf').pages[0].extract_text()
print('Totale' in testo, totale, str(totale) in testo)
```

```uscita
True 78 True
```

## Unire più PDF con pypdf {#r-py-unisci}
sintassi: scrittore.append(file) · scrittore.write(file)
cosa: `append` accoda tutte le pagine di un file (o solo quelle di `pages=`). Chiamalo una volta per file, nell’ordine voluto.
cerca: unire pdf merge combinare concatenare più file pypdf append PdfWriter accodare
concetto: documento.pdf-unisci
livello: base
vedi: pdf.py-unisci-scelte, pdf.py-unisci-segnalibri, pdf.sh-qpdf-unisci

La vecchia classe `PdfMerger` non esiste più: si usa `PdfWriter`.

```python
from pypdf import PdfReader, PdfWriter

scrittore = PdfWriter()
for nome in ['rubrica.pdf', 'modulo.pdf']:
    scrittore.append(nome)
scrittore.write('unito.pdf')
print(len(PdfReader('unito.pdf').pages))
```

```uscita
3
```

## Unire più PDF con pdf-lib {#r-js-unisci}
sintassi: unito.copyPages(origine, origine.getPageIndices()) · unito.addPage(pagina)
cosa: pdf-lib non ha un comando di unione: si copiano le pagine di ogni documento nel nuovo con `copyPages` e si aggiungono con `addPage`.
cerca: pdf-lib unire merge combinare concatenare copyPages addPage getPageIndices pdf javascript
concetto: documento.pdf-unisci
livello: base
vedi: pdf.js-pdflib-estrai

```js
import { readFileSync, writeFileSync } from 'node:fs'
import { PDFDocument } from 'pdf-lib'

const unito = await PDFDocument.create()
for (const nome of ['rubrica.pdf', 'modulo.pdf']) {
  const origine = await PDFDocument.load(readFileSync(nome))
  const pagine = await unito.copyPages(origine, origine.getPageIndices())
  pagine.forEach((pagina) => unito.addPage(pagina))
}
writeFileSync('unito.pdf', await unito.save())
console.log(unito.getPageCount())
```

```uscita
3
```

## Unire più PDF con PDFBox {#r-java-unisci}
sintassi: new PDFMergerUtility() · addSource(file) · mergeDocuments(cache)
cosa: Si aggiungono i file con `addSource`, si indica il file di uscita e si chiama `mergeDocuments` con una cache in memoria (`IOUtils.createMemoryOnlyStreamCache()`).
cerca: PDFBox PDFMergerUtility addSource setDestinationFileName mergeDocuments unire merge combinare pdf java
concetto: documento.pdf-unisci
livello: base

```java
import java.io.File;
import org.apache.pdfbox.io.IOUtils;
import org.apache.pdfbox.multipdf.PDFMergerUtility;

PDFMergerUtility unione = new PDFMergerUtility();
unione.addSource(new File("rubrica.pdf"));
unione.addSource(new File("modulo.pdf"));
unione.setDestinationFileName("unito.pdf");
unione.mergeDocuments(IOUtils.createMemoryOnlyStreamCache());
System.out.println(new File("unito.pdf").exists());
```

```uscita
true
```

## Unire più PDF con pdfcpu {#r-go-unisci}
sintassi: api.MergeCreateFile(ctx, []string{file1, file2}, uscita, false, nil)
cosa: Crea il file di uscita accodando gli ingressi nell’ordine dato. L’argomento `false` dice di non inserire una pagina bianca tra i documenti; `MergeAppendFile` aggiunge invece a un file esistente.
cerca: pdfcpu MergeCreateFile MergeAppendFile unire merge combinare concatenare pdf go
concetto: documento.pdf-unisci
livello: base

```go
import (
	"context"
	"fmt"

	"github.com/pdfcpu/pdfcpu/pkg/api"
)

ctx := context.Background()
err := api.MergeCreateFile(ctx, []string{"rubrica.pdf", "modulo.pdf"}, "unito.pdf", false, nil)
n, _ := api.PageCountFile(ctx, "unito.pdf")
fmt.Println(err, n)
```

```uscita
<nil> 3
```

## Unire più PDF con PDFsharp {#r-cs-unisci}
sintassi: PdfReader.Open(file, PdfDocumentOpenMode.Import) · uscita.AddPage(pagina)
cosa: I documenti da cui copiare si aprono in modalità `Import`; le pagine si aggiungono a un nuovo `PdfDocument` con `AddPage`. Il conteggio va letto prima di `Save`.
cerca: PDFsharp unire merge combinare Import AddPage PdfDocument pagine concatenare pdf c#
concetto: documento.pdf-unisci
livello: base

```csharp
#:package PDFsharp@6.2.4
using PdfSharp.Pdf;
using PdfSharp.Pdf.IO;

var uscita = new PdfDocument();
foreach (var nome in new[] { "rubrica.pdf", "modulo.pdf" })
{
    foreach (var pagina in PdfReader.Open(nome, PdfDocumentOpenMode.Import).Pages)
    {
        uscita.AddPage(pagina);
    }
}
Console.WriteLine(uscita.PageCount);
uscita.Save("unito.pdf");
```

```uscita
3
```

## Dividere un PDF in un file per pagina con pypdf {#r-py-dividi}
sintassi: scrittore.add_page(pagina) per ogni pagina, un PdfWriter per file
cosa: Per ogni pagina si crea un `PdfWriter` nuovo, si aggiunge la pagina e si salva con un nome numerato.
cerca: dividere split separare pagine pdf file singoli pypdf una pagina per file
concetto: documento.pdf-dividi
livello: base
vedi: pdf.py-estrai-pagine, pdf.go-pdfcpu-dividi

```python
from pypdf import PdfReader, PdfWriter

lettore = PdfReader('rubrica.pdf')
for numero, pagina in enumerate(lettore.pages, start=1):
    scrittore = PdfWriter()
    scrittore.add_page(pagina)
    scrittore.write(f'pagina-{numero}.pdf')
    print(f'pagina-{numero}.pdf')
```

```uscita
pagina-1.pdf
pagina-2.pdf
```

## Ruotare tutte le pagine con pypdf {#r-py-ruota}
sintassi: pagina.rotate(gradi)
cosa: `rotate` aggiunge i gradi (multipli di 90, in senso orario) alla rotazione presente. Si lavora sulle pagine del `PdfWriter` clonato dal file.
cerca: ruotare pagine rotate 90 180 270 orientamento orizzontale verticale girare pdf pypdf
concetto: documento.pdf-ruota
livello: base
vedi: pdf.py-ruota-una, pdf.go-pdfcpu-ruota

```python
from pypdf import PdfReader, PdfWriter

scrittore = PdfWriter(clone_from='rubrica.pdf')
for pagina in scrittore.pages:
    pagina.rotate(90)
scrittore.write('ruotato.pdf')
print([p.rotation for p in PdfReader('ruotato.pdf').pages])
```

```uscita
[90, 90]
```

## Mettere una filigrana su ogni pagina con pypdf {#r-py-filigrana}
sintassi: pagina.merge_page(PdfReader(filigrana).pages[0])
cosa: La filigrana è una pagina trasparente disegnata con reportlab; `merge_page` la sovrappone a ogni pagina del documento. Con pypdf 7 la pagina deve appartenere a un `PdfWriter`.
cerca: filigrana watermark timbro bozza riservato merge_page sovrapporre pdf pypdf reportlab testo diagonale
concetto: documento.pdf-filigrana
livello: medio
vedi: pdf.py-filigrana-sotto, pdf.js-pdflib-filigrana, pdf.go-pdfcpu-filigrana

```python
from pypdf import PdfReader, PdfWriter
from reportlab.pdfgen import canvas

c = canvas.Canvas('filigrana.pdf', pagesize=(595, 842))
c.setFillColorRGB(0.8, 0, 0, alpha=0.25)
c.setFont('Helvetica-Bold', 90)
c.translate(150, 250)
c.rotate(45)
c.drawString(0, 0, 'BOZZA')
c.save()
scrittore = PdfWriter(clone_from='rubrica.pdf')
for pagina in scrittore.pages:
    pagina.merge_page(PdfReader('filigrana.pdf').pages[0])
scrittore.write('bozza.pdf')
print('BOZZA' in PdfReader('bozza.pdf').pages[1].extract_text())
```

```uscita
True
```

## Mettere una password a un PDF con pypdf {#r-py-cifra}
sintassi: scrittore.encrypt(password_utente, algorithm='AES-256')
cosa: Chi non conosce la password non può aprire il file. Con una sola password, sia la lettura sia la modifica la richiedono; per distinguere i due casi passa anche `owner_password`.
cerca: cifrare password proteggere encrypt AES-256 decrypt pypdf pdf protetto riservato
concetto: documento.pdf-cifra
livello: base
vedi: pdf.py-togli-password, pdf.py-permessi, pdf.sh-qpdf-cifra

```python
from pypdf import PdfReader, PdfWriter

scrittore = PdfWriter(clone_from='rubrica.pdf')
scrittore.encrypt('segreto', algorithm='AES-256')
scrittore.write('cifrato.pdf')
lettore = PdfReader('cifrato.pdf')
print(lettore.is_encrypted, lettore.decrypt('segreto') != 0, len(lettore.pages))
```

```uscita
True True 2
```

## Scrivere i metadati con pypdf {#r-py-metadati}
sintassi: scrittore.add_metadata({'/Title': …, '/Author': …})
cosa: Le chiavi iniziano con una barra e seguono i nomi PDF: `/Title`, `/Author`, `/Subject`, `/Keywords`. Appaiono nelle proprietà del documento.
cerca: metadati titolo autore soggetto parole chiave add_metadata proprietà documento pypdf scrivere
concetto: documento.pdf-metadati-scrivi
livello: base
vedi: pdf.py-metadati-clone, pdf.py-rl-metadati

```python
from pypdf import PdfReader, PdfWriter

scrittore = PdfWriter(clone_from='rubrica.pdf')
scrittore.add_metadata({'/Title': 'Rubrica 2027', '/Author': 'Anna Bianchi'})
scrittore.write('con-titolo.pdf')
meta = PdfReader('con-titolo.pdf').metadata
print(meta.title, '|', meta.author)
```

```uscita
Rubrica 2027 | Anna Bianchi
```

## Compilare un modulo PDF con pypdf {#r-py-modulo}
sintassi: scrittore.update_page_form_field_values(pagina, {campo: valore})
cosa: Si clona il modulo, si passano i valori per nome di campo e si scrive. `set_need_appearances_writer` chiede al lettore di ridisegnare i campi, così il testo compare in ogni visualizzatore.
cerca: compilare modulo pdf form campi acroform update_page_form_field_values fillable riempire pypdf
concetto: documento.pdf-modulo-compila
livello: base
vedi: pdf.py-modulo-tipi, pdf.py-modulo-appiattisci, pdf.py-pypdf-campi-leggi

```python
from pypdf import PdfReader, PdfWriter

scrittore = PdfWriter(clone_from='modulo.pdf')
valori = {'nome': 'Anna', 'cognome': 'Bianchi', 'email': 'anna@example.com'}
scrittore.update_page_form_field_values(scrittore.pages[0], valori)
scrittore.set_need_appearances_writer(True)
scrittore.write('compilato.pdf')
campi = PdfReader('compilato.pdf').get_fields()
print(campi['nome']['/V'], campi['email']['/V'])
```

```uscita
Anna anna@example.com
```

## Compilare un modulo PDF con pdf-lib {#r-js-modulo}
sintassi: doc.getForm().getTextField(nome).setText(testo)
cosa: `getForm` dà accesso ai campi; `getTextField` restituisce quello di testo con il nome indicato. `setText` imposta il valore e pdf-lib disegna l’aspetto del campo.
cerca: pdf-lib compilare modulo form getTextField setText campi pdf javascript riempire acroform
concetto: documento.pdf-modulo-compila
livello: base
vedi: pdf.js-pdflib-campi, pdf.js-pdflib-menu, pdf.js-pdflib-appiattisci

```js
import { readFileSync, writeFileSync } from 'node:fs'
import { PDFDocument } from 'pdf-lib'

const doc = await PDFDocument.load(readFileSync('modulo.pdf'))
const form = doc.getForm()
form.getTextField('nome').setText('Anna')
form.getTextField('cognome').setText('Bianchi')
writeFileSync('compilato.pdf', await doc.save())
console.log(form.getTextField('nome').getText(), form.getTextField('cognome').getText())
```

```uscita
Anna Bianchi
```

## Compilare un modulo PDF con PDFBox {#r-java-modulo}
sintassi: acroForm.getField(nome).setValue(testo)
cosa: `getAcroForm` dà il modulo e `getField` il campo per nome; `setValue` imposta il valore (per i menu una delle voci). Poi si salva il documento.
cerca: PDFBox PDAcroForm getField setValue compilare modulo form campi pdf java riempire
concetto: documento.pdf-modulo-compila
livello: base
vedi: pdf.java-campi, pdf.java-appiattisci

```java
import java.io.File;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.interactive.form.PDAcroForm;

try (PDDocument doc = Loader.loadPDF(new File("modulo.pdf"))) {
    PDAcroForm modulo = doc.getDocumentCatalog().getAcroForm();
    modulo.getField("nome").setValue("Anna");
    modulo.getField("gruppo").setValue("Amici");
    doc.save("compilato.pdf");
    System.out.println(modulo.getField("nome").getValueAsString());
}
```

```uscita
Anna
```

## Leggere il testo di un PDF con PdfPig {#r-cs-testo}
sintassi: PdfDocument.Open(file) · pagina.Text
cosa: `Open` apre il documento (con `using` si chiude da solo); `GetPages()` enumera le pagine e `pagina.Text` è il loro testo.
cerca: PdfPig PdfDocument Open GetPages Text leggere testo estrarre pdf c# contenuto pagine
concetto: documento.pdf-testo
livello: base
vedi: pdf.cs-pdfpig-parole, pdf.cs-pdfpig-metadati

```csharp
#:package PdfPig@0.1.16
using UglyToad.PdfPig;

using var pdf = PdfDocument.Open("rubrica.pdf");
foreach (var pagina in pdf.GetPages())
{
    Console.WriteLine($"pagina {pagina.Number}: {pagina.Text.Length > 20}");
}
Console.WriteLine(pdf.GetPage(2).Text.Contains("Bianchi"));
```

```uscita
pagina 1: True
pagina 2: True
True
```

## Convertire una pagina HTML in PDF {#r-html-pdf}
sintassi: await page.goto(url) · await page.pdf({ path, format })
cosa: Playwright apre la pagina in Chromium e la stampa in PDF, con CSS, font e immagini come nel browser. È il modo più fedele per trasformare HTML in PDF.
cerca: html in pdf convertire pagina web playwright page.pdf chromium stampa headless fattura
concetto: documento.pdf-html
livello: base
prova: doc
vedi: pdf.js-playwright-opzioni, pdf.sh-chrome-pdf, pdf.py-fpdf-html, electron.pdf-da-html

Serve Chromium: `npm install playwright` e `npx playwright install chromium`.

```js
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'

const browser = await chromium.launch()
const page = await browser.newPage()
await page.goto(pathToFileURL('pagina.html').href)
await page.pdf({ path: 'pagina.pdf', format: 'A4', printBackground: true })
await browser.close()
```
