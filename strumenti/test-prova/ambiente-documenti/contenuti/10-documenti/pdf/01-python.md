---
argomento: python
titolo: PDF in Python
---

## pypdf legge il testo {#c-pypdf-testo}
cosa: Legge la seconda pagina del PDF campione.
cerca: pypdf testo

```python
from pypdf import PdfReader

r = PdfReader('rubrica.pdf')
print(len(r.pages), r.metadata.title)
print(r.pages[0].extract_text().splitlines()[0])
```

## pdfplumber legge la tabella {#c-pdfplumber}
cosa: Estrae la tabella della seconda pagina.
cerca: pdfplumber tabella

```python
import pdfplumber

with pdfplumber.open('rubrica.pdf') as pdf:
    tabella = pdf.pages[1].extract_table()
print(len(tabella), tabella[0], tabella[1][:2])
```

## reportlab crea un PDF {#c-reportlab}
cosa: Crea un PDF e lo rilegge.
cerca: reportlab crea

```python
from reportlab.pdfgen import canvas
from pypdf import PdfReader

c = canvas.Canvas('nuovo.pdf')
c.drawString(72, 750, 'Ciao dal PDF')
c.save()
print(PdfReader('nuovo.pdf').pages[0].extract_text())
```

## fpdf2 crea un PDF {#c-fpdf2}
cosa: Crea un PDF con fpdf2.
cerca: fpdf2 crea

```python
from fpdf import FPDF

pdf = FPDF()
pdf.add_page()
pdf.set_font('Helvetica', size=14)
pdf.cell(text='Rubrica con fpdf2')
pdf.output('f.pdf')
print(len(open('f.pdf', 'rb').read()) > 500)
```

## pypdf cifra {#c-pypdf-cifra}
cosa: Cifra con AES-256.
cerca: pypdf cifra password

```python
from pypdf import PdfReader, PdfWriter

w = PdfWriter(clone_from='rubrica.pdf')
w.encrypt('segreto', algorithm='AES-256')
with open('cifrato.pdf', 'wb') as f:
    w.write(f)
r = PdfReader('cifrato.pdf')
print(r.is_encrypted, r.decrypt('segreto') != 0, len(r.pages))
```

## pypdf legge i campi del modulo {#c-pypdf-moduli}
cosa: Compila un modulo.
cerca: pypdf modulo campi

```python
from pypdf import PdfReader, PdfWriter

r = PdfReader('modulo.pdf')
print(sorted(r.get_fields()))
w = PdfWriter(clone_from=r)
w.update_page_form_field_values(w.pages[0], {'nome': 'Anna', 'cognome': 'Bianchi'})
with open('compilato.pdf', 'wb') as f:
    w.write(f)
print(PdfReader('compilato.pdf').get_fields()['nome'].get('/V'))
```
