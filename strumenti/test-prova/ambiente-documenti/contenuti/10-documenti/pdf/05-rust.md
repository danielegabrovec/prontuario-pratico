---
argomento: 05-rust
titolo: Prova 05-rust
---

## lopdf e printpdf {#r-pdf}
cosa: Legge.
cerca: lopdf

```rust
use lopdf::Document;

let doc = Document::load("rubrica.pdf")?;
println!("{}", doc.get_pages().len());
let t = doc.extract_text(&[1])?;
println!("{}", t.lines().next().unwrap_or(""));
```

## printpdf {#r-printpdf}
cosa: Crea.
cerca: printpdf

```rust
use printpdf::*;

let mut doc = PdfDocument::new("Prova");
let pagine = vec![PdfPage::new(Mm(210.0), Mm(297.0), vec![])];
let mut avvisi = Vec::new();
let bytes = doc.with_pages(pagine).save(&PdfSaveOptions::default(), &mut avvisi);
println!("{}", bytes.len() > 100);
```
