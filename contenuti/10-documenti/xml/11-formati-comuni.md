---
argomento: formati-comuni
titolo: Formati XML comuni: RSS, Atom, sitemap, SVG, fattura, pom
intro: Molti file di uso quotidiano sono XML con uno schema fisso: feed RSS e Atom, sitemap, SVG, fatture elettroniche, pom.xml. Come leggerli e crearli con le stesse tecniche delle altre voci (esempi in Python, dove il titolo non dice altro).
---

## Leggere un feed RSS in Python {#formati-rss-leggi}
sintassi: radice.find('channel').findall('item') · voce.findtext('title')
cosa: Un feed RSS 2.0 ha un `channel` con titolo e link e tanti `item`. Non usa namespace: si legge con i percorsi semplici. Gli elementi facoltativi (`pubDate`, `description`) possono mancare.
cerca: rss feed channel item pubDate leggere notizie news python ElementTree 2.0 blog
livello: base
vedi: xml.py-et-findall, xml.formati-rss-node, xml.formati-atom-leggi

La data di `pubDate` è nel formato delle email: `email.utils.parsedate_to_datetime` la converte in `datetime`.

```python
import xml.etree.ElementTree as ET

testo = '''<rss version="2.0"><channel><title>Novità</title>
<item><title>Primo</title><link>https://example.com/1</link><pubDate>Mon, 03 May 2027 10:30:00 GMT</pubDate></item>
<item><title>Secondo</title><link>https://example.com/2</link></item></channel></rss>'''
canale = ET.fromstring(testo).find('channel')
print(canale.findtext('title'))
for voce in canale.findall('item'):
    print(voce.findtext('title'), voce.findtext('link'), voce.findtext('pubDate', default='-')[:16])
```

```uscita
Novità
Primo https://example.com/1 Mon, 03 May 2027
Secondo https://example.com/2 -
```

## Leggere un feed RSS in Node {#formati-rss-node}
sintassi: new XMLParser().parse(testo).rss.channel.item
cosa: Con `fast-xml-parser` il feed diventa un oggetto: `feed.rss.channel.item` è un array se ci sono più voci. Se ce n’è una sola è un oggetto: usa `isArray` per averlo sempre array.
cerca: rss feed fast-xml-parser item channel node leggere notizie array singolo isArray
livello: base
vedi: xml.js-fxp-array, xml.formati-rss-leggi

```js
import { XMLParser } from 'fast-xml-parser'

const xml = `<rss version="2.0"><channel><title>Novità</title>
<item><title>Primo</title><link>https://example.com/1</link></item>
<item><title>Secondo</title><link>https://example.com/2</link></item></channel></rss>`
const feed = new XMLParser().parse(xml)
for (const voce of feed.rss.channel.item) console.log(voce.title, voce.link)
```

```uscita
Primo https://example.com/1
Secondo https://example.com/2
```

## Creare un feed RSS in Python {#formati-rss-crea}
sintassi: ET.Element('rss', version='2.0') · ET.SubElement(canale, 'item')
cosa: Un RSS minimo valido ha `channel` con `title`, `link` e `description`, e poi gli `item`. Si costruisce con ElementTree e si indenta con `ET.indent`.
cerca: rss creare generare feed channel item title link description python ElementTree scrivere
livello: base
vedi: xml.py-et-crea, xml.py-et-indent

```python
import xml.etree.ElementTree as ET

rss = ET.Element('rss', version='2.0')
canale = ET.SubElement(rss, 'channel')
ET.SubElement(canale, 'title').text = 'Novità della rubrica'
ET.SubElement(canale, 'link').text = 'https://example.com'
ET.SubElement(canale, 'description').text = 'Gli ultimi contatti aggiunti'
voce = ET.SubElement(canale, 'item')
ET.SubElement(voce, 'title').text = 'Nuovo contatto: Anna Bianchi'
ET.indent(rss)
print(ET.tostring(rss, encoding='unicode'))
```

```uscita
<rss version="2.0">
  <channel>
    <title>Novità della rubrica</title>
    <link>https://example.com</link>
    <description>Gli ultimi contatti aggiunti</description>
    <item>
      <title>Nuovo contatto: Anna Bianchi</title>
    </item>
  </channel>
</rss>
```

## Leggere un feed Atom in Python {#formati-atom-leggi}
sintassi: radice.findall('a:entry', {'a': 'http://www.w3.org/2005/Atom'})
cosa: Atom usa un namespace: tutti i percorsi vogliono il prefisso. Il link è un attributo (`<link href="…"/>`), non il testo dell’elemento, e la data sta in `updated`.
cerca: atom feed entry link href updated namespace w3.org/2005/Atom leggere python findall
livello: medio
vedi: xml.py-et-namespace, xml.formati-rss-leggi

```python
import xml.etree.ElementTree as ET

