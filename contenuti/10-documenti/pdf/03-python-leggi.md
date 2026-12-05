---
argomento: python-leggi
titolo: Leggere PDF con Python (pypdf e pdfplumber)
intro: Testo, parole con coordinate, tabelle, metadati, immagini e pagine come immagine. pypdf è leggero; pdfplumber sa leggere le tabelle.
---

## Leggere il testo di una pagina con pypdf {#py-pypdf-testo-pagina}
sintassi: PdfReader(file).pages[n].extract_text()
cosa: Ogni pagina è un oggetto con `extract_text()`; la numerazione parte da 0.
cerca: pypdf PdfReader extract_text pagina testo leggere estrarre convertire aprire pdf
concetto: documento.pdf-testo-pagina
livello: base
vedi: pdf.py-pdfplumber-testo, pdf.py-pypdf-tutto

L’ordine delle righe segue il modo in cui il PDF è stato scritto, non sempre quello visivo.

```python
from pypdf import PdfReader

lettore = PdfReader('rubrica.pdf')
print(lettore.pages[0].extract_text().splitlines()[0])
```

```uscita
Rubrica di prova
```

## Leggere il testo di tutto il documento con pypdf {#py-pypdf-tutto}
sintassi: '\n'.join(p.extract_text() for p in lettore.pages)
cosa: Concatena il testo di tutte le pagine; utile per cercare una parola o per salvare un `.txt`.
cerca: pypdf tutte le pagine ciclo testo intero documento join txt estrarre pdf
concetto: documento.pdf-testo
livello: base
vedi: pdf.py-pypdf-testo-pagina

```python
from pypdf import PdfReader

lettore = PdfReader('rubrica.pdf')
testo = '\n'.join(p.extract_text() for p in lettore.pages)
print(len(lettore.pages), 'pagine')
print('Anna' in testo, 'Elenco dei contatti' in testo)
```

```uscita
2 pagine
True True
```

## Cercare una parola nelle pagine con pypdf {#py-pypdf-cerca}
sintassi: parola.lower() in pagina.extract_text().lower()
cosa: Scorre le pagine e dice in quali compare la parola; `enumerate(…, start=1)` dà i numeri di pagina leggibili.
cerca: cercare testo parola search find pagina contiene ricerca nel pdf
concetto: documento.pdf-cerca
livello: base

```python
from pypdf import PdfReader

parola = 'chiamate'
for numero, pagina in enumerate(PdfReader('rubrica.pdf').pages, start=1):
    if parola in pagina.extract_text().lower():
        print('trovata a pagina', numero)
```

```uscita
trovata a pagina 1
```

## Contare le pagine {#py-pypdf-pagine}
sintassi: len(lettore.pages)
cosa: `pages` si comporta come una lista: `len` dà il numero di pagine, gli indici e le fette ne scelgono alcune.
cerca: numero pagine contare page count len quante pagine pdf pypdf
concetto: documento.pdf-pagine
livello: base

```python
from pypdf import PdfReader

lettore = PdfReader('rubrica.pdf')
print(len(lettore.pages))
print(len(lettore.pages[:1]))
```

```uscita
2
1
```

## Leggere i metadati {#py-pypdf-metadati}
sintassi: lettore.metadata.title · .author · .creation_date
cosa: `metadata` contiene titolo, autore, soggetto, programma creatore e date. Un campo mancante vale `None`.
cerca: metadata titolo autore creator producer data creazione info pdf proprietà
concetto: documento.pdf-metadati
livello: base

```python
from pypdf import PdfReader

meta = PdfReader('rubrica.pdf').metadata
print(meta.title, '|', meta.author)
print(meta.subject)
```

```uscita
Rubrica | Prontuario Pratico
Rubrica di prova
```

## Leggere le dimensioni di una pagina {#py-pypdf-dimensioni}
sintassi: pagina.mediabox.width · pagina.mediabox.height
cosa: `mediabox` dà larghezza e altezza in punti tipografici (1 pt = 1/72 di pollice). Un A4 misura circa 595 × 842 punti.
cerca: dimensioni formato A4 mediabox larghezza altezza punti pagina size
concetto: documento.pdf-dimensioni
livello: medio

```python
from pypdf import PdfReader

pagina = PdfReader('rubrica.pdf').pages[0]
larghezza, altezza = float(pagina.mediabox.width), float(pagina.mediabox.height)
print(round(larghezza), round(altezza))
print(round(larghezza / 72 * 25.4), 'mm')
```

```uscita
595 842
210 mm
```

## Leggere i segnalibri {#py-pypdf-segnalibri-leggi}
sintassi: lettore.outline
cosa: `outline` è l’indice del documento: una lista di voci (e di liste per i livelli annidati). Senza segnalibri è vuota.
cerca: outline bookmarks indice segnalibri sommario struttura titoli pdf
concetto: documento.pdf-segnalibri-leggi
livello: medio

