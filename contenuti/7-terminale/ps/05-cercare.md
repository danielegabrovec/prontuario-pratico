---
argomento: cercare
titolo: Cercare testo e file
intro: Select-String per il testo dentro i file, Get-ChildItem e Where-Object per trovare i file stessi.
---

## Cercare un testo in un file {#cerca-testo}
sintassi: Select-String -Path file -Pattern modello
cosa: Cerca le righe che corrispondono a una espressione regolare e restituisce oggetti con `LineNumber`, `Line` e `Filename`.
cerca: grep findstr cerca testo select-string pattern regex riga numero
concetto: shell.cerca-testo
livello: base
prova: esegui
ex: pl:powershell/ps-ref-input-percorsi#6
vedi: ps.cerca-letterale, ps.cerca-piu-file

Per impostazione predefinita la ricerca ignora maiuscole e minuscole.

```text prepara
file: note.txt
Comprare il latte
TODO chiamare Anna
Riunione alle 10
TODO scrivere a Marco
```

```powershell
Select-String -Path note.txt -Pattern 'TODO' |
    ForEach-Object { "$($_.LineNumber): $($_.Line)" }
```

```uscita
2: TODO chiamare Anna
4: TODO scrivere a Marco
```

## Cercare un testo letterale {#cerca-letterale}
sintassi: Select-String -Path file -Pattern testo -SimpleMatch
cosa: Con `-SimpleMatch` il modello è un testo qualsiasi: il punto, le parentesi e gli altri caratteri speciali non hanno significato particolare.
cerca: fixed string literal escape regex caratteri speciali simplematch grep -F
livello: base
prova: esegui
ex: pl:powershell/ps-ref-input-percorsi#6
vedi: ps.cerca-testo

Nella regex `10.5` il punto vale «un carattere qualsiasi» e trova anche `10,5`.

```text prepara
file: prezzi.txt
Totale 10.5
Totale 1005
Totale 10,5
```

```powershell
(Select-String -Path prezzi.txt -Pattern '10.5').Count
(Select-String -Path prezzi.txt -Pattern '10.5' -SimpleMatch).Count
```

```uscita
3
1
```

## Cercare distinguendo maiuscole e minuscole {#cerca-maiuscole}
sintassi: Select-String -Path file -Pattern modello -CaseSensitive
cosa: `Select-String` ignora la differenza tra maiuscole e minuscole; `-CaseSensitive` la rispetta.
cerca: case sensitive maiuscole minuscole sensibile ignorare grep -i
livello: base
prova: esegui
vedi: ps.cerca-testo

Gli operatori `-match` e `-eq` si comportano allo stesso modo; per la versione sensibile usa `-cmatch` e `-ceq`.

```text prepara
file: note.txt
Comprare il latte
TODO chiamare Anna
Riunione alle 10
TODO scrivere a Marco
```

```powershell
(Select-String -Path note.txt -Pattern 'todo').Count
(Select-String -Path note.txt -Pattern 'todo' -CaseSensitive).Count
```

```uscita
2
0
```

## Estrarre solo le righe trovate {#cerca-righe}
sintassi: Select-String … | Select-Object -ExpandProperty Line
cosa: Dai risultati tieni solo il testo della riga, senza nome del file e numero. Da PowerShell 7.4 il parametro `-Raw` fa la stessa cosa.
cerca: solo righe testo line expandproperty output pulito grep
livello: base
prova: esegui
vedi: ps.cerca-testo, ps.espandi-proprieta

```text prepara
file: note.txt
Comprare il latte
TODO chiamare Anna
Riunione alle 10
TODO scrivere a Marco
```

```powershell
Select-String -Path note.txt -Pattern 'TODO' |
    Select-Object -ExpandProperty Line
```

```uscita
TODO chiamare Anna
TODO scrivere a Marco
```

## Cercare in più file {#cerca-piu-file}
sintassi: Select-String -Path *.txt -Pattern modello
cosa: Il percorso può contenere caratteri jolly: ogni risultato indica in quale file e a quale riga è stato trovato il testo.
cerca: grep più file wildcard filename linenumber elenco cartella
livello: base
prova: esegui
vedi: ps.cerca-ricorsivo

```text prepara
file: a.txt
ok
errore disco
```

```text prepara
file: b.txt
errore rete
ok
```

```powershell
Select-String -Path *.txt -Pattern 'errore' |
    ForEach-Object { "$($_.Filename):$($_.LineNumber)" }
```

```uscita
a.txt:2
b.txt:1
```

## Cercare le righe che non corrispondono {#cerca-escludi}
sintassi: Select-String -Path file -Pattern modello -NotMatch
cosa: Restituisce le righe in cui il modello non compare.
cerca: grep -v escludi invertire not match senza righe
livello: base
prova: esegui
vedi: ps.cerca-testo

```text prepara
file: note.txt
Comprare il latte
TODO chiamare Anna
Riunione alle 10
TODO scrivere a Marco
```

```powershell
Select-String -Path note.txt -Pattern 'TODO' -NotMatch |
    Select-Object -ExpandProperty Line
```

```uscita
Comprare il latte
Riunione alle 10
```

