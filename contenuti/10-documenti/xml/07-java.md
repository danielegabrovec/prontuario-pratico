---
argomento: java
titolo: Java: DOM, XPath, StAX e Jackson
intro: Il JDK include JAXP: DOM per l’albero in memoria, XPath per le ricerche, StAX e SAX per i file grandi, Transformer per scrivere e per XSLT. Jackson aggiunge la conversione da e verso gli oggetti.
---

## Leggere un file XML con DOM {#java-dom-parse}
sintassi: DocumentBuilderFactory.newInstance().newDocumentBuilder().parse(file)
cosa: Il parser DOM carica tutto il documento in un albero di `Node`. `getDocumentElement()` restituisce la radice, `getTagName()` il suo nome e `getAttribute()` un attributo.
cerca: DocumentBuilderFactory DocumentBuilder parse Document DOM JAXP leggere file xml org.w3c.dom radice
concetto: formato.xml-leggi
livello: base
vedi: xml.py-et-parse, xml.cs-xdocument-load

Il parser predefinito non conosce i namespace e non è chiuso contro le entità esterne: per i file di altri vedi la voce sulla sicurezza.

```java
import java.io.File;
import javax.xml.parsers.DocumentBuilderFactory;

var doc = DocumentBuilderFactory.newInstance().newDocumentBuilder().parse(new File("rubrica.xml"));
var radice = doc.getDocumentElement();
System.out.println(radice.getTagName() + " " + radice.getAttribute("versione"));
System.out.println(doc.getElementsByTagName("contatto").getLength());
```

```uscita
rubrica 1.0
8
```

## Leggere un XML da un testo {#java-dom-testo}
sintassi: builder.parse(new InputSource(new StringReader(testo)))
cosa: `parse` accetta file, flussi e indirizzi, ma non una stringa: la si avvolge in uno `StringReader` dentro un `InputSource`. Un blocco di testo `"""` evita gli apici da proteggere.
cerca: InputSource StringReader parse stringa testo xml text block DocumentBuilder da stringa
concetto: formato.xml-da-testo
livello: base
vedi: xml.py-et-da-testo

```java
import java.io.StringReader;
import javax.xml.parsers.DocumentBuilderFactory;
import org.xml.sax.InputSource;

var testo = """
    <contatto id="1"><nome>Anna</nome></contatto>""";
var builder = DocumentBuilderFactory.newInstance().newDocumentBuilder();
var doc = builder.parse(new InputSource(new StringReader(testo)));
System.out.println(doc.getDocumentElement().getTagName());
System.out.println(doc.getElementsByTagName("nome").item(0).getTextContent());
```

```uscita
contatto
Anna
```

## Trovare elementi con getElementsByTagName {#java-dom-nodi}
sintassi: doc.getElementsByTagName("tag") · nodi.item(i) · nodo.getTextContent()
cosa: `getElementsByTagName` restituisce una `NodeList` con tutti i discendenti di quel nome. Si scorre con `getLength()` e `item(i)`; il testo di un nodo è `getTextContent()`.
cerca: getElementsByTagName NodeList item getLength getTextContent Element cast cercare elementi nome
concetto: formato.xml-cerca
livello: base
vedi: xml.py-et-findall

`NodeList` non è iterabile: serve un ciclo `for` con indice. Ed è «viva»: cambia se modifichi il documento.

```java
import java.io.File;
import javax.xml.parsers.DocumentBuilderFactory;
import org.w3c.dom.Element;

var doc = DocumentBuilderFactory.newInstance().newDocumentBuilder().parse(new File("rubrica.xml"));
var nodi = doc.getElementsByTagName("contatto");
for (int i = 0; i < 3; i++) {
    var contatto = (Element) nodi.item(i);
    System.out.println(contatto.getElementsByTagName("nome").item(0).getTextContent());
}
```

```uscita
Anna
Marco
Giulia
```

## Leggere un attributo {#java-dom-attributo}
sintassi: el.getAttribute("nome") · el.hasAttribute("nome") · Integer.parseInt(…)
cosa: `getAttribute` restituisce sempre una stringa: se l’attributo manca dà la stringa vuota, non `null`. Per distinguere «assente» da «vuoto» usa `hasAttribute`.
cerca: getAttribute hasAttribute attributo stringa vuota Integer.parseInt Element valore mancante
concetto: formato.xml-attributo
livello: base
vedi: xml.py-et-attributo, xml.cs-xdocument-attributo

