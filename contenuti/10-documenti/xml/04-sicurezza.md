---
argomento: sicurezza
titolo: Sicurezza: XXE, entità e XPath injection
intro: Un XML che arriva da fuori può leggere file locali, aprire connessioni o esaurire la memoria. Come difendersi in ogni linguaggio.
---

## Capire l’attacco XXE {#sicurezza-xxe}
sintassi: <!DOCTYPE d [<!ENTITY x SYSTEM "file">]> · &x;
cosa: Un’entità esterna dice al parser di leggere un file (o un URL) e metterne il contenuto nel documento. Se il parser la risolve, chi scrive l’XML legge i file del tuo server (XXE).
cerca: xxe entità esterna external entity file locale SYSTEM DOCTYPE resolve_entities attacco lettura
concetto: formato.xml-sicuro
livello: base
vedi: xml.sicurezza-defusedxml, xml.sicurezza-java-factory, xml.sicurezza-cs-dtd

In lxml 6 le entità esterne sono rifiutate di serie: l’esempio le attiva apposta per mostrare il danno.

```python
from lxml import etree

testo = b'<!DOCTYPE d [<!ENTITY x SYSTEM "rubrica.csv">]><d>&x;</d>'
try:
    etree.fromstring(testo, etree.XMLParser())
except etree.XMLSyntaxError:
    print('sicuro: entità esterna rifiutata')
aperto = etree.XMLParser(resolve_entities=True)
print('pericoloso:', etree.fromstring(testo, aperto).text[:11])
```

```uscita
sicuro: entità esterna rifiutata
pericoloso: id,nome,cog
```

## Leggere XML non fidato con defusedxml {#sicurezza-defusedxml}
sintassi: import defusedxml.ElementTree as ET · ET.fromstring(testo)
cosa: `defusedxml` ha la stessa interfaccia di ElementTree ma rifiuta entità, DTD ed espansioni pericolose: al posto di un attacco lancia un’eccezione. Si installa con `pip install defusedxml`.
cerca: defusedxml EntitiesForbidden DTDForbidden billion laughs xxe sicuro non fidato untrusted pip
concetto: formato.xml-sicuro
livello: base
vedi: xml.sicurezza-xxe, xml.py-et-parse

Per i file che scrivi tu non serve; per i file di altri (upload, API) usalo sempre al posto di `xml.etree`.

```python
from defusedxml import EntitiesForbidden
import defusedxml.ElementTree as ET

testo = '<!DOCTYPE d [<!ENTITY x "ciao">]><d>&x;</d>'
try:
    ET.fromstring(testo)
except EntitiesForbidden as errore:
    print('bloccata l’entità', errore.name)
print(ET.parse('rubrica.xml').getroot().tag)
```

```uscita
bloccata l’entità x
rubrica
```

## Mettere un testo dentro un XML scritto a mano {#sicurezza-escape}
sintassi: xml.sax.saxutils.escape(testo) · quoteattr(testo)
cosa: Se costruisci l’XML incollando stringhe, un `&` o un `<` nei dati lo rompe, o peggio cambia la struttura. `escape` protegge il testo, `quoteattr` il valore di un attributo.
cerca: escape quoteattr saxutils iniezione injection caratteri speciali entità &amp; costruire xml stringa
concetto: formato.xml-sicuro
livello: base
vedi: xml.py-et-crea

Meglio costruire l’albero con un parser/serializzatore: fa l’escape da solo.

```python
from xml.sax.saxutils import escape, quoteattr

nome = 'Tom & Jerry <3'
nota = quoteattr('dice "ciao"')
print(f'<nome>{escape(nome)}</nome>')
print(f'<contatto nota={nota}/>')
```

```uscita
<nome>Tom &amp; Jerry &lt;3</nome>
<contatto nota='dice "ciao"'/>
```

