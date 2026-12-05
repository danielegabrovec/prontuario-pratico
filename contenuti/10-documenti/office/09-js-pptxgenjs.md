---
argomento: js-pptxgenjs
titolo: PowerPoint con JavaScript (PptxGenJS)
intro: Creare presentazioni .pptx con PptxGenJS: ogni diapositiva si riempie con addText, addImage, addTable e addChart. Le misure sono in pollici.
---

## Creare una presentazione {#js-pptx-crea}
sintassi: new PptxGenJS() · pptx.addSlide() · await pptx.writeFile({ fileName })
cosa: Crei l’oggetto, aggiungi le diapositive, poi scrivi il file. In Node `writeFile` crea il file su disco; nel browser avvia il download.
cerca: pptxgenjs PptxGenJS addSlide writeFile nuova presentazione powerpoint pptx npm scrivere
concetto: documento.pptx-crea
livello: base
vedi: office.py-pptx-crea, office.cs-pptx-crea, office.java-xslf-crea

Installa con `npm install pptxgenjs`. Il formato predefinito è 16:9 (10 × 5,625 pollici).

```js
import { readFileSync } from 'node:fs'
import JSZip from 'jszip'
import PptxGenJS from 'pptxgenjs'

const pptx = new PptxGenJS()
pptx.addSlide().addText('Rubrica di prova', { x: 1, y: 1, fontSize: 32 })
pptx.addSlide().addText('I gruppi', { x: 1, y: 1, fontSize: 32 })
await pptx.writeFile({ fileName: 'rubrica.pptx' })
const zip = await JSZip.loadAsync(readFileSync('rubrica.pptx'))
console.log(zip.file(/ppt\/slides\/slide\d+\.xml/).length, 'diapositive')
```

```uscita
2 diapositive
```

## Aggiungere un testo {#js-pptx-testo}
sintassi: slide.addText(testo, { x, y, w, h, fontSize, color, align })
cosa: `x`, `y`, `w` e `h` sono in pollici dall’angolo in alto a sinistra. Senza `w` e `h` la casella si adatta al testo.
cerca: addText casella posizione x y w h pollici fontSize color align
concetto: documento.pptx-testo
livello: base
vedi: office.py-pptx-testo, office.js-pptx-formato

```js
import PptxGenJS from 'pptxgenjs'

const pptx = new PptxGenJS()
const slide = pptx.addSlide()
slide.addText('Chiamare Anna entro venerdì', { x: 0.5, y: 0.5, w: 8, h: 1, fontSize: 24, color: '1F3864' })
const buffer = await pptx.write({ outputType: 'nodebuffer' })
console.log(buffer.length > 1000)
```

```uscita
true
```

## Elenco puntato {#js-pptx-elenco}
sintassi: slide.addText([{ text, options: { bullet: true } }, …], { x, y, w, h })
cosa: Passa un array di pezzi di testo, uno per punto. Con `breakLine: true` ogni pezzo va su una riga; `bullet: { type: 'number' }` numera.
cerca: bullet elenco puntato numerato lista addText array breakLine punti diapositiva indent
livello: base
vedi: office.py-pptx-diapositiva

```js
import PptxGenJS from 'pptxgenjs'

const pptx = new PptxGenJS()
const slide = pptx.addSlide()
const punti = ['Famiglia', 'Amici', 'Lavoro'].map((testo) => ({ text: testo, options: { bullet: true, breakLine: true } }))
slide.addText(punti, { x: 1, y: 1, w: 5, h: 2, fontSize: 20 })
console.log(punti.length, 'punti')
await pptx.writeFile({ fileName: 'elenco.pptx' })
```

```uscita
3 punti
```

## Formattare il testo {#js-pptx-formato}
sintassi: { bold, italic, underline, fontFace, fontSize, color, align, valign }
cosa: Le opzioni di formato stanno accanto a quelle di posizione. Se le metti in un pezzo di testo valgono solo per quel pezzo, così puoi mischiare stili nella stessa casella.
cerca: bold italic underline fontFace fontSize color align valign grassetto corsivo colore carattere
concetto: documento.pptx-formato-testo
livello: base
vedi: office.py-pptx-formato

```js
import PptxGenJS from 'pptxgenjs'

const pptx = new PptxGenJS()
const slide = pptx.addSlide()
slide.addText([
  { text: 'Nome: ', options: { fontFace: 'Arial', fontSize: 20 } },
  { text: 'Anna Bianchi', options: { bold: true, color: 'C00000', fontSize: 20 } },
], { x: 1, y: 1, w: 8, h: 1, align: 'center' })
console.log((await pptx.write({ outputType: 'nodebuffer' })).length > 1000)
```

```uscita
true
```

## Inserire un’immagine {#js-pptx-immagine}
sintassi: slide.addImage({ path, x, y, w, h })
cosa: `path` è un file locale o un URL; con `data` passi invece il contenuto in base64. L’immagine viene scalata a `w` e `h`: dai tu le proporzioni giuste.
cerca: addImage immagine foto logo png jpg path data base64 inserire sizing
concetto: documento.pptx-immagine
livello: base
vedi: office.py-pptx-immagine

```js
import { readFileSync } from 'node:fs'
import JSZip from 'jszip'
import PptxGenJS from 'pptxgenjs'

const pptx = new PptxGenJS()
pptx.addSlide().addImage({ path: 'logo.png', x: 1, y: 1, w: 2, h: 2 })
const zip = await JSZip.loadAsync(await pptx.write({ outputType: 'nodebuffer' }))
console.log(zip.file(/ppt\/media\//).length, 'immagine')
```

