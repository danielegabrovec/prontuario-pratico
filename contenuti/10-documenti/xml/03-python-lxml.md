---
argomento: python-lxml
titolo: Python con lxml
intro: lxml completa ElementTree con XPath 1.0 vero, validazione XSD e trasformazioni XSLT. Si installa con pip install lxml.
---

## Leggere un file XML con lxml {#py-lxml-parse}
sintassi: etree.parse(percorso) · doc.getroot()
cosa: `etree.parse` ha la stessa forma di ElementTree ma ogni elemento conosce il padre (`getparent()`) e supporta `xpath()`. Si installa con `pip install lxml`.
cerca: lxml etree parse getroot leggere file xml pip install libreria veloce libxml2
concetto: formato.xml-leggi
livello: medio
vedi: xml.py-et-parse, xml.cs-xdocument-load

```python
from lxml import etree

doc = etree.parse('rubrica.xml')
radice = doc.getroot()
print(radice.tag, radice.get('versione'), len(radice.xpath('//contatto')))
```

```uscita
rubrica 1.0 8
```

## Leggere un XML da un testo con lxml {#py-lxml-da-testo}
sintassi: etree.fromstring(byte_o_testo)
cosa: `fromstring` restituisce l’elemento radice. Se il testo ha la riga `<?xml … encoding=…?>` passa i byte: una `str` con la dichiarazione dà `ValueError`.
cerca: fromstring stringa testo bytes encoding declaration ValueError unicode strings lxml
concetto: formato.xml-da-testo
livello: base
vedi: xml.py-et-da-testo

```python
from lxml import etree

testo = '<?xml version="1.0" encoding="UTF-8"?><contatto id="1"><nome>Anna</nome></contatto>'
contatto = etree.fromstring(testo.encode('utf-8'))
print(contatto.tag, contatto.findtext('nome'))
```

```uscita
contatto Anna
```

## Cercare con XPath {#py-lxml-xpath}
sintassi: elemento.xpath('espressione')
cosa: `xpath` restituisce una lista di elementi, di testi o di attributi, oppure un numero o un booleano se l’espressione è un conteggio o un confronto. È XPath 1.0 completo, con tutti gli assi.
cerca: xpath lxml query selezionare nodi text() attributo @ count percorso espressione
concetto: formato.xml-xpath
livello: medio
vedi: xml.py-et-predicati, xml.cs-xpath, xml.java-xpath

I testi tornano come stringhe e gli attributi (`/@id`) come stringhe: non servono `.text` o `.get`.

```python
from lxml import etree

radice = etree.parse('rubrica.xml').getroot()
print(radice.xpath('//contatto[@preferito="true"]/nome/text()'))
print(radice.xpath('count(//contatto)'))
print(radice.xpath('//contatto[@id="3"]/@gruppo'))
```

```uscita
['Anna', 'Giulia', 'Paolo']
8.0
['2']
```

## Funzioni XPath: contains, not, last {#py-lxml-xpath-funzioni}
sintassi: contains(testo, parte) · not(figlio) · position() · last() · string(nodo)
cosa: Le funzioni di XPath 1.0 filtrano per contenuto del testo, per assenza di un figlio e per posizione. `string()` converte un nodo in testo.
cerca: xpath contains starts-with not last position string normalize-space funzioni filtro
concetto: formato.xml-xpath
livello: medio
vedi: xml.py-lxml-xpath

`not(email)` seleziona i contatti senza elemento `email`, a differenza di `email=''`.

```python
from lxml import etree

radice = etree.parse('rubrica.xml').getroot()
print(radice.xpath('//contatto[contains(telefono, "0105")]/nome/text()'))
print(radice.xpath('//contatto[not(email)]/nome/text()'))
print(radice.xpath('//contatto[position() <= 2]/cognome/text()'))
print(radice.xpath('string(//contatto[last()]/nome)'))
```

```uscita
['Sara']
['Davide']
['Bianchi', 'Conti']
Davide
```

