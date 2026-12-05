---
argomento: js-docx
titolo: Word con JavaScript (docx)
intro: Creare file .docx con il pacchetto docx: un documento è un albero di oggetti Paragraph, Table e TextRun, poi si impacchetta con Packer.
---

## Creare un documento Word {#js-docx-crea}
sintassi: new Document({ sections: [{ children: [...] }] }) · Packer.toBuffer(doc)
cosa: Il documento si descrive con oggetti, poi `Packer.toBuffer` produce i byte del file. In Node li scrivi con `writeFileSync`; nel browser usa `Packer.toBlob`.
cerca: docx npm Document Packer toBuffer toBlob nuovo file word scrivere sections
concetto: documento.docx-crea
livello: base
vedi: office.py-docx-crea, office.cs-word-crea, office.java-xwpf-crea

Installa con `npm install docx`.

```js
import { readFileSync, writeFileSync } from 'node:fs'
import { Document, Packer, Paragraph } from 'docx'

const doc = new Document({
  sections: [{ children: [new Paragraph('Ciao dal Prontuario')] }],
})
writeFileSync('saluto.docx', await Packer.toBuffer(doc))
console.log(readFileSync('saluto.docx').subarray(0, 2).toString())
```

```uscita
PK
```

## Aggiungere un titolo {#js-docx-titolo}
sintassi: new Paragraph({ text, heading: HeadingLevel.HEADING_1 })
cosa: Un titolo è un paragrafo con la proprietà `heading`. `HeadingLevel.TITLE` è il titolo del documento, da `HEADING_1` a `HEADING_6` quelli numerati.
cerca: HeadingLevel heading title titolo capitolo livello HEADING_1
concetto: documento.docx-titolo
livello: base
vedi: office.py-docx-titolo, office.cs-word-titolo

```js
import { Document, HeadingLevel, Packer, Paragraph } from 'docx'
import mammoth from 'mammoth'

const doc = new Document({
  sections: [{ children: [new Paragraph({ text: 'Contatti', heading: HeadingLevel.HEADING_1 })] }],
})
const { value } = await mammoth.convertToHtml({ buffer: await Packer.toBuffer(doc) })
console.log(value)
```

```uscita
<h1>Contatti</h1>
```

## Aggiungere un paragrafo con più pezzi {#js-docx-paragrafo}
sintassi: new Paragraph({ children: [new TextRun(...), new TextRun(...)] })
cosa: Un paragrafo con `children` accoglie più `TextRun`, ognuno col suo formato. `new Paragraph('testo')` è la scorciatoia per un solo pezzo.
cerca: Paragraph TextRun children run testo paragrafo pezzi accodare
concetto: documento.docx-paragrafo
livello: base
vedi: office.py-docx-paragrafo, office.cs-word-formato

```js
import { Document, Packer, Paragraph, TextRun } from 'docx'
import mammoth from 'mammoth'

const paragrafo = new Paragraph({
  children: [new TextRun('Anna Bianchi lavora a Roma.'), new TextRun(' Telefono: 333 000 0101.')],
})
const doc = new Document({ sections: [{ children: [paragrafo] }] })
const { value } = await mammoth.extractRawText({ buffer: await Packer.toBuffer(doc) })
console.log(value.trim())
```

```uscita
Anna Bianchi lavora a Roma. Telefono: 333 000 0101.
```

## Grassetto, corsivo, colore e dimensione {#js-docx-formato}
sintassi: new TextRun({ text, bold: true, italics: true, color: 'C00000', size: 28, font: 'Arial' })
cosa: Il formato è nelle opzioni di `TextRun`. `size` è in mezzi punti: 28 vale 14 pt. Il colore è un esadecimale senza `#`.
cerca: TextRun bold italics underline color size font grassetto corsivo colore dimensione carattere
concetto: documento.docx-formato-testo
livello: base
vedi: office.py-docx-run-formato, office.cs-word-formato

