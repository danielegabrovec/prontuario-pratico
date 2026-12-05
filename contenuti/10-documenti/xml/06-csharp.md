---
argomento: csharp
titolo: C#: LINQ to XML e System.Xml
intro: Il .NET ha tutto nella libreria base: XDocument (LINQ to XML) per il lavoro di ogni giorno, XmlReader e XmlWriter per i file grandi, XmlSerializer per gli oggetti. Nessun pacchetto da installare.
---

## Leggere un file XML con XDocument {#cs-xdocument-load}
sintassi: XDocument.Load(percorso) · doc.Root
cosa: `XDocument.Load` legge il file in un albero di `XElement`. `Root` è l’elemento radice; `Name` e `Attribute("nome")` danno il nome e gli attributi.
cerca: XDocument Load LINQ to XML System.Xml.Linq leggere aprire file xml rubrica.xml Root
concetto: formato.xml-leggi
livello: base
vedi: xml.py-et-parse, xml.java-dom-parse

`Load` accetta anche un `Stream`, un `TextReader` o un indirizzo http.

```csharp
using System.Xml.Linq;

var doc = XDocument.Load("rubrica.xml");
Console.WriteLine($"{doc.Root!.Name} {doc.Root.Attribute("versione")!.Value}");
Console.WriteLine(doc.Descendants("contatto").Count());
```

```uscita
rubrica 1.0
8
```

## Leggere un XML da un testo {#cs-xdocument-parse}
sintassi: XDocument.Parse(testo) · XElement.Parse(testo)
cosa: `Parse` costruisce l’albero da una stringa. `XElement.Parse` restituisce direttamente l’elemento, senza il livello del documento: comodo per i frammenti.
cerca: XDocument.Parse XElement.Parse stringa testo xml frammento raw string literal
concetto: formato.xml-da-testo
livello: base
vedi: xml.py-et-da-testo

Le stringhe grezze `"""…"""` evitano di scrivere `\"` per ogni attributo.

```csharp
using System.Xml.Linq;

var contatto = XElement.Parse("""<contatto id="1"><nome>Anna</nome></contatto>""");
Console.WriteLine($"{contatto.Name} {contatto.Attribute("id")!.Value} {contatto.Element("nome")!.Value}");
```

```uscita
contatto 1 Anna
```

## Trovare elementi con Elements e Descendants {#cs-xdocument-elements}
sintassi: el.Element("tag") · el.Elements("tag") · el.Descendants("tag")
cosa: `Element` dà il primo figlio con quel nome (o `null`), `Elements` tutti i figli diretti, `Descendants` tutti i discendenti a qualunque profondità. Il valore di un elemento è `Value`.
cerca: Element Elements Descendants figli discendenti cercare elementi nome Value LINQ to XML
concetto: formato.xml-cerca
livello: base
vedi: xml.py-et-findall, xml.java-dom-nodi

`Element` restituisce `null` quando manca: l’operatore `!` zittisce l’avviso ma non evita l’eccezione.

```csharp
using System.Xml.Linq;

var doc = XDocument.Load("rubrica.xml");
var contatti = doc.Root!.Element("contatti")!.Elements("contatto");
foreach (var contatto in contatti.Take(3))
    Console.WriteLine(contatto.Element("nome")!.Value + " " + contatto.Element("cognome")!.Value);
Console.WriteLine(doc.Descendants("citta").Count());
```

```uscita
Anna Bianchi
Marco Conti
Giulia Amato
7
```

## Leggere un attributo con il cast {#cs-xdocument-attributo}
sintassi: el.Attribute("nome")?.Value · (int)el.Attribute("id")! · (bool?)el.Attribute("x")
cosa: `Attribute` restituisce un `XAttribute` (o `null`). Il cast esplicito lo converte in `int`, `bool`, `DateTime` e altri tipi, comprese le versioni con `?` che danno `null` se l’attributo manca.
cerca: Attribute XAttribute cast int bool conversione esplicita attributo valore tipo null Value
concetto: formato.xml-attributo
livello: base
vedi: xml.py-et-attributo, xml.py-et-tipi

`(bool)` capisce `true`/`false` di XML (e `1`/`0`); `bool.Parse` con altri testi lancia un’eccezione.

```csharp
using System.Xml.Linq;

var doc = XDocument.Load("rubrica.xml");
var anna = doc.Descendants("contatto").First();
int id = (int)anna.Attribute("id")!;
bool preferito = (bool)anna.Attribute("preferito")!;
string? colore = (string?)anna.Attribute("colore");
Console.WriteLine($"{id} {preferito} {colore ?? "assente"}");
```