## XPath con variabili {#py-lxml-xpath-variabili}
sintassi: elemento.xpath('//tag[campo=$nome]', nome=valore)
cosa: I valori si passano come argomenti con nome e nell’espressione si usano come `$nome`. Così un testo che arriva dall’utente non può cambiare la struttura della query (XPath injection).
cerca: xpath variabili parametri injection sicurezza $ argomenti nome valore dinamico
concetto: formato.xml-xpath
livello: medio
vedi: xml.sicurezza-java-xpath-var, xml.py-lxml-xpath

Mai costruire l’espressione con `f'//contatto[citta="{valore}"]'`: un apice nel valore la rompe.

```python
from lxml import etree

radice = etree.parse('rubrica.xml').getroot()
citta = 'Milano'
nomi = radice.xpath('//contatto[citta=$c]/nome/text()', c=citta)
print(nomi)
```

```uscita
['Marco', 'Luca']
```

## Leggere un XML con namespace in lxml {#py-lxml-namespace}
sintassi: elemento.xpath('//p:tag', namespaces={'p': 'uri'}) · elemento.nsmap
cosa: In XPath un elemento con namespace si cerca solo con un prefisso: ne scegli uno tuo e lo associ all’URI con `namespaces`. `nsmap` mostra i prefissi dichiarati nel documento.
cerca: namespace xmlns nsmap prefisso uri xpath atom feed default namespace None
concetto: formato.xml-namespace
livello: medio
vedi: xml.py-et-namespace, xml.cs-xnamespace

Il namespace predefinito (senza prefisso) non si può usare in XPath senza prefisso: devi comunque inventarne uno.

```python
from lxml import etree

testo = b'<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>Ciao</title></entry></feed>'
feed = etree.fromstring(testo)
ns = {'a': 'http://www.w3.org/2005/Atom'}
print(feed.xpath('//a:entry/a:title/text()', namespaces=ns))
print(feed.nsmap)
```

```uscita
['Ciao']
{None: 'http://www.w3.org/2005/Atom'}
```

## Creare un documento con lxml {#py-lxml-crea}
sintassi: etree.Element('tag', nsmap=…) · etree.SubElement(padre, 'tag', attributo='v')
cosa: Come in ElementTree, con in più `nsmap` per i namespace e `tostring(pretty_print=True)` per l’indentazione. Senza `encoding='unicode'` `tostring` restituisce byte.
cerca: lxml Element SubElement creare costruire tostring pretty_print bytes unicode nuovo documento
concetto: formato.xml-crea
livello: medio
vedi: xml.py-et-crea, xml.cs-xelement-crea

```python
from lxml import etree

rubrica = etree.Element('rubrica')
contatto = etree.SubElement(rubrica, 'contatto', id='1')
etree.SubElement(contatto, 'nome').text = 'Anna'
print(etree.tostring(rubrica))
print(etree.tostring(rubrica, encoding='unicode'))
```

```uscita
b'<rubrica><contatto id="1"><nome>Anna</nome></contatto></rubrica>'
<rubrica><contatto id="1"><nome>Anna</nome></contatto></rubrica>
```

## Costruire l’XML come un’espressione con E {#py-lxml-builder}
sintassi: from lxml.builder import E · E.tag(figli, attributo='valore')
cosa: La factory `E` crea l’albero annidando chiamate: il codice ha la stessa forma del documento. I testi sono argomenti posizionali, gli attributi argomenti con nome.
cerca: lxml.builder E factory ElementMaker costruire annidare dichiarativo documento builder
livello: medio
vedi: xml.py-lxml-crea

Per attributi con nome non valido in Python (`class`, `xml:lang`) usa un dizionario: `E.p({'class': 'x'}, 'testo')`.

```python
from lxml import etree
from lxml.builder import E

rubrica = E.rubrica(
    E.contatto(E.nome('Anna'), E.citta('Roma'), id='1'),
    versione='1.0',
)
print(etree.tostring(rubrica, pretty_print=True, encoding='unicode'), end='')
```

```uscita
<rubrica versione="1.0">
  <contatto id="1">
    <nome>Anna</nome>
    <citta>Roma</citta>
  </contatto>
</rubrica>
```

