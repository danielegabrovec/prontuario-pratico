---
argomento: front-matter
titolo: Front matter delle note
intro: Il blocco tra due righe `---` in testa a un file Markdown, con titolo, data, tag e altri campi: leggerlo, separarlo dal testo e riscriverlo.
---

## Leggere il front matter con gray-matter {#js-matter-leggi}
sintassi: matter(testo) → { data, content }
cosa: `gray-matter` separa l’intestazione YAML dal resto. `data` è un oggetto con i campi già convertiti (liste, booleani, date), `content` è il testo Markdown che segue.
cerca: gray-matter matter front matter yaml frontmatter intestazione metadati data content node nota
concetto: formato.frontmatter-leggi
livello: base
vedi: md.py-front-matter-meta, md.go-front-matter-leggi

Una data come `2027-05-03` diventa un oggetto `Date`, non una stringa.

```js
import { readFileSync } from 'node:fs'
import matter from 'gray-matter'

const nota = matter(readFileSync('nota.md', 'utf8'))
console.log(nota.data.titolo, nota.data.tag, nota.data.bozza)
console.log(nota.content.trim().split('\n')[0])
```

```uscita
Nota di prova [ 'rubrica', 'prova', 'markdown' ] false
# Nota di prova
```

## Scrivere un front matter con gray-matter {#js-matter-scrivi}
sintassi: matter.stringify(testo, dati)
cosa: `matter.stringify` prende il testo Markdown e un oggetto con i campi e restituisce un file completo, con l’intestazione YAML davanti al testo.
cerca: matter.stringify gray-matter creare front matter yaml scrivere nota nuova metadati salvare md
concetto: formato.frontmatter-scrivi
livello: base
vedi: md.js-matter-modifica

```js
import matter from 'gray-matter'

const file = matter.stringify('# Idee\n', { titolo: 'Nuova nota', tag: ['idee', 'rubrica'], bozza: true })
console.log(file)
```

```uscita
---
titolo: Nuova nota
tag:
  - idee
  - rubrica
bozza: true
---
# Idee

```

## Cambiare un campo del front matter {#js-matter-modifica}
sintassi: matter(testo) → nota.data.campo = valore → matter.stringify(nota.content, nota.data)
cosa: Si legge la nota, si cambia un campo di `data` e si riscrive tutto con `stringify`. Il testo non viene toccato.
cerca: gray-matter modificare campo aggiornare front matter bozza pubblicare riscrivere file nota stringify
livello: medio
vedi: md.js-matter-leggi

Le date vengono riscritte in formato completo (`2027-05-03T00:00:00.000Z`): se non va bene, tienile come testo tra apici.

```js
import { readFileSync } from 'node:fs'
import matter from 'gray-matter'

const nota = matter(readFileSync('nota.md', 'utf8'))
nota.data.bozza = true
nota.data.autore = 'Marco Conti'
const nuovo = matter.stringify(nota.content, nota.data)
console.log(nuovo.split('\n').slice(0, 8).join('\n'))
```

```uscita
---
titolo: Nota di prova
autore: Marco Conti
data: 2027-05-03T00:00:00.000Z
tag:
  - rubrica
  - prova
  - markdown
```

## Leggere il front matter con Python-Markdown {#py-front-matter-meta}
sintassi: markdown.Markdown(extensions=['meta']) · md.Meta
cosa: L’estensione `meta` toglie l’intestazione dall’HTML e la mette in `md.Meta`: un dizionario con chiavi in minuscolo e valori sempre in liste di stringhe. Non è YAML completo.
cerca: python markdown meta extension Meta front matter intestazione metadati chiave valore nota
concetto: formato.frontmatter-leggi
livello: base
vedi: md.js-matter-leggi, md.py-front-matter-separa

```python
import markdown
from pathlib import Path

md = markdown.Markdown(extensions=['meta'])
html = md.convert(Path('nota.md').read_text(encoding='utf-8'))
print(md.Meta['titolo'], md.Meta['bozza'])
print(html.splitlines()[0])
```

```uscita
['Nota di prova'] ['false']
<h1>Nota di prova</h1>
```

## Separare il front matter dal testo in Python {#py-front-matter-separa}
sintassi: re.match(r'---\n(.*?)\n---\n(.*)', testo, re.DOTALL)
cosa: Un’espressione regolare con due gruppi divide intestazione e testo. I campi semplici `chiave: valore` si leggono riga per riga; per YAML vero con liste usa `yaml.safe_load` di PyYAML.
cerca: python front matter regex separare split intestazione yaml re.DOTALL partition frontmatter nota
concetto: formato.frontmatter-leggi
livello: medio
vedi: md.py-front-matter-meta, md.js-matter-leggi

```python
import re
from pathlib import Path

testo = Path('nota.md').read_text(encoding='utf-8')
intestazione, corpo = re.match(r'---\n(.*?)\n---\n(.*)', testo, re.DOTALL).groups()
dati = dict(riga.split(': ', 1) for riga in intestazione.splitlines() if ': ' in riga)
print(dati['titolo'], '|', dati['autore'])
print(corpo.strip().splitlines()[0])
```

