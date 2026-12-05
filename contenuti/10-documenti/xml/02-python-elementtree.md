---
argomento: python-elementtree
titolo: Python con ElementTree
intro: Il modulo xml.etree.ElementTree della libreria standard: leggere, cercare, creare, modificare e scrivere XML senza installare niente.
---

## Leggere un file XML {#py-et-parse}
sintassi: ET.parse(percorso).getroot()
cosa: `parse` legge il file e restituisce un albero; `getroot()` dà l’elemento radice, da cui parte ogni ricerca.
cerca: ElementTree parse getroot leggere aprire file xml python albero rubrica.xml
concetto: formato.xml-leggi
livello: base
vedi: py.xml-etree, formati.xml-python-leggi, xml.cs-xdocument-load, xml.java-dom-parse

`len(elemento)` conta i figli diretti, non tutti i discendenti.

```python
import xml.etree.ElementTree as ET

radice = ET.parse('rubrica.xml').getroot()
print(radice.tag, radice.get('versione'))
print(len(radice.find('contatti')), 'contatti')
```

```uscita
rubrica 1.0
8 contatti
```

## Leggere un XML da un testo {#py-et-da-testo}
sintassi: ET.fromstring(testo)
cosa: `fromstring` legge l’XML da una stringa (o da byte) e restituisce direttamente l’elemento radice, senza l’oggetto albero.
cerca: fromstring stringa testo parse xml in memoria risposta http contenuto
concetto: formato.xml-da-testo
livello: base
vedi: xml.cs-xdocument-parse, xml.java-dom-testo

Con una stringa che dichiara `encoding="UTF-8"` passa i byte (`testo.encode()`): una stringa `str` con la dichiarazione dà un errore in lxml, non in ElementTree.

```python
import xml.etree.ElementTree as ET

contatto = ET.fromstring('<contatto id="1"><nome>Anna</nome></contatto>')
print(contatto.tag, contatto.get('id'), contatto.findtext('nome'))
```

```uscita
contatto 1 Anna
```

## Leggere un XML con una codifica diversa {#py-et-codifica}
sintassi: ET.fromstring(byte) · ET.parse(percorso)
cosa: Passa al parser i byte, non il testo già decodificato: legge la codifica dalla dichiarazione `encoding=` e decodifica da solo. Aprire il file come testo con la codifica sbagliata rovina gli accenti.
cerca: encoding codifica iso-8859-1 latin-1 accenti utf-8 caratteri strani dichiarazione byte
livello: medio
vedi: xml.py-et-da-testo, xml.py-et-scrivi

`ET.parse(nome)` apre il file in binario: non serve indicare la codifica.

```python
import xml.etree.ElementTree as ET

testo = '<?xml version="1.0" encoding="ISO-8859-1"?><nota>Città e caffè</nota>'
dati = testo.encode('iso-8859-1')
print(type(dati).__name__, ET.fromstring(dati).text)
```

```uscita
bytes Città e caffè
```

## Trovare elementi per nome {#py-et-findall}
sintassi: radice.find('tag') · radice.findall('percorso/tag') · radice.findtext('tag')
cosa: `find` restituisce il primo elemento che corrisponde (o `None`), `findall` la lista di tutti; il percorso parte dai figli diretti e usa `/` per scendere.
cerca: find findall findtext percorso figli cercare elementi tag nome ElementPath
concetto: formato.xml-cerca
livello: base
vedi: xml.cs-xdocument-elements, xml.java-dom-nodi

`find` e `findall` non cercano nei nipoti se non glielo dici: per scendere in profondità usa `.//tag` o `iter`.

```python
import xml.etree.ElementTree as ET

radice = ET.parse('rubrica.xml').getroot()
for contatto in radice.findall('contatti/contatto')[:3]:
    print(contatto.findtext('nome'), contatto.findtext('cognome'))
```

```uscita
Anna Bianchi
Marco Conti
Giulia Amato
```

