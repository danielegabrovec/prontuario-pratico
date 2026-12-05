---
argomento: 01-python
titolo: Prova 01-python
---

## lxml xsd {#c-lxml-xsd}
cosa: Valida e trasforma.
cerca: lxml

```python
from lxml import etree

doc = etree.parse('rubrica.xml')
schema = etree.XMLSchema(etree.parse('rubrica.xsd'))
print(schema.validate(doc), len(doc.xpath('//contatto[@preferito="true"]')))
html = etree.XSLT(etree.parse('trasforma.xsl'))(doc)
print(str(html)[:30].replace('\n', ' '))
```

## defusedxml {#c-defused}
cosa: Sicurezza.
cerca: defusedxml

```python
import defusedxml.ElementTree as ET

radice = ET.parse('rubrica.xml').getroot()
print(radice.tag, len(radice.findall('./contatti/contatto')))
```
