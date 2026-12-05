---
argomento: pipe-redirezioni
titolo: Pipeline e redirezioni
intro: Collegare i comandi con la pipeline di oggetti, salvare l’output su file e gestire i diversi flussi.
---

## Collegare i comandi con la pipeline {#pipeline}
sintassi: comando1 | comando2 | comando3
cosa: Il simbolo `|` passa gli oggetti prodotti da un comando al successivo, che li legge uno alla volta. Non è testo: le proprietà restano disponibili a ogni passo.
cerca: pipe pipeline collegare concatenare comandi oggetti filtro catena
concetto: shell.pipe
livello: base
prova: esegui
ex: pl:powershell/ps-pipeline-oggetti#1
vedi: ps.oggetto-corrente

Il comando a destra riceve l’oggetto nella variabile automatica `$_`.

```powershell prepara
Set-Content -Path piccolo.txt -Value ('x' * 50) -NoNewline
Set-Content -Path medio.txt -Value ('x' * 200) -NoNewline
Set-Content -Path grande.txt -Value ('x' * 400) -NoNewline
```

```powershell
Get-ChildItem -File |
    Where-Object Length -gt 100 |
    Sort-Object -Property Length |
    Select-Object -ExpandProperty Name
```

```uscita
medio.txt
grande.txt
```

## Salvare l’output su un file {#ridirezione}
sintassi: comando > file
cosa: Scrive l’output del comando nel file, sostituendo il contenuto. È una scorciatoia di `Out-File`, in UTF-8 senza BOM.
cerca: redirect reindirizzare salvare output file maggiore sovrascrivere
concetto: shell.reindirizza
livello: base
prova: esegui
vedi: ps.ridirezione-aggiungi, ps.out-file

In Windows PowerShell 5.1 `>` scrive in UTF-16: per i file letti da altri programmi usa `Set-Content -Encoding utf8`.

```powershell
'prima riga' > saluto.txt
'seconda riga' > saluto.txt
Get-Content -Path saluto.txt
```

```uscita
seconda riga
```

## Aggiungere l’output a un file {#ridirezione-aggiungi}
sintassi: comando >> file
cosa: Accoda l’output in fondo al file e lo crea se non esiste. Il contenuto precedente resta.
cerca: append accodare aggiungere redirect doppio maggiore log
concetto: shell.aggiungi-output
livello: base
prova: esegui
vedi: ps.ridirezione, ps.aggiungi-file

```powershell
'prima riga' > saluto.txt
'seconda riga' >> saluto.txt
Get-Content -Path saluto.txt
```

```uscita
prima riga
seconda riga
```

## Separare gli errori dall’output {#ridirezione-errori}
sintassi: comando 2> file
cosa: Il numero `2` indica il flusso degli errori: `2> file` li salva a parte, `2>&1` li unisce al normale output.
cerca: stderr errori redirect 2> 2>&1 flusso separare messaggi
concetto: shell.reindirizza-errori
livello: base
prova: esegui
vedi: ps.ridirezione-tutto, ps.intercetta-errore

Il testo dei messaggi di errore cambia con la versione e la lingua del sistema: nei controlli cerca il nome del file, non la frase.

```powershell
Get-Item -Path manca.txt 2> errori.txt
Test-Path -Path errori.txt
(Get-Content -Path errori.txt -Raw).Contains('manca.txt')
```

```uscita
True
True
```

## Reindirizzare tutti i flussi {#ridirezione-tutto}
sintassi: comando *> file
cosa: `*>` raccoglie in un file tutti i flussi: output, errori, avvisi, verbose, debug e informazioni. I numeri da 1 a 6 scelgono un flusso solo, per esempio `3>` gli avvisi.
cerca: stream flussi tutti warning verbose debug information redirect asterisco
livello: medio
prova: esegui
vedi: ps.ridirezione-errori

```powershell
& { 'dato'; Write-Warning 'attenzione' } *> tutto.txt
(Get-Content -Path tutto.txt).Count
```

```uscita
2
```

## Scrivere un file con la codifica scelta {#out-file}
sintassi: comando | Out-File -FilePath file -Encoding utf8 -Append
cosa: `Out-File` salva ciò che vedresti a schermo. Con `-Encoding` scegli la codifica e con `-Append` accodi invece di sovrascrivere.
cerca: out-file encoding utf8 append codifica salvare file bom width
livello: base
prova: esegui
vedi: ps.scrivi-file, ps.ridirezione

