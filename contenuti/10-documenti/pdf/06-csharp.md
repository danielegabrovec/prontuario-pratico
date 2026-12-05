---
argomento: csharp
titolo: PDF in C# (PDFsharp, QuestPDF, PdfPig)
intro: PDFsharp disegna e modifica pagine, QuestPDF le compone con un’API a blocchi, PdfPig legge e crea documenti semplici. Le librerie si dichiarano con #:package in cima al file.
---

## Scrivere testo con font e colore in PDFsharp {#cs-pdfsharp-testo}
sintassi: gfx.DrawString(testo, font, pennello, x, y)
cosa: PDFsharp disegna su una pagina con `XGraphics`. Su Windows serve `UseWindowsFontsUnderWindows` prima di creare il primo `XFont`. Le coordinate sono in punti, con l’origine in alto a sinistra.
cerca: PDFsharp XGraphics DrawString XFont XBrushes font colore testo GlobalFontSettings stile grassetto
concetto: documento.pdf-testo-aggiungi
livello: base
vedi: pdf.cs-pdfpig-crea, pdf.cs-questpdf-memoria

```csharp
#:package PDFsharp@6.2.4
using PdfSharp.Drawing;
using PdfSharp.Fonts;
using PdfSharp.Pdf;

GlobalFontSettings.UseWindowsFontsUnderWindows = true;
var doc = new PdfDocument();
var gfx = XGraphics.FromPdfPage(doc.AddPage());
gfx.DrawString("Titolo", new XFont("Arial", 24, XFontStyleEx.Bold), XBrushes.DarkBlue, 72, 90);
gfx.DrawString("Testo normale", new XFont("Arial", 12), XBrushes.Black, 72, 120);
doc.Save("testo.pdf");
Console.WriteLine(new FileInfo("testo.pdf").Length > 500);
```

```uscita
True
```

## Inserire un’immagine con PDFsharp {#cs-pdfsharp-immagine}
sintassi: gfx.DrawImage(XImage.FromFile(file), x, y, larghezza, altezza)
cosa: `XImage.FromFile` legge PNG, JPEG e altri formati. Se larghezza e altezza rispettano il rapporto dell’originale, l’immagine non si deforma.
cerca: PDFsharp XImage FromFile DrawImage immagine logo png jpg inserire foto
concetto: documento.pdf-immagine-aggiungi
livello: base

```csharp
#:package PDFsharp@6.2.4
using PdfSharp.Drawing;
using PdfSharp.Pdf;

var doc = new PdfDocument();
var gfx = XGraphics.FromPdfPage(doc.AddPage());
using var logo = XImage.FromFile("logo.png");
gfx.DrawImage(logo, 72, 72, 120, 120);
doc.Save("logo.pdf");
Console.WriteLine(logo.PixelWidth + "x" + logo.PixelHeight);
```

```uscita
256x256
```

## Aggiungere testo a un PDF esistente {#cs-pdfsharp-sopra}
sintassi: PdfReader.Open(file, PdfDocumentOpenMode.Modify) · XGraphics.FromPdfPage(pagina, XGraphicsPdfPageOptions.Append)
cosa: Aprendo il file in modalità `Modify` e disegnando con l’opzione `Append`, il nuovo contenuto si aggiunge sopra quello che c’è già: timbri, numeri di pagina, scritte.
cerca: PDFsharp modificare pdf esistente Modify Append timbro numero pagina sovrapporre scrivere sopra
concetto: documento.pdf-testo-aggiungi
livello: avanzato
vedi: pdf.js-pdflib-numeri

```csharp
#:package PDFsharp@6.2.4
using PdfSharp.Drawing;
using PdfSharp.Fonts;
using PdfSharp.Pdf.IO;

GlobalFontSettings.UseWindowsFontsUnderWindows = true;
var doc = PdfReader.Open("rubrica.pdf", PdfDocumentOpenMode.Modify);
for (var i = 0; i < doc.PageCount; i++)
{
    var gfx = XGraphics.FromPdfPage(doc.Pages[i], XGraphicsPdfPageOptions.Append);
    gfx.DrawString($"{i + 1} / {doc.PageCount}", new XFont("Arial", 10), XBrushes.Gray, 280, 820);
}
doc.Save("numerato.pdf");
Console.WriteLine(PdfReader.Open("numerato.pdf", PdfDocumentOpenMode.ReadOnly).PageCount);
```

