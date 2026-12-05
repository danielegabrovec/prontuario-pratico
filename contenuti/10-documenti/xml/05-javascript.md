---
argomento: javascript
titolo: JavaScript: browser e Node
intro: Nel browser XML si legge con DOMParser e si scrive con XMLSerializer. In Node servono pacchetti: fast-xml-parser per lavorare con oggetti, @xmldom/xmldom e xpath per il DOM.
---

## Leggere un XML da un testo nel browser {#js-dom-testo}
sintassi: new DOMParser().parseFromString(testo, 'application/xml')
cosa: `DOMParser` trasforma il testo in un documento XML che si interroga come una pagina: `querySelector`, `getAttribute`, `textContent`. Il secondo argomento deve essere un tipo XML.
cerca: DOMParser parseFromString application/xml browser querySelector leggere xml testo documento
concetto: formato.xml-da-testo
livello: base
vedi: formati.js-domparser, xml.js-xmldom-parse

Con `'text/html'` il testo verrebbe letto come HTML, con regole diverse (maiuscole, tag non chiusi).

```html prepara
<main></main>
```

```js
const testo = '<rubrica><contatto id="1" preferito="true"><nome>Anna</nome></contatto><contatto id="2"><nome>Marco</nome></contatto></rubrica>'
const doc = new DOMParser().parseFromString(testo, 'application/xml')
for (const contatto of doc.querySelectorAll('contatto')) {
  console.log(contatto.getAttribute('id'), contatto.querySelector('nome').textContent)
}
console.log(doc.documentElement.tagName, doc.contentType)
```

```uscita
1 Anna
2 Marco
rubrica application/xml
```

## Riconoscere un XML non valido nel browser {#js-dom-errore}
sintassi: doc.querySelector('parsererror')
cosa: `DOMParser` non lancia eccezioni: se il testo è sbagliato restituisce comunque un documento che contiene un elemento `parsererror`. Va controllato a mano dopo ogni lettura.
cerca: parsererror DOMParser errore xml non valido eccezione well-formed controllo browser
concetto: formato.xml-errore
livello: base
vedi: xml.py-et-errore, xml.js-fxp-valida

Il testo del messaggio cambia da browser a browser: mostralo all’utente, ma non farci logica sopra.

```html prepara
<main></main>
```

```js
function leggiXml(testo) {
  const doc = new DOMParser().parseFromString(testo, 'application/xml')
  if (doc.querySelector('parsererror')) throw new Error('XML non valido')
  return doc
}

console.log(leggiXml('<a><b/></a>').documentElement.tagName)
try {
  leggiXml('<a><b></a>')
} catch (errore) {
  console.log(errore.message)
}
```

```uscita
a
XML non valido
```

## Cercare con XPath nel browser {#js-dom-xpath}
sintassi: doc.evaluate(espressione, nodo, null, XPathResult.TIPO, null)
cosa: `evaluate` esegue XPath 1.0. Il tipo di risultato scelto decide cosa ricevi: `ORDERED_NODE_SNAPSHOT_TYPE` per una lista di nodi, `NUMBER_TYPE` per un conteggio, `STRING_TYPE` per un testo.
cerca: evaluate xpath XPathResult snapshotItem snapshotLength NUMBER_TYPE ORDERED_NODE_SNAPSHOT_TYPE nodi
concetto: formato.xml-xpath
livello: medio
vedi: xml.py-lxml-xpath, xml.js-xmldom-xpath

Lo snapshot non si aggiorna se poi modifichi il documento: è una copia dell’elenco.

```html prepara
<main></main>
```

```js
const testo = '<rubrica><contatto preferito="true"><nome>Anna</nome></contatto><contatto preferito="false"><nome>Marco</nome></contatto><contatto preferito="true"><nome>Giulia</nome></contatto></rubrica>'
const doc = new DOMParser().parseFromString(testo, 'application/xml')
const tipo = XPathResult.ORDERED_NODE_SNAPSHOT_TYPE
const lista = doc.evaluate('//contatto[@preferito="true"]/nome', doc, null, tipo, null)
for (let i = 0; i < lista.snapshotLength; i++) console.log(lista.snapshotItem(i).textContent)
console.log(doc.evaluate('count(//contatto)', doc, null, XPathResult.NUMBER_TYPE, null).numberValue)
```

