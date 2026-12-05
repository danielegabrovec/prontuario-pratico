---
argomento: html-js
titolo: Analizzare HTML con cheerio
intro: cheerio legge una pagina HTML salvata in Node e la interroga con una sintassi simile a jQuery, senza browser. Sulla pagina `pagina.html` della rubrica.
---

## Aprire una pagina HTML con cheerio {#js-cheerio-apri}
sintassi: load(html) → $ · $('selettore')
cosa: `load` costruisce l’albero da un testo HTML e restituisce la funzione `$`: con un selettore CSS trova gli elementi, come in jQuery. Non esegue JavaScript e non scarica la pagina.
cerca: cheerio load jquery aprire leggere file html node npm scraping parsing pagina
concetto: formato.html-analizza
livello: base
vedi: md.py-bs4-apri, md.java-jsoup-seleziona, dom.dom-parser

```js
import { readFileSync } from 'node:fs'
import { load } from 'cheerio'

const $ = load(readFileSync('pagina.html', 'utf8'))
console.log($('title').text(), $('html').attr('lang'))
console.log($('meta[name=description]').attr('content'))
```

```uscita
Rubrica di prova it
Pagina HTML di prova con la rubrica
```

## Cercare elementi con un selettore CSS in cheerio {#js-cheerio-seleziona}
sintassi: $('selettore') · .first() · .eq(n) · .map((i, el) => …).get()
cosa: `$` restituisce una raccolta di elementi con `length`. Per leggere ogni elemento si usa `.each` o `.map(...).get()`, che restituisce un array normale.
cerca: cheerio selettore css each map get first eq length trovare elementi
concetto: formato.html-seleziona
livello: base
vedi: md.py-bs4-seleziona, md.cs-anglesharp-seleziona, md.go-goquery-seleziona

`.map` di cheerio passa prima l’indice, poi l’elemento: al contrario di `Array.map`.

```js
import { readFileSync } from 'node:fs'
import { load } from 'cheerio'

const $ = load(readFileSync('pagina.html', 'utf8'))
const righe = $('#contatti tbody tr')
console.log(righe.length, righe.first().attr('data-id'))
console.log($('#gruppi li').map((i, el) => $(el).text()).get())
```

```uscita
8 1
[ 'Famiglia', 'Amici', 'Lavoro' ]
```

## Leggere testo e HTML di un elemento in cheerio {#js-cheerio-testo}
sintassi: $(el).text() · $(el).html()
cosa: `text()` restituisce il testo di tutto l’elemento, senza tag e senza spazi tra le celle; `html()` il codice interno. Con `.text('nuovo')` e `.html('<b>x</b>')` si cambiano.
cerca: cheerio text html testo contenuto elemento innerHTML textContent leggere estrarre trim
concetto: formato.html-testo
livello: base
vedi: md.py-bs4-testo, md.java-jsoup-testo

```js
import { readFileSync } from 'node:fs'
import { load } from 'cheerio'

const $ = load(readFileSync('pagina.html', 'utf8'))
console.log($('p.intro').text())
console.log($('p.intro').html())
console.log($('tr[data-id=1] td').map((i, td) => $(td).text()).get().join(' '))
```

```uscita
Elenco dei contatti con telefono ed email.
Elenco dei <strong>contatti</strong> con telefono ed email.
Anna Bianchi 333 000 0101 anna@example.com Roma
```

## Leggere attributi e collegamenti in cheerio {#js-cheerio-attributi}
sintassi: $(el).attr('nome') · $(el).attr() · $(el).hasClass('classe') · $(el).data('chiave')
cosa: `attr('nome')` legge un attributo (`undefined` se manca), `attr()` senza argomenti li restituisce tutti in un oggetto. `data('id')` legge gli attributi `data-id` e prova a convertire i numeri.
cerca: cheerio attr data hasClass href collegamenti link attributo dataset src estrarre link
concetto: formato.html-attributo
livello: base
vedi: md.py-bs4-attributi, md.java-jsoup-attributi, md.js-cheerio-link