## Cercare in tutto l’albero {#py-et-iter}
sintassi: radice.iter('tag') · radice.findall('.//tag')
cosa: `iter` scorre tutti i discendenti con quel nome, a qualsiasi profondità, senza costruire una lista; `.//tag` fa lo stesso dentro `findall`.
cerca: iter discendenti ricorsivo profondità tutti gli elementi descendants .// ciclo albero
concetto: formato.xml-cerca
livello: base
vedi: xml.py-et-findall

Senza argomento `iter()` restituisce ogni elemento del documento, radice compresa.

```python
import xml.etree.ElementTree as ET

radice = ET.parse('rubrica.xml').getroot()
citta = {e.text for e in radice.iter('citta')}
print(sorted(citta))
```

```uscita
['Bologna', 'Milano', 'Napoli', 'Roma', 'Torino']
```

## Leggere un attributo {#py-et-attributo}
sintassi: elemento.get('nome', predefinito) · elemento.attrib
cosa: `get` restituisce il valore di un attributo come testo, o il valore predefinito (`None` se non lo indichi) quando manca. `attrib` è il dizionario di tutti gli attributi.
cerca: get attrib attributo proprietà valore dizionario elemento attribute
concetto: formato.xml-attributo
livello: base
vedi: xml.cs-xdocument-attributo, xml.go-attr

Gli attributi sono sempre stringhe: `'true'` e `'1'` vanno convertiti a mano.

```python
import xml.etree.ElementTree as ET

radice = ET.parse('rubrica.xml').getroot()
primo = radice.find('.//contatto')
print(primo.get('id'), primo.get('preferito'), primo.get('colore', 'assente'))
print(primo.attrib)
```

```uscita
1 true assente
{'id': '1', 'preferito': 'true', 'gruppo': '1'}
```

## Leggere il testo con un valore predefinito {#py-et-testo}
sintassi: elemento.findtext('tag', default='-') · elemento.text
cosa: `findtext` restituisce il testo del figlio, oppure il valore di `default` se il figlio non c’è. `find('tag').text` invece fallisce con `AttributeError` quando l’elemento manca.
cerca: findtext text default elemento mancante None AttributeError NoneType campo facoltativo
concetto: formato.xml-testo
livello: base
vedi: xml.cs-xdocument-testo

Un elemento che esiste ma è vuoto (`<email/>`) ha `findtext` uguale a `''`, non al valore predefinito.

```python
import xml.etree.ElementTree as ET

radice = ET.parse('rubrica.xml').getroot()
davide = radice.find(".//contatto[@id='8']")
print(davide.find('email'))
print(davide.findtext('email', default='-'))
print(davide.findtext('citta', default='-'))
```

```uscita
None
-
Roma
```

## Convertire attributi e testi in tipi {#py-et-tipi}
sintassi: int(el.get('id')) · date.fromisoformat(testo) · el.get('x') == 'true'
cosa: In XML tutto è testo: numeri, date e booleani si convertono a mano. Il booleano di XML Schema è `true`/`false` (o `1`/`0`): confrontalo con il testo, non con `bool()`.
cerca: convertire tipi int date fromisoformat booleano true false stringa numero xs:boolean xs:date
concetto: formato.xml-tipi
livello: base
vedi: xml.cs-xdocument-attributo, xml.go-data

`bool('false')` vale `True`: è la trappola classica.

```python
from datetime import date
import xml.etree.ElementTree as ET

radice = ET.parse('rubrica.xml').getroot()
anna = radice.find(".//contatto[@id='1']")
nato = date.fromisoformat(anna.findtext('nato'))
print(int(anna.get('id')), anna.get('preferito') == 'true', nato.year)
```

```uscita
1 True 1990
```

