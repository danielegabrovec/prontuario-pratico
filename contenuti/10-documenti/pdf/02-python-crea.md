---
argomento: python-crea
titolo: Creare PDF con Python (reportlab e fpdf2)
intro: reportlab disegna sul canvas o compone la pagina con Platypus; fpdf2 è più semplice per documenti lineari. I file creati si riaprono con pypdf per controllarli.
---

## Cambiare font, dimensione e colore con reportlab {#py-rl-font}
sintassi: c.setFont(nome, punti) · c.setFillColorRGB(r, g, b)
cosa: Il canvas di reportlab ha uno stato: font e colore restano quelli impostati finché non li cambi. I colori vanno da 0 a 1.
cerca: reportlab canvas setFont Helvetica-Bold setFillColorRGB colore testo dimensione grassetto
concetto: documento.pdf-testo-aggiungi
livello: base
vedi: pdf.r-py-reportlab, pdf.py-fpdf-font

I font di base sono Helvetica, Times-Roman e Courier, ognuno con Bold e Oblique/Italic.

```python
from pypdf import PdfReader
from reportlab.pdfgen import canvas

c = canvas.Canvas('font.pdf')
c.setFont('Helvetica-Bold', 20)
c.setFillColorRGB(0.1, 0.3, 0.6)
c.drawString(72, 760, 'Titolo in blu')
c.setFont('Times-Roman', 12)
c.setFillColorRGB(0, 0, 0)
c.drawString(72, 735, 'Testo normale in Times')
c.save()
print(PdfReader('font.pdf').pages[0].extract_text().splitlines())
```

```uscita
['Titolo in blu', 'Testo normale in Times']
```

## Allineare il testo a destra e al centro {#py-rl-allinea}
sintassi: c.drawRightString(x, y, testo) · c.drawCentredString(x, y, testo)
cosa: `drawString` allinea a sinistra sul punto `x`; `drawRightString` termina sul punto; `drawCentredString` centra il testo sul punto.
cerca: allineare destra centro center right align drawRightString drawCentredString testo posizione
concetto: documento.pdf-testo-aggiungi
livello: base

Un A4 misura 595 × 842 punti: la metà della larghezza è 297,5.

```python
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas

larghezza, altezza = A4
c = canvas.Canvas('allinea.pdf', pagesize=A4)
c.drawString(72, altezza - 72, 'a sinistra')
c.drawCentredString(larghezza / 2, altezza - 100, 'al centro')
c.drawRightString(larghezza - 72, altezza - 128, 'a destra')
c.save()
print(round(larghezza), round(altezza))
```

```uscita
595 842
```

## Disegnare linee e forme con reportlab {#py-rl-forme}
sintassi: c.line(x1, y1, x2, y2) · c.rect(x, y, w, h, stroke, fill)
cosa: `line`, `rect`, `circle` e `roundRect` disegnano con il colore di contorno (`setStrokeColor`) e di riempimento (`setFillColor`) correnti.
cerca: reportlab disegnare linea rettangolo cerchio forme rect circle roundRect line setLineWidth riempimento
concetto: documento.pdf-forme
livello: medio
vedi: pdf.py-fpdf-forme

```python
from reportlab.lib import colors
from reportlab.pdfgen import canvas

c = canvas.Canvas('forme.pdf')
c.setLineWidth(2)
c.setStrokeColor(colors.darkblue)
c.line(72, 700, 300, 700)
c.setFillColor(colors.lightyellow)
c.rect(72, 600, 200, 60, stroke=1, fill=1)
c.circle(400, 630, 30, stroke=1, fill=0)
c.roundRect(72, 500, 200, 60, 10)
c.save()
print('creato')
```

```uscita
creato
```

## Inserire un’immagine con reportlab {#py-rl-immagine}
sintassi: c.drawImage(file, x, y, width, height, mask='auto')
cosa: Disegna un PNG o JPEG con l’angolo in basso a sinistra in `(x, y)`. `mask='auto'` rende trasparente lo sfondo trasparente del PNG.
cerca: reportlab drawImage immagine logo png jpg inserire foto trasparenza mask
concetto: documento.pdf-immagine-aggiungi
livello: base
vedi: pdf.py-fpdf-immagine

