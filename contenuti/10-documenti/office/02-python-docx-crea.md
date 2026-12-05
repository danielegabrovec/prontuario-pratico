---
argomento: python-docx-crea
titolo: Word con Python: creare e formattare
intro: Creare un documento .docx con python-docx: titoli, testo, tabelle, immagini, pagina, intestazioni e stili.
---

## Creare un documento Word {#py-docx-crea}
sintassi: Document() · doc.add_paragraph(testo) · doc.save('file.docx')
cosa: `Document()` crea un documento vuoto con i modelli di stile di Word; `save` lo scrive su disco.
cerca: python-docx Document save nuovo file word docx scrivere pip
concetto: documento.docx-crea
livello: base
vedi: office.py-docx-apri, office.js-docx-crea, office.cs-word-crea, office.java-xwpf-crea

Installa la libreria con `pip install python-docx`, ma si importa come `docx`.

```python
from docx import Document

doc = Document()
doc.add_paragraph('Ciao dal Prontuario')
doc.save('saluto.docx')
print(len(Document('saluto.docx').paragraphs))
```

```uscita
1
```

## Aggiungere un titolo {#py-docx-titolo}
sintassi: doc.add_heading(testo, level=1)
cosa: Aggiunge un paragrafo con lo stile titolo. `level=0` è il titolo del documento (stile Title), da 1 a 9 i titoli numerati.
cerca: add_heading heading title stile titolo capitolo livello
concetto: documento.docx-titolo
livello: base
vedi: office.js-docx-titolo, office.cs-word-titolo, office.java-xwpf-titolo

```python
from docx import Document

doc = Document()
titolo = doc.add_heading('Rubrica', level=0)
sezione = doc.add_heading('Contatti', level=1)
print(titolo.style.name, '|', sezione.style.name)
```

```uscita
Title | Heading 1
```

## Aggiungere un paragrafo {#py-docx-paragrafo}
sintassi: p = doc.add_paragraph(testo, style=None) · p.add_run(testo)
cosa: Ogni paragrafo è fatto di «run», pezzi di testo con lo stesso formato. `add_run` accoda altro testo allo stesso paragrafo.
cerca: add_paragraph run testo riga capoverso aggiungere accodare
concetto: documento.docx-paragrafo
livello: base
vedi: office.py-docx-run-formato, office.js-docx-paragrafo, office.cs-word-formato

```python
from docx import Document

doc = Document()
p = doc.add_paragraph('Anna Bianchi lavora a Roma.')
p.add_run(' Telefono: 333 000 0101.')
print(p.text)
```

```uscita
Anna Bianchi lavora a Roma. Telefono: 333 000 0101.
```

## Grassetto, corsivo e sottolineato {#py-docx-run-formato}
sintassi: run.bold = True · run.italic = True · run.underline = True
cosa: Il formato si imposta sul `run`, non sul paragrafo. Il valore `None` significa «eredita dallo stile».
cerca: bold italic underline grassetto corsivo sottolineato run font formato carattere
concetto: documento.docx-formato-testo
livello: base
vedi: office.py-docx-font, office.js-docx-formato, office.cs-word-formato

```python
from docx import Document

doc = Document()
p = doc.add_paragraph('Nome: ')
run = p.add_run('Anna Bianchi')
run.bold = True
run.italic = True
run.underline = True
print([(r.text, r.bold) for r in p.runs])
```

```uscita
[('Nome: ', None), ('Anna Bianchi', True)]
```

## Carattere, dimensione e colore {#py-docx-font}
sintassi: run.font.name · run.font.size = Pt(12) · run.font.color.rgb = RGBColor(r, g, b)
cosa: `font` espone nome, dimensione, colore, apice, pedice e evidenziatore. Le misure si danno con `Pt`, `Cm` o `Inches` di `docx.shared`.
cerca: Pt RGBColor font name size color colore dimensione carattere Arial
concetto: documento.docx-formato-testo
livello: base
vedi: office.py-docx-run-formato

```python
from docx import Document
from docx.shared import Pt, RGBColor

doc = Document()
run = doc.add_paragraph().add_run('Attenzione')
run.font.name = 'Arial'
run.font.size = Pt(18)
run.font.color.rgb = RGBColor(0xC0, 0x00, 0x00)
print(run.font.size.pt, run.font.color.rgb)
```

```uscita
18.0 C00000
```