```uscita
1 immagine
```

## Inserire una tabella {#js-pptx-tabella}
sintassi: slide.addTable(righe, { x, y, w, colW, border })
cosa: `righe` è un array di array: ogni cella è un testo oppure `{ text, options }`. Con `border` aggiungi i bordi e con `fill` colori lo sfondo.
cerca: addTable tabella righe celle colW rowH border fill intestazione dati diapositiva
concetto: documento.pptx-tabella
livello: base
vedi: office.py-pptx-tabella

```js
import PptxGenJS from 'pptxgenjs'

const pptx = new PptxGenJS()
const intestazione = ['Nome', 'Città'].map((text) => ({ text, options: { bold: true, fill: { color: 'D9E2F3' } } }))
const righe = [intestazione, ['Anna Bianchi', 'Roma'], ['Marco Conti', 'Milano']]
pptx.addSlide().addTable(righe, { x: 1, y: 1, w: 6, border: { type: 'solid', color: '999999', pt: 1 } })
console.log(righe.length, 'righe')
await pptx.writeFile({ fileName: 'tabella.pptx' })
```

```uscita
3 righe
```

## Inserire un grafico {#js-pptx-grafico}
sintassi: slide.addChart(pptx.charts.BAR, [{ name, labels, values }], { x, y, w, h })
cosa: Ogni serie ha un nome, le etichette e i valori. Il tipo è in `pptx.charts`: `BAR`, `LINE`, `PIE`, `DOUGHNUT`, `AREA`, `SCATTER`.
cerca: addChart charts BAR LINE PIE grafico barre torta linee serie labels values
concetto: documento.pptx-grafico
livello: medio
vedi: office.py-pptx-grafico

```js
import JSZip from 'jszip'
import PptxGenJS from 'pptxgenjs'

const pptx = new PptxGenJS()
const serie = [{ name: 'Contatti', labels: ['Famiglia', 'Amici', 'Lavoro'], values: [2, 3, 2] }]
pptx.addSlide().addChart(pptx.charts.BAR, serie, { x: 1, y: 1, w: 7, h: 4, barDir: 'col' })
const zip = await JSZip.loadAsync(await pptx.write({ outputType: 'nodebuffer' }))
console.log(zip.file(/ppt\/charts\/chart\d+\.xml/).length, 'grafico')
```

```uscita
1 grafico
```

## Disegnare una forma {#js-pptx-forma}
sintassi: slide.addShape(pptx.ShapeType.roundRect, { x, y, w, h, fill: { color } })
cosa: I tipi di forma sono in `pptx.ShapeType`. Con `text` dentro le opzioni scrivi anche l’etichetta nella forma; `line` ne regola il bordo.
cerca: addShape ShapeType rect roundRect ellipse line freccia forma fill colore bordo rettangolo
concetto: documento.pptx-forma
livello: medio
vedi: office.py-pptx-forma

```js
import PptxGenJS from 'pptxgenjs'

const pptx = new PptxGenJS()
pptx.addSlide().addShape(pptx.ShapeType.roundRect, {
  x: 1, y: 1, w: 3, h: 1, fill: { color: '1F3864' }, line: { color: 'FFFFFF', width: 1 },
})
console.log(pptx.ShapeType.roundRect)
await pptx.writeFile({ fileName: 'forme.pptx' })
```

```uscita
roundRect
```

## Note del relatore {#js-pptx-note}
sintassi: slide.addNotes(testo)
cosa: Le note si aggiungono alla diapositiva con una sola chiamata. Compaiono nella vista del relatore di PowerPoint.
cerca: addNotes note relatore appunti speaker notes diapositiva
concetto: documento.pptx-note
livello: medio
vedi: office.py-pptx-note

```js
import JSZip from 'jszip'
import PptxGenJS from 'pptxgenjs'

const pptx = new PptxGenJS()
const slide = pptx.addSlide()
slide.addText('I gruppi', { x: 1, y: 1 })
slide.addNotes('Tre gruppi: Famiglia, Amici, Lavoro.')
const zip = await JSZip.loadAsync(await pptx.write({ outputType: 'nodebuffer' }))
console.log(zip.file(/ppt\/notesSlides\/notesSlide\d+\.xml/).length, 'pagina di note')
```

```uscita
1 pagina di note
```

## Sfondo, formato e modello di diapositiva {#js-pptx-sfondo}
sintassi: pptx.layout = 'LAYOUT_16x9' · slide.background = { color } · pptx.defineSlideMaster({ title, background, objects })
cosa: `layout` sceglie il formato (`LAYOUT_16x9`, `LAYOUT_16x10`, `LAYOUT_4x3`, `LAYOUT_WIDE`). Un modello definito con `defineSlideMaster` si applica con `addSlide({ masterName })` a più diapositive.
cerca: layout LAYOUT_16x9 background sfondo defineSlideMaster masterName modello template formato diapositiva
livello: avanzato

```js
import PptxGenJS from 'pptxgenjs'

const pptx = new PptxGenJS()
pptx.layout = 'LAYOUT_4x3'
pptx.defineSlideMaster({
  title: 'RUBRICA',
  background: { color: 'F2F2F2' },
  objects: [{ text: { text: 'Prontuario Pratico', options: { x: 0.5, y: 6.9, w: 5, h: 0.4, fontSize: 12 } } }],
})
pptx.addSlide({ masterName: 'RUBRICA' }).addText('Contatti', { x: 1, y: 1, fontSize: 32 })
console.log(pptx.presLayout.name, pptx.presLayout.width)
```

```uscita
screen4x3 9144000
```
