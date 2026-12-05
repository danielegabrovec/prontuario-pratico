---
argomento: file-cartelle
titolo: File e cartelle
intro: Creare, copiare, spostare, rinominare, eliminare e misurare file e cartelle.
---

## Creare un file vuoto {#nuovo-file}
sintassi: New-Item -Path nome -ItemType File
cosa: Crea un file vuoto. Se il file esiste già dà errore, a meno che tu non aggiunga `-Force`, che lo azzera.
cerca: touch creare file vuoto new-item nuovo ni
livello: base
prova: esegui
vedi: ps.nuova-cartella, ps.scrivi-file

`New-Item` restituisce l’oggetto creato: con `| Out-Null` non lo vedi stampato.

```powershell
New-Item -Path appunti.txt -ItemType File | Out-Null
Test-Path -Path appunti.txt
(Get-Item -Path appunti.txt).Length
```

```uscita
True
0
```

## Creare una cartella {#nuova-cartella}
sintassi: New-Item -Path nome -ItemType Directory
cosa: Crea una cartella. L’alias `mkdir` fa la stessa cosa.
cerca: mkdir md creare directory nuova cartella
concetto: cartella.crea
livello: base
prova: esegui
ex: rp:terminale/2#4
vedi: ps.cartelle-annidate

Se la cartella esiste già, `New-Item` dà errore: con `-Force` l’errore sparisce e il contenuto resta.

```powershell
New-Item -ItemType Directory -Path rubrica | Out-Null
Test-Path -Path rubrica -PathType Container
```

```uscita
True
```

## Creare cartelle annidate {#cartelle-annidate}
sintassi: New-Item -ItemType Directory -Path a/b/c -Force
cosa: Crea tutta la catena di cartelle in un colpo; quelle già presenti non danno errore.
cerca: mkdir -p parents catena sottocartelle intermedie
concetto: cartella.crea-annidata
livello: base
prova: esegui
vedi: ps.nuova-cartella

I separatori `/` e `\` vanno bene entrambi in PowerShell 7, su ogni sistema.

```powershell
New-Item -ItemType Directory -Path export/2027/giugno -Force | Out-Null
Get-ChildItem -Path export -Recurse -Directory |
    Select-Object -ExpandProperty Name
