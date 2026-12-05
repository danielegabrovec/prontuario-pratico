---
argomento: navigare
titolo: Navigare tra le cartelle
intro: Dove sei, come cambiare cartella, come elencare il contenuto e comporre i percorsi.
---

## Vedere la cartella corrente {#cartella-corrente}
sintassi: Get-Location
cosa: Restituisce la cartella di lavoro; la variabile automatica `$PWD` contiene lo stesso valore.
cerca: pwd dove sono directory corrente working path
concetto: cartella.corrente
livello: base
prova: esegui
ex: pl:powershell/ps-comandi-percorsi#2
vedi: ps.cambia-cartella

`Get-Location` restituisce un oggetto: la proprietà `.Path` è il percorso come testo.

```powershell
New-Item -ItemType Directory -Name progetto | Out-Null
Set-Location -Path progetto
(Get-Location).Path | Split-Path -Leaf
$PWD.Path -eq (Get-Location).Path
```

```uscita
progetto
True
```

## Cambiare cartella {#cambia-cartella}
sintassi: Set-Location -LiteralPath percorso
cosa: Entra in una cartella; `..` sale di un livello. Con `-LiteralPath` i caratteri `[` e `]` nel nome non sono trattati come wildcard.
cerca: cd chdir entrare salire cartella padre Cannot find path does not exist
livello: base
prova: esegui
ex: pl:powershell/ps-comandi-percorsi#2
vedi: ps.push-pop-location

La cartella deve esistere, altrimenti il cmdlet dà errore.

```powershell
New-Item -ItemType Directory -Path rubrica/export | Out-Null
Set-Location -LiteralPath rubrica/export
(Get-Location).Path | Split-Path -Leaf
Set-Location ..
(Get-Location).Path | Split-Path -Leaf
```

```uscita
export
rubrica
```

## Tornare alla cartella di prima {#push-pop-location}
sintassi: Push-Location percorso; …; Pop-Location
cosa: `Push-Location` entra in una cartella ricordando quella di partenza; `Pop-Location` ci torna. Utile negli script che devono lavorare altrove.
cerca: pushd popd stack pila cartelle tornare indietro
livello: medio
prova: esegui
vedi: ps.cambia-cartella

Ogni `Push-Location` va chiuso da un `Pop-Location`, anche in caso di errore: usa `try` e `finally`.

```powershell
New-Item -ItemType Directory -Name lavori | Out-Null
$partenza = (Get-Location).Path
Push-Location lavori
"dentro: " + ((Get-Location).Path | Split-Path -Leaf)
Pop-Location
"tornato alla partenza: " + ((Get-Location).Path -eq $partenza)
```

```uscita
dentro: lavori
tornato alla partenza: True
```

## Elencare file e cartelle {#elenca-cartella}
sintassi: Get-ChildItem -Path percorso -File -Directory
cosa: Elenca il contenuto di una cartella come oggetti. `-File` tiene solo i file, `-Directory` solo le sottocartelle.
cerca: ls dir gci list elencare contenuto file cartelle
concetto: cartella.elenca
livello: base
prova: esegui
ex: pl:powershell/ps-comandi-percorsi#3
vedi: ps.nascosti-force, ps.alias-comuni

I nomi arrivano in ordine alfabetico su Windows; su Linux e macOS aggiungi `Sort-Object Name` se serve un ordine sicuro.

```powershell prepara
New-Item -ItemType Directory -Name immagini | Out-Null
Set-Content -Path note.txt -Value 'prima'
Set-Content -Path rubrica.csv -Value 'nome'
```

```powershell
Get-ChildItem -File | Select-Object -ExpandProperty Name
'--'
Get-ChildItem -Directory | Select-Object -ExpandProperty Name
```

```uscita
note.txt
rubrica.csv
--
immagini
```

## Gli alias più usati {#alias-comuni}
sintassi: Get-Alias -Name nome
cosa: `ls`, `dir`, `cd`, `cat`, `pwd` sono alias dei cmdlet. Negli script usa il nome completo: è più chiaro e non dipende dal sistema.
cerca: alias gci sl gl gc ls cd cat abbreviazioni
livello: base
prova: esegui
vedi: ps.elenca-cartella, ps.imposta-alias

Su Linux e macOS `ls` e `cat` sono i programmi di sistema, non alias; `gci`, `sl`, `gl` e `gc` esistono ovunque.

```powershell
Get-Alias -Name gci, sl, gl, gc |
    Sort-Object Name |
    ForEach-Object { "$($_.Name) -> $($_.Definition)" }
```

```uscita
gc -> Get-Content
gci -> Get-ChildItem
gl -> Get-Location
sl -> Set-Location
```

## Mostrare anche i file nascosti {#nascosti-force}
sintassi: Get-ChildItem -Force
cosa: Senza `-Force` i file con l’attributo nascosto non compaiono nell’elenco; con `-Force` sì.
cerca: hidden nascosto attributo dotfile visibili mostrare
livello: base
prova: esegui
ex: pl:powershell/ps-comandi-percorsi#3
vedi: ps.elenca-cartella

