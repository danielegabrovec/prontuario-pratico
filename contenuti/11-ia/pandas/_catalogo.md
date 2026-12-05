---
catalogo: pandas
titolo: pandas
descrizione: Tabelle di dati in Python con pandas: leggere CSV, Excel, JSON, SQL e Parquet, pulire, raggruppare, unire, rimodellare e disegnare grafici.
---

## Scheda

| Voce | Valore |
|---|---|
| Versione collaudata | pandas 3.1 con Python 3.13 e NumPy 2.5 |
| Installazione | `pip install pandas` dentro un ambiente `python -m venv .venv` |
| Importare | `import pandas as pd` (l’abbreviazione `pd` è la convenzione) |
| Oggetti centrali | `Series` (una colonna con etichette) e `DataFrame` (una tabella di colonne) |
| Motori per i file | Excel: `openpyxl` (`.xlsx`), `xlsxwriter` (scrive con formati), `xlrd` (`.xls`), `odfpy` (`.ods`); Parquet: `pyarrow`; `read_html` e `read_xml`: `lxml`; `to_markdown`: `tabulate` |
| Grafici | `df.plot` usa `matplotlib`; negli esempi il backend è `Agg` e il grafico si salva su file |
| Novità di pandas 3 | i testi hanno tipo `str` (non più `object`); la copy-on-write è sempre attiva e `SettingWithCopyWarning` non esiste più |
| Prova degli esempi | eseguiti sui file campione `rubrica.csv`, `rubrica-excel.csv`, `rubrica.xlsx`, `rubrica.ods` e `dati.json` |

## Fonti

- [Documentazione di pandas](https://pandas.pydata.org/docs/)
- [Guida per l’utente](https://pandas.pydata.org/docs/user_guide/index.html)
- [Riferimento dell’API](https://pandas.pydata.org/docs/reference/index.html)
- [10 minuti con pandas](https://pandas.pydata.org/docs/user_guide/10min.html)
- [Input e output (CSV, Excel, SQL, Parquet)](https://pandas.pydata.org/docs/user_guide/io.html)
- [Copy-on-write](https://pandas.pydata.org/docs/user_guide/copy_on_write.html)
- [Novità delle versioni](https://pandas.pydata.org/docs/whatsnew/index.html)
- [Installazione](https://pandas.pydata.org/docs/getting_started/install.html)
- [openpyxl](https://openpyxl.readthedocs.io/en/stable/)
- [XlsxWriter](https://xlsxwriter.readthedocs.io/)
- [Apache Arrow per Python (pyarrow)](https://arrow.apache.org/docs/python/)
- [Matplotlib](https://matplotlib.org/stable/)