```uscita
Anna
Giulia
3
```

## Creare un documento XML nel browser {#js-dom-crea}
sintassi: document.implementation.createDocument(uri, 'radice') · doc.createElement('tag')
cosa: `createDocument` crea un documento XML vuoto con la radice indicata (`null` come primo argomento significa nessun namespace). Poi si costruisce l’albero con i metodi del DOM.
cerca: createDocument implementation createElement setAttribute appendChild creare xml nuovo documento browser
concetto: formato.xml-crea
livello: medio
vedi: xml.py-et-crea, xml.cs-xelement-crea

`document.createElement` crea elementi HTML: per l’XML usa il `createElement` del documento XML.

```html prepara
<main></main>
```

```js
const doc = document.implementation.createDocument(null, 'rubrica')
const contatto = doc.createElement('contatto')
contatto.setAttribute('id', '1')
contatto.textContent = 'Anna'
doc.documentElement.appendChild(contatto)
console.log(new XMLSerializer().serializeToString(doc))
```

```uscita
<rubrica><contatto id="1">Anna</contatto></rubrica>
```

## Trasformare il documento in testo {#js-dom-serializer}
sintassi: new XMLSerializer().serializeToString(nodo)
cosa: `XMLSerializer` riconverte in testo un documento o un singolo elemento, con le entità al posto giusto. Non aggiunge la riga `<?xml …?>` e non indenta.
cerca: XMLSerializer serializeToString serializzare testo stringa xml outerHTML esportare nodo
concetto: formato.xml-in-testo
livello: base
vedi: xml.py-et-tostring

Per la dichiarazione scrivi tu `'<?xml version="1.0" encoding="UTF-8"?>' + testo`.

```html prepara
<main></main>
```

```js
const doc = new DOMParser().parseFromString('<rubrica><contatto>Anna &amp; Marco</contatto></rubrica>', 'application/xml')
const serializzatore = new XMLSerializer()
console.log(serializzatore.serializeToString(doc))
console.log(serializzatore.serializeToString(doc.querySelector('contatto')))
```

```uscita
<rubrica><contatto>Anna &amp; Marco</contatto></rubrica>
<contatto>Anna &amp; Marco</contatto>
```

## Modificare un documento XML nel browser {#js-dom-modifica}
sintassi: el.textContent = … · el.setAttribute(…) · el.remove() · padre.append(nuovo)
cosa: I nodi XML hanno gli stessi metodi del DOM delle pagine: cambi il testo, aggiungi, togli. Alla fine `XMLSerializer` restituisce il documento aggiornato.
cerca: modificare textContent setAttribute remove append aggiornare aggiungere eliminare nodo xml dom
concetto: formato.xml-modifica
livello: base
vedi: xml.py-et-modifica

```html prepara
<main></main>
```

```js
const testo = '<rubrica><contatto id="1"><nome>Anna</nome></contatto><contatto id="2"><nome>Marco</nome></contatto></rubrica>'
const doc = new DOMParser().parseFromString(testo, 'application/xml')
doc.querySelector('contatto[id="1"] nome').textContent = 'Anna Maria'
doc.querySelector('contatto[id="2"]').remove()
const nuovo = doc.createElement('contatto')
nuovo.setAttribute('id', '3')
doc.documentElement.append(nuovo)
console.log(new XMLSerializer().serializeToString(doc))
```

```uscita
<rubrica><contatto id="1"><nome>Anna Maria</nome></contatto><contatto id="3"/></rubrica>
```

## Namespace nel browser {#js-dom-namespace}
sintassi: doc.getElementsByTagNameNS(uri, 'nome') · doc.createElementNS(uri, 'nome')
cosa: Un elemento con namespace non si trova con `getElementsByTagName('title')` se ha un prefisso: usa le versioni `NS`, che confrontano URI e nome locale e ignorano il prefisso.
cerca: getElementsByTagNameNS createElementNS namespaceURI localName xmlns atom prefisso uri browser
concetto: formato.xml-namespace
livello: medio
vedi: xml.py-et-namespace

