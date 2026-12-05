---
argomento: rust-excel
titolo: Rust calamine e rust_xlsxwriter
intro: In Rust si legge con `calamine` (xlsx, xls, ods) e si scrive con `rust_xlsxwriter` (solo xlsx nuovi). Si aggiungono con `cargo add calamine rust_xlsxwriter`. Senza `fn main`, il codice va in un `main` che restituisce `Result`.
---

## Aprire un file Excel con calamine {#rust-calamine-apri}
sintassi: open_workbook::<Xlsx<_>, _>(percorso)? · wb.sheet_names() · wb.worksheet_range(nome)?
cosa: `open_workbook` apre il file; il tipo (`Xlsx`, `Xls`, `Ods`) decide il formato. `worksheet_range` restituisce un `Range` con i dati del foglio; `get_size` ne dà righe e colonne.
cerca: calamine open_workbook Xlsx Reader sheet_names worksheet_range aprire leggere excel cargo
concetto: foglio.xlsx-leggi
livello: base
vedi: excel.py-openpyxl-apri

Il `Range` parte dalla prima cella non vuota del foglio: gli indici sono relativi a quel punto.

```rust
use calamine::{open_workbook, Reader, Xlsx};

let mut wb: Xlsx<_> = open_workbook("rubrica.xlsx")?;
println!("{:?}", wb.sheet_names());
let foglio = wb.worksheet_range("Contatti")?;
println!("{:?} {}", foglio.get_size(), foglio.is_empty());
```

```uscita
["Contatti", "Chiamate"]
(9, 9) false
```

## Leggere una cella e conoscerne il tipo {#rust-calamine-cella}
sintassi: foglio.get((riga, colonna)) → Option<&Data> · Data::String | Float | Int | Bool | DateTime | Empty
cosa: Le celle sono valori dell’enum `Data` (`String`, `Float`, `Int`, `Bool`, `DateTime`, `Empty`, `Error`). `get` vuole riga e colonna da 0: fuori dal foglio dà `None`, su una cella vuota `Some(Empty)`.
cerca: calamine Data enum get cella String Float Int Bool Empty tipo valore
concetto: foglio.xlsx-cella
livello: base

```rust
use calamine::{open_workbook, Data, Reader, Xlsx};

let mut wb: Xlsx<_> = open_workbook("rubrica.xlsx")?;
let foglio = wb.worksheet_range("Contatti")?;
println!("{} {:?}", foglio.get((1, 1)).unwrap(), foglio.get((5, 5)));
match foglio.get((1, 7)) {
    Some(Data::Bool(vero)) => println!("preferito: {vero}"),
    altro => println!("altro: {altro:?}"),
}
```

```uscita
Anna Some(Empty)
preferito: true
```

## Scorrere le righe e sommare una colonna {#rust-calamine-righe}
sintassi: foglio.rows() · riga[colonna].as_f64() · foglio.rows().skip(1)
cosa: `rows` restituisce un iteratore di righe (slice di `Data`). `as_f64`, del trait `DataType`, converte numeri e interi e dà `None` per testi e celle vuote. L’intestazione si salta con `skip(1)`.
cerca: calamine rows iteratore righe as_f64 somma colonna skip take filter_map scorrere foglio
concetto: foglio.xlsx-righe
livello: base

La cella con la formula contiene il risultato salvato: qui `take(7)` lascia fuori la riga del totale.

```rust
use calamine::{open_workbook, DataType, Reader, Xlsx};

let mut wb: Xlsx<_> = open_workbook("rubrica.xlsx")?;
let chiamate = wb.worksheet_range("Chiamate")?;
let minuti: f64 = chiamate.rows().skip(1).take(7).filter_map(|riga| riga[3].as_f64()).sum();
println!("{minuti}");
```

```uscita
78
```

## Leggere una data {#rust-calamine-data}
sintassi: Data::DateTime(dt) → dt.as_f64() · dt.as_datetime() (feature dates)
cosa: Le celle con formato data arrivano come `Data::DateTime`, che conserva il numero seriale di Excel (`as_f64`). Con `--features dates`, `as_datetime` lo trasforma in una data di chrono.
cerca: calamine DateTime ExcelDateTime as_datetime data seriale chrono feature dates leggere data
concetto: foglio.xlsx-data-leggi
livello: medio
vedi: excel.trappole-date-seriali

```rust
use calamine::{open_workbook, Data, Reader, Xlsx};

let mut wb: Xlsx<_> = open_workbook("rubrica.xlsx")?;
let foglio = wb.worksheet_range("Contatti")?;
if let Some(Data::DateTime(data)) = foglio.get((1, 8)) {
    println!("{} {}", data.as_f64(), data.is_datetime());
}
```

```uscita
33005 true
```

