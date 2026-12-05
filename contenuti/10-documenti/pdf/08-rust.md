---
argomento: rust
titolo: PDF in Rust (printpdf e lopdf)
intro: printpdf descrive la pagina come elenco di operazioni (Op); lopdf apre il file e ne manipola gli oggetti (pagine, metadati, testo). Servono due dipendenze diverse, una per scrivere e una per leggere.
---

## Scrivere testo con font e colore {#rust-printpdf-testo}
sintassi: Op::SetFont { font, size } · Op::SetFillColor { col } · Op::ShowText { items }
cosa: In printpdf 0.13 una pagina è un vettore di `Op`. Il testo sta tra `StartTextSection` ed `EndTextSection`; i font di base sono `BuiltinFont::Helvetica`, `TimesRoman` e `Courier`. Misure: `Mm` o `Pt`.
cerca: printpdf Op SetFont BuiltinFont SetFillColor ShowText TextItem StartTextSection font colore testo
concetto: documento.pdf-testo-aggiungi
livello: base
vedi: pdf.rust-printpdf-forme

Aggiungi il crate con `cargo add printpdf`.

```rust
use printpdf::*;

let mut doc = PdfDocument::new("Colori");
let ops = vec![
    Op::StartTextSection,
    Op::SetTextCursor { pos: Point::new(Mm(20.0), Mm(270.0)) },
    Op::SetFont { font: PdfFontHandle::Builtin(BuiltinFont::HelveticaBold), size: Pt(24.0) },
    Op::SetFillColor { col: Color::Rgb(Rgb { r: 0.1, g: 0.3, b: 0.6, icc_profile: None }) },
    Op::ShowText { items: vec![TextItem::Text("Titolo in blu".to_string())] },
    Op::EndTextSection,
];
let pagine = vec![PdfPage::new(Mm(210.0), Mm(297.0), ops)];
let byte = doc.with_pages(pagine).save(&PdfSaveOptions::default(), &mut Vec::new());
std::fs::write("testo.pdf", &byte)?;
println!("{}", byte.len() > 500);
```

```uscita
true
```

## Disegnare linee e poligoni {#rust-printpdf-forme}
sintassi: Op::DrawLine { line } · Op::DrawPolygon { polygon } · Op::SetOutlineThickness { pt }
cosa: Una linea è un elenco di punti (`LinePoint`). Un poligono si ottiene da coppie `(Point, bool)`; il booleano dice se il punto è una curva di Bézier.
cerca: printpdf DrawLine DrawPolygon Polygon LinePoint SetOutlineThickness SetOutlineColor forme disegno rettangolo
concetto: documento.pdf-forme
livello: medio

```rust
use printpdf::*;

let mut doc = PdfDocument::new("Forme");
let punto = |x: f32, y: f32| LinePoint { p: Point::new(Mm(x), Mm(y)), bezier: false };
let ops = vec![
    Op::SetOutlineThickness { pt: Pt(2.0) },
    Op::DrawLine { line: Line { points: vec![punto(20.0, 250.0), punto(120.0, 250.0)], is_closed: false } },
    Op::DrawPolygon {
        polygon: Polygon::from_iter([(Point::new(Mm(20.0), Mm(200.0)), false), (Point::new(Mm(80.0), Mm(200.0)), false), (Point::new(Mm(50.0), Mm(240.0)), false)]),
    },
];
let pagine = vec![PdfPage::new(Mm(210.0), Mm(297.0), ops)];
let byte = doc.with_pages(pagine).save(&PdfSaveOptions::default(), &mut Vec::new());
println!("{}", byte.len() > 300);
```

```uscita
true
```

## Inserire un’immagine {#rust-printpdf-immagine}
sintassi: RawImage::decode_from_bytes(byte, &mut avvisi) · doc.add_image(&immagine) · Op::UseXobject
cosa: L’immagine si decodifica dai byte del file, si registra nel documento con `add_image` e si colloca con `UseXobject`; `XObjectTransform` sposta e scala.
cerca: printpdf RawImage decode_from_bytes add_image UseXobject XObjectTransform immagine logo png inserire
concetto: documento.pdf-immagine-aggiungi
livello: avanzato
prova: compila

Serve la funzione `images` del crate: `cargo add printpdf --features images`.

```rust
use printpdf::*;

let mut doc = PdfDocument::new("Logo");
let byte = std::fs::read("logo.png")?;
let immagine = RawImage::decode_from_bytes(&byte, &mut Vec::new()).unwrap();
let id = doc.add_image(&immagine);
let posizione = XObjectTransform { translate_x: Some(Pt(72.0)), translate_y: Some(Pt(600.0)), ..Default::default() };
let ops = vec![Op::UseXobject { id, transform: posizione }];
let pagine = vec![PdfPage::new(Mm(210.0), Mm(297.0), ops)];
let pdf = doc.with_pages(pagine).save(&PdfSaveOptions::default(), &mut Vec::new());
println!("{}", pdf.len() > 500);
```

