---
argomento: csharp-word
titolo: Word con C# (Open XML SDK)
intro: Creare, leggere e modificare file .docx con DocumentFormat.OpenXml: il documento è un albero di elementi Paragraph, Run e Text.
---

## Creare un documento Word {#cs-word-crea}
sintassi: WordprocessingDocument.Create(percorso, WordprocessingDocumentType.Document) · AddMainDocumentPart()
cosa: Un documento è un pacchetto con una parte principale (`MainDocumentPart`) che contiene il `Document`, il `Body` e i paragrafi. Alla chiusura (`Dispose`) il file viene scritto.
cerca: OpenXml WordprocessingDocument Create AddMainDocumentPart Body Paragraph Run Text nuovo file docx
concetto: documento.docx-crea
livello: base
vedi: office.py-docx-crea, office.js-docx-crea, office.java-xwpf-crea

La struttura è sempre `Paragraph` > `Run` > `Text`: un `Text` fuori da un `Run` rende il file illeggibile per Word.

```csharp
#:package DocumentFormat.OpenXml@3.5.1

using DocumentFormat.OpenXml;
using DocumentFormat.OpenXml.Packaging;
using DocumentFormat.OpenXml.Wordprocessing;

using (var doc = WordprocessingDocument.Create("saluto.docx", WordprocessingDocumentType.Document))
{
    var parte = doc.AddMainDocumentPart();
    parte.Document = new Document(new Body(new Paragraph(new Run(new Text("Ciao dal Prontuario")))));
}
using var lettura = WordprocessingDocument.Open("saluto.docx", false);
Console.WriteLine(lettura.MainDocumentPart!.Document.Body!.InnerText);
```

```uscita
Ciao dal Prontuario
```

## Aprire un documento Word {#cs-word-apri}
sintassi: WordprocessingDocument.Open(percorso, modificabile)
cosa: Il secondo argomento dice se il file si può modificare: `false` per leggere, `true` per scrivere. Il corpo del documento è `MainDocumentPart.Document.Body`.
cerca: WordprocessingDocument Open isEditable MainDocumentPart Body aprire leggere docx elementi
concetto: documento.docx-apri
livello: base
vedi: office.py-docx-apri, office.java-xwpf-apri

```csharp
#:package DocumentFormat.OpenXml@3.5.1

using DocumentFormat.OpenXml.Packaging;
using DocumentFormat.OpenXml.Wordprocessing;

using var doc = WordprocessingDocument.Open("rubrica.docx", false);
var corpo = doc.MainDocumentPart!.Document.Body!;
Console.WriteLine($"{corpo.Elements<Paragraph>().Count()} paragrafi, {corpo.Elements<Table>().Count()} tabella");
```

```uscita
8 paragrafi, 1 tabella
```

## Leggere i paragrafi e i loro stili {#cs-word-leggi}
sintassi: corpo.Elements<Paragraph>() · p.InnerText · p.ParagraphProperties?.ParagraphStyleId?.Val
cosa: `InnerText` dà il testo del paragrafo con tutti i suoi `Run`. Lo stile sta in `ParagraphProperties`, ed è l’identificatore (`Heading1`), non il nome visibile.
cerca: InnerText Elements Paragraph ParagraphStyleId stile leggere testo paragrafi GroupBy contare
concetto: documento.docx-leggi
livello: base
vedi: office.py-docx-leggi-testo, office.js-mammoth-testo, office.java-xwpf-leggi

```csharp
#:package DocumentFormat.OpenXml@3.5.1

using DocumentFormat.OpenXml.Packaging;
using DocumentFormat.OpenXml.Wordprocessing;

using var doc = WordprocessingDocument.Open("rubrica.docx", false);
var paragrafi = doc.MainDocumentPart!.Document.Body!.Elements<Paragraph>();
Console.WriteLine(paragrafi.First().InnerText);
foreach (var gruppo in paragrafi.GroupBy(p => p.ParagraphProperties?.ParagraphStyleId?.Val?.Value ?? "-"))
    Console.WriteLine($"{gruppo.Key}: {gruppo.Count()}");
```

