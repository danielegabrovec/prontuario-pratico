---
argomento: python-modifica
titolo: Modificare PDF con Python (pypdf)
intro: Estrarre, eliminare e riordinare pagine, ritagliare, numerare, timbrare, comprimere, allegare file, annotazioni, permessi e moduli. Unire, dividere, ruotare, filigrana e password sono nelle ricette.
---

## Estrarre alcune pagine {#py-estrai-pagine}
sintassi: scrittore.append(file, pages=[indici])
cosa: `append` copia nel nuovo documento solo le pagine indicate (indici da 0). Si può passare anche un intervallo `(inizio, fine)`.
cerca: estrarre pagine extract pages subset selezionare copiare pagina append PageRange
concetto: documento.pdf-estrai-pagine
livello: base

```python
from pypdf import PdfReader, PdfWriter

scrittore = PdfWriter()
scrittore.append('rubrica.pdf', pages=[1])
with open('solo-elenco.pdf', 'wb') as f:
    scrittore.write(f)
print(len(PdfReader('solo-elenco.pdf').pages))
```

```uscita
1
```

## Eliminare una pagina {#py-elimina-pagina}
sintassi: scrittore.add_page(p) per ogni pagina da tenere
cosa: Non si cancella dal documento originale: si copiano nel nuovo tutte le pagine tranne quella da togliere.
cerca: eliminare cancellare rimuovere pagina delete remove page togliere pagine
concetto: documento.pdf-elimina-pagine
livello: base

```python
from pypdf import PdfReader, PdfWriter

lettore = PdfReader('rubrica.pdf')
scrittore = PdfWriter()
for indice, pagina in enumerate(lettore.pages):
    if indice != 0:
        scrittore.add_page(pagina)
scrittore.write('senza-prima.pdf')
print(len(PdfReader('senza-prima.pdf').pages))
```

```uscita
1
```

## Riordinare le pagine {#py-riordina}
sintassi: scrittore.add_page(lettore.pages[i]) nell’ordine voluto
cosa: L’ordine finale è quello in cui aggiungi le pagine: puoi ripeterne una o saltarne altre.
cerca: riordinare ordine pagine reorder invertire scambiare ripetere pagina
concetto: documento.pdf-riordina
livello: medio

```python
from pypdf import PdfReader, PdfWriter

lettore = PdfReader('rubrica.pdf')
scrittore = PdfWriter()
for indice in [1, 0]:
    scrittore.add_page(lettore.pages[indice])
scrittore.write('invertito.pdf')
print(PdfReader('invertito.pdf').pages[0].extract_text().splitlines()[0])
```

```uscita
Elenco dei contatti
```

## Inserire una pagina vuota {#py-pagina-vuota}
sintassi: scrittore.insert_blank_page(width, height, index)
cosa: Inserisce una pagina bianca nella posizione indicata; `add_blank_page` la mette in fondo. Le misure sono in punti.
cerca: pagina vuota bianca blank page inserire separatore insert_blank_page add_blank_page
concetto: documento.pdf-pagina-vuota
livello: medio

```python
from pypdf import PdfReader, PdfWriter

scrittore = PdfWriter(clone_from='rubrica.pdf')
scrittore.insert_blank_page(width=595, height=842, index=1)
scrittore.write('con-vuota.pdf')
print(len(PdfReader('con-vuota.pdf').pages))
```

```uscita
3
```

## Unire pagine scelte da più file {#py-unisci-scelte}
sintassi: scrittore.append(file, pages=[…]) ripetuto
cosa: `append` si può chiamare più volte e ogni volta si scelgono le pagine: così si compone un documento da pezzi diversi.
cerca: unire alcune pagine merge selezione pagine più file comporre pezzi range
concetto: documento.pdf-unisci
livello: medio
vedi: pdf.r-py-unisci

```python
from pypdf import PdfReader, PdfWriter

scrittore = PdfWriter()
scrittore.append('rubrica.pdf', pages=[0])
scrittore.append('modulo.pdf')
scrittore.append('rubrica.pdf', pages=[1])
scrittore.write('composto.pdf')
print(len(PdfReader('composto.pdf').pages))
```