## Filtrare con predicati nel percorso {#py-et-predicati}
sintassi: .//tag[@attributo='valore'] · .//tag[figlio='testo'] · .//tag[figlio] · .//tag[2]
cosa: ElementTree capisce un sottoinsieme di XPath: filtro per attributo, per testo di un figlio, per presenza di un figlio e per posizione (da 1).
cerca: xpath predicato filtro attributo figlio posizione ElementPath where condizione find findall
concetto: formato.xml-xpath
livello: medio
vedi: xml.py-lxml-xpath, xml.cs-xpath, xml.java-xpath

Niente funzioni (`contains`, `count`), niente assi come `parent::`: per quelle serve lxml.

```python
import xml.etree.ElementTree as ET

radice = ET.parse('rubrica.xml').getroot()
preferiti = radice.findall(".//contatto[@preferito='true']")
print([c.findtext('nome') for c in preferiti])
print(len(radice.findall(".//contatto[citta='Milano']")))
print(len(radice.findall('.//contatto[email]')))
```

```uscita
['Anna', 'Giulia', 'Paolo']
2
7
```

## Creare un albero di elementi {#py-et-crea}
sintassi: ET.Element('tag', attributo='valore') · ET.SubElement(padre, 'tag')
cosa: `Element` crea la radice, `SubElement` crea un figlio e lo aggancia al padre in un colpo solo; il testo si assegna a `.text`. `tostring` lo trasforma in testo.
cerca: Element SubElement creare costruire generare xml tostring albero nuovo documento
concetto: formato.xml-crea
livello: base
vedi: formati.xml-python-scrivi, xml.cs-xelement-crea, xml.java-dom-crea

I caratteri speciali nel testo (`&`, `<`) diventano entità da soli.

```python
import xml.etree.ElementTree as ET

rubrica = ET.Element('rubrica', versione='1.0')
contatto = ET.SubElement(rubrica, 'contatto', id='1')
ET.SubElement(contatto, 'nome').text = 'Anna'
ET.SubElement(contatto, 'telefono').text = '333 000 0101'
print(ET.tostring(rubrica, encoding='unicode'))
```

```uscita
<rubrica versione="1.0"><contatto id="1"><nome>Anna</nome><telefono>333 000 0101</telefono></contatto></rubrica>
```

## Modificare testo e attributi {#py-et-modifica}
sintassi: elemento.text = 'nuovo' · elemento.set('nome', 'valore')
cosa: Gli elementi trovati sono oggetti vivi dell’albero: cambi `.text` o chiami `set` e la modifica è già dentro il documento, pronta da scrivere.
cerca: modificare cambiare aggiornare text set attributo valore elemento update edit
concetto: formato.xml-modifica
livello: base
vedi: xml.cs-xelement-modifica, xml.java-dom-modifica

`set` accetta solo testi: converti i numeri con `str()`.

```python
import xml.etree.ElementTree as ET

radice = ET.parse('rubrica.xml').getroot()
anna = radice.find(".//contatto[@id='1']")
anna.find('telefono').text = '333 000 9999'
anna.set('preferito', 'false')
print(anna.findtext('telefono'), anna.get('preferito'))
```

```uscita
333 000 9999 false
```

## Aggiungere un elemento {#py-et-aggiungi}
sintassi: padre.append(el) · padre.insert(posizione, el) · ET.SubElement(padre, 'tag')
cosa: `append` mette il nuovo elemento in coda ai figli, `insert` in una posizione precisa. `SubElement` crea e aggancia insieme.
cerca: append insert aggiungere inserire nuovo elemento figlio contatto in coda posizione
concetto: formato.xml-aggiungi
livello: base
vedi: xml.cs-xelement-aggiungi, xml.java-dom-crea

```python
import xml.etree.ElementTree as ET

radice = ET.parse('rubrica.xml').getroot()
contatti = radice.find('contatti')
nuovo = ET.SubElement(contatti, 'contatto', id='9', preferito='false')
ET.SubElement(nuovo, 'nome').text = 'Irene'
ET.SubElement(nuovo, 'cognome').text = 'Neri'
print(len(contatti), contatti[-1].findtext('nome'))
```

