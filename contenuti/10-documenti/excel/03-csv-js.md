---
argomento: csv-js
titolo: CSV in JavaScript (Papa Parse e csv-parse)
intro: Papa Parse e csv-parse leggono e scrivono CSV in Node e nel browser; per i file grandi csv-parse lavora a flusso. Si installano con npm.
---

## Leggere un CSV con Papa Parse {#js-csv-papaparse-leggi}
sintassi: Papa.parse(testo, { header: true, skipEmptyLines: true })
cosa: `Papa.parse` restituisce `data` (le righe come oggetti con `header: true`), `errors` e `meta`. `skipEmptyLines` evita la riga vuota finale.
cerca: papaparse Papa.parse header skipEmptyLines leggere csv oggetti righe npm
concetto: foglio.csv-leggi-record
livello: base
vedi: excel.js-csv-parse-leggi, node.csv-leggi

Senza `skipEmptyLines` l’ultima riga vuota diventa un record con un solo campo vuoto.

```js
import { readFileSync } from 'node:fs'
import Papa from 'papaparse'

const testo = readFileSync('rubrica.csv', 'utf8')
const { data, errors } = Papa.parse(testo, { header: true, skipEmptyLines: true })
console.log(data.length, data[0].nome, errors.length)
```

```uscita
8 Anna 0
```

## Convertire numeri e booleani con Papa Parse {#js-csv-papaparse-tipi}
sintassi: Papa.parse(testo, { dynamicTyping: true })
cosa: Con `dynamicTyping` i campi che sembrano numeri o `true`/`false` diventano numeri e booleani, e i campi vuoti diventano `null`. Le date e i testi come `vero` restano stringhe.
cerca: dynamicTyping tipi numeri booleani null conversione automatica papaparse
concetto: foglio.csv-tipi
livello: medio

Un telefono come `0039333…` perderebbe gli zeri iniziali: per quelle colonne usa `dynamicTyping` come funzione.

```js
import { readFileSync } from 'node:fs'
import Papa from 'papaparse'

const testo = readFileSync('rubrica.csv', 'utf8')
const { data } = Papa.parse(testo, { header: true, skipEmptyLines: true, dynamicTyping: true })
console.log(typeof data[0].id, data[4].citta, data[0].preferito)
```

```uscita
number null vero
```

## Leggere un CSV di Excel italiano con Papa Parse {#js-csv-papaparse-excel}
sintassi: Papa.parse(testo, { delimiter: ';', header: true })
cosa: Indica `delimiter: ';'` per i file esportati da Excel italiano. Papa Parse toglie da solo il BOM all’inizio del testo.
cerca: papaparse excel italiano punto e virgola delimiter bom csv utf-8
concetto: foglio.csv-excel-leggi
livello: base
vedi: excel.trappole-bom

```js
import { readFileSync } from 'node:fs'
import Papa from 'papaparse'

const testo = readFileSync('rubrica-excel.csv', 'utf8')
const { data } = Papa.parse(testo, { header: true, delimiter: ';', skipEmptyLines: true })
console.log(data.length, Object.keys(data[0])[0], data[0].nato)
```

```uscita
8 id 12/05/1990
```

## Far indovinare il separatore a Papa Parse {#js-csv-papaparse-auto}
sintassi: Papa.parse(testo) → meta.delimiter
cosa: Senza `delimiter` Papa Parse prova virgola, tab, barra verticale e punto e virgola e sceglie il più coerente; il risultato è in `meta.delimiter`.
cerca: papaparse delimiter auto detect indovinare separatore meta guess sniff
concetto: foglio.csv-separatore-auto
livello: medio

```js
import { readFileSync } from 'node:fs'
import Papa from 'papaparse'

const testo = readFileSync('rubrica-excel.csv', 'utf8')
const { meta } = Papa.parse(testo, { header: true, skipEmptyLines: true })
console.log(JSON.stringify(meta.delimiter))
```

```uscita
";"
```