```java
import java.io.File;
import javax.xml.parsers.DocumentBuilderFactory;
import org.w3c.dom.Element;

var doc = DocumentBuilderFactory.newInstance().newDocumentBuilder().parse(new File("rubrica.xml"));
var anna = (Element) doc.getElementsByTagName("contatto").item(0);
int id = Integer.parseInt(anna.getAttribute("id"));
System.out.println(id + " " + anna.getAttribute("preferito"));
System.out.println("[" + anna.getAttribute("colore") + "] " + anna.hasAttribute("colore"));
```

```uscita
1 true
[] false
```

## Cercare con XPath in Java {#java-xpath}
sintassi: XPathFactory.newInstance().newXPath().evaluate(espressione, nodo, XPathConstants.NODESET)
cosa: `evaluate` esegue XPath 1.0. Senza il terzo argomento restituisce il risultato come testo; con `XPathConstants.NODESET` una `NodeList`, con `NUMBER` un `Double`.
cerca: XPath XPathFactory evaluate XPathConstants NODESET NUMBER STRING javax.xml.xpath espressione compile
concetto: formato.xml-xpath
livello: medio
vedi: xml.py-lxml-xpath, xml.cs-xpath

Per riusare la stessa espressione più volte, `xpath.compile(...)` evita di rianalizzarla.

```java
import java.io.File;
import javax.xml.parsers.DocumentBuilderFactory;
import javax.xml.xpath.XPathConstants;
import javax.xml.xpath.XPathFactory;
import org.w3c.dom.NodeList;

var doc = DocumentBuilderFactory.newInstance().newDocumentBuilder().parse(new File("rubrica.xml"));
var xpath = XPathFactory.newInstance().newXPath();
var nodi = (NodeList) xpath.evaluate("//contatto[@preferito='true']/nome", doc, XPathConstants.NODESET);
for (int i = 0; i < nodi.getLength(); i++) System.out.println(nodi.item(i).getTextContent());
System.out.println(xpath.evaluate("count(//contatto)", doc));
System.out.println(xpath.evaluate("//contatto[@id='2']/citta", doc));
```

```uscita
Anna
Giulia
Paolo
8
Milano
```

## Leggere un XML con namespace in DOM {#java-dom-ns}
sintassi: fabbrica.setNamespaceAware(true) · doc.getElementsByTagNameNS(uri, nome)
cosa: Il parser DOM non gestisce i namespace se non lo chiedi con `setNamespaceAware(true)`: senza, `getLocalName()` restituisce `null` e i metodi `NS` non trovano niente.
cerca: setNamespaceAware getElementsByTagNameNS getLocalName getNamespaceURI namespace DOM null xmlns atom
concetto: formato.xml-namespace
livello: medio
vedi: xml.py-et-namespace, xml.cs-xnamespace

```java
import java.io.StringReader;
import javax.xml.parsers.DocumentBuilderFactory;
import org.xml.sax.InputSource;

var fabbrica = DocumentBuilderFactory.newInstance();
fabbrica.setNamespaceAware(true);
var testo = """
    <feed xmlns="http://www.w3.org/2005/Atom"><entry><title>Ciao</title></entry></feed>""";
var doc = fabbrica.newDocumentBuilder().parse(new InputSource(new StringReader(testo)));
var titoli = doc.getElementsByTagNameNS("http://www.w3.org/2005/Atom", "title");
System.out.println(titoli.item(0).getTextContent() + " " + doc.getDocumentElement().getLocalName());
```

```uscita
Ciao feed
```

## Creare un documento con DOM {#java-dom-crea}
sintassi: builder.newDocument() · doc.createElement("tag") · padre.appendChild(figlio)
cosa: `newDocument` crea un documento vuoto; gli elementi si creano con il documento e si aggiungono con `appendChild`. `setAttribute` e `setTextContent` completano il nodo.
cerca: newDocument createElement appendChild setAttribute setTextContent creare costruire nuovo documento dom aggiungere
concetto: formato.xml-crea
livello: base
vedi: xml.py-et-crea, xml.cs-xelement-crea

