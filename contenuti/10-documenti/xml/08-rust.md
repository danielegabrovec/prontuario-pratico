---
argomento: rust
titolo: Rust: roxmltree e quick-xml
intro: Due crate complementari: roxmltree legge un documento intero in sola lettura, veloce e semplice; quick-xml legge e scrive a eventi e, con serde, converte da e verso le struct. Si aggiungono con cargo add.
---

## Leggere un file XML con roxmltree {#rust-rox-parse}
sintassi: roxmltree::Document::parse(&testo) · doc.root_element()
cosa: `Document::parse` costruisce un albero in sola lettura che prende in prestito il testo: prima leggi il file in una `String`, poi lo analizzi. `descendants()` scorre tutti i nodi.
cerca: roxmltree Document parse root_element descendants leggere file xml rust cargo add albero
concetto: formato.xml-leggi
livello: base
vedi: xml.py-et-parse, xml.cs-xdocument-load

L’albero di roxmltree non si può modificare né scrivere: per creare XML serve quick-xml.

```rust
use roxmltree::Document;

let testo = std::fs::read_to_string("rubrica.xml")?;
let doc = Document::parse(&testo)?;
let radice = doc.root_element();
println!("{} {}", radice.tag_name().name(), radice.attribute("versione").unwrap_or("-"));
println!("{}", doc.descendants().filter(|n| n.has_tag_name("contatto")).count());
```

```uscita
rubrica 1.0
8
```

## Cercare elementi in roxmltree {#rust-rox-cerca}
sintassi: nodo.children() · nodo.descendants() · n.has_tag_name("nome") · n.text()
cosa: I nodi hanno iteratori per figli e discendenti: si filtrano con `has_tag_name` e si concatenano con i metodi degli iteratori. `text()` dà il testo del nodo come `Option<&str>`.
cerca: roxmltree children descendants has_tag_name text find filter iteratore cercare nodo nome
concetto: formato.xml-cerca
livello: base
vedi: xml.py-et-findall

`children()` include anche i nodi di testo tra gli elementi: filtra sempre con `has_tag_name` o `is_element()`.

```rust
use roxmltree::Document;

let testo = std::fs::read_to_string("rubrica.xml")?;
let doc = Document::parse(&testo)?;
for contatto in doc.descendants().filter(|n| n.has_tag_name("contatto")).take(3) {
    let nome = contatto.children().find(|n| n.has_tag_name("nome")).and_then(|n| n.text());
    println!("{}", nome.unwrap_or("-"));
}
```

```uscita
Anna
Marco
Giulia
```

## Leggere un attributo {#rust-rox-attributo}
sintassi: nodo.attribute("nome") → Option<&str>
cosa: `attribute` restituisce `Some(valore)` oppure `None` se manca. Il valore è sempre un `&str`: numeri e booleani si convertono con `parse` e con il confronto.
cerca: roxmltree attribute Option parse u32 attributo valore booleano true conversione
concetto: formato.xml-attributo
livello: base
vedi: xml.py-et-attributo

```rust
use roxmltree::Document;

let testo = std::fs::read_to_string("rubrica.xml")?;
let doc = Document::parse(&testo)?;
let anna = doc.descendants().find(|n| n.has_tag_name("contatto")).unwrap();
let id: u32 = anna.attribute("id").unwrap().parse()?;
let preferito = anna.attribute("preferito") == Some("true");
println!("{id} {preferito} {:?}", anna.attribute("colore"));
```

```uscita
1 true None
```

## Leggere un testo che può mancare {#rust-rox-testo}
sintassi: nodo.children().find(…).and_then(|n| n.text()) · unwrap_or("-")
cosa: Un campo facoltativo è un `Option`: se l’elemento manca `find` dà `None`, e se è vuoto `text()` dà `None`. Con `unwrap_or` scegli il valore da usare in quel caso.
cerca: Option and_then unwrap_or text mancante facoltativo campo opzionale None roxmltree
concetto: formato.xml-testo
livello: base
vedi: xml.py-et-testo, xml.cs-xdocument-testo

```rust
use roxmltree::Document;

let testo = std::fs::read_to_string("rubrica.xml")?;
let doc = Document::parse(&testo)?;
let davide = doc.descendants().find(|n| n.attribute("id") == Some("8")).unwrap();
let email = davide.children().find(|n| n.has_tag_name("email")).and_then(|n| n.text());
println!("{:?} {}", email, email.unwrap_or("senza email"));
```

```uscita
None senza email
```