```uscita
9 Irene
```

## Rimuovere un elemento {#py-et-rimuovi}
sintassi: padre.remove(figlio) · del padre[indice]
cosa: Gli elementi non conoscono il padre: per toglierne uno chiami `remove` sul padre. Per togliere mentre scorri, itera su una copia (`list(padre)`).
cerca: remove del eliminare cancellare togliere elemento figlio rimuovere nodo
concetto: formato.xml-rimuovi
livello: base
vedi: xml.cs-xelement-rimuovi, xml.java-dom-rimuovi

Modificare i figli mentre li scorri senza copia salta degli elementi.

```python
import xml.etree.ElementTree as ET

radice = ET.parse('rubrica.xml').getroot()
contatti = radice.find('contatti')
for contatto in list(contatti):
    if contatto.find('email') is None:
        contatti.remove(contatto)
print(len(contatti))
```

```uscita
7
```

## Salvare l’albero su file {#py-et-scrivi}
sintassi: ET.ElementTree(radice).write(file, encoding='utf-8', xml_declaration=True)
cosa: `write` salva l’albero. Senza `xml_declaration=True` la riga `<?xml …?>` non c’è; senza `encoding` il file esce in ASCII con riferimenti numerici (`&#232;`).
cerca: write salvare scrivere file xml ElementTree encoding xml_declaration utf-8 esportare
concetto: formato.xml-scrivi
livello: base
vedi: xml.cs-xdocument-save, xml.java-transformer-scrivi

La dichiarazione scritta da ElementTree usa gli apici singoli: sono validi.

```python
import xml.etree.ElementTree as ET

albero = ET.parse('rubrica.xml')
albero.getroot().set('versione', '2.0')
albero.write('rubrica-nuova.xml', encoding='utf-8', xml_declaration=True)
with open('rubrica-nuova.xml', encoding='utf-8') as f:
    print(f.readline().strip())
print(ET.parse('rubrica-nuova.xml').getroot().get('versione'))
```

```uscita
<?xml version='1.0' encoding='utf-8'?>
2.0
```

## Indentare l’XML {#py-et-indent}
sintassi: ET.indent(albero_o_elemento, space='  ')
cosa: `ET.indent` (Python 3.9) aggiunge a capo e rientri direttamente nell’albero, così `tostring` e `write` producono un XML leggibile. Senza, tutto finisce su una riga.
cerca: indent pretty print formattare leggibile rientro a capo spazi tostring bello
concetto: formato.xml-indenta
livello: base
da: Python 3.9
vedi: xml.cs-xdocument-indent, xml.py-lxml-pretty

`indent` modifica l’albero: usalo come ultimo passo prima di scrivere.

```python
import xml.etree.ElementTree as ET

radice = ET.fromstring('<rubrica><contatto id="1"><nome>Anna</nome></contatto></rubrica>')
ET.indent(radice, space='  ')
print(ET.tostring(radice, encoding='unicode'))
```

```uscita
<rubrica>
  <contatto id="1">
    <nome>Anna</nome>
  </contatto>
</rubrica>
```

## Ottenere l’XML come testo con la dichiarazione {#py-et-tostring}
sintassi: ET.tostring(el, encoding='utf-8', xml_declaration=True)
cosa: Con `encoding='unicode'` `tostring` dà una stringa senza dichiarazione; con `encoding='utf-8'` dà byte (adatti a un file o a una risposta HTTP); `xml_declaration=True` aggiunge la riga iniziale.
cerca: tostring bytes unicode stringa dichiarazione xml declaration encoding utf-8 serializzare
concetto: formato.xml-in-testo
livello: base
vedi: xml.py-et-scrivi

Il tipo restituito cambia con `encoding`: `str` per `'unicode'`, `bytes` per tutto il resto.

