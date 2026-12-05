---
argomento: 05-rust
titolo: Prova 05-rust
---

## quick-xml roxmltree {#r-xml}
cosa: XML.
cerca: xml rust

```rust
let testo = std::fs::read_to_string("rubrica.xml")?;
let doc = roxmltree::Document::parse(&testo)?;
println!("{}", doc.descendants().filter(|n| n.has_tag_name("contatto")).count());
let mut r = quick_xml::Reader::from_str(&testo);
let mut n = 0;
loop {
    match r.read_event()? {
        quick_xml::events::Event::Eof => break,
        quick_xml::events::Event::Start(e) if e.name().as_ref() == "contatto" => n += 1,
        _ => {}
    }
}
println!("{n}");
```