```uscita
2
```

## Ruotare una pagina {#cs-pdfsharp-ruota}
sintassi: pagina.Rotate = gradi
cosa: `Rotate` accetta multipli di 90 e ruota la visualizzazione della pagina senza toccarne il contenuto.
cerca: PDFsharp Rotate ruotare pagina rotazione 90 180 orientamento PdfPage
concetto: documento.pdf-ruota
livello: base

```csharp
#:package PDFsharp@6.2.4
using PdfSharp.Pdf.IO;

var doc = PdfReader.Open("rubrica.pdf", PdfDocumentOpenMode.Modify);
doc.Pages[1].Rotate = 90;
doc.Save("ruotato.pdf");
var riletto = PdfReader.Open("ruotato.pdf", PdfDocumentOpenMode.ReadOnly);
Console.WriteLine(riletto.Pages[0].Rotate + " " + riletto.Pages[1].Rotate);
```

```uscita
0 90
```

## Impostare titolo e autore con PDFsharp {#cs-pdfsharp-metadati}
sintassi: doc.Info.Title = testo · doc.Info.Author = testo
cosa: `Info` contiene titolo, autore, oggetto e parole chiave del documento. Si leggono anche aprendo un PDF esistente.
cerca: PDFsharp Info Title Author Subject Keywords metadati proprietà documento
concetto: documento.pdf-metadati-scrivi
livello: medio

```csharp
#:package PDFsharp@6.2.4
using PdfSharp.Pdf.IO;

var doc = PdfReader.Open("rubrica.pdf", PdfDocumentOpenMode.Modify);
Console.WriteLine(doc.Info.Title + " | " + doc.Info.Author);
doc.Info.Title = "Rubrica 2027";
doc.Save("titolo.pdf");
Console.WriteLine(PdfReader.Open("titolo.pdf", PdfDocumentOpenMode.ReadOnly).Info.Title);
```

```uscita
Rubrica | Prontuario Pratico
Rubrica 2027
```

## Proteggere con password {#cs-pdfsharp-cifra}
sintassi: doc.SecuritySettings.UserPassword = … · OwnerPassword = … · PermitPrint = false
cosa: La password utente serve per aprire il file, quella del proprietario per cambiare i permessi. Va impostata prima di `Save`; per riaprirlo indica la password in `PdfReader.Open`.
cerca: PDFsharp SecuritySettings UserPassword OwnerPassword PermitPrint cifrare password proteggere permessi
concetto: documento.pdf-cifra
livello: medio
vedi: pdf.r-py-cifra

```csharp
#:package PDFsharp@6.2.4
using PdfSharp.Pdf.IO;

var doc = PdfReader.Open("rubrica.pdf", PdfDocumentOpenMode.Modify);
doc.SecuritySettings.UserPassword = "segreto";
doc.SecuritySettings.OwnerPassword = "proprietario";
doc.SecuritySettings.PermitPrint = false;
doc.Save("protetto.pdf");
var aperto = PdfReader.Open("protetto.pdf", "segreto", PdfDocumentOpenMode.ReadOnly);
Console.WriteLine(aperto.PageCount);
```

```uscita
2
```

## Impaginare una tabella con QuestPDF {#cs-questpdf-tabella}
sintassi: container.Table(tabella => { tabella.ColumnsDefinition(…); tabella.Cell().Text(…); })
cosa: Si dichiarano le colonne con `RelativeColumn` o `ConstantColumn` e poi si aggiungono le celle una dopo l’altra: vanno a capo da sole in base al numero di colonne.
cerca: QuestPDF Table ColumnsDefinition RelativeColumn Cell tabella righe colonne dati rubrica
concetto: documento.pdf-tabella-crea
livello: medio
vedi: pdf.py-rl-tabella

```csharp
#:package QuestPDF@2026.9.2
using QuestPDF.Fluent;
using QuestPDF.Infrastructure;

QuestPDF.Settings.License = LicenseType.Community;
string[][] righe = [["Anna", "Roma"], ["Marco", "Milano"], ["Luca", "Milano"]];
Document.Create(d => d.Page(p => p.Content().Table(t =>
{
    t.ColumnsDefinition(c => { c.RelativeColumn(); c.RelativeColumn(); });
    foreach (var r in righe) { t.Cell().Padding(4).Text(r[0]); t.Cell().Padding(4).Text(r[1]); }
}))).GeneratePdf("tabella.pdf");
Console.WriteLine(new FileInfo("tabella.pdf").Length > 500);
```