## Evidenziare, apice e pedice {#py-docx-evidenzia}
sintassi: run.font.highlight_color = WD_COLOR_INDEX.YELLOW · run.font.superscript = True
cosa: L’evidenziatore usa i colori fissi di `WD_COLOR_INDEX`, non un RGB libero. Per un fondo di colore qualsiasi serve la sfumatura (`w:shd`) del run.
cerca: highlight evidenziatore marker superscript subscript apice pedice WD_COLOR_INDEX
livello: medio

```python
from docx import Document
from docx.enum.text import WD_COLOR_INDEX

doc = Document()
p = doc.add_paragraph('H')
p.add_run('2').font.subscript = True
p.add_run('O evidenziata').font.highlight_color = WD_COLOR_INDEX.YELLOW
print([r.font.subscript for r in p.runs], p.runs[2].font.highlight_color.name)
```

```uscita
[None, True, None] YELLOW
```

## Allineare un paragrafo {#py-docx-allinea}
sintassi: p.alignment = WD_ALIGN_PARAGRAPH.CENTER
cosa: `LEFT`, `CENTER`, `RIGHT` e `JUSTIFY` stanno in `WD_ALIGN_PARAGRAPH`. Vale per tutto il paragrafo.
cerca: alignment allineamento centrato destra sinistra giustificato WD_ALIGN_PARAGRAPH center
concetto: documento.docx-allinea
livello: base
vedi: office.js-docx-allinea, office.cs-word-allinea

```python
from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH

doc = Document()
p = doc.add_paragraph('Rubrica 2027')
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
print(p.alignment)
```

```uscita
CENTER (1)
```

## Spaziatura e rientri {#py-docx-spaziatura}
sintassi: p.paragraph_format.space_after = Pt(6) · .left_indent = Cm(1) · .line_spacing = 1.5
cosa: `paragraph_format` regola spazio prima e dopo, interlinea e rientri. L’interlinea è un numero (1.5 volte) o una lunghezza fissa.
cerca: paragraph_format space_before space_after line_spacing left_indent first_line_indent interlinea rientro margine
concetto: documento.docx-allinea
livello: medio

```python
from docx import Document
from docx.shared import Cm, Pt

doc = Document()
p = doc.add_paragraph('Testo con rientro e più respiro.')
p.paragraph_format.space_after = Pt(12)
p.paragraph_format.left_indent = Cm(1)
p.paragraph_format.line_spacing = 1.5
print(p.paragraph_format.space_after.pt, round(p.paragraph_format.left_indent.cm, 1))
```

```uscita
12.0 1.0
```

## Andare a capo senza nuovo paragrafo {#py-docx-a-capo}
sintassi: run.add_break() · run.add_tab() · "\n" dentro add_run
cosa: Un `\n` nel testo di un run diventa un ritorno a capo dentro lo stesso paragrafo; `\t` diventa una tabulazione.
cerca: break newline a capo riga tab tabulazione add_break interruzione di riga
livello: medio

```python
from docx import Document

doc = Document()
p = doc.add_paragraph()
p.add_run('Anna Bianchi\nVia Roma 1\tRoma')
print(p.text.splitlines())
```

```uscita
['Anna Bianchi', 'Via Roma 1\tRoma']
```

## Elenco puntato e numerato {#py-docx-elenco}
sintassi: doc.add_paragraph(testo, style='List Bullet') · style='List Number'
cosa: Gli elenchi sono paragrafi con stile `List Bullet` o `List Number`; per i livelli annidati usa `List Bullet 2` e `List Bullet 3`.
cerca: lista elenco puntato numerato bullet List Bullet List Number punti
concetto: documento.docx-elenco
livello: base
vedi: office.js-docx-elenco, office.cs-word-elenco

La numerazione di `List Number` continua da un elenco all’altro: per ripartire da 1 serve lavorare sull’XML di numerazione.

```python
from docx import Document

doc = Document()
for gruppo in ('Famiglia', 'Amici', 'Lavoro'):
    doc.add_paragraph(gruppo, style='List Bullet')
doc.add_paragraph('Chiama Anna', style='List Number')
print([p.style.name for p in doc.paragraphs])
```

```uscita
['List Bullet', 'List Bullet', 'List Bullet', 'List Number']
```