Per salvare testo già pronto `Set-Content` è più prevedibile. In Windows PowerShell 5.1 `utf8` aggiunge il BOM; in PowerShell 7 serve `utf8BOM` per averlo.

```powershell
'caffè' | Out-File -FilePath testo.txt -Encoding utf8
'tè' | Out-File -FilePath testo.txt -Encoding utf8 -Append
Get-Content -Path testo.txt
```

```uscita
caffè
tè
```

## Scartare l’output di un comando {#scarta-output}
sintassi: comando | Out-Null   /   $null = comando
cosa: Elimina l’output che non ti serve. `$null = comando` e `comando > $null` fanno la stessa cosa; `Out-Null` è la forma più leggibile.
cerca: null scartare nascondere silenzioso out-null void dev/null ignorare output
livello: base
prova: esegui
ex: pl:powershell/ps-ref-input-percorsi#2
vedi: ps.nuovo-file

Gli errori non vengono scartati: sono un altro flusso.

```powershell
$null = New-Item -Path a.txt -ItemType File
New-Item -Path b.txt -ItemType File | Out-Null
New-Item -Path c.txt -ItemType File > $null
(Get-ChildItem -Name) -join ','
```

```uscita
a.txt,b.txt,c.txt
```

## Salvare l’output e farlo proseguire {#tee-object}
sintassi: comando | Tee-Object -FilePath file | comando2
cosa: Scrive su file una copia di ciò che passa nella pipeline e lo lascia proseguire verso il comando successivo. Con `-Variable` lo copia in una variabile.
cerca: tee copiare duplicare output file pipeline variable salvare e mostrare
livello: medio
prova: esegui
vedi: ps.pipeline

```powershell
'Anna', 'Marco', 'Giulia' |
    Tee-Object -FilePath elenco.txt |
    Measure-Object |
    Select-Object -ExpandProperty Count
(Get-Content -Path elenco.txt).Count
```

```uscita
3
3
```

## Scrivere un testo su più righe {#here-string}
sintassi: @' … '@   /   @" … "@
cosa: Una here-string contiene più righe di testo. Con gli apici singoli il testo resta letterale; con quelli doppi le variabili vengono sostituite.
cerca: heredoc multilinea stringa multiriga here-string testo lungo a capo
concetto: testo.multiriga
livello: base
prova: esegui
vedi: ps.interpola

La chiusura `'@` o `"@` deve stare da sola all’inizio di una riga, senza spazi davanti.

```powershell
$nome = 'Anna'
@"
Ciao $nome,
la riunione è alle 10.
"@
@'
Il testo $nome resta uguale.
'@
```

```uscita
Ciao Anna,
la riunione è alle 10.
Il testo $nome resta uguale.
```

## Usare il risultato di un comando in un’espressione {#sottoespressione}
sintassi: $(comando)   /   (comando).Proprietà
cosa: Le parentesi tonde eseguono il comando e producono il suo risultato; `$( )` fa lo stesso dentro un testo tra virgolette.
cerca: sostituzione comandi subexpression dollaro parentesi output variabile testo
concetto: shell.sostituzione
livello: base
prova: esegui
vedi: ps.interpola

```powershell prepara
Set-Content -Path a.txt -Value 'x'
Set-Content -Path b.txt -Value 'x'
```

```powershell
$totale = (Get-ChildItem -File).Count
"Ci sono $totale file"
"Il primo è $((Get-ChildItem -File | Select-Object -First 1).Name)"
$(1 + 2)
```

```uscita
Ci sono 2 file
Il primo è a.txt
3
```

## Stampare un messaggio {#stampa-messaggio}
sintassi: Write-Output valore   /   Write-Host testo
cosa: `Write-Output` manda il valore nella pipeline, dove si può catturare; `Write-Host` scrive soltanto sullo schermo.
cerca: print stampare echo messaggio write-output write-host console schermo
concetto: avvio.ciao-mondo
livello: base
prova: esegui
ex: pl:powershell/ps-ref-input-percorsi#2
vedi: ps.pipeline

Un valore lasciato da solo su una riga viene stampato come con `Write-Output`.

```powershell
Write-Output 'nella pipeline'
Write-Host 'solo a schermo'
$a = Write-Output 'catturato'
$b = Write-Host 'non catturato'
"a=$a b=$b"
```

```uscita
nella pipeline
solo a schermo
non catturato
a=catturato b=
```
