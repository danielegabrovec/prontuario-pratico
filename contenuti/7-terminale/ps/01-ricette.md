---
argomento: ricette
titolo: Ricette pronte
intro: I lavori di tutti i giorni da fare in PowerShell, ognuno completo e da copiare.
---

## Rinominare molti file in blocco {#rinomina-blocco}
tipo: ricetta
cosa: Cambia una parte del nome di tutti i file che corrispondono a un modello, con `Rename-Item` e `-replace`.
cerca: rename rinominare serie file prefisso nome massa batch ren
livello: base
prova: esegui
vedi: ps.rinomina, ps.sostituisci

`-NewName` accetta un blocco di codice: PowerShell lo valuta per ogni file, con il file corrente in `$_`.

### 1. Scegliere i file
cosa: `-Filter` seleziona i file con un modello; `-File` esclude le cartelle.

```powershell
Get-ChildItem -File -Filter 'IMG_*.jpg'
```

### 2. Calcolare il nuovo nome
cosa: Il blocco di `-NewName` riceve ogni file e restituisce il nome nuovo; `-replace` cambia solo l’inizio del nome.

```powershell
Rename-Item -NewName { $_.Name -replace '^IMG_', 'vacanza-' }
```

### 3. Provare prima
cosa: Aggiungi `-WhatIf` per vedere i cambiamenti senza eseguirli, poi toglilo.

```powershell
Get-ChildItem -File -Filter 'IMG_*.jpg' |
    Rename-Item -NewName { $_.Name -replace '^IMG_', 'vacanza-' } -WhatIf
```

### Completo

```powershell prepara
1..3 | ForEach-Object { New-Item -Name ('IMG_{0:D3}.jpg' -f $_) -ItemType File | Out-Null }
```

```powershell
Get-ChildItem -File -Filter 'IMG_*.jpg' |
    Rename-Item -NewName { $_.Name -replace '^IMG_', 'vacanza-' }
Get-ChildItem -File | Select-Object -ExpandProperty Name
```

```uscita
vacanza-001.jpg
vacanza-002.jpg
vacanza-003.jpg
```

## Trovare i file più grandi di una cartella {#file-grandi}
tipo: ricetta
cosa: Elenca i file più pesanti di una cartella e delle sue sottocartelle, con la dimensione in byte allineata.
cerca: file grandi pesanti spazio disco du dimensione ordinare classifica
livello: base
prova: esegui
vedi: ps.trova-grandi, ps.dimensione-cartella

Per vedere i megabyte dividi `Length` per `1MB`.

### 1. Elencare tutti i file
cosa: `-Recurse` scende nelle sottocartelle, `-File` tiene solo i file.

```powershell
Get-ChildItem -Path dati -Recurse -File
```

### 2. Ordinare per dimensione
cosa: `Sort-Object` ordina per `Length` in senso decrescente e `Select-Object -First` tiene i primi.

```powershell
Sort-Object -Property Length -Descending | Select-Object -First 3
```

### 3. Scrivere una riga per file
cosa: L’operatore `-f` allinea la dimensione a destra su otto caratteri.

```powershell
ForEach-Object { '{0,8} {1}' -f $_.Length, $_.Name }
```

### Completo

```powershell prepara
New-Item -ItemType Directory -Path dati/sotto | Out-Null
Set-Content -Path dati/piccolo.txt -Value ('x' * 100) -NoNewline
Set-Content -Path dati/medio.bin -Value ('x' * 300) -NoNewline
Set-Content -Path dati/sotto/grande.bin -Value ('x' * 5000) -NoNewline
Set-Content -Path dati/sotto/enorme.bin -Value ('x' * 20000) -NoNewline
```

```powershell
Get-ChildItem -Path dati -Recurse -File |
    Sort-Object -Property Length -Descending |
    Select-Object -First 3 |
    ForEach-Object { '{0,8} {1}' -f $_.Length, $_.Name }
```

```uscita
   20000 enorme.bin
    5000 grande.bin
     300 medio.bin
```

## Sostituire un testo in molti file {#sostituisci-in-file}
tipo: ricetta
cosa: Cambia una parola o un indirizzo in tutti i file di una cartella, riscrivendo solo quelli che contengono davvero il testo.
cerca: sostituire replace testo file massa cercare e sostituire sed cartella aggiornare
livello: medio
prova: esegui
vedi: ps.sostituisci, ps.leggi-raw