Per vedere il risultato come testo serve un `Transformer`: vedi la voce per scrivere e indentare.

```java
import javax.xml.parsers.DocumentBuilderFactory;

var doc = DocumentBuilderFactory.newInstance().newDocumentBuilder().newDocument();
var rubrica = doc.createElement("rubrica");
doc.appendChild(rubrica);
var contatto = doc.createElement("contatto");
contatto.setAttribute("id", "1");
contatto.setTextContent("Anna");
rubrica.appendChild(contatto);
System.out.println(rubrica.getChildNodes().getLength() + " " + contatto.getParentNode().getNodeName());
```

```uscita
1 rubrica
```

## Modificare testo e attributi {#java-dom-modifica}
sintassi: nodo.setTextContent(testo) · el.setAttribute(nome, valore)
cosa: I nodi di un documento DOM si modificano direttamente: `setTextContent` sostituisce il contenuto, `setAttribute` crea o aggiorna l’attributo. Il documento va poi riscritto con un `Transformer`.
cerca: setTextContent setAttribute modificare cambiare aggiornare valore nodo attributo dom elemento
concetto: formato.xml-modifica
livello: base
vedi: xml.py-et-modifica

```java
import java.io.File;
import javax.xml.parsers.DocumentBuilderFactory;
import org.w3c.dom.Element;

var doc = DocumentBuilderFactory.newInstance().newDocumentBuilder().parse(new File("rubrica.xml"));
var anna = (Element) doc.getElementsByTagName("contatto").item(0);
var telefono = anna.getElementsByTagName("telefono").item(0);
telefono.setTextContent("333 000 9999");
anna.setAttribute("preferito", "false");
System.out.println(telefono.getTextContent() + " " + anna.getAttribute("preferito"));
```

```uscita
333 000 9999 false
```

## Rimuovere un elemento {#java-dom-rimuovi}
sintassi: padre.removeChild(figlio) · nodo.getParentNode().removeChild(nodo)
cosa: Si toglie un nodo chiamando `removeChild` sul padre. Poiché `NodeList` è viva e si accorcia a ogni rimozione, scorrila all’indietro.
cerca: removeChild getParentNode rimuovere eliminare cancellare nodo NodeList viva indietro dom
concetto: formato.xml-rimuovi
livello: base
vedi: xml.py-et-rimuovi

Scorrendo in avanti mentre rimuovi, salti un elemento ogni volta che ne togli uno.

```java
import java.io.File;
import javax.xml.parsers.DocumentBuilderFactory;
import org.w3c.dom.Element;

var doc = DocumentBuilderFactory.newInstance().newDocumentBuilder().parse(new File("rubrica.xml"));
var contatti = doc.getElementsByTagName("contatto");
for (int i = contatti.getLength() - 1; i >= 0; i--) {
    var contatto = (Element) contatti.item(i);
    if (contatto.getElementsByTagName("email").getLength() == 0) contatto.getParentNode().removeChild(contatto);
}
System.out.println(doc.getElementsByTagName("contatto").getLength());
```

```uscita
7
```

## Salvare un documento DOM su file {#java-transformer-scrivi}
sintassi: TransformerFactory.newDefaultInstance().newTransformer().transform(new DOMSource(doc), new StreamResult(file))
cosa: In JAXP un albero DOM si scrive con un `Transformer` senza foglio di stile: legge un `DOMSource` e scrive su un `StreamResult` (file, `StringWriter`, flusso).
cerca: Transformer DOMSource StreamResult scrivere salvare file dom serializzare OutputKeys ENCODING javax.xml.transform
concetto: formato.xml-scrivi
livello: base
vedi: xml.py-et-scrivi, xml.cs-xdocument-save

`newDefaultInstance()` sceglie sempre l’implementazione del JDK; `newInstance()` usa Saxon se è nel classpath, con risultati leggermente diversi.

