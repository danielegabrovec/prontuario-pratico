---
argomento: 07-shell
titolo: Prova 07-shell
---

## PowerShell Import-Csv {#p-csv}
cosa: CSV.
cerca: import-csv

```powershell
$r = Import-Csv rubrica.csv
$r.Count
$r[0].nome
Import-Csv rubrica-excel.csv -Delimiter ';' -Encoding utf8 | Select-Object -First 1 -ExpandProperty nato
```
