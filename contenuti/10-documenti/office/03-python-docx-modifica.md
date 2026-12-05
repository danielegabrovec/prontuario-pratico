---
argomento: python-docx-modifica
titolo: Word con Python: leggere e modificare
intro: Aprire un .docx esistente, leggere paragrafi e tabelle, sostituire testo e riempire un modello con segnaposto.
---

## Aprire un documento Word {#py-docx-apri}
sintassi: Document('file.docx') · doc.paragraphs · doc.tables · doc.sections
cosa: `Document(percorso)` carica il file. Paragrafi, tabelle e sezioni sono liste che puoi percorrere.
cerca: open leggere aprire docx Document load caricare file word esistente
concetto: documento.docx-apri
livello: base
vedi: office.py-docx-crea, office.cs-word-apri, office.java-xwpf-apri

I paragrafi dentro le tabelle non stanno in `doc.paragraphs`, ma nelle celle.

```python
from docx import Document

doc = Document('rubrica.docx')
print(len(doc.paragraphs), len(doc.tables), len(doc.sections))
```

```uscita
8 1 1
```

## Leggere il testo di un documento {#py-docx-leggi-testo}
sintassi: [p.text for p in doc.paragraphs]
cosa: Ogni paragrafo ha la proprietà `text` con il testo dei suoi run uniti. Per il testo intero unisci i paragrafi con `\n`.
cerca: text estrarre testo paragrafi leggere contenuto extract plain text
concetto: documento.docx-leggi
livello: base
vedi: office.js-mammoth-testo, office.cs-word-leggi, office.java-xwpf-leggi

```python
from docx import Document

doc = Document('rubrica.docx')
testo = '\n'.join(p.text for p in doc.paragraphs if p.text)
print(doc.paragraphs[0].text)
print(len(testo.splitlines()), 'righe')
```

```uscita
Rubrica di prova
8 righe
```

## Leggere stile e formato {#py-docx-leggi-run}
sintassi: p.style.name · run.bold · run.italic · run.font.size
cosa: Lo stile del paragrafo dice se è un titolo o un elenco; i `run` dicono dove c’è grassetto o corsivo. Un `None` significa «come lo stile».
cerca: style name bold italic run formato titoli heading riconoscere grassetto leggere stile
livello: medio
vedi: office.py-docx-leggi-testo

```python
from docx import Document

doc = Document('rubrica.docx')
for p in doc.paragraphs[:3]:
    print(p.style.name, '|', p.text[:20])
print([r.text for p in doc.paragraphs for r in p.runs if r.bold])
```

```uscita
Title | Rubrica di prova
Normal | La rubrica del Pront
Heading 1 | Contatti
['otto contatti']
```

## Leggere una tabella {#py-docx-leggi-tabella}
sintassi: doc.tables[0].rows · riga.cells · cella.text
cosa: Una tabella è una lista di righe, ogni riga una lista di celle. Il contenuto di una cella è sempre testo.
cerca: table rows cells tabella leggere righe celle estrarre dati colonna
concetto: documento.docx-leggi-tabella
livello: base
vedi: office.py-docx-tabella-dizionari, office.cs-word-leggi-tabella, office.java-xwpf-leggi-tabella

Le celle unite compaiono più volte nella stessa riga, con lo stesso testo.

```python
from docx import Document

tabella = Document('rubrica.docx').tables[0]
for riga in tabella.rows[:3]:
    print([cella.text for cella in riga.cells])
```

```uscita
['Nome', 'Telefono', 'Email', 'Città']
['Anna Bianchi', '333 000 0101', 'anna@example.com', 'Roma']
['Marco Conti', '333 000 0102', 'marco@example.com', 'Milano']
```

## Trasformare una tabella in dizionari {#py-docx-tabella-dizionari}
sintassi: [dict(zip(intestazione, riga)) for riga in righe[1:]]
cosa: La prima riga fa da intestazione: con `zip` ogni riga diventa un dizionario con le colonne per nome.
cerca: dict zip intestazione colonne record lista dizionari tabella dati json
livello: medio

```python
from docx import Document

righe = [[c.text for c in r.cells] for r in Document('rubrica.docx').tables[0].rows]
contatti = [dict(zip(righe[0], riga)) for riga in righe[1:]]
print(len(contatti), contatti[0]['Nome'], contatti[-1]['Città'])
```

```uscita
8 Anna Bianchi Roma
```

## Leggere paragrafi e tabelle nell’ordine {#py-docx-ordine-corpo}
sintassi: doc.iter_inner_content()
cosa: `paragraphs` e `tables` sono due liste separate. `iter_inner_content` restituisce i blocchi nell’ordine in cui compaiono nel documento.
cerca: iter_inner_content ordine body blocchi paragrafi tabelle sequenza documento
livello: medio

```python
from docx import Document

doc = Document('rubrica.docx')
blocchi = [type(b).__name__ for b in doc.iter_inner_content()]
print(blocchi[:5])
```

```uscita
['Paragraph', 'Paragraph', 'Paragraph', 'Table', 'Paragraph']
```