Fai una copia della cartella prima: la riscrittura non si annulla. In Windows PowerShell 5.1 aggiungi `-Encoding utf8` a lettura e scrittura, altrimenti le lettere accentate si rovinano.

### 1. Leggere il file intero
cosa: `-Raw` restituisce il testo come una sola stringa, adatta a `-replace`.

```powershell
$testo = Get-Content -Path $_.FullName -Raw
```

### 2. Sostituire e confrontare
cosa: Se il testo nuovo è diverso da quello vecchio, il file va riscritto; altrimenti si lascia stare.

```powershell
$nuovo = $testo -replace 'vecchio@example\.com', 'nuovo@example.com'
if ($nuovo -ne $testo) { Set-Content -Path $_.FullName -Value $nuovo -NoNewline }
```

### Completo

```text prepara
file: testi/a.txt
Contatto: vecchio@example.com
```

```text prepara
file: testi/b.txt
Scrivere a vecchio@example.com entro lunedì
```

```text prepara
file: testi/c.txt
Nessun indirizzo qui
```

```powershell
Get-ChildItem -Path testi -Filter *.txt | ForEach-Object {
    $testo = Get-Content -Path $_.FullName -Raw
    $nuovo = $testo -replace 'vecchio@example\.com', 'nuovo@example.com'
    if ($nuovo -ne $testo) {
        Set-Content -Path $_.FullName -Value $nuovo -NoNewline
        "aggiornato $($_.Name)"
    }
}
Get-Content -Path testi/a.txt
```

```uscita
aggiornato a.txt
aggiornato b.txt
Contatto: nuovo@example.com
```

## Fare il backup di una cartella con la data {#backup-data}
tipo: ricetta
cosa: Copia una cartella in una nuova con la data nel nome, la comprime in un archivio zip e toglie la copia.
cerca: backup copia sicurezza data zip archivio cartella timestamp salvataggio
livello: medio
prova: esegui
vedi: ps.copia-cartella, ps.compress-archive

Con il formato `yyyy-MM-dd` i backup si ordinano da soli per data nel nome.

### 1. Costruire il nome con la data
cosa: `Get-Date -Format` restituisce la data di oggi come testo.

```powershell
$data = Get-Date -Format 'yyyy-MM-dd'
$cartella = "backup-$data"
```

### 2. Copiare la cartella
cosa: `-Recurse` copia anche tutto il contenuto.

```powershell
Copy-Item -Path progetto -Destination $cartella -Recurse
```

### 3. Comprimere e ripulire
cosa: L’archivio zip prende il contenuto della copia, che poi si può cancellare.

```powershell
Compress-Archive -Path "$cartella/*" -DestinationPath "$cartella.zip"
Remove-Item -Path $cartella -Recurse
```

### Completo

```powershell prepara
New-Item -ItemType Directory -Name progetto | Out-Null
Set-Content -Path progetto/a.txt -Value 'uno'
Set-Content -Path progetto/b.txt -Value 'due'
```

```powershell
$data = Get-Date -Format 'yyyy-MM-dd'
$cartella = "backup-$data"
Copy-Item -Path progetto -Destination $cartella -Recurse
Compress-Archive -Path "$cartella/*" -DestinationPath "$cartella.zip"
Remove-Item -Path $cartella -Recurse
$cartella -match '^backup-\d{4}-\d{2}-\d{2}$'
Test-Path -Path "$cartella.zip"
```

```uscita
True
True
```

## Filtrare un CSV e salvare il risultato {#csv-filtra-esporta}
tipo: ricetta
cosa: Legge una rubrica in CSV, tiene i contatti di alcune città, li ordina, sceglie le colonne e salva un nuovo CSV.
cerca: csv filtrare esportare rubrica where-object export-csv select ordinare tabella
livello: base
prova: esegui
vedi: ps.importa-csv, ps.esporta-csv, ps.filtra-oggetti

I valori vuoti restano vuoti: `Davide,Marini,` indica un indirizzo email mancante. `-UseQuotes` esiste solo in PowerShell 7: in 5.1 ogni valore è tra virgolette e serve `-NoTypeInformation`.

### 1. Leggere il CSV
cosa: `Import-Csv` crea un oggetto per riga.

```powershell
Import-Csv -Path contatti.csv
```

### 2. Filtrare e ordinare
cosa: `Where-Object` tiene le righe che servono, `Sort-Object` le ordina per cognome.