`querySelector` non vede i prefissi: per i documenti con namespace preferisci i metodi `NS` o XPath.

```html prepara
<main></main>
```

```js
const ns = 'http://www.w3.org/2005/Atom'
const testo = `<feed xmlns="${ns}"><entry><title>Ciao</title></entry></feed>`
const doc = new DOMParser().parseFromString(testo, 'application/xml')
console.log(doc.getElementsByTagNameNS(ns, 'title')[0].textContent)
console.log(doc.documentElement.namespaceURI === ns)
const voce = doc.createElementNS(ns, 'entry')
console.log(new XMLSerializer().serializeToString(voce))
```

```uscita
Ciao
true
<entry xmlns="http://www.w3.org/2005/Atom"/>
```

## Scaricare un XML con fetch e leggerlo {#js-dom-fetch}
sintassi: await (await fetch(url)).text() → DOMParser
cosa: `fetch` scarica il testo e `DOMParser` lo legge. Controlla `risposta.ok` prima di leggere il corpo. Nell’esempio l’indirizzo è un blob locale, con un URL vero il codice è identico.
cerca: fetch xml scaricare download risposta text DOMParser rss feed ajax XMLHttpRequest responseXML
concetto: formato.xml-leggi
livello: medio
vedi: xml.js-dom-testo, dom.fetch-text

Anche `response.text()` va bene: `response.json()` invece fallisce, perché il corpo non è JSON.

```html prepara
<main></main>
```

```js
const xml = '<rubrica><contatto>Anna</contatto></rubrica>'
const url = URL.createObjectURL(new Blob([xml], { type: 'application/xml' }))
const risposta = await fetch(url)
const doc = new DOMParser().parseFromString(await risposta.text(), 'application/xml')
console.log(risposta.ok, doc.querySelector('contatto').textContent)
```

```uscita
true Anna
```

## Trasformare con XSLT nel browser {#js-dom-xslt}
sintassi: p = new XSLTProcessor() · p.importStylesheet(xsl) · p.transformToFragment(xml, document)
cosa: Il browser ha un processore XSLT 1.0 integrato. Importi il foglio (già letto come documento) e trasformi un altro documento in un frammento o in un documento intero.
cerca: XSLTProcessor importStylesheet transformToFragment transformToDocument xslt browser xsl trasformare
concetto: formato.xml-xslt
livello: avanzato
vedi: xml.py-lxml-xslt

Il risultato di `transformToFragment` si inserisce nella pagina con `append`. Serve un documento HTML come secondo argomento.

```html prepara
<main></main>
```

```js
const xml = new DOMParser().parseFromString('<rubrica><contatto>Anna</contatto><contatto>Marco</contatto></rubrica>', 'application/xml')
const xsl = new DOMParser().parseFromString(`<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:output method="text"/>
  <xsl:template match="/"><xsl:value-of select="count(//contatto)"/> contatti</xsl:template>
</xsl:stylesheet>`, 'application/xml')
const processore = new XSLTProcessor()
processore.importStylesheet(xsl)
console.log(processore.transformToFragment(xml, document).textContent)
```

```uscita
2 contatti
```

## Leggere un file XML in Node con fast-xml-parser {#js-fxp-parse}
sintassi: new XMLParser(opzioni).parse(testo)
cosa: `fast-xml-parser` trasforma l’XML in un oggetto JavaScript: un elemento figlio diventa una proprietà, più elementi uguali diventano un array. Si installa con `npm install fast-xml-parser`.
cerca: fast-xml-parser XMLParser parse node npm xml oggetto javascript convertire json leggere file
concetto: formato.xml-leggi
livello: base
vedi: xml.py-et-parse, xml.js-fxp-array

I numeri nel testo (`<id>3</id>`) diventano `number`: se non lo vuoi imposta `parseTagValue: false`.

