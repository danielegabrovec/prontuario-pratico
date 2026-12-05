---
argomento: 01-python
titolo: Prova 01-python
---

## openpyxl legge {#c-openpyxl}
cosa: Legge due fogli.
cerca: openpyxl

```python
import openpyxl

wb = openpyxl.load_workbook('rubrica.xlsx', data_only=True)
print(wb.sheetnames, wb['Contatti']['B2'].value, wb['Chiamate']['D9'].value)
```

## xlsxwriter scrive {#c-xlsxwriter}
cosa: Scrive.
cerca: xlsxwriter

```python
import xlsxwriter

wb = xlsxwriter.Workbook('nuovo.xlsx')
ws = wb.add_worksheet()
ws.write_row(0, 0, ['a', 'b'])
wb.close()
print(open('nuovo.xlsx', 'rb').read(2))
```

## csv {#c-csv}
cosa: Excel italiano.
cerca: csv

```python
import csv

with open('rubrica-excel.csv', newline='', encoding='utf-8-sig') as f:
    righe = list(csv.DictReader(f, delimiter=';'))
print(len(righe), righe[0]['nato'], righe[0]['preferito'])
```

## pandas ods {#c-ods}
cosa: ODS.
cerca: ods

```python
import pandas as pd

fogli = pd.read_excel('rubrica.ods', engine='odf', sheet_name=None)
print({k: v.shape for k, v in fogli.items()})
```