## Scrivere un CSV con Papa Parse {#js-csv-papaparse-scrivi}
sintassi: Papa.unparse(oggetti | righe, { delimiter, newline, columns })
cosa: `Papa.unparse` trasforma un array di oggetti (o di array) in testo CSV, con le virgolette dove servono. `columns` sceglie e ordina le colonne.
cerca: papaparse unparse scrivere csv esportare oggetti stringa columns newline
concetto: foglio.csv-scrivi-record
livello: base

`newline` vale `\r\n` per impostazione predefinita.

```js
import Papa from 'papaparse'

const contatti = [
  { nome: 'Anna', citta: 'Roma', note: 'dice "ciao", poi esce' },
  { nome: 'Marco', citta: 'Milano', note: '' },
]
const csv = Papa.unparse(contatti, { columns: ['nome', 'note'], delimiter: ';', newline: '\n' })
console.log(csv)
```

```uscita
nome;note
Anna;"dice ""ciao"", poi esce"
Marco;
```

## Leggere un CSV riga per riga con Papa Parse {#js-csv-papaparse-step}
sintassi: Papa.parse(input, { step: (risultato, parser) => … })
cosa: Con `step` Papa Parse chiama la funzione una volta per riga invece di costruire l’array intero: serve per i file grandi. `parser.abort()` ferma la lettura.
cerca: papaparse step streaming file grandi riga per riga abort chunk memoria
concetto: foglio.csv-flusso
livello: avanzato

```js
import { readFileSync } from 'node:fs'
import Papa from 'papaparse'

let milanesi = 0
Papa.parse(readFileSync('rubrica.csv', 'utf8'), {
  header: true,
  skipEmptyLines: true,
  step: (riga) => {
    if (riga.data.citta === 'Milano') milanesi += 1
  },
})
console.log(milanesi)
```

```uscita
2
```

## Leggere un CSV tipizzato in TypeScript {#js-csv-papaparse-ts}
sintassi: Papa.parse<Tipo>(testo, { header: true })
cosa: Il parametro di tipo di `Papa.parse` dà a `data` il tipo dei record. Con `header: true` i valori restano stringhe: dichiara i campi come `string`.
cerca: typescript papaparse tipi generics @types/papaparse record tipizzato csv ts
concetto: foglio.csv-leggi-record
livello: medio

Servono i tipi: `npm i -D @types/papaparse`.

```ts
import { readFileSync } from 'node:fs'
import Papa from 'papaparse'

type Contatto = { id: string, nome: string, citta: string }

const testo = readFileSync('rubrica.csv', 'utf8')
const { data } = Papa.parse<Contatto>(testo, { header: true, skipEmptyLines: true })
console.log(data.filter((c) => c.citta === 'Milano').map((c) => c.nome))
```

```uscita
[ 'Marco', 'Luca' ]
```

## Leggere un CSV con csv-parse {#js-csv-parse-leggi}
sintassi: parse(testo, { columns: true, skip_empty_lines: true })
cosa: `parse` di `csv-parse/sync` restituisce subito l’array. Con `columns: true` la prima riga dà i nomi delle proprietà. A differenza di Papa Parse, un campo in più o in meno in una riga lancia un errore.
cerca: csv-parse parse sync columns skip_empty_lines relax_column_count leggere csv
concetto: foglio.csv-leggi-record
livello: base
vedi: excel.js-csv-papaparse-leggi

Per accettare righe con un numero di campi diverso usa `relax_column_count: true`.

```js
import { readFileSync } from 'node:fs'
import { parse } from 'csv-parse/sync'

const righe = parse(readFileSync('rubrica.csv', 'utf8'), { columns: true, skip_empty_lines: true })
console.log(righe.length, righe[1].nome, righe[1].cognome)
```

```uscita
8 Marco Conti
```

## Leggere un CSV di Excel italiano con csv-parse {#js-csv-parse-excel}
sintassi: parse(testo, { columns: true, delimiter: ';', bom: true })
cosa: `bom: true` toglie il BOM all’inizio del file; `delimiter` indica il punto e virgola. Con `trim: true` si tolgono anche gli spazi attorno ai campi.
cerca: csv-parse bom delimiter excel italiano punto e virgola trim opzioni utf-8
concetto: foglio.csv-excel-leggi
livello: base

