---
argomento: conversioni-trappole
titolo: Conversioni e trappole
intro: Convertire in PDF con LibreOffice, aggiornare i campi e riconoscere gli errori più comuni di python-docx.
---

## Convertire Word o PowerPoint in PDF {#pdf-libreoffice}
sintassi: soffice --headless --convert-to pdf --outdir cartella file.docx
cosa: Le librerie di questo catalogo non disegnano le pagine: per ottenere un PDF si usa LibreOffice da riga di comando. Funziona uguale per `.docx`, `.pptx`, `.xlsx` e `.odt`.
cerca: soffice libreoffice headless convert-to pdf esportare pdf stampare docx pptx conversione
concetto: documento.docx-pdf
livello: medio
prova: doc
vedi: pdf.sh-libreoffice-pdf, office.py-office-pdf-libreoffice

Su Windows l’eseguibile è `C:\Program Files\LibreOffice\program\soffice.exe`; se LibreOffice è già aperto, chiudilo oppure aggiungi `-env:UserInstallation=file:///tmp/lo`.

```bash
soffice --headless --convert-to pdf --outdir pdf rubrica.docx presentazione.pptx
ls pdf
```

## Convertire in PDF da Python {#py-office-pdf-libreoffice}
sintassi: subprocess.run([soffice, '--headless', '--convert-to', 'pdf', …], check=True)
cosa: Chiama LibreOffice con `subprocess` e controlla l’errore. Il PDF ha lo stesso nome del file, con estensione `.pdf`, nella cartella di uscita.
cerca: subprocess soffice libreoffice convertire pdf automatizzare docx python which shutil
concetto: documento.docx-pdf
livello: medio
vedi: office.pdf-libreoffice
prova: doc

```python
import shutil
import subprocess
from pathlib import Path

def converti_in_pdf(percorso, cartella='pdf'):
    soffice = shutil.which('soffice') or shutil.which('libreoffice')
    subprocess.run([soffice, '--headless', '--convert-to', 'pdf', '--outdir', cartella, percorso], check=True)
    return Path(cartella) / (Path(percorso).stem + '.pdf')

print(converti_in_pdf('rubrica.docx'))
```

## Aggiornare indice e numeri di pagina {#py-docx-aggiorna-campi}
sintassi: <w:updateFields w:val="true"/> in doc.settings
cosa: Indici, numeri di pagina e riferimenti sono campi che solo Word sa calcolare. Con `updateFields` Word chiede di aggiornarli all’apertura del file.
cerca: updateFields campi field indice sommario TOC aggiornare numeri pagina settings Word chiede
livello: avanzato

L’indice stesso è un campo `TOC` da inserire a mano nell’XML: il codice lo prepara, Word lo riempie.

```python
from docx import Document
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

doc = Document()
doc.add_heading('Contatti', level=1)
aggiorna = OxmlElement('w:updateFields')
aggiorna.set(qn('w:val'), 'true')
doc.settings.element.append(aggiorna)
print('updateFields' in doc.settings.element.xml)
```

```uscita
True
```

## Errore «no style with name» {#py-docx-stile-inesistente}
sintassi: KeyError: "no style with name 'Titolo 1'"
cosa: python-docx cerca lo stile per il suo nome interno, che nel modello di base è inglese: «Heading 1», non «Titolo 1». Elenca gli stili del documento per vedere come si chiamano.
cerca: KeyError no style with name inesistente Heading Titolo italiano errore
livello: base
vedi: office.py-docx-titolo

```python
from docx import Document

doc = Document()
try:
    doc.add_paragraph('Capitolo', style='Titolo 1')
except KeyError as errore:
    print(errore)
print([s.name for s in doc.styles if s.name.startswith('Heading')][:3])
```

```uscita
"no style with name 'Titolo 1'"
['Heading 1', 'Heading 2', 'Heading 3']
```

## Errore con un vecchio file .doc {#py-docx-doc-vecchio}
sintassi: PackageNotFoundError: Package not found at 'file.doc'
cosa: python-docx apre solo i `.docx`, che sono archivi ZIP. Un vecchio `.doc` (formato binario) dà `PackageNotFoundError`: convertilo prima in `.docx` con LibreOffice (`--convert-to docx`).
cerca: PackageNotFoundError Package not found doc vecchio binario word 97 errore apertura
livello: base

```python
from docx import Document
from docx.opc.exceptions import PackageNotFoundError

with open('vecchio.doc', 'wb') as file:
    file.write(b'\xd0\xcf\x11\xe0')
try:
    Document('vecchio.doc')
except PackageNotFoundError as errore:
    print('non è un .docx:', errore)
```

```uscita
non è un .docx: Package not found at 'vecchio.doc'
```
