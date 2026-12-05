---
argomento: shell
titolo: Riga di comando: tar, xz, bzip2 e ZIP da PowerShell
intro: Le operazioni base con `tar`, `gzip`, `zip` e `Compress-Archive` sono già nei cataloghi `bash` e `ps`. Qui i casi che servono più spesso nei programmi e negli script: escludere file, leggere un solo membro, scegliere il formato, leggere uno ZIP senza estrarlo.
---

## Escludere file e cartelle da un tar {#bash-tar-escludi}
sintassi: tar -czf archivio.tar.gz --exclude='schema' cartella
cosa: `--exclude` salta i file che corrispondono allo schema (con i caratteri jolly della shell) e si può ripetere. Va messo prima del nome della cartella da archiviare.
cerca: tar exclude escludere ignorare file log cache node_modules pattern archivio gz esclusione
livello: base
concetto: archivio.tar-escludi
vedi: bash.tar-crea, bash.tar-elenca, archivi.py-tar-filtro

Per escludere un’intera cartella (`node_modules`, `.git`) è sufficiente il suo nome. Con `--exclude-from=file` leggi gli schemi da un elenco, come un `.gitignore`.

```bash
mkdir -p progetto/cache
echo ciao > progetto/leggimi.txt
echo errore > progetto/app.log
echo x > progetto/cache/dati.bin
tar -czf pacchetto.tar.gz --exclude='*.log' --exclude='cache' progetto
tar -tzf pacchetto.tar.gz
```

```uscita
progetto/
progetto/leggimi.txt
```

## Leggere un solo file di un tar {#bash-tar-leggi}
sintassi: tar -xOzf archivio.tar.gz nome_interno
cosa: Con `-O` il contenuto del membro va sull’uscita standard invece che su disco, e si può passare a `head`, `grep` o `wc`. Senza `-O`, `tar -xzf archivio nome -C cartella` lo estrae in una cartella.
cerca: tar -O stdout estrarre un file singolo membro leggere senza estrarre pipe
concetto: archivio.tar-leggi
livello: medio
vedi: bash.tar-estrai, archivi.py-tar-leggi, archivi.go-tar-leggi

Il nome deve coincidere con quello che mostra `tar -tzf`. Per più file mettili tutti dopo l’archivio.

```bash
tar -xOzf archivio.tar.gz dati/nota.txt
tar -xOzf archivio.tar.gz dati/rubrica.csv | wc -l
```

```uscita
Tre gruppi, otto contatti, sette chiamate.
9
```

## Scegliere tra gzip, bzip2 e xz {#bash-tar-formati}
sintassi: tar -czf (gz) · tar -cjf (bz2) · tar -cJf (xz)
cosa: La lettera dopo `-c` sceglie il compressore: `z` gzip (veloce, comune), `j` bzip2, `J` xz (comprime di più, più lento). In lettura e in elenco GNU tar riconosce da solo il formato.
cerca: tar xz bzip2 gzip formati compressione tar.xz tar.bz2 tar.gz differenza confronto -J
concetto: archivio.formati
livello: avanzato
vedi: bash.tar-crea, archivi.py-bz2-xz, archivi.rust-bzip2

Per distribuire un file scaricato spesso, xz fa risparmiare banda; per i backup quotidiani gzip va benissimo.

```bash
mkdir progetto && echo ciao > progetto/leggimi.txt
tar -czf p.tar.gz progetto
tar -cjf p.tar.bz2 progetto
tar -cJf p.tar.xz progetto
for f in p.tar.gz p.tar.bz2 p.tar.xz; do tar -tf "$f" | head -1; done
```

```uscita
progetto/
progetto/
progetto/
```

## Leggere uno ZIP da PowerShell senza estrarlo {#ps-zip-net}
sintassi: [IO.Compression.ZipFile]::OpenRead(percorso).Entries
cosa: PowerShell può usare le classi di .NET: `ZipFile.OpenRead` apre lo ZIP e `Entries` elenca le voci con `FullName`, `Length` e `CompressedLength`, senza `Expand-Archive`.
cerca: powershell ZipFile OpenRead Entries .NET leggere zip senza estrarre elencare FullName Length
concetto: archivio.zip-elenca
livello: medio
vedi: ps.elenca-zip, ps.expand-archive, archivi.cs-zip-elenca

In Windows PowerShell 5.1 prima carica l’assembly con `Add-Type -AssemblyName System.IO.Compression.FileSystem`; in PowerShell 7 non serve. Ricorda di chiudere con `Dispose()`.

```powershell
$percorso = (Resolve-Path 'archivio.zip').Path
$zip = [IO.Compression.ZipFile]::OpenRead($percorso)
foreach ($voce in $zip.Entries) {
    "$($voce.FullName) $($voce.Length)"
}
$zip.Dispose()
```

```uscita
dati/ 0
immagini/ 0
leggimi.txt 90
dati/rubrica.csv 623
dati/nota.txt 43
immagini/logo.png 3582
```