```uscita
1 True assente
```

## Leggere un testo che può mancare {#cs-xdocument-testo}
sintassi: (string?)el.Element("tag") · (DateTime?)el.Element("tag") · el.Element("tag")?.Value
cosa: Il cast di un `XElement` nullo verso un tipo nullable dà `null` invece di lanciare `NullReferenceException`: è il modo corto di leggere un campo facoltativo e di convertirlo.
cerca: cast nullable string? DateTime? Element null facoltativo NullReferenceException valore mancante campo opzionale
concetto: formato.xml-testo
livello: base
vedi: xml.py-et-testo

Con il cast `(string)` su un elemento mancante ottieni `null` ugualmente, ma l’avviso del compilatore sparisce solo con `(string?)`.

```csharp
using System.Xml.Linq;

var doc = XDocument.Load("rubrica.xml");
var davide = doc.Descendants("contatto").Single(c => (int)c.Attribute("id")! == 8);
string? email = (string?)davide.Element("email");
DateTime? nato = (DateTime?)davide.Element("nato");
Console.WriteLine(email ?? "senza email");
Console.WriteLine(nato?.ToString("yyyy-MM-dd"));
```

```uscita
senza email
1993-04-08
```

## Filtrare e ordinare con LINQ {#cs-linq-filtra}
sintassi: doc.Descendants("tag").Where(…).OrderBy(…).Select(…)
cosa: Gli elementi sono `IEnumerable<XElement>`: tutto LINQ (`Where`, `OrderBy`, `GroupBy`, `Select`) funziona direttamente, ed è il modo più naturale di interrogare un XML in C#.
cerca: LINQ Where OrderBy Select GroupBy filtrare ordinare proiettare query tipo anonimo XElement
concetto: formato.xml-cerca
livello: medio
vedi: xml.cs-xpath

```csharp
using System.Xml.Linq;

var doc = XDocument.Load("rubrica.xml");
var elenco = doc.Descendants("contatto")
    .Where(c => (string?)c.Element("citta") == "Milano")
    .OrderBy(c => (string)c.Element("cognome")!)
    .Select(c => new { Nome = (string)c.Element("nome")!, Cognome = (string)c.Element("cognome")! });
foreach (var c in elenco)
    Console.WriteLine($"{c.Nome} {c.Cognome}");
```

```uscita
Marco Conti
Luca Ferri
```

## Cercare con XPath in C# {#cs-xpath}
sintassi: using System.Xml.XPath; doc.XPathSelectElements(espressione) · doc.XPathEvaluate(espressione)
cosa: Le estensioni di `System.Xml.XPath` aggiungono XPath 1.0 agli `XDocument`: `XPathSelectElements` per le liste, `XPathSelectElement` per il primo, `XPathEvaluate` per conteggi e valori.
cerca: XPathSelectElements XPathSelectElement XPathEvaluate System.Xml.XPath xpath C# espressione count
concetto: formato.xml-xpath
livello: medio
vedi: xml.py-lxml-xpath, xml.java-xpath

`XPathEvaluate` restituisce `object`: i conteggi sono `double`.

```csharp
using System.Xml.Linq;
using System.Xml.XPath;

var doc = XDocument.Load("rubrica.xml");
foreach (var nome in doc.XPathSelectElements("//contatto[@preferito='true']/nome"))
    Console.WriteLine(nome.Value);
Console.WriteLine(doc.XPathEvaluate("count(//contatto)"));
Console.WriteLine(doc.XPathSelectElement("//contatto[@id='2']/citta")!.Value);
```

```uscita
Anna
Giulia
Paolo
8
Milano
```

## Creare un XML con la costruzione funzionale {#cs-xelement-crea}
sintassi: new XDocument(new XElement("radice", new XAttribute("a", 1), new XElement("figlio", "testo")))
cosa: Il costruttore di `XElement` accetta attributi, figli e testo come argomenti: la forma del codice è la forma del documento. `Console.WriteLine(doc)` stampa l’XML già indentato.
cerca: XElement XAttribute XDocument creare costruire costruzione funzionale generare nuovo documento ToString
concetto: formato.xml-crea
livello: base
vedi: xml.py-et-crea, xml.py-lxml-builder