```uscita
Rubrica di prova
Title: 1
-: 2
Heading1: 2
ListBullet: 3
```

## Leggere una tabella {#cs-word-leggi-tabella}
sintassi: corpo.Elements<Table>() · tabella.Elements<TableRow>() · riga.Elements<TableCell>()
cosa: Tabella, riga e cella sono elementi annidati: scendi con `Elements<…>()` e leggi il testo di ogni cella con `InnerText`.
cerca: Table TableRow TableCell Elements InnerText leggere tabella righe celle estrarre dati
concetto: documento.docx-leggi-tabella
livello: base
vedi: office.py-docx-leggi-tabella, office.js-mammoth-tabella, office.java-xwpf-leggi-tabella

```csharp
#:package DocumentFormat.OpenXml@3.5.1

using DocumentFormat.OpenXml.Packaging;
using DocumentFormat.OpenXml.Wordprocessing;

using var doc = WordprocessingDocument.Open("rubrica.docx", false);
var tabella = doc.MainDocumentPart!.Document.Body!.Elements<Table>().First();
foreach (var riga in tabella.Elements<TableRow>().Take(3))
    Console.WriteLine(string.Join(" | ", riga.Elements<TableCell>().Select(c => c.InnerText)));
```

```uscita
Nome | Telefono | Email | Città
Anna Bianchi | 333 000 0101 | anna@example.com | Roma
Marco Conti | 333 000 0102 | marco@example.com | Milano
```

## Aggiungere un titolo {#cs-word-titolo}
sintassi: new ParagraphProperties(new ParagraphStyleId { Val = "Heading1" })
cosa: Un titolo è un paragrafo con lo stile `Heading1`, `Heading2`… Lo stile deve esistere nel documento: un file nuovo non ne ha, uno creato da Word sì.
cerca: ParagraphStyleId Heading1 titolo stile InsertAfterSelf aggiungere paragrafo in fondo
concetto: documento.docx-titolo
livello: base
vedi: office.py-docx-titolo, office.js-docx-titolo, office.java-xwpf-titolo

In fondo al corpo c’è `SectionProperties`, che deve restare ultimo: per questo si inserisce dopo l’ultimo paragrafo e non con `Append`.

```csharp
#:package DocumentFormat.OpenXml@3.5.1

using DocumentFormat.OpenXml.Packaging;
using DocumentFormat.OpenXml.Wordprocessing;

File.Copy("rubrica.docx", "titolato.docx", true);
using var doc = WordprocessingDocument.Open("titolato.docx", true);
var corpo = doc.MainDocumentPart!.Document.Body!;
var stile = new ParagraphProperties(new ParagraphStyleId { Val = "Heading1" });
corpo.Elements<Paragraph>().Last().InsertAfterSelf(new Paragraph(stile, new Run(new Text("Appendice"))));
Console.WriteLine(corpo.Elements<Paragraph>().Last().InnerText);
```

```uscita
Appendice
```

## Paragrafo con testo formattato {#cs-word-formato}
sintassi: new Run(new RunProperties(new Bold(), new Italic(), new Color { Val = "C00000" }, new FontSize { Val = "28" }), new Text(...))
cosa: Il formato di un `Run` sta nel suo `RunProperties`. `FontSize` è in mezzi punti (28 = 14 pt); il colore è un esadecimale senza `#`.
cerca: RunProperties Bold Italic Color FontSize RunFonts grassetto corsivo colore dimensione run
concetto: documento.docx-formato-testo
livello: base
vedi: office.py-docx-run-formato, office.js-docx-formato

Il `Text` che inizia o finisce con uno spazio vuole `Space = SpaceProcessingModeValues.Preserve`, altrimenti Word lo toglie.

```csharp
#:package DocumentFormat.OpenXml@3.5.1

using DocumentFormat.OpenXml;
using DocumentFormat.OpenXml.Packaging;
using DocumentFormat.OpenXml.Wordprocessing;

var avviso = new RunProperties(new Bold(), new Italic(), new Color { Val = "C00000" }, new FontSize { Val = "28" });
var paragrafo = new Paragraph(
    new Run(new Text("Nome: ") { Space = SpaceProcessingModeValues.Preserve }),
    new Run(avviso, new Text("Anna Bianchi")));
Console.WriteLine(paragrafo.InnerText + " (" + paragrafo.Elements<Run>().Count() + " run)");
```

