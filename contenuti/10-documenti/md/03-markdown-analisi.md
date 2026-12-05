---
argomento: markdown-analisi
titolo: Leggere e rendere sicuro il Markdown
intro: Estrarre titoli e collegamenti da un testo Markdown e impedire che l’HTML scritto a mano finisca nella pagina.
---

## Ricavare l’indice dei titoli con Python-Markdown {#py-markdown-toc}
sintassi: md = markdown.Markdown(extensions=['toc']) · md.convert(testo) · md.toc_tokens
cosa: L’estensione `toc` dà un id a ogni titolo e riempie `toc_tokens`: una lista di dizionari con `level`, `name`, `id` e `children`. Serve per costruire un indice o i collegamenti interni.
cerca: toc_tokens indice sommario titoli heading id ancora table contents estensione
concetto: formato.markdown-titoli
livello: medio
vedi: md.js-mdit-titoli, md.cs-markdig-titoli

`md.toc` contiene lo stesso indice già pronto come HTML.

```python
import markdown

md = markdown.Markdown(extensions=['toc'])
md.convert('# Rubrica\n\n## Contatti\n\n## Gruppi')
radice = md.toc_tokens[0]
print(radice['name'], [(f['level'], f['name'], f['id']) for f in radice['children']])
```

```uscita
Rubrica [(2, 'Contatti', 'contatti'), (2, 'Gruppi', 'gruppi')]
```

## Elencare i titoli con markdown-it {#js-mdit-titoli}
sintassi: md.parse(testo, {}) → token · token.type === 'heading_open'
cosa: `parse` restituisce la lista dei token invece dell’HTML. Un titolo è una terna `heading_open`, `inline`, `heading_close`: il testo sta nel token `inline` che segue l’apertura.
cerca: markdown-it parse token heading_open inline titoli estrarre sommario livelli h1 h2 albero
concetto: formato.markdown-titoli
livello: medio
vedi: md.py-markdown-toc, md.rust-pulldown-titoli

```js
import MarkdownIt from 'markdown-it'

const md = new MarkdownIt()
const token = md.parse('# Rubrica\n\n## Contatti\n\n## Gruppi', {})
const titoli = token
  .map((t, i) => (t.type === 'heading_open' ? { livello: Number(t.tag.slice(1)), testo: token[i + 1].content } : null))
  .filter(Boolean)
console.log(titoli)
```

```uscita
[
  { livello: 1, testo: 'Rubrica' },
  { livello: 2, testo: 'Contatti' },
  { livello: 2, testo: 'Gruppi' }
]
```

## Elencare i collegamenti con marked {#js-marked-link}
sintassi: marked.use({ walkTokens(token) { … } })
cosa: `walkTokens` viene chiamata per ogni token del testo, anche annidato. Controllando `token.type === 'link'` si raccolgono indirizzo e testo di tutti i collegamenti.
cerca: marked walkTokens link href estrarre collegamenti url elenco token ricorsivo lexer
concetto: formato.markdown-link
livello: medio
vedi: md.py-markdown-link

La funzione va registrata prima di `parse`: il passaggio avviene durante la conversione.

```js
import { marked } from 'marked'

const link = []
marked.use({
  walkTokens(token) {
    if (token.type === 'link') link.push([token.text, token.href])
  },
})
marked.parse('Scrivi a [Giulia](mailto:giulia@example.com) o vedi [il sito](https://example.com).')
console.log(link)
```

```uscita
[
  [ 'Giulia', 'mailto:giulia@example.com' ],
  [ 'il sito', 'https://example.com' ]
]
```

## Estrarre i collegamenti Markdown con re (Python) {#py-markdown-link}
sintassi: re.findall(r'\[([^\]]+)\]\(([^)\s]+)\)', testo)
cosa: Per un elenco veloce di collegamenti `[testo](indirizzo)` serve un’espressione regolare con due gruppi. Non riconosce i collegamenti con parentesi nell’indirizzo né quelli scritti per riferimento.
cerca: regex findall link markdown estrarre collegamenti url testo re python espressione regolare
concetto: formato.markdown-link
livello: base
vedi: md.js-marked-link

Per un’analisi completa usa un parser (come `walkTokens` in marked).

```python
import re
from pathlib import Path

testo = Path('nota.md').read_text(encoding='utf-8')
for nome, indirizzo in re.findall(r'\[([^\]]+)\]\(([^)\s]+)\)', testo):
    print(nome, '->', indirizzo)
```

```uscita
Giulia Amato -> mailto:giulia@example.com
il sito di esempio -> https://example.com/rubrica
```

## Elencare i titoli con Markdig {#cs-markdig-titoli}
sintassi: Markdown.Parse(testo) · doc.Descendants<HeadingBlock>()
cosa: `Markdown.Parse` restituisce l’albero dei blocchi. `Descendants<HeadingBlock>()` trova tutti i titoli: `Level` è il livello e i `LiteralInline` del suo `Inline` formano il testo.
cerca: Markdig Parse HeadingBlock Descendants Level LiteralInline albero ast titoli estrarre sommario
concetto: formato.markdown-titoli
livello: avanzato
vedi: md.py-markdown-toc, md.go-goldmark-titoli