## Vietare agli XSLT di leggere file {#sicurezza-xslt-acl}
sintassi: etree.XSLT(stile, access_control=etree.XSLTAccessControl.DENY_ALL)
cosa: Un foglio XSLT può aprire altri file con `document()` e, in alcune librerie, scriverne. Con un controllo di accesso `DENY_ALL` lxml rifiuta ogni lettura e scrittura di file o di rete.
cerca: xslt access_control XSLTAccessControl DENY_ALL document() sicurezza read_file write_file foglio di stile non
concetto: formato.xml-sicuro
livello: avanzato
vedi: xml.py-lxml-xslt

Applica la regola ogni volta che il foglio di stile non l’hai scritto tu.

```xml prepara
<!-- file: legge.xsl -->
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:output method="text"/>
  <xsl:template match="/">
    <xsl:value-of select="document('rubrica.xml')//nome[1]"/>
  </xsl:template>
</xsl:stylesheet>
```

```python
from lxml import etree

stile = etree.parse('legge.xsl')
doc = etree.parse('rubrica.xml')
print(etree.XSLT(stile)(doc))
chiuso = etree.XSLT(stile, access_control=etree.XSLTAccessControl.DENY_ALL)
try:
    chiuso(doc)
except etree.XSLTApplyError as errore:
    print('bloccato:', errore)
```

```uscita
Anna
bloccato: xsltLoadDocument: read rights for rubrica.xml denied
```

## Chiudere il parser DOM di Java contro XXE {#sicurezza-java-factory}
sintassi: fabbrica.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true)
cosa: In Java le fabbriche JAXP risolvono le entità esterne se non dici il contrario. La funzione `disallow-doctype-decl` rifiuta ogni documento con un `DOCTYPE`: è la difesa più semplice e completa.
cerca: disallow-doctype-decl setFeature DocumentBuilderFactory XXE FEATURE_SECURE_PROCESSING java sicurezza DOCTYPE
concetto: formato.xml-sicuro
livello: base
vedi: xml.sicurezza-xxe, xml.java-dom-parse

Lo stesso va fatto su `SAXParserFactory`, `XMLInputFactory` (con `IS_SUPPORTING_EXTERNAL_ENTITIES` a `false`) e `TransformerFactory`.

```java
import java.io.StringReader;
import javax.xml.parsers.DocumentBuilderFactory;
import org.xml.sax.InputSource;

var fabbrica = DocumentBuilderFactory.newInstance();
fabbrica.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
var builder = fabbrica.newDocumentBuilder();
builder.setErrorHandler(null);
var testo = "<!DOCTYPE d [<!ENTITY x SYSTEM \"rubrica.csv\">]><d>&x;</d>";
try {
    builder.parse(new InputSource(new StringReader(testo)));
} catch (org.xml.sax.SAXParseException e) {
    System.out.println("DOCTYPE rifiutato");
}
```

```uscita
DOCTYPE rifiutato
```

## Passare i valori a XPath in Java come variabili {#sicurezza-java-xpath-var}
sintassi: xpath.setXPathVariableResolver(nome -> valore) · espressione con $nome
cosa: In JAXP un valore dell’utente non si incolla nell’espressione XPath: si usa una variabile `$c` e un `XPathVariableResolver` che la risolve. Così un apice nel valore non cambia la query.
cerca: XPathVariableResolver setXPathVariableResolver xpath injection variabili sicurezza java parametri $
concetto: formato.xml-sicuro
livello: avanzato
vedi: xml.py-lxml-xpath-variabili, xml.java-xpath

```java
import java.io.File;
import javax.xml.parsers.DocumentBuilderFactory;
import javax.xml.xpath.XPathConstants;
import javax.xml.xpath.XPathFactory;

var doc = DocumentBuilderFactory.newInstance().newDocumentBuilder().parse(new File("rubrica.xml"));
var xpath = XPathFactory.newInstance().newXPath();
String citta = "Milano";
xpath.setXPathVariableResolver(nome -> nome.getLocalPart().equals("c") ? citta : null);
var nodi = (org.w3c.dom.NodeList) xpath.evaluate("//contatto[citta=$c]/nome", doc, XPathConstants.NODESET);
System.out.println(nodi.getLength());
```