```uscita
Nome: Anna Bianchi (2 run)
```

## Allineare e spaziare un paragrafo {#cs-word-allinea}
sintassi: new ParagraphProperties(new Justification { Val = JustificationValues.Center }, new SpacingBetweenLines { After = "200" })
cosa: Allineamento, spazio dopo e rientro sono elementi di `ParagraphProperties`. Le misure sono in twip: 20 per punto.
cerca: Justification JustificationValues SpacingBetweenLines Indentation allineare centrato interlinea rientro twip
concetto: documento.docx-allinea
livello: medio
vedi: office.py-docx-allinea, office.js-docx-allinea

```csharp
#:package DocumentFormat.OpenXml@3.5.1

using DocumentFormat.OpenXml.Wordprocessing;

var proprieta = new ParagraphProperties(
    new Justification { Val = JustificationValues.Center },
    new SpacingBetweenLines { After = "240" },
    new Indentation { Left = "567" });
var paragrafo = new Paragraph(proprieta, new Run(new Text("Rubrica 2027")));
Console.WriteLine(paragrafo.ParagraphProperties!.Justification!.Val);
```

```uscita
center
```

## Aggiungere una voce a un elenco {#cs-word-elenco}
sintassi: new ParagraphStyleId { Val = "ListBullet" }
cosa: Gli elenchi di un documento nuovo richiedono una parte di numerazione lunga da scrivere a mano. Più semplice riusare lo stile `ListBullet` o `ListNumber` di un file che li ha già.
cerca: ListBullet ListNumber elenco puntato numerato lista bullet NumberingDefinitionsPart voce punto
concetto: documento.docx-elenco
livello: avanzato
vedi: office.py-docx-elenco, office.js-docx-elenco

```csharp
#:package DocumentFormat.OpenXml@3.5.1

using DocumentFormat.OpenXml.Packaging;
using DocumentFormat.OpenXml.Wordprocessing;

File.Copy("rubrica.docx", "elenco.docx", true);
using var doc = WordprocessingDocument.Open("elenco.docx", true);
var corpo = doc.MainDocumentPart!.Document.Body!;
var voce = new Paragraph(new ParagraphProperties(new ParagraphStyleId { Val = "ListBullet" }), new Run(new Text("Chiama Elena")));
corpo.Elements<Paragraph>().Last().InsertBeforeSelf(voce);
Console.WriteLine(corpo.Elements<Paragraph>().Count(p => p.ParagraphProperties?.ParagraphStyleId?.Val == "ListBullet"));
```

```uscita
4
```

## Creare una tabella {#cs-word-tabella}
sintassi: new Table(new TableProperties(...), new TableRow(new TableCell(new Paragraph(...))))
cosa: Una tabella contiene `TableRow`, ogni riga `TableCell`, ogni cella almeno un `Paragraph`. `TableStyle` richiama uno stile del documento, per esempio `TableGrid`.
cerca: Table TableRow TableCell TableProperties TableStyle TableGrid tabella bordi celle righe
concetto: documento.docx-tabella
livello: base
vedi: office.py-docx-tabella, office.js-docx-tabella, office.java-xwpf-tabella

```csharp
#:package DocumentFormat.OpenXml@3.5.1

using DocumentFormat.OpenXml.Packaging;
using DocumentFormat.OpenXml.Wordprocessing;

TableCell Cella(string testo) => new(new Paragraph(new Run(new Text(testo))));
var tabella = new Table(
    new TableProperties(new TableStyle { Val = "TableGrid" }),
    new TableRow(Cella("Nome"), Cella("Città")),
    new TableRow(Cella("Anna Bianchi"), Cella("Roma")));
File.Copy("rubrica.docx", "con-tabella.docx", true);
using var doc = WordprocessingDocument.Open("con-tabella.docx", true);
doc.MainDocumentPart!.Document.Body!.Elements<Paragraph>().Last().InsertAfterSelf(tabella);
Console.WriteLine(doc.MainDocumentPart.Document.Body.Elements<Table>().Count());
```

