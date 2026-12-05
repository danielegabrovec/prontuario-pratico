---
argomento: ambiente
titolo: Ambiente, profilo e guida
intro: Il profilo, gli alias, il PATH, la ricerca dei comandi, la guida e le informazioni sulla sessione.
---

## Personalizzare PowerShell con il profilo {#profilo}
sintassi: $PROFILE
cosa: `$PROFILE` è il percorso dello script che PowerShell esegue a ogni avvio. Ci metti alias, funzioni e impostazioni personali. Il file non esiste finché non lo crei.
cerca: profilo profile ps1 avvio configurazione personalizzare bashrc startup
concetto: shell.profilo
livello: medio
prova: esegui
vedi: ps.imposta-alias

Per crearlo: `New-Item -Path $PROFILE -ItemType File -Force`. Con `-NoProfile` PowerShell parte senza leggerlo.

```powershell
Split-Path -Path $PROFILE -Leaf
$PROFILE.CurrentUserAllHosts | Split-Path -Leaf
```

```uscita
Microsoft.PowerShell_profile.ps1
profile.ps1
```

## Creare un alias {#imposta-alias}
sintassi: Set-Alias -Name nome -Value comando
cosa: Un alias è un nome breve per un comando. Dura fino alla chiusura della sessione: per averlo sempre mettilo nel profilo.
cerca: alias scorciatoia nome breve set-alias new-alias abbreviazione comando
concetto: shell.alias
livello: base
prova: esegui
vedi: ps.alias-comuni, ps.profilo

Un alias non accetta argomenti già inclusi: per `ls -Force` come scorciatoia scrivi una funzione.

```powershell
Set-Content -Path a.txt -Value 'x'
Set-Alias -Name elenca -Value Get-ChildItem
elenca -Name
(Get-Alias -Name elenca).Definition
```

```uscita
a.txt
Get-ChildItem
```

## Aggiungere una cartella al PATH {#percorso-ambiente}
sintassi: $env:PATH += [System.IO.Path]::PathSeparator + cartella
cosa: `$env:PATH` elenca le cartelle in cui PowerShell cerca i programmi. Il separatore è `;` su Windows e `:` su Linux e macOS: `PathSeparator` lo sceglie da solo.
cerca: path percorsi programmi variabile ambiente aggiungere cartella eseguibili separatore
concetto: shell.path
livello: medio
prova: esegui
vedi: ps.env

La modifica vale solo per la sessione corrente.

```powershell
$separatore = [System.IO.Path]::PathSeparator
$env:PATH = "$env:PATH$separatore$PWD"
($env:PATH -split [regex]::Escape($separatore)) -contains $PWD.Path
```

```uscita
True
```

## Trovare un comando {#get-command}
sintassi: Get-Command -Name modello -CommandType Cmdlet
cosa: Cerca cmdlet, funzioni, alias e programmi disponibili. Accetta i caratteri jolly: `*-Content` trova tutti i comandi che finiscono con `-Content`.
cerca: get-command trovare comando which where not recognized as the name of cmdlet
concetto: shell.trova-comando
livello: base
prova: esegui
ex: pl:powershell/ps-comandi-percorsi#1
vedi: ps.get-help

La proprietà `Source` dice a quale modulo appartiene il comando.

```powershell
Get-Command -Name *-Content -CommandType Cmdlet |
    Select-Object -ExpandProperty Name |
    Sort-Object
(Get-Command -Name Get-Content).Source
```

```uscita
Add-Content
Clear-Content
Get-Content
Set-Content
Microsoft.PowerShell.Management
```

## Leggere la guida di un comando {#get-help}
sintassi: Get-Help comando -Examples
cosa: Mostra sintassi, parametri ed esempi di un cmdlet. `-Examples` stampa solo gli esempi, `-Online` apre la pagina sul sito; `Update-Help` scarica i testi completi.
cerca: help guida man documentazione esempi get-help aiuto parametri sintassi
concetto: shell.guida
livello: base
prova: fermo
ex: pl:powershell/ps-comandi-percorsi#1
vedi: ps.get-command

I testi della guida dipendono dalla lingua e dai moduli installati: senza `Update-Help` sono incompleti.

```powershell
Get-Help Get-ChildItem -Examples
```

## Rivedere i comandi digitati {#cronologia}
sintassi: Get-History   /   Invoke-History -Id numero
cosa: `Get-History` elenca i comandi della sessione corrente; `Invoke-History` ne riesegue uno. Il file con la cronologia delle sessioni precedenti si trova con `(Get-PSReadLineOption).HistorySavePath`.
cerca: history cronologia comandi storia ripetere freccia su psreadline ctrl r
concetto: shell.cronologia
livello: base
prova: fermo
vedi: ps.profilo

Nella cronologia salvata possono comparire anche password digitate nei comandi: controlla prima di condividere il file.

```powershell
Get-History | Select-Object -Last 5
Invoke-History -Id 3
```

## Versione di PowerShell e sistema operativo {#info-sessione}
sintassi: $PSVersionTable   $IsWindows   $IsLinux   $IsMacOS
cosa: `$PSVersionTable` descrive la versione e l’edizione di PowerShell; `$IsWindows`, `$IsLinux` e `$IsMacOS` dicono su quale sistema sei. `$PID` è il numero del processo.
cerca: versione psversiontable sistema operativo os windows linux macos edizione core
concetto: processo.sistema
livello: base
prova: esegui
vedi: ps.get-process

Le tre variabili `$Is…` esistono da PowerShell 6; in Windows PowerShell 5.1 non sono definite.

```powershell
$PSVersionTable.PSVersion.Major -ge 7
$PSVersionTable.PSEdition
$IsWindows -or $IsLinux -or $IsMacOS
$PID -gt 0
```

```uscita
True
Core
True
True
```

## Trovare la cartella personale e quella temporanea {#cartella-utente}
sintassi: $HOME   ~   [System.IO.Path]::GetTempPath()
cosa: `$HOME` e il simbolo `~` indicano la cartella personale dell’utente. `GetTempPath()` restituisce la cartella temporanea del sistema.
cerca: home tilde cartella utente temp temporanea documenti percorso personale profilo
concetto: percorso.cartella-utente
livello: base
prova: esegui
vedi: ps.file-temporaneo, ps.percorso-assoluto

```powershell
Test-Path -Path $HOME
(Resolve-Path -Path ~).Path -eq $HOME
Test-Path -Path ([System.IO.Path]::GetTempPath())
```

```uscita
True
True
True
```