## Leggere le proprietà del documento {#py-docx-proprieta-leggi}
sintassi: doc.core_properties.author · .title · .created · .modified
cosa: Autore, titolo e date di creazione e modifica stanno in `core_properties`. Le date sono oggetti `datetime`.
cerca: core_properties metadati autore titolo created modified last_modified_by data creazione
livello: medio
concetto: documento.docx-proprieta
vedi: office.py-docx-proprieta

```python
from docx import Document

proprieta = Document('rubrica.docx').core_properties
print(proprieta.title, '-', proprieta.author)
print(proprieta.created.year)
```

```uscita
Rubrica - Prontuario Pratico
2027
```

## Sostituire un testo {#py-docx-sostituisci}
sintassi: p.text = p.text.replace(vecchio, nuovo)
cosa: Assegnare `p.text` riscrive tutto il paragrafo in un unico run: il testo cambia ma si perde il formato interno (grassetto, corsivo).
cerca: replace sostituire cercare e sostituire testo find replace paragrafo cambiare parola
concetto: documento.docx-sostituisci
livello: base
vedi: office.py-docx-sostituisci-run, office.cs-word-sostituisci, office.java-xwpf-sostituisci

```python
from docx import Document

doc = Document('rubrica.docx')
for p in doc.paragraphs:
    if 'Rubrica' in p.text:
        p.text = p.text.replace('Rubrica', 'Agenda')
doc.save('agenda.docx')
print(Document('agenda.docx').paragraphs[0].text)
```

```uscita
Agenda di prova
```

## Sostituire senza perdere il formato {#py-docx-sostituisci-run}
sintassi: for run in p.runs: run.text = run.text.replace(vecchio, nuovo)
cosa: Cambiando il testo di ogni `run` il formato resta com’è. Il metodo non trova le parole spezzate su più run (Word spezza il testo per un correttore ortografico o una modifica).
cerca: replace run formato preservare grassetto sostituire mantenendo stile run.text spezzato
concetto: documento.docx-sostituisci
livello: medio

```python
from docx import Document

doc = Document('rubrica.docx')
p = doc.paragraphs[1]
for run in p.runs:
    run.text = run.text.replace('otto', '8').replace('Prontuario Pratico', 'Cerebro')
print([(r.text, r.bold) for r in p.runs])
```

```uscita
[('La rubrica del Cerebro contiene ', None), ('8 contatti', True), (' divisi in tre gruppi: Famiglia, Amici e Lavoro.', None)]
```

## Partire da un documento Word come modello {#py-docx-da-modello}
sintassi: Document('modello.docx') · doc.add_paragraph(testo, style='Nome stile')
cosa: Aprire un file esistente al posto di `Document()` ne eredita stili, margini, intestazioni e tema: il contenuto nuovo ha l’aspetto del modello. Salva con un altro nome per non perdere l’originale.
cerca: modello template stili ereditare documento esistente aggiungere contenuto carta intestata aziendale
livello: medio
vedi: office.py-docx-modello, office.py-docx-apri

Intestazioni e piè di pagina del modello restano uguali; gli stili si usano con il loro nome (`Light Grid Accent 1`).

```python
from docx import Document

doc = Document('rubrica.docx')
doc.add_heading('Appendice', level=1)
tabella = doc.add_table(rows=1, cols=2, style='Light Grid Accent 1')
tabella.rows[0].cells[0].text, tabella.rows[0].cells[1].text = 'Nome', 'Città'
doc.save('nuova-rubrica.docx')
print(len(Document('nuova-rubrica.docx').tables), 'tabelle')
```

```uscita
2 tabelle
```

## Riempire un modello con segnaposto {#py-docx-modello}
sintassi: «{{nome}}» nel documento · testo.replace('{{nome}}', valore)
cosa: Prepara in Word un modello con segnaposto come `{{nome}}` e sostituiscili da codice. Se il segnaposto è spezzato su più run, riscrivi il paragrafo nel primo run.
cerca: template modello segnaposto placeholder mail merge lettera stampa unione compilare moduli
livello: medio
concetto: documento.docx-sostituisci

```python
from docx import Document

doc = Document()
doc.add_paragraph('Gentile {{nome}}, il tuo numero è {{telefono}}.')
dati = {'{{nome}}': 'Anna Bianchi', '{{telefono}}': '333 000 0101'}
for p in doc.paragraphs:
    testo = p.text
    for chiave, valore in dati.items():
        testo = testo.replace(chiave, valore)
    p.runs[0].text = testo
    for run in p.runs[1:]:
        run.text = ''
print(doc.paragraphs[0].text)
```

```uscita
Gentile Anna Bianchi, il tuo numero è 333 000 0101.
```

## Sostituire anche in tabelle e intestazioni {#py-docx-sostituisci-ovunque}
sintassi: celle: tabella.rows[i].cells[j].paragraphs · sezione.header.paragraphs
cosa: `doc.paragraphs` salta le tabelle, le intestazioni e i piè di pagina. Un generatore che percorre tutti i contenitori li copre in un colpo.
cerca: tabelle intestazioni header footer celle paragrafi segnaposto generatore ovunque
livello: avanzato