```uscita
3
```

## Unire con un segnalibro per ogni file {#py-unisci-segnalibri}
sintassi: scrittore.append(file, outline_item='Titolo')
cosa: Con `outline_item` ogni documento aggiunto ha la sua voce nell’indice del PDF risultante.
cerca: unire segnalibri outline_item bookmark indice titolo merge append documento
concetto: documento.pdf-segnalibri
livello: medio

```python
from pypdf import PdfReader, PdfWriter

scrittore = PdfWriter()
scrittore.append('rubrica.pdf', outline_item='Rubrica')
scrittore.append('modulo.pdf', outline_item='Modulo')
scrittore.write('con-indice.pdf')
print([voce.title for voce in PdfReader('con-indice.pdf').outline])
```

```uscita
['Rubrica', 'Modulo']
```

## Aggiungere un segnalibro a una pagina {#py-segnalibro}
sintassi: scrittore.add_outline_item(titolo, indice_pagina)
cosa: Crea una voce nell’indice del PDF che porta alla pagina indicata (da 0). Con `parent=` si annida sotto un’altra voce.
cerca: add_outline_item segnalibro bookmark indice sommario navigazione titolo pagina
concetto: documento.pdf-segnalibri
livello: medio

```python
from pypdf import PdfReader, PdfWriter

scrittore = PdfWriter(clone_from='rubrica.pdf')
scrittore.add_outline_item('Elenco dei contatti', 1)
scrittore.write('segnalibro.pdf')
voce = PdfReader('segnalibro.pdf').outline[0]
print(voce.title)
```

```uscita
Elenco dei contatti
```

## Ruotare una sola pagina {#py-ruota-una}
sintassi: pagina.rotate(gradi) · pagina.rotation
cosa: `rotate` somma i gradi (multipli di 90, in senso orario) alla rotazione già presente; `rotation` dice il valore attuale.
cerca: ruotare pagina rotate rotation 90 180 orientamento landscape girare una pagina
concetto: documento.pdf-ruota
livello: base
vedi: pdf.r-py-ruota

```python
from pypdf import PdfReader, PdfWriter

scrittore = PdfWriter(clone_from='rubrica.pdf')
scrittore.pages[1].rotate(90)
scrittore.write('una-ruotata.pdf')
print([p.rotation for p in PdfReader('una-ruotata.pdf').pages])
```

```uscita
[0, 90]
```

## Ritagliare una pagina {#py-ritaglia}
sintassi: pagina.mediabox.upper_right = (x, y)
cosa: Cambiando i bordi di `mediabox` si ritaglia la pagina: l’origine è in basso a sinistra. Qui resta la metà inferiore.
cerca: ritagliare crop mediabox cropbox tagliare margini area pagina rettangolo
concetto: documento.pdf-ritaglia
livello: medio

```python
from pypdf import PdfReader, PdfWriter

scrittore = PdfWriter(clone_from='rubrica.pdf')
pagina = scrittore.pages[0]
pagina.mediabox.upper_right = (595, 421)
pagina.cropbox.upper_right = (595, 421)
scrittore.write('ritagliato.pdf')
print(float(PdfReader('ritagliato.pdf').pages[0].mediabox.height))
```

```uscita
421.0
```

## Ridurre o ingrandire una pagina {#py-scala}
sintassi: pagina.scale_by(fattore)
cosa: Scala il contenuto e la pagina del fattore indicato: 0.5 dimezza, 2 raddoppia. `scale_to(larghezza, altezza)` fissa le misure.
cerca: scale_by scale_to ridimensionare ingrandire ridurre formato A5 zoom pagina dimensione
concetto: documento.pdf-scala
livello: avanzato

```python
from pypdf import PdfReader, PdfWriter

scrittore = PdfWriter(clone_from='rubrica.pdf')
scrittore.pages[0].scale_by(0.5)
scrittore.write('piccolo.pdf')
print(round(float(PdfReader('piccolo.pdf').pages[0].mediabox.width)))
```