```js
import { Document, Packer, Paragraph, TextRun } from 'docx'
import mammoth from 'mammoth'

const avviso = new TextRun({ text: 'Attenzione', bold: true, italics: true, color: 'C00000', size: 28 })
const doc = new Document({ sections: [{ children: [new Paragraph({ children: [avviso] })] }] })
const { value } = await mammoth.convertToHtml({ buffer: await Packer.toBuffer(doc) })
console.log(value)
```

```uscita
<p><strong><em>Attenzione</em></strong></p>
```

## Allineare e spaziare un paragrafo {#js-docx-allinea}
sintassi: new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, indent: { left: 720 } })
cosa: Allineamento, spaziatura e rientri sono opzioni del paragrafo. Spazi e rientri sono in «twip»: 20 twip fanno un punto, 567 un centimetro.
cerca: alignment AlignmentType spacing indent twip allineare centrato destra giustificato interlinea rientro
concetto: documento.docx-allinea
livello: medio
vedi: office.py-docx-allinea, office.cs-word-allinea

```js
import { AlignmentType, Document, Packer, Paragraph } from 'docx'
import mammoth from 'mammoth'

const titolo = new Paragraph({
  text: 'Rubrica 2027',
  alignment: AlignmentType.CENTER,
  spacing: { after: 240, line: 360 },
  indent: { left: 567 },
})
const doc = new Document({ sections: [{ children: [titolo] }] })
console.log((await mammoth.extractRawText({ buffer: await Packer.toBuffer(doc) })).value.trim())
```

```uscita
Rubrica 2027
```

## Elenco puntato e numerato {#js-docx-elenco}
sintassi: new Paragraph({ text, bullet: { level: 0 } }) · numbering: { reference, level }
cosa: L’elenco puntato si ottiene con `bullet`. Per quello numerato definisci una numerazione in `numbering.config` e agganciala col `reference`.
cerca: bullet numbering LevelFormat lista puntata numerata punti elenco reference config
concetto: documento.docx-elenco
livello: medio
vedi: office.py-docx-elenco, office.cs-word-elenco

```js
import { AlignmentType, Document, LevelFormat, Packer, Paragraph } from 'docx'
import mammoth from 'mammoth'

const livello = { level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.START }
const doc = new Document({
  numbering: { config: [{ reference: 'passi', levels: [livello] }] },
  sections: [{ children: [
    new Paragraph({ text: 'Apri la rubrica', numbering: { reference: 'passi', level: 0 } }),
    new Paragraph({ text: 'Chiama Anna', bullet: { level: 0 } }),
  ] }],
})
console.log((await mammoth.convertToHtml({ buffer: await Packer.toBuffer(doc) })).value)
```

```uscita
<ol><li>Apri la rubrica</li></ol><ul><li>Chiama Anna</li></ul>
```

## Creare una tabella {#js-docx-tabella}
sintassi: new Table({ rows: [new TableRow({ children: [new TableCell({ children: [new Paragraph(...)] })] })] })
cosa: Una tabella contiene righe, ogni riga celle, ogni cella dei paragrafi. Con `width` in percentuale occupa la larghezza della pagina.
cerca: Table TableRow TableCell WidthType tabella celle righe colonne griglia
concetto: documento.docx-tabella
livello: base
vedi: office.py-docx-tabella, office.cs-word-tabella, office.java-xwpf-tabella

Una cella non può restare senza paragrafi: Word segnala il file come danneggiato.

```js
import { Document, Packer, Paragraph, Table, TableCell, TableRow, WidthType } from 'docx'
import mammoth from 'mammoth'

const cella = (testo) => new TableCell({ children: [new Paragraph(testo)] })
const tabella = new Table({
  width: { size: 100, type: WidthType.PERCENTAGE },
  rows: [new TableRow({ children: [cella('Nome'), cella('Città')] })],
})
const doc = new Document({ sections: [{ children: [tabella] }] })
console.log((await mammoth.convertToHtml({ buffer: await Packer.toBuffer(doc) })).value)
```

