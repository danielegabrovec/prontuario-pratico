---
argomento: 05-rust
titolo: Prova 05-rust
---

## calamine {#r-calamine}
cosa: Legge.
cerca: calamine

```rust
use calamine::{open_workbook, Reader, Xlsx};

let mut wb: Xlsx<_> = open_workbook("rubrica.xlsx")?;
println!("{:?}", wb.sheet_names());
let r = wb.worksheet_range("Contatti")?;
println!("{}", r.get_size().0);
```

## rust_xlsxwriter e csv {#r-xlsxwriter}
cosa: Scrive.
cerca: rust_xlsxwriter

```rust
use rust_xlsxwriter::Workbook;

let mut wb = Workbook::new();
let ws = wb.add_worksheet();
ws.write(0, 0, "ciao")?;
wb.save("n.xlsx")?;
let mut lettore = csv::Reader::from_path("rubrica.csv")?;
println!("{}", lettore.records().count());
```