## Namespace in roxmltree {#rust-rox-ns}
sintassi: n.has_tag_name((uri, nome)) · n.tag_name().namespace()
cosa: Per cercare un elemento con namespace passa a `has_tag_name` una coppia (URI, nome locale): il prefisso usato nel file non conta. `namespace()` restituisce l’URI di un nodo.
cerca: roxmltree namespace has_tag_name tuple uri nome locale tag_name namespace atom xmlns
concetto: formato.xml-namespace
livello: avanzato
vedi: xml.py-et-namespace

```rust
let testo = r#"<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>Ciao</title></entry></feed>"#;
let doc = roxmltree::Document::parse(testo)?;
let atom = "http://www.w3.org/2005/Atom";
let titolo = doc.descendants().find(|n| n.has_tag_name((atom, "title")));
println!("{:?}", titolo.and_then(|n| n.text()));
println!("{:?}", doc.root_element().tag_name().namespace());
```

```uscita
Some("Ciao")
Some("http://www.w3.org/2005/Atom")
```

## Gestire un XML non valido in roxmltree {#rust-rox-errore}
sintassi: Document::parse(testo) → Result<Document, roxmltree::Error>
cosa: `parse` restituisce un `Err` con una descrizione leggibile e la posizione del problema. Con `?` l’errore sale al chiamante; con `match` lo gestisci sul posto.
cerca: roxmltree Error parse Result errore xml non valido mal formato pos match
concetto: formato.xml-errore
livello: base
vedi: xml.py-et-errore

```rust
match roxmltree::Document::parse("<a><b></a>") {
    Ok(_) => println!("valido"),
    Err(errore) => println!("{errore}"),
}
```

```uscita
expected 'b' tag, not 'a' at 1:7
```

## Leggere un XML a eventi con quick-xml {#rust-quickxml-leggi}
sintassi: Reader::from_str(testo) · lettore.read_event()? · Event::Start / Text / Eof
cosa: `read_event` restituisce un evento alla volta: `Start` (apertura), `Text`, `End`, `Eof`. Il lettore non costruisce l’albero: la memoria resta costante anche con file enormi.
cerca: quick-xml Reader read_event Event Start Text Eof streaming eventi leggere xml grande
concetto: formato.xml-stream
livello: medio
vedi: xml.py-et-iterparse, xml.cs-xmlreader, xml.java-stax-leggi

Gli eventi prendono in prestito il buffer: copia in una `String` ciò che vuoi tenere oltre il ciclo.

```rust
use quick_xml::Reader;
use quick_xml::events::Event;

let testo = std::fs::read_to_string("rubrica.xml")?;
let mut lettore = Reader::from_str(&testo);
let (mut citta, mut dentro) = (Vec::new(), false);
loop {
    match lettore.read_event()? {
        Event::Start(e) if e.name().as_ref() == "citta" => dentro = true,
        Event::Text(t) if dentro => { citta.push(t.xml10_content().into_owned()); dentro = false }
        Event::Eof => break,
        _ => {}
    }
}
println!("{}", citta.join(", "));
```

```uscita
Roma, Milano, Torino, Milano, Napoli, Bologna, Roma
```

## Leggere gli attributi con quick-xml {#rust-quickxml-attributi}
sintassi: e.try_get_attribute("nome")? · attributo.value · attributo.as_bool()
cosa: Sull’evento `Start` gli attributi non sono già letti: `try_get_attribute` ne cerca uno per nome, `value` ne dà il testo grezzo e `as_bool` lo legge come booleano XML (`true`/`1`).
cerca: quick-xml try_get_attribute attributes unescape_value attributo evento Start BytesStart leggere
concetto: formato.xml-attributo
livello: avanzato
vedi: xml.rust-rox-attributo

Per elencarli tutti usa `e.attributes()`; per risolvere le entità (`&amp;`) usa `normalized_value(XmlVersion::Implicit1_0)`.

```rust
use quick_xml::{Reader, events::Event};
let testo = std::fs::read_to_string("rubrica.xml")?;
let mut lettore = Reader::from_str(&testo);
loop {
    match lettore.read_event()? {
        Event::Start(e) if e.name().as_ref() == "contatto" => {
            let id = e.try_get_attribute("id")?.unwrap().value;
            if e.try_get_attribute("preferito")?.is_some_and(|a| a.as_bool() == Some(true)) {
                println!("preferito: {id}");
            }
        }
        Event::Eof => break,
        _ => {}
    }
}
```

```uscita
preferito: 1
preferito: 3
preferito: 6
```

