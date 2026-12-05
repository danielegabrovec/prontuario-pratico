---
argomento: csv-rust
titolo: CSV in Rust (crate csv)
intro: Il crate `csv` legge e scrive CSV riga per riga o con serde. Si aggiunge con `cargo add csv` (e `cargo add serde --features derive` per le struct). Senza `fn main`, il codice va in un `main` che restituisce `Result`.
---

## Leggere un CSV riga per riga {#rust-csv-leggi}
sintassi: Reader::from_path(percorso)? · lettore.headers()? · lettore.records()
cosa: `from_path` apre il file; `headers` restituisce la prima riga e `records` un iteratore di `StringRecord`. Ogni elemento è un `Result`, perché una riga può essere malformata.
cerca: csv Reader from_path StringRecord records headers leggere righe cargo add csv
concetto: foglio.csv-leggi
livello: base
vedi: rust.fs-leggi-righe

Per impostazione predefinita la prima riga è l’intestazione e non compare in `records`.

```rust
use csv::{Reader, StringRecord};

let mut lettore = Reader::from_path("rubrica.csv")?;
println!("{:?}", lettore.headers()?.iter().take(3).collect::<Vec<_>>());
let righe: Vec<StringRecord> = lettore.records().collect::<Result<_, _>>()?;
println!("{} {}", righe.len(), &righe[0][1]);
```

```uscita
["id", "nome", "cognome"]
8 Anna
```

## Leggere un CSV in una struct con serde {#rust-csv-serde}
sintassi: #[derive(Deserialize)] · lettore.deserialize::<T>()
cosa: Con `deserialize` ogni riga diventa una struct: i campi si collegano alle colonne per nome e i tipi (`u32`, `bool`, `Option<String>`) sono convertiti per te. Un campo vuoto in un `Option` dà `None`.
cerca: csv serde Deserialize deserialize struct Option campo vuoto tipi derive record
concetto: foglio.csv-leggi-record
livello: medio

Un campo che non si converte (per esempio testo in un `u32`) rende `Err` per quella riga.

```rust
use csv::Reader;
use serde::Deserialize;

#[derive(Debug, Deserialize)]
struct Contatto { id: u32, nome: String, email: Option<String> }

let mut lettore = Reader::from_path("rubrica.csv")?;
let contatti: Vec<Contatto> = lettore.deserialize().collect::<Result<_, _>>()?;
let senza_email: Vec<_> = contatti.iter().filter(|c| c.email.is_none()).map(|c| &c.nome).collect();
println!("{} {:?}", contatti.len(), senza_email);
```

```uscita
8 ["Davide"]
```

## Leggere un CSV di Excel italiano {#rust-csv-excel-leggi}
sintassi: ReaderBuilder::new().delimiter(b';').from_path(percorso)
cosa: `ReaderBuilder` configura la lettura: `delimiter` prende un byte, quindi `b';'`. Il BOM UTF-8 all’inizio del file viene ignorato dal lettore.
cerca: csv ReaderBuilder delimiter punto e virgola excel italiano bom b';' configurare lettore
concetto: foglio.csv-excel-leggi
livello: base
vedi: excel.trappole-bom

```rust
use csv::ReaderBuilder;

let mut lettore = ReaderBuilder::new().delimiter(b';').from_path("rubrica-excel.csv")?;
let nome_prima_colonna = lettore.headers()?[0].to_string();
let prima = lettore.records().next().unwrap()?;
println!("{} {}", nome_prima_colonna, &prima[8]);
```

```uscita
id 12/05/1990
```

## Leggere un CSV senza intestazione {#rust-csv-senza-intestazione}
sintassi: ReaderBuilder::new().has_headers(false).from_reader(testo.as_bytes())
cosa: Con `has_headers(false)` la prima riga è un dato come le altre. `from_reader` legge da qualunque `Read`: anche una stringa convertita con `as_bytes()`.
cerca: csv has_headers false senza intestazione from_reader stringa as_bytes testo in memoria
concetto: foglio.csv-senza-intestazione
livello: medio

