---
argomento: html-cs
titolo: Analizzare HTML con AngleSharp e HtmlAgilityPack
intro: In C# AngleSharp legge l’HTML come un browser e usa i selettori CSS; HtmlAgilityPack è più vecchio, tollerante e lavora con XPath. Sulla pagina `pagina.html` della rubrica.
---

## Cercare elementi con un selettore in AngleSharp {#cs-anglesharp-seleziona}
sintassi: new HtmlParser().ParseDocument(html) · pagina.QuerySelectorAll("selettore")
cosa: `ParseDocument` costruisce il documento come farebbe un browser. `QuerySelectorAll` restituisce tutti gli elementi che corrispondono a un selettore CSS, `QuerySelector` il primo.
cerca: AngleSharp HtmlParser ParseDocument QuerySelectorAll selettore css csharp nuget leggere html scraping parsing
concetto: formato.html-seleziona
livello: base
vedi: md.py-bs4-seleziona, md.js-cheerio-seleziona, md.cs-hap-xpath

```csharp
#:package AngleSharp@1.11.0

using AngleSharp.Html.Parser;

var pagina = new HtmlParser().ParseDocument(File.ReadAllText("pagina.html"));
var righe = pagina.QuerySelectorAll("#contatti tbody tr");
Console.WriteLine($"{pagina.Title} {righe.Length} {righe[0].GetAttribute("data-id")}");
Console.WriteLine(string.Join(", ", pagina.QuerySelectorAll("#gruppi li").Select(li => li.TextContent)));
```

```uscita
Rubrica di prova 8 1
Famiglia, Amici, Lavoro
```

## Leggere attributi e testo con AngleSharp {#cs-anglesharp-attributi}
sintassi: elemento.GetAttribute("nome") · elemento.ClassList · elemento.TextContent
cosa: `GetAttribute` restituisce il valore dell’attributo (o `null`), `ClassList` le classi, `TextContent` il testo di tutto l’elemento. I collegamenti sono elementi come gli altri.
cerca: AngleSharp GetAttribute ClassList TextContent href link attributi testo elemento leggere estrarre link
concetto: formato.html-attributo
livello: base
vedi: md.py-bs4-attributi, md.js-cheerio-attributi

```csharp
#:package AngleSharp@1.11.0

using AngleSharp.Html.Parser;

var pagina = new HtmlParser().ParseDocument(File.ReadAllText("pagina.html"));
foreach (var a in pagina.QuerySelectorAll("nav a"))
{
    Console.WriteLine($"{a.TextContent} {a.GetAttribute("href")} {a.ClassList.Contains("attivo")}");
}
Console.WriteLine(pagina.QuerySelector("img")!.GetAttribute("alt"));
```

```uscita
Contatti /contatti False
Gruppi /gruppi True
Aiuto https://example.com/aiuto False
Logo della rubrica
```

## Estrarre una tabella HTML in dati con AngleSharp {#cs-anglesharp-tabella}
sintassi: colonne.Zip(celle).ToDictionary(c => c.First, c => c.Second)
cosa: Si leggono le intestazioni dai `th`, poi per ogni riga le celle `td`; `Zip` le accoppia e `ToDictionary` costruisce un dizionario per riga. Il risultato è una lista pronta per JSON o CSV.
cerca: AngleSharp tabella html dati dizionario th td righe Zip ToDictionary scraping
concetto: formato.html-tabella
livello: medio
vedi: md.py-bs4-tabella, md.js-cheerio-tabella

```csharp
#:package AngleSharp@1.11.0

using AngleSharp.Html.Parser;

var pagina = new HtmlParser().ParseDocument(File.ReadAllText("pagina.html"));
var colonne = pagina.QuerySelectorAll("#contatti thead th").Select(th => th.TextContent).ToList();
var contatti = pagina.QuerySelectorAll("#contatti tbody tr")
    .Select(riga => colonne.Zip(riga.QuerySelectorAll("td").Select(td => td.TextContent))
        .ToDictionary(c => c.First, c => c.Second))
    .ToList();
Console.WriteLine($"{contatti.Count} {contatti[0]["Nome"]} {contatti[0]["Città"]}");
```

```uscita
8 Anna Roma
```

## Modificare una pagina con AngleSharp e salvarla {#cs-anglesharp-modifica}
sintassi: elemento.TextContent = … · elemento.Remove() · pagina.CreateElement("p") · pagina.ToHtml()
cosa: Si assegna il testo, si toglie un elemento con `Remove`, se ne crea uno con `CreateElement` e lo si aggiunge con `AppendChild`. `ToHtml()` restituisce il codice da scrivere in un file.
cerca: AngleSharp modificare CreateElement AppendChild Remove ToHtml salvare html TextContent cambiare
concetto: formato.html-modifica
livello: medio
vedi: md.py-bs4-modifica, md.js-cheerio-modifica

```csharp
#:package AngleSharp@1.11.0

using AngleSharp;
using AngleSharp.Html.Parser;

var pagina = new HtmlParser().ParseDocument(File.ReadAllText("pagina.html"));
pagina.QuerySelector("h1")!.TextContent = "Contatti";
pagina.QuerySelector("nav")!.Remove();
var nota = pagina.CreateElement("p");
nota.ClassName = "nota";
nota.TextContent = "Aggiornato";
pagina.QuerySelector("footer")!.AppendChild(nota);
File.WriteAllText("nuova.html", pagina.ToHtml());
Console.WriteLine(pagina.QuerySelector("footer")!.InnerHtml);
```

```uscita
<p>Aggiornata il 15 gennaio 2027</p><p class="nota">Aggiornato</p>
```

## Cercare elementi con XPath in HtmlAgilityPack {#cs-hap-xpath}
sintassi: documento.DocumentNode.SelectNodes("//xpath") · nodo.GetAttributeValue("nome", predefinito) · nodo.InnerText
cosa: HtmlAgilityPack usa XPath, non i selettori CSS: `SelectNodes` restituisce i nodi (o `null`), `SelectSingleNode` il primo. `InnerText` dà il testo, con le entità HTML ancora da decodificare.
cerca: HtmlAgilityPack HtmlDocument SelectNodes SelectSingleNode xpath InnerText GetAttributeValue DeEntitize csharp scraping parsing html
concetto: formato.html-seleziona
livello: medio
vedi: md.cs-anglesharp-seleziona

`SelectNodes` restituisce `null`, non una lista vuota, quando non trova niente.

```csharp
#:package HtmlAgilityPack@1.13.1

using HtmlAgilityPack;

var pagina = new HtmlDocument();
pagina.Load("pagina.html");
var righe = pagina.DocumentNode.SelectNodes("//table[@id='contatti']/tbody/tr");
Console.WriteLine($"{righe.Count} {righe[0].GetAttributeValue("data-id", "")}");
Console.WriteLine(pagina.DocumentNode.SelectSingleNode("//a[@class='attivo']").GetAttributeValue("href", ""));
Console.WriteLine(string.Join("|", righe[1].SelectNodes("td").Select(td => HtmlEntity.DeEntitize(td.InnerText))));
```

```uscita
8 1
/gruppi
Marco|Conti|333 000 0102|marco@example.com|Milano
```