Le tabelle annidate dentro una cella richiedono la stessa funzione, chiamata ricorsivamente.

```python
from docx import Document

def paragrafi(doc):
    yield from doc.paragraphs
    for riga in (r for t in doc.tables for r in t.rows):
        for cella in riga.cells:
            yield from cella.paragraphs
    for sezione in doc.sections:
        yield from sezione.header.paragraphs

doc = Document()
doc.sections[0].header.paragraphs[0].text = 'Rubrica {{anno}}'
doc.add_table(rows=1, cols=1).cell(0, 0).text = 'Anno {{anno}}'
print([p.text.replace('{{anno}}', '2027') for p in paragrafi(doc) if p.text])
```

```uscita
['Anno 2027', 'Rubrica 2027']
```

## Duplicare la riga modello di una tabella {#py-docx-modello-righe}
sintassi: copy.deepcopy(riga._tr) · tabella._tbl.append(copia)
cosa: Per avere una riga per ogni record con lo stesso formato, copia la riga modello con `deepcopy`, riempila e togli alla fine l’originale.
cerca: deepcopy riga modello duplicare riga tabella ciclo record formato stesso template righe
livello: avanzato

```python
from copy import deepcopy

from docx import Document

doc = Document()
tabella = doc.add_table(rows=1, cols=2, style='Table Grid')
riga_modello = tabella.rows[0]
for nome, citta in [('Anna Bianchi', 'Roma'), ('Marco Conti', 'Milano')]:
    copia = deepcopy(riga_modello._tr)
    tabella._tbl.append(copia)
    celle = tabella.rows[-1].cells
    celle[0].text, celle[1].text = nome, citta
tabella._tbl.remove(riga_modello._tr)
print([[c.text for c in r.cells] for r in tabella.rows])
```

```uscita
[['Anna Bianchi', 'Roma'], ['Marco Conti', 'Milano']]
```

## Eliminare un paragrafo {#py-docx-elimina-paragrafo}
sintassi: p._element.getparent().remove(p._element)
cosa: python-docx non ha `delete`: si toglie l’elemento XML dal suo contenitore. Lo stesso vale per le tabelle (`tabella._tbl`).
cerca: delete remove eliminare cancellare paragrafo rimuovere riga getparent elemento
livello: medio

```python
from docx import Document

doc = Document('rubrica.docx')
ultimo = doc.paragraphs[-1]
ultimo._element.getparent().remove(ultimo._element)
print(len(doc.paragraphs), doc.paragraphs[-1].text)
```

```uscita
7 2027-06-10: Anna Bianchi, 7 minuti
```

## Inserire un paragrafo prima di un altro {#py-docx-inserisci-prima}
sintassi: p.insert_paragraph_before(testo, style=None)
cosa: Inserisce un paragrafo nuovo subito prima di quello dato. Per inserire dopo, usa il paragrafo successivo oppure `add_paragraph` e poi sposta l’elemento.
cerca: insert_paragraph_before inserire in mezzo posizione prima dopo paragrafo nuovo punto preciso
livello: medio

```python
from docx import Document

doc = Document('rubrica.docx')
chiamate = next(p for p in doc.paragraphs if p.text == 'Chiamate')
chiamate.insert_paragraph_before('Totale: 78 minuti', style='Normal')
print([p.text for p in doc.paragraphs][3:6])
```

```uscita
['Totale: 78 minuti', 'Chiamate', '2027-05-03: Anna Bianchi, 12 minuti']
```

## Estrarre le immagini da un documento Word {#py-docx-immagini-estrai}
sintassi: doc.part.rels.values() · rel.reltype == RT.IMAGE · rel.target_part.blob
cosa: Le immagini sono parti del pacchetto collegate al documento: scorri le relazioni, tieni quelle di tipo immagine e scrivi i byte.
cerca: image immagini estrarre extract blob rels RT.IMAGE salvare foto media
livello: avanzato

```python
from docx import Document
from docx.opc.constants import RELATIONSHIP_TYPE as RT

doc = Document()
doc.add_picture('logo.png')
doc.save('con-logo.docx')
for rel in Document('con-logo.docx').part.rels.values():
    if rel.reltype == RT.IMAGE:
        nome = 'estratta.' + rel.target_part.partname.ext
        open(nome, 'wb').write(rel.target_part.blob)
        print(nome, len(rel.target_part.blob) > 0)
```

```uscita
estratta.png True
```

## Aggiungere e leggere i commenti {#py-docx-commento}
sintassi: doc.add_comment(runs, text, author, initials) · doc.comments
cosa: Dalla versione 1.2 python-docx scrive e legge i commenti di revisione, agganciati a uno o più run.
cerca: comment commenti revisione review annotazione add_comment autore note a margine
livello: avanzato
da: python-docx 1.2

```python
from docx import Document

doc = Document()
p = doc.add_paragraph('Telefono da verificare')
doc.add_comment(p.runs[0], text='Controlla il prefisso', author='Anna', initials='AB')
print([(c.author, c.text) for c in doc.comments])
```

```uscita
[('Anna', 'Controlla il prefisso')]
```