```python
from pypdf import PdfReader
from reportlab.pdfgen import canvas

c = canvas.Canvas('logo.pdf')
c.drawImage('logo.png', 72, 650, width=120, height=120, mask='auto')
c.drawString(200, 700, 'Il nostro logo')
c.save()
print(len(PdfReader('logo.pdf').pages[0].images))
```

```uscita
1
```

## Creare più pagine {#py-rl-pagine}
sintassi: c.showPage()
cosa: `showPage` chiude la pagina corrente e ne apre una nuova; font e colori tornano ai valori predefiniti. L’ultima pagina si chiude con `save`.
cerca: reportlab showPage nuova pagina più pagine page break canvas pagine multiple
concetto: documento.pdf-pagina-nuova
livello: base

```python
from pypdf import PdfReader
from reportlab.pdfgen import canvas

c = canvas.Canvas('tre.pdf')
for numero in range(1, 4):
    c.drawString(72, 760, f'Pagina numero {numero}')
    c.showPage()
c.save()
print(len(PdfReader('tre.pdf').pages))
```

```uscita
3
```

## Numerare le pagine mentre crei {#py-rl-numeri}
sintassi: c.getPageNumber()
cosa: `getPageNumber` dà il numero della pagina corrente: lo disegni in fondo a ogni pagina prima di `showPage`.
cerca: reportlab numero pagina getPageNumber piè di pagina footer numerazione
concetto: documento.pdf-pagine-numera
livello: base
vedi: pdf.py-numera-pagine

```python
from pypdf import PdfReader
from reportlab.pdfgen import canvas

c = canvas.Canvas('numeri.pdf')
for _ in range(3):
    c.drawCentredString(297, 30, f'Pagina {c.getPageNumber()}')
    c.showPage()
c.save()
print(PdfReader('numeri.pdf').pages[2].extract_text())
```

```uscita
Pagina 3
```

## Scegliere formato e orientamento {#py-rl-formato}
sintassi: Canvas(file, pagesize=landscape(A4))
cosa: `pagesize` accetta A4, A3, letter e così via; `landscape` scambia larghezza e altezza. Con una tupla `(w, h)` definisci un formato libero in punti.
cerca: reportlab pagesize A4 landscape orizzontale verticale portrait formato pagina letter A3
concetto: documento.pdf-formato
livello: medio

```python
from pypdf import PdfReader
from reportlab.lib.pagesizes import A4, landscape
from reportlab.pdfgen import canvas

c = canvas.Canvas('orizzontale.pdf', pagesize=landscape(A4))
c.drawString(72, 500, 'Pagina in orizzontale')
c.save()
pagina = PdfReader('orizzontale.pdf').pages[0]
print(round(float(pagina.mediabox.width)), round(float(pagina.mediabox.height)))
```

```uscita
842 595
```

## Impostare titolo e autore con reportlab {#py-rl-metadati}
sintassi: c.setTitle(testo) · c.setAuthor(testo) · c.setSubject(testo)
cosa: Chiamali prima di `save`: titolo, autore e oggetto compaiono nelle proprietà del documento e il visualizzatore mostra il titolo nella scheda.
cerca: reportlab setTitle setAuthor setSubject metadati proprietà documento keywords setKeywords
concetto: documento.pdf-metadati-scrivi
livello: medio

```python
from pypdf import PdfReader
from reportlab.pdfgen import canvas

c = canvas.Canvas('proprieta.pdf')
c.setTitle('Rubrica 2027')
c.setAuthor('Anna Bianchi')
c.setSubject('Elenco dei contatti')
c.drawString(72, 760, 'Contenuto')
c.save()
print(PdfReader('proprieta.pdf').metadata.title)
```

```uscita
Rubrica 2027
```