```csharp
#:package Markdig@1.6.0

using Markdig;
using Markdig.Syntax;
using Markdig.Syntax.Inlines;

var albero = Markdown.Parse("# Rubrica\n\n## Contatti\n\n## Gruppi");
foreach (var titolo in albero.Descendants<HeadingBlock>())
{
    Console.WriteLine($"{titolo.Level} {string.Concat(titolo.Inline!.Descendants<LiteralInline>())}");
}
```

```uscita
1 Rubrica
2 Contatti
2 Gruppi
```

## Elencare i titoli con pulldown-cmark {#rust-pulldown-titoli}
sintassi: Event::Start(Tag::Heading { level, .. }) · Event::Text(testo) · Event::End(TagEnd::Heading(_))
cosa: Il parser produce eventi in ordine: l’inizio del titolo, il suo testo, la fine. Raccogli gli eventi e guarda le coppie vicine: un `Start(Heading)` seguito da un `Text` è un titolo.
cerca: pulldown-cmark Event Tag Heading eventi titoli livello estrarre windows rust
concetto: formato.markdown-titoli
livello: avanzato
vedi: md.js-mdit-titoli, md.go-goldmark-titoli

Un titolo con enfasi dentro produce più eventi di testo: per quel caso accumula i `Text` fino a `End(Heading)`.

```rust
use pulldown_cmark::{Event, Parser, Tag};

let eventi: Vec<Event> = Parser::new("# Rubrica\n\n## Contatti\n\n## Gruppi").collect();
for coppia in eventi.windows(2) {
    if let [Event::Start(Tag::Heading { level, .. }), Event::Text(testo)] = coppia {
        println!("{} {testo}", *level as usize);
    }
}
```

```uscita
1 Rubrica
2 Contatti
2 Gruppi
```

## Elencare i titoli con goldmark {#go-goldmark-titoli}
sintassi: goldmark.DefaultParser().Parse(text.NewReader(sorgente)) · ast.Walk(albero, funzione)
cosa: Il parser restituisce l’albero (`ast.Node`); `ast.Walk` lo visita e chiama la funzione all’entrata e all’uscita di ogni nodo. Per un titolo (`*ast.Heading`) il testo si legge dalle righe del sorgente.
cerca: goldmark ast Walk Heading Lines Segment text.NewReader DefaultParser albero titoli go
concetto: formato.markdown-titoli
livello: avanzato
vedi: md.cs-markdig-titoli, md.rust-pulldown-titoli

```go
import (
	"fmt"
	"github.com/yuin/goldmark"
	"github.com/yuin/goldmark/ast"
	"github.com/yuin/goldmark/text"
)
sorgente := []byte("# Rubrica\n\n## Contatti\n\n## Gruppi")
albero := goldmark.DefaultParser().Parse(text.NewReader(sorgente))
_ = ast.Walk(albero, func(n ast.Node, entrando bool) (ast.WalkStatus, error) {
	if titolo, ok := n.(*ast.Heading); ok && entrando {
		riga := titolo.Lines().At(0)
		fmt.Println(titolo.Level, string(riga.Value(sorgente)))
	}
	return ast.WalkContinue, nil
})
```

```uscita
1 Rubrica
2 Contatti
2 Gruppi
```

## Impedire l’HTML scritto a mano con markdown-it {#js-mdit-sicuro}
sintassi: new MarkdownIt({ html: false })
cosa: Con `html: false` (il valore predefinito) i tag scritti nel Markdown non passano: vengono mostrati come testo, con `<` e `>` trasformati in entità. Con `html: true` passano tali e quali.
cerca: markdown-it html false xss sicurezza iframe tag escape sanificare input utente commenti
concetto: formato.markdown-sicuro
livello: medio
vedi: md.cs-markdig-sicuro

Disattivare l’HTML non copre ogni rischio: controlla anche gli indirizzi dei collegamenti, e per HTML ammesso usa un filtro come DOMPurify.

```js
import MarkdownIt from 'markdown-it'

const md = new MarkdownIt({ html: false })
console.log(md.renderInline('ciao <iframe src="https://example.com"></iframe>'))
```

```uscita
ciao &lt;iframe src=&quot;https://example.com&quot;&gt;&lt;/iframe&gt;
```

## Disattivare l’HTML in Markdig {#cs-markdig-sicuro}
sintassi: new MarkdownPipelineBuilder().DisableHtml().Build()
cosa: `DisableHtml` fa trattare i tag scritti a mano come testo normale, che viene poi protetto con le entità. Si aggiunge al pipeline, prima di `Build`.
cerca: Markdig DisableHtml xss sicurezza html grezzo pipeline escape tag input utente
concetto: formato.markdown-sicuro
livello: medio
vedi: md.js-mdit-sicuro, md.java-commonmark-sicuro