## Creare una tabella {#py-docx-tabella}
sintassi: tabella = doc.add_table(rows=2, cols=3) · tabella.style = 'Table Grid'
cosa: Crea una tabella vuota; si accede alle celle con `tabella.cell(riga, colonna)`. `Table Grid` aggiunge i bordi.
cerca: add_table table cell celle righe colonne bordi Table Grid griglia
concetto: documento.docx-tabella
livello: base
vedi: office.py-docx-tabella-dati, office.js-docx-tabella, office.cs-word-tabella, office.java-xwpf-tabella

Senza `style` la tabella non ha bordi visibili.

```python
from docx import Document

doc = Document()
tabella = doc.add_table(rows=2, cols=2)
tabella.style = 'Table Grid'
tabella.cell(0, 0).text = 'Nome'
tabella.cell(0, 1).text = 'Città'
print(len(tabella.rows), len(tabella.columns))
```

```uscita
2 2
```

## Riempire una tabella con i dati {#py-docx-tabella-dati}
sintassi: riga = tabella.add_row().cells · riga[0].text = valore
cosa: Crea la riga di intestazione, poi aggiungi una riga per ogni record con `add_row`. Le celle contengono solo testo: converti i numeri con `str`.
cerca: add_row ciclo for righe dati intestazione tabella elenco contatti riempire
concetto: documento.docx-tabella
livello: base
vedi: office.py-docx-tabella

```python
from docx import Document

contatti = [('Anna Bianchi', 'Roma'), ('Marco Conti', 'Milano')]
doc = Document()
tabella = doc.add_table(rows=1, cols=2, style='Table Grid')
tabella.rows[0].cells[0].text, tabella.rows[0].cells[1].text = 'Nome', 'Città'
for nome, citta in contatti:
    riga = tabella.add_row().cells
    riga[0].text, riga[1].text = nome, citta
print(len(tabella.rows))
```

```uscita
3
```

## Unire due celle {#py-docx-celle-unisci}
sintassi: cella_a.merge(cella_b)
cosa: `merge` unisce l’area rettangolare tra le due celle e restituisce la cella risultante. Il testo delle celle unite si somma.
cerca: merge celle unire colspan rowspan cella unita span tabella
livello: medio

```python
from docx import Document

doc = Document()
tabella = doc.add_table(rows=2, cols=3, style='Table Grid')
titolo = tabella.cell(0, 0).merge(tabella.cell(0, 2))
titolo.text = 'Chiamate di maggio'
print(len(tabella.rows[0].cells), titolo.text)
```

```uscita
3 Chiamate di maggio
```

## Colorare lo sfondo di una cella {#py-docx-cella-sfondo}
sintassi: cella._tc.get_or_add_tcPr().append(shd)
cosa: python-docx non ha una proprietà per lo sfondo: si aggiunge l’elemento XML `w:shd` con l’attributo `fill` in esadecimale.
cerca: shading shd sfondo cella colore fill background colorare OxmlElement
livello: avanzato

```python
from docx import Document
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

cella = Document().add_table(rows=1, cols=1).cell(0, 0)
cella.text = 'Gruppo'
sfondo = OxmlElement('w:shd')
sfondo.set(qn('w:val'), 'clear')
sfondo.set(qn('w:fill'), 'D9E2F3')
cella._tc.get_or_add_tcPr().append(sfondo)
print('D9E2F3' in cella._tc.xml)
```

```uscita
True
```

## Larghezza delle colonne {#py-docx-tabella-larghezza}
sintassi: tabella.autofit = False · cella.width = Cm(4)
cosa: Word legge la larghezza dalle celle, non dalle colonne: imposta `width` su ogni cella della colonna.
cerca: larghezza colonna width autofit dimensione cella tabella Cm
livello: medio

```python
from docx import Document
from docx.shared import Cm

tabella = Document().add_table(rows=2, cols=2)
tabella.autofit = False
for riga in tabella.rows:
    riga.cells[0].width = Cm(3)
    riga.cells[1].width = Cm(8)
print(round(tabella.cell(1, 1).width.cm, 1))
```

```uscita
8.0
```

## Inserire un’immagine {#py-docx-immagine}
sintassi: doc.add_picture('file.png', width=Cm(4))
cosa: Aggiunge l’immagine in un nuovo paragrafo. Dai solo `width` o solo `height`: l’altra misura segue le proporzioni.
cerca: add_picture immagine foto png jpg logo inserire larghezza width inline_shapes
concetto: documento.docx-immagine
livello: base
vedi: office.js-docx-immagine, office.cs-word-immagine, office.java-xwpf-immagine

