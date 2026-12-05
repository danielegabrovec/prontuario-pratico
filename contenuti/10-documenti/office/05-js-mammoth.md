---
argomento: js-mammoth
titolo: Word con JavaScript: leggere (mammoth)
intro: Leggere un .docx in Node con mammoth: testo semplice o HTML pulito, con la mappa degli stili per decidere i tag.
---

## Leggere il testo di un documento Word {#js-mammoth-testo}
sintassi: await mammoth.extractRawText({ path }) · { buffer }
cosa: Restituisce `{ value, messages }` con il testo senza formato, un paragrafo ogni due ritorni a capo. Accetta un percorso (`path`) o i byte (`buffer`).
cerca: mammoth extractRawText testo semplice leggere docx path buffer estrarre plain text
concetto: documento.docx-leggi
livello: base
vedi: office.py-docx-leggi-testo, office.cs-word-leggi, office.java-xwpf-leggi

Installa con `npm install mammoth`. Legge `.docx`, non i vecchi `.doc`.

```js
import mammoth from 'mammoth'

const { value, messages } = await mammoth.extractRawText({ path: 'rubrica.docx' })
console.log(value.split('\n\n')[0])
console.log(value.includes('Anna Bianchi'), messages.length, 'avvisi')
```

```uscita
Rubrica di prova
true 0 avvisi
```

## Convertire un documento Word in HTML {#js-mammoth-html}
sintassi: await mammoth.convertToHtml({ path }, opzioni)
cosa: Produce HTML semantico: titoli, paragrafi, grassetto, corsivo, elenchi e tabelle. Lo stile grafico (colori, caratteri) viene scartato apposta.
cerca: convertToHtml html convertire docx in html pagina web grassetto tabelle elenchi
concetto: documento.docx-html
livello: base
vedi: office.js-mammoth-stylemap, office.js-mammoth-messaggi

```js
import mammoth from 'mammoth'

const { value } = await mammoth.convertToHtml({ path: 'rubrica.docx' })
console.log(value.slice(0, 120))
console.log(value.slice(-61))
```

```uscita
<p>Rubrica di prova</p><p>La rubrica del Prontuario Pratico contiene <strong>otto contatti</strong> divisi in tre gruppi
<p><em>Documento generato per le prove degli esempi.</em></p>
```

## Scegliere i tag con la mappa degli stili {#js-mammoth-stylemap}
sintassi: opzioni: { styleMap: ["p[style-name='Title'] => h1.titolo:fresh"] }
cosa: Ogni regola dice: paragrafo con questo stile di Word, trasformalo in questo tag HTML (con una classe). Gli stili senza regola diventano un normale `<p>`.
cerca: styleMap style-name mappa stili title heading classe css tag regola personalizzare titolo
livello: medio
vedi: office.js-mammoth-html

Il nome dello stile è quello salvato nel file, spesso in inglese (`Heading 1`) anche con Word in italiano: gli avvisi di `messages` ti dicono quelli senza regola.

```js
import mammoth from 'mammoth'

const styleMap = ["p[style-name='Title'] => h1.titolo:fresh", "p[style-name='Heading 1'] => h2"]
const { value } = await mammoth.convertToHtml({ path: 'rubrica.docx' }, { styleMap })
console.log(value.slice(0, 40))
console.log(value.includes('<h2>Contatti</h2>'))
```

```uscita
<h1 class="titolo">Rubrica di prova</h1>
true
```

## Leggere gli avvisi della conversione {#js-mammoth-messaggi}
sintassi: const { value, messages } = await mammoth.convertToHtml(...)
cosa: `messages` elenca ciò che mammoth non ha saputo convertire, per esempio gli stili senza regola. Ogni voce ha `type` (`warning`, `error`) e `message`.
cerca: messages warning avviso Unrecognised paragraph style stile non riconosciuto errori conversione
livello: medio

```js
import mammoth from 'mammoth'

const { messages } = await mammoth.convertToHtml({ path: 'rubrica.docx' })
for (const { type, message } of messages) {
  console.log(type, '-', message)
}
```

```uscita
warning - Unrecognised paragraph style: 'Title' (Style ID: Title)
```

## Elencare i titoli di un documento {#js-mammoth-titoli}
sintassi: load(html)('h1, h2, h3').map(...)
cosa: Converti in HTML e interroga il risultato con cheerio. I paragrafi con stile `Heading 1`, `Heading 2` diventano `h1`, `h2`.
cerca: indice titoli heading cheerio h1 h2 sommario struttura outline estrarre
livello: medio

```js
import { load } from 'cheerio'
import mammoth from 'mammoth'

const { value } = await mammoth.convertToHtml({ path: 'rubrica.docx' })
const $ = load(value)
const titoli = $('h1, h2, h3').map((_, el) => $(el).text()).get()
console.log(titoli)
```

```uscita
[ 'Contatti', 'Chiamate' ]
```

## Leggere una tabella Word come HTML {#js-mammoth-tabella}
sintassi: html.match(/<table>.*<\/table>/s) · cheerio: $('tr')
cosa: Le tabelle diventano `<table>` con `<tr>` e `<td>`, senza bordi né stili. Con cheerio ricavi le righe come liste di testi.
cerca: table tabella righe celle cheerio tr td estrarre dati html tabella docx
concetto: documento.docx-leggi-tabella
livello: medio
vedi: office.py-docx-leggi-tabella

```js
import { load } from 'cheerio'
import mammoth from 'mammoth'

const { value } = await mammoth.convertToHtml({ path: 'rubrica.docx' })
const $ = load(value)
const righe = $('tr').map((_, tr) => [$(tr).find('td').map((_, td) => $(td).text()).get()]).get()
console.log(righe.length, righe[1])
```

```uscita
9 [ 'Anna Bianchi', '333 000 0101', 'anna@example.com', 'Roma' ]
```

## Gestire le immagini nella conversione {#js-mammoth-immagini}
sintassi: opzioni: { convertImage: mammoth.images.imgElement(async (img) => ({ src })) }
cosa: Di norma le immagini finiscono nell’HTML come `data:` base64. Con `convertImage` le salvi dove vuoi: `img.readAsBuffer()` dà i byte e `img.contentType` il tipo.
cerca: convertImage images imgElement immagini base64 readAsBuffer contentType salvare file foto html
livello: avanzato

```js
import { readFileSync, writeFileSync } from 'node:fs'
import { Document, ImageRun, Packer, Paragraph } from 'docx'
import mammoth from 'mammoth'

const logo = new ImageRun({ type: 'png', data: readFileSync('logo.png'), transformation: { width: 50, height: 50 } })
const doc = new Document({ sections: [{ children: [new Paragraph({ children: [logo] })] }] })
writeFileSync('con-logo.docx', await Packer.toBuffer(doc))
const convertImage = mammoth.images.imgElement(async (img) => {
  writeFileSync('immagine.png', await img.readAsBuffer())
  return { src: 'immagine.png' }
})
console.log((await mammoth.convertToHtml({ path: 'con-logo.docx' }, { convertImage })).value)
```

```uscita
<p><img src="immagine.png" /></p>
```