```uscita
2
```

## Interruzione di pagina {#cs-word-interruzione}
sintassi: new Run(new Break { Type = BreakValues.Page })
cosa: L’interruzione è un elemento `Break` dentro un `Run`: quello che segue va sulla pagina nuova.
cerca: Break BreakValues Page interruzione pagina nuova pagina salto
concetto: documento.docx-interruzione
livello: base
vedi: office.py-docx-interruzione-pagina, office.js-docx-interruzione

```csharp
#:package DocumentFormat.OpenXml@3.5.1

using DocumentFormat.OpenXml.Wordprocessing;

var corpo = new Body(
    new Paragraph(new Run(new Text("Prima pagina"))),
    new Paragraph(new Run(new Break { Type = BreakValues.Page })),
    new Paragraph(new Run(new Text("Seconda pagina"))));
Console.WriteLine(corpo.Descendants<Break>().Count());
```

```uscita
1
```

## Margini e orientamento della pagina {#cs-word-margini}
sintassi: new SectionProperties(new PageSize { Width, Height, Orient }, new PageMargin { Top, Left… })
cosa: Le misure di pagina stanno in `SectionProperties`, ultimo figlio del `Body`. Per l’orizzontale scambia larghezza e altezza e imposta `Orient`. A4 è 11906 × 16838 twip.
cerca: SectionProperties PageSize PageMargin Orient Landscape orizzontale margini A4 twip pagina
concetto: documento.docx-margini
livello: avanzato
vedi: office.py-docx-margini, office.js-docx-pagina

```csharp
#:package DocumentFormat.OpenXml@3.5.1

using DocumentFormat.OpenXml.Wordprocessing;

var sezione = new SectionProperties(
    new PageSize { Width = 16838, Height = 11906, Orient = PageOrientationValues.Landscape },
    new PageMargin { Top = 1134, Bottom = 1134, Left = 1134, Right = 1134 });
var corpo = new Body(new Paragraph(new Run(new Text("Tabella larga"))), sezione);
Console.WriteLine(corpo.Elements<SectionProperties>().First().GetFirstChild<PageSize>()!.Orient);
```

```uscita
landscape
```

## Intestazione di pagina {#cs-word-intestazione}
sintassi: parte.AddNewPart<HeaderPart>() · new HeaderReference { Type, Id }
cosa: L’intestazione è una parte a sé: la crei, la riempi e la colleghi alla sezione con un `HeaderReference` che usa l’id restituito da `GetIdOfPart`.
cerca: HeaderPart HeaderReference FooterPart FooterReference intestazione piè di pagina header footer GetIdOfPart
concetto: documento.docx-intestazione
livello: avanzato
vedi: office.py-docx-intestazione, office.js-docx-intestazione

```csharp
#:package DocumentFormat.OpenXml@3.5.1

using DocumentFormat.OpenXml;
using DocumentFormat.OpenXml.Packaging;
using DocumentFormat.OpenXml.Wordprocessing;

using var doc = WordprocessingDocument.Create("intestato.docx", WordprocessingDocumentType.Document);
var parte = doc.AddMainDocumentPart();
var intestazione = parte.AddNewPart<HeaderPart>();
intestazione.Header = new Header(new Paragraph(new Run(new Text("Rubrica del Prontuario"))));
var riferimento = new HeaderReference { Type = HeaderFooterValues.Default, Id = parte.GetIdOfPart(intestazione) };
parte.Document = new Document(new Body(new Paragraph(new Run(new Text("Testo"))), new SectionProperties(riferimento)));
Console.WriteLine(parte.HeaderParts.Count());
```

```uscita
1
```

## Definire uno stile {#cs-word-stile}
sintassi: parte.AddNewPart<StyleDefinitionsPart>() · new Style { Type, StyleId }
cosa: Gli stili stanno in una parte `StyleDefinitionsPart`. Ogni `Style` ha un `StyleId`, che è il valore da usare in `ParagraphStyleId`.
cerca: StyleDefinitionsPart Styles Style StyleId StyleName BasedOn StyleRunProperties stile personalizzato
concetto: documento.docx-stile
livello: avanzato
vedi: office.py-docx-stile-nuovo, office.js-docx-stile