```powershell
Where-Object { $_.citta -eq 'Milano' -or $_.citta -eq 'Roma' } |
    Sort-Object -Property cognome
```

### 3. Scegliere le colonne e salvare
cosa: `Select-Object` limita le colonne e `Export-Csv` scrive il file.

```powershell
Select-Object -Property nome, cognome, email |
    Export-Csv -Path milano-roma.csv -UseQuotes AsNeeded
```

### Completo

```text prepara
file: contatti.csv
nome,cognome,email,citta,gruppo
Anna,Bianchi,anna@example.com,Roma,Famiglia
Marco,Conti,marco@example.com,Milano,Lavoro
Giulia,Amato,giulia@example.com,Torino,Amici
Luca,Ferri,luca@example.com,Milano,Lavoro
Sara,Bruni,sara@example.com,,Amici
Paolo,Galli,paolo@example.com,Napoli,Famiglia
Elena,Costa,elena@example.com,Bologna,Amici
Davide,Marini,,Roma,
```

```powershell
Import-Csv -Path contatti.csv |
    Where-Object { $_.citta -eq 'Milano' -or $_.citta -eq 'Roma' } |
    Sort-Object -Property cognome |
    Select-Object -Property nome, cognome, email |
    Export-Csv -Path milano-roma.csv -UseQuotes AsNeeded
Get-Content -Path milano-roma.csv
```

```uscita
nome,cognome,email
Anna,Bianchi,anna@example.com
Marco,Conti,marco@example.com
Luca,Ferri,luca@example.com
Davide,Marini,
```

## Leggere, modificare e salvare un file JSON {#json-modifica}
tipo: ricetta
cosa: Legge un file JSON come oggetto, cambia un valore, aggiunge un elemento a un array e riscrive il file.
cerca: json modificare file configurazione convertfrom-json convertto-json oggetto aggiornare config
livello: medio
prova: esegui
vedi: ps.da-json, ps.in-json, ps.file-json

Per i dati con molti livelli passa `-Depth` a `ConvertTo-Json`.

### 1. Leggere il file
cosa: `-Raw` dà il testo intero, `ConvertFrom-Json` lo trasforma in oggetto.

```powershell
$config = Get-Content -Path config.json -Raw | ConvertFrom-Json
```

### 2. Modificare l’oggetto
cosa: Le proprietà si cambiano con l’assegnazione e un array cresce con `+=`.

```powershell
$config.tema = 'scuro'
$config.utenti += 'giulia'
```

### 3. Riscrivere il file
cosa: `ConvertTo-Json` produce il testo e `Set-Content` lo salva.

```powershell
$config | ConvertTo-Json | Set-Content -Path config.json
```

### Completo

```json prepara
file: config.json
{ "tema": "chiaro", "porta": 8080, "utenti": ["anna", "marco"] }
```

```powershell
$config = Get-Content -Path config.json -Raw | ConvertFrom-Json
$config.tema = 'scuro'
$config.utenti += 'giulia'
$config | ConvertTo-Json | Set-Content -Path config.json
$nuovo = Get-Content -Path config.json -Raw | ConvertFrom-Json
$nuovo.tema
$nuovo.utenti -join ', '
```

```uscita
scuro
anna, marco, giulia
```

## Scrivere un log con data e ora {#registro-log}
tipo: ricetta
cosa: Una funzione che aggiunge a un file di log una riga per evento, preceduta da data e ora.
cerca: log registro file data ora timestamp add-content scrivere eventi diario
livello: base
prova: esegui
vedi: ps.aggiungi-file, ps.formatta-data

In uno script vero metti il nome del file in un parametro o in una variabile all’inizio.

### 1. Costruire la riga
cosa: Data e messaggio si uniscono con l’operatore `-f`.

```powershell
$riga = '{0} {1}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $Messaggio
```

### 2. Aggiungerla al file
cosa: `Add-Content` accoda la riga e crea il file se manca.

```powershell
Add-Content -Path $File -Value $riga
```

### Completo

```powershell
function Write-Log {
    param([string]$Messaggio, [string]$File = 'app.log')
    $riga = '{0} {1}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $Messaggio
    Add-Content -Path $File -Value $riga
}
Write-Log 'avvio'
Write-Log 'elaboro 3 file'
Write-Log 'fine'
(Get-Content -Path app.log).Count
(Get-Content -Path app.log)[1] -replace '^\S+ \S+ ', ''
```

