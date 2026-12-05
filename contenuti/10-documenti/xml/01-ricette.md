---
argomento: ricette
titolo: Ricette pronte
intro: Le operazioni su XML più cercate, ognuna completa e da copiare: conversioni da e verso CSV, formattazione, unione, confronto e statistiche sulla rubrica. Gli esempi sono in Python, salvo dove il titolo indica un altro linguaggio.
---

## Convertire un CSV in XML {#ricetta-csv-in-xml}
sintassi: csv.DictReader(file) · ET.SubElement(padre, 'tag').text = valore
cosa: Legge `rubrica.csv` con `DictReader` e costruisce un elemento `contatto` per ogni riga, con l’`id` come attributo e gli altri campi come elementi figli. Poi scrive il file XML indentato.
cerca: csv in xml convertire csv to xml DictReader ElementTree esportare rubrica trasformare
livello: base
vedi: xml.ricetta-xml-in-csv, xml.py-et-crea

Lo stesso schema vale per qualunque CSV: cambia solo l’elenco dei campi.

```python
import csv
import xml.etree.ElementTree as ET

radice = ET.Element('rubrica')
with open('rubrica.csv', encoding='utf-8', newline='') as f:
    for riga in csv.DictReader(f):
        contatto = ET.SubElement(radice, 'contatto', id=riga['id'])
        for campo in ('nome', 'cognome', 'telefono'):
            ET.SubElement(contatto, campo).text = riga[campo]
ET.indent(radice)
ET.ElementTree(radice).write('da-csv.xml', encoding='utf-8', xml_declaration=True)
print(len(radice), radice[0].findtext('nome'))
```

```uscita
8 Anna
```

## Convertire un XML in CSV {#ricetta-xml-in-csv}
sintassi: csv.writer(file).writerow([…]) · el.findtext('campo', default='')
cosa: Scorre i contatti dell’XML e scrive una riga per ciascuno. Il valore predefinito di `findtext` evita `None` nei campi mancanti, che nel CSV diventerebbero la parola «None».
cerca: xml in csv convertire xml to csv writer writerow esportare tabella excel
livello: base
vedi: xml.ricetta-csv-in-xml, xml.ricetta-xml-grande-csv, pandas.xml-leggi

Per Excel italiano usa `delimiter=';'` e `encoding='utf-8-sig'`.

```python
import csv
import xml.etree.ElementTree as ET

radice = ET.parse('rubrica.xml').getroot()
campi = ['id', 'nome', 'cognome', 'citta']
with open('contatti.csv', 'w', encoding='utf-8', newline='') as f:
    scrittore = csv.writer(f)
    scrittore.writerow(campi)
    for c in radice.iter('contatto'):
        scrittore.writerow([c.get('id')] + [c.findtext(k, default='') for k in campi[1:]])
print(open('contatti.csv', encoding='utf-8').read().splitlines()[:3])
```

```uscita
['id,nome,cognome,citta', '1,Anna,Bianchi,Roma', '2,Marco,Conti,Milano']
```

## Convertire un grande XML in CSV senza caricarlo {#ricetta-xml-grande-csv}
sintassi: ET.iterparse(file) · el.clear()
cosa: Con `iterparse` il file si legge a pezzi: appena un `contatto` è completo si scrive la sua riga e si svuota l’elemento. La memoria resta bassa anche con centinaia di megabyte.
cerca: iterparse xml grande csv memoria streaming gigabyte clear convertire senza caricare file
livello: medio
vedi: xml.py-et-iterparse, xml.ricetta-xml-in-csv

```python
import csv
import xml.etree.ElementTree as ET

with open('citta.csv', 'w', encoding='utf-8', newline='') as f:
    scrittore = csv.writer(f)
    for _, el in ET.iterparse('rubrica.xml'):
        if el.tag == 'contatto':
            scrittore.writerow([el.get('id'), el.findtext('nome'), el.findtext('citta', default='')])
            el.clear()
print(open('citta.csv', encoding='utf-8').read().splitlines()[:2])
```

```uscita
['1,Anna,Roma', '2,Marco,Milano']
```