Su Windows l’attributo `Hidden` si imposta su un file; su Linux e macOS i file nascosti sono quelli che iniziano con il punto.

```powershell prepara
Set-Content -Path visibile.txt -Value 'a'
Set-Content -Path segreto.txt -Value 'b'
(Get-Item segreto.txt).Attributes = 'Hidden'
```

```powershell
(Get-ChildItem).Count
(Get-ChildItem -Force).Count
```

```uscita
1
2
```

## Unire e dividere un percorso {#percorso-unisci}
sintassi: Join-Path -Path cartella -ChildPath nome
cosa: Compone un percorso con il separatore giusto del sistema, senza concatenare i pezzi a mano. Accetta anche più livelli di seguito.
cerca: join path separatore unire percorso cartella file concatenare slash
concetto: percorso.unisci
livello: base
prova: esegui
ex: pl:powershell/ps-ref-input-percorsi#3
vedi: ps.percorso-nome-file, ps.percorso-assoluto

Non crea niente: costruisce soltanto il testo del percorso, e `-AdditionalChildPath` richiede PowerShell 6 o successivo. Su Windows il separatore è `\`: l’esempio lo converte in `/` per avere lo stesso risultato ovunque.

```powershell
$file = Join-Path -Path 'dati' -ChildPath 'contatti.csv'
$file -replace '\\', '/'
(Join-Path -Path 'dati' -ChildPath 'archivio' -AdditionalChildPath '2027') -replace '\\', '/'
```

```uscita
dati/contatti.csv
dati/archivio/2027
```

## Ottenere il percorso assoluto {#percorso-assoluto}
sintassi: Convert-Path -Path percorso
cosa: Trasforma un percorso relativo in assoluto. Il file deve esistere; `Resolve-Path` fa lo stesso ma restituisce un oggetto.
cerca: absolute path assoluto risolvere resolve realpath completo
concetto: percorso.assoluto
livello: medio
prova: esegui
ex: pl:powershell/ps-ref-input-percorsi#5
vedi: ps.percorso-unisci

Per un file che non esiste ancora usa `[System.IO.Path]::GetFullPath('nuovo.txt')`.

```powershell prepara
Set-Content -Path note.txt -Value 'una riga'
```

```powershell
$assoluto = Convert-Path -Path ./note.txt
Split-Path -Path $assoluto -Leaf
[System.IO.Path]::IsPathRooted($assoluto)
```

```uscita
note.txt
True
```

## Ricavare nome e cartella da un percorso {#percorso-nome-file}
sintassi: Split-Path -Path percorso -Leaf   /   Split-Path -Path percorso -Parent
cosa: `-Leaf` restituisce l’ultimo elemento del percorso, cioè il nome del file; `-Parent` tutto ciò che lo precede, cioè la cartella che lo contiene.
cerca: basename dirname nome file cartella padre split-path leaf parent estrarre
concetto: percorso.nome-file
livello: base
prova: esegui
ex: pl:powershell/ps-ref-input-percorsi#4
vedi: ps.percorso-unisci, ps.percorso-estensione

Il percorso non deve esistere: il cmdlet lavora solo sul testo.

```powershell
$percorso = 'esporta/rubrica.csv'
Split-Path -Path $percorso -Leaf
Split-Path -Path $percorso -Parent
```

```uscita
rubrica.csv
esporta
```

## Ricavare l’estensione di un file {#percorso-estensione}
sintassi: [System.IO.Path]::GetExtension(percorso)
cosa: Restituisce l’estensione con il punto iniziale, oppure un testo vuoto se manca. Per un nome con più punti conta solo l’ultimo tratto.
cerca: estensione extension suffisso tipo file csv txt getextension punto
concetto: percorso.estensione
livello: base
prova: esegui
vedi: ps.percorso-senza-estensione, ps.trova-per-nome

Dall’oggetto di un file esistente la stessa informazione è in `(Get-Item file).Extension`.

```powershell
[System.IO.Path]::GetExtension('esporta/rubrica.csv')
[System.IO.Path]::GetExtension('archivio.tar.gz')
```

```uscita
.csv
.gz
```

## Togliere o cambiare l’estensione di un nome {#percorso-senza-estensione}
sintassi: [System.IO.Path]::GetFileNameWithoutExtension(percorso)
cosa: Restituisce il nome del file senza cartella e senza estensione; `ChangeExtension` sostituisce l’estensione con un’altra.
cerca: senza estensione basename nome file cambiare estensione changeextension stem
concetto: percorso.senza-estensione
livello: base
prova: esegui
vedi: ps.percorso-estensione, ps.rinomina

Per un file esistente la proprietà `BaseName` dà lo stesso risultato.

```powershell
[System.IO.Path]::GetFileNameWithoutExtension('esporta/rubrica.csv')
[System.IO.Path]::ChangeExtension('rubrica.csv', '.json')
```

```uscita
rubrica
rubrica.json
```
