---
argomento: markdown-html
titolo: Da Markdown a HTML
intro: La stessa conversione in Python, JavaScript, C#, Java, Rust e Go: il testo Markdown entra, la stringa HTML esce.
---

## Convertire Markdown in HTML con Python-Markdown {#py-markdown-base}
sintassi: markdown.markdown(testo, extensions=[…])
cosa: La libreria `markdown` trasforma un testo in HTML e restituisce una stringa. Senza estensioni conosce il Markdown originale: titoli, enfasi, elenchi, collegamenti, codice.
cerca: python markdown html md to html render Python-Markdown da markdown a html
concetto: formato.markdown-html
livello: base
vedi: md.js-marked-base, md.cs-markdig-base, md.go-goldmark-base

Il risultato è un frammento: manca `<html>` e `<body>`, vanno aggiunti da te.

```python
import markdown

html = markdown.markdown('# Ciao\n\nUn testo **in grassetto**.')
print(html)
```

```uscita
<h1>Ciao</h1>
<p>Un testo <strong>in grassetto</strong>.</p>
```

## Usare le estensioni di Python-Markdown {#py-markdown-estensioni}
sintassi: markdown.markdown(testo, extensions=['tables', 'fenced_code', …])
cosa: Le tabelle, i blocchi di codice recintati e altre parti non sono nel Markdown base: si attivano con `extensions`. Quelle comuni sono `tables`, `fenced_code`, `sane_lists`, `nl2br` e `footnotes`.
cerca: tables fenced_code nl2br sane_lists footnotes extensions tabella pipe estensione python markdown
concetto: formato.markdown-tabelle
livello: base
vedi: md.js-marked-opzioni, md.cs-markdig-avanzato, md.rust-pulldown-tabelle

```python
import markdown

testo = '| Nome | Città |\n|---|---|\n| Anna | Roma |'
html = markdown.markdown(testo, extensions=['tables'])
print(html.splitlines()[0], html.count('<tr>'))
```

```uscita
<table> 2
```

## Convertire un file Markdown con Python-Markdown {#py-markdown-file}
sintassi: markdown.markdownFromFile(input=…, output=…, encoding=…)
cosa: `markdownFromFile` legge un file `.md` e scrive il risultato in un file `.html`, senza passare dalle stringhe. Con l’estensione `meta` consuma anche il front matter in testa.
cerca: markdownFromFile leggere file md scrivere html salvare converti nota.md pathlib
livello: base
vedi: md.py-front-matter-meta, md.r-nota-in-pagina

```python
import markdown
from pathlib import Path

markdown.markdownFromFile(input='nota.md', output='nota.html', encoding='utf-8',
                          extensions=['meta', 'tables', 'fenced_code'])
html = Path('nota.html').read_text(encoding='utf-8')
print(html.splitlines()[0], '<table>' in html)
```

```uscita
<h1>Nota di prova</h1> True
```

## Convertire Markdown in HTML con marked {#js-marked-base}
sintassi: marked.parse(testo) · marked.parseInline(testo)
cosa: `marked.parse` restituisce l’HTML di un testo Markdown. `parseInline` converte solo il testo in linea (enfasi, collegamenti) e non avvolge nei tag `<p>`.
cerca: marked parse parseInline javascript node markdown to html converti md npm
concetto: formato.markdown-html
livello: base
vedi: md.py-markdown-base, md.js-mdit-base

`marked` non pulisce l’HTML: se il testo viene da altri, non mettere il risultato in una pagina senza filtrarlo.

```js
import { marked } from 'marked'

console.log(marked.parse('# Ciao\n\nUn testo **in grassetto**.').trim())
console.log(marked.parseInline('un *termine* e `codice`'))
```

```uscita
<h1>Ciao</h1>
<p>Un testo <strong>in grassetto</strong>.</p>
un <em>termine</em> e <code>codice</code>
```