```uscita
<table><tr><td><p>Nome</p></td><td><p>Città</p></td></tr></table>
```

## Riempire una tabella con i dati {#js-docx-tabella-dati}
sintassi: contatti.map((c) => new TableRow({ children: [...] }))
cosa: Costruisci le righe con `map` sull’elenco dei record. Le celle vogliono testo: converti i numeri con `String`.
cerca: map righe dati tabella elenco contatti ciclo intestazione generare
livello: medio
concetto: documento.docx-tabella
vedi: office.js-docx-tabella

```js
import { Document, Packer, Paragraph, Table, TableCell, TableRow } from 'docx'
import mammoth from 'mammoth'

const contatti = [['Anna Bianchi', 'Roma'], ['Marco Conti', 'Milano']]
const riga = (valori) => new TableRow({
  children: valori.map((v) => new TableCell({ children: [new Paragraph(v)] })),
})
const tabella = new Table({ rows: [riga(['Nome', 'Città']), ...contatti.map(riga)] })
const doc = new Document({ sections: [{ children: [tabella] }] })
const { value } = await mammoth.extractRawText({ buffer: await Packer.toBuffer(doc) })
console.log(value.split('\n\n').filter(Boolean).join(' | '))
```

```uscita
Nome | Città | Anna Bianchi | Roma | Marco Conti | Milano
```

## Inserire un’immagine {#js-docx-immagine}
sintassi: new ImageRun({ type: 'png', data: buffer, transformation: { width, height } })
cosa: `data` contiene i byte del file; `type` ne dice il formato (`png`, `jpg`, `gif`). Le misure sono in pixel a 96 dpi.
cerca: ImageRun immagine foto png jpg logo inserire transformation width height data buffer
concetto: documento.docx-immagine
livello: base
vedi: office.py-docx-immagine, office.cs-word-immagine, office.java-xwpf-immagine

```js
import { readFileSync } from 'node:fs'
import { Document, ImageRun, Packer, Paragraph } from 'docx'
import mammoth from 'mammoth'

const logo = new ImageRun({
  type: 'png',
  data: readFileSync('logo.png'),
  transformation: { width: 120, height: 120 },
})
const doc = new Document({ sections: [{ children: [new Paragraph({ children: [logo] })] }] })
const { value } = await mammoth.convertToHtml({ buffer: await Packer.toBuffer(doc) })
console.log(value.slice(0, 31))
```

```uscita
<p><img src="data:image/png;bas
```

## Interruzione di pagina {#js-docx-interruzione}
sintassi: new Paragraph({ children: [new PageBreak()] }) · new Paragraph({ pageBreakBefore: true })
cosa: `PageBreak` dentro un paragrafo chiude la pagina; `pageBreakBefore` fa partire il paragrafo su una pagina nuova.
cerca: PageBreak pageBreakBefore pagina nuova salto pagina interruzione
concetto: documento.docx-interruzione
livello: base
vedi: office.py-docx-interruzione-pagina, office.cs-word-interruzione

```js
import { Document, Packer, PageBreak, Paragraph, TextRun } from 'docx'
import mammoth from 'mammoth'

const doc = new Document({
  sections: [{ children: [
    new Paragraph({ children: [new TextRun('Prima pagina'), new PageBreak()] }),
    new Paragraph({ text: 'Seconda pagina' }),
  ] }],
})
console.log((await mammoth.extractRawText({ buffer: await Packer.toBuffer(doc) })).value.trim())
```

```uscita
Prima pagina

Seconda pagina
```

## Margini e orientamento della pagina {#js-docx-pagina}
sintassi: sections: [{ properties: { page: { size: { orientation }, margin: { top, left } } } }]
cosa: Le impostazioni di pagina stanno in `properties.page` di ogni sezione. I margini sono in twip (1440 = 2,54 cm).
cerca: page size orientation PageOrientation LANDSCAPE margin margini pagina orizzontale A4
livello: medio
concetto: documento.docx-margini
vedi: office.py-docx-margini