## Leggere le formule {#rust-calamine-formule}
sintassi: wb.worksheet_formula(nome)? · .get_value((riga, colonna))
cosa: `worksheet_range` dà i valori (per le formule il risultato salvato nel file); `worksheet_formula` dà i testi delle formule, senza il segno `=`. Le coordinate sono assolute nel foglio.
cerca: calamine worksheet_formula formula testo get_value risultato valore salvato leggere formule
concetto: foglio.formula-valore
livello: medio
vedi: excel.trappole-formule-non-calcolate

```rust
use calamine::{open_workbook, Reader, Xlsx};

let mut wb: Xlsx<_> = open_workbook("rubrica.xlsx")?;
let formule = wb.worksheet_formula("Chiamate")?;
println!("{:?}", formule.get_value((8, 3)));
let valori = wb.worksheet_range("Chiamate")?;
println!("{}", valori.get_value((8, 3)).unwrap());
```

```uscita
Some("SUM(D2:D8)")
78
```

## Leggere le righe in una struct con serde {#rust-calamine-serde}
sintassi: RangeDeserializerBuilder::new().from_range(&foglio)? · #[derive(Deserialize)]
cosa: Il deserializzatore usa la prima riga come nomi dei campi e crea una struct per riga. Le colonne che la struct non nomina vengono ignorate; una cella vuota diventa `None` in un `Option`.
cerca: calamine RangeDeserializerBuilder from_range serde Deserialize struct righe intestazione Option record
concetto: foglio.xlsx-record
livello: medio

```rust
use calamine::{open_workbook, RangeDeserializerBuilder, Reader, Xlsx};
use serde::Deserialize;

#[derive(Debug, Deserialize)]
struct Contatto { nome: String, citta: Option<String> }

let mut wb: Xlsx<_> = open_workbook("rubrica.xlsx")?;
let foglio = wb.worksheet_range("Contatti")?;
let righe = RangeDeserializerBuilder::new().from_range(&foglio)?;
let contatti: Vec<Contatto> = righe.collect::<Result<_, _>>()?;
println!("{} {:?}", contatti.len(), contatti[4]);
```

```uscita
8 Contatto { nome: "Sara", citta: None }
```

## Creare un file Excel con rust_xlsxwriter {#rust-xlsxwriter-nuovo}
sintassi: Workbook::new() · wb.add_worksheet() · foglio.write(riga, colonna, valore)? · wb.save(percorso)?
cosa: `write` accetta testi, numeri, booleani e date, con riga e colonna da 0. I metodi restituiscono un `Result`: usa `?`. `save` scrive il file.
cerca: rust_xlsxwriter Workbook add_worksheet write save set_name creare xlsx nuovo scrivere excel
concetto: foglio.xlsx-scrivi
livello: base

```rust
use calamine::{open_workbook, Reader, Xlsx};
use rust_xlsxwriter::Workbook;

let mut wb = Workbook::new();
let foglio = wb.add_worksheet().set_name("Contatti")?;
foglio.write(0, 0, "nome")?;
foglio.write(0, 1, "minuti")?;
foglio.write(1, 0, "Anna")?;
foglio.write(1, 1, 12)?;
wb.save("nuovo.xlsx")?;
let mut letto: Xlsx<_> = open_workbook("nuovo.xlsx")?;
println!("{}", letto.worksheet_range("Contatti")?.get((1, 0)).unwrap());
```

```uscita
Anna
```

## Formattare le celle {#rust-xlsxwriter-formato}
sintassi: Format::new().set_bold().set_background_color(Color::RGB(0xDDEBF7)).set_num_format("#,##0.00") · write_with_format
cosa: Il `Format` si costruisce a catena e si passa a `write_with_format`. Il formato numerico usa i codici inglesi di Excel; `Color::RGB` prende un numero esadecimale.
cerca: rust_xlsxwriter Format set_bold set_background_color set_num_format set_border write_with_format stile cella
concetto: foglio.stile-cella
livello: base

```rust
use rust_xlsxwriter::{Color, Format, FormatAlign, FormatBorder, Workbook};

let titolo = Format::new()
    .set_bold()
    .set_background_color(Color::RGB(0xDDEBF7))
    .set_border(FormatBorder::Thin)
    .set_align(FormatAlign::Center);
let numero = Format::new().set_num_format("#,##0.00");
let mut wb = Workbook::new();
let foglio = wb.add_worksheet();
foglio.write_with_format(0, 0, "Rubrica", &titolo)?;
foglio.write_number_with_format(1, 0, 1234.5, &numero)?;
wb.save("stile.xlsx")?;
println!("{}", std::fs::metadata("stile.xlsx")?.len() > 0);
```

```uscita
true
```

## Scrivere una formula con il risultato {#rust-xlsxwriter-formula}
sintassi: foglio.write_formula(riga, colonna, Formula::new("=SUM(A1:A3)").set_result("60"))
cosa: La libreria non calcola le formule: `set_result` salva un risultato che i programmi senza motore di calcolo possono mostrare subito. Excel ricalcola comunque all’apertura.
cerca: rust_xlsxwriter write_formula Formula set_result formula risultato SUM scrivere calcolo cache
concetto: foglio.formula
livello: medio