## Scegliere le opzioni di marked {#js-marked-opzioni}
sintassi: marked.parse(testo, { gfm, breaks })
cosa: `gfm` (attivo di serie) abilita tabelle e barrato in stile GitHub. Con `breaks: true` un a capo singolo diventa `<br>` invece di restare nella stessa riga.
cerca: marked options gfm breaks a capo br tabelle github flavored opzioni parse
concetto: formato.markdown-tabelle
livello: base
vedi: md.py-markdown-estensioni, md.js-mdit-opzioni

```js
import { marked } from 'marked'

const tabella = '| Nome | Città |\n|---|---|\n| Anna | Roma |'
console.log(marked.parse(tabella).split('\n')[0])
console.log(marked.parse(tabella, { gfm: false }).split('\n')[0])
console.log(marked.parse('riga uno\nriga due', { breaks: true }).trim())
```

```uscita
<table>
<p>| Nome | Città |
<p>riga uno<br>riga due</p>
```

## Cambiare l’HTML prodotto da marked {#js-marked-renderer}
sintassi: marked.use({ renderer: { link(token) { … } } })
cosa: Con `marked.use` si sostituiscono i metodi che producono i singoli tag. Il metodo riceve un oggetto: per il testo interno si usa `this.parser.parseInline(tokens)`.
cerca: marked.use renderer estendere personalizzare link target blank rel noopener token extension
livello: avanzato
vedi: md.js-marked-base, md.js-mdit-opzioni, md.js-mdit-sicuro

Qui `href` finisce nella pagina così com’è: se il Markdown non è tuo, accetta solo indirizzi che iniziano con `https:` o `mailto:`.

```js
import { marked } from 'marked'

marked.use({
  renderer: {
    link({ href, tokens }) {
      return `<a href="${href}" target="_blank" rel="noopener">${this.parser.parseInline(tokens)}</a>`
    },
  },
})
console.log(marked.parseInline('Vai su [Esempio](https://example.com)'))
```

```uscita
Vai su <a href="https://example.com" target="_blank" rel="noopener">Esempio</a>
```

## Convertire Markdown in HTML con markdown-it {#js-mdit-base}
sintassi: new MarkdownIt(opzioni).render(testo)
cosa: Si crea un’istanza di `MarkdownIt` e si chiama `render`. Segue la specifica CommonMark ed è estendibile con plugin.
cerca: markdown-it render commonmark javascript node html istanza npm converti
concetto: formato.markdown-html
livello: base
vedi: md.js-marked-base, md.py-markdown-base

`renderInline` fa lo stesso senza l’elemento `<p>` attorno.

```js
import MarkdownIt from 'markdown-it'

const md = new MarkdownIt()
console.log(md.render('# Ciao\n\nUn testo **in grassetto**.').trim())
```

```uscita
<h1>Ciao</h1>
<p>Un testo <strong>in grassetto</strong>.</p>
```

## Scegliere le opzioni di markdown-it {#js-mdit-opzioni}
sintassi: new MarkdownIt({ html, linkify, breaks, typographer })
cosa: `linkify` trasforma gli indirizzi nudi in collegamenti, `breaks` converte gli a capo in `<br>`, `typographer` sostituisce virgolette e trattini. Con `html: true` passano anche i tag scritti a mano.
cerca: markdown-it linkify breaks typographer html opzioni configurare collegamenti automatici url
livello: medio
vedi: md.js-marked-opzioni, md.js-mdit-sicuro

```js
import MarkdownIt from 'markdown-it'

const md = new MarkdownIt({ linkify: true, breaks: true })
console.log(md.render('Scrivi a https://example.com\nriga due').trim())
```

```uscita
<p>Scrivi a <a href="https://example.com">https://example.com</a><br>
riga due</p>
```

## Convertire Markdown in HTML con Markdig {#cs-markdig-base}
sintassi: Markdown.ToHtml(testo)
cosa: `Markdown.ToHtml` di Markdig converte un testo in HTML. È veloce, segue CommonMark ed è uno dei pacchetti più usati in .NET.
cerca: Markdig ToHtml csharp dotnet nuget markdown html converti da markdown a html
concetto: formato.markdown-html
livello: base
vedi: md.cs-markdig-avanzato, md.py-markdown-base