```js
import { readFileSync } from 'node:fs'
import { parse } from 'csv-parse/sync'

const testo = readFileSync('rubrica-excel.csv', 'utf8')
const righe = parse(testo, { columns: true, delimiter: ';', bom: true })
console.log(righe.length, Object.keys(righe[0])[0], righe[1].preferito)
```

```uscita
8 id no
```

## Convertire i campi con cast {#js-csv-parse-cast}
sintassi: parse(testo, { cast: (valore, contesto) => … })
cosa: `cast` è chiamata per ogni campo: `contesto.column` è il nome della colonna e `contesto.header` è vero per l’intestazione. Restituisci il valore convertito.
cerca: csv-parse cast cast_date conversione tipi numeri booleani colonna contesto
concetto: foglio.csv-tipi
livello: medio

`cast: true` converte da solo i numeri; con una funzione scegli tu colonna per colonna.

```js
import { readFileSync } from 'node:fs'
import { parse } from 'csv-parse/sync'

const righe = parse(readFileSync('rubrica.csv', 'utf8'), {
  columns: true,
  cast: (valore, contesto) => {
    if (contesto.header) return valore
    if (contesto.column === 'id') return Number(valore)
    return contesto.column === 'preferito' ? valore === 'vero' : valore
  },
})
console.log(righe[0].id + 1, righe[0].preferito)
```

```uscita
2 true
```

## Leggere un CSV grande a flusso {#js-csv-parse-flusso}
sintassi: createReadStream(file).pipe(parse({ columns: true })) · for await
cosa: `parse` di `csv-parse` è anche un flusso: con `for await` ricevi un record alla volta senza caricare il file in memoria.
cerca: csv-parse stream flusso createReadStream for await file grande memoria pipe async iterator
concetto: foglio.csv-flusso
livello: medio
vedi: excel.js-csv-papaparse-step

```js
import { createReadStream } from 'node:fs'
import { parse } from 'csv-parse'

let totale = 0
const lettore = createReadStream('rubrica.csv').pipe(parse({ columns: true }))
for await (const riga of lettore) {
  if (riga.preferito === 'vero') totale += 1
}
console.log(totale)
```

```uscita
3
```

## Scrivere un CSV con csv-stringify {#js-csv-stringify}
sintassi: stringify(righe, { header: true, columns, delimiter, bom })
cosa: `stringify` di `csv-stringify/sync` trasforma oggetti o array in CSV. Con `bom: true` mette il BOM all’inizio, utile per Excel.
cerca: csv-stringify stringify bom columns header delimiter scrivere csv file excel
concetto: foglio.csv-excel-scrivi
livello: base
vedi: node.file-csv-scrivi

```js
import { readFileSync, writeFileSync } from 'node:fs'
import { stringify } from 'csv-stringify/sync'

const righe = [{ nome: 'Caffè', prezzo: '1,20' }, { nome: 'Tè', prezzo: '0,90' }]
writeFileSync('prezzi.csv', stringify(righe, { header: true, delimiter: ';', bom: true }))
const byte = readFileSync('prezzi.csv')
console.log(byte.subarray(0, 3), byte.toString('utf8', 3).split('\n')[1])
```

```uscita
<Buffer ef bb bf> Caffè;1,20
```

## Leggere un CSV semplice a mano {#js-csv-a-mano}
sintassi: testo.trim().split('\n').map((riga) => riga.split(','))
cosa: Per un file senza virgolette né a capo nei campi si può usare `split` su righe e virgole. Appena un campo contiene una virgola, questo metodo sbaglia: usa una libreria.
cerca: csv a mano split righe senza libreria parse semplice virgolette limiti
concetto: foglio.csv-leggi
livello: base
vedi: formati.js-a-mano

```js
import { readFileSync } from 'node:fs'

const righe = readFileSync('rubrica.csv', 'utf8').trim().split('\n').map((riga) => riga.split(','))
const [intestazione, ...dati] = righe
console.log(intestazione.length, dati.length, dati[0][1])
```

```uscita
9 8 Anna
```