```csharp
#:package DocumentFormat.OpenXml@3.5.1

using DocumentFormat.OpenXml;
using DocumentFormat.OpenXml.Packaging;
using DocumentFormat.OpenXml.Wordprocessing;

using var doc = WordprocessingDocument.Create("stili.docx", WordprocessingDocumentType.Document);
var parte = doc.AddMainDocumentPart();
parte.Document = new Document(new Body(new Paragraph(new Run(new Text("Chiudi la porta")))));
var avviso = new Style(new StyleName { Val = "Avviso" }, new StyleRunProperties(new Bold(), new Color { Val = "C00000" }))
    { Type = StyleValues.Paragraph, StyleId = "Avviso", CustomStyle = true };
parte.AddNewPart<StyleDefinitionsPart>().Styles = new Styles(avviso);
Console.WriteLine(parte.StyleDefinitionsPart!.Styles!.Elements<Style>().First().StyleId);
```

```uscita
Avviso
```

## Sostituire un testo {#cs-word-sostituisci}
sintassi: corpo.Descendants<Text>() · testo.Text = testo.Text.Replace(vecchio, nuovo)
cosa: Percorri tutti gli elementi `Text` del corpo e cambia la proprietà `Text`: il formato dei `Run` resta com’è. Se una parola è spezzata su più `Text` non viene trovata.
cerca: Descendants Text Replace sostituire cercare e sostituire find replace segnaposto modello
concetto: documento.docx-sostituisci
livello: base
vedi: office.py-docx-sostituisci, office.java-xwpf-sostituisci

```csharp
#:package DocumentFormat.OpenXml@3.5.1

using DocumentFormat.OpenXml.Packaging;
using DocumentFormat.OpenXml.Wordprocessing;

File.Copy("rubrica.docx", "agenda.docx", true);
using var doc = WordprocessingDocument.Open("agenda.docx", true);
var corpo = doc.MainDocumentPart!.Document.Body!;
foreach (var testo in corpo.Descendants<Text>())
    testo.Text = testo.Text.Replace("Rubrica", "Agenda");
Console.WriteLine(corpo.Elements<Paragraph>().First().InnerText);
```

```uscita
Agenda di prova
```

## Inserire un’immagine {#cs-word-immagine}
sintassi: parte.AddImagePart(ImagePartType.Png) · imm.FeedData(flusso) · new Drawing(xml)
cosa: L’immagine è una parte del pacchetto, richiamata da un elemento `Drawing` con l’id della relazione. L’XML del disegno è lungo: qui è scritto una volta, con `ID` al posto dell’id vero.
cerca: ImagePart AddImagePart FeedData Drawing Inline Blip embed foto png logo inserire EMU
concetto: documento.docx-immagine
livello: avanzato
vedi: office.py-docx-immagine, office.js-docx-immagine, office.java-xwpf-immagine

Le misure sono in EMU: 914400 per pollice, 360000 per centimetro.

```csharp
#:package DocumentFormat.OpenXml@3.5.1

using DocumentFormat.OpenXml;
using DocumentFormat.OpenXml.Packaging;
using DocumentFormat.OpenXml.Wordprocessing;

using var doc = WordprocessingDocument.Create("con-logo.docx", WordprocessingDocumentType.Document);
var parte = doc.AddMainDocumentPart();
var immagine = parte.AddImagePart(ImagePartType.Png);
using (var file = File.OpenRead("logo.png")) immagine.FeedData(file);
var xml = """<w:drawing xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><wp:inline><wp:extent cx="1080000" cy="1080000"/><wp:docPr id="1" name="Logo"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="1" name="logo.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="ID"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="1080000" cy="1080000"/></a:xfrm><a:prstGeom prst="rect"/></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing>""";
parte.Document = new Document(new Body(new Paragraph(new Run(new Drawing(xml.Replace("ID", parte.GetIdOfPart(immagine)))))));
Console.WriteLine(parte.ImageParts.Count());
```

```uscita
1
```