## Scrivere accenti, euro e virgolette {#py-rl-accenti}
sintassi: c.drawString(x, y, 'Città, 12 €')
cosa: I font standard (Helvetica, Times, Courier) coprono la codifica Windows: accenti, euro e virgolette tipografiche funzionano. Per altri alfabeti serve un font TrueType registrato.
cerca: accenti caratteri speciali euro unicode utf-8 registerFont TTFont reportlab
concetto: documento.pdf-unicode
livello: base

```python
from pypdf import PdfReader
from reportlab.pdfgen import canvas

c = canvas.Canvas('accenti.pdf')
c.drawString(72, 760, 'Città: Perù, caffè e perché. Prezzo: 12,50 €')
c.save()
print(PdfReader('accenti.pdf').pages[0].extract_text())
```

```uscita
Città: Perù, caffè e perché. Prezzo: 12,50 €
```

## Comporre paragrafi con Platypus {#py-rl-paragrafi}
sintassi: SimpleDocTemplate(file).build([Paragraph(testo, stile), …])
cosa: Platypus impagina da solo: gli elementi («flowable») si mettono in una lista e `build` li dispone andando a capo e cambiando pagina quando serve.
cerca: platypus SimpleDocTemplate Paragraph getSampleStyleSheet build flowable impaginazione testo lungo
concetto: documento.pdf-paragrafi
livello: base

Nel testo dei paragrafi valgono i tag `<b>`, `<i>`, `<u>`, `<br/>` e `<font color="…">`.

```python
from pypdf import PdfReader
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import Paragraph, SimpleDocTemplate

stili = getSampleStyleSheet()
storia = [
    Paragraph('Rubrica', stili['Title']),
    Paragraph('Contiene <b>otto</b> contatti, tra cui <i>Anna Bianchi</i>.', stili['Normal']),
]
SimpleDocTemplate('paragrafi.pdf', pagesize=A4).build(storia)
print(PdfReader('paragrafi.pdf').pages[0].extract_text())
```

```uscita
Rubrica
Contiene otto contatti, tra cui Anna Bianchi.
```

## Definire uno stile di paragrafo {#py-rl-stili}
sintassi: ParagraphStyle(nome, parent=…, fontSize=…, alignment=…)
cosa: `ParagraphStyle` descrive font, dimensione, interlinea (`leading`), allineamento e spazi. Parti da uno stile esistente con `parent`.
cerca: ParagraphStyle stile paragrafo leading interlinea alignment giustificato spaceAfter fontSize reportlab
concetto: documento.pdf-stili
livello: medio

```python
from reportlab.lib.enums import TA_JUSTIFY
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.platypus import Paragraph, SimpleDocTemplate

base = getSampleStyleSheet()['Normal']
corpo = ParagraphStyle('corpo', parent=base, fontSize=11, leading=16,
                       alignment=TA_JUSTIFY, spaceAfter=10)
testo = 'Un testo giustificato lungo abbastanza da andare a capo. ' * 6
SimpleDocTemplate('stile.pdf').build([Paragraph(testo, corpo)])
print(corpo.leading, corpo.fontSize)
```

```uscita
16 11
```

## Disegnare una tabella con reportlab {#py-rl-tabella}
sintassi: Table(righe, colWidths=[…])
cosa: `Table` prende una lista di righe (liste di celle) e la dispone in colonne. Senza `TableStyle` non ha bordi né colori.
cerca: reportlab Table tabella righe colonne colWidths platypus dati rubrica
concetto: documento.pdf-tabella-crea
livello: base
vedi: pdf.py-rl-tabella-stile, pdf.py-fpdf-tabella

```python
from reportlab.platypus import SimpleDocTemplate, Table

righe = [
    ['Nome', 'Cognome', 'Città'],
    ['Anna', 'Bianchi', 'Roma'],
    ['Marco', 'Conti', 'Milano'],
    ['Giulia', 'Amato', 'Torino'],
]
tabella = Table(righe, colWidths=[100, 100, 100])
SimpleDocTemplate('tabella.pdf').build([tabella])
print(len(righe), 'righe')
```