```uscita
True
```

## Intestazione e numeri di pagina con QuestPDF {#cs-questpdf-cornice}
sintassi: pagina.Header() · pagina.Footer().Text(t => t.CurrentPageNumber())
cosa: `Header` e `Footer` si ripetono su ogni pagina; dentro il testo `CurrentPageNumber` e `TotalPages` danno il numero della pagina e il totale.
cerca: QuestPDF Header Footer CurrentPageNumber TotalPages intestazione piè di pagina numero pagina
concetto: documento.pdf-intestazione
livello: medio
vedi: pdf.py-rl-intestazione

```csharp
#:package QuestPDF@2026.9.2
using QuestPDF.Fluent;
using QuestPDF.Infrastructure;

QuestPDF.Settings.License = LicenseType.Community;
Document.Create(d => d.Page(p =>
{
    p.Margin(40);
    p.Header().Text("Rubrica di prova").Bold();
    p.Content().Text("Contenuto della pagina");
    p.Footer().AlignCenter().Text(t => { t.Span("Pagina "); t.CurrentPageNumber(); t.Span(" di "); t.TotalPages(); });
})).GeneratePdf("cornice.pdf");
Console.WriteLine(File.Exists("cornice.pdf"));
```

```uscita
True
```

## Inserire un’immagine con QuestPDF {#cs-questpdf-immagine}
sintassi: contenitore.Width(punti).Image(file)
cosa: `Image` accetta il percorso di un file o i byte; l’immagine si adatta alla larghezza del contenitore mantenendo le proporzioni.
cerca: QuestPDF Image immagine logo png jpg inserire Width FitWidth contenitore
concetto: documento.pdf-immagine-aggiungi
livello: base

```csharp
#:package QuestPDF@2026.9.2
using QuestPDF.Fluent;
using QuestPDF.Infrastructure;

QuestPDF.Settings.License = LicenseType.Community;
Document.Create(d => d.Page(p =>
{
    p.Margin(40);
    p.Content().Column(c => { c.Item().Text("Il logo"); c.Item().Width(100).Image("logo.png"); });
})).GeneratePdf("logo-q.pdf");
Console.WriteLine(new FileInfo("logo-q.pdf").Length > 1000);
```

```uscita
True
```

## Ottenere il PDF come byte {#cs-questpdf-memoria}
sintassi: documento.GeneratePdf()
cosa: Senza argomenti `GeneratePdf` restituisce un `byte[]`: lo puoi inviare in una risposta web (`Results.File`) o salvare con `File.WriteAllBytes`.
cerca: QuestPDF GeneratePdf byte array memoria risposta web download stream senza file
concetto: documento.pdf-memoria
livello: medio

```csharp
#:package QuestPDF@2026.9.2
using QuestPDF.Fluent;
using QuestPDF.Infrastructure;

QuestPDF.Settings.License = LicenseType.Community;
byte[] dati = Document.Create(d => d.Page(p => p.Content().Text("In memoria"))).GeneratePdf();
Console.WriteLine(System.Text.Encoding.ASCII.GetString(dati, 0, 5));
Console.WriteLine(dati.Length > 500);
```

```uscita
%PDF-
True
```

## Leggere le parole con le coordinate {#cs-pdfpig-parole}
sintassi: pagina.GetWords() · parola.BoundingBox
cosa: `GetWords` restituisce le parole con il rettangolo che le contiene (`Left`, `Bottom`, `Width`…): le coordinate partono dall’angolo in basso a sinistra.
cerca: PdfPig GetWords BoundingBox parole coordinate posizione testo Letters rettangolo
concetto: documento.pdf-parole
livello: medio
vedi: pdf.py-pdfplumber-parole

```csharp
#:package PdfPig@0.1.16
using UglyToad.PdfPig;

using var pdf = PdfDocument.Open("rubrica.pdf");
foreach (var parola in pdf.GetPage(1).GetWords().Take(3))
{
    Console.WriteLine($"{parola.Text} {parola.BoundingBox.Left:F0}");
}
```

