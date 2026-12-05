---
argomento: 05-rust
titolo: Prova 05-rust
---

## pulldown-cmark scraper {#r-md}
cosa: Markdown.
cerca: pulldown

```rust
let mut html = String::new();
pulldown_cmark::html::push_html(&mut html, pulldown_cmark::Parser::new("# Ciao"));
println!("{}", html.trim());
let doc = scraper::Html::parse_document(&std::fs::read_to_string("pagina.html")?);
let sel = scraper::Selector::parse("#contatti tbody tr").unwrap();
println!("{}", doc.select(&sel).count());
```
