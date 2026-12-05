---
argomento: python-pptx
titolo: PowerPoint con Python (python-pptx)
intro: Creare, leggere e modificare presentazioni .pptx: diapositive, layout, testo, immagini, tabelle, grafici e note del relatore.
---

## Creare una presentazione {#py-pptx-crea}
sintassi: Presentation() · prs.slides.add_slide(layout) · prs.save('file.pptx')
cosa: `Presentation()` parte da un modello vuoto con i suoi layout. Ogni diapositiva nasce da un layout, di solito `prs.slide_layouts[0]` (titolo).
cerca: python-pptx Presentation add_slide slide_layouts save nuovo file powerpoint pptx pip
concetto: documento.pptx-crea
livello: base
vedi: office.py-pptx-apri, office.js-pptx-crea, office.cs-pptx-crea, office.java-xslf-crea

Installa con `pip install python-pptx`, ma si importa come `pptx`.

```python
from pptx import Presentation

prs = Presentation()
diapositiva = prs.slides.add_slide(prs.slide_layouts[0])
diapositiva.shapes.title.text = 'Rubrica di prova'
diapositiva.placeholders[1].text = 'Prontuario Pratico'
prs.save('rubrica.pptx')
print(len(Presentation('rubrica.pptx').slides))
```

```uscita
1
```

## Aprire una presentazione {#py-pptx-apri}
sintassi: Presentation('file.pptx') · prs.slides · slide.shapes
cosa: `prs.slides` è la lista delle diapositive; ognuna ha le sue forme (`shapes`) e un layout.
cerca: open aprire leggere pptx Presentation slides shapes diapositive caricare file
concetto: documento.pptx-apri
livello: base
vedi: office.py-pptx-crea, office.cs-pptx-apri, office.java-xslf-apri

```python
from pptx import Presentation

prs = Presentation('presentazione.pptx')
for diapositiva in prs.slides:
    print(diapositiva.slide_layout.name, '|', diapositiva.shapes.title.text)
```

```uscita
Title Slide | Rubrica di prova
Title and Content | I gruppi
Title Only | Contatti
```

## Layout disponibili {#py-pptx-layout}
sintassi: prs.slide_layouts · layout.name · layout.placeholders
cosa: I layout sono le «forme» di diapositiva del modello: titolo, titolo e contenuto, due colonne, solo titolo, vuota. Ognuno ha segnaposto con un indice.
cerca: slide_layouts layout modello template segnaposto placeholder indice titolo vuota tipi diapositiva
livello: base

```python
from pptx import Presentation

prs = Presentation()
for indice, layout in enumerate(prs.slide_layouts):
    print(indice, layout.name)
print([p.placeholder_format.idx for p in prs.slide_layouts[1].placeholders])
```

```uscita
0 Title Slide
1 Title and Content
2 Section Header
3 Two Content
4 Comparison
5 Title Only
6 Blank
7 Content with Caption
8 Picture with Caption
9 Title and Vertical Text
10 Vertical Title and Text
[0, 1, 10, 11, 12]
```

## Diapositiva con titolo e punti elenco {#py-pptx-diapositiva}
sintassi: diapositiva.placeholders[1].text_frame · tf.add_paragraph() · p.level
cosa: Il layout «Title and Content» ha il segnaposto del corpo in posizione 1. Ogni paragrafo è un punto dell’elenco e `level` lo sposta di livello.
cerca: add_slide placeholders text_frame add_paragraph level punto elenco bullet titolo contenuto diapositiva
livello: base
vedi: office.js-pptx-elenco, office.py-pptx-layout

```python
from pptx import Presentation

prs = Presentation()
diapositiva = prs.slides.add_slide(prs.slide_layouts[1])
diapositiva.shapes.title.text = 'I gruppi'
corpo = diapositiva.placeholders[1].text_frame
corpo.text = 'Famiglia'
corpo.add_paragraph().text = 'Amici'
corpo.add_paragraph().text = 'Lavoro'
corpo.paragraphs[2].level = 1
print([p.text for p in corpo.paragraphs])
```

```uscita
['Famiglia', 'Amici', 'Lavoro']
```