```uscita
3
elaboro 3 file
```

## Contare i file per estensione {#conta-estensioni}
tipo: ricetta
cosa: Un riepilogo di quanti file di ogni tipo ci sono in una cartella e nelle sue sottocartelle.
cerca: contare file estensione tipo statistiche group-object cartella riepilogo
livello: base
prova: esegui
vedi: ps.raggruppa, ps.conta-occorrenze

I file senza estensione finiscono in un gruppo con nome vuoto.

### 1. Elencare i file
cosa: `Get-ChildItem -Recurse -File` produce un oggetto per file, con la proprietà `Extension`.

```powershell
Get-ChildItem -Path dati -Recurse -File
```

### 2. Raggruppare e ordinare
cosa: `Group-Object` conta i file per estensione e `Sort-Object` mette in cima le più frequenti.

```powershell
Group-Object -Property Extension | Sort-Object -Property Count -Descending
```

### Completo

```powershell prepara
New-Item -ItemType Directory -Path dati/sotto | Out-Null
foreach ($nome in 'a.txt', 'b.txt', 'e.txt', 'c.csv', 'sotto/f.csv', 'd.log') {
    New-Item -Path "dati/$nome" -ItemType File | Out-Null
}
```

```powershell
Get-ChildItem -Path dati -Recurse -File |
    Group-Object -Property Extension |
    Sort-Object -Property Count -Descending |
    ForEach-Object { '{0} {1}' -f $_.Name, $_.Count }
```

```uscita
.txt 3
.csv 2
.log 1
```

## Eliminare i file più vecchi di 30 giorni {#elimina-vecchi}
tipo: ricetta
cosa: Trova i file di una cartella non modificati da un mese e li cancella, dopo aver contato quanti sono.
cerca: eliminare vecchi pulizia log giorni lastwritetime cancellare retention rotazione
livello: medio
prova: esegui
vedi: ps.trova-recenti, ps.whatif, ps.elimina-file

Prima di cancellare davvero aggiungi `-WhatIf` a `Remove-Item` per vedere l’elenco.

### 1. Calcolare la data limite
cosa: `AddDays(-30)` restituisce la data di trenta giorni fa.

```powershell
$limite = (Get-Date).AddDays(-30)
```

### 2. Trovare i file vecchi
cosa: `Where-Object` confronta `LastWriteTime` con il limite.

```powershell
$vecchi = Get-ChildItem -Path log -File | Where-Object { $_.LastWriteTime -lt $limite }
```

### 3. Eliminarli
cosa: I file trovati passano a `Remove-Item` nella pipeline.

```powershell
$vecchi | Remove-Item
```

### Completo

```powershell prepara
New-Item -ItemType Directory -Name log | Out-Null
foreach ($nome in 'vecchio1.log', 'vecchio2.log', 'nuovo.log') {
    New-Item -Path "log/$nome" -ItemType File | Out-Null
}
foreach ($nome in 'vecchio1.log', 'vecchio2.log') {
    (Get-Item -Path "log/$nome").LastWriteTime = [datetime]'2020-01-15'
}
```

```powershell
$limite = (Get-Date).AddDays(-30)
$vecchi = Get-ChildItem -Path log -File | Where-Object { $_.LastWriteTime -lt $limite }
"da eliminare: $($vecchi.Count)"
$vecchi | Remove-Item
Get-ChildItem -Path log -Name
```

```uscita
da eliminare: 2
nuovo.log
```

## Unire più file di testo in uno {#unisci-testi}
tipo: ricetta
cosa: Mette in sequenza il contenuto di tutti i file di una cartella in un unico file.
cerca: unire concatenare file testo cat merge combinare log uno solo
livello: base
prova: esegui
vedi: ps.leggi-file, ps.scrivi-file

L’ordine dei file è quello dell’ordinamento per nome: usa nomi con numeri a due cifre, `01`, `02`…

### 1. Elencare e ordinare i file
cosa: `Sort-Object -Property Name` fissa l’ordine con cui i file vengono letti.

```powershell
Get-ChildItem -Path parti -Filter *.txt | Sort-Object -Property Name
```

### 2. Leggerli e scriverli insieme
cosa: `Get-Content` accetta i file dalla pipeline e `Set-Content` scrive tutto nel file di destinazione.

```powershell
Get-Content | Set-Content -Path unito.txt
```

### Completo

```text prepara
file: parti/1.txt
uno
```