```uscita
298
```

## Numerare le pagine di un PDF esistente {#py-numera-pagine}
sintassi: pagina.merge_page(PdfReader(sovrapposizione).pages[0])
cosa: Si disegna il numero su una pagina trasparente con reportlab (in memoria) e la si sovrappone a ogni pagina con `merge_page`.
cerca: numerare pagine page numbers numeri di pagina footer piè di pagina overlay
concetto: documento.pdf-pagine-numera
livello: medio
vedi: pdf.py-rl-numeri

```python
from io import BytesIO

from pypdf import PdfReader, PdfWriter
from reportlab.pdfgen import canvas

scrittore = PdfWriter(clone_from='rubrica.pdf')
for n, pagina in enumerate(scrittore.pages, start=1):
    memoria = BytesIO()
    c = canvas.Canvas(memoria, pagesize=(595, 842))
    c.drawCentredString(297, 30, f'{n} / {len(scrittore.pages)}')
    c.save()
    pagina.merge_page(PdfReader(memoria).pages[0])
scrittore.write('numerato.pdf')
print(PdfReader('numerato.pdf').pages[1].extract_text().splitlines()[-1])
```

```uscita
2 / 2
```

## Sovrapporre un logo a ogni pagina {#py-logo-sopra}
sintassi: canvas.drawImage(file, x, y, width, height, mask='auto')
cosa: Il logo si disegna su una pagina in memoria e si sovrappone con `merge_page`. `mask='auto'` mantiene la trasparenza del PNG.
cerca: logo immagine sopra overlay stamp timbro intestazione ogni pagina merge_page png trasparente
concetto: documento.pdf-immagine-aggiungi
livello: medio

```python
from io import BytesIO

from pypdf import PdfReader, PdfWriter
from reportlab.pdfgen import canvas

memoria = BytesIO()
c = canvas.Canvas(memoria, pagesize=(595, 842))
c.drawImage('logo.png', 500, 770, width=60, height=60, mask='auto')
c.save()
scrittore = PdfWriter(clone_from='rubrica.pdf')
for pagina in scrittore.pages:
    pagina.merge_page(PdfReader(memoria).pages[0])
scrittore.write('con-logo.pdf')
print(len(PdfReader('con-logo.pdf').pages[0].images))
```

```uscita
1
```

## Mettere la filigrana dietro il testo {#py-filigrana-sotto}
sintassi: pagina.merge_page(filigrana, over=False)
cosa: Con `over=False` la pagina sovrapposta finisce sotto il contenuto esistente: il testo del documento resta leggibile.
cerca: filigrana sotto dietro under over=False watermark sfondo background testo leggibile
concetto: documento.pdf-filigrana
livello: medio
vedi: pdf.r-py-filigrana

```python
from pypdf import PdfReader, PdfWriter
from reportlab.pdfgen import canvas

c = canvas.Canvas('copia.pdf', pagesize=(595, 842))
c.setFillGray(0.85)
c.setFont('Helvetica-Bold', 80)
c.rotate(45)
c.drawString(180, 100, 'COPIA')
c.save()
scrittore = PdfWriter(clone_from='rubrica.pdf')
scrittore.pages[0].merge_page(PdfReader('copia.pdf').pages[0], over=False)
scrittore.write('sfondo.pdf')
print('COPIA' in PdfReader('sfondo.pdf').pages[0].extract_text())
```

```uscita
True
```

## Comprimere un PDF {#py-comprimi}
sintassi: pagina.compress_content_streams() · scrittore.compress_identical_objects()
cosa: Comprime i contenuti delle pagine e unifica gli oggetti uguali: il file si riduce, soprattutto se è stato creato senza compressione.
cerca: comprimere ridurre dimensione file compress size optimize ottimizzare peso pdf
concetto: documento.pdf-comprimi
livello: avanzato

```python
import os

from pypdf import PdfWriter

scrittore = PdfWriter(clone_from='rubrica.pdf')
for pagina in scrittore.pages:
    pagina.compress_content_streams()
scrittore.compress_identical_objects(remove_duplicates=True, remove_unreferenced=True)
scrittore.write('leggero.pdf')
print(os.path.getsize('leggero.pdf') > 0)
```