## Aggiungere una casella di testo {#py-pptx-testo}
sintassi: diapositiva.shapes.add_textbox(sinistra, alto, larghezza, altezza)
cosa: La casella di testo si posiziona con le misure di `Inches`, `Cm` o `Pt`. Con `word_wrap = True` il testo va a capo al bordo.
cerca: add_textbox casella testo text_frame word_wrap posizione Inches Cm Emu testo libero
concetto: documento.pptx-testo
livello: base
vedi: office.js-pptx-testo, office.cs-pptx-testo

```python
from pptx import Presentation
from pptx.util import Cm

prs = Presentation()
diapositiva = prs.slides.add_slide(prs.slide_layouts[6])
casella = diapositiva.shapes.add_textbox(Cm(2), Cm(2), Cm(10), Cm(3))
casella.text_frame.word_wrap = True
casella.text_frame.text = 'Chiamare Anna entro venerdì'
print(casella.text_frame.text, round(casella.left.cm))
```

```uscita
Chiamare Anna entro venerdì 2
```

## Formattare il testo {#py-pptx-formato}
sintassi: run.font.bold · run.font.size = Pt(24) · run.font.color.rgb · p.alignment = PP_ALIGN.CENTER
cosa: Il formato sta nei `run` del paragrafo, come in Word. L’allineamento è del paragrafo e vale `PP_ALIGN.LEFT`, `CENTER`, `RIGHT`.
cerca: font bold size color rgb PP_ALIGN alignment run grassetto dimensione colore allineare
concetto: documento.pptx-formato-testo
livello: base
vedi: office.js-pptx-formato

```python
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.util import Cm, Pt

prs = Presentation()
diapositiva = prs.slides.add_slide(prs.slide_layouts[6])
p = diapositiva.shapes.add_textbox(Cm(2), Cm(2), Cm(10), Cm(2)).text_frame.paragraphs[0]
run = p.add_run()
run.text = 'Importante'
run.font.bold = True
run.font.size = Pt(28)
run.font.color.rgb = RGBColor(0xC0, 0x00, 0x00)
p.alignment = PP_ALIGN.CENTER
print(run.font.size.pt, p.alignment)
```

```uscita
28.0 CENTER (2)
```

## Inserire un’immagine {#py-pptx-immagine}
sintassi: diapositiva.shapes.add_picture('file.png', sinistra, alto, larghezza=None, altezza=None)
cosa: Se dai solo la larghezza o solo l’altezza, l’altra misura segue le proporzioni. Senza nessuna delle due l’immagine ha la sua dimensione originale.
cerca: add_picture immagine foto logo png jpg inserire diapositiva larghezza altezza proporzioni
concetto: documento.pptx-immagine
livello: base
vedi: office.js-pptx-immagine, office.cs-pptx-crea

```python
from pptx import Presentation
from pptx.util import Cm

prs = Presentation()
diapositiva = prs.slides.add_slide(prs.slide_layouts[6])
logo = diapositiva.shapes.add_picture('logo.png', Cm(2), Cm(2), width=Cm(5))
print(logo.shape_type, round(logo.height.cm))
```

```uscita
PICTURE (13) 5
```

## Inserire una tabella {#py-pptx-tabella}
sintassi: diapositiva.shapes.add_table(righe, colonne, sinistra, alto, larghezza, altezza).table
cosa: `add_table` restituisce la forma; la tabella vera è la sua proprietà `table`. Le celle si scrivono con `cell(riga, colonna).text`.
cerca: add_table table cell tabella righe colonne celle diapositiva griglia dati
concetto: documento.pptx-tabella
livello: base
vedi: office.js-pptx-tabella, office.py-docx-tabella

```python
from pptx import Presentation
from pptx.util import Cm

prs = Presentation()
diapositiva = prs.slides.add_slide(prs.slide_layouts[6])
forma = diapositiva.shapes.add_table(3, 2, Cm(2), Cm(2), Cm(12), Cm(4))
tabella = forma.table
for riga, (nome, citta) in enumerate([('Nome', 'Città'), ('Anna Bianchi', 'Roma'), ('Marco Conti', 'Milano')]):
    tabella.cell(riga, 0).text, tabella.cell(riga, 1).text = nome, citta
print(len(tabella.rows), tabella.cell(2, 1).text)
```

```uscita
3 Milano
```