```text prepara
file: parti/2.txt
due
```

```text prepara
file: parti/3.txt
tre
```

```powershell
Get-ChildItem -Path parti -Filter *.txt |
    Sort-Object -Property Name |
    Get-Content |
    Set-Content -Path unito.txt
Get-Content -Path unito.txt
(Get-Content -Path unito.txt).Count
```

```uscita
uno
due
tre
3
```

## Sommare i minuti per contatto da un CSV {#totali-csv}
tipo: ricetta
cosa: Legge l’elenco delle chiamate, somma i minuti di ogni contatto e stampa una classifica dal più al meno.
cerca: totale somma gruppo csv classifica report raggruppare minuti contatto
livello: medio
prova: esegui
vedi: ps.raggruppa, ps.somma-proprieta

`Measure-Object` converte da solo i valori testuali del CSV in numeri.

### 1. Raggruppare per contatto
cosa: `Group-Object` crea un gruppo per ogni nome, con le sue righe in `Group`.

```powershell
Import-Csv -Path chiamate.csv | Group-Object -Property contatto
```

### 2. Sommare ogni gruppo
cosa: Per ogni gruppo si crea un oggetto con il nome e la somma dei minuti.

```powershell
[pscustomobject]@{
    Contatto = $_.Name
    Minuti   = ($_.Group | Measure-Object -Property minuti -Sum).Sum
}
```

### 3. Ordinare e stampare
cosa: L’ordinamento decrescente sui minuti dà la classifica; `-f` allinea le colonne.

```powershell
Sort-Object -Property Minuti -Descending |
    ForEach-Object { '{0,-8}{1,4}' -f $_.Contatto, $_.Minuti }
```

### Completo

```text prepara
file: chiamate.csv
contatto,minuti
Anna,12
Marco,4
Anna,7
Giulia,25
Paolo,3
Marco,18
Luca,9
```

```powershell
Import-Csv -Path chiamate.csv |
    Group-Object -Property contatto |
    ForEach-Object {
        [pscustomobject]@{
            Contatto = $_.Name
            Minuti   = ($_.Group | Measure-Object -Property minuti -Sum).Sum
        }
    } |
    Sort-Object -Property Minuti -Descending |
    ForEach-Object { '{0,-8}{1,4}' -f $_.Contatto, $_.Minuti }
```

```uscita
Giulia    25
Marco     22
Anna      19
Luca       9
Paolo      3
```

## Trovare i file duplicati {#duplicati}
tipo: ricetta
cosa: Confronta il contenuto dei file con l’hash e stampa i gruppi di file identici, anche se hanno nomi diversi.
cerca: duplicati hash sha256 file uguali get-filehash doppioni confrontare contenuto
livello: medio
prova: esegui
vedi: ps.raggruppa

Due file con lo stesso hash hanno, in pratica, lo stesso contenuto.

### 1. Calcolare l’hash di ogni file
cosa: `Get-FileHash` accetta i file dalla pipeline e restituisce `Hash` e `Path`.

```powershell
Get-ChildItem -Recurse -File | Get-FileHash -Algorithm SHA256
```

### 2. Raggruppare per hash
cosa: I gruppi con più di un elemento sono i duplicati.

```powershell
Group-Object -Property Hash | Where-Object Count -gt 1
```

### Completo

```text prepara
file: a.txt
uguale
```

```text prepara
file: b.txt
uguale
```

```text prepara
file: c.txt
diverso
```

```text prepara
file: sotto/d.txt
uguale
```

```powershell
Get-ChildItem -Recurse -File |
    Get-FileHash -Algorithm SHA256 |
    Group-Object -Property Hash |
    Where-Object Count -gt 1 |
    ForEach-Object {
        ($_.Group.Path | ForEach-Object { Split-Path -Path $_ -Leaf } | Sort-Object) -join ' = '
    }
```

```uscita
a.txt = b.txt = d.txt
```

## Dividere un CSV in un file per gruppo {#csv-per-gruppo}
tipo: ricetta
cosa: Legge una rubrica e crea un CSV separato per ogni gruppo: Famiglia, Amici, Lavoro.
cerca: csv dividere suddividere gruppo file separati group-object export-csv split rubrica
livello: medio
prova: esegui
vedi: ps.raggruppa, ps.esporta-csv

Se la colonna usata per il nome può essere vuota, filtra prima le righe: un nome di file vuoto causa errori. `-UseQuotes` richiede PowerShell 7.