## Formattare un XML già scritto {#py-lxml-pretty}
sintassi: etree.XMLParser(remove_blank_text=True) · etree.tostring(el, pretty_print=True)
cosa: `pretty_print` indenta solo se non ci sono già spazi tra gli elementi. Per riformattare un file esistente leggilo con `remove_blank_text=True`, che scarta gli spazi inutili.
cerca: pretty_print remove_blank_text indent formattare indentare leggibile riformattare xml spazi
concetto: formato.xml-indenta
livello: medio
vedi: xml.py-et-indent

`etree.indent(radice)` (lxml 4.5+) funziona come in ElementTree e non richiede il parser speciale.

```python
from lxml import etree

parser = etree.XMLParser(remove_blank_text=True)
radice = etree.fromstring(b'<a>\n<b>1</b>\n   <c><d>2</d></c></a>', parser)
print(etree.tostring(radice, pretty_print=True, encoding='unicode'), end='')
```

```uscita
<a>
  <b>1</b>
  <c>
    <d>2</d>
  </c>
</a>
```

## Rimuovere elementi con getparent {#py-lxml-rimuovi}
sintassi: elemento.getparent().remove(elemento)
cosa: In lxml ogni elemento conosce il suo padre, quindi puoi eliminare un elemento trovato con XPath senza cercare il genitore a mano.
cerca: remove getparent eliminare rimuovere nodo xpath cancellare elementi padre
concetto: formato.xml-rimuovi
livello: medio
vedi: xml.py-et-rimuovi

Se l’elemento è la radice `getparent()` restituisce `None`.

```python
from lxml import etree

radice = etree.parse('rubrica.xml').getroot()
for email in radice.xpath('//contatto/email'):
    email.getparent().remove(email)
print(len(radice.xpath('//email')))
```

```uscita
0
```

## Scrivere il documento su file {#py-lxml-scrivi}
sintassi: doc.write(file, pretty_print=True, xml_declaration=True, encoding='UTF-8')
cosa: `write` dell’albero salva con la dichiarazione e la codifica scelte. Senza `encoding` la dichiarazione non c’è e i caratteri non ASCII diventano riferimenti numerici.
cerca: write salvare scrivere file xml_declaration encoding utf-8 pretty_print lxml esportare
concetto: formato.xml-scrivi
livello: medio
vedi: xml.py-et-scrivi

```python
from lxml import etree

doc = etree.parse('rubrica.xml')
doc.write('copia.xml', pretty_print=True, xml_declaration=True, encoding='UTF-8')
with open('copia.xml', encoding='utf-8') as f:
    print(f.readline().strip())
```

```uscita
<?xml version='1.0' encoding='UTF-8'?>
```

## Validare con uno schema XSD {#py-lxml-xsd}
sintassi: etree.XMLSchema(etree.parse('schema.xsd')) · schema.validate(doc)
cosa: Carichi lo schema una volta e lo riusi: `validate` restituisce `True` o `False`, `assertValid` lancia un’eccezione con il motivo.
cerca: xsd xmlschema validate validare schema valido assertValid lxml xs conforme
concetto: formato.xml-valida
livello: medio
vedi: xml.cs-xsd, xml.java-xsd

Lo schema controlla anche i tipi: una data `xs:date` deve avere la forma `2027-05-03`.

```python
from lxml import etree

schema = etree.XMLSchema(etree.parse('rubrica.xsd'))
doc = etree.parse('rubrica.xml')
print(schema.validate(doc))
```

```uscita
True
```

## Leggere gli errori di validazione {#py-lxml-xsd-errori}
sintassi: schema.error_log · errore.line · errore.message
cosa: Dopo una validazione fallita `schema.error_log` elenca gli errori con riga e messaggio. Con `assertValid` la prima voce finisce nell’eccezione `DocumentInvalid`.
cerca: error_log DocumentInvalid assertValid errore validazione riga messaggio xsd non valido
concetto: formato.xml-valida
livello: medio
vedi: xml.py-lxml-xsd

```python
from lxml import etree

schema = etree.XMLSchema(etree.parse('rubrica.xsd'))
doc = etree.parse('rubrica.xml')
doc.find('.//contatto').set('preferito', 'forse')
if not schema.validate(doc):
    print(schema.error_log[0].message)
```