```

```uscita
2027
giugno
```

## Copiare un file {#copia-file}
sintassi: Copy-Item -Path origine -Destination destinazione
cosa: Copia un file. Se la destinazione è una cartella, il file ci entra con il suo nome.
cerca: cp copy copiare duplicare file copy-item
concetto: file.copia
livello: base
prova: esegui
ex: pl:powershell/ps-comandi-percorsi#5
vedi: ps.copia-cartella, ps.whatif

Se la destinazione è un file che esiste già, `Copy-Item` lo sovrascrive senza chiedere; `-Force` serve solo per i file di sola lettura.

```powershell prepara
Set-Content -Path note.txt -Value 'ciao'
```

```powershell
Copy-Item -Path note.txt -Destination copia.txt
Get-Content -Path copia.txt
```

```uscita
ciao
```

## Copiare una cartella con il contenuto {#copia-cartella}
sintassi: Copy-Item -Path origine -Destination destinazione -Recurse
cosa: Copia una cartella e tutto quello che contiene. Senza `-Recurse` copia solo la cartella vuota.
cerca: cp -r copy directory ricorsiva duplicare cartella sottocartelle
concetto: cartella.copia
livello: base
prova: esegui
vedi: ps.copia-file

Se la destinazione esiste già, la copia finisce dentro come sottocartella: cancellala prima o copia il contenuto con `origine/*`.

```powershell prepara
New-Item -ItemType Directory -Name progetto | Out-Null
Set-Content -Path progetto/a.txt -Value 'x'
```

```powershell
Copy-Item -Path progetto -Destination progetto-bak -Recurse
Get-ChildItem -Path progetto-bak -Name
```

```uscita
a.txt
```

## Spostare un file {#sposta-file}
sintassi: Move-Item -Path origine -Destination destinazione
cosa: Sposta un file o una cartella. Se la destinazione è una cartella esistente, l’elemento ci entra con lo stesso nome.
cerca: mv move spostare muovere trasferire move-item
concetto: file.sposta
livello: base
prova: esegui
vedi: ps.rinomina

```powershell prepara
Set-Content -Path bozza.txt -Value 'x'
New-Item -ItemType Directory -Name archivio | Out-Null
```

```powershell
Move-Item -Path bozza.txt -Destination archivio
Test-Path -Path bozza.txt
Test-Path -Path archivio/bozza.txt
```

```uscita
False
True
```

## Rinominare un file {#rinomina}
sintassi: Rename-Item -Path vecchio -NewName nuovo
cosa: Cambia il nome di un file o di una cartella. `-NewName` è solo il nome, senza percorso.
cerca: rename ren rinominare cambiare nome rename-item
concetto: file.sposta
livello: base
prova: esegui
vedi: ps.sposta-file, ps.rinomina-blocco

Per cambiare anche cartella usa `Move-Item`.

```powershell prepara
Set-Content -Path vecchio.txt -Value 'x'
```

```powershell
Rename-Item -Path vecchio.txt -NewName nuovo.txt
Get-ChildItem -Name
```

```uscita
nuovo.txt
```

## Eliminare un file {#elimina-file}
sintassi: Remove-Item -Path file
cosa: Cancella un file. Non passa dal cestino: l’operazione non si annulla.
cerca: rm del delete cancellare eliminare file remove-item
concetto: file.elimina
livello: base
prova: esegui
vedi: ps.whatif, ps.elimina-cartella

Prova prima con `-WhatIf` quando usi i caratteri jolly.

```powershell prepara
Set-Content -Path vecchio.log -Value 'x'
```

```powershell
Remove-Item -Path vecchio.log
Test-Path -Path vecchio.log
```

```uscita
False
```

## Eliminare una cartella e il contenuto {#elimina-cartella}
sintassi: Remove-Item -Path cartella -Recurse -Force
cosa: Cancella una cartella con tutto quello che contiene. Senza `-Recurse` PowerShell chiede conferma per ogni elemento.
cerca: rm -rf rmdir recursive cancellare directory contenuto
concetto: cartella.elimina
livello: base
prova: esegui
vedi: ps.whatif

Controlla il percorso due volte: non c’è modo di tornare indietro. Se viene da una variabile, verifica che non sia vuota e prova prima con `-WhatIf`.

```powershell prepara
New-Item -ItemType Directory -Path temp/sotto | Out-Null
Set-Content -Path temp/sotto/a.txt -Value 'x'
```

```powershell
Remove-Item -Path temp -Recurse -Force
Test-Path -Path temp
```

```uscita
False
```

## Provare un comando senza eseguirlo {#whatif}
sintassi: Remove-Item -Path file -WhatIf
cosa: `-WhatIf` mostra che cosa succederebbe senza toccare niente; `-Confirm` chiede il permesso prima di ogni azione. Vale per quasi tutti i cmdlet che modificano.
cerca: whatif dry-run simulazione anteprima confirm sicuro prova
livello: base
prova: esegui
ex: pl:powershell/ps-comandi-percorsi#5
vedi: ps.elimina-file, ps.elimina-cartella

Togli `-WhatIf` solo quando l’elenco mostrato è quello giusto.

```powershell prepara
Set-Content -Path dati.txt -Value 'x'
```

```powershell
Remove-Item -Path dati.txt -WhatIf
Test-Path -Path dati.txt
```

## Verificare se un file esiste {#test-path}
sintassi: Test-Path -Path percorso -PathType Leaf
cosa: Restituisce `$true` o `$false`. `-PathType Leaf` richiede un file, `-PathType Container` una cartella.
cerca: exists esiste controllare file cartella test-path leaf container
concetto: file.esiste
livello: base
prova: esegui
ex: pl:powershell/ps-comandi-percorsi#4
vedi: ps.nuovo-file

Senza `-PathType` il controllo vale per file e cartelle.

```powershell prepara
Set-Content -Path note.txt -Value 'x'
New-Item -ItemType Directory -Name cartella | Out-Null
```

```powershell
Test-Path -Path note.txt -PathType Leaf
Test-Path -Path cartella -PathType Leaf
Test-Path -Path cartella -PathType Container
Test-Path -Path non-esiste.txt
```

```uscita
True
False
True
False
```

## Leggere nome, estensione e dimensione {#info-file}
sintassi: Get-Item -Path file
cosa: Restituisce l’oggetto del file con le sue proprietà: `Name`, `Extension`, `Length` in byte, `LastWriteTime`.
cerca: stat size dimensione byte data modifica estensione proprietà get-item
concetto: file.dimensione
livello: base
prova: esegui
vedi: ps.dimensione-cartella

`Length` esiste solo per i file, non per le cartelle.

```powershell prepara
Set-Content -Path note.txt -Value 'Ciao' -NoNewline
```

```powershell
$file = Get-Item -Path note.txt
$file.Name
$file.Extension
$file.Length
$file.LastWriteTime -gt [datetime]'2020-01-01'
```

```uscita
note.txt
.txt
4
True
```

## Calcolare la dimensione di una cartella {#dimensione-cartella}
sintassi: Get-ChildItem -Recurse -File | Measure-Object -Property Length -Sum
cosa: Somma le dimensioni di tutti i file in una cartella e nelle sue sottocartelle. Il risultato è in byte.
cerca: du size cartella peso spazio occupato somma byte measure-object
livello: medio
prova: esegui
vedi: ps.info-file, ps.somma-proprieta

Per i megabyte dividi per `1MB`: PowerShell conosce `KB`, `MB` e `GB` come suffissi numerici.

```powershell prepara
New-Item -ItemType Directory -Path dati/sotto | Out-Null
Set-Content -Path dati/a.txt -Value '12345' -NoNewline
Set-Content -Path dati/sotto/b.txt -Value '1234567890' -NoNewline
```

```powershell
Get-ChildItem -Path dati -Recurse -File |
    Measure-Object -Property Length -Sum |
    Select-Object -ExpandProperty Sum
```

```uscita
15
```

## Creare un file temporaneo {#file-temporaneo}
sintassi: New-TemporaryFile
cosa: Crea un file vuoto con nome casuale nella cartella temporanea del sistema e ne restituisce l’oggetto.
cerca: tmp temp temporaneo mktemp new-temporaryfile scratch
concetto: file.temporaneo
livello: medio
prova: esegui
vedi: ps.scrivi-file

Cancellalo da solo quando hai finito: il sistema non lo fa subito.

```powershell
$temporaneo = New-TemporaryFile
Set-Content -Path $temporaneo -Value 'dati di passaggio'
Get-Content -Path $temporaneo
Remove-Item -Path $temporaneo
```

```uscita
dati di passaggio
```
