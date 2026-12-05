---
catalogo: excel
titolo: Excel, CSV e fogli di calcolo
descrizione: Leggere e scrivere file CSV e cartelle Excel (.xlsx) dal codice, in Python, JavaScript, C#, Java, Rust, Go e PowerShell, con le trappole dell’Excel italiano.
---

## Scheda

| Voce | Valore |
|---|---|
| Formati | `.csv` (testo), `.xlsx` (Open XML, un archivio zip di file XML), `.ods` (OpenDocument) |
| Python | `csv` della libreria standard; `openpyxl` 3.1 (leggere e modificare), `xlsxwriter` 3.3 (solo scrivere), pandas per le tabelle |
| JavaScript e TypeScript | `papaparse` 5, `csv-parse` 7, `csv-stringify` 6; `exceljs` 4.4 per le cartelle Excel |
| C# | `CsvHelper` 33 e `ClosedXML` 0.105 (sopra Open XML SDK 3.5) |
| Java | `commons-csv` 1.14 e Apache POI 6.0 (`XSSF` in memoria, `SXSSF` in streaming) |
| Rust e Go | Rust: `csv` 1.4, `calamine` 0.39 (legge), `rust_xlsxwriter` 0.105 (scrive); Go: `encoding/csv` e `excelize` 2.11 |
| Excel italiano | separatore `;`, virgola decimale, date `gg/mm/aaaa`; per gli accenti il CSV vuole il BOM UTF-8 |
| Prova degli esempi | eseguiti con Python 3.13, Node 24, .NET 10, Java 25, Rust 1.100, Go 1.27 e PowerShell 7 sui file campione `rubrica.csv`, `rubrica-excel.csv`, `rubrica.xlsx` e `rubrica.ods` |

## Fonti

- [Modulo csv di Python](https://docs.python.org/3/library/csv.html)
- [openpyxl](https://openpyxl.readthedocs.io/en/stable/)
- [XlsxWriter](https://xlsxwriter.readthedocs.io/)
- [Papa Parse](https://www.papaparse.com/docs)
- [csv-parse](https://csv.js.org/parse/)
- [ExcelJS](https://github.com/exceljs/exceljs)
- [CsvHelper](https://joshclose.github.io/CsvHelper/)
- [ClosedXML](https://docs.closedxml.io/en/latest/)
- [Apache Commons CSV](https://commons.apache.org/proper/commons-csv/)
- [Apache POI: fogli di calcolo](https://poi.apache.org/components/spreadsheet/)
- [Crate csv](https://docs.rs/csv/)
- [Crate calamine](https://docs.rs/calamine/)
- [Crate rust_xlsxwriter](https://docs.rs/rust_xlsxwriter/)
- [encoding/csv di Go](https://pkg.go.dev/encoding/csv)
- [Excelize](https://xuri.me/excelize/)
- [Import-Csv di PowerShell](https://learn.microsoft.com/powershell/module/microsoft.powershell.utility/import-csv)
- [CSV: RFC 4180](https://www.rfc-editor.org/rfc/rfc4180)
- [Formato Open XML (ECMA-376)](https://ecma-international.org/publications-and-standards/standards/ecma-376/)
