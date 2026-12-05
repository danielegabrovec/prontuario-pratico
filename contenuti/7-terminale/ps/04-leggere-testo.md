---
argomento: leggere-testo
titolo: Leggere e scrivere testo
intro: Get-Content, Set-Content e Add-Content per i file di testo, con le opzioni per righe, testo intero e conteggi.
---

## Mostrare il contenuto di un file {#leggi-file}
sintassi: Get-Content -Path file
cosa: Legge un file di testo e restituisce una stringa per ogni riga. L’alias `cat` fa la stessa cosa.
cerca: cat type leggere file testo righe get-content gc
concetto: shell.mostra
livello: base
prova: esegui
ex: pl:powershell/ps-pipeline-oggetti#5
vedi: ps.leggi-raw, ps.leggi-righe

Il risultato è un array di righe, senza il carattere di fine riga.

```text prepara
file: note.txt
Comprare il latte
TODO chiamare Anna
Riunione alle 10
TODO scrivere a Marco
```

```powershell
Get-Content -Path note.txt
```

```uscita
Comprare il latte
TODO chiamare Anna
Riunione alle 10
TODO scrivere a Marco
```

## Leggere un file come un solo testo {#leggi-raw}
sintassi: Get-Content -Path file -Raw
cosa: Con `-Raw` ottieni una sola stringa con tutti i ritorni a capo, invece di un array di righe.
cerca: raw stringa unica intero testo multilinea contenuto
concetto: file.leggi-tutto
livello: base
prova: esegui
ex: pl:powershell/ps-pipeline-oggetti#5
vedi: ps.leggi-file

Serve per applicare `-replace` o una regex a tutto il testo in una volta.

```text prepara
file: note.txt
Comprare il latte
TODO chiamare Anna
Riunione alle 10
TODO scrivere a Marco
```

```powershell
$righe = Get-Content -Path note.txt
$testo = Get-Content -Path note.txt -Raw
$righe.Count
$testo.GetType().Name
```

```uscita
4
String
```

## Leggere un file riga per riga {#leggi-righe}
sintassi: foreach ($riga in Get-Content -Path file) { … }
cosa: Scorre le righe una alla volta. Utile per numerarle o elaborarle con `if` e variabili.
cerca: righe ciclo foreach scorrere lines numero riga elaborare
concetto: file.leggi-righe
livello: base
prova: esegui
vedi: ps.foreach-oggetto

Per file molto grandi usa `Get-Content -ReadCount 1000` o `[System.IO.File]::ReadLines()`.

```text prepara
file: note.txt
Comprare il latte
TODO chiamare Anna
Riunione alle 10
TODO scrivere a Marco
```

```powershell
$numero = 0
foreach ($riga in Get-Content -Path note.txt) {
    $numero++
    "$numero. $riga"
}
```

```uscita
1. Comprare il latte
2. TODO chiamare Anna
3. Riunione alle 10
4. TODO scrivere a Marco
```

## Mostrare le prime righe {#prime-righe}
sintassi: Get-Content -Path file -TotalCount n
cosa: Legge solo le prime `n` righe e si ferma, senza caricare il resto del file.
cerca: head prime righe inizio totalcount first anteprima
concetto: shell.prime-righe
livello: base
prova: esegui
vedi: ps.ultime-righe

`-Head` è un sinonimo di `-TotalCount`. Con `Select-Object -First n` ottieni lo stesso risultato da una pipeline.

```text prepara
file: note.txt
Comprare il latte
TODO chiamare Anna
Riunione alle 10
TODO scrivere a Marco
```

```powershell
Get-Content -Path note.txt -TotalCount 2
```

```uscita
Comprare il latte
TODO chiamare Anna
```

## Mostrare le ultime righe {#ultime-righe}
sintassi: Get-Content -Path file -Tail n
cosa: Legge solo le ultime `n` righe del file, anche se è molto grande.
cerca: tail ultime righe fine coda log last
concetto: shell.ultime-righe
livello: base
prova: esegui
vedi: ps.segui-file

```text prepara
file: note.txt
Comprare il latte
TODO chiamare Anna
Riunione alle 10
TODO scrivere a Marco
```

```powershell
Get-Content -Path note.txt -Tail 2
```

```uscita
Riunione alle 10
TODO scrivere a Marco
```

## Seguire un file che cresce {#segui-file}
sintassi: Get-Content -Path file -Tail n -Wait
cosa: Mostra le ultime righe e poi resta in ascolto, stampando ogni riga nuova. Si interrompe con Ctrl+C.
cerca: tail -f follow wait log live monitorare in diretta
concetto: shell.segui
livello: medio
prova: fermo
vedi: ps.ultime-righe

Il comando non termina da solo: non metterlo in uno script che deve finire.

```powershell
Get-Content -Path server.log -Tail 10 -Wait
```

## Contare righe, parole e caratteri {#conta-righe}
sintassi: Get-Content -Path file | Measure-Object -Line -Word -Character
cosa: `Measure-Object` conta righe, parole e caratteri e li restituisce come proprietà `Lines`, `Words` e `Characters`.
cerca: wc contare righe parole caratteri lines words measure-object
concetto: shell.conta-righe
livello: base
prova: esegui
vedi: ps.somma-proprieta

Per contare soltanto le righe è più rapido `(Get-Content file).Count`.

```text prepara
file: note.txt
Comprare il latte
TODO chiamare Anna
Riunione alle 10
TODO scrivere a Marco
```

```powershell
$totale = Get-Content -Path note.txt | Measure-Object -Line -Word -Character
$totale.Lines
$totale.Words
$totale.Characters
```

```uscita
4
13
72
```

## Scrivere un file di testo {#scrivi-file}
sintassi: Set-Content -Path file -Value testo -Encoding utf8
cosa: Crea il file o lo sovrascrive con il testo indicato; più valori diventano più righe.
cerca: scrivere salvare sovrascrivere set-content out-file encoding utf8 write
concetto: file.scrivi
livello: base
prova: esegui
ex: pl:powershell/ps-pipeline-oggetti#5
vedi: ps.aggiungi-file, ps.out-file

In PowerShell 7 la codifica predefinita è UTF-8 senza BOM; in Windows PowerShell 5.1 `Set-Content` scrive in ANSI e `utf8` aggiunge il BOM.

```powershell
Set-Content -Path saluto.txt -Value 'Ciao', 'mondo' -Encoding utf8
Get-Content -Path saluto.txt
```

```uscita
Ciao
mondo
```

## Aggiungere righe in fondo a un file {#aggiungi-file}
sintassi: Add-Content -Path file -Value testo
cosa: Aggiunge il testo alla fine del file senza toccare quello che c’è già; crea il file se manca.
cerca: append aggiungere accodare add-content fondo log
concetto: file.aggiungi
livello: base
prova: esegui
vedi: ps.scrivi-file, ps.ridirezione-aggiungi

```powershell prepara
Set-Content -Path diario.txt -Value 'lunedì'
```

```powershell
Add-Content -Path diario.txt -Value 'martedì'
Get-Content -Path diario.txt
```

```uscita
lunedì
martedì
```
