---
argomento: ods
titolo: Fogli OpenDocument (.ods)
intro: Il formato .ods di LibreOffice e OpenOffice è un archivio zip di file XML, come .xlsx. In Python lo legge pandas (con odfpy), in Rust calamine; per convertire tra formati si usa LibreOffice da riga di comando.
---

## Leggere un file ODS con pandas {#py-ods-pandas}
sintassi: pd.read_excel('file.ods', engine='odf', sheet_name=None)
cosa: `engine='odf'` (serve `pip install odfpy`) apre i fogli OpenDocument con la stessa funzione degli Excel. Con `sheet_name=None` ottieni un dizionario con tutti i fogli come tabelle.
cerca: pandas read_excel ods engine odf odfpy sheet_name OpenDocument LibreOffice calc leggere
concetto: foglio.ods-leggi
livello: base
vedi: pandas.ods-leggi

```python
import pandas as pd

fogli = pd.read_excel('rubrica.ods', engine='odf', sheet_name=None)
print({nome: tabella.shape for nome, tabella in fogli.items()})
```

```uscita
{'Contatti': (8, 9), 'Chiamate': (7, 4)}
```

## Leggere un file ODS con odfpy {#py-ods-odfpy}
sintassi: load('file.ods') · doc.spreadsheet.getElementsByType(Table)
cosa: `odfpy` dà accesso diretto al documento: tabelle, righe (`TableRow`) e celle (`TableCell`). È più verboso di pandas: serve quando vuoi leggere stili, formule o celle singole.
cerca: odfpy odf opendocument load Table TableRow TableCell getElementsByType ods leggere celle
concetto: foglio.ods-leggi
livello: avanzato

```python
from odf.opendocument import load
from odf.table import Table, TableRow

doc = load('rubrica.ods')
for tabella in doc.spreadsheet.getElementsByType(Table):
    print(tabella.getAttribute('name'), len(tabella.getElementsByType(TableRow)))
```

```uscita
Contatti 9
Chiamate 8
```

## Leggere un file ODS in Rust {#rust-calamine-ods}
sintassi: let mut wb: Ods<_> = open_workbook("file.ods")?
cosa: `calamine` legge anche `.ods` e `.xls`: cambia solo il tipo della cartella (`Ods`, `Xls`, `Xlsx`), mentre `worksheet_range` e `Data` restano uguali.
cerca: calamine Ods open_workbook ods OpenDocument leggere xls formati Reader sheet_names
concetto: foglio.ods-leggi
livello: medio
vedi: excel.rust-calamine-apri

```rust
use calamine::{open_workbook, Ods, Reader};

let mut wb: Ods<_> = open_workbook("rubrica.ods")?;
println!("{:?}", wb.sheet_names());
let foglio = wb.worksheet_range("Contatti")?;
println!("{}", foglio.get((1, 1)).unwrap());
```

```uscita
["Contatti", "Chiamate"]
Anna
```

## Convertire un file con LibreOffice {#libreoffice-converti}
sintassi: soffice --headless --convert-to xlsx --outdir cartella file.ods
cosa: LibreOffice converte da riga di comando tra `.ods`, `.xlsx`, `.xls`, `.csv` e `.pdf`, senza aprire la finestra. Con `csv` converte il primo foglio; il formato di arrivo si indica dopo `--convert-to`.
cerca: libreoffice soffice convert-to headless convertire ods xlsx xls csv pdf comando
livello: medio
prova: doc

Il comando `soffice` deve essere nel PATH: in Windows sta in `C:\Program Files\LibreOffice\program`. Non si lancia due volte insieme con lo stesso profilo utente.

```bash
soffice --headless --convert-to xlsx --outdir convertiti rubrica.ods
```
