---
argomento: js-exceljs
titolo: JavaScript ExcelJS
intro: ExcelJS legge, modifica e scrive file .xlsx in Node (e nel browser), anche a flusso per i file grandi. Si installa con `npm i exceljs`. Non legge i vecchi .xls e non crea grafici.
---

## Aprire un file Excel {#js-exceljs-apri}
sintassi: await wb.xlsx.readFile(percorso) · wb.worksheets · wb.getWorksheet(nome)
cosa: `readFile` carica il file nella cartella di lavoro e restituisce la cartella stessa. `worksheets` è l’elenco dei fogli; `getWorksheet` ne prende uno per nome o per numero (da 1).
cerca: exceljs Workbook xlsx readFile getWorksheet worksheets aprire leggere excel npm
concetto: foglio.xlsx-leggi
livello: base
vedi: excel.py-openpyxl-apri

```js
import ExcelJS from 'exceljs'

const wb = new ExcelJS.Workbook()
await wb.xlsx.readFile('rubrica.xlsx')
console.log(wb.worksheets.map((foglio) => foglio.name))
console.log(wb.getWorksheet('Contatti').rowCount)
```

```uscita
[ 'Contatti', 'Chiamate' ]
9
```

## Leggere una cella {#js-exceljs-cella}
sintassi: ws.getCell('B2').value · ws.getCell(riga, colonna).value
cosa: `getCell` accetta le coordinate come testo o come riga e colonna da 1. Una cella vuota vale `null`; una data arriva come `Date` in UTC.
cerca: exceljs getCell value cella leggere valore coordinate data Date null vuota
concetto: foglio.xlsx-cella
livello: base

```js
import ExcelJS from 'exceljs'

const wb = new ExcelJS.Workbook()
await wb.xlsx.readFile('rubrica.xlsx')
const ws = wb.getWorksheet('Contatti')
console.log(ws.getCell('B2').value, ws.getCell(2, 3).value)
console.log(ws.getCell('E9').value)
console.log(ws.getCell('I2').value.toISOString())
```

```uscita
Anna Bianchi
null
1990-05-12T00:00:00.000Z
```

## Leggere le righe come oggetti {#js-exceljs-righe}
sintassi: ws.eachRow((riga, numero) => …) · riga.getCell(colonna).value
cosa: `eachRow` chiama la funzione per ogni riga con dati. Abbinando i nomi dell’intestazione alle celle ottieni un oggetto per riga. Usa `getCell`, non `riga.values`, che ha buchi per le celle vuote.
cerca: exceljs eachRow righe oggetti intestazione ciclo riga getCell values record colonne
concetto: foglio.xlsx-record
livello: base

```js
import ExcelJS from 'exceljs'

const wb = new ExcelJS.Workbook()
await wb.xlsx.readFile('rubrica.xlsx')
const ws = wb.getWorksheet('Contatti')
const intestazione = ws.getRow(1).values.slice(1)
const contatti = []
ws.eachRow((riga, n) => {
  if (n === 1) return
  contatti.push(Object.fromEntries(intestazione.map((nome, i) => [nome, riga.getCell(i + 1).value])))
})
console.log(contatti.length, contatti[0].nome, contatti[4].citta)
```

```uscita
8 Anna null
```

## Leggere formule e risultati {#js-exceljs-formule}
sintassi: cella.formula · cella.result · cella.value = { formula, result }
cosa: Una cella con formula ha `formula` (senza il segno `=`) e `result`, l’ultimo valore calcolato da Excel e salvato nel file. Se il file non è mai stato aperto in Excel `result` manca.
cerca: exceljs formula result risultato formula cella ValueType Formula valore calcolato leggere
concetto: foglio.formula-valore
livello: medio
vedi: excel.trappole-formule-non-calcolate

```js
import ExcelJS from 'exceljs'

const wb = new ExcelJS.Workbook()
await wb.xlsx.readFile('rubrica.xlsx')
const cella = wb.getWorksheet('Chiamate').getCell('D9')
console.log(cella.formula, cella.result, cella.type === ExcelJS.ValueType.Formula)
```