```uscita
4 righe
```

## Colorare e bordare una tabella {#py-rl-tabella-stile}
sintassi: Table(righe, style=TableStyle([(comando, (c1, r1), (c2, r2), …)]))
cosa: Ogni comando indica un’area di celle: `(0, 0)` è la prima, `(-1, -1)` l’ultima. `GRID` disegna i bordi, `BACKGROUND` colora, `ROWBACKGROUNDS` alterna.
cerca: TableStyle GRID BACKGROUND ROWBACKGROUNDS bordo colore righe alternate intestazione tabella reportlab
concetto: documento.pdf-tabella-crea
livello: medio

```python
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle

righe = [['Nome', 'Città'], ['Anna', 'Roma'], ['Marco', 'Milano'], ['Luca', 'Milano']]
stile = TableStyle([
    ('BACKGROUND', (0, 0), (-1, 0), colors.lightblue),
    ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
    ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.whitesmoke]),
    ('ALIGN', (1, 0), (1, -1), 'RIGHT'),
])
SimpleDocTemplate('colori.pdf').build([Table(righe, style=stile)])
print('creato')
```

```uscita
creato
```

## Fare un elenco puntato {#py-rl-elenco}
sintassi: ListFlowable([ListItem(Paragraph(testo, stile)), …], bulletType='bullet')
cosa: `ListFlowable` mette un pallino (o un numero con `bulletType='1'`) davanti a ogni elemento della lista.
cerca: elenco puntato numerato ListFlowable ListItem bullet lista punti reportlab
concetto: documento.pdf-elenco
livello: medio

```python
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import ListFlowable, ListItem, Paragraph, SimpleDocTemplate

normale = getSampleStyleSheet()['Normal']
gruppi = ['Famiglia', 'Amici', 'Lavoro']
elenco = ListFlowable([ListItem(Paragraph(g, normale)) for g in gruppi], bulletType='bullet')
SimpleDocTemplate('elenco.pdf').build([elenco])
print(len(gruppi), 'voci')
```

```uscita
3 voci
```

## Andare a capo e lasciare spazio {#py-rl-interruzione}
sintassi: PageBreak() · Spacer(larghezza, altezza) · KeepTogether([…])
cosa: `PageBreak` inizia una pagina nuova, `Spacer` lascia uno spazio verticale, `KeepTogether` impedisce di spezzare un gruppo di elementi tra due pagine.
cerca: PageBreak Spacer KeepTogether interruzione pagina spazio verticale platypus a capo
concetto: documento.pdf-pagina-nuova
livello: medio

```python
from pypdf import PdfReader
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import PageBreak, Paragraph, SimpleDocTemplate, Spacer

normale = getSampleStyleSheet()['Normal']
storia = [Paragraph('Prima pagina', normale), Spacer(1, 40),
          Paragraph('Ancora in prima pagina', normale), PageBreak(),
          Paragraph('Seconda pagina', normale)]
SimpleDocTemplate('interruzione.pdf').build(storia)
print(len(PdfReader('interruzione.pdf').pages))
```

```uscita
2
```

## Intestazione e piè di pagina con Platypus {#py-rl-intestazione}
sintassi: doc.build(storia, onFirstPage=funzione, onLaterPages=funzione)
cosa: Le due funzioni ricevono il canvas e il documento a ogni pagina: disegni intestazione e piè di pagina e usi `doc.page` per il numero.
cerca: header footer intestazione piè di pagina onFirstPage onLaterPages platypus numero pagina ripetuto
concetto: documento.pdf-intestazione
livello: medio
vedi: pdf.py-fpdf-intestazione

```python
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import PageBreak, Paragraph, SimpleDocTemplate

def cornice(c, doc):
    c.setFont('Helvetica', 9)
    c.drawString(72, 800, 'Rubrica di prova')
    c.drawRightString(523, 30, f'Pagina {doc.page}')

normale = getSampleStyleSheet()['Normal']
storia = [Paragraph('Uno', normale), PageBreak(), Paragraph('Due', normale)]
SimpleDocTemplate('cornice.pdf').build(storia, onFirstPage=cornice, onLaterPages=cornice)
print('creato')
```