```uscita
True
```

## Impostare i permessi {#py-permessi}
sintassi: scrittore.encrypt(user_password, owner_password, permissions_flag=…)
cosa: Con password utente vuota il PDF si apre da tutti, ma la password del proprietario serve per cambiare i permessi, come stampare o copiare.
cerca: permessi permissions stampa copia modifica owner password UserAccessPermissions limitare protezione
concetto: documento.pdf-permessi
livello: avanzato
vedi: pdf.r-py-cifra

I permessi sono una richiesta al lettore del PDF: i programmi seri li rispettano, ma non sono una protezione vera.

```python
from pypdf import PdfReader, PdfWriter
from pypdf.constants import UserAccessPermissions

scrittore = PdfWriter(clone_from='rubrica.pdf')
scrittore.encrypt('', 'proprietario', permissions_flag=UserAccessPermissions.PRINT)
scrittore.write('solo-stampa.pdf')
lettore = PdfReader('solo-stampa.pdf')
print(lettore.is_encrypted, len(lettore.pages))
```

```uscita
True 2
```

## Togliere la password {#py-togli-password}
sintassi: lettore.decrypt(password) poi scrittore.append(lettore)
cosa: Dopo `decrypt` le pagine si leggono; copiandole in un nuovo `PdfWriter` senza `encrypt` il file salvato non ha più password.
cerca: togliere rimuovere password decrypt sbloccare unlock remove protection pdf cifrato
concetto: documento.pdf-decifra
livello: base
vedi: pdf.py-pypdf-cifrato

```python
from pypdf import PdfReader, PdfWriter

protetto = PdfWriter(clone_from='rubrica.pdf')
protetto.encrypt('segreto')
protetto.write('chiuso.pdf')

lettore = PdfReader('chiuso.pdf')
lettore.decrypt('segreto')
libero = PdfWriter(clone_from=lettore)
libero.write('aperto.pdf')
print(PdfReader('aperto.pdf').is_encrypted)
```

```uscita
False
```

## Aggiungere un collegamento con pypdf {#py-link}
sintassi: scrittore.add_annotation(page_number, Link(rect, url))
cosa: Crea un rettangolo cliccabile che apre un indirizzo web. `rect` è `(x sinistra, y basso, x destra, y alto)` in punti.
cerca: link collegamento url hyperlink annotazione Link rettangolo cliccabile add_annotation
concetto: documento.pdf-link
livello: medio

```python
from pypdf import PdfReader, PdfWriter
from pypdf.annotations import Link

scrittore = PdfWriter(clone_from='rubrica.pdf')
scrittore.add_annotation(
    page_number=0,
    annotation=Link(rect=(72, 700, 300, 730), url='https://example.com'),
)
scrittore.write('con-link.pdf')
print(len(PdfReader('con-link.pdf').pages[0]['/Annots']))
```

```uscita
1
```

## Allegare un file {#py-allega}
sintassi: scrittore.add_attachment(nome, dati)
cosa: Incorpora un file (byte) nel PDF; il lettore lo mostra nel pannello degli allegati. `lettore.attachments` li elenca.
cerca: allegato attachment incorporare file embed allegare csv nel pdf attachments
concetto: documento.pdf-allegati
livello: avanzato

```python
from pypdf import PdfReader, PdfWriter

scrittore = PdfWriter(clone_from='rubrica.pdf')
scrittore.add_attachment('rubrica.csv', open('rubrica.csv', 'rb').read())
scrittore.write('con-allegato.pdf')
print(list(PdfReader('con-allegato.pdf').attachments))
```

```uscita
['rubrica.csv']
```

## Aggiornare un solo metadato e tenere gli altri {#py-metadati-clone}
sintassi: scrittore.add_metadata({'/Title': …}) dopo clone_from
cosa: `clone_from` copia tutto il documento, metadati compresi; `add_metadata` aggiorna solo le chiavi indicate e lascia le altre.
cerca: metadati aggiornare modificare titolo autore clone_from add_metadata keywords parole chiave
concetto: documento.pdf-metadati-scrivi
livello: medio
vedi: pdf.r-py-metadati

