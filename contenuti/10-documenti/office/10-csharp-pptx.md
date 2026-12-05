---
argomento: csharp-pptx
titolo: PowerPoint con C# (Open XML SDK)
intro: Aprire, leggere e modificare un .pptx con DocumentFormat.OpenXml. Creare una presentazione da zero richiede master, layout e tema: si parte da un modello.
---

## Aprire una presentazione {#cs-pptx-apri}
sintassi: PresentationDocument.Open(percorso, modificabile) · doc.PresentationPart.SlideParts
cosa: La presentazione è un pacchetto; ogni diapositiva è una `SlidePart` con il suo albero XML. `SlideParts` le elenca, in ordine non garantito.
cerca: PresentationDocument Open PresentationPart SlidePart SlideParts SlideIdList aprire contare diapositive pptx
concetto: documento.pptx-apri
livello: base
vedi: office.py-pptx-apri, office.java-xslf-apri

L’ordine di presentazione sta in `Presentation.SlideIdList`, non nell’ordine delle parti.

```csharp
#:package DocumentFormat.OpenXml@3.5.1

using DocumentFormat.OpenXml.Packaging;

using var doc = PresentationDocument.Open("presentazione.pptx", false);
var presentazione = doc.PresentationPart!;
Console.WriteLine(presentazione.SlideParts.Count() + " diapositive");
Console.WriteLine(presentazione.Presentation.SlideIdList!.ChildElements.Count);
```

```uscita
3 diapositive
3
```

## Leggere il testo delle diapositive {#cs-pptx-leggi}
sintassi: slidePart.Slide.Descendants<A.Text>() · using A = DocumentFormat.OpenXml.Drawing;
cosa: Il testo di una diapositiva sta negli elementi `a:t` del namespace Drawing. Dai un alias a quel namespace, perché `Text` esiste anche in Wordprocessing.
cerca: Drawing Text a:t SlidePart Descendants leggere testo diapositive estrarre titoli alias namespace
concetto: documento.pptx-leggi
livello: medio
vedi: office.py-pptx-leggi

```csharp
#:package DocumentFormat.OpenXml@3.5.1

using DocumentFormat.OpenXml.Packaging;
using A = DocumentFormat.OpenXml.Drawing;

using var doc = PresentationDocument.Open("presentazione.pptx", false);
foreach (var parte in doc.PresentationPart!.SlideParts.OrderBy(p => p.Uri.OriginalString))
{
    var testi = parte.Slide.Descendants<A.Text>().Select(t => t.Text);
    Console.WriteLine(string.Join(" / ", testi.Take(3)));
}
```

```uscita
Rubrica di prova / Prontuario Pratico
I gruppi / Famiglia / Amici
Contatti / Nome / Telefono
```

## Creare una presentazione da un modello {#cs-pptx-crea}
sintassi: File.Copy(modello, nuovo) · PresentationDocument.Open(nuovo, true)
cosa: Con Open XML una presentazione da zero richiede master, layout e tema scritti a mano. Il metodo pratico è copiare un file preparato in PowerPoint e cambiarne il contenuto.
cerca: modello template copiare File.Copy nuova presentazione master layout tema da zero
concetto: documento.pptx-crea
livello: avanzato
vedi: office.py-pptx-crea, office.js-pptx-crea

```csharp
#:package DocumentFormat.OpenXml@3.5.1

using DocumentFormat.OpenXml.Packaging;
using A = DocumentFormat.OpenXml.Drawing;

File.Copy("presentazione.pptx", "nuova.pptx", true);
using (var doc = PresentationDocument.Open("nuova.pptx", true))
{
    var parte = doc.PresentationPart!.SlideParts.First();
    parte.Slide.Descendants<A.Text>().First().Text = "Agenda 2027";
    parte.Slide.Save();
}
using var lettura = PresentationDocument.Open("nuova.pptx", false);
Console.WriteLine(lettura.PresentationPart!.SlideParts.First().Slide.Descendants<A.Text>().First().Text);
```

```uscita
Agenda 2027
```

## Cambiare il testo di una diapositiva {#cs-pptx-testo}
sintassi: parte.Slide.Descendants<A.Text>() · testo.Text = nuovo · parte.Slide.Save()
cosa: Percorri gli elementi `a:t` e riscrivi quelli che interessano: il formato dei `run` resta. Chiama `Save()` sulla diapositiva modificata.
cerca: Descendants Text Replace Save sostituire modificare testo diapositiva segnaposto run
concetto: documento.pptx-sostituisci
livello: medio
vedi: office.py-pptx-sostituisci

```csharp
#:package DocumentFormat.OpenXml@3.5.1

using DocumentFormat.OpenXml.Packaging;
using A = DocumentFormat.OpenXml.Drawing;

File.Copy("presentazione.pptx", "gruppi.pptx", true);
using var doc = PresentationDocument.Open("gruppi.pptx", true);
foreach (var parte in doc.PresentationPart!.SlideParts)
{
    foreach (var testo in parte.Slide.Descendants<A.Text>().Where(t => t.Text == "Famiglia"))
        testo.Text = "Parenti";
    parte.Slide.Save();
}
Console.WriteLine(doc.PresentationPart.SlideParts.SelectMany(p => p.Slide.Descendants<A.Text>()).Count(t => t.Text == "Parenti"));
```

```uscita
1
```