## Scrivere un XML con quick-xml {#rust-quickxml-scrivi}
sintassi: Writer::new_with_indent(destinazione, b' ', 2) · write_event(Event::Start(…)) · create_element(nome)
cosa: `Writer` scrive eventi in una destinazione (un `Vec<u8>`, un file) e protegge i caratteri speciali. `create_element` con `with_attribute` scrive un elemento semplice in un colpo.
cerca: quick-xml Writer write_event create_element with_attribute BytesStart BytesText new_with_indent scrivere xml
concetto: formato.xml-stream-scrivi
livello: medio
vedi: xml.cs-xmlwriter, xml.java-stax-scrivi

Ogni `Event::Start` scritto a mano richiede il suo `Event::End`: il `Writer` non controlla.

```rust
use quick_xml::Writer;
use quick_xml::events::{BytesEnd, BytesStart, BytesText, Event};

let mut scrittore = Writer::new_with_indent(Vec::new(), b' ', 2);
scrittore.write_event(Event::Start(BytesStart::new("rubrica")))?;
scrittore
    .create_element("contatto")
    .with_attribute(("id", "1"))
    .write_text_content(BytesText::new("Anna & Marco"))?;
scrittore.write_event(Event::End(BytesEnd::new("rubrica")))?;
println!("{}", String::from_utf8(scrittore.into_inner())?);
```

```uscita
<rubrica>
  <contatto id="1">Anna &amp; Marco</contatto>
</rubrica>
```

## Da XML a struct con serde {#rust-serde-leggi}
sintassi: #[derive(Deserialize)] · #[serde(rename = "@attributo")] · quick_xml::de::from_str(xml)
cosa: Con la feature `serialize` quick-xml legge l’XML direttamente in una struct. I campi sono elementi; per gli attributi il nome nel `rename` comincia con `@`. Un campo `Option` è facoltativo.
cerca: quick-xml serde Deserialize from_str struct rename @ attributo deserializzare xml in struct
concetto: formato.xml-deserializza
livello: medio
vedi: xml.cs-xmlserializer-leggi, xml.java-jackson-leggi, xml.go-unmarshal

Il testo di un elemento che ha anche attributi si legge in un campo chiamato `$text`.

```rust
use serde::Deserialize;

#[derive(Debug, Deserialize)]
struct Contatto {
    #[serde(rename = "@id")]
    id: u32,
    nome: String,
    citta: Option<String>,
}

let xml = r#"<contatto id="1"><nome>Anna</nome><citta>Roma</citta></contatto>"#;
let contatto: Contatto = quick_xml::de::from_str(xml)?;
println!("{contatto:?}");
```

```uscita
Contatto { id: 1, nome: "Anna", citta: Some("Roma") }
```

## Leggere una lista di elementi in un Vec {#rust-serde-lista}
sintassi: struct Contatti { contatto: Vec<Contatto> } · quick_xml::de::from_str(testo)
cosa: Un elemento ripetuto diventa un `Vec` con lo stesso nome del tag. Gli elementi e gli attributi che le struct non dichiarano (qui `gruppi` e `versione`) vengono ignorati.
cerca: quick-xml serde Vec lista elementi ripetuti struct annidate deserializzare rubrica elenco
concetto: formato.xml-deserializza
livello: medio
vedi: xml.rust-serde-leggi

```rust
use serde::Deserialize;

#[derive(Deserialize)]
struct Rubrica { contatti: Contatti }
#[derive(Deserialize)]
struct Contatti { contatto: Vec<Contatto> }
#[derive(Deserialize)]
struct Contatto { #[serde(rename = "@id")] id: u32, nome: String }

let testo = std::fs::read_to_string("rubrica.xml")?;
let rubrica: Rubrica = quick_xml::de::from_str(&testo)?;
let primo = &rubrica.contatti.contatto[0];
println!("{} {} {}", rubrica.contatti.contatto.len(), primo.id, primo.nome);
```

```uscita
8 1 Anna
```

## Da struct a XML con serde {#rust-serde-scrivi}
sintassi: #[derive(Serialize)] · #[serde(rename = "radice")] · quick_xml::se::to_string(&valore)
cosa: `to_string` scrive la struct come XML: il nome del tag è quello della struct, o quello scelto con `rename` sul tipo. I campi con `@` nel nome diventano attributi.
cerca: quick-xml serde Serialize to_string se struct in xml serializzare rename @ attributo
concetto: formato.xml-serializza
livello: medio
vedi: xml.cs-xmlserializer-scrivi, xml.java-jackson-scrivi, xml.go-marshal

```rust
use serde::Serialize;

#[derive(Serialize)]
#[serde(rename = "contatto")]
struct Contatto {
    #[serde(rename = "@id")]
    id: u32,
    nome: String,
}

let xml = quick_xml::se::to_string(&Contatto { id: 1, nome: "Anna".into() })?;
println!("{xml}");
```

```uscita
<contatto id="1"><nome>Anna</nome></contatto>
```