```python
import xml.etree.ElementTree as ET

nota = ET.Element('nota')
nota.text = 'Città & più'
dati = ET.tostring(nota, encoding='utf-8', xml_declaration=True)
print(type(dati).__name__)
print(dati.decode('utf-8'))
```

```uscita
bytes
<?xml version='1.0' encoding='utf-8'?>
<nota>Città &amp; più</nota>
```

## Leggere con i namespace {#py-et-namespace}
sintassi: radice.find('p:tag', {'p': 'uri'}) · radice.find('{uri}tag')
cosa: Con i namespace il nome di un elemento diventa `{uri}nome`. Passi un dizionario prefisso → URI a `find`/`findall`: il prefisso nel dizionario è tuo, non deve coincidere con quello del file.
cerca: namespace xmlns uri prefisso find nsmap qualificato {uri} atom soap
concetto: formato.xml-namespace
livello: medio
vedi: xml.cs-xnamespace, xml.py-lxml-namespace, xml.formati-atom-leggi

L’errore tipico è cercare `contatto` e non trovare niente perché l’elemento sta in un namespace.

```python
import xml.etree.ElementTree as ET

testo = '<f:rubrica xmlns:f="http://example.com/rubrica"><f:contatto>Anna</f:contatto></f:rubrica>'
radice = ET.fromstring(testo)
ns = {'r': 'http://example.com/rubrica'}
print(radice.tag)
print(radice.find('r:contatto', ns).text)
print(radice.find('{http://example.com/rubrica}contatto').text)
```

```uscita
{http://example.com/rubrica}rubrica
Anna
Anna
```

## Scegliere il prefisso dei namespace in scrittura {#py-et-registra-ns}
sintassi: ET.register_namespace('prefisso', 'uri')
cosa: Se crei elementi con nome `{uri}tag`, ElementTree inventa prefissi come `ns0`. `register_namespace` fissa quello che vuoi tu, prima di serializzare.
cerca: register_namespace prefisso ns0 xmlns scrivere namespace serializzare uri nome
concetto: formato.xml-namespace
livello: avanzato
vedi: xml.py-et-namespace

La registrazione è globale per il processo.

```python
import xml.etree.ElementTree as ET

uri = 'http://example.com/rubrica'
ET.register_namespace('r', uri)
radice = ET.Element(f'{{{uri}}}rubrica')
ET.SubElement(radice, f'{{{uri}}}contatto').text = 'Anna'
print(ET.tostring(radice, encoding='unicode'))
```

```uscita
<r:rubrica xmlns:r="http://example.com/rubrica"><r:contatto>Anna</r:contatto></r:rubrica>
```

## Leggere un XML enorme a pezzi {#py-et-iterparse}
sintassi: ET.iterparse(file, events=('start', 'end'))
cosa: `iterparse` legge il file a mano a mano e restituisce coppie (evento, elemento): non carica tutto in memoria. Con `el.clear()` su ogni elemento chiuso la memoria resta bassa.
cerca: iterparse stream grande file memoria eventi start end clear sax streaming
concetto: formato.xml-stream
livello: medio
vedi: xml.cs-xmlreader, xml.java-stax-leggi, xml.rust-quickxml-leggi

All’evento `end` l’elemento è completo; a `start` ha solo gli attributi.

```python
import xml.etree.ElementTree as ET

totale = 0
for evento, el in ET.iterparse('rubrica.xml', events=('end',)):
    if el.tag == 'contatto':
        totale += 1
        el.clear()
print(totale)
```

```uscita
8
```

## Gestire un XML non valido {#py-et-errore}
sintassi: except ET.ParseError as errore · errore.position
cosa: Un XML mal formato lancia `ET.ParseError`, con un messaggio che indica riga e colonna; `errore.position` dà la coppia (riga, colonna).
cerca: ParseError mismatched tag not well-formed errore parsing riga colonna position xml rotto
concetto: formato.xml-errore
livello: base
vedi: xml.cs-xmlexception, xml.py-lxml-errore