```uscita
creato
```

## Aggiungere collegamenti con reportlab {#py-rl-link}
sintassi: Paragraph('<a href="url">testo</a>') · c.linkURL(url, rettangolo)
cosa: Nei paragrafi serve il tag `<a href>`; sul canvas si disegna il testo e si sovrappone un rettangolo cliccabile con `linkURL`.
cerca: reportlab link collegamento url href linkURL ipertesto cliccabile paragrafo
concetto: documento.pdf-link
livello: medio
vedi: pdf.py-link

```python
from pypdf import PdfReader
from reportlab.pdfgen import canvas

c = canvas.Canvas('link.pdf')
c.drawString(72, 700, 'Vai al sito')
c.linkURL('https://example.com', (72, 695, 150, 712), relative=0)
c.save()
annotazioni = PdfReader('link.pdf').pages[0]['/Annots']
print(len(annotazioni))
```

```uscita
1
```

## Creare segnalibri e indice {#py-rl-segnalibri}
sintassi: c.bookmarkPage(chiave) · c.addOutlineEntry(titolo, chiave, level)
cosa: `bookmarkPage` dà un nome alla pagina corrente; `addOutlineEntry` crea la voce corrispondente nell’indice del PDF. `level` annida le voci.
cerca: segnalibri bookmarks outline indice addOutlineEntry bookmarkPage navigazione sommario reportlab
concetto: documento.pdf-segnalibri
livello: medio

```python
from pypdf import PdfReader
from reportlab.pdfgen import canvas

c = canvas.Canvas('indice.pdf')
for titolo in ['Contatti', 'Chiamate']:
    c.bookmarkPage(titolo)
    c.addOutlineEntry(titolo, titolo, level=0)
    c.drawString(72, 760, titolo)
    c.showPage()
c.save()
print([voce.title for voce in PdfReader('indice.pdf').outline])
```

```uscita
['Contatti', 'Chiamate']
```

## Creare un modulo compilabile {#py-rl-modulo}
sintassi: c.acroForm.textfield(name=…, x=…, y=…, width=…, height=…)
cosa: `acroForm` aggiunge campi interattivi: `textfield`, `checkbox`, `radio`, `choice` (menu). Il nome del campo serve poi per compilarlo da codice.
cerca: modulo compilabile acroForm textfield checkbox campo form fillable reportlab creare form
concetto: documento.pdf-modulo-crea
livello: avanzato
vedi: pdf.r-py-modulo

```python
from pypdf import PdfReader
from reportlab.pdfgen import canvas

c = canvas.Canvas('mio-modulo.pdf')
c.drawString(72, 740, 'Nome:')
c.acroForm.textfield(name='nome', x=120, y=730, width=200, height=20, value='Anna')
c.drawString(72, 700, 'Preferito:')
c.acroForm.checkbox(name='preferito', x=140, y=695, size=14)
c.save()
print(sorted(PdfReader('mio-modulo.pdf').get_fields()))
```

```uscita
['nome', 'preferito']
```

## Creare il PDF in memoria con reportlab {#py-rl-memoria}
sintassi: canvas.Canvas(BytesIO()) · buffer.getvalue()
cosa: Al posto del nome del file passi un `BytesIO`: il PDF resta in memoria e lo puoi inviare in una risposta web o allegare a un’email.
cerca: BytesIO memoria buffer reportlab pdf in memory risposta http download bytes senza
concetto: documento.pdf-memoria
livello: medio
vedi: pdf.py-memoria

```python
from io import BytesIO

from reportlab.pdfgen import canvas

buffer = BytesIO()
c = canvas.Canvas(buffer)
c.drawString(72, 760, 'Solo in memoria')
c.save()
dati = buffer.getvalue()
print(dati[:5], len(dati) > 500)
```

```uscita
b'%PDF-' True
```