### 1. Creare la cartella di destinazione
cosa: `New-Item` prepara la cartella che conterrà i file.

```powershell
New-Item -ItemType Directory -Path per-gruppo | Out-Null
```

### 2. Raggruppare e salvare
cosa: Per ogni gruppo `Export-Csv` scrive un file con il nome del gruppo.

```powershell
Group-Object -Property gruppo | ForEach-Object {
    $_.Group | Export-Csv -Path "per-gruppo/$($_.Name).csv" -UseQuotes AsNeeded
}
```

### Completo

```text prepara
file: contatti.csv
nome,cognome,gruppo
Anna,Bianchi,Famiglia
Marco,Conti,Lavoro
Giulia,Amato,Amici
Luca,Ferri,Lavoro
Sara,Bruni,Amici
Paolo,Galli,Famiglia
```

```powershell
New-Item -ItemType Directory -Path per-gruppo | Out-Null
Import-Csv -Path contatti.csv |
    Group-Object -Property gruppo |
    ForEach-Object {
        $_.Group | Export-Csv -Path "per-gruppo/$($_.Name).csv" -UseQuotes AsNeeded
    }
Get-ChildItem -Path per-gruppo -Name
Get-Content -Path per-gruppo/Lavoro.csv
```

```uscita
Amici.csv
Famiglia.csv
Lavoro.csv
nome,cognome,gruppo
Marco,Conti,Lavoro
Luca,Ferri,Lavoro
```

## Riprovare un comando che a volte fallisce {#riprova}
tipo: ricetta
cosa: Ripete un’operazione fino a un massimo di tentativi, con una breve pausa tra uno e l’altro, e si ferma al primo successo.
cerca: retry riprovare tentativi errore pausa ciclo try catch break rete instabile
livello: medio
prova: esegui
vedi: ps.intercetta-errore, ps.break, ps.pausa

Negli script reali allunga la pausa a ogni tentativo e rilancia l’errore dopo l’ultimo.

### 1. Il comando che può fallire
cosa: Qui una funzione fallisce per i primi due tentativi e riesce al terzo.

```powershell
function Get-Dato {
    $script:tentativo++
    if ($script:tentativo -lt 3) { throw 'servizio non disponibile' }
    'dati ricevuti'
}
```

### 2. Il ciclo di tentativi
cosa: `break` esce dal ciclo dopo il primo successo; un errore passa al `catch`, che aspetta un attimo.

```powershell
for ($i = 1; $i -le 5; $i++) {
    try { Get-Dato; break } catch { Start-Sleep -Milliseconds 100 }
}
```

### Completo

```powershell
$tentativo = 0
function Get-Dato {
    $script:tentativo++
    if ($script:tentativo -lt 3) { throw 'servizio non disponibile' }
    'dati ricevuti'
}
for ($i = 1; $i -le 5; $i++) {
    try {
        Get-Dato
        break
    } catch {
        "tentativo ${i} fallito: $($_.Exception.Message)"
        Start-Sleep -Milliseconds 100
    }
}
```

```uscita
tentativo 1 fallito: servizio non disponibile
tentativo 2 fallito: servizio non disponibile
dati ricevuti
```

## Misurare e confrontare la durata di un comando {#misura-tempo}
tipo: ricetta
cosa: Misura quanto dura un blocco di codice e lo confronta con una soglia, per avvisare quando è troppo lento.
cerca: tempo durata misurare performance lento soglia measure-command timespan benchmark
livello: medio
prova: esegui
vedi: ps.measure-command, ps.differenza-date

`Measure-Command` restituisce un `TimeSpan`, che si confronta direttamente con un altro.

### 1. Misurare il blocco
cosa: Il blocco gira una volta e `Measure-Command` restituisce la durata.

```powershell
$durata = Measure-Command { Start-Sleep -Milliseconds 300 }
```

### 2. Confrontare con una soglia
cosa: `FromMilliseconds` crea un intervallo di tempo da confrontare con `-gt`.

```powershell
$soglia = [timespan]::FromMilliseconds(200)
if ($durata -gt $soglia) { 'lento' } else { 'veloce' }
```

### Completo

```powershell
$durata = Measure-Command { Start-Sleep -Milliseconds 300 }
$soglia = [timespan]::FromMilliseconds(200)
if ($durata -gt $soglia) { 'lento' } else { 'veloce' }
```

```uscita
lento
```