```uscita
SUM(D2:D8) 78 true
```

## Creare un file Excel nuovo {#js-exceljs-nuovo}
sintassi: new ExcelJS.Workbook() · wb.addWorksheet(nome) · ws.addRow(valori) · await wb.xlsx.writeFile(percorso)
cosa: Crei la cartella, aggiungi i fogli e le righe, poi salvi con `writeFile`. `addRow` accetta un array (dalla colonna A) o un oggetto con le chiavi delle colonne.
cerca: exceljs nuovo creare xlsx addWorksheet addRow writeFile scrivere salvare file excel
concetto: foglio.xlsx-scrivi
livello: base

```js
import ExcelJS from 'exceljs'

const wb = new ExcelJS.Workbook()
const ws = wb.addWorksheet('Contatti')
ws.getCell('A1').value = 'nome'
ws.getCell('B1').value = 'citta'
ws.addRow(['Anna', 'Roma'])
await wb.xlsx.writeFile('nuovo.xlsx')
const letto = await new ExcelJS.Workbook().xlsx.readFile('nuovo.xlsx')
console.log(letto.getWorksheet('Contatti').getCell('B2').value)
```

```uscita
Roma
```

## Definire le colonne e aggiungere oggetti {#js-exceljs-colonne}
sintassi: ws.columns = [{ header, key, width }] · ws.addRow({ chiave: valore }) · ws.addRows(righe)
cosa: Con `columns` fissi intestazione, chiave e larghezza di ogni colonna: l’intestazione viene scritta da sola e `addRow` accetta oggetti. `addRows` ne aggiunge molti in una volta.
cerca: exceljs columns header key width addRows aggiungere righe oggetti larghezza colonna intestazione
concetto: foglio.xlsx-aggiungi-riga
livello: base

```js
import ExcelJS from 'exceljs'

const wb = new ExcelJS.Workbook()
const ws = wb.addWorksheet('Contatti')
ws.columns = [
  { header: 'nome', key: 'nome', width: 20 },
  { header: 'citta', key: 'citta', width: 14 },
]
ws.addRow({ nome: 'Anna', citta: 'Roma' })
ws.addRows([{ nome: 'Marco', citta: 'Milano' }, ['Giulia', 'Torino']])
console.log(ws.rowCount, ws.getColumn('citta').width, ws.getRow(4).getCell(2).value)
```

```uscita
4 14 Torino
```

## Impostare lo stile di una cella {#js-exceljs-stile}
sintassi: cella.font = { bold, size, color: { argb } } · cella.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb } } · cella.border · cella.alignment
cosa: Ogni aspetto dello stile è un oggetto da assegnare alla cella. I colori usano `argb`: trasparenza e colore, per esempio `FFFF0000` per il rosso pieno. `numFmt` imposta il formato dei numeri.
cerca: exceljs font fill border alignment numFmt argb stile cella grassetto colore sfondo
concetto: foglio.stile-cella
livello: base

```js
import ExcelJS from 'exceljs'

const wb = new ExcelJS.Workbook()
const cella = wb.addWorksheet('Stile').getCell('A1')
cella.value = 1234.5
cella.numFmt = '#,##0.00'
cella.font = { bold: true, size: 14, color: { argb: 'FFFF0000' } }
cella.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDDEBF7' } }
cella.border = { bottom: { style: 'thin' } }
cella.alignment = { horizontal: 'center' }
await wb.xlsx.writeFile('stile.xlsx')
const letta = (await new ExcelJS.Workbook().xlsx.readFile('stile.xlsx')).getWorksheet('Stile').getCell('A1')
console.log(letta.font.bold, letta.fill.fgColor.argb, letta.border.bottom.style, letta.numFmt)
```

```uscita
true FFDDEBF7 thin #,##0.00
```

