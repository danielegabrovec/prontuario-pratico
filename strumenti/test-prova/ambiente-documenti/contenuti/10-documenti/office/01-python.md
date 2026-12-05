---
argomento: 01-python
titolo: Prova 01-python
---

## python-docx {#c-docx}
cosa: Legge.
cerca: docx

```python
from docx import Document

d = Document('rubrica.docx')
print(d.paragraphs[0].text, len(d.tables[0].rows))
```

## python-pptx {#c-pptx}
cosa: Legge.
cerca: pptx

```python
from pptx import Presentation

p = Presentation('presentazione.pptx')
print([s.shapes.title.text for s in p.slides])
```
