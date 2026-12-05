---
argomento: 01-python
titolo: Prova 01-python
---

## markdown e bs4 {#c-md}
cosa: Varie.
cerca: markdown

```python
import markdown
from bs4 import BeautifulSoup
from markdownify import markdownify

html = markdown.markdown(open('nota.md', encoding='utf-8').read().split('---')[2])
print(html[:20])
soup = BeautifulSoup(open('pagina.html', encoding='utf-8'), 'lxml')
print(len(soup.select('#contatti tbody tr')))
print(markdownify('<b>x</b>'))
```

## ics vcf qr msgpack {#c-formati}
cosa: Varie.
cerca: ics

```python
import msgpack
import qrcode
import vobject
from icalendar import Calendar

cal = Calendar.from_ical(open('eventi.ics', 'rb').read())
print(len(list(cal.walk('VEVENT'))))
print(len(list(vobject.readComponents(open('contatti.vcf', encoding='utf-8').read()))))
qrcode.make('ciao').save('qr.png')
print(msgpack.unpackb(msgpack.packb({'a': 1})))
```