```csharp
using System.Xml.Linq;

var doc = new XDocument(
    new XElement("rubrica", new XAttribute("versione", "1.0"),
        new XElement("contatto", new XAttribute("id", 1),
            new XElement("nome", "Anna"),
            new XElement("citta", "Roma"))));
Console.WriteLine(doc);
```

```uscita
<rubrica versione="1.0">
  <contatto id="1">
    <nome>Anna</nome>
    <citta>Roma</citta>
  </contatto>
</rubrica>
```

## Modificare valori e attributi {#cs-xelement-modifica}
sintassi: el.Value = … · el.SetAttributeValue("nome", valore) · el.SetElementValue("tag", valore)
cosa: `Value` cambia il testo, `SetAttributeValue` e `SetElementValue` creano il nodo se manca, lo aggiornano se c’è e lo eliminano se il valore è `null`.
cerca: SetAttributeValue SetElementValue SetValue modificare aggiornare cambiare valore attributo elemento null elimina
concetto: formato.xml-modifica
livello: base
vedi: xml.py-et-modifica

Passare `null` a `SetElementValue` rimuove l’elemento: utile, ma facile da fare per sbaglio.

```csharp
using System.Xml.Linq;

var doc = XDocument.Load("rubrica.xml");
var anna = doc.Descendants("contatto").First();
anna.Element("telefono")!.Value = "333 000 9999";
anna.SetAttributeValue("preferito", "false");
anna.SetElementValue("citta", "Firenze");
Console.WriteLine($"{anna.Element("telefono")!.Value} {anna.Attribute("preferito")!.Value} {anna.Element("citta")!.Value}");
```

```uscita
333 000 9999 false Firenze
```

## Aggiungere elementi {#cs-xelement-aggiungi}
sintassi: padre.Add(nuovo) · padre.AddFirst(nuovo) · el.AddAfterSelf(nuovo)
cosa: `Add` mette in coda, `AddFirst` in testa, `AddAfterSelf` e `AddBeforeSelf` accanto a un elemento esistente. Si possono passare più figli in una sola chiamata.
cerca: Add AddFirst AddAfterSelf AddBeforeSelf aggiungere inserire elemento figlio nuovo XElement coda
concetto: formato.xml-aggiungi
livello: base
vedi: xml.py-et-aggiungi

```csharp
using System.Xml.Linq;

var doc = XDocument.Load("rubrica.xml");
var contatti = doc.Root!.Element("contatti")!;
contatti.Add(new XElement("contatto", new XAttribute("id", 9), new XElement("nome", "Irene")));
contatti.AddFirst(new XElement("contatto", new XAttribute("id", 0)));
Console.WriteLine(contatti.Elements().Count() + " " + contatti.Elements().First().Attribute("id")!.Value);
```

```uscita
10 0
```

## Rimuovere elementi {#cs-xelement-rimuovi}
sintassi: el.Remove() · sequenza.Remove() · el.RemoveAll() · el.RemoveAttributes()
cosa: `Remove` toglie un elemento dall’albero. Su una sequenza LINQ (`IEnumerable<XElement>`) toglie tutti gli elementi trovati, e lo fa in modo sicuro anche se la sequenza sta scorrendo l’albero.
cerca: Remove RemoveAll RemoveAttributes eliminare rimuovere cancellare togliere elementi sequenza LINQ
concetto: formato.xml-rimuovi
livello: base
vedi: xml.py-et-rimuovi

```csharp
using System.Xml.Linq;

var doc = XDocument.Load("rubrica.xml");
doc.Descendants("contatto").Where(c => c.Element("email") == null).Remove();
Console.WriteLine(doc.Descendants("contatto").Count());
```

```uscita
7
```

## Salvare il documento su file {#cs-xdocument-save}
sintassi: doc.Save(percorso) · doc.Save(percorso, SaveOptions.DisableFormatting)
cosa: `Save` scrive il file in UTF-8, con la riga `<?xml …?>` e con l’indentazione. Con `SaveOptions.DisableFormatting` non aggiunge spazi.
cerca: Save salvare scrivere file XDocument utf-8 declaration SaveOptions esportare xml
concetto: formato.xml-scrivi
livello: base
vedi: xml.py-et-scrivi, xml.java-transformer-scrivi

```csharp
using System.Xml.Linq;

var doc = XDocument.Load("rubrica.xml");
doc.Root!.SetAttributeValue("versione", "2.0");
doc.Save("copia.xml");
Console.WriteLine(File.ReadLines("copia.xml").First());
```

