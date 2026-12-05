---
argomento: xml
titolo: XML
intro: Elementi, attributi, prologo, namespace, CDATA ed entità; leggere e scrivere XML in JavaScript e Python.
---

## Elementi e attributi {#elementi-attributi}
sintassi: <elemento attributo="valore">testo</elemento>
cosa: Un elemento ha un tag di apertura e uno di chiusura con lo stesso nome; fra i due sta il contenuto. Gli attributi stanno nel tag di apertura, con il valore sempre tra virgolette.
cerca: xml elemento tag attributo nodo contenuto apertura chiusura annidare markup
livello: base
vedi: formati.vuoti-commenti, formati.errore-chiusura

Ogni documento ha un solo elemento radice, e i tag vanno chiusi nell’ordine inverso a quello di apertura.

```xml
<contatto id="1">
  <nome>Anna</nome>
  <email tipo="lavoro">anna@example.com</email>
</contatto>
```

## Il prologo XML {#prologo}
sintassi: <?xml version="1.0" encoding="UTF-8"?>
cosa: La prima riga dichiara la versione e la codifica del documento. È facoltativa, ma se c’è deve essere la prima cosa del file, senza spazi o righe vuote prima.
cerca: prologo dichiarazione xml version encoding utf-8 intestazione declaration
livello: base
vedi: formati.elementi-attributi

La codifica predefinita è UTF-8: dichiararla è utile quando il file è in un’altra codifica.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<rubrica>
  <contatto>Anna</contatto>
</rubrica>
```

## Elementi vuoti e commenti {#vuoti-commenti}
sintassi: <elemento/> · <!-- commento -->
cosa: Un elemento senza contenuto si può chiudere subito con `/>`. I commenti stanno tra `<!--` e `-->` e possono occupare più righe, ma non possono contenere due trattini di seguito.
cerca: elemento vuoto autochiuso self closing commento xml annotazione tag singolo
livello: base
vedi: formati.elementi-attributi

`<contatto nome="Anna"/>` e `<contatto nome="Marco"></contatto>` usano due forme equivalenti: un elemento vuoto si scrive nell’uno o nell’altro modo.

```xml
<rubrica>
  <!-- contatto senza telefono -->
  <contatto nome="Anna"/>
  <contatto nome="Marco"></contatto>
</rubrica>
```

## Namespace con xmlns {#namespace}
sintassi: xmlns="uri" · xmlns:prefisso="uri"
cosa: I namespace evitano i conflitti fra nomi uguali di vocabolari diversi. `xmlns` dichiara un identificatore, di solito un URI, e il prefisso lo applica a elementi e attributi.
cerca: namespace xmlns prefisso uri vocabolario svg soap atom nome qualificato
livello: avanzato
vedi: formati.elementi-attributi

L’URI è solo un nome: il parser non lo apre mai.

```xml
<rubrica xmlns="http://example.com/rubrica" xmlns:x="http://example.com/extra">
  <contatto x:preferito="true">Anna</contatto>
</rubrica>
```

## Testo grezzo con CDATA {#cdata}
sintassi: <![CDATA[ testo ]]>
cosa: Una sezione CDATA contiene testo che il parser non interpreta: puoi scrivere `<`, `>` e `&` senza entità. È comoda per frammenti di codice dentro l’XML.
cerca: cdata testo grezzo escape caratteri speciali codice script non interpretato sezione
livello: avanzato
vedi: formati.entita

L’unica sequenza vietata dentro è `]]>`, che chiude la sezione.

```xml
<nota><![CDATA[Se a < b && b > c allora scrivi <ok>]]></nota>
```

## Entità per i caratteri speciali {#entita}
sintassi: &lt; &gt; &amp; &quot; &apos; &#232;
cosa: Nel testo `<` e `&` sono speciali e si scrivono come `&lt;` e `&amp;`. Le altre entità predefinite sono `&gt;`, `&quot;` e `&apos;`. Un carattere si scrive anche per numero, come `&#232;`.
cerca: entità entity escape carattere speciale lt gt amp quot apos riferimento numerico
livello: base
vedi: formati.cdata