```rust
use calamine::{open_workbook, Reader, Xlsx};
use rust_xlsxwriter::{Formula, Workbook};

let mut wb = Workbook::new();
let foglio = wb.add_worksheet().set_name("Formule")?;
for (riga, n) in [10, 20, 30].into_iter().enumerate() {
    foglio.write(riga as u32, 0, n)?;
}
foglio.write_formula(3, 0, Formula::new("=SUM(A1:A3)").set_result("60"))?;
wb.save("formule.xlsx")?;
let mut letto: Xlsx<_> = open_workbook("formule.xlsx")?;
println!("{:?}", letto.worksheet_formula("Formule")?.get_value((3, 0)));
```

```uscita
Some("SUM(A1:A3)")
```

## Impostare larghezza, celle unite e riquadro {#rust-xlsxwriter-layout}
sintassi: foglio.set_column_width(col, larghezza)? · foglio.merge_range(r1, c1, r2, c2, testo, &formato)? · foglio.set_freeze_panes(riga, colonna)?
cosa: Larghezza delle colonne, celle unite, riquadro bloccato e filtro sono metodi del foglio. Gli indici di riga e colonna partono da 0 e `merge_range` vuole il formato anche se predefinito.
cerca: rust_xlsxwriter set_column_width merge_range set_freeze_panes autofilter larghezza unire celle bloccare riquadri
concetto: foglio.unisci
livello: medio

```rust
use rust_xlsxwriter::{Format, Workbook};
use std::io::Read;

let mut wb = Workbook::new();
let foglio = wb.add_worksheet();
foglio.set_column_width(0, 20)?;
foglio.merge_range(0, 0, 0, 2, "Rubrica", &Format::new().set_bold())?;
foglio.set_freeze_panes(1, 0)?;
wb.save("layout.xlsx")?;
let mut xml = String::new();
zip::ZipArchive::new(std::fs::File::open("layout.xlsx")?)?.by_name("xl/worksheets/sheet1.xml")?.read_to_string(&mut xml)?;
println!("{} {}", xml.contains("<mergeCell ref=\"A1:C1\"/>"), xml.contains("state=\"frozen\""));
```

```uscita
true true
```

## Inserire un grafico {#rust-xlsxwriter-grafico}
sintassi: Chart::new(ChartType::Column) · grafico.add_series().set_values("Foglio1!$B$1:$B$3") · foglio.insert_chart(riga, colonna, &grafico)?
cosa: Il grafico si costruisce con `Chart` e una o più serie che puntano agli intervalli del foglio. `insert_chart` lo posiziona nella cella indicata. `calamine` non legge i grafici.
cerca: rust_xlsxwriter Chart ChartType add_series set_values set_categories insert_chart grafico colonne
concetto: foglio.grafico
livello: medio

```rust
use rust_xlsxwriter::{Chart, ChartType, Workbook};

let mut wb = Workbook::new();
let foglio = wb.add_worksheet();
foglio.write_column(0, 0, ["Anna", "Marco", "Giulia"])?;
foglio.write_column(0, 1, [12, 4, 25])?;
let mut grafico = Chart::new(ChartType::Column);
grafico.add_series().set_categories("Sheet1!$A$1:$A$3").set_values("Sheet1!$B$1:$B$3");
foglio.insert_chart(0, 3, &grafico)?;
wb.save("grafico.xlsx")?;
println!("{}", std::fs::metadata("grafico.xlsx")?.len() > 0);
```

```uscita
true
```

## Creare il file Excel in memoria {#rust-xlsxwriter-buffer}
sintassi: wb.save_to_buffer()? → Vec<u8> · open_workbook_from_rs(Cursor::new(byte))?
cosa: `save_to_buffer` restituisce i byte del file senza scriverlo su disco, per esempio per una risposta HTTP. `calamine` apre un Excel già in memoria con `open_workbook_from_rs` e un `Cursor`.
cerca: rust_xlsxwriter save_to_buffer calamine open_workbook_from_rs Cursor Vec byte memoria download upload senza file
concetto: foglio.xlsx-byte
livello: medio
vedi: excel.py-xlsxwriter-in-memoria

```rust
use calamine::{open_workbook_from_rs, Reader, Xlsx};
use rust_xlsxwriter::Workbook;
use std::io::Cursor;

let mut wb = Workbook::new();
wb.add_worksheet().set_name("Contatti")?.write(0, 0, "nome")?;
let byte = wb.save_to_buffer()?;
let letto: Xlsx<_> = open_workbook_from_rs(Cursor::new(byte.clone()))?;
println!("{} {:?}", byte.len() > 1000, letto.sheet_names());
```

```uscita
true ["Contatti"]
```