```uscita
<?xml version="1.0" encoding="utf-8"?>
```

## Indentare o no l’XML {#cs-xdocument-indent}
sintassi: el.ToString() · el.ToString(SaveOptions.DisableFormatting)
cosa: `ToString()` restituisce l’XML indentato, `DisableFormatting` lo restituisce compatto su una riga. Il file letto con `LoadOptions.PreserveWhitespace` conserva invece gli spazi originali.
cerca: ToString indentare pretty print DisableFormatting compatto riga formattare PreserveWhitespace
concetto: formato.xml-indenta
livello: base
vedi: xml.py-et-indent, xml.py-lxml-pretty

```csharp
using System.Xml.Linq;

var el = XElement.Parse("<a><b>1</b></a>");
Console.WriteLine(el.ToString());
Console.WriteLine(el.ToString(SaveOptions.DisableFormatting));
```

```uscita
<a>
  <b>1</b>
</a>
<a><b>1</b></a>
```

## Namespace con XNamespace {#cs-xnamespace}
sintassi: XNamespace ns = "uri"; el.Element(ns + "tag")
cosa: Un `XNamespace` si somma al nome locale per ottenere il nome completo: `ns + "title"`. Senza il namespace `Element("title")` non trova niente, perché il nome vero è `{uri}title`.
cerca: XNamespace namespace xmlns ns + nome qualificato XName atom feed prefisso elemento
concetto: formato.xml-namespace
livello: medio
vedi: xml.py-et-namespace, xml.py-lxml-namespace

```csharp
using System.Xml.Linq;

XNamespace atom = "http://www.w3.org/2005/Atom";
var feed = XElement.Parse("""<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>Ciao</title></entry></feed>""");
Console.WriteLine(feed.Element(atom + "entry")!.Element(atom + "title")!.Value);
Console.WriteLine(feed.Element("entry") == null);
Console.WriteLine(feed.Name);
```

```uscita
Ciao
True
{http://www.w3.org/2005/Atom}feed
```

## Leggere un XML grande con XmlReader {#cs-xmlreader}
sintassi: XmlReader.Create(percorso) · lettore.Read() · lettore.NodeType
cosa: `XmlReader` scorre il documento nodo per nodo senza caricarlo in memoria: è la scelta per file da centinaia di megabyte. `ReadElementContentAsString` legge il testo di un elemento.
cerca: XmlReader Create Read NodeType ReadElementContentAsString streaming forward-only grande file memoria
concetto: formato.xml-stream
livello: medio
vedi: xml.py-et-iterparse, xml.java-stax-leggi, xml.rust-quickxml-leggi

Il lettore va solo avanti: per tornare indietro devi riaprire il file.

```csharp
using System.Xml;

using var lettore = XmlReader.Create("rubrica.xml");
var citta = new List<string>();
while (lettore.Read())
    if (lettore.NodeType == XmlNodeType.Element && lettore.Name == "citta")
        citta.Add(lettore.ReadElementContentAsString());
Console.WriteLine(string.Join(", ", citta));
```

```uscita
Roma, Milano, Torino, Milano, Napoli, Bologna, Roma
```

## Scrivere un XML a eventi con XmlWriter {#cs-xmlwriter}
sintassi: XmlWriter.Create(destinazione, impostazioni) · WriteStartElement · WriteAttributeString · WriteEndElement
cosa: `XmlWriter` scrive il documento un pezzo alla volta, senza costruire l’albero: perfetto per esportare tanti dati. `XmlWriterSettings.Indent` indenta e `OmitXmlDeclaration` toglie la riga iniziale.
cerca: XmlWriter XmlWriterSettings WriteStartElement WriteElementString WriteAttributeString streaming scrivere esportare
concetto: formato.xml-stream-scrivi
livello: avanzato
vedi: xml.rust-quickxml-scrivi, xml.go-encoder

Ogni `WriteStartElement` richiede il suo `WriteEndElement`: lo `using` chiude il file ma non i tag aperti.

```csharp
using System.Text;
using System.Xml;

var sb = new StringBuilder();
var impostazioni = new XmlWriterSettings { Indent = true, OmitXmlDeclaration = true };
using (var w = XmlWriter.Create(sb, impostazioni))
{
    w.WriteStartElement("rubrica");
    w.WriteStartElement("contatto");
    w.WriteAttributeString("id", "1");
    w.WriteElementString("nome", "Anna");
    w.WriteEndElement();
    w.WriteEndElement();
}
Console.WriteLine(sb);
```