```js
import { Document, Packer, PageOrientation, Paragraph } from 'docx'
import JSZip from 'jszip'

const page = { size: { orientation: PageOrientation.LANDSCAPE }, margin: { left: 1134, right: 1134 } }
const doc = new Document({
  sections: [{ properties: { page }, children: [new Paragraph('Tabella larga')] }],
})
const zip = await JSZip.loadAsync(await Packer.toBuffer(doc))
for (const [nome, file] of Object.entries(zip.files)) {
  if (nome.endsWith('.xml') && (await file.async('string')).includes('w:orient="landscape"')) console.log(nome)
}
```

```uscita
word/document.xml
```

## Intestazione e numero di pagina {#js-docx-intestazione}
sintassi: sections: [{ headers: { default: new Header({...}) }, footers: { default: new Footer({...}) } }]
cosa: Intestazione e piè di pagina sono oggetti `Header` e `Footer` con dei paragrafi. `PageNumber.CURRENT` inserisce il numero della pagina corrente.
cerca: Header Footer PageNumber intestazione piè di pagina numero pagina numerazione TOTAL_PAGES
concetto: documento.docx-intestazione
livello: medio
vedi: office.py-docx-intestazione, office.cs-word-intestazione

```js
import { Document, Footer, Header, Packer, PageNumber, Paragraph, TextRun } from 'docx'
import JSZip from 'jszip'

const numero = new TextRun({ children: ['Pagina ', PageNumber.CURRENT] })
const headers = { default: new Header({ children: [new Paragraph('Rubrica del Prontuario')] }) }
const footers = { default: new Footer({ children: [new Paragraph({ children: [numero] })] }) }
const doc = new Document({ sections: [{ headers, footers, children: [new Paragraph('Testo')] }] })
const zip = await JSZip.loadAsync(await Packer.toBuffer(doc))
console.log(Object.keys(zip.files).filter((n) => /word\/(header|footer)\d\.xml/.test(n)))
```

```uscita
[ 'word/header1.xml', 'word/footer1.xml' ]
```

## Stile di paragrafo personalizzato {#js-docx-stile}
sintassi: styles: { paragraphStyles: [{ id, name, basedOn, run }] } · new Paragraph({ style: id })
cosa: Definisci lo stile una volta in `styles.paragraphStyles` e applicalo con `style: 'id'`. Con `basedOn` erediti il resto da un altro stile.
cerca: styles paragraphStyles stile personalizzato basedOn style id riusabile
concetto: documento.docx-stile
livello: medio
vedi: office.py-docx-stile-nuovo, office.cs-word-stile

```js
import { Document, Packer, Paragraph } from 'docx'
import mammoth from 'mammoth'

const avviso = { id: 'Avviso', name: 'Avviso', basedOn: 'Normal', run: { bold: true, color: 'C00000' } }
const doc = new Document({
  styles: { paragraphStyles: [avviso] },
  sections: [{ children: [new Paragraph({ text: 'Chiudi la porta', style: 'Avviso' })] }],
})
console.log((await mammoth.extractRawText({ buffer: await Packer.toBuffer(doc) })).value.trim())
```

```uscita
Chiudi la porta
```

## Cambiare il carattere di tutto il documento {#js-docx-carattere-base}
sintassi: styles: { default: { document: { run: { font, size } } } }
cosa: `styles.default.document` fissa carattere e dimensione di base; `heading1`, `heading2`… cambiano i singoli titoli. La dimensione è in mezzi punti.
cerca: styles default font base carattere predefinito tema dimensione tutto il testo heading1
livello: medio
vedi: office.py-docx-stile-normale
prova: compila