In XML non esistono le entità HTML come `&egrave;`: usa il carattere stesso o il riferimento numerico.

```xml
<nota>Tom &amp; Jerry: 3 &lt; 5 &gt; 1, &quot;ciao&quot; &#232;</nota>
```

## Un XML non ben formato {#errore-chiusura}
sintassi: <a><b></a>
cosa: Un parser XML è rigido: un tag non chiuso, tag incrociati o più radici fanno rifiutare tutto il documento. Diversamente da HTML, nessun errore viene perdonato.
cerca: errore well-formed ben formato tag non chiuso parse error xml chiusura mismatched
livello: base
atteso: errore
vedi: formati.elementi-attributi

Qui l’esempio è sbagliato apposta: manca la chiusura di `contatto`.

```xml
<rubrica>
  <contatto>Anna
</rubrica>
```

## Leggere un XML nel browser con DOMParser {#js-domparser}
sintassi: new DOMParser().parseFromString(testo, 'application/xml')
cosa: `DOMParser` trasforma un testo XML in un documento che si interroga come una pagina: `querySelectorAll`, `getAttribute`, `textContent`. È disponibile nel browser, non in Node.
cerca: domparser parsefromstring application/xml browser dom queryselector javascript leggere xml
concetto: formato.xml-leggi
livello: medio
prova: esegui
vedi: formati.xml-python-leggi

Se il testo non è XML valido il documento contiene un elemento `parsererror`: controllalo.

```html prepara
<main></main>
```

```js
const testo = '<rubrica><contatto id="1">Anna</contatto><contatto id="2">Marco</contatto></rubrica>'
const documento = new DOMParser().parseFromString(testo, 'application/xml')
const contatti = documento.querySelectorAll('contatto')
console.log(contatti.length, contatti[1].textContent, contatti[0].getAttribute('id'))
```

```uscita
2 Marco 1
```

## Leggere un XML in Python con ElementTree {#xml-python-leggi}
sintassi: ET.fromstring(testo) · radice.findall('tag')
cosa: `xml.etree.ElementTree` è nella libreria standard. `fromstring` restituisce l’elemento radice; `findall` trova i figli per nome, `get` legge un attributo e `text` il contenuto.
cerca: python elementtree xml fromstring findall get text parse radice libreria standard
concetto: formato.xml-leggi
livello: base
prova: esegui

Per un file usa `ET.parse('file.xml').getroot()`. Con XML non fidato esiste il pacchetto `defusedxml`.

```python
import xml.etree.ElementTree as ET

testo = '<rubrica><contatto id="1">Anna</contatto><contatto id="2">Marco</contatto></rubrica>'
radice = ET.fromstring(testo)
for contatto in radice.findall('contatto'):
    print(contatto.get('id'), contatto.text)
```

```uscita
1 Anna
2 Marco
```

## Scrivere un XML in Python {#xml-python-scrivi}
sintassi: ET.SubElement(padre, 'tag', attributo='valore')
cosa: `Element` e `SubElement` costruiscono l’albero, `tostring` lo trasforma in testo. I caratteri speciali nel testo vengono convertiti in entità senza che tu faccia nulla.
cerca: python elementtree scrivere creare xml subelement tostring albero generare element
livello: medio
prova: esegui
vedi: formati.xml-python-leggi

`encoding='unicode'` restituisce una stringa; senza, `tostring` dà byte.

```python
import xml.etree.ElementTree as ET

radice = ET.Element('rubrica')
contatto = ET.SubElement(radice, 'contatto', id='1')
contatto.text = 'Anna & Marco'
print(ET.tostring(radice, encoding='unicode'))
```

```uscita
<rubrica><contatto id="1">Anna &amp; Marco</contatto></rubrica>
```