```uscita
<rubrica>
  <contatto id="1">
    <nome>Anna</nome>
  </contatto>
</rubrica>
```

## Da oggetto a XML con XmlSerializer {#cs-xmlserializer-scrivi}
sintassi: new XmlSerializer(typeof(T)).Serialize(destinazione, oggetto) · [XmlAttribute] · [XmlElement]
cosa: `XmlSerializer` trasforma una classe in XML. `[XmlAttribute]`, `[XmlElement]` e `[XmlRoot]` scelgono nomi e forma. Servono proprietà pubbliche e un costruttore senza argomenti.
cerca: XmlSerializer Serialize XmlAttribute XmlElement XmlRoot oggetto classe in xml serializzare
concetto: formato.xml-serializza
livello: medio
vedi: xml.java-jackson-scrivi, xml.go-marshal, xml.rust-serde-scrivi

`XmlSerializerNamespaces` vuoto toglie i due `xmlns` di servizio che il serializzatore aggiunge sempre.

```csharp
#:property PublishAot=false

using System.Xml.Serialization;

var vuoti = new XmlSerializerNamespaces();
vuoti.Add("", "");
var contatto = new Contatto { Id = 1, Nome = "Anna", Citta = "Roma" };
new XmlSerializer(typeof(Contatto)).Serialize(Console.Out, contatto, vuoti);

public class Contatto
{
    [XmlAttribute("id")] public int Id { get; set; }
    [XmlElement("nome")] public string Nome { get; set; } = "";
    [XmlElement("citta")] public string? Citta { get; set; }
}
```

```uscita
<?xml version="1.0" encoding="utf-8"?>
<Contatto id="1">
  <nome>Anna</nome>
  <citta>Roma</citta>
</Contatto>
```

## Da XML a oggetti con XmlSerializer {#cs-xmlserializer-leggi}
sintassi: (T)new XmlSerializer(typeof(T)).Deserialize(flusso) · [XmlArray] · [XmlArrayItem]
cosa: `Deserialize` legge il file e riempie gli oggetti. Gli elementi e gli attributi che la classe non conosce vengono ignorati: nell’esempio manca `gruppi`, ma la lettura riesce lo stesso.
cerca: XmlSerializer Deserialize XmlArray XmlArrayItem XmlRoot xml in oggetti classe lista leggere deserializzare
concetto: formato.xml-deserializza
livello: medio
vedi: xml.java-jackson-leggi, xml.go-unmarshal, xml.rust-serde-leggi

```csharp
#:property PublishAot=false

using System.Xml.Serialization;

using var file = File.OpenRead("rubrica.xml");
var rubrica = (Rubrica)new XmlSerializer(typeof(Rubrica)).Deserialize(file)!;
Console.WriteLine($"{rubrica.Contatti.Count} {rubrica.Contatti[0].Nome} {rubrica.Contatti[0].Id}");

[XmlRoot("rubrica")]
public class Rubrica { [XmlArray("contatti"), XmlArrayItem("contatto")] public List<Contatto> Contatti { get; set; } = []; }
public class Contatto { [XmlAttribute("id")] public int Id { get; set; } [XmlElement("nome")] public string Nome { get; set; } = ""; }
```

```uscita
8 Anna 1
```

## Validare con uno schema XSD in C# {#cs-xsd}
sintassi: schemi.Add(null, "schema.xsd") · doc.Validate(schemi, gestore)
cosa: `Validate` confronta il documento con gli schemi e chiama il gestore per ogni errore, senza lanciare eccezioni. Se il gestore non viene mai chiamato, il documento è valido.
cerca: XmlSchemaSet Validate xsd schema validare ValidationEventHandler System.Xml.Schema conforme valido
concetto: formato.xml-valida
livello: medio
vedi: xml.py-lxml-xsd, xml.java-xsd

```csharp
using System.Xml.Linq;
using System.Xml.Schema;

var schemi = new XmlSchemaSet();
schemi.Add(null, "rubrica.xsd");
var doc = XDocument.Load("rubrica.xml");
var errori = 0;
doc.Validate(schemi, (mittente, e) => errori++);
Console.WriteLine(errori == 0 ? "valido" : $"{errori} errori");
```

```uscita
valido
```

