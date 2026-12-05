---
argomento: ricette
titolo: Ricette pronte
intro: Sei compiti completi con Word e PowerPoint: lettere da un modello, report con grafico, presentazione dai dati, tabella in CSV.
---

## Python: una lettera Word per ogni contatto {#py-docx-ricetta-lettere}
tipo: ricetta
cosa: Prepara un modello `.docx` con segnaposto `{{nome}}` e produce una lettera personalizzata per ogni contatto della rubrica.
cerca: lettere modello mail merge stampa unione segnaposto template python-docx personalizzate massivo
livello: medio
vedi: office.py-docx-modello, office.py-docx-sostituisci-run

### 1. Preparare il modello
cosa: Il modello è un normale documento Word con segnaposto fra doppie graffe. In pratica lo disegni in Word; qui lo costruiamo da codice.

```python
modello = Document()
modello.add_paragraph('Gentile {{nome}} {{cognome}},')
modello.save('modello.docx')
```

### 2. Sostituire i segnaposto in un paragrafo
cosa: Il testo di un paragrafo può essere spezzato su più run: si riscrive tutto nel primo run e si svuotano gli altri.

```python
def riempi(doc, dati):
    for p in doc.paragraphs:
        testo = p.text
        for chiave, valore in dati.items():
            testo = testo.replace('{{' + chiave + '}}', valore)
        if testo != p.text:
            p.runs[0].text = testo
            for run in p.runs[1:]:
                run.text = ''
```

### 3. Una lettera per contatto
cosa: Per ogni contatto riapri il modello pulito, riempilo e salvalo con un nome diverso.

```python
for contatto in contatti:
    lettera = Document('modello.docx')
    riempi(lettera, contatto)
    lettera.save(f"lettera-{contatto['cognome'].lower()}.docx")
```

### Completo

```python
from docx import Document

contatti = [
    {'nome': 'Anna', 'cognome': 'Bianchi', 'telefono': '333 000 0101'},
    {'nome': 'Marco', 'cognome': 'Conti', 'telefono': '333 000 0102'},
]

modello = Document()
modello.add_paragraph('Gentile {{nome}} {{cognome}},')
modello.add_paragraph('ti scriviamo al numero {{telefono}} per confermare l’appuntamento.')
modello.save('modello.docx')


def riempi(doc, dati):
    for p in doc.paragraphs:
        testo = p.text
        for chiave, valore in dati.items():
            testo = testo.replace('{{' + chiave + '}}', valore)
        if testo != p.text:
            p.runs[0].text = testo
            for run in p.runs[1:]:
                run.text = ''


for contatto in contatti:
    lettera = Document('modello.docx')
    riempi(lettera, contatto)
    lettera.save(f"lettera-{contatto['cognome'].lower()}.docx")

for p in Document('lettera-conti.docx').paragraphs:
    print(p.text)
```

```uscita
Gentile Marco Conti,
ti scriviamo al numero 333 000 0102 per confermare l’appuntamento.
```

## Python: report Word con tabella e grafico {#py-docx-ricetta-report}
tipo: ricetta
cosa: Un report con titolo, riepilogo, tabella dei minuti di chiamata per contatto e un grafico a barre disegnato con matplotlib.
cerca: report relazione grafico matplotlib tabella immagine savefig documento automatico python-docx
livello: medio
vedi: office.py-docx-tabella-dati, office.py-docx-immagine

### 1. Preparare i dati
cosa: Un dizionario nome → minuti serve sia per la tabella sia per il grafico.

```python
minuti = {'Anna Bianchi': 19, 'Marco Conti': 22, 'Giulia Amato': 25}
```

### 2. Disegnare il grafico
cosa: Salva il grafico come PNG: python-docx inserisce solo file immagine. In uno script senza finestre usa il backend `Agg`.

```python
figura, asse = plt.subplots(figsize=(6, 3))
asse.barh(list(minuti), list(minuti.values()), color='#1F3864')
figura.tight_layout()
figura.savefig('minuti.png', dpi=120)
```

### 3. Titolo, riepilogo e tabella
cosa: Il titolo ha livello 0; la tabella usa uno degli stili integrati del modello di base.

```python
doc.add_heading('Chiamate della rubrica', level=0)
tabella = doc.add_table(rows=1, cols=2, style='Light Grid Accent 1')
```