```uscita
Element 'contatto', attribute 'preferito': 'forse' is not a valid value of the atomic type 'xs:boolean'.
```

## Trasformare con XSLT {#py-lxml-xslt}
sintassi: trasforma = etree.XSLT(etree.parse('stile.xsl')) · risultato = trasforma(doc)
cosa: Il foglio di stile si compila una volta e si applica a più documenti. Il risultato è un nuovo albero (per `method="html"` una pagina) su cui puoi usare XPath o `str()`.
cerca: xslt xsl trasformare stylesheet transform html lxml foglio di stile applicare convertire
concetto: formato.xml-xslt
livello: medio
vedi: xml.cs-xslt, xml.java-xslt

`str(risultato)` restituisce il testo serializzato secondo `xsl:output`.

```python
from lxml import etree

trasforma = etree.XSLT(etree.parse('trasforma.xsl'))
pagina = trasforma(etree.parse('rubrica.xml'))
print(pagina.xpath('string(//h1)'))
print(len(pagina.xpath('//tr')) - 1, 'righe')
print(pagina.xpath('//tr[2]/td[1]/text()'))
```

```uscita
Rubrica (8 contatti)
8 righe
['Giulia Amato']
```

## Passare parametri a un XSLT {#py-lxml-xslt-param}
sintassi: trasforma(doc, nome=etree.XSLT.strparam('testo'))
cosa: Il foglio dichiara `xsl:param` e Python li passa come argomenti con nome. Un valore testuale va protetto con `XSLT.strparam`, altrimenti viene letto come espressione XPath.
cerca: xslt parametri param strparam variabile argomento stylesheet passare valore xsl:param
concetto: formato.xml-xslt
livello: avanzato
vedi: xml.py-lxml-xslt

```python
from lxml import etree

stile = etree.XML('''<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:output method="text"/>
  <xsl:param name="citta"/>
  <xsl:template match="/">
    <xsl:value-of select="count(//contatto[citta=$citta])"/>
  </xsl:template>
</xsl:stylesheet>''')
trasforma = etree.XSLT(stile)
doc = etree.parse('rubrica.xml')
print(trasforma(doc, citta=etree.XSLT.strparam('Milano')))
```

```uscita
2
```

## Leggere un XML grande con iterparse in lxml {#py-lxml-iterparse}
sintassi: etree.iterparse(file, tag='contatto') · el.clear()
cosa: Con `tag=` ricevi solo gli elementi che ti interessano. Dopo averli usati `clear()` svuota l’elemento e togliere i fratelli già letti tiene bassa la memoria.
cerca: iterparse tag clear memoria grande file stream eventi getprevious lxml enorme gigabyte
concetto: formato.xml-stream
livello: avanzato
vedi: xml.py-et-iterparse

Senza la pulizia dei fratelli la radice continua a tenere in memoria tutti gli elementi già letti.

```python
from lxml import etree

totale = 0
for evento, el in etree.iterparse('rubrica.xml', tag='contatto'):
    totale += 1
    el.clear()
    while el.getprevious() is not None:
        del el.getparent()[0]
print(totale)
```

```uscita
8
```

## Gestire un errore di sintassi in lxml {#py-lxml-errore}
sintassi: except etree.XMLSyntaxError as errore · errore.lineno · XMLParser(recover=True)
cosa: Un XML mal formato lancia `XMLSyntaxError` con riga e messaggio di libxml2. Con `XMLParser(recover=True)` lxml prova a salvare il salvabile, utile per file sporchi.
cerca: XMLSyntaxError errore parsing recover libxml2 lineno msg mal formato mismatch tag
concetto: formato.xml-errore
livello: base
vedi: xml.py-et-errore

`recover=True` può restituire un albero parziale senza avvisi: non usarlo per dati che devono essere corretti.

```python
from lxml import etree

try:
    etree.fromstring(b'<a><b></a>')
except etree.XMLSyntaxError as errore:
    print(errore.lineno, errore.msg)
```

```uscita
1 Opening and ending tag mismatch: b line 1 and a, line 1, column 11
```
