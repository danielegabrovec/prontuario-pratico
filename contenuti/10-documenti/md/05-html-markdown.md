---
argomento: html-markdown
titolo: Da HTML a Markdown
intro: Trasformare un frammento o una pagina HTML in testo Markdown con turndown (JavaScript) e markdownify (Python).
---

## Convertire HTML in Markdown con turndown {#js-turndown-base}
sintassi: new TurndownService().turndown(html)
cosa: `turndown` legge una stringa HTML (o un nodo) e restituisce il Markdown. Di serie scrive i titoli in stile sottolineato (`====`), non con il `#`.
cerca: turndown html to markdown html in markdown converti javascript node npm TurndownService
concetto: formato.html-markdown
livello: base
vedi: md.py-markdownify-base, md.js-turndown-opzioni

```js
import TurndownService from 'turndown'

const turndown = new TurndownService()
const html = '<h1>Rubrica</h1><p>Un <b>testo</b> con <a href="https://example.com">un link</a>.</p>'
console.log(turndown.turndown(html))
```

```uscita
Rubrica
=======

Un **testo** con [un link](https://example.com).
```

## Scegliere lo stile del Markdown in turndown {#js-turndown-opzioni}
sintassi: new TurndownService({ headingStyle, bulletListMarker, codeBlockStyle, emDelimiter })
cosa: Le opzioni decidono come si scrive il risultato: `headingStyle: 'atx'` usa il `#`, `bulletListMarker` sceglie `-`, `*` o `+`, `codeBlockStyle: 'fenced'` recinta il codice invece di indentarlo.
cerca: turndown options headingStyle atx bulletListMarker codeBlockStyle fenced emDelimiter opzioni stile titoli elenchi
concetto: formato.html-markdown-opzioni
livello: base
vedi: md.py-markdownify-opzioni

```js
import TurndownService from 'turndown'

const turndown = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-' })
console.log(turndown.turndown('<h2>Gruppi</h2><ul><li>Famiglia</li><li>Amici</li></ul>'))
```

```uscita
## Gruppi

-   Famiglia
-   Amici
```

## Aggiungere una regola a turndown {#js-turndown-regola}
sintassi: turndown.addRule(nome, { filter, replacement }) · turndown.remove('tag') · turndown.keep('tag')
cosa: Un tag che turndown non conosce va gestito con una regola: `filter` dice a quali elementi si applica, `replacement` costruisce il testo. `remove` scarta del tutto un tag, `keep` lo lascia in HTML.
cerca: turndown addRule filter replacement remove keep regola personalizzata mark script
livello: medio
vedi: md.js-turndown-base

```js
import TurndownService from 'turndown'

const turndown = new TurndownService()
turndown.addRule('evidenziato', {
  filter: 'mark',
  replacement: (contenuto) => `==${contenuto}==`,
})
turndown.remove('script')
console.log(turndown.turndown('<p>Chiama <mark>Anna</mark><script>x()</script></p>'))
```

```uscita
Chiama ==Anna==
```

## Convertire HTML in Markdown con markdownify {#py-markdownify-base}
sintassi: markdownify.markdownify(html)
cosa: La funzione `markdownify` trasforma una stringa HTML in Markdown. Di serie i titoli escono in stile sottolineato; per averli con il `#` si passa `heading_style='ATX'`.
cerca: markdownify html to markdown html in markdown converti python pip funzione beautifulsoup
concetto: formato.html-markdown
livello: base
vedi: md.js-turndown-base, md.py-markdownify-opzioni

```python
from markdownify import markdownify

html = '<h1>Rubrica</h1><p>Un <b>testo</b> con <a href="https://example.com">un link</a>.</p>'
print(markdownify(html).strip())
```

```uscita
Rubrica
=======

Un **testo** con [un link](https://example.com).
```

## Scegliere lo stile del Markdown in markdownify {#py-markdownify-opzioni}
sintassi: markdownify(html, heading_style='ATX', bullets='-', strip=['a'], convert=['p'])
cosa: `heading_style='ATX'` scrive i titoli con il `#`. `bullets` sceglie il simbolo degli elenchi, `strip` toglie i tag indicati tenendo il testo, `convert` converte solo quelli elencati.
cerca: markdownify options heading_style ATX bullets strip convert opzioni stile titoli elenchi tag
concetto: formato.html-markdown-opzioni
livello: base
vedi: md.js-turndown-opzioni

```python
from markdownify import markdownify

html = '<h2>Gruppi</h2><ul><li>Famiglia</li><li>Amici</li></ul><a href="https://example.com">Aiuto</a>'
print(markdownify(html, heading_style='ATX', bullets='-', strip=['a']).strip())
```

```uscita
## Gruppi

- Famiglia
- Amici

Aiuto
```

## Convertire una tabella HTML con markdownify {#py-markdownify-tabella}
sintassi: markdownify(str(tabella))
cosa: `markdownify` converte anche le tabelle in tabelle Markdown con le barre verticali. Si isola la tabella con BeautifulSoup e si passa il suo HTML.
cerca: markdownify table tabella html markdown righe celle thead tbody beautifulsoup select converti
livello: medio
vedi: md.py-bs4-tabella

```python
from bs4 import BeautifulSoup
from markdownify import markdownify

with open('pagina.html', encoding='utf-8') as f:
    pagina = BeautifulSoup(f, 'lxml')
righe = markdownify(str(pagina.select_one('#contatti'))).strip().splitlines()
print('\n'.join(righe[:4]))
```

```uscita
| Nome | Cognome | Telefono | Email | Città |
| --- | --- | --- | --- | --- |
| Anna | Bianchi | 333 000 0101 | [anna@example.com](mailto:anna@example.com) | Roma |
| Marco | Conti | 333 000 0102 | [marco@example.com](mailto:marco@example.com) | Milano |
```