```js
import { Document, Packer, Paragraph } from 'docx'

const doc = new Document({
  styles: {
    default: {
      document: { run: { font: 'Arial', size: 22 } },
      heading1: { run: { size: 36, bold: true, color: '1F3864' } },
    },
  },
  sections: [{ children: [new Paragraph('Testo in Arial 11')] }],
})
const buffer = await Packer.toBuffer(doc)
console.log(buffer.length)
```

## Inserire un collegamento ipertestuale {#js-docx-collegamento}
sintassi: new ExternalHyperlink({ link: url, children: [new TextRun({ text, style: 'Hyperlink' })] })
cosa: `ExternalHyperlink` va dentro i `children` di un paragrafo e contiene i `TextRun` del testo cliccabile. Lo stile `Hyperlink` dà colore e sottolineatura.
cerca: ExternalHyperlink link url collegamento ipertestuale hyperlink indirizzo web InternalHyperlink
concetto: documento.docx-collegamento
livello: medio

```js
import { Document, ExternalHyperlink, Packer, Paragraph, TextRun } from 'docx'
import mammoth from 'mammoth'

const testo = new TextRun({ text: 'example.com', style: 'Hyperlink' })
const link = new ExternalHyperlink({ link: 'https://example.com', children: [testo] })
const doc = new Document({ sections: [{ children: [new Paragraph({ children: [new TextRun('Sito: '), link] })] }] })
const { value } = await mammoth.convertToHtml({ buffer: await Packer.toBuffer(doc) })
console.log(value)
```

```uscita
<p>Sito: <a href="https://example.com">example.com</a></p>
```

## Riempire un modello Word con patchDocument {#js-docx-patch}
sintassi: await patchDocument({ outputType: 'nodebuffer', data: byte, patches: { nome: { type: PatchType.PARAGRAPH, children: [...] } } })
cosa: Per cambiare un `.docx` esistente c’è `patchDocument`: sostituisce i segnaposto `{{nome}}` e lascia intatti stili e tabelle. Le chiavi di `patches` sono i nomi tra le doppie graffe.
cerca: docx patchDocument modello template segnaposto placeholder sostituire testo word esistente node
concetto: documento.docx-sostituisci
livello: medio
vedi: office.py-docx-modello, office.js-mammoth-testo

Con `PatchType.DOCUMENT` al posto di `PARAGRAPH` il segnaposto può essere sostituito da interi paragrafi e tabelle.

```js
import { Document, Packer, Paragraph, patchDocument, PatchType, TextRun } from 'docx'
import mammoth from 'mammoth'

const testo = 'Gentile {{nome}}, il tuo numero è {{telefono}}.'
const modello = await Packer.toBuffer(new Document({ sections: [{ children: [new Paragraph(testo)] }] }))
const byte = await patchDocument({
  outputType: 'nodebuffer',
  data: modello,
  patches: {
    nome: { type: PatchType.PARAGRAPH, children: [new TextRun('Anna Bianchi')] },
    telefono: { type: PatchType.PARAGRAPH, children: [new TextRun({ text: '333 000 0101', bold: true })] },
  },
})
console.log((await mammoth.extractRawText({ buffer: byte })).value.trim())
```

```uscita
Gentile Anna Bianchi, il tuo numero è 333 000 0101.
```

## Impostare titolo e autore {#js-docx-proprieta}
sintassi: new Document({ title, creator, description, sections })
cosa: Le proprietà del file si passano al costruttore di `Document`, accanto alle sezioni.
cerca: title creator description keywords autore titolo proprietà metadati core properties
concetto: documento.docx-proprieta
livello: medio
vedi: office.py-docx-proprieta

```js
import { Document, Packer, Paragraph } from 'docx'
import JSZip from 'jszip'

const doc = new Document({
  title: 'Rubrica',
  creator: 'Prontuario Pratico',
  sections: [{ children: [new Paragraph('Contenuto')] }],
})
const zip = await JSZip.loadAsync(await Packer.toBuffer(doc))
console.log((await zip.file('docProps/core.xml').async('string')).includes('<dc:title>Rubrica</dc:title>'))
```

```uscita
true
```
