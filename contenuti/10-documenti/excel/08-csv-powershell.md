---
argomento: csv-powershell
titolo: CSV in PowerShell
intro: PowerShell 7 legge e scrive CSV con Import-Csv ed Export-Csv, che lavorano su oggetti: ogni riga diventa un oggetto con una proprietà per colonna.
---

## Leggere un CSV in oggetti {#ps-csv-importa}
sintassi: Import-Csv -Path file.csv [-Delimiter ';'] [-Encoding utf8]
cosa: `Import-Csv` usa la prima riga come nomi delle proprietà e restituisce un oggetto per riga. Tutti i valori sono stringhe.
cerca: Import-Csv leggere csv oggetti proprietà colonne Where-Object ForEach-Object pipeline
concetto: foglio.csv-leggi-record
livello: base
vedi: ps.importa-csv, ps.csv-filtra-esporta

```powershell
$contatti = Import-Csv rubrica.csv
"{0} contatti, primo: {1} {2}" -f $contatti.Count, $contatti[0].nome, $contatti[0].cognome
$contatti | Where-Object citta -eq 'Milano' | ForEach-Object nome
```

```uscita
8 contatti, primo: Anna Bianchi
Marco
Luca
```

## Leggere un CSV di Excel italiano {#ps-csv-excel-leggi}
sintassi: Import-Csv file.csv -Delimiter ';' -Encoding utf8
cosa: Il separatore va indicato con `-Delimiter ';'`. PowerShell 7 riconosce il BOM UTF-8 e il primo nome di colonna resta pulito.
cerca: Import-Csv delimiter punto e virgola excel italiano bom utf8 encoding separatore
concetto: foglio.csv-excel-leggi
livello: base
vedi: ps.csv-delimitatore

In Windows PowerShell 5.1 usa `-Encoding UTF8`: il comportamento dei file senza BOM cambia.

```powershell
$righe = Import-Csv rubrica-excel.csv -Delimiter ';' -Encoding utf8
$righe.Count
$righe[0].psobject.Properties.Name[0]
$righe[0].nato
```

```uscita
8
id
12/05/1990
```

## Convertire i tipi dopo la lettura {#ps-csv-tipi}
sintassi: Select-Object @{ n = 'nome'; e = { [tipo]$_.colonna } }
cosa: Import-Csv dà solo testi. Con una proprietà calcolata in `Select-Object` converti le colonne in `[int]` o `[datetime]` e poi confronti i valori veri.
cerca: Select-Object proprietà calcolata cast int datetime conversione tipi csv Where-Object
concetto: foglio.csv-tipi
livello: medio

```powershell
$contatti = Import-Csv rubrica.csv | Select-Object nome, @{ n = 'nato'; e = { if ($_.nato) { [datetime]$_.nato } } }
$contatti | Where-Object { $_.nato -and $_.nato.Year -lt 1990 } | ForEach-Object { "$($_.nome) $($_.nato.Year)" }
```

```uscita
Marco 1985
Luca 1979
Paolo 1965
```

## Scrivere oggetti in un CSV {#ps-csv-esporta}
sintassi: oggetti | Export-Csv -Path file.csv [-UseQuotes AsNeeded] [-Append]
cosa: `Export-Csv` scrive una riga per oggetto, con una colonna per proprietà. PowerShell 7 non scrive la riga `#TYPE` e mette le virgolette ovunque, a meno di `-UseQuotes AsNeeded`.
cerca: Export-Csv scrivere csv oggetti UseQuotes AsNeeded NoTypeInformation esportare salvare
concetto: foglio.csv-scrivi-record
livello: base
vedi: ps.esporta-csv

```powershell
Import-Csv rubrica.csv | Select-Object nome, citta -First 3 | Export-Csv nomi.csv -UseQuotes AsNeeded
Get-Content nomi.csv
```

```uscita
nome,citta
Anna,Roma
Marco,Milano
Giulia,Torino
```

## Scrivere un CSV per Excel italiano {#ps-csv-excel-scrivi}
sintassi: Export-Csv file.csv -Delimiter ';' -Encoding utf8BOM
cosa: `utf8BOM` scrive il BOM e `-Delimiter ';'` usa il punto e virgola: così Excel italiano apre il file con accenti e colonne giusti. Il solo `utf8` in PowerShell 7 non scrive il BOM.
cerca: Export-Csv excel italiano utf8BOM bom delimiter punto virgola accenti Encoding
concetto: foglio.csv-excel-scrivi
livello: base
vedi: excel.trappole-bom

```powershell
$prezzi = @([pscustomobject]@{ nome = 'Caffè'; prezzo = '1,20' })
$prezzi | Export-Csv prezzi.csv -Delimiter ';' -Encoding utf8BOM -UseQuotes AsNeeded
[IO.File]::ReadAllBytes("$PWD/prezzi.csv")[0..2] -join ' '
```

```uscita
239 187 191
```

## Aggiungere righe a un CSV esistente {#ps-csv-aggiungi}
sintassi: oggetti | Export-Csv file.csv -Append
cosa: Con `-Append` le righe nuove si accodano senza riscrivere l’intestazione. Le proprietà degli oggetti devono corrispondere alle colonne del file.
cerca: Export-Csv Append aggiungere righe accodare csv esistente nuova riga log
concetto: foglio.csv-aggiungi
livello: medio

```powershell
[pscustomobject]@{ nome = 'Anna'; citta = 'Roma' } | Export-Csv elenco.csv -UseQuotes AsNeeded
[pscustomobject]@{ nome = 'Marco'; citta = 'Milano' } | Export-Csv elenco.csv -UseQuotes AsNeeded -Append
(Import-Csv elenco.csv).Count
```

```uscita
2
```

## Convertire un testo CSV in oggetti e viceversa {#ps-csv-stringa}
sintassi: $testo | ConvertFrom-Csv [-Header 'a','b'] · oggetti | ConvertTo-Csv
cosa: `ConvertFrom-Csv` e `ConvertTo-Csv` fanno lo stesso lavoro di `Import-Csv` ed `Export-Csv` ma su stringhe in memoria, senza passare dal file. `-Header` dà i nomi se manca l’intestazione.
cerca: ConvertFrom-Csv ConvertTo-Csv stringa Header senza intestazione testo in memoria UseQuotes
concetto: foglio.csv-stringa
livello: medio

```powershell
$testo = "Anna,Roma`nMarco,Milano"
$righe = $testo | ConvertFrom-Csv -Header 'nome', 'citta'
$righe | ForEach-Object { "$($_.nome) -> $($_.citta)" }
$righe | ConvertTo-Csv -UseQuotes AsNeeded
```

```uscita
Anna -> Roma
Marco -> Milano
nome,citta
Anna,Roma
Marco,Milano
```