```uscita
2
```

## Vietare il DTD in XmlReader {#sicurezza-cs-dtd}
sintassi: new XmlReaderSettings { DtdProcessing = DtdProcessing.Prohibit }
cosa: `DtdProcessing.Prohibit` fa lanciare un’eccezione a qualunque documento con un `DOCTYPE`; `Ignore` lo salta senza eseguirlo. `XmlResolver = null` impedisce di aprire risorse esterne.
cerca: DtdProcessing Prohibit Ignore XmlReaderSettings XmlResolver XXE dotnet sicurezza DOCTYPE XmlException
concetto: formato.xml-sicuro
livello: medio
vedi: xml.sicurezza-xxe, xml.cs-xmlreader

Nel .NET moderno `XmlReader` vieta già il DTD di serie: scrivere l’impostazione la rende esplicita e protegge dai cambi di valore predefinito.

```csharp
using System.Xml;

var impostazioni = new XmlReaderSettings { DtdProcessing = DtdProcessing.Prohibit };
var testo = """<!DOCTYPE d [<!ENTITY x SYSTEM "rubrica.csv">]><d>&x;</d>""";
try
{
    using var lettore = XmlReader.Create(new StringReader(testo), impostazioni);
    while (lettore.Read()) { }
}
catch (XmlException)
{
    Console.WriteLine("DOCTYPE rifiutato");
}
```

```uscita
DOCTYPE rifiutato
```

## Entità sconosciute in Go {#sicurezza-go-entita}
sintassi: xml.Unmarshal(…) · d.Strict · d.Entity
cosa: `encoding/xml` non legge file né URL: un’entità dichiarata in un `DOCTYPE` non viene espansa e, in modalità `Strict` (di serie), l’entità sconosciuta è un errore.
cerca: entity Strict Decoder.Entity DOCTYPE XXE go encoding/xml sicurezza entità sconosciuta invalid character
concetto: formato.xml-sicuro
livello: avanzato
vedi: xml.sicurezza-xxe, xml.go-decoder

Con `d.Strict = false` il decoder lascia passare le entità sconosciute: tienilo sempre rigoroso per i dati che arrivano da fuori.

```go
import (
	"encoding/xml"
	"fmt"
)

var d struct {
	Testo string `xml:",chardata"`
}
testo := `<!DOCTYPE d [<!ENTITY x SYSTEM "rubrica.csv">]><d>&x;</d>`
err := xml.Unmarshal([]byte(testo), &d)
fmt.Println(err)
```

```uscita
XML syntax error on line 1: invalid character entity &x;
```

## Rifiutare i DTD in roxmltree {#sicurezza-rust-dtd}
sintassi: Document::parse(testo) · ParsingOptions { allow_dtd: true, .. }
cosa: `roxmltree` rifiuta i documenti con DTD, a meno che non attivi `allow_dtd`. Anche allora risolve solo le entità interne e con limiti sul numero di nodi: non apre mai file.
cerca: roxmltree ParsingOptions allow_dtd nodes_limit DTD entità XXE rust sicurezza parse_with_options
concetto: formato.xml-sicuro
livello: avanzato
vedi: xml.sicurezza-xxe, xml.rust-rox-parse

```rust
use roxmltree::{Document, ParsingOptions};

let testo = r#"<!DOCTYPE d [<!ENTITY x "ciao">]><d>&x;</d>"#;
println!("{}", Document::parse(testo).is_err());
let opzioni = ParsingOptions { allow_dtd: true, ..Default::default() };
let doc = Document::parse_with_options(testo, opzioni)?;
println!("{:?}", doc.root_element().text());
```

```uscita
true
Some("ciao")
```