## Estrarre una parte della riga con i gruppi {#cerca-gruppi}
sintassi: (Select-String -Pattern '(gruppo)').Matches[0].Groups[1].Value
cosa: Ogni risultato ha la proprietà `Matches`: i gruppi tra parentesi della regex si leggono con `Groups[n].Value`.
cerca: regex gruppi cattura groups matches estrarre parentesi capture
concetto: regex.gruppi
livello: avanzato
prova: esegui
vedi: ps.cerca-testo

`Groups[0]` è la corrispondenza intera, `Groups[1]` il primo gruppo.

```text prepara
file: note.txt
Comprare il latte
TODO chiamare Anna
Riunione alle 10
TODO scrivere a Marco
```

```powershell
Select-String -Path note.txt -Pattern 'TODO (\w+) ' |
    ForEach-Object { $_.Matches[0].Groups[1].Value }
```

```uscita
chiamare
scrivere
```

## Cercare un testo in tutte le sottocartelle {#cerca-ricorsivo}
sintassi: Get-ChildItem -Recurse -File | Select-String -Pattern modello
cosa: Passa a `Select-String` tutti i file di una cartella e delle sue sottocartelle: l’equivalente di `grep -r`.
cerca: grep -r ricorsivo cartella progetto codice sottocartelle tutti file
livello: medio
prova: esegui
vedi: ps.cerca-piu-file, ps.trova-per-nome

Restringi prima i file con `-Filter *.ps1`, altrimenti leggi anche i file binari.

```text prepara
file: src/a.txt
// TODO sistemare
fine
```

```text prepara
file: src/lib/b.txt
inizio
// TODO controllare
```

```powershell
Get-ChildItem -Path src -Recurse -File |
    Select-String -Pattern 'TODO' |
    ForEach-Object { "$($_.Filename):$($_.LineNumber)" }
```

```uscita
a.txt:1
b.txt:2
```

## Trovare i file per nome {#trova-per-nome}
sintassi: Get-ChildItem -Path cartella -Recurse -Filter *.csv
cosa: `-Filter` cerca nei nomi con un modello tipo `*.csv` e visita anche le sottocartelle con `-Recurse`.
cerca: find glob wildcard estensione nome file cercare recurse filter
concetto: cartella.cerca-modello
livello: base
prova: esegui
vedi: ps.trova-estensioni

`-Filter` è veloce ma accetta un solo modello e solo i caratteri jolly `*` e `?`.

```text prepara
file: dati/a.csv
x
```

```text prepara
file: dati/b.txt
x
```

```text prepara
file: dati/sotto/c.csv
x
```

```powershell
Get-ChildItem -Path dati -Recurse -Filter *.csv |
    Select-Object -ExpandProperty Name
```

```uscita
a.csv
c.csv
```

## Trovare file con più estensioni {#trova-estensioni}
sintassi: Get-ChildItem -Path cartella -Recurse -Include *.csv, *.txt
cosa: `-Include` accetta più modelli. Funziona solo insieme a `-Recurse` oppure se il percorso termina con `*`.
cerca: include più estensioni elenco modelli wildcard exclude find -o
livello: medio
prova: esegui
vedi: ps.trova-per-nome

Senza `-Recurse` e senza `*` finale `-Include` non restituisce niente: è la trappola più comune.

```text prepara
file: dati/a.csv
x
```

```text prepara
file: dati/b.txt
x
```

```text prepara
file: dati/c.log
x
```

```powershell
Get-ChildItem -Path dati -Recurse -Include *.csv, *.txt |
    Sort-Object -Property Name |
    Select-Object -ExpandProperty Name
```

```uscita
a.csv
b.txt
```

## Trovare i file modificati di recente {#trova-recenti}
sintassi: Get-ChildItem | Where-Object { $_.LastWriteTime -gt (Get-Date).AddDays(-7) }
cosa: Filtra i file per data di ultima modifica: `-gt` per i più recenti di una data, `-lt` per i più vecchi.
cerca: modificati recenti data lastwritetime giorni vecchi find -mtime
livello: medio
prova: esegui
vedi: ps.trova-grandi, ps.elimina-vecchi

`(Get-Date).AddDays(-7)` è la data di sette giorni fa.

```powershell prepara
Set-Content -Path vecchio.txt -Value 'x'
Set-Content -Path nuovo.txt -Value 'x'
(Get-Item -Path vecchio.txt).LastWriteTime = [datetime]'2020-03-01'
```

```powershell
$limite = (Get-Date).AddDays(-7)
Get-ChildItem -File |
    Where-Object { $_.LastWriteTime -gt $limite } |
    Select-Object -ExpandProperty Name
```

```uscita
nuovo.txt
```

## Trovare i file più grandi di una soglia {#trova-grandi}
sintassi: Get-ChildItem | Where-Object Length -gt 1KB
cosa: Filtra per dimensione in byte; i suffissi `KB`, `MB` e `GB` valgono 1024, 1024² e 1024³.
cerca: dimensione grandi size length soglia kb mb find -size pesanti
livello: base
prova: esegui
vedi: ps.file-grandi, ps.trova-recenti

```powershell prepara
Set-Content -Path piccolo.txt -Value 'abc' -NoNewline
Set-Content -Path grande.txt -Value ('x' * 5000) -NoNewline
```

```powershell
Get-ChildItem -File |
    Where-Object Length -gt 1KB |
    Select-Object -ExpandProperty Name
```

```uscita
grande.txt
```