```python
from pypdf import PdfReader, PdfWriter

scrittore = PdfWriter(clone_from='rubrica.pdf')
scrittore.add_metadata({'/Keywords': 'rubrica, contatti'})
scrittore.write('con-parole.pdf')
meta = PdfReader('con-parole.pdf').metadata
print(meta.title, '|', meta['/Keywords'])
```

```uscita
Rubrica | rubrica, contatti
```

## Compilare un modulo con menu e caselle {#py-modulo-tipi}
sintassi: update_page_form_field_values(pagina, {campo: valore})
cosa: Per un menu a tendina il valore è una delle voci; per una casella è il nome dello stato attivo, di solito `/Yes`.
cerca: modulo menu a tendina dropdown casella checkbox compilare campi acroform stato /Yes
concetto: documento.pdf-modulo-compila
livello: avanzato
vedi: pdf.r-py-modulo

```python
from pypdf import PdfReader, PdfWriter

scrittore = PdfWriter(clone_from='modulo.pdf')
scrittore.update_page_form_field_values(
    scrittore.pages[0], {'gruppo': 'Amici', 'preferito': '/Yes'}, auto_regenerate=False
)
scrittore.write('scelte.pdf')
campi = PdfReader('scelte.pdf').get_fields()
print(campi['gruppo']['/V'], campi['preferito']['/V'])
```

```uscita
Amici /Yes
```

## Appiattire un modulo compilato {#py-modulo-appiattisci}
sintassi: update_page_form_field_values(pagina, valori, flatten=True)
cosa: Con `flatten=True` i valori diventano testo fisso della pagina e i campi non sono più modificabili.
cerca: appiattire flatten modulo non modificabile bloccare campi compilato stampa definitivo
concetto: documento.pdf-modulo-appiattisci
livello: avanzato

```python
from pypdf import PdfReader, PdfWriter

scrittore = PdfWriter(clone_from='modulo.pdf')
scrittore.update_page_form_field_values(
    scrittore.pages[0], {'nome': 'Anna', 'cognome': 'Bianchi'}, flatten=True
)
scrittore.write('piatto.pdf')
print(PdfReader('piatto.pdf').pages[0].extract_text().count('Anna'))
```

## Lavorare in memoria con BytesIO {#py-memoria}
sintassi: PdfReader(BytesIO(byte)) · scrittore.write(BytesIO())
cosa: Lettura e scrittura accettano oggetti simili a file: utile quando il PDF arriva da una rete o da un database e non va salvato su disco.
cerca: BytesIO memoria bytes stream senza file http risposta upload in memory pdf
concetto: documento.pdf-memoria
livello: avanzato

```python
from io import BytesIO

from pypdf import PdfReader, PdfWriter

dati = open('rubrica.pdf', 'rb').read()
scrittore = PdfWriter(clone_from=PdfReader(BytesIO(dati)))
uscita = BytesIO()
scrittore.write(uscita)
print(len(PdfReader(BytesIO(uscita.getvalue())).pages))
```

```uscita
2
```

## Aprire un PDF danneggiato {#py-danneggiato}
sintassi: PdfReader(file, strict=False)
cosa: Con `strict=False` pypdf tollera gli errori di struttura (intestazione con byte in più, tabella dei riferimenti sfasata) e prova a leggere lo stesso.
cerca: danneggiato corrotto rotto repair riparare strict=False errore header startxref
concetto: documento.pdf-ripara
livello: avanzato

```python
from io import BytesIO

from pypdf import PdfReader, PdfWriter

rotto = b'JUNK ' + open('rubrica.pdf', 'rb').read()
lettore = PdfReader(BytesIO(rotto), strict=False)
scrittore = PdfWriter(clone_from=lettore)
scrittore.write('riparato.pdf')
print(len(PdfReader('riparato.pdf').pages))
```

```uscita
2
```