## Scegliere font e colore con fpdf2 {#py-fpdf-font}
sintassi: pdf.set_font(famiglia, stile, dimensione) · pdf.set_text_color(r, g, b)
cosa: `set_font` vuole famiglia (`Helvetica`, `Times`, `Courier`), stile (`B`, `I`, `U` o vuoto) e dimensione in punti. I colori vanno da 0 a 255.
cerca: fpdf2 set_font set_text_color font grassetto corsivo colore testo dimensione Helvetica
concetto: documento.pdf-testo-aggiungi
livello: base
vedi: pdf.r-py-fpdf, pdf.py-rl-font

I font di base accettano solo caratteri Latin-1: gli accenti vanno, l’euro e le emoji no. Per gli altri servono `add_font` e un file `.ttf`.

```python
from fpdf import FPDF

pdf = FPDF()
pdf.add_page()
pdf.set_font('Helvetica', 'B', 18)
pdf.set_text_color(20, 60, 140)
pdf.cell(text='Titolo in blu', new_x='LMARGIN', new_y='NEXT')
pdf.set_font('Times', size=12)
pdf.set_text_color(0, 0, 0)
pdf.cell(text='Testo normale con accenti: è à ù')
pdf.output('f-font.pdf')
print(pdf.page_no(), 'pagina')
```

```uscita
1 pagina
```

## Andare a capo con multi_cell {#py-fpdf-multicell}
sintassi: pdf.multi_cell(larghezza, altezza_riga, testo)
cosa: `multi_cell` spezza il testo lungo in più righe della larghezza indicata (0 = fino al margine destro) e lascia il cursore sotto.
cerca: multi_cell testo a capo paragrafo lungo wrap righe larghezza fpdf2 giustificato align
concetto: documento.pdf-paragrafi
livello: base

```python
from fpdf import FPDF

pdf = FPDF()
pdf.add_page()
pdf.set_font('Helvetica', size=12)
testo = 'Questa rubrica contiene otto contatti divisi in tre gruppi. ' * 4
pdf.multi_cell(0, 7, testo, align='J')
pdf.output('f-multi.pdf')
print(round(pdf.get_y()) > 20)
```

```uscita
True
```

## Inserire un’immagine con fpdf2 {#py-fpdf-immagine}
sintassi: pdf.image(file, x, y, w, h)
cosa: Indicando solo la larghezza `w`, l’altezza segue le proporzioni; con `x` e `y` omessi l’immagine va alla posizione corrente del cursore.
cerca: fpdf2 image immagine logo png jpg inserire posizione larghezza proporzioni
concetto: documento.pdf-immagine-aggiungi
livello: base
vedi: pdf.py-rl-immagine

```python
from fpdf import FPDF
from pypdf import PdfReader

pdf = FPDF()
pdf.add_page()
pdf.image('logo.png', x=20, y=20, w=40)
pdf.output('f-immagine.pdf')
print(len(PdfReader('f-immagine.pdf').pages[0].images))
```

```uscita
1
```

## Disegnare una tabella con fpdf2 {#py-fpdf-tabella}
sintassi: with pdf.table() as tabella: riga = tabella.row(); riga.cell(testo)
cosa: Il blocco `table` crea una tabella con bordi e va a capo da solo; la prima riga è l’intestazione, in grassetto.
cerca: fpdf2 table tabella row cell righe colonne intestazione bordi dati rubrica
concetto: documento.pdf-tabella-crea
livello: medio
vedi: pdf.py-rl-tabella

```python
from fpdf import FPDF

dati = [['Nome', 'Città'], ['Anna', 'Roma'], ['Marco', 'Milano'], ['Luca', 'Milano']]
pdf = FPDF()
pdf.add_page()
pdf.set_font('Helvetica', size=12)
with pdf.table() as tabella:
    for riga in dati:
        r = tabella.row()
        for cella in riga:
            r.cell(cella)
pdf.output('f-tabella.pdf')
print(len(dati), 'righe')
```

```uscita
4 righe
```