```uscita
Nota di prova | Anna Bianchi
# Nota di prova
```

## Leggere il front matter con Markdig e YamlDotNet {#cs-front-matter-leggi}
sintassi: pipeline.UseYamlFrontMatter() · doc.Descendants<YamlFrontMatterBlock>()
cosa: Con `UseYamlFrontMatter` Markdig riconosce l’intestazione e la mette in un blocco a parte. Le sue righe sono YAML: le leggi con YamlDotNet in un dizionario.
cerca: Markdig YamlFrontMatterBlock UseYamlFrontMatter YamlDotNet Deserializer front matter csharp intestazione yaml
concetto: formato.frontmatter-leggi
livello: medio
vedi: md.js-matter-leggi

```csharp
#:package Markdig@1.6.0
#:package YamlDotNet@18.1.0

using Markdig;
using Markdig.Extensions.Yaml;
using Markdig.Syntax;
using YamlDotNet.Serialization;

var pipeline = new MarkdownPipelineBuilder().UseYamlFrontMatter().Build();
var albero = Markdown.Parse(File.ReadAllText("nota.md"), pipeline);
var blocco = albero.Descendants<YamlFrontMatterBlock>().First();
var dati = new DeserializerBuilder().Build().Deserialize<Dictionary<string, object>>(blocco.Lines.ToString());
Console.WriteLine($"{dati["titolo"]} | {dati["autore"]}");
```

```uscita
Nota di prova | Anna Bianchi
```

## Leggere il front matter con commonmark-java {#java-front-matter-leggi}
sintassi: YamlFrontMatterExtension.create() · albero.accept(new YamlFrontMatterVisitor())
cosa: L’estensione riconosce l’intestazione YAML; un visitatore percorre l’albero e raccoglie i campi in una mappa da nome a lista di valori. Il testo che segue resta Markdown normale.
cerca: commonmark java YamlFrontMatterExtension YamlFrontMatterVisitor getData front matter yaml intestazione mappa
concetto: formato.frontmatter-leggi
livello: medio
vedi: md.js-matter-leggi

```java
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import org.commonmark.ext.front.matter.YamlFrontMatterExtension;
import org.commonmark.ext.front.matter.YamlFrontMatterVisitor;
import org.commonmark.parser.Parser;

var parser = Parser.builder().extensions(List.of(YamlFrontMatterExtension.create())).build();
var albero = parser.parse(Files.readString(Path.of("nota.md")));
var visitatore = new YamlFrontMatterVisitor();
albero.accept(visitatore);
System.out.println(visitatore.getData().get("titolo") + " " + visitatore.getData().get("autore"));
```

```uscita
[Nota di prova] [Anna Bianchi]
```

## Leggere un front matter TOML in Rust {#rust-front-matter-toml}
sintassi: testo.strip_prefix("+++\n") · split_once("\n+++\n") · intestazione.parse::<toml::Table>()
cosa: Alcuni generatori di siti usano TOML tra righe `+++` al posto di YAML. Si taglia l’intestazione con `strip_prefix` e `split_once` e la si legge con il crate `toml`.
cerca: rust toml front matter strip_prefix split_once Table parse intestazione hugo zola
concetto: formato.frontmatter-leggi
livello: avanzato
vedi: md.js-matter-leggi

```rust
let testo = "+++\ntitolo = \"Nuova nota\"\ntag = [\"a\", \"b\"]\n+++\n# Corpo";
let (intestazione, corpo) = testo
    .strip_prefix("+++\n")
    .and_then(|t| t.split_once("\n+++\n"))
    .unwrap();
let dati: toml::Table = intestazione.parse()?;
println!("{} {}", dati["titolo"].as_str().unwrap(), dati["tag"]);
println!("{corpo}");
```

```uscita
Nuova nota ["a", "b"]
# Corpo
```

## Leggere il front matter con goldmark-meta {#go-front-matter-leggi}
sintassi: goldmark.New(goldmark.WithExtensions(meta.Meta)) · meta.Get(contesto)
cosa: L’estensione `goldmark-meta` legge l’intestazione YAML durante la conversione e la lascia nel contesto del parser: `meta.Get` la restituisce come mappa.
cerca: goldmark-meta meta.Get parser.NewContext WithContext front matter yaml intestazione go mappa
concetto: formato.frontmatter-leggi
livello: medio
vedi: md.js-matter-leggi

```go
import (
	"fmt"
	"io"
	"os"
	"github.com/yuin/goldmark"
	meta "github.com/yuin/goldmark-meta"
	"github.com/yuin/goldmark/parser"
)
sorgente, _ := os.ReadFile("nota.md")
contesto := parser.NewContext()
md := goldmark.New(goldmark.WithExtensions(meta.Meta))
_ = md.Convert(sorgente, io.Discard, parser.WithContext(contesto))
dati := meta.Get(contesto)
fmt.Println(dati["titolo"], dati["tag"])
```

```uscita
Nota di prova [rubrica prova markdown]
```