## Creare più pagine {#rust-printpdf-pagine}
sintassi: doc.with_pages(vec![pagina1, pagina2, …])
cosa: `with_pages` riceve tutte le pagine insieme, ognuna con la sua misura: puoi mescolare formati diversi nello stesso documento.
cerca: printpdf PdfPage new with_pages più pagine formato A4 A5 pagine multiple documento
concetto: documento.pdf-pagina-nuova
livello: base

```rust
use printpdf::*;

let mut doc = PdfDocument::new("Pagine");
let pagine = vec![
    PdfPage::new(Mm(210.0), Mm(297.0), vec![]),
    PdfPage::new(Mm(148.0), Mm(210.0), vec![]),
];
let byte = doc.with_pages(pagine).save(&PdfSaveOptions::default(), &mut Vec::new());
std::fs::write("pagine.pdf", &byte)?;
println!("{}", lopdf::Document::load_mem(&byte)?.get_pages().len());
```

```uscita
2
```

## Contare le pagine {#rust-lopdf-pagine}
sintassi: Document::load(file)?.get_pages().len()
cosa: `get_pages` restituisce una mappa numero di pagina (da 1) → identificatore dell’oggetto. Aggiungi il crate con `cargo add lopdf`.
cerca: lopdf Document load get_pages contare pagine numero pagine page count BTreeMap
concetto: documento.pdf-pagine
livello: base

```rust
use lopdf::Document;

let doc = Document::load("rubrica.pdf")?;
let pagine = doc.get_pages();
println!("{} pagine", pagine.len());
println!("numeri: {:?}", pagine.keys().collect::<Vec<_>>());
```

```uscita
2 pagine
numeri: [1, 2]
```

## Leggere i metadati {#rust-lopdf-metadati}
sintassi: Document::load_metadata(file)?
cosa: `load_metadata` legge solo le informazioni del documento, senza caricare tutte le pagine: è veloce anche con file grandi. I campi sono `Option<String>`.
cerca: lopdf load_metadata PdfMetadata title author subject metadati proprietà documento info
concetto: documento.pdf-metadati
livello: medio

```rust
use lopdf::Document;

let meta = Document::load_metadata("rubrica.pdf")?;
println!("{:?}", meta.title);
println!("{:?}", meta.author);
```

```uscita
Some("Rubrica")
Some("Prontuario Pratico")
```

## Leggere il testo di una pagina {#rust-lopdf-testo-pagina}
sintassi: doc.extract_text(&[numero_pagina])?
cosa: Il vettore contiene i numeri delle pagine da leggere (da 1). Restituisce una `String`; per i PDF con font speciali il testo può essere incompleto.
cerca: lopdf extract_text testo pagina leggere estrarre contenuto stringa
concetto: documento.pdf-testo-pagina
livello: base
vedi: pdf.rust-lopdf-pagine

```rust
use lopdf::Document;

let doc = Document::load("rubrica.pdf")?;
let testo = doc.extract_text(&[2])?;
println!("{:?}", testo.lines().map(str::trim).filter(|r| !r.is_empty()).take(2).collect::<Vec<_>>());
```

```uscita
["Elenco dei contatti", "Nome"]
```

## Eliminare pagine {#rust-lopdf-elimina}
sintassi: doc.delete_pages(&[numeri]) · doc.save(file)?
cosa: `delete_pages` toglie le pagine indicate (da 1). Gli oggetti rimasti senza riferimenti si eliminano con `prune_objects`.
cerca: lopdf delete_pages eliminare cancellare pagine togliere prune_objects save
concetto: documento.pdf-elimina-pagine
livello: base

```rust
use lopdf::Document;

let mut doc = Document::load("rubrica.pdf")?;
doc.delete_pages(&[1]);
doc.prune_objects();
doc.save("senza-prima.pdf")?;
println!("{}", Document::load("senza-prima.pdf")?.get_pages().len());
```

```uscita
1
```

## Ruotare una pagina {#rust-lopdf-ruota}
sintassi: doc.get_dictionary_mut(id_pagina)?.set("Rotate", gradi)
cosa: La rotazione è la chiave `Rotate` nel dizionario della pagina: si scrive con `set`, usando l’identificatore preso da `get_pages`.
cerca: lopdf Rotate ruotare pagina rotazione get_dictionary_mut set 90 orientamento
concetto: documento.pdf-ruota
livello: avanzato

```rust
use lopdf::Document;

let mut doc = Document::load("rubrica.pdf")?;
let pagina = doc.get_pages()[&2];
doc.get_dictionary_mut(pagina)?.set("Rotate", 90);
doc.save("ruotato.pdf")?;
let riletto = Document::load("ruotato.pdf")?;
println!("{:?}", riletto.get_dictionary(pagina)?.get(b"Rotate")?);
```

```uscita
90
```