```python
import xml.etree.ElementTree as ET

try:
    ET.fromstring('<a><b></a>')
except ET.ParseError as errore:
    print(errore)
    print(errore.position)
```

```uscita
mismatched tag: line 1, column 8
(1, 8)
```

## Testo prima e dopo un elemento: text e tail {#py-et-tail}
sintassi: elemento.text · elemento.tail · ''.join(elemento.itertext())
cosa: In un testo misto `.text` è il testo prima del primo figlio e `.tail` quello subito dopo la chiusura di un elemento. `itertext()` concatena tutto il testo, figli compresi.
cerca: tail text itertext testo misto mixed content html paragrafo elemento inline
livello: medio

Il testo dopo `</b>` non appartiene al padre: sta nel `tail` di `b`.

```python
import xml.etree.ElementTree as ET

p = ET.fromstring('<p>Chiama <b>Anna</b> domani</p>')
print(p.text, p[0].text, p[0].tail, sep='|')
print(''.join(p.itertext()))
```

```uscita
Chiama |Anna| domani
Chiama Anna domani
```

## Ordinare i figli {#py-et-ordina}
sintassi: padre[:] = sorted(padre, key=funzione)
cosa: Gli elementi si ordinano con `sorted` e una chiave; l’assegnazione a `padre[:]` rimette i figli nell’ordine nuovo senza ricreare il padre.
cerca: sorted ordinare sort figli ordine cognome key riordinare elementi slice
livello: medio
vedi: xml.cs-linq-filtra

```python
import xml.etree.ElementTree as ET

radice = ET.parse('rubrica.xml').getroot()
contatti = radice.find('contatti')
contatti[:] = sorted(contatti, key=lambda c: c.findtext('cognome'))
print([c.findtext('cognome') for c in contatti][:3])
```

```uscita
['Amato', 'Bianchi', 'Bruni']
```

## Convertire elementi in dizionari e in JSON {#py-et-dizionari}
sintassi: [{'campo': el.findtext('campo')} for el in radice.iter('tag')]
cosa: ElementTree non ha una conversione automatica in dizionari: si costruisce a mano, scegliendo i campi. Il risultato va in `json.dumps` per ottenere il JSON.
cerca: xml to json dizionario dict convertire json.dumps list comprehension trasformare
concetto: formato.xml-json
livello: medio
vedi: xml.js-fxp-parse, xml.formati-json-xml

Passa `ensure_ascii=False` se vuoi gli accenti leggibili nel JSON.

```python
import json
import xml.etree.ElementTree as ET

radice = ET.parse('rubrica.xml').getroot()
contatti = [
    {'id': int(c.get('id')), 'nome': c.findtext('nome'), 'citta': c.findtext('citta')}
    for c in radice.iter('contatto')
]
print(json.dumps(contatti[:2], ensure_ascii=False))
```

```uscita
[{"id": 1, "nome": "Anna", "citta": "Roma"}, {"id": 2, "nome": "Marco", "citta": "Milano"}]
```

## Leggere XML che arriva a spezzoni {#py-et-pullparser}
sintassi: p = ET.XMLPullParser(['start', 'end']) · p.feed(dati) · p.read_events()
cosa: `XMLPullParser` riceve l’XML un pezzo alla volta con `feed` (da un socket, da un download) e restituisce gli eventi già completi con `read_events`.
cerca: XMLPullParser feed read_events incrementale socket download pezzi chunk streaming evento
concetto: formato.xml-stream
livello: avanzato
vedi: xml.py-et-iterparse

```python
import xml.etree.ElementTree as ET

parser = ET.XMLPullParser(['start', 'end'])
parser.feed('<rubrica><contatto>Anna')
parser.feed('</contatto></rubrica>')
for evento, el in parser.read_events():
    print(evento, el.tag)
```

```uscita
start rubrica
start contatto
end contatto
end rubrica
```