I collegamenti `javascript:` non vengono toccati: controlla gli indirizzi a parte, oppure ripulisci l’HTML prodotto.

```csharp
#:package Markdig@1.6.0

using Markdig;

var pipeline = new MarkdownPipelineBuilder().DisableHtml().Build();
Console.Write(Markdown.ToHtml("ciao <b>mondo</b>", pipeline));
```

```uscita
<p>ciao &lt;b&gt;mondo&lt;/b&gt;</p>
```

## Proteggere l’HTML in commonmark-java {#java-commonmark-sicuro}
sintassi: HtmlRenderer.builder().escapeHtml(true).sanitizeUrls(true).build()
cosa: `escapeHtml(true)` trasforma l’HTML scritto a mano in testo; `sanitizeUrls(true)` toglie i collegamenti con indirizzi pericolosi come `javascript:`. Sono due opzioni distinte: servono entrambe.
cerca: commonmark java escapeHtml sanitizeUrls xss sicurezza javascript url html grezzo renderer
concetto: formato.markdown-sicuro
livello: medio
vedi: md.cs-markdig-sicuro

```java
import org.commonmark.parser.Parser;
import org.commonmark.renderer.html.HtmlRenderer;

var parser = Parser.builder().build();
var renderer = HtmlRenderer.builder().escapeHtml(true).sanitizeUrls(true).build();
System.out.print(renderer.render(parser.parse("ciao <b>mondo</b>")));
System.out.print(renderer.render(parser.parse("[clic](javascript:vai())")));
```

```uscita
<p>ciao &lt;b&gt;mondo&lt;/b&gt;</p>
<p><a rel="nofollow" href="">clic</a></p>
```

## Escludere o ammettere l’HTML in goldmark {#go-goldmark-html-grezzo}
sintassi: goldmark.WithRendererOptions(html.WithUnsafe())
cosa: Di serie goldmark omette l’HTML scritto a mano e i collegamenti pericolosi: è la scelta sicura. `html.WithUnsafe()` li lascia passare, da usare solo per testi che scrivi tu.
cerca: goldmark WithUnsafe html raw omitted renderer options xss sicurezza tag grezzo go
concetto: formato.markdown-sicuro
livello: avanzato
vedi: md.go-goldmark-base

```go
import (
	"bytes"
	"fmt"

	"github.com/yuin/goldmark"
	"github.com/yuin/goldmark/renderer/html"
)

testo := []byte("<b>ciao</b>")
var sicuro, aperto bytes.Buffer
_ = goldmark.Convert(testo, &sicuro)
_ = goldmark.New(goldmark.WithRendererOptions(html.WithUnsafe())).Convert(testo, &aperto)
fmt.Print(sicuro.String(), aperto.String())
```

```uscita
<p><!-- raw HTML omitted -->ciao<!-- raw HTML omitted --></p>
<p><b>ciao</b></p>
```

## Escludere l’HTML grezzo in pulldown-cmark {#rust-pulldown-sicuro}
sintassi: Parser::new(testo).map(|evento| …) · Event::Html · Event::InlineHtml
cosa: pulldown-cmark non filtra niente: l’HTML scritto a mano arriva come eventi `Html` e `InlineHtml`. Mappando gli eventi in `Text` il renderer ne fa entità, e i tag non vengono eseguiti.
cerca: pulldown-cmark Event Html InlineHtml map escape xss sicurezza filtro eventi rust tag
concetto: formato.markdown-sicuro
livello: avanzato
vedi: md.rust-pulldown-base

Gli indirizzi `javascript:` dei collegamenti restano: controllali a parte.

```rust
use pulldown_cmark::{html, Event, Parser};

let eventi = Parser::new("ciao <b>mondo</b>").map(|evento| match evento {
    Event::Html(h) | Event::InlineHtml(h) => Event::Text(h),
    altro => altro,
});
let mut uscita = String::new();
html::push_html(&mut uscita, eventi);
print!("{uscita}");
```

```uscita
<p>ciao &lt;b&gt;mondo&lt;/b&gt;</p>
```

## Impedire l’HTML scritto a mano in Python-Markdown {#py-markdown-sicuro}
sintassi: md.preprocessors.deregister('html_block') · md.inlinePatterns.deregister('html')
cosa: Python-Markdown lascia passare l’HTML. Togliendo il riconoscimento dei blocchi e dei tag in linea, i tag restano testo e vengono trasformati in entità.
cerca: python markdown html xss sicurezza deregister preprocessors inlinePatterns escape tag bleach
concetto: formato.markdown-sicuro
livello: avanzato
vedi: md.js-mdit-sicuro

Dalla versione 3 non esiste più `safe_mode`: per un filtro completo usa una libreria come `nh3` o `bleach` sul risultato.

```python
import markdown

md = markdown.Markdown()
md.preprocessors.deregister('html_block')
md.inlinePatterns.deregister('html')
print(md.convert('ciao <b>mondo</b>'))
```

```uscita
<p>ciao &lt;b&gt;mondo&lt;/b&gt;</p>
```