testo = '''<feed xmlns="http://www.w3.org/2005/Atom"><title>Novità</title>
<entry><title>Primo</title><link href="https://example.com/1"/><updated>2027-05-03T10:30:00Z</updated></entry></feed>'''
ns = {'a': 'http://www.w3.org/2005/Atom'}
for voce in ET.fromstring(testo).findall('a:entry', ns):
    titolo = voce.findtext('a:title', namespaces=ns)
    print(titolo, voce.find('a:link', ns).get('href'), voce.findtext('a:updated', namespaces=ns))
```

```uscita
Primo https://example.com/1 2027-05-03T10:30:00Z
```

## Creare una sitemap in Python {#formati-sitemap-crea}
sintassi: ET.register_namespace('', uri) · {uri}urlset · {uri}url · {uri}loc · {uri}lastmod
cosa: La sitemap è un XML con il namespace `http://www.sitemaps.org/schemas/sitemap/0.9`. Con `register_namespace('', uri)` diventa il namespace predefinito, senza prefissi.
cerca: sitemap sitemap.xml urlset url loc lastmod seo generare creare namespace predefinito python
livello: medio
vedi: xml.py-et-registra-ns

```python
import xml.etree.ElementTree as ET

ns = 'http://www.sitemaps.org/schemas/sitemap/0.9'
ET.register_namespace('', ns)
urlset = ET.Element(f'{{{ns}}}urlset')
for pagina, data in [('/', '2027-05-03'), ('/contatti', '2027-04-20')]:
    url = ET.SubElement(urlset, f'{{{ns}}}url')
    ET.SubElement(url, f'{{{ns}}}loc').text = f'https://example.com{pagina}'
    ET.SubElement(url, f'{{{ns}}}lastmod').text = data
ET.indent(urlset)
print(ET.tostring(urlset, encoding='unicode'))
```

```uscita
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://example.com/</loc>
    <lastmod>2027-05-03</lastmod>
  </url>
  <url>
    <loc>https://example.com/contatti</loc>
    <lastmod>2027-04-20</lastmod>
  </url>
</urlset>
```

## Leggere una fattura elettronica XML in Python {#formati-fattura-leggi}
sintassi: radice.findtext('.//Denominazione') · radice.find('.//DatiGeneraliDocumento')
cosa: In una fattura elettronica italiana (FatturaPA) solo l’elemento radice sta nel namespace `p:`: gli elementi dentro non hanno namespace, quindi si cercano senza prefisso.
cerca: fattura elettronica fatturapa sdi xml italiana leggere importo numero fornitore
livello: medio
vedi: xml.py-et-namespace, xml.py-et-findall

Il file vero ha molti più campi: le righe sono in `DettaglioLinee`, i totali IVA in `DatiRiepilogo`.

```python
import xml.etree.ElementTree as ET

uri = 'http://ivaservizi.agenziaentrate.gov.it/docs/xsd/fatture/v1.2'
testo = f'''<p:FatturaElettronica versione="FPR12" xmlns:p="{uri}">
<FatturaElettronicaHeader><CedentePrestatore><DatiAnagrafici><Anagrafica><Denominazione>Bianchi Servizi</Denominazione></Anagrafica></DatiAnagrafici></CedentePrestatore></FatturaElettronicaHeader>
<FatturaElettronicaBody><DatiGenerali><DatiGeneraliDocumento><Numero>12/2027</Numero><ImportoTotaleDocumento>122.00</ImportoTotaleDocumento></DatiGeneraliDocumento></DatiGenerali></FatturaElettronicaBody></p:FatturaElettronica>'''
radice = ET.fromstring(testo)
documento = radice.find('.//DatiGeneraliDocumento')
print(radice.tag.split('}')[1], radice.findtext('.//Denominazione'))
print(documento.findtext('Numero'), documento.findtext('ImportoTotaleDocumento'))
```

```uscita
FatturaElettronica Bianchi Servizi
12/2027 122.00
```

## Leggere una sitemap in C# {#formati-sitemap-leggi}
sintassi: sitemap + "url" con XNamespace · (string?)url.Element(ns + "lastmod")
cosa: Gli elementi di una sitemap stanno tutti nel namespace della specifica: con `XNamespace` si compone il nome completo. `lastmod` è facoltativo: il cast a `string?` evita le eccezioni.
cerca: sitemap url loc lastmod XNamespace Descendants C# leggere seo sitemap.xml elenco pagine
livello: medio
vedi: xml.cs-xnamespace, xml.cs-xdocument-testo