## Leggere gli errori di validazione {#cs-xsd-errori}
sintassi: (mittente, e) => … e.Message · e.Severity · e.Exception.LineNumber
cosa: Il gestore riceve un `ValidationEventArgs` con il messaggio, la gravità (`Error` o `Warning`) e, in `Exception`, riga e colonna del problema.
cerca: ValidationEventArgs Severity Message LineNumber errore validazione xsd gestore messaggio riga
concetto: formato.xml-valida
livello: avanzato
vedi: xml.cs-xsd

```csharp
using System.Xml.Linq;
using System.Xml.Schema;

var schemi = new XmlSchemaSet();
schemi.Add(null, "rubrica.xsd");
var doc = XDocument.Load("rubrica.xml");
doc.Descendants("contatto").First().SetAttributeValue("preferito", "forse");
doc.Validate(schemi, (mittente, e) => Console.WriteLine($"{e.Severity}: {e.Message}"));
```

```uscita
Error: The 'preferito' attribute is invalid - The value 'forse' is invalid according to its datatype 'http://www.w3.org/2001/XMLSchema:boolean' - The string 'forse' is not a valid Boolean value.
```

## Trasformare con XSLT in C# {#cs-xslt}
sintassi: var t = new XslCompiledTransform(); t.Load("stile.xsl"); t.Transform("in.xml", "out.html")
cosa: `XslCompiledTransform` compila il foglio XSLT 1.0 e lo applica a un file o a un `XmlReader`. Il risultato va su file, su un `XmlWriter` o su uno `Stream`.
cerca: XslCompiledTransform Load Transform xslt xsl trasformare foglio di stile System.Xml.Xsl html
concetto: formato.xml-xslt
livello: avanzato
vedi: xml.py-lxml-xslt, xml.java-xslt

Il .NET supporta solo XSLT 1.0 e `XslCompiledTransform` genera codice a runtime: non funziona con NativeAOT (`PublishAot=false`). Per XSLT 2.0 e 3.0 serve Saxon.

```csharp
#:property PublishAot=false

using System.Xml.Xsl;

var trasformazione = new XslCompiledTransform();
trasformazione.Load("trasforma.xsl");
trasformazione.Transform("rubrica.xml", "pagina.html");
var pagina = File.ReadAllText("pagina.html");
Console.WriteLine(pagina.Contains("<h1>Rubrica (8 contatti)</h1>"));
Console.WriteLine($"{pagina.Split("<tr>").Length - 2} righe di dati");
```

```uscita
True
8 righe di dati
```

## Il DOM classico con XmlDocument {#cs-xmldocument}
sintassi: doc.Load(percorso) · doc.SelectNodes(xpath) · doc.SelectSingleNode(xpath)
cosa: `XmlDocument` è l’API DOM più vecchia del .NET, ancora diffusa nel codice esistente: ha XPath integrato in `SelectNodes`. Per il codice nuovo di solito conviene `XDocument`.
cerca: XmlDocument SelectNodes SelectSingleNode InnerText DOM classico xpath Load vecchio legacy XmlNode
concetto: formato.xml-xpath
livello: medio
vedi: xml.cs-xdocument-load

```csharp
using System.Xml;

var doc = new XmlDocument();
doc.Load("rubrica.xml");
var nodi = doc.SelectNodes("//contatto[@preferito='true']/nome")!;
foreach (XmlNode nodo in nodi)
    Console.WriteLine(nodo.InnerText);
Console.WriteLine(doc.SelectSingleNode("/rubrica/@versione")!.Value);
```

```uscita
Anna
Giulia
Paolo
1.0
```

## Gestire un XML non valido {#cs-xmlexception}
sintassi: catch (XmlException e) · e.LineNumber · e.LinePosition
cosa: Un documento mal formato lancia `XmlException`, con il messaggio di errore e la posizione (`LineNumber`, `LinePosition`) del punto in cui il parser si è fermato.
cerca: XmlException LineNumber LinePosition errore parsing xml non valido catch mal formato Parse
concetto: formato.xml-errore
livello: base
vedi: xml.py-et-errore, xml.js-dom-errore

```csharp
using System.Xml;
using System.Xml.Linq;

try
{
    XDocument.Parse("<a><b></a>");
}
catch (XmlException e)
{
    Console.WriteLine($"{e.LineNumber}:{e.LinePosition} {e.Message}");
}
```

```uscita
1:9 The 'b' start tag on line 1 position 5 does not match the end tag of 'a'. Line 1, position 9.
```