```python
from pypdf import PdfReader

lettore = PdfReader('rubrica.pdf')
print(len(lettore.outline))
for voce in lettore.outline:
    print(voce.title)
```

```uscita
0
```

## Leggere i campi di un modulo {#py-pypdf-campi-leggi}
sintassi: lettore.get_fields()
cosa: Restituisce un dizionario nome del campo → oggetto campo; il valore attuale è nella chiave `/V`.
cerca: acroform get_fields campi modulo form compilabile valori leggere
concetto: documento.pdf-modulo-leggi
livello: medio
vedi: pdf.r-py-modulo

```python
from pypdf import PdfReader

campi = PdfReader('modulo.pdf').get_fields()
for nome, campo in campi.items():
    print(nome, '=', campo.get('/V'))
```

```uscita
nome =
cognome =
email =
telefono =
gruppo = Famiglia
preferito = /Off
note =
```

## Capire se un PDF è cifrato {#py-pypdf-cifrato}
sintassi: lettore.is_encrypted · lettore.decrypt(password)
cosa: Se `is_encrypted` è vero, prima di leggere le pagine chiama `decrypt`: restituisce un valore diverso da 0 se la password è giusta.
cerca: is_encrypted decrypt password protetto aprire pdf cifrato errore
concetto: documento.pdf-decifra
livello: medio
vedi: pdf.r-py-cifra

```python
from pypdf import PdfReader, PdfWriter

scrittore = PdfWriter(clone_from='rubrica.pdf')
scrittore.encrypt('segreto')
with open('chiuso.pdf', 'wb') as f:
    scrittore.write(f)

lettore = PdfReader('chiuso.pdf')
print(lettore.is_encrypted, lettore.decrypt('segreto') != 0)
print(lettore.pages[0].extract_text().splitlines()[0])
```

```uscita
True True
Rubrica di prova
```

## Estrarre le immagini di una pagina {#py-pypdf-immagini}
sintassi: pagina.images
cosa: `images` elenca le immagini incorporate; ognuna ha `name` e `data` (i byte del file) e si salva con un normale `write`.
cerca: extract images immagini incorporate estrarre foto salvare png jpg pypdf
concetto: documento.pdf-immagini-estrai
livello: medio

Il PDF campione non ha immagini: l’esempio ne crea uno con il logo e poi lo rilegge.

```python
from pypdf import PdfReader
from reportlab.pdfgen import canvas

c = canvas.Canvas('con-logo.pdf')
c.drawImage('logo.png', 72, 600, width=100, height=100, mask='auto')
c.save()
for immagine in PdfReader('con-logo.pdf').pages[0].images:
    with open('estratta-' + immagine.name, 'wb') as f:
        f.write(immagine.data)
    print(immagine.name, len(immagine.data) > 0)
```

## Leggere il testo con pdfplumber {#py-pdfplumber-testo}
sintassi: pdfplumber.open(file).pages[n].extract_text()
cosa: pdfplumber tiene conto della posizione dei caratteri e di solito rispetta meglio l’ordine di lettura. Si apre con `with`.
cerca: pdfplumber open extract_text testo pagina leggere with estrarre pdf
concetto: documento.pdf-testo-pagina
livello: base
vedi: pdf.py-pypdf-testo-pagina

```python
import pdfplumber

with pdfplumber.open('rubrica.pdf') as pdf:
    print(pdf.pages[0].extract_text().splitlines()[0])
    print(len(pdf.pages))
```

```uscita
Rubrica di prova
2
```

## Leggere il testo mantenendo il layout {#py-pdfplumber-layout}
sintassi: pagina.extract_text(layout=True)
cosa: Con `layout=True` il testo mantiene la posizione orizzontale con spazi: utile per colonne e moduli.
cerca: layout=True colonne allineate spazi posizione pdfplumber testo
concetto: documento.pdf-testo-pagina
livello: medio

```python
import pdfplumber

with pdfplumber.open('rubrica.pdf') as pdf:
    testo = pdf.pages[1].extract_text(layout=True)
print(testo.strip().splitlines()[0].split())
```

```uscita
['Elenco', 'dei', 'contatti']
```

## Estrarre una tabella {#py-pdfplumber-tabella}
sintassi: pagina.extract_table()
cosa: Restituisce la prima tabella della pagina come lista di righe; ogni riga è una lista di celle (testo o `None`).
cerca: extract_table tabella righe celle pdfplumber csv dati tabellari
concetto: documento.pdf-tabelle
livello: base
vedi: pdf.py-pdfplumber-tabelle

```python
import pdfplumber

with pdfplumber.open('rubrica.pdf') as pdf:
    tabella = pdf.pages[1].extract_table()
print(len(tabella), 'righe')
print(tabella[0])
print(tabella[1][:2])
```

```uscita
9 righe
['Nome', 'Cognome', 'Telefono', 'Email', 'Città']
['Anna', 'Bianchi']
```