## Intestazione e piè di pagina con fpdf2 {#py-fpdf-intestazione}
sintassi: class Documento(FPDF): def header(self) · def footer(self)
cosa: Si sottoclassa `FPDF` e si ridefiniscono `header` e `footer`: fpdf2 li chiama da solo a ogni pagina. `alias_nb_pages` abilita `{nb}`, il totale delle pagine.
cerca: header footer intestazione piè di pagina fpdf2 sottoclasse alias_nb_pages numero pagina totale
concetto: documento.pdf-intestazione
livello: medio
vedi: pdf.py-rl-intestazione

```python
from fpdf import FPDF

class Documento(FPDF):
    def header(self):
        self.cell(text='Rubrica di prova')
    def footer(self):
        self.set_y(-15)
        self.cell(0, 10, f'Pagina {self.page_no()} di {{nb}}', align='C')

pdf = Documento()
pdf.set_font('Helvetica', size=10)
pdf.alias_nb_pages()
pdf.add_page()
pdf.output('f-cornice.pdf')
print(pdf.page_no())
```

```uscita
1
```

## Disegnare linee e forme con fpdf2 {#py-fpdf-forme}
sintassi: pdf.line(x1, y1, x2, y2) · pdf.rect(x, y, w, h, style)
cosa: Le misure sono in millimetri (A4 = 210 × 297). `style` vale `D` (solo bordo), `F` (solo riempimento) o `DF` (entrambi).
cerca: fpdf2 line rect ellipse forme disegno set_draw_color set_fill_color set_line_width linea rettangolo
concetto: documento.pdf-forme
livello: medio
vedi: pdf.py-rl-forme

```python
from fpdf import FPDF

pdf = FPDF()
pdf.add_page()
pdf.set_line_width(0.8)
pdf.set_draw_color(0, 0, 150)
pdf.line(20, 30, 190, 30)
pdf.set_fill_color(255, 240, 150)
pdf.rect(20, 40, 80, 30, style='DF')
pdf.ellipse(120, 40, 50, 30, style='D')
pdf.output('f-forme.pdf')
print('creato')
```

```uscita
creato
```

## Convertire un po’ di HTML in PDF {#py-fpdf-html}
sintassi: pdf.write_html(testo_html)
cosa: `write_html` capisce un sottoinsieme di HTML: titoli, paragrafi, grassetto, corsivo, elenchi, link, immagini e tabelle semplici. Non è un browser: JavaScript non gira e il CSS è quasi ignorato.
cerca: fpdf2 write_html html in pdf convertire html tag titoli elenchi tabelle semplice
concetto: documento.pdf-html
livello: medio
vedi: pdf.r-html-pdf

```python
from fpdf import FPDF

pdf = FPDF()
pdf.add_page()
pdf.set_font('Helvetica', size=12)
pdf.write_html('<h1>Gruppi</h1><p>Sono <b>tre</b>:</p>'
               '<ul><li>Famiglia</li><li>Amici</li><li>Lavoro</li></ul>')
pdf.output('f-html.pdf')
print(round(pdf.get_y()) > 30)
```

```uscita
True
```

## Impostare i metadati con fpdf2 {#py-fpdf-metadati}
sintassi: pdf.set_title(testo) · pdf.set_author(testo) · pdf.set_keywords(testo)
cosa: Titolo, autore, oggetto, parole chiave e programma creatore si impostano con i metodi `set_…` prima di `output`.
cerca: fpdf2 set_title set_author set_subject set_keywords metadati proprietà documento creator
concetto: documento.pdf-metadati-scrivi
livello: medio

```python
from fpdf import FPDF
from pypdf import PdfReader

pdf = FPDF()
pdf.set_title('Rubrica 2027')
pdf.set_author('Anna Bianchi')
pdf.add_page()
pdf.set_font('Helvetica', size=12)
pdf.cell(text='Contenuto')
pdf.output('f-meta.pdf')
meta = PdfReader('f-meta.pdf').metadata
print(meta.title, '|', meta.author)
```

```uscita
Rubrica 2027 | Anna Bianchi
```