```js
import { readFileSync } from 'node:fs'
import { load } from 'cheerio'

const $ = load(readFileSync('pagina.html', 'utf8'))
$('nav a').each((i, a) => console.log($(a).text(), $(a).attr('href'), $(a).hasClass('attivo')))
console.log(Object.keys($('img').attr()))
console.log($('#contatti tbody tr').eq(2).data('id') + 1)
```

```uscita
Contatti /contatti false
Gruppi /gruppi true
Aiuto https://example.com/aiuto false
[ 'src', 'alt', 'width', 'height' ]
4
```

## Estrarre una tabella HTML in dati con cheerio {#js-cheerio-tabella}
sintassi: Object.fromEntries(colonne.map((nome, i) => [nome, celle[i]]))
cosa: Si leggono le intestazioni dai `th`, poi per ogni riga le celle `td`, e `Object.fromEntries` le unisce in un oggetto per riga. Il risultato è un array pronto per JSON.
cerca: cheerio tabella html in dati array oggetti th td righe fromEntries scraping
concetto: formato.html-tabella
livello: medio
vedi: md.py-bs4-tabella, md.go-goquery-tabella, md.cs-anglesharp-tabella

```js
import { readFileSync } from 'node:fs'
import { load } from 'cheerio'

const $ = load(readFileSync('pagina.html', 'utf8'))
const colonne = $('#contatti thead th').map((i, th) => $(th).text()).get()
const contatti = $('#contatti tbody tr').map((i, tr) => {
  const celle = $(tr).children('td').map((j, td) => $(td).text()).get()
  return Object.fromEntries(colonne.map((nome, k) => [nome, celle[k]]))
}).get()
console.log(contatti.length, contatti[7])
```

```uscita
8 {
  Nome: 'Davide',
  Cognome: 'Marini',
  Telefono: '333 000 0108',
  Email: '',
  'Città': 'Roma'
}
```

## Modificare una pagina con cheerio e salvarla {#js-cheerio-modifica}
sintassi: $(el).text(…) · .attr(nome, valore) · .append(html) · .remove() · $.html()
cosa: Gli stessi metodi di lettura, con un valore in più, scrivono. `append` aggiunge un elemento in coda, `remove` lo toglie. `$.html()` restituisce la pagina intera, da scrivere su file.
cerca: cheerio modificare append remove attr salvare writeFileSync cambiare pagina
concetto: formato.html-modifica
livello: medio
vedi: md.py-bs4-modifica, md.cs-anglesharp-modifica

```js
import { readFileSync, writeFileSync } from 'node:fs'
import { load } from 'cheerio'

const $ = load(readFileSync('pagina.html', 'utf8'))
$('h1').text('Contatti')
$('nav').remove()
$('footer').append('<p class="nota">Aggiornato</p>')
writeFileSync('nuova.html', $.html())
console.log($('h1').parent().html().trim())
console.log($('footer').html())
```

```uscita
<h1 id="titolo">Contatti</h1>
<p>Aggiornata il 15 gennaio 2027</p><p class="nota">Aggiornato</p>
```

## Elencare tutti i link di una pagina con cheerio {#js-cheerio-link}
sintassi: $('a[href]').map((i, a) => new URL($(a).attr('href'), base).href).get()
cosa: `a[href]` sceglie solo i tag `a` con un `href`; `new URL(relativo, base)` trasforma i collegamenti relativi (`/contatti`) in assoluti. `.get()` dà un array normale.
cerca: estrarre link collegamenti pagina web href URL assoluti relativi scraping cheerio mailto
livello: base
vedi: md.js-cheerio-attributi, md.py-bs4-link

I `mailto:` e le ancore (`#parte`) sono collegamenti come gli altri: filtrali con `startsWith` se non li vuoi.

```js
import { readFileSync } from 'node:fs'
import { load } from 'cheerio'

const $ = load(readFileSync('pagina.html', 'utf8'))
const link = $('a[href]').map((i, a) => new URL($(a).attr('href'), 'https://example.com/rubrica/').href).get()
console.log(link.length)
console.log(link.filter((indirizzo) => indirizzo.startsWith('https')))
```

```uscita
10
[
  'https://example.com/contatti',
  'https://example.com/gruppi',
  'https://example.com/aiuto'
]
```