```js
import { readFileSync } from 'node:fs'
import { XMLParser } from 'fast-xml-parser'

const xml = readFileSync('rubrica.xml', 'utf8')
const dati = new XMLParser().parse(xml)
const contatti = dati.rubrica.contatti.contatto
console.log(contatti.length, contatti[0].nome, contatti[1].telefono)
```

```uscita
8 Anna 333 000 0102
```

## Avere sempre un array con isArray {#js-fxp-array}
sintassi: new XMLParser({ isArray: (nome) => nome === 'contatto' })
cosa: Con un solo elemento il parser dà un oggetto, con più elementi un array: `.map` si rompe quando la rubrica ha un solo contatto. `isArray` impone l’array ai nomi che scegli.
cerca: isArray fast-xml-parser array singolo elemento oggetto map non è una funzione lista
concetto: formato.xml-leggi
livello: medio
vedi: xml.js-fxp-parse

Questa è la trappola più comune del passaggio da XML a oggetti: provala con un documento da un solo elemento.

```js
import { XMLParser } from 'fast-xml-parser'

const xml = '<contatti><contatto><nome>Anna</nome></contatto></contatti>'
const normale = new XMLParser().parse(xml)
const fisso = new XMLParser({ isArray: (nome) => nome === 'contatto' }).parse(xml)
console.log(Array.isArray(normale.contatti.contatto))
console.log(Array.isArray(fisso.contatti.contatto), fisso.contatti.contatto[0].nome)
```

```uscita
false
true Anna
```

## Leggere gli attributi con fast-xml-parser {#js-fxp-attributi}
sintassi: new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@' })
cosa: Gli attributi sono ignorati di serie. Con `ignoreAttributes: false` diventano proprietà con un prefisso (`@_` se non lo cambi). `parseAttributeValue: true` converte numeri e booleani.
cerca: ignoreAttributes attributeNamePrefix parseAttributeValue attributi fast-xml-parser @_ prefisso valore tipo
concetto: formato.xml-attributo
livello: medio
vedi: xml.py-et-attributo

```js
import { readFileSync } from 'node:fs'
import { XMLParser } from 'fast-xml-parser'

const xml = readFileSync('rubrica.xml', 'utf8')
const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@', parseAttributeValue: true })
const primo = parser.parse(xml).rubrica.contatti.contatto[0]
console.log(primo['@id'], primo['@preferito'], typeof primo['@id'])
```

```uscita
1 true number
```

## Creare un XML da un oggetto con XMLBuilder {#js-fxp-build}
sintassi: new XMLBuilder({ format: true }).build(oggetto)
cosa: `XMLBuilder` fa l’operazione inversa: da un oggetto produce XML. Un array diventa una serie di elementi con lo stesso nome; con `ignoreAttributes: false` le proprietà col prefisso diventano attributi.
cerca: XMLBuilder fast-xml-parser build creare generare xml oggetto format indentazione attributi
concetto: formato.xml-crea
livello: medio
vedi: xml.py-et-crea

```js
import { XMLBuilder } from 'fast-xml-parser'

const oggetto = {
  rubrica: { contatto: [{ '@id': 1, nome: 'Anna' }, { '@id': 2, nome: 'Marco' }] },
}
const costruttore = new XMLBuilder({ ignoreAttributes: false, attributeNamePrefix: '@', format: true })
console.log(costruttore.build(oggetto))
```

```uscita
<rubrica>
  <contatto id="1">
    <nome>Anna</nome>
  </contatto>
  <contatto id="2">
    <nome>Marco</nome>
  </contatto>
</rubrica>
```

## Controllare che un XML sia ben formato {#js-fxp-valida}
sintassi: XMLValidator.validate(testo)
cosa: `validate` restituisce `true` se il testo è ben formato, altrimenti un oggetto con `err.msg`, `err.line` e `err.col`. Non controlla schemi XSD: solo la sintassi.
cerca: XMLValidator validate ben formato well-formed controllare errore riga colonna fast-xml-parser
concetto: formato.xml-errore
livello: base
vedi: xml.js-dom-errore, xml.py-et-errore