## Inserire un grafico {#py-pptx-grafico}
sintassi: add_chart(XL_CHART_TYPE.COLUMN_CLUSTERED, x, y, larghezza, altezza, dati).chart
cosa: I dati si preparano con `CategoryChartData` (categorie e serie). Il grafico resta modificabile in PowerPoint, con il suo foglio dati incorporato.
cerca: add_chart CategoryChartData XL_CHART_TYPE grafico barre colonne torta linee dati istogramma
concetto: documento.pptx-grafico
livello: medio
vedi: office.js-pptx-grafico

```python
from pptx import Presentation
from pptx.chart.data import CategoryChartData
from pptx.enum.chart import XL_CHART_TYPE
from pptx.util import Cm

dati = CategoryChartData()
dati.categories = ['Famiglia', 'Amici', 'Lavoro']
dati.add_series('Contatti', (2, 3, 2))
prs = Presentation()
diapositiva = prs.slides.add_slide(prs.slide_layouts[6])
grafico = diapositiva.shapes.add_chart(XL_CHART_TYPE.COLUMN_CLUSTERED, Cm(2), Cm(2), Cm(14), Cm(8), dati).chart
print(grafico.chart_type, list(grafico.plots[0].categories))
```

```uscita
COLUMN_CLUSTERED (51) ['Famiglia', 'Amici', 'Lavoro']
```

## Disegnare una forma colorata {#py-pptx-forma}
sintassi: shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, y, larghezza, altezza) · forma.fill.solid()
cosa: Le forme automatiche (rettangoli, frecce, ovali) hanno riempimento e bordo configurabili. Il testo si scrive nella forma con `text_frame`.
cerca: add_shape MSO_SHAPE fill fore_color line rettangolo ovale freccia forma colore riempimento bordo
concetto: documento.pptx-forma
livello: medio

```python
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.util import Cm

prs = Presentation()
diapositiva = prs.slides.add_slide(prs.slide_layouts[6])
forma = diapositiva.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Cm(2), Cm(2), Cm(8), Cm(3))
forma.fill.solid()
forma.fill.fore_color.rgb = RGBColor(0x1F, 0x38, 0x64)
forma.text_frame.text = 'Famiglia'
print(forma.fill.fore_color.rgb, forma.text_frame.text)
```

```uscita
1F3864 Famiglia
```

## Colore di sfondo di una diapositiva {#py-pptx-sfondo}
sintassi: diapositiva.background.fill.solid() · .fore_color.rgb = RGBColor(...)
cosa: Lo sfondo ha un riempimento come le forme. Per cambiarlo in tutte le diapositive modifica quello del layout o dello schema (`prs.slide_master`).
cerca: background fill sfondo colore diapositiva tinta unita slide_master schema
livello: medio

```python
from pptx import Presentation
from pptx.dml.color import RGBColor

prs = Presentation()
diapositiva = prs.slides.add_slide(prs.slide_layouts[6])
sfondo = diapositiva.background.fill
sfondo.solid()
sfondo.fore_color.rgb = RGBColor(0xF2, 0xF2, 0xF2)
print(sfondo.fore_color.rgb)
```

```uscita
F2F2F2
```

## Formato 16:9 {#py-pptx-dimensione}
sintassi: prs.slide_width = Inches(13.333) · prs.slide_height = Inches(7.5)
cosa: Il modello vuoto è 4:3 (25,4 × 19,05 cm). Per il 16:9 imposta larghezza e altezza prima di creare le diapositive; le forme dei layout non si adattano da sole.
cerca: slide_width slide_height 16:9 4:3 widescreen formato dimensione diapositiva proporzioni
livello: medio

```python
from pptx import Presentation
from pptx.util import Cm

prs = Presentation()
prs.slide_width = Cm(33.867)
prs.slide_height = Cm(19.05)
print(round(prs.slide_width.cm, 1), round(prs.slide_height.cm, 1))
```

```uscita
33.9 19.1
```

## Note del relatore {#py-pptx-note}
sintassi: diapositiva.notes_slide.notes_text_frame.text
cosa: Le note sono una pagina a parte, creata alla prima richiesta di `notes_slide`. Per sapere se esistono già, controlla `has_notes_slide`.
cerca: notes_slide notes_text_frame has_notes_slide note relatore appunti speaker notes
concetto: documento.pptx-note
livello: medio
vedi: office.js-pptx-note