```csharp
#:package Markdig@1.6.0

using Markdig;

var html = Markdown.ToHtml("# Ciao\n\nUn testo **in grassetto**.");
Console.Write(html);
```

```uscita
<h1>Ciao</h1>
<p>Un testo <strong>in grassetto</strong>.</p>
```

## Attivare le estensioni di Markdig {#cs-markdig-avanzato}
sintassi: new MarkdownPipelineBuilder().UseAdvancedExtensions().Build()
cosa: Il pipeline decide quali sintassi sono attive. `UseAdvancedExtensions` abilita in blocco tabelle, note, definizioni e id nei titoli; si costruisce una volta e si riusa.
cerca: Markdig pipeline MarkdownPipelineBuilder UseAdvancedExtensions UsePipeTables tabelle estensioni build
concetto: formato.markdown-tabelle
livello: medio
vedi: md.py-markdown-estensioni, md.java-commonmark-tabelle

```csharp
#:package Markdig@1.6.0

using Markdig;

var pipeline = new MarkdownPipelineBuilder().UseAdvancedExtensions().Build();
var html = Markdown.ToHtml("| Nome | Città |\n|---|---|\n| Anna | Roma |", pipeline);
Console.WriteLine(html.Split('\n')[0]);
Console.WriteLine(Markdown.ToHtml("## Titolo", pipeline).Trim());
```

```uscita
<table>
<h2 id="titolo">Titolo</h2>
```

## Convertire Markdown in HTML con commonmark-java {#java-commonmark-base}
sintassi: Parser.builder().build().parse(testo) · HtmlRenderer.builder().build().render(nodo)
cosa: Prima il `Parser` costruisce l’albero (`Node`), poi l’`HtmlRenderer` lo trasforma in HTML. Entrambi si creano con un builder; il costruttore `new Parser()` non esiste più.
cerca: commonmark java Parser HtmlRenderer render parse node markdown html converti jar
concetto: formato.markdown-html
livello: base
vedi: md.java-commonmark-tabelle, md.py-markdown-base

```java
import org.commonmark.parser.Parser;
import org.commonmark.renderer.html.HtmlRenderer;

var parser = Parser.builder().build();
var renderer = HtmlRenderer.builder().build();
var albero = parser.parse("# Ciao\n\nUn testo **in grassetto**.");
System.out.print(renderer.render(albero));
```

```uscita
<h1>Ciao</h1>
<p>Un testo <strong>in grassetto</strong>.</p>
```

## Attivare le tabelle in commonmark-java {#java-commonmark-tabelle}
sintassi: Parser.builder().extensions(List.of(TablesExtension.create()))
cosa: Le tabelle sono un’estensione: va passata sia al `Parser` sia all’`HtmlRenderer`, con la stessa lista. Altre estensioni ufficiali: barrato, titoli con id, front matter YAML.
cerca: commonmark java TablesExtension extensions gfm tabelle estensione parser renderer
concetto: formato.markdown-tabelle
livello: medio
vedi: md.cs-markdig-avanzato, md.rust-pulldown-tabelle

```java
import java.util.List;
import org.commonmark.ext.gfm.tables.TablesExtension;
import org.commonmark.parser.Parser;
import org.commonmark.renderer.html.HtmlRenderer;

var estensioni = List.of(TablesExtension.create());
var parser = Parser.builder().extensions(estensioni).build();
var renderer = HtmlRenderer.builder().extensions(estensioni).build();
var html = renderer.render(parser.parse("| Nome | Città |\n|---|---|\n| Anna | Roma |"));
System.out.println(html.lines().findFirst().get());
```

```uscita
<table>
```