```rust
use csv::ReaderBuilder;

let testo = "Anna,Roma\nMarco,Milano\n";
let mut lettore = ReaderBuilder::new().has_headers(false).from_reader(testo.as_bytes());
for riga in lettore.records() {
    let riga = riga?;
    println!("{} abita a {}", &riga[0], &riga[1]);
}
```

```uscita
Anna abita a Roma
Marco abita a Milano
```

## Accettare righe con un numero di campi diverso {#rust-csv-flessibile}
sintassi: ReaderBuilder::new().flexible(true)
cosa: Di norma il lettore dà errore se una riga ha più o meno campi della prima. Con `flexible(true)` accetta righe di lunghezza diversa.
cerca: csv flexible UnequalLengths numero campi diverso righe corte errore lunghezza variabile
concetto: foglio.csv-campi-variabili
livello: medio

```rust
use csv::ReaderBuilder;

let testo = "a,b,c\n1,2\n1,2,3,4\n";
let mut lettore = ReaderBuilder::new().flexible(true).from_reader(testo.as_bytes());
let lunghezze: Vec<usize> = lettore.records().map(|r| r.map(|riga| riga.len())).collect::<Result<_, _>>()?;
println!("{:?}", lunghezze);
```

```uscita
[2, 4]
```

## Scrivere un CSV riga per riga {#rust-csv-scrivi}
sintassi: Writer::from_path(percorso)? · scrittore.write_record(campi) · scrittore.flush()
cosa: `write_record` scrive una riga mettendo le virgolette dove servono. Chiama `flush` alla fine: il `Writer` usa un buffer interno.
cerca: csv Writer from_path write_record flush scrivere csv righe virgolette buffer
concetto: foglio.csv-scrivi
livello: base

```rust
use csv::Writer;

let mut scrittore = Writer::from_path("note.csv")?;
scrittore.write_record(["nome", "nota"])?;
scrittore.write_record(["Anna", "dice \"ciao\", poi esce"])?;
scrittore.flush()?;
print!("{}", std::fs::read_to_string("note.csv")?);
```

```uscita
nome,nota
Anna,"dice ""ciao"", poi esce"
```

## Scrivere una struct in un CSV {#rust-csv-serialize}
sintassi: #[derive(Serialize)] · scrittore.serialize(&valore)
cosa: `serialize` scrive una struct come riga e, alla prima chiamata, aggiunge da sola l’intestazione con i nomi dei campi. Un `Option` vuoto diventa un campo vuoto.
cerca: csv serde Serialize serialize struct scrivere intestazione automatica Option derive
concetto: foglio.csv-scrivi-record
livello: medio

```rust
use csv::Writer;
use serde::Serialize;

#[derive(Serialize)]
struct Contatto { nome: String, citta: Option<String> }

let mut scrittore = Writer::from_writer(vec![]);
scrittore.serialize(Contatto { nome: "Anna".into(), citta: Some("Roma".into()) })?;
scrittore.serialize(Contatto { nome: "Sara".into(), citta: None })?;
print!("{}", String::from_utf8(scrittore.into_inner()?)?);
```

```uscita
nome,citta
Anna,Roma
Sara,
```

## Scrivere un CSV per Excel italiano {#rust-csv-excel-scrivi}
sintassi: file.write_all(&[0xEF, 0xBB, 0xBF]) · WriterBuilder::new().delimiter(b';')
cosa: Scrivi per primi i tre byte del BOM UTF-8 sul file, poi passa il file a `WriterBuilder` con il punto e virgola come separatore.
cerca: csv WriterBuilder bom excel italiano scrivere delimiter punto virgola write_all
concetto: foglio.csv-excel-scrivi
livello: base
vedi: excel.trappole-bom

```rust
use csv::WriterBuilder;
use std::{fs, io::Write};

let mut file = fs::File::create("prezzi.csv")?;
file.write_all(&[0xEF, 0xBB, 0xBF])?;
let mut scrittore = WriterBuilder::new().delimiter(b';').from_writer(file);
scrittore.write_record(["nome", "prezzo"])?;
scrittore.write_record(["Caffè", "1,20"])?;
scrittore.flush()?;
let byte = fs::read("prezzi.csv")?;
println!("{:02x?} {}", &byte[..3], byte.iter().filter(|&&b| b == b';').count());
```

```uscita
[ef, bb, bf] 2
```