```python
from pptx import Presentation

prs = Presentation('presentazione.pptx')
diapositiva = prs.slides[1]
print(diapositiva.has_notes_slide, '-', diapositiva.notes_slide.notes_text_frame.text)
prs.slides[0].notes_slide.notes_text_frame.text = 'Saluta e presentati'
print(prs.slides[0].has_notes_slide)
```

```uscita
True - Tre gruppi: Famiglia, Amici, Lavoro.
True
```

## Leggere tutto il testo di una presentazione {#py-pptx-leggi}
sintassi: forma.has_text_frame · forma.text_frame.text
cosa: Non tutte le forme contengono testo (immagini, tabelle): controlla `has_text_frame` prima di leggere. Il testo di una tabella sta nelle sue celle.
cerca: has_text_frame text_frame leggere testo estrarre diapositive forme shapes tutto il testo ciclo
concetto: documento.pptx-leggi
livello: base
vedi: office.py-docx-leggi-testo

```python
from pptx import Presentation

prs = Presentation('presentazione.pptx')
for numero, diapositiva in enumerate(prs.slides, start=1):
    for forma in diapositiva.shapes:
        if forma.has_text_frame:
            print(numero, forma.name, '|', forma.text_frame.text.replace('\n', ' / '))
```

```uscita
1 Title 1 | Rubrica di prova
1 Subtitle 2 | Prontuario Pratico
2 Title 1 | I gruppi
2 Content Placeholder 2 | Famiglia / Amici / Lavoro
3 Title 1 | Contatti
```

## Leggere una tabella {#py-pptx-leggi-tabella}
sintassi: forma.has_table · forma.table.rows · riga.cells
cosa: Una forma è una tabella se `has_table` è vero. Da `forma.table` si scende alle righe e alle celle, il cui contenuto è testo.
cerca: has_table table rows cells leggere tabella diapositiva celle righe estrarre dati
livello: medio
vedi: office.py-docx-leggi-tabella

```python
from pptx import Presentation

prs = Presentation('presentazione.pptx')
tabella = next(f.table for f in prs.slides[2].shapes if f.has_table)
for riga in list(tabella.rows)[:3]:
    print([cella.text for cella in riga.cells])
```

```uscita
['Nome', 'Telefono', 'Città']
['Anna Bianchi', '333 000 0101', 'Roma']
['Marco Conti', '333 000 0102', 'Milano']
```

## Sostituire un testo {#py-pptx-sostituisci}
sintassi: run.text = run.text.replace(vecchio, nuovo)
cosa: Come in Word, cambia il testo di ogni `run` per tenere il formato. Percorri le forme con testo di ogni diapositiva; le tabelle vanno percorse a parte.
cerca: replace sostituire run text_frame cercare e sostituire segnaposto modello presentazione
concetto: documento.pptx-sostituisci
livello: medio
vedi: office.py-docx-sostituisci-run, office.cs-pptx-testo

```python
from pptx import Presentation

prs = Presentation('presentazione.pptx')
for diapositiva in prs.slides:
    for forma in diapositiva.shapes:
        if forma.has_text_frame:
            for paragrafo in forma.text_frame.paragraphs:
                for run in paragrafo.runs:
                    run.text = run.text.replace('Famiglia', 'Parenti')
print(prs.slides[1].placeholders[1].text_frame.text.splitlines())
```

```uscita
['Parenti', 'Amici', 'Lavoro']
```

## Eliminare una diapositiva {#py-pptx-elimina-diapositiva}
sintassi: prs.slides._sldIdLst · drop_rel(id) · remove(elemento)
cosa: python-pptx non ha un metodo ufficiale: si toglie la diapositiva dall’elenco `sldIdLst` e si scollega la sua relazione.
cerca: delete remove eliminare cancellare diapositiva sldIdLst drop_rel riordinare spostare slide
livello: avanzato

```python
from pptx import Presentation

prs = Presentation('presentazione.pptx')
elenco = prs.slides._sldIdLst
prima = list(elenco)[0]
prs.part.drop_rel(prima.rId)
elenco.remove(prima)
print(len(prs.slides), prs.slides[0].shapes.title.text)
```

```uscita
2 I gruppi
```