```java
import java.io.File;
import javax.xml.parsers.DocumentBuilderFactory;
import javax.xml.transform.OutputKeys;
import javax.xml.transform.TransformerFactory;
import javax.xml.transform.dom.DOMSource;
import javax.xml.transform.stream.StreamResult;

var doc = DocumentBuilderFactory.newInstance().newDocumentBuilder().parse(new File("rubrica.xml"));
doc.getDocumentElement().setAttribute("versione", "2.0");
var t = TransformerFactory.newDefaultInstance().newTransformer();
t.setOutputProperty(OutputKeys.ENCODING, "UTF-8");
t.transform(new DOMSource(doc), new StreamResult(new File("copia.xml")));
System.out.println(new File("copia.xml").length() > 0);
```

```uscita
true
```

## Indentare l’XML in uscita {#java-transformer-indent}
sintassi: t.setOutputProperty(OutputKeys.INDENT, "yes") · "{http://xml.apache.org/xslt}indent-amount"
cosa: Per ottenere un XML indentato imposta `OutputKeys.INDENT` a `yes` e, se vuoi un numero di spazi diverso, la proprietà `indent-amount`. Usa uno `StringWriter` come destinazione per avere il testo.
cerca: indent OutputKeys INDENT indent-amount pretty print formattare rientro StringWriter Transformer
concetto: formato.xml-indenta
livello: base
vedi: xml.py-et-indent, xml.cs-xdocument-indent

```java
import java.io.StringReader;
import java.io.StringWriter;
import javax.xml.transform.OutputKeys;
import javax.xml.transform.TransformerFactory;
import javax.xml.transform.stream.StreamResult;
import javax.xml.transform.stream.StreamSource;

var xml = "<rubrica><contatto id=\"1\"><nome>Anna</nome></contatto></rubrica>";
var t = TransformerFactory.newDefaultInstance().newTransformer();
t.setOutputProperty(OutputKeys.INDENT, "yes");
t.setOutputProperty(OutputKeys.OMIT_XML_DECLARATION, "yes");
t.setOutputProperty("{http://xml.apache.org/xslt}indent-amount", "2");
var testo = new StringWriter();
t.transform(new StreamSource(new StringReader(xml)), new StreamResult(testo));
System.out.print(testo);
```

```uscita
<rubrica>
  <contatto id="1">
    <nome>Anna</nome>
  </contatto>
</rubrica>
```

## Leggere un XML grande con StAX {#java-stax-leggi}
sintassi: XMLInputFactory.newInstance().createXMLStreamReader(flusso) · lettore.next() · getLocalName()
cosa: `XMLStreamReader` scorre il documento a eventi, in avanti e senza costruire l’albero: si chiede il prossimo evento con `next()`. `getElementText()` legge il testo di un elemento semplice.
cerca: StAX XMLStreamReader XMLInputFactory START_ELEMENT getElementText streaming eventi grande file javax.xml.stream
concetto: formato.xml-stream
livello: medio
vedi: xml.py-et-iterparse, xml.cs-xmlreader

StAX è «pull»: sei tu a chiedere il prossimo evento. SAX è «push»: è il parser a chiamare te.

```java
import java.io.FileInputStream;
import java.util.ArrayList;
import javax.xml.stream.XMLInputFactory;
import javax.xml.stream.XMLStreamConstants;

var lettore = XMLInputFactory.newInstance().createXMLStreamReader(new FileInputStream("rubrica.xml"));
var citta = new ArrayList<String>();
while (lettore.hasNext()) {
    if (lettore.next() == XMLStreamConstants.START_ELEMENT && lettore.getLocalName().equals("citta")) {
        citta.add(lettore.getElementText());
    }
}
System.out.println(String.join(", ", citta));
```

```uscita
Roma, Milano, Torino, Milano, Napoli, Bologna, Roma
```

## Scrivere un XML a eventi con StAX {#java-stax-scrivi}
sintassi: XMLOutputFactory.newInstance().createXMLStreamWriter(destinazione) · writeStartElement · writeEndElement
cosa: `XMLStreamWriter` scrive il documento pezzo per pezzo e protegge da solo i caratteri speciali nel testo. Non indenta e non controlla che i tag siano chiusi: chiudi tu ogni elemento.
cerca: XMLStreamWriter XMLOutputFactory writeStartElement writeAttribute writeCharacters writeEndElement scrivere streaming
concetto: formato.xml-stream-scrivi
livello: avanzato
vedi: xml.cs-xmlwriter, xml.rust-quickxml-scrivi