## Scrivere una formula {#js-exceljs-formula}
sintassi: cella.value = { formula: 'SUM(A1:A3)', result: 60 }
cosa: La formula si scrive senza `=` in un oggetto con `formula` e, se vuoi, `result`: il risultato che i programmi che non ricalcolano mostreranno. Le funzioni sono in inglese.
cerca: exceljs formula scrivere SUM result valore calcolato funzione inglese cella oggetto
concetto: foglio.formula
livello: medio

```js
import ExcelJS from 'exceljs'

const wb = new ExcelJS.Workbook()
const ws = wb.addWorksheet('Formule')
ws.addRows([[10], [20], [30]])
ws.getCell('A4').value = { formula: 'SUM(A1:A3)', result: 60 }
await wb.xlsx.writeFile('formule.xlsx')
const cella = (await new ExcelJS.Workbook().xlsx.readFile('formule.xlsx')).getWorksheet('Formule').getCell('A4')
console.log(cella.formula, cella.result)
```

```uscita
SUM(A1:A3) 60
```

## Unire più celle {#js-exceljs-unisci}
sintassi: ws.mergeCells('A1:C1') · ws.unMergeCells('A1:C1')
cosa: `mergeCells` unisce l’intervallo in una sola cella: il valore resta in quella in alto a sinistra. Si scrive con le coordinate in testo oppure con riga e colonna di inizio e fine.
cerca: exceljs mergeCells unMergeCells unire celle intervallo titolo centrato merges
concetto: foglio.unisci
livello: base

```js
import ExcelJS from 'exceljs'

const wb = new ExcelJS.Workbook()
const ws = wb.addWorksheet('Unite')
ws.getCell('A1').value = 'Rubrica'
ws.mergeCells('A1:C1')
await wb.xlsx.writeFile('unite.xlsx')
const letto = (await new ExcelJS.Workbook().xlsx.readFile('unite.xlsx')).getWorksheet('Unite')
console.log(letto.model.merges, letto.getCell('C1').value)
```

```uscita
[ 'A1:C1' ] Rubrica
```

## Bloccare la prima riga e attivare il filtro {#js-exceljs-blocca}
sintassi: ws.views = [{ state: 'frozen', ySplit: 1 }] · ws.autoFilter = 'A1:B1'
cosa: Le viste del foglio (`views`) contengono il riquadro bloccato: `ySplit` è il numero di righe da bloccare e `xSplit` quello delle colonne. `autoFilter` accetta un intervallo.
cerca: exceljs views frozen ySplit xSplit autoFilter bloccare riquadri filtro automatico intestazione
concetto: foglio.blocca
livello: base

```js
import ExcelJS from 'exceljs'

const wb = new ExcelJS.Workbook()
const ws = wb.addWorksheet('Blocco')
ws.addRow(['nome', 'citta'])
ws.views = [{ state: 'frozen', ySplit: 1 }]
ws.autoFilter = 'A1:B1'
await wb.xlsx.writeFile('blocco.xlsx')
const letto = (await new ExcelJS.Workbook().xlsx.readFile('blocco.xlsx')).getWorksheet('Blocco')
console.log(letto.views[0].state, letto.views[0].ySplit, JSON.stringify(letto.autoFilter))
```

```uscita
frozen 1 "A1:B1"
```

## Inserire un’immagine {#js-exceljs-immagine}
sintassi: wb.addImage({ filename, extension }) → id · ws.addImage(id, { tl: { col, row }, ext: { width, height } })
cosa: L’immagine si registra nella cartella con `addImage` e poi si posiziona sul foglio con `ws.addImage`. `tl` è l’angolo in alto a sinistra (da 0) e `ext` la dimensione in pixel.
cerca: exceljs addImage immagine logo png tl ext posizionare inserire foto foglio
concetto: foglio.immagine
livello: medio

```js
import ExcelJS from 'exceljs'

const wb = new ExcelJS.Workbook()
const ws = wb.addWorksheet('Logo')
const id = wb.addImage({ filename: 'logo.png', extension: 'png' })
ws.addImage(id, { tl: { col: 1, row: 1 }, ext: { width: 64, height: 64 } })
await wb.xlsx.writeFile('immagine.xlsx')
const letto = (await new ExcelJS.Workbook().xlsx.readFile('immagine.xlsx')).getWorksheet('Logo')
console.log(letto.getImages().length)
```