```uscita
Rubrica 227
di 299
prova 320
```

## Leggere metadati e pagine {#cs-pdfpig-metadati}
sintassi: pdf.Information.Title · pdf.NumberOfPages
cosa: `Information` contiene titolo, autore, creatore e produttore; `GetPages()` enumera le pagine, ognuna con `Width`, `Height` e `Text`.
cerca: PdfPig Information Title Author NumberOfPages GetPages metadati proprietà numero pagine aprire pdf
concetto: documento.pdf-metadati
livello: base

```csharp
#:package PdfPig@0.1.16
using UglyToad.PdfPig;

using var pdf = PdfDocument.Open("rubrica.pdf");
Console.WriteLine(pdf.Information.Title + " | " + pdf.Information.Author);
foreach (var pagina in pdf.GetPages())
{
    Console.WriteLine($"{pagina.Number}: {pagina.Width:F0} x {pagina.Height:F0}");
}
```

```uscita
Rubrica | Prontuario Pratico
1: 595 x 842
2: 595 x 842
```

## Leggere i campi di un modulo {#cs-pdfpig-modulo}
sintassi: pdf.TryGetForm(out var modulo) · modulo.Fields
cosa: `TryGetForm` restituisce `false` se il PDF non ha campi; altrimenti `Fields` li elenca, ognuno con nome e tipo.
cerca: PdfPig TryGetForm Fields AcroForm campi modulo form compilabile leggere
concetto: documento.pdf-modulo-leggi
livello: avanzato

```csharp
#:package PdfPig@0.1.16
using UglyToad.PdfPig;

using var pdf = PdfDocument.Open("modulo.pdf");
if (pdf.TryGetForm(out var modulo))
{
    foreach (var campo in modulo.Fields)
    {
        Console.WriteLine(campo.Information.PartialName + " " + campo.FieldType);
    }
}
```

```uscita
nome Text
cognome Text
email Text
telefono Text
gruppo ComboBox
preferito Checkbox
note Text
```

## Aprire un PDF con password {#cs-pdfpig-password}
sintassi: PdfDocument.Open(file, new ParsingOptions { Password = … })
cosa: Senza la password giusta `Open` solleva un’eccezione; con `ParsingOptions` si passa la password utente (e si può provarne più d’una).
cerca: PdfPig ParsingOptions Password aprire pdf protetto cifrato decifrare eccezione PdfDocumentEncryptedException
concetto: documento.pdf-decifra
livello: avanzato

```csharp
#:package PDFsharp@6.2.4
#:package PdfPig@0.1.16
using PdfSharp.Pdf.IO;
using UglyToad.PdfPig;

var doc = PdfReader.Open("rubrica.pdf", PdfDocumentOpenMode.Modify);
doc.SecuritySettings.UserPassword = "segreto";
doc.Save("chiuso.pdf");
var opzioni = new ParsingOptions { Password = "segreto" };
using var pdf = UglyToad.PdfPig.PdfDocument.Open("chiuso.pdf", opzioni);
Console.WriteLine(pdf.NumberOfPages);
```

```uscita
2
```

## Creare un PDF semplice con PdfPig {#cs-pdfpig-crea}
sintassi: new PdfDocumentBuilder() · pagina.AddText(testo, dimensione, punto, font)
cosa: Il builder di PdfPig scrive documenti essenziali con i 14 font standard: va bene per testo e forme, non per layout complessi.
cerca: PdfPig PdfDocumentBuilder AddPage AddText Standard14Font creare pdf semplice builder scrivere
concetto: documento.pdf-crea
livello: medio

```csharp
#:package PdfPig@0.1.16
using UglyToad.PdfPig;
using UglyToad.PdfPig.Core;
using UglyToad.PdfPig.Fonts.Standard14Fonts;
using UglyToad.PdfPig.Writer;

var builder = new PdfDocumentBuilder();
var font = builder.AddStandard14Font(Standard14Font.Helvetica);
var pagina = builder.AddPage(595, 842);
pagina.AddText("Ciao da PdfPig", 18, new PdfPoint(72, 760), font);
File.WriteAllBytes("pig.pdf", builder.Build());
using var letto = PdfDocument.Open("pig.pdf");
Console.WriteLine(letto.GetPage(1).Text);
```

```uscita
Ciao da PdfPig
```