```java
import java.io.StringWriter;
import javax.xml.stream.XMLOutputFactory;

var testo = new StringWriter();
var w = XMLOutputFactory.newInstance().createXMLStreamWriter(testo);
w.writeStartElement("rubrica");
w.writeStartElement("contatto");
w.writeAttribute("id", "1");
w.writeCharacters("Anna & Marco");
w.writeEndElement();
w.writeEndElement();
w.close();
System.out.println(testo);
```

```uscita
<rubrica><contatto id="1">Anna &amp; Marco</contatto></rubrica>
```

## Leggere a eventi con SAX {#java-sax}
sintassi: SAXParserFactory.newInstance().newSAXParser().parse(file, new DefaultHandler() { … })
cosa: SAX chiama i metodi del tuo gestore (`startElement`, `characters`, `endElement`) mentre legge il file. Si estende `DefaultHandler` e si ridefiniscono solo i metodi che servono.
cerca: SAX SAXParser DefaultHandler startElement endElement characters Attributes callback push parser eventi
concetto: formato.xml-stream
livello: avanzato
vedi: xml.java-stax-leggi

Le variabili usate nel gestore devono essere `final` o effettivamente tali: l’esempio usa un array di un elemento come contatore.

```java
import java.io.File;
import javax.xml.parsers.SAXParserFactory;
import org.xml.sax.Attributes;
import org.xml.sax.helpers.DefaultHandler;

var conta = new int[1];
var gestore = new DefaultHandler() {
    @Override public void startElement(String uri, String locale, String nome, Attributes attributi) {
        if (nome.equals("contatto") && attributi.getValue("preferito").equals("true")) conta[0]++;
    }
};
SAXParserFactory.newInstance().newSAXParser().parse(new File("rubrica.xml"), gestore);
System.out.println(conta[0] + " preferiti");
```

```uscita
3 preferiti
```

## Validare con uno schema XSD in Java {#java-xsd}
sintassi: SchemaFactory.newInstance(XMLConstants.W3C_XML_SCHEMA_NS_URI).newSchema(file).newValidator().validate(sorgente)
cosa: `validate` non restituisce niente quando il documento è valido e lancia `SAXException` con il motivo alla prima violazione.
cerca: SchemaFactory Schema Validator validate xsd XMLConstants W3C_XML_SCHEMA_NS_URI SAXException cvc validazione
concetto: formato.xml-valida
livello: avanzato
vedi: xml.py-lxml-xsd, xml.cs-xsd

I messaggi cominciano con un codice `cvc-…` e sono nella lingua del sistema: il codice resta uguale e dice quale regola è violata.

```java
import java.io.File;
import java.io.StringReader;
import javax.xml.XMLConstants;
import javax.xml.transform.stream.StreamSource;
import javax.xml.validation.SchemaFactory;

var fabbrica = SchemaFactory.newInstance(XMLConstants.W3C_XML_SCHEMA_NS_URI);
var validatore = fabbrica.newSchema(new File("rubrica.xsd")).newValidator();
validatore.validate(new StreamSource(new File("rubrica.xml")));
System.out.println("valido");
try {
    validatore.validate(new StreamSource(new StringReader("<rubrica versione=\"1\"><gruppi/></rubrica>")));
} catch (org.xml.sax.SAXException e) {
    System.out.println(e.getMessage().split(":")[0]);
}
```

```uscita
valido
cvc-complex-type.2.4.b
```

## Trasformare con XSLT in Java {#java-xslt}
sintassi: TransformerFactory.newDefaultInstance().newTransformer(new StreamSource(foglio)).transform(sorgente, risultato)
cosa: Dando un foglio di stile a `newTransformer` il `Transformer` applica l’XSLT: la sorgente è l’XML, il risultato un file o un `StringWriter`. Il JDK parla XSLT 1.0; per XSLT 3 serve Saxon.
cerca: Transformer newTransformer StreamSource xslt xsl trasformare foglio di stile javax.xml.transform Saxon html
concetto: formato.xml-xslt
livello: avanzato
vedi: xml.py-lxml-xslt, xml.cs-xslt