## Convertire Markdown in HTML con pulldown-cmark {#rust-pulldown-base}
sintassi: pulldown_cmark::html::push_html(&mut testo, Parser::new(markdown))
cosa: `Parser` è un iteratore di eventi; `push_html` li consuma e accoda l’HTML a una `String`. Il crate si aggiunge con `cargo add pulldown-cmark`.
cerca: pulldown-cmark rust Parser push_html eventi cargo markdown html converti crate
concetto: formato.markdown-html
livello: base
vedi: md.rust-pulldown-tabelle, md.py-markdown-base

```rust
use pulldown_cmark::{html, Parser};

let mut uscita = String::new();
html::push_html(&mut uscita, Parser::new("# Ciao\n\nUn testo **in grassetto**."));
print!("{uscita}");
```

```uscita
<h1>Ciao</h1>
<p>Un testo <strong>in grassetto</strong>.</p>
```

## Attivare le tabelle in pulldown-cmark {#rust-pulldown-tabelle}
sintassi: Parser::new_ext(markdown, Options::ENABLE_TABLES | …)
cosa: Le sintassi oltre CommonMark si accendono con `Options`, unite con `|`: tabelle, barrato, note, elenchi di attività. Si passano a `Parser::new_ext`.
cerca: pulldown-cmark Options ENABLE_TABLES ENABLE_STRIKETHROUGH ENABLE_TASKLISTS new_ext rust tabelle
concetto: formato.markdown-tabelle
livello: medio
vedi: md.cs-markdig-avanzato, md.java-commonmark-tabelle

```rust
use pulldown_cmark::{html, Options, Parser};

let opzioni = Options::ENABLE_TABLES | Options::ENABLE_STRIKETHROUGH;
let testo = "| Nome | Città |\n|---|---|\n| Anna | Roma |\n\n~~vecchio~~";
let mut uscita = String::new();
html::push_html(&mut uscita, Parser::new_ext(testo, opzioni));
println!("{} {}", uscita.contains("<table>"), uscita.contains("<del>"));
```

```uscita
true true
```

## Convertire Markdown in HTML con goldmark {#go-goldmark-base}
sintassi: goldmark.Convert(sorgente []byte, w io.Writer) error
cosa: `goldmark.Convert` legge byte Markdown e scrive l’HTML su un `io.Writer`, qui un `bytes.Buffer`. L’HTML scritto a mano nel testo viene tolto: è una scelta di sicurezza.
cerca: goldmark Convert bytes.Buffer go golang markdown html converti yuin
concetto: formato.markdown-html
livello: base
vedi: md.go-goldmark-gfm, md.py-markdown-base

```go
import (
	"bytes"
	"fmt"

	"github.com/yuin/goldmark"
)

var buf bytes.Buffer
if err := goldmark.Convert([]byte("# Ciao\n\nUn testo **in grassetto**."), &buf); err != nil {
	panic(err)
}
fmt.Print(buf.String())
```

```uscita
<h1>Ciao</h1>
<p>Un testo <strong>in grassetto</strong>.</p>
```

## Attivare le tabelle in goldmark {#go-goldmark-gfm}
sintassi: goldmark.New(goldmark.WithExtensions(extension.GFM))
cosa: `goldmark.New` crea un convertitore con le opzioni scelte. L’estensione `extension.GFM` aggiunge tabelle, barrato, collegamenti automatici ed elenchi di attività.
cerca: goldmark extension GFM WithExtensions New tabelle strikethrough linkify tasklist go
concetto: formato.markdown-tabelle
livello: medio
vedi: md.cs-markdig-avanzato, md.java-commonmark-tabelle

```go
import (
	"bytes"
	"fmt"
	"strings"

	"github.com/yuin/goldmark"
	"github.com/yuin/goldmark/extension"
)

md := goldmark.New(goldmark.WithExtensions(extension.GFM))
var buf bytes.Buffer
_ = md.Convert([]byte("| Nome | Città |\n|---|---|\n| Anna | Roma |"), &buf)
fmt.Println(strings.SplitN(buf.String(), "\n", 2)[0])
```

```uscita
<table>
```