```js
import { XMLValidator } from 'fast-xml-parser'

console.log(XMLValidator.validate('<a><b/></a>'))
const risultato = XMLValidator.validate('<a><b></a>')
console.log(risultato.err.code, risultato.err.line)
```

```uscita
true
InvalidTag 1
```

## Leggere un XML in Node con xmldom {#js-xmldom-parse}
sintassi: new DOMParser().parseFromString(testo, 'text/xml') · doc.getElementsByTagName('tag')
cosa: `@xmldom/xmldom` porta in Node il `DOMParser` del browser: stesso codice, stessi metodi (`getElementsByTagName`, `getAttribute`, `textContent`). Non ha `querySelector`.
cerca: xmldom DOMParser node parseFromString getElementsByTagName getAttribute textContent npm dom
concetto: formato.xml-leggi
livello: medio
vedi: xml.js-dom-testo, xml.js-xmldom-xpath

I risultati di `getElementsByTagName` sono liste vive: si indicizzano con `[0]`, non con `.at()`.

```js
import { readFileSync } from 'node:fs'
import { DOMParser } from '@xmldom/xmldom'

const xml = readFileSync('rubrica.xml', 'utf8')
const doc = new DOMParser().parseFromString(xml, 'text/xml')
const contatti = doc.getElementsByTagName('contatto')
console.log(contatti.length, contatti[0].getAttribute('id'))
console.log(contatti[1].getElementsByTagName('nome')[0].textContent)
```

```uscita
8 1
Marco
```

## Cercare con XPath in Node {#js-xmldom-xpath}
sintassi: xpath.select(espressione, doc) · xpath.select1(espressione, doc)
cosa: Il pacchetto `xpath` esegue XPath 1.0 sui documenti di xmldom. `select` restituisce un array di nodi (o un numero, un testo), `select1` solo il primo nodo.
cerca: xpath select select1 npm xmldom node query nodi count text() espressione evaluate
concetto: formato.xml-xpath
livello: medio
vedi: xml.js-dom-xpath, xml.py-lxml-xpath

Con `text()` ottieni nodi di testo: leggi il valore con `.nodeValue`.

```js
import { readFileSync } from 'node:fs'
import { DOMParser } from '@xmldom/xmldom'
import xpath from 'xpath'

const doc = new DOMParser().parseFromString(readFileSync('rubrica.xml', 'utf8'), 'text/xml')
const nomi = xpath.select('//contatto[@preferito="true"]/nome/text()', doc)
console.log(nomi.map((nodo) => nodo.nodeValue))
console.log(xpath.select('count(//contatto)', doc))
console.log(xpath.select1('//contatto[@id="2"]/citta', doc).textContent)
```

```uscita
[ 'Anna', 'Giulia', 'Paolo' ]
8
Milano
```

## Modificare e riscrivere un XML in Node {#js-xmldom-modifica}
sintassi: el.setAttribute(…) · doc.createElement(…) · new XMLSerializer().serializeToString(doc)
cosa: Con xmldom modifichi l’albero con i metodi del DOM e lo riconverti in testo con `XMLSerializer`, che nello stesso pacchetto accompagna il `DOMParser`.
cerca: xmldom XMLSerializer serializeToString createElement appendChild setAttribute modificare scrivere node
concetto: formato.xml-modifica
livello: medio
vedi: xml.js-dom-modifica

```js
import { DOMParser, XMLSerializer } from '@xmldom/xmldom'

const testo = '<rubrica><contatto id="1"><nome>Anna</nome></contatto></rubrica>'
const doc = new DOMParser().parseFromString(testo, 'text/xml')
const contatto = doc.getElementsByTagName('contatto')[0]
contatto.setAttribute('preferito', 'true')
const citta = doc.createElement('citta')
citta.appendChild(doc.createTextNode('Roma'))
contatto.appendChild(citta)
console.log(new XMLSerializer().serializeToString(doc))
```

```uscita
<rubrica><contatto id="1" preferito="true"><nome>Anna</nome><citta>Roma</citta></contatto></rubrica>
```