### 4. Grafico e piè di pagina
cosa: L’immagine si aggiunge in un nuovo paragrafo, che poi si può centrare.

```python
doc.add_picture('minuti.png', width=Cm(14))
doc.paragraphs[-1].alignment = WD_ALIGN_PARAGRAPH.CENTER
```

### Completo

```python
import matplotlib.pyplot as plt
from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Cm

minuti = {'Anna Bianchi': 19, 'Marco Conti': 22, 'Giulia Amato': 25, 'Luca Ferri': 9, 'Paolo Galli': 3}

figura, asse = plt.subplots(figsize=(6, 3))
asse.barh(list(minuti), list(minuti.values()), color='#1F3864')
asse.set_xlabel('Minuti')
figura.tight_layout()
figura.savefig('minuti.png', dpi=120)

doc = Document()
doc.add_heading('Chiamate della rubrica', level=0)
doc.add_paragraph(f'Totale: {sum(minuti.values())} minuti in {len(minuti)} contatti.')
tabella = doc.add_table(rows=1, cols=2, style='Light Grid Accent 1')
tabella.rows[0].cells[0].text, tabella.rows[0].cells[1].text = 'Contatto', 'Minuti'
for nome, valore in minuti.items():
    riga = tabella.add_row().cells
    riga[0].text, riga[1].text = nome, str(valore)
doc.add_picture('minuti.png', width=Cm(14))
doc.paragraphs[-1].alignment = WD_ALIGN_PARAGRAPH.CENTER
doc.sections[0].footer.paragraphs[0].text = 'Rubrica del Prontuario'
doc.save('report.docx')

letto = Document('report.docx')
print(len(letto.tables[0].rows), 'righe,', len(letto.inline_shapes), 'immagine')
```

```uscita
6 righe, 1 immagine
```

## Python: presentazione dai gruppi della rubrica {#py-pptx-ricetta-gruppi}
tipo: ricetta
cosa: Crea una presentazione con una copertina e una diapositiva per ogni gruppo, con l’elenco dei contatti e le note del relatore.
cerca: presentazione automatica gruppi elenco diapositive ciclo dati python-pptx slide deck generare
livello: medio
vedi: office.py-pptx-diapositiva, office.py-pptx-note

### 1. Copertina
cosa: Il layout 0 ha due segnaposto: il titolo e il sottotitolo (indice 1).

```python
copertina = prs.slides.add_slide(prs.slide_layouts[0])
copertina.shapes.title.text = 'La rubrica'
```

### 2. Una diapositiva per gruppo
cosa: Il layout 1 ha titolo e corpo. Il primo contatto va in `text`, gli altri in paragrafi aggiunti.

```python
testo = diapositiva.placeholders[1].text_frame
testo.text = persone[0]
for persona in persone[1:]:
    testo.add_paragraph().text = persona
```

### 3. Note e salvataggio
cosa: Le note si creano alla prima richiesta di `notes_slide`.

```python
diapositiva.notes_slide.notes_text_frame.text = f'{len(persone)} contatti'
prs.save('gruppi.pptx')
```

### Completo

```python
from pptx import Presentation

gruppi = {
    'Famiglia': ['Anna Bianchi', 'Paolo Galli'],
    'Amici': ['Giulia Amato', 'Sara Bruni', 'Elena Costa'],
    'Lavoro': ['Marco Conti', 'Luca Ferri'],
}

prs = Presentation()
copertina = prs.slides.add_slide(prs.slide_layouts[0])
copertina.shapes.title.text = 'La rubrica'
copertina.placeholders[1].text = f'{sum(len(p) for p in gruppi.values())} contatti in {len(gruppi)} gruppi'

for nome, persone in gruppi.items():
    diapositiva = prs.slides.add_slide(prs.slide_layouts[1])
    diapositiva.shapes.title.text = nome
    testo = diapositiva.placeholders[1].text_frame
    testo.text = persone[0]
    for persona in persone[1:]:
        testo.add_paragraph().text = persona
    diapositiva.notes_slide.notes_text_frame.text = f'{len(persone)} contatti nel gruppo {nome}'
prs.save('gruppi.pptx')

for diapositiva in Presentation('gruppi.pptx').slides:
    print(diapositiva.shapes.title.text)
```

```uscita
La rubrica
Famiglia
Amici
Lavoro
```