```python
from docx import Document
from docx.shared import Cm

doc = Document()
doc.add_picture('logo.png', width=Cm(4))
figura = doc.inline_shapes[0]
print(round(figura.width.cm), round(figura.height.cm))
```

```uscita
4 4
```

## Inserire un’immagine da memoria {#py-docx-immagine-memoria}
sintassi: doc.add_picture(io.BytesIO(byte), width=...)
cosa: `add_picture` accetta anche un oggetto file: utile per grafici o QR creati al volo, senza salvarli su disco.
cerca: BytesIO immagine memoria stream grafico matplotlib byte picture
livello: medio

```python
import io

from docx import Document
from docx.shared import Cm
from PIL import Image

buffer = io.BytesIO()
Image.new('RGB', (200, 100), 'navy').save(buffer, format='PNG')
doc = Document()
doc.add_picture(buffer, width=Cm(5))
print(len(doc.inline_shapes))
```

```uscita
1
```

## Interruzione di pagina {#py-docx-interruzione-pagina}
sintassi: doc.add_page_break()
cosa: Inserisce un’interruzione e il testo seguente parte dalla pagina nuova. Per far partire un titolo su pagina nuova usa `paragraph_format.page_break_before = True`.
cerca: page break pagina nuova nuova pagina salto pagina page_break_before
concetto: documento.docx-interruzione
livello: base
vedi: office.js-docx-interruzione, office.cs-word-interruzione

```python
from docx import Document

doc = Document()
doc.add_paragraph('Prima pagina')
doc.add_page_break()
doc.add_heading('Seconda pagina', level=1).paragraph_format.page_break_before = True
print(len(doc.paragraphs))
```

```uscita
3
```

## Margini e orientamento della pagina {#py-docx-margini}
sintassi: sezione = doc.sections[0] · sezione.left_margin = Cm(2) · sezione.orientation
cosa: Le impostazioni di pagina stanno nella sezione. Per l’orizzontale cambia `orientation` e scambia anche larghezza e altezza.
cerca: margin margini orientation landscape orizzontale verticale A4 section pagina formato page_width
concetto: documento.docx-margini
livello: medio
vedi: office.cs-word-margini

Il modello predefinito è formato Letter: per A4 imposta `page_width = Cm(21)` e `page_height = Cm(29.7)`.

```python
from docx import Document
from docx.enum.section import WD_ORIENT
from docx.shared import Cm

sezione = Document().sections[0]
sezione.page_width, sezione.page_height = Cm(29.7), Cm(21)
sezione.orientation = WD_ORIENT.LANDSCAPE
sezione.left_margin = sezione.right_margin = Cm(2)
print(sezione.orientation, round(sezione.page_width.cm, 1))
```

```uscita
LANDSCAPE (1) 29.7
```

## Intestazione e piè di pagina {#py-docx-intestazione}
sintassi: sezione.header.paragraphs[0].text · sezione.footer.add_paragraph(testo)
cosa: Ogni sezione ha `header` e `footer` già con un paragrafo vuoto: scrivi lì dentro. Con `different_first_page_header_footer = True` la prima pagina ne ha di propri.
cerca: header footer intestazione piè di pagina pie di pagina testata sezione
concetto: documento.docx-intestazione
livello: base
vedi: office.py-docx-numero-pagina, office.cs-word-intestazione

```python
from docx import Document

doc = Document()
sezione = doc.sections[0]
sezione.header.paragraphs[0].text = 'Rubrica del Prontuario'
sezione.footer.paragraphs[0].text = 'Documento riservato'
print(sezione.header.paragraphs[0].text)
```

```uscita
Rubrica del Prontuario
```

## Numero di pagina nel piè {#py-docx-numero-pagina}
sintassi: campo = OxmlElement('w:fldSimple') · campo.set(qn('w:instr'), 'PAGE')
cosa: Il numero di pagina è un campo di Word: python-docx non ha un metodo, quindi si aggiunge l’elemento XML `w:fldSimple`. Word lo aggiorna all’apertura.
cerca: PAGE numero pagina campo field fldSimple NUMPAGES pagina di footer numerazione
livello: avanzato

```python
from docx import Document
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

p = Document().sections[0].footer.paragraphs[0]
p.add_run('Pagina ')
campo = OxmlElement('w:fldSimple')
campo.set(qn('w:instr'), 'PAGE')
p._p.append(campo)
print('PAGE' in p._p.xml)
```

```uscita
True
```