```csharp
using System.Xml.Linq;

XNamespace sm = "http://www.sitemaps.org/schemas/sitemap/0.9";
var mappa = XDocument.Parse("""
    <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
      <url><loc>https://example.com/</loc><lastmod>2027-05-03</lastmod></url>
      <url><loc>https://example.com/contatti</loc></url>
    </urlset>
    """);
foreach (var url in mappa.Descendants(sm + "url"))
    Console.WriteLine($"{(string)url.Element(sm + "loc")!} {(string?)url.Element(sm + "lastmod") ?? "-"}");
```

```uscita
https://example.com/ 2027-05-03
https://example.com/contatti -
```

## Creare un file SVG in Python {#formati-svg-crea}
sintassi: ET.Element('svg', xmlns='http://www.w3.org/2000/svg', viewBox='0 0 120 60')
cosa: Un SVG è XML con il namespace `http://www.w3.org/2000/svg`: forme come `circle` e `text` sono elementi con attributi. Per disegnarlo in una pagina e animarlo vedi le voci su SVG del DOM.
cerca: svg creare generare vettoriale circle text viewBox xmlns python immagine xml ElementTree
livello: base
vedi: dom.svg-crea-elemento, dom.svg-esporta

Scrivi l’attributo `xmlns` letterale: ElementTree non lo aggiunge da solo.

```python
import xml.etree.ElementTree as ET

svg = ET.Element('svg', xmlns='http://www.w3.org/2000/svg', width='120', height='60')
ET.SubElement(svg, 'circle', cx='30', cy='30', r='20', fill='#2563eb')
ET.SubElement(svg, 'text', x='60', y='36').text = 'Anna'
print(ET.tostring(svg, encoding='unicode'))
```

```uscita
<svg xmlns="http://www.w3.org/2000/svg" width="120" height="60"><circle cx="30" cy="30" r="20" fill="#2563eb" /><text x="60" y="36">Anna</text></svg>
```

## Convertire un XML in JSON in Node {#formati-json-xml}
sintassi: new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '' }).parse(xml) → JSON.stringify
cosa: `fast-xml-parser` dà un oggetto che `JSON.stringify` trasforma in JSON. Con `attributeNamePrefix: ''` gli attributi diventano proprietà normali; `parseAttributeValue` li converte.
cerca: xml to json convertire json stringify fast-xml-parser attributi oggetto rubrica conversione node
concetto: formato.xml-json
livello: medio
vedi: xml.py-et-dizionari, xml.js-fxp-attributi

Le strutture XML e JSON non coincidono: attributi, testo misto e ordine dei figli si perdono o richiedono scelte.

```js
import { readFileSync } from 'node:fs'
import { XMLParser } from 'fast-xml-parser'

const xml = readFileSync('rubrica.xml', 'utf8')
const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '',
  parseAttributeValue: true,
  isArray: (nome) => nome === 'contatto',
})
const contatti = parser.parse(xml).rubrica.contatti.contatto
console.log(JSON.stringify(contatti[4]))
```

```uscita
{"nome":"Sara","cognome":"Bruni","telefono":"333 000 0105","email":"sara@example.com","id":5,"preferito":false,"gruppo":2}
```

## Leggere le dipendenze di un pom.xml in Python {#formati-pom-leggi}
sintassi: radice.findall('m:dependencies/m:dependency', {'m': 'http://maven.apache.org/POM/4.0.0'})
cosa: Il `pom.xml` di Maven dichiara il namespace `http://maven.apache.org/POM/4.0.0`: anche per un file di configurazione servono i prefissi nei percorsi. Per la sintassi del `pom.xml` vedi Maven.
cerca: pom.xml maven dependencies dependency artifactId version groupId leggere namespace python
livello: base
vedi: xml.py-et-namespace, maven.pom-minimo

```python
import xml.etree.ElementTree as ET

testo = '''<project xmlns="http://maven.apache.org/POM/4.0.0"><dependencies>
<dependency><groupId>org.junit.jupiter</groupId><artifactId>junit-jupiter</artifactId><version>5.11.0</version></dependency>
<dependency><groupId>com.google.guava</groupId><artifactId>guava</artifactId><version>33.0.0-jre</version></dependency>
</dependencies></project>'''
ns = {'m': 'http://maven.apache.org/POM/4.0.0'}
for dip in ET.fromstring(testo).findall('m:dependencies/m:dependency', ns):
    print(dip.findtext('m:artifactId', namespaces=ns), dip.findtext('m:version', namespaces=ns))
```

```uscita
junit-jupiter 5.11.0
guava 33.0.0-jre
```