## Riformattare un file XML {#ricetta-formatta-file}
sintassi: ET.indent(albero, space='    ') · albero.write(file, encoding='utf-8', xml_declaration=True)
cosa: Legge un file, ne rifà l’indentazione con il rientro che vuoi (qui 4 spazi) e lo riscrive. `ET.indent` sostituisce gli spazi esistenti, quindi funziona anche su file scritti male.
cerca: formattare indentare pretty print riformattare file xml sistemare rientro leggibile ET.indent beautify
livello: base
vedi: xml.py-et-indent

```python
import xml.etree.ElementTree as ET

albero = ET.parse('rubrica.xml')
ET.indent(albero, space='    ')
albero.write('rubrica-4-spazi.xml', encoding='utf-8', xml_declaration=True)
righe = open('rubrica-4-spazi.xml', encoding='utf-8').read().splitlines()
print(righe[2])
print(righe[3])
```

```uscita
    <gruppi>
        <gruppo id="1">Famiglia</gruppo>
```

## Raggruppare i contatti per gruppo {#ricetta-per-gruppo}
sintassi: {g.get('id'): g.text …} · defaultdict(list)
cosa: I contatti hanno solo il numero del gruppo: la tabella `gruppi` dello stesso file dà i nomi. Un dizionario id → nome fa da «join», e `defaultdict` raccoglie le persone per gruppo.
cerca: raggruppare groupby gruppo join defaultdict dizionario id nome statistiche contatti per gruppo
livello: medio
vedi: xml.py-et-attributo

```python
from collections import defaultdict
import xml.etree.ElementTree as ET

radice = ET.parse('rubrica.xml').getroot()
gruppi = {g.get('id'): g.text for g in radice.iter('gruppo') if g.text}
per_gruppo = defaultdict(list)
for c in radice.iter('contatto'):
    per_gruppo[gruppi.get(c.get('gruppo'), 'senza gruppo')].append(c.findtext('nome'))
for nome, persone in sorted(per_gruppo.items()):
    print(nome, persone)
```

```uscita
Amici ['Giulia', 'Sara', 'Elena']
Famiglia ['Anna', 'Paolo']
Lavoro ['Marco', 'Luca']
senza gruppo ['Davide']
```

## Unire due file XML senza doppioni {#ricetta-unisci}
sintassi: padre.extend(elementi) · {c.get('id') for c in …}
cosa: Prende i contatti del secondo documento e li aggiunge al primo, saltando quelli il cui `id` esiste già. Dopo l’unione si salva il file con `write`.
cerca: unire merge combinare due file xml extend doppioni duplicati id fondere elementi
livello: base
vedi: xml.py-et-aggiungi

```python
import xml.etree.ElementTree as ET

principale = ET.parse('rubrica.xml').getroot()
altro = ET.fromstring('<contatti><contatto id="8"/><contatto id="9"><nome>Irene</nome></contatto></contatti>')
contatti = principale.find('contatti')
esistenti = {c.get('id') for c in contatti}
nuovi = [c for c in altro.findall('contatto') if c.get('id') not in esistenti]
contatti.extend(nuovi)
print(len(contatti), contatti[-1].findtext('nome'))
```

```uscita
9 Irene
```

## Confrontare due XML in forma canonica {#ricetta-confronta}
sintassi: etree.tostring(el, method='c14n')
cosa: Due documenti uguali nel significato possono differire nel testo (ordine degli attributi, spazi nei tag). La forma canonica C14N li normalizza: se coincidono, i documenti sono equivalenti.
cerca: confrontare diff uguali equivalenti c14n canonical canonicalizzazione xml ordine attributi lxml test
livello: avanzato
vedi: xml.py-lxml-parse

```python
from lxml import etree

a = etree.fromstring('<c id="1" nome="Anna"><t>333</t></c>')
b = etree.fromstring('<c nome="Anna"  id="1"><t>333</t></c>')
print(etree.tostring(a) == etree.tostring(b))
print(etree.tostring(a, method='c14n') == etree.tostring(b, method='c14n'))
```

```uscita
False
True
```