## Definire uno stile di paragrafo {#py-docx-stile-nuovo}
sintassi: doc.styles.add_style('Nome', WD_STYLE_TYPE.PARAGRAPH)
cosa: Uno stile definito una volta si applica a molti paragrafi con `style='Nome'`. Parti da `base_style` per ereditare il resto.
cerca: add_style styles stile personalizzato custom style base_style WD_STYLE_TYPE formato riusabile
concetto: documento.docx-stile
livello: medio
vedi: office.py-docx-stile-normale, office.cs-word-stile

```python
from docx import Document
from docx.enum.style import WD_STYLE_TYPE
from docx.shared import RGBColor

doc = Document()
stile = doc.styles.add_style('Avviso', WD_STYLE_TYPE.PARAGRAPH)
stile.base_style = doc.styles['Normal']
stile.font.bold = True
stile.font.color.rgb = RGBColor(0xC0, 0x00, 0x00)
print(doc.add_paragraph('Chiudi la porta', style='Avviso').style.name)
```

```uscita
Avviso
```

## Cambiare il carattere di tutto il documento {#py-docx-stile-normale}
sintassi: doc.styles['Normal'].font.name = 'Calibri' · .font.size = Pt(11)
cosa: Lo stile `Normal` è la base di quasi tutti gli altri: cambiarlo cambia il testo dell’intero documento.
cerca: Normal stile base font predefinito carattere dimensione tutto il documento eastAsia
livello: medio

Per i caratteri non latini Word guarda un altro attributo, `w:eastAsia`, che python-docx non imposta da solo.

```python
from docx import Document
from docx.shared import Pt

doc = Document()
normale = doc.styles['Normal']
normale.font.name = 'Arial'
normale.font.size = Pt(11)
doc.add_paragraph('Testo in Arial')
print(normale.font.name, normale.font.size.pt)
```

```uscita
Arial 11.0
```

## Inserire un collegamento ipertestuale {#py-docx-collegamento}
sintassi: doc.part.relate_to(url, RT.HYPERLINK, is_external=True)
cosa: python-docx non ha un metodo per i collegamenti: registra l’indirizzo con `relate_to` e costruisci l’elemento `w:hyperlink` con l’id restituito.
cerca: hyperlink link url collegamento ipertestuale relate_to RT.HYPERLINK indirizzo web
concetto: documento.docx-collegamento
livello: avanzato

```python
from docx import Document
from docx.opc.constants import RELATIONSHIP_TYPE as RT
from docx.oxml import parse_xml
from docx.oxml.ns import nsdecls

doc = Document()
p = doc.add_paragraph('Sito: ')
rid = doc.part.relate_to('https://example.com', RT.HYPERLINK, is_external=True)
xml = f'<w:hyperlink {nsdecls("w", "r")} r:id="{rid}"><w:r><w:t>example.com</w:t></w:r></w:hyperlink>'
p._p.append(parse_xml(xml))
print(p.text)
```

```uscita
Sito: example.com
```

## Proprietà del documento {#py-docx-proprieta}
sintassi: doc.core_properties.title · .author · .subject · .keywords
cosa: Titolo, autore e parole chiave che Word mostra nelle proprietà del file. Si leggono e si scrivono come attributi.
cerca: core_properties metadati autore titolo author keywords subject created proprietà file
concetto: documento.docx-proprieta
livello: base
vedi: office.py-docx-proprieta-leggi

```python
from docx import Document

doc = Document()
doc.core_properties.title = 'Rubrica'
doc.core_properties.author = 'Prontuario Pratico'
doc.core_properties.keywords = 'rubrica, contatti'
print(doc.core_properties.title, '-', doc.core_properties.author)
```

```uscita
Rubrica - Prontuario Pratico
```

## Salvare in memoria invece che su disco {#py-docx-salva-memoria}
sintassi: doc.save(flusso) · io.BytesIO()
cosa: `save` accetta un percorso o un oggetto file. Con `BytesIO` ottieni i byte del `.docx`, per esempio per una risposta web o un allegato.
cerca: BytesIO stream byte salvare memoria download risposta flask fastapi allegato getvalue
livello: medio

```python
import io

from docx import Document

doc = Document()
doc.add_paragraph('In memoria')
flusso = io.BytesIO()
doc.save(flusso)
print(flusso.getvalue()[:2], len(flusso.getvalue()) > 1000)
```

```uscita
b'PK' True
```