```uscita
1
```

## Scrivere un file grande a flusso {#js-exceljs-flusso-scrittura}
sintassi: new ExcelJS.stream.xlsx.WorkbookWriter({ filename }) · riga.commit() · await wb.commit()
cosa: Il `WorkbookWriter` scrive su disco man mano: ogni riga si chiude con `commit()` e non si può più modificare. Alla fine chiudi foglio e cartella; senza `wb.commit()` il file è incompleto.
cerca: exceljs stream WorkbookWriter commit file grandi memoria flusso scrivere milioni righe
concetto: foglio.xlsx-scrivi-flusso
livello: avanzato
vedi: excel.py-xlsxwriter-memoria-costante

```js
import ExcelJS from 'exceljs'

const wb = new ExcelJS.stream.xlsx.WorkbookWriter({ filename: 'grande.xlsx' })
const ws = wb.addWorksheet('Numeri')
for (let n = 1; n <= 10000; n++) ws.addRow([n, n * 2]).commit()
ws.commit()
await wb.commit()
const letto = await new ExcelJS.Workbook().xlsx.readFile('grande.xlsx')
console.log(letto.getWorksheet('Numeri').rowCount)
```

```uscita
10000
```

## Leggere un file grande a flusso {#js-exceljs-flusso-lettura}
sintassi: new ExcelJS.stream.xlsx.WorkbookReader(file, opzioni) · for await (const foglio of lettore)
cosa: Il `WorkbookReader` legge un foglio e una riga alla volta, senza caricare il file in memoria. Con `for await` scorri prima i fogli e poi le righe; le opzioni dicono cosa tenere o ignorare.
cerca: exceljs WorkbookReader stream for await leggere file grande memoria worksheets sharedStrings flusso
concetto: foglio.xlsx-flusso
livello: avanzato
vedi: excel.py-openpyxl-sola-lettura

Il lettore a flusso vuole `xl/workbook.xml` prima dei fogli: con file scritti da altre librerie (openpyxl, per esempio) può dare un `TypeError`. Per quelli usa `readFile`.

```js
import ExcelJS from 'exceljs'

const wb = new ExcelJS.Workbook()
const ws = wb.addWorksheet('Numeri')
for (let n = 1; n <= 1000; n++) ws.addRow([n, n * 2])
await wb.xlsx.writeFile('numeri.xlsx')

const opzioni = { sharedStrings: 'cache', worksheets: 'emit', hyperlinks: 'ignore', styles: 'ignore' }
let somma = 0
for await (const foglio of new ExcelJS.stream.xlsx.WorkbookReader('numeri.xlsx', opzioni)) {
  for await (const riga of foglio) somma += riga.getCell(1).value
}
console.log(somma)
```

```uscita
500500
```

## Creare il file Excel in memoria {#js-exceljs-buffer}
sintassi: await wb.xlsx.writeBuffer() · await wb.xlsx.load(buffer)
cosa: `writeBuffer` restituisce i byte del file senza scriverlo su disco: utile per farlo scaricare da un sito. `load` apre un Excel già in memoria, per esempio caricato da un utente.
cerca: exceljs writeBuffer load buffer memoria scaricare download upload express risposta http
concetto: foglio.xlsx-byte
livello: medio
vedi: excel.py-xlsxwriter-in-memoria

In una risposta HTTP imposta il tipo `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`.

```js
import ExcelJS from 'exceljs'

const wb = new ExcelJS.Workbook()
wb.addWorksheet('Contatti').addRow(['nome', 'citta'])
const byte = await wb.xlsx.writeBuffer()
console.log(byte.byteLength > 1000)
const letto = await new ExcelJS.Workbook().xlsx.load(byte)
console.log(letto.worksheets[0].name)
```

```uscita
true
Contatti
```