## Rinominare tutti gli elementi con un certo nome {#ricetta-rinomina}
sintassi: for el in albero.iter('vecchio'): el.tag = 'nuovo'
cosa: Il nome di un elemento è la proprietà `tag`, che si può riassegnare. Con `iter` si cambiano in un colpo tutti gli elementi con quel nome, a qualunque profondità.
cerca: rinominare cambiare nome tag elemento rename iter renaming xml tutti gli elementi
livello: base
vedi: xml.py-et-modifica

Gli attributi si rinominano diversamente: leggi il valore con `get`, aggiungilo con `set` e togli il vecchio con `del el.attrib['vecchio']`.

```python
import xml.etree.ElementTree as ET

albero = ET.parse('rubrica.xml')
for el in albero.iter('citta'):
    el.tag = 'localita'
print(len(albero.findall('.//localita')), len(albero.findall('.//citta')))
```

```uscita
7 0
```

## Generare una tabella HTML dai contatti {#ricetta-in-html}
sintassi: html.escape(testo) · ''.join(righe)
cosa: Costruisce righe di tabella HTML dai contatti. Ogni testo passa da `html.escape`, che protegge `<`, `&` e le virgolette: senza, un nome come «Tom & Jerry» romperebbe la pagina.
cerca: xml in html tabella table escape generare pagina html.escape convertire rubrica senza
livello: base
vedi: xml.py-lxml-xslt, xml.sicurezza-escape

Per trasformazioni più grandi conviene un XSLT.

```python
from html import escape
import xml.etree.ElementTree as ET

radice = ET.parse('rubrica.xml').getroot()
righe = [
    f'<tr><td>{escape(c.findtext("nome"))}</td><td>{escape(c.findtext("citta", default="-"))}</td></tr>'
    for c in radice.iter('contatto')
]
html = '<table>' + ''.join(righe) + '</table>'
print(righe[0])
print(html.count('<tr>'))
```

```uscita
<tr><td>Anna</td><td>Roma</td></tr>
8
```

## Aggiornare tutti gli elementi e salvare in C# {#ricetta-aggiorna-cs}
sintassi: foreach (var c in doc.Descendants("contatto")) c.SetElementValue(…)
cosa: Un ciclo su tutti i contatti aggiunge un campo e ne riempie uno mancante, poi salva il file. `SetElementValue` crea l’elemento se non c’è, quindi la stessa riga serve per inserire e per aggiornare.
cerca: aggiornare modificare tutti elementi SetElementValue foreach XDocument Save campo mancante default bulk
livello: base
vedi: xml.cs-xelement-modifica

```csharp
using System.Xml.Linq;

var doc = XDocument.Load("rubrica.xml");
foreach (var c in doc.Descendants("contatto"))
{
    c.SetElementValue("paese", "Italia");
    if ((string?)c.Element("citta") is null) c.SetElementValue("citta", "n.d.");
}
doc.Save("aggiornata.xml");
Console.WriteLine(doc.Descendants("paese").Count());
Console.WriteLine(doc.Descendants("contatto").Single(c => (int)c.Attribute("id")! == 5).Element("citta")!.Value);
```

```uscita
8
n.d.
```

## Trovare un telefono con XPath in Node {#ricetta-telefono-node}
sintassi: xpath.parse(espressione).select1({ node, variables })
cosa: Una funzione che cerca un contatto per nome e cognome passando i valori come variabili XPath, non incollati nel testo dell’espressione. Restituisce il telefono o un messaggio se non c’è.
cerca: xpath variabili cercare contatto telefono nome cognome select1 parse xmldom node funzione
livello: avanzato
vedi: xml.js-xmldom-xpath, xml.py-lxml-xpath-variabili

```js
import { readFileSync } from 'node:fs'
import { DOMParser } from '@xmldom/xmldom'
import xpath from 'xpath'

const doc = new DOMParser().parseFromString(readFileSync('rubrica.xml', 'utf8'), 'text/xml')
const espressione = xpath.parse('//contatto[nome=$n and cognome=$c]/telefono/text()')

function telefono(nome, cognome) {
  const trovato = espressione.select1({ node: doc, variables: { n: nome, c: cognome } })
  return trovato?.nodeValue ?? 'non trovato'
}
console.log(telefono('Marco', 'Conti'), telefono('Mario', 'Rossi'))
```

```uscita
333 000 0102 non trovato
```