## JavaScript: report Word con numeri di pagina {#js-docx-ricetta-report}
tipo: ricetta
cosa: Con il pacchetto docx crei un elenco contatti in tabella, con intestazione, piè di pagina numerato e titolo, e lo rileggi con mammoth.
cerca: report docx tabella intestazione piè di pagina Packer mammoth elenco contatti node
livello: medio
vedi: office.js-docx-tabella, office.js-docx-intestazione

### 1. Funzioni per celle e righe
cosa: Due piccole funzioni evitano di ripetere `new TableCell(...)` per ogni valore. Le celle vogliono sempre un paragrafo.

```js
const cella = (testo, grassetto = false) => new TableCell({
  children: [new Paragraph({ children: [new TextRun({ text: testo, bold: grassetto })] })],
})
const riga = (valori, grassetto) => new TableRow({ children: valori.map((v) => cella(v, grassetto)) })
```

### 2. Intestazione e piè di pagina
cosa: Header e Footer si passano alla sezione. `PageNumber.CURRENT` va dentro un `TextRun`.

```js
const headers = { default: new Header({ children: [new Paragraph('Rubrica del Prontuario')] }) }
```

### 3. Impacchettare e rileggere
cosa: `Packer.toBuffer` dà i byte; con mammoth verifichi il risultato come HTML.

```js
writeFileSync('report.docx', await Packer.toBuffer(doc))
```

### Completo

```js
import { writeFileSync } from 'node:fs'
import { AlignmentType, Document, Footer, Header, HeadingLevel, Packer, PageNumber, Paragraph, Table, TableCell, TableRow, TextRun, WidthType } from 'docx'
import mammoth from 'mammoth'

const contatti = [
  ['Anna Bianchi', '333 000 0101', 'Roma'],
  ['Marco Conti', '333 000 0102', 'Milano'],
  ['Giulia Amato', '333 000 0103', 'Torino'],
]

const cella = (testo, grassetto = false) => new TableCell({
  children: [new Paragraph({ children: [new TextRun({ text: testo, bold: grassetto })] })],
})
const riga = (valori, grassetto) => new TableRow({ children: valori.map((v) => cella(v, grassetto)) })

const tabella = new Table({
  width: { size: 100, type: WidthType.PERCENTAGE },
  rows: [riga(['Nome', 'Telefono', 'Città'], true), ...contatti.map((c) => riga(c))],
})
const numero = new TextRun({ children: ['Pagina ', PageNumber.CURRENT] })
const doc = new Document({
  creator: 'Prontuario Pratico',
  sections: [{
    headers: { default: new Header({ children: [new Paragraph('Rubrica del Prontuario')] }) },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [numero] })] }) },
    children: [new Paragraph({ text: 'Elenco contatti', heading: HeadingLevel.HEADING_1 }), tabella],
  }],
})
writeFileSync('report.docx', await Packer.toBuffer(doc))

const { value } = await mammoth.convertToHtml({ path: 'report.docx' })
console.log(value.match(/<tr>/g).length, 'righe')
```

```uscita
4 righe
```

## C#: esportare la tabella di un Word in CSV {#cs-word-ricetta-csv}
tipo: ricetta
cosa: Legge la prima tabella di un `.docx` con Open XML e la scrive in un file CSV, con le virgolette dove servono.
cerca: tabella word csv esportare convertire OpenXml Table TableRow TableCell WriteAllLines estrarre dati
livello: medio
vedi: office.cs-word-leggi-tabella, office.py-docx-tabella-dizionari

### 1. Aprire il documento e trovare la tabella
cosa: Apri in sola lettura e prendi la prima tabella del corpo.

```csharp
using var doc = WordprocessingDocument.Open("rubrica.docx", false);
var tabella = doc.MainDocumentPart!.Document.Body!.Elements<Table>().First();
```

### 2. Proteggere i valori con virgole o virgolette
cosa: Un valore che contiene virgole o virgolette va tra virgolette, e le virgolette interne si raddoppiano.

```csharp
string Csv(string valore) => valore.Contains(',') || valore.Contains('"') ? $"\"{valore.Replace("\"", "\"\"")}\"" : valore;
```

### 3. Una riga di testo per riga di tabella
cosa: Per ogni `TableRow` unisci i testi delle celle con la virgola e scrivi tutto con `File.WriteAllLines`.

