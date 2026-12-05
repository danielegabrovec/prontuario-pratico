---
argomento: html-rust-go
titolo: Analizzare HTML con scraper e goquery
intro: In Rust il crate scraper e in Go goquery leggono una pagina HTML salvata e la interrogano con i selettori CSS. Sulla pagina `pagina.html` della rubrica.
---

## Cercare elementi con un selettore CSS in scraper {#rust-scraper-seleziona}
sintassi: Html::parse_document(&testo) · Selector::parse("selettore") · pagina.select(&selettore)
cosa: Il selettore si compila con `Selector::parse` e si passa per riferimento a `select`, che restituisce un iteratore di elementi. Il testo di un elemento è un iteratore: `text().collect::<String>()`.
cerca: scraper rust Html Selector parse select selettore css text leggere html scraping
concetto: formato.html-seleziona
livello: base
vedi: md.py-bs4-seleziona, md.js-cheerio-seleziona, md.go-goquery-seleziona

```rust
use scraper::{Html, Selector};

let pagina = Html::parse_document(&std::fs::read_to_string("pagina.html")?);
let righe = Selector::parse("#contatti tbody tr").unwrap();
let gruppi = Selector::parse("#gruppi li").unwrap();
let primo = pagina.select(&righe).next().unwrap();
println!("{} {}", pagina.select(&righe).count(), primo.value().attr("data-id").unwrap());
let nomi: Vec<String> = pagina.select(&gruppi).map(|li| li.text().collect()).collect();
println!("{nomi:?}");
```

```uscita
8 1
["Famiglia", "Amici", "Lavoro"]
```

## Leggere attributi e collegamenti con scraper {#rust-scraper-attributi}
sintassi: elemento.value().attr("nome") · elemento.value().classes() · elemento.text()
cosa: Gli attributi si leggono da `value()`: `attr` restituisce `Option<&str>`. Le classi sono un iteratore (`classes`), il testo si raccoglie con `text()`.
cerca: scraper attr value classes href collegamenti link attributo option rust leggere elemento
concetto: formato.html-attributo
livello: base
vedi: md.py-bs4-attributi, md.go-goquery-attributi

```rust
use scraper::{Html, Selector};

let pagina = Html::parse_document(&std::fs::read_to_string("pagina.html")?);
let link = Selector::parse("nav a").unwrap();
for a in pagina.select(&link) {
    let testo: String = a.text().collect();
    let attivo = a.value().classes().any(|c| c == "attivo");
    println!("{testo} {} {attivo}", a.value().attr("href").unwrap_or("-"));
}
```

```uscita
Contatti /contatti false
Gruppi /gruppi true
Aiuto https://example.com/aiuto false
```

## Estrarre una tabella HTML in dati con scraper {#rust-scraper-tabella}
sintassi: riga.select(&celle).map(|td| td.text().collect::<String>())
cosa: Per ogni `tr` si seleziona l’insieme dei `td` e se ne raccoglie il testo: si ottiene un vettore di righe, ognuna un vettore di celle. Si compila ogni selettore una volta, fuori dal ciclo.
cerca: scraper tabella html dati vettore righe celle td tr scraping collect
concetto: formato.html-tabella
livello: medio
vedi: md.py-bs4-tabella, md.go-goquery-tabella

```rust
use scraper::{Html, Selector};

let pagina = Html::parse_document(&std::fs::read_to_string("pagina.html")?);
let righe = Selector::parse("#contatti tbody tr").unwrap();
let celle = Selector::parse("td").unwrap();
let tabella: Vec<Vec<String>> = pagina
    .select(&righe)
    .map(|riga| riga.select(&celle).map(|td| td.text().collect()).collect())
    .collect();
println!("{} {:?}", tabella.len(), tabella[0]);
```

```uscita
8 ["Anna", "Bianchi", "333 000 0101", "anna@example.com", "Roma"]
```

## Cercare elementi con un selettore CSS in goquery {#go-goquery-seleziona}
sintassi: goquery.NewDocumentFromReader(r) · pagina.Find("selettore") · selezione.Each(funzione)
cosa: `NewDocumentFromReader` costruisce il documento da qualunque `io.Reader`, per esempio un file. `Find` restituisce una `Selection`; `Length`, `Text` e `Attr` ne leggono il contenuto, `Each` la scorre.
cerca: goquery NewDocumentFromReader Find Selection Each Length Attr selettore css golang scraping parsing
concetto: formato.html-seleziona
livello: base
vedi: md.py-bs4-seleziona, md.js-cheerio-seleziona, md.rust-scraper-seleziona

```go
import (
	"fmt"
	"os"
	"github.com/PuerkitoBio/goquery"
)
f, _ := os.Open("pagina.html")
pagina, err := goquery.NewDocumentFromReader(f)
if err != nil {
	panic(err)
}
righe := pagina.Find("#contatti tbody tr")
id, _ := righe.First().Attr("data-id")
fmt.Println(pagina.Find("title").Text(), righe.Length(), id)
pagina.Find("#gruppi li").Each(func(i int, li *goquery.Selection) { fmt.Println(i, li.Text()) })
```

```uscita
Rubrica di prova 8 1
0 Famiglia
1 Amici
2 Lavoro
```

## Leggere attributi e collegamenti con goquery {#go-goquery-attributi}
sintassi: selezione.Attr("nome") (valore, esiste) · selezione.AttrOr("nome", predefinito) · selezione.HasClass("classe")
cosa: `Attr` restituisce il valore e un booleano che dice se l’attributo c’è; `AttrOr` evita il controllo con un valore di ripiego. `HasClass` verifica una classe.
cerca: goquery Attr AttrOr HasClass href collegamenti link attributo leggere go nav estrarre
concetto: formato.html-attributo
livello: base
vedi: md.py-bs4-attributi, md.rust-scraper-attributi

```go
import (
	"fmt"
	"os"
	"github.com/PuerkitoBio/goquery"
)
f, _ := os.Open("pagina.html")
pagina, _ := goquery.NewDocumentFromReader(f)
pagina.Find("nav a").Each(func(_ int, a *goquery.Selection) {
	fmt.Println(a.Text(), a.AttrOr("href", "-"), a.HasClass("attivo"))
})
src, trovato := pagina.Find("img").Attr("src")
fmt.Println(src, trovato)
```

```uscita
Contatti /contatti false
Gruppi /gruppi true
Aiuto https://example.com/aiuto false
logo.png true
```

## Estrarre una tabella HTML in dati con goquery {#go-goquery-tabella}
sintassi: pagina.Find("tbody tr").Each(func(_ int, tr *goquery.Selection) { … tr.Find("td") … })
cosa: Un `Each` annidato dentro l’altro: l’esterno scorre le righe `tr`, l’interno raccoglie il testo delle celle `td`. Si ottiene una slice di slice di stringhe.
cerca: goquery tabella html dati slice righe celle td tr Each annidato scraping
concetto: formato.html-tabella
livello: medio
vedi: md.py-bs4-tabella, md.rust-scraper-tabella

```go
import (
	"fmt"
	"os"
	"github.com/PuerkitoBio/goquery"
)
f, _ := os.Open("pagina.html")
pagina, _ := goquery.NewDocumentFromReader(f)
var righe [][]string
pagina.Find("#contatti tbody tr").Each(func(_ int, tr *goquery.Selection) {
	var celle []string
	tr.Find("td").Each(func(_ int, td *goquery.Selection) { celle = append(celle, td.Text()) })
	righe = append(righe, celle)
})
fmt.Println(len(righe), righe[0])
```

```uscita
8 [Anna Bianchi 333 000 0101 anna@example.com Roma]
```