```java
import java.io.File;
import java.io.StringWriter;
import javax.xml.transform.TransformerFactory;
import javax.xml.transform.stream.StreamResult;
import javax.xml.transform.stream.StreamSource;

var t = TransformerFactory.newDefaultInstance().newTransformer(new StreamSource(new File("trasforma.xsl")));
var pagina = new StringWriter();
t.transform(new StreamSource(new File("rubrica.xml")), new StreamResult(pagina));
System.out.println(pagina.toString().contains("Rubrica (8 contatti)"));
System.out.println(pagina.toString().split("<tr>").length - 2 + " righe di dati");
```

```uscita
true
8 righe di dati
```

## Da XML a oggetti con Jackson {#java-jackson-leggi}
sintassi: new XmlMapper().readValue(xml, Classe.class) · @JacksonXmlProperty(isAttribute = true)
cosa: `XmlMapper` di `jackson-dataformat-xml` legge l’XML in classi e record con le stesse annotazioni di Jackson per JSON. `isAttribute = true` indica che il campo sta in un attributo.
cerca: Jackson XmlMapper readValue JacksonXmlProperty isAttribute record deserializzare xml in oggetti dataformat
concetto: formato.xml-deserializza
livello: medio
vedi: xml.cs-xmlserializer-leggi, xml.go-unmarshal

Serve la dipendenza `com.fasterxml.jackson.dataformat:jackson-dataformat-xml`.

```java
import com.fasterxml.jackson.dataformat.xml.XmlMapper;
import com.fasterxml.jackson.dataformat.xml.annotation.JacksonXmlProperty;

record Contatto(@JacksonXmlProperty(isAttribute = true) int id, String nome, String citta) {}

var xml = "<contatto id=\"1\"><nome>Anna</nome><citta>Roma</citta></contatto>";
var contatto = new XmlMapper().readValue(xml, Contatto.class);
System.out.println(contatto);
```

```uscita
Contatto[id=1, nome=Anna, citta=Roma]
```

## Da oggetto a XML con Jackson {#java-jackson-scrivi}
sintassi: mapper.writer().withRootName("nome").withDefaultPrettyPrinter().writeValueAsString(oggetto)
cosa: `writeValueAsString` serializza un oggetto in XML. Il nome della radice è quello della classe, a meno che non lo scelga `withRootName`; `withDefaultPrettyPrinter` indenta.
cerca: Jackson XmlMapper writeValueAsString withRootName pretty printer serializzare oggetto in xml record
concetto: formato.xml-serializza
livello: medio
vedi: xml.cs-xmlserializer-scrivi, xml.go-marshal

```java
import com.fasterxml.jackson.dataformat.xml.XmlMapper;
import com.fasterxml.jackson.dataformat.xml.annotation.JacksonXmlProperty;

record Contatto(@JacksonXmlProperty(isAttribute = true) int id, String nome, String citta) {}

var scrittore = new XmlMapper().writer().withRootName("contatto").withDefaultPrettyPrinter();
System.out.println(scrittore.writeValueAsString(new Contatto(1, "Anna", "Roma")));
```

```uscita
<contatto id="1">
  <nome>Anna</nome>
  <citta>Roma</citta>
</contatto>
```

## Gestire un XML non valido in Java {#java-dom-errore}
sintassi: catch (SAXParseException e) · e.getLineNumber() · builder.setErrorHandler(null)
cosa: Un XML mal formato lancia `SAXParseException` con riga, colonna e messaggio (nella lingua del sistema). Di serie il parser stampa l’errore anche su stderr: `setErrorHandler(null)` lo zittisce.
cerca: SAXParseException getLineNumber getColumnNumber setErrorHandler fatal error xml non valido mal formato stderr
concetto: formato.xml-errore
livello: base
vedi: xml.py-et-errore, xml.cs-xmlexception

```java
import java.io.StringReader;
import javax.xml.parsers.DocumentBuilderFactory;
import org.xml.sax.InputSource;
import org.xml.sax.SAXParseException;

var builder = DocumentBuilderFactory.newInstance().newDocumentBuilder();
builder.setErrorHandler(null);
try {
    builder.parse(new InputSource(new StringReader("<a><b></a>")));
} catch (SAXParseException e) {
    System.out.println(e.getLineNumber() + ":" + e.getColumnNumber());
}
```

```uscita
1:9
```