```csharp
var righe = tabella.Elements<TableRow>().Select(r => string.Join(",", r.Elements<TableCell>().Select(c => Csv(c.InnerText))));
File.WriteAllLines("contatti.csv", righe);
```

### Completo

```csharp
#:package DocumentFormat.OpenXml@3.5.1

using DocumentFormat.OpenXml.Packaging;
using DocumentFormat.OpenXml.Wordprocessing;

string Csv(string valore) =>
    valore.Contains(',') || valore.Contains('"') ? $"\"{valore.Replace("\"", "\"\"")}\"" : valore;

using var doc = WordprocessingDocument.Open("rubrica.docx", false);
var tabella = doc.MainDocumentPart!.Document.Body!.Elements<Table>().First();
var righe = tabella.Elements<TableRow>()
    .Select(r => string.Join(",", r.Elements<TableCell>().Select(c => Csv(c.InnerText))));
File.WriteAllLines("contatti.csv", righe);

var letto = File.ReadAllLines("contatti.csv");
Console.WriteLine(letto.Length + " righe");
Console.WriteLine(letto[1]);
```

```uscita
9 righe
Anna Bianchi,333 000 0101,anna@example.com,Roma
```

## Java: report Word con titolo, tabella e immagine {#java-xwpf-ricetta-report}
tipo: ricetta
cosa: Con Apache POI crei un documento con un titolo in grande, una tabella di contatti e il logo, e lo rileggi per controllare.
cerca: report docx poi xwpf tabella immagine logo createTable addPicture java automatico
livello: medio
vedi: office.java-xwpf-tabella, office.java-xwpf-immagine

### 1. Titolo
cosa: Un documento nuovo non ha stili: il titolo si ottiene con grassetto e dimensione sul run.

```java
XWPFRun titolo = doc.createParagraph().createRun();
titolo.setText("Elenco contatti");
titolo.setBold(true);
titolo.setFontSize(20);
```

### 2. Tabella
cosa: `createTable(1, 2)` crea la riga di intestazione; ogni contatto aggiunge una riga con `createRow`.

```java
XWPFTable tabella = doc.createTable(1, 2);
tabella.getRow(0).getCell(0).setText("Nome");
XWPFTableRow riga = tabella.createRow();
```

### 3. Logo e salvataggio
cosa: L’immagine si legge da un flusso; `Units.toEMU` converte i punti nell’unità di misura di Word (EMU).

```java
try (FileInputStream logo = new FileInputStream("logo.png")) {
    doc.createParagraph().createRun().addPicture(logo, XWPFDocument.PICTURE_TYPE_PNG, "logo.png", Units.toEMU(60), Units.toEMU(60));
}
```

### Completo

```java
import java.io.FileInputStream;
import java.io.FileOutputStream;
import org.apache.poi.util.Units;
import org.apache.poi.xwpf.usermodel.*;

String[][] contatti = {{"Anna Bianchi", "Roma"}, {"Marco Conti", "Milano"}, {"Giulia Amato", "Torino"}};

try (XWPFDocument doc = new XWPFDocument(); FileOutputStream out = new FileOutputStream("report.docx")) {
    XWPFRun titolo = doc.createParagraph().createRun();
    titolo.setText("Elenco contatti");
    titolo.setBold(true);
    titolo.setFontSize(20);

    XWPFTable tabella = doc.createTable(1, 2);
    tabella.getRow(0).getCell(0).setText("Nome");
    tabella.getRow(0).getCell(1).setText("Città");
    for (String[] contatto : contatti) {
        XWPFTableRow riga = tabella.createRow();
        riga.getCell(0).setText(contatto[0]);
        riga.getCell(1).setText(contatto[1]);
    }

    try (FileInputStream logo = new FileInputStream("logo.png")) {
        doc.createParagraph().createRun().addPicture(
            logo, XWPFDocument.PICTURE_TYPE_PNG, "logo.png", Units.toEMU(60), Units.toEMU(60));
    }
    doc.write(out);
}

try (FileInputStream in = new FileInputStream("report.docx"); XWPFDocument doc = new XWPFDocument(in)) {
    System.out.println(doc.getTables().get(0).getNumberOfRows() + " righe, " + doc.getAllPictures().size() + " immagine");
}
```

```uscita
4 righe, 1 immagine
```
