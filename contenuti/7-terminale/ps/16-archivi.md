---
argomento: archivi
titolo: Archivi zip
intro: Creare, aggiornare, elencare ed estrarre archivi zip.
---

## Comprimere file e cartelle in un archivio zip {#compress-archive}
sintassi: Compress-Archive -Path origine -DestinationPath archivio.zip
cosa: Crea un archivio zip con i file o le cartelle indicati. Con `cartella/*` inserisci il contenuto senza la cartella stessa.
cerca: zip comprimere archivio compress-archive pacchetto backup tar comprimere cartella
concetto: shell.archivia
livello: base
prova: esegui
vedi: ps.expand-archive, ps.aggiorna-archivio

Se l’archivio esiste già il comando dà errore: aggiungi `-Force` per sostituirlo o `-Update` per aggiornarlo.

```powershell prepara
New-Item -ItemType Directory -Name progetto | Out-Null
Set-Content -Path progetto/a.txt -Value 'uno'
Set-Content -Path progetto/b.txt -Value 'due'
```

```powershell
Compress-Archive -Path progetto/* -DestinationPath progetto.zip
Test-Path -Path progetto.zip
```

```uscita
True
```

## Estrarre un archivio zip {#expand-archive}
sintassi: Expand-Archive -Path archivio.zip -DestinationPath cartella
cosa: Estrae tutto il contenuto dell’archivio nella cartella indicata, creandola se serve.
cerca: unzip estrarre decomprimere archivio expand-archive zip scompattare cartella
concetto: shell.estrai
livello: base
prova: esegui
vedi: ps.compress-archive

Con `-Force` i file già presenti vengono sovrascritti, senza `-Force` il comando si ferma con un errore.

```powershell prepara
New-Item -ItemType Directory -Name progetto | Out-Null
Set-Content -Path progetto/a.txt -Value 'uno'
Set-Content -Path progetto/b.txt -Value 'due'
Compress-Archive -Path progetto/* -DestinationPath progetto.zip
```

```powershell
Expand-Archive -Path progetto.zip -DestinationPath estratto
Get-ChildItem -Path estratto -Name
```

```uscita
a.txt
b.txt
```

## Aggiungere file a un archivio esistente {#aggiorna-archivio}
sintassi: Compress-Archive -Path file -DestinationPath archivio.zip -Update
cosa: Con `-Update` i file nuovi vengono aggiunti e quelli con lo stesso nome sostituiti, senza ricreare l’archivio da zero.
cerca: update aggiornare archivio zip aggiungere file esistente compress-archive
livello: medio
prova: esegui
vedi: ps.elenca-zip

```powershell prepara
Set-Content -Path a.txt -Value 'uno'
Set-Content -Path b.txt -Value 'due'
Compress-Archive -Path a.txt -DestinationPath archivio.zip
```

```powershell
Compress-Archive -Path b.txt -DestinationPath archivio.zip -Update
Expand-Archive -Path archivio.zip -DestinationPath prova
(Get-ChildItem -Path prova -Name) -join ','
```

```uscita
a.txt,b.txt
```

## Elencare il contenuto di un archivio zip {#elenca-zip}
sintassi: [System.IO.Compression.ZipFile]::OpenRead(percorso).Entries
cosa: La classe .NET `ZipFile` legge i nomi dei file dentro un archivio senza estrarli. Chiudi sempre l’archivio con `Dispose()`.
cerca: elencare contenuto zip senza estrarre entries zipfile list archivio vedere
livello: avanzato
prova: esegui
vedi: ps.expand-archive

Il percorso passato a `OpenRead` deve essere assoluto: `Convert-Path` lo ricava. In Windows PowerShell 5.1 serve prima `Add-Type -AssemblyName System.IO.Compression.FileSystem`.

```powershell prepara
Set-Content -Path a.txt -Value 'uno'
Set-Content -Path b.txt -Value 'due'
Compress-Archive -Path a.txt, b.txt -DestinationPath archivio.zip
```

```powershell
$zip = [System.IO.Compression.ZipFile]::OpenRead((Convert-Path -Path archivio.zip))
$zip.Entries.Name | Sort-Object
$zip.Dispose()
```

```uscita
a.txt
b.txt
```