## Estrarre tutte le tabelle {#py-pdfplumber-tabelle}
sintassi: pagina.extract_tables()
cosa: Restituisce una lista con una tabella per ogni blocco trovato nella pagina; con `[]` se non ce ne sono.
cerca: extract_tables più tabelle elenco tabelle trovate pagina pdfplumber
concetto: documento.pdf-tabelle
livello: medio

```python
import pdfplumber

with pdfplumber.open('rubrica.pdf') as pdf:
    for numero, pagina in enumerate(pdf.pages, start=1):
        print('pagina', numero, ':', len(pagina.extract_tables()), 'tabelle')
```

```uscita
pagina 1 : 0 tabelle
pagina 2 : 1 tabelle
```

## Salvare una tabella in CSV {#py-pdfplumber-csv}
sintassi: csv.writer(file).writerows(tabella)
cosa: La tabella di pdfplumber è già una lista di liste: `writerows` la scrive come CSV. Con `newline=''` evita le righe vuote su Windows.
cerca: csv salvare tabella pdf a csv esportare excel writerows convertire
concetto: documento.pdf-tabelle-csv
livello: base

```python
import csv

import pdfplumber

with pdfplumber.open('rubrica.pdf') as pdf:
    tabella = pdf.pages[1].extract_table()
with open('contatti.csv', 'w', newline='', encoding='utf-8') as f:
    csv.writer(f).writerows(tabella)
print(open('contatti.csv', encoding='utf-8').readline().strip())
```

```uscita
Nome,Cognome,Telefono,Email,Città
```

## Leggere le parole con le coordinate {#py-pdfplumber-parole}
sintassi: pagina.extract_words()
cosa: Ogni parola è un dizionario con `text`, `x0`, `x1`, `top`, `bottom`: la posizione serve per ritagliare o per ricostruire colonne.
cerca: extract_words parole coordinate x0 top posizione bounding box testo
concetto: documento.pdf-parole
livello: medio

```python
import pdfplumber

with pdfplumber.open('rubrica.pdf') as pdf:
    parole = pdf.pages[0].extract_words()
prima = parole[0]
print(prima['text'], round(prima['x0']), round(prima['top']))
```

```uscita
Rubrica 227 81
```

## Leggere il testo di una zona della pagina {#py-pdfplumber-ritaglio}
sintassi: pagina.crop((x0, top, x1, bottom)).extract_text()
cosa: `crop` restituisce una pagina ridotta al rettangolo indicato (in punti, origine in alto a sinistra): il testo fuori zona è escluso.
cerca: crop ritagliare area zona rettangolo bbox testo regione pdfplumber
concetto: documento.pdf-testo-zona
livello: medio

```python
import pdfplumber

with pdfplumber.open('rubrica.pdf') as pdf:
    pagina = pdf.pages[0]
    alto = pagina.crop((0, 0, pagina.width, 120))
    print(alto.extract_text().splitlines()[0])
```

## Cercare una frase con la posizione {#py-pdfplumber-cerca}
sintassi: pagina.search('regex')
cosa: `search` trova le occorrenze di un’espressione regolare e restituisce testo e coordinate di ognuna.
cerca: search regex trovare testo posizione coordinate occorrenze pdfplumber
concetto: documento.pdf-cerca
livello: avanzato

```python
import pdfplumber

with pdfplumber.open('rubrica.pdf') as pdf:
    trovate = pdf.pages[0].search(r'\d+ minuti')
print(len(trovate), trovate[0]['text'])
```

```uscita
1 78 minuti
```

## Convertire una pagina in immagine {#py-pdfplumber-immagine}
sintassi: pagina.to_image(resolution=100).save('p.png')
cosa: Disegna la pagina come immagine PNG: serve per anteprime e miniature. Usa pypdfium2, già incluso con pdfplumber.
cerca: render pagina immagine png anteprima miniatura thumbnail to_image pypdfium2 jpg
concetto: documento.pdf-pagina-immagine
livello: medio

```python
import pdfplumber
from PIL import Image

with pdfplumber.open('rubrica.pdf') as pdf:
    pdf.pages[0].to_image(resolution=72).save('pagina1.png')
print(Image.open('pagina1.png').height)
```

```uscita
842
```

## Individuare i PDF scansionati {#py-pypdf-scansione}
sintassi: not pagina.extract_text().strip()
cosa: Una pagina senza testo estraibile è quasi sempre una scansione (solo immagine): serve l’OCR, per esempio OCRmyPDF.
cerca: scansione scanned ocr senza testo immagine pdf non selezionabile vuoto
concetto: documento.pdf-scansione
livello: avanzato
vedi: pdf.sh-ocrmypdf

```python
from pypdf import PdfReader

for numero, pagina in enumerate(PdfReader('rubrica.pdf').pages, start=1):
    testo = pagina.extract_text().strip()
    print(numero, 'con testo' if testo else 'da OCR')
```

```uscita
1 con testo
2 con testo
```
