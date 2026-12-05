---
argomento: funzioni-script
titolo: Funzioni, script ed errori
intro: Definire funzioni, scrivere ed eseguire script .ps1 e gestire gli errori con try, catch e finally.
---

## Definire una funzione {#funzione}
sintassi: function Verbo-Sostantivo { param([tipo]$Nome) … }
cosa: Una funzione raggruppa codice riusabile. I parametri si dichiarano in `param()`; il nome segue la forma Verbo-Sostantivo, come i cmdlet.
cerca: function funzione definire param parametri verbo sostantivo get-verb
concetto: funzione.definisci
livello: base
prova: esegui
ex: pl:powershell/ps-funzioni-errori#1
vedi: ps.restituisci, ps.predefiniti

`Get-Verb` elenca i verbi approvati.

```powershell
function Get-Saluto {
    param([string]$Nome = 'mondo')
    "Ciao $Nome"
}
Get-Saluto
Get-Saluto -Nome 'Anna'
```

```uscita
Ciao mondo
Ciao Anna
```

## Capire che cosa restituisce una funzione {#restituisci}
sintassi: return valore
cosa: Una funzione restituisce tutto ciò che produce in output, non solo il valore di `return`. Un testo lasciato da solo su una riga finisce nel risultato.
cerca: return restituire valore output funzione rumore array inatteso
livello: base
prova: esegui
vedi: ps.funzione, ps.restituisci-piu

Per scrivere messaggi che non entrino nel risultato usa `Write-Host` o `Write-Verbose`.

```powershell
function Prova {
    'rumore'
    return 42
}
$risultato = Prova
$risultato.Count
$risultato[1]
```

```uscita
2
42
```

## Restituire più valori {#restituisci-piu}
sintassi: [pscustomobject]@{ Nome1 = valore; Nome2 = valore }
cosa: Per restituire più valori insieme crea un oggetto con una proprietà per ogni valore: il chiamante li legge per nome.
cerca: restituire più valori tupla oggetto risultato multiplo output proprietà
concetto: funzione.restituisci-piu
livello: medio
prova: esegui
vedi: ps.pscustomobject

Restituendo un array puoi anche destrutturarlo: `$minimo, $massimo = Get-Estremi`.

```powershell
function Get-Estremi {
    param([int[]]$Numeri)
    $m = $Numeri | Measure-Object -Minimum -Maximum
    [pscustomobject]@{ Minimo = $m.Minimum; Massimo = $m.Maximum }
}
$estremi = Get-Estremi -Numeri 4, 9, 2
$estremi.Minimo
$estremi.Massimo
```

```uscita
2
9
```

## Creare una funzione anonima {#funzione-anonima}
sintassi: $f = { param($x) $x * 2 }; & $f 21
cosa: Un blocco tra graffe è uno script block: un valore che contiene codice. Si esegue con l’operatore di chiamata `&` o con `.Invoke()`.
cerca: scriptblock anonima lambda blocco codice invoke chiamata ampersand
concetto: funzione.anonima
livello: medio
prova: esegui
vedi: ps.passa-funzione

```powershell
$raddoppia = { param($x) $x * 2 }
& $raddoppia 21
$raddoppia.Invoke(5)
```

```uscita
42
10
```

## Passare una funzione come parametro {#passa-funzione}
sintassi: param([scriptblock]$Azione) … & $Azione $valore
cosa: Un parametro di tipo `[scriptblock]` riceve un blocco di codice che la funzione può eseguire quando vuole.
cerca: callback scriptblock funzione parametro azione passare codice higher order
concetto: funzione.passa-funzione
livello: avanzato
prova: esegui
vedi: ps.funzione-anonima

```powershell
function Applica {
    param([int[]]$Valori, [scriptblock]$Azione)
    foreach ($v in $Valori) { & $Azione $v }
}
Applica -Valori 1, 2, 3 -Azione { param($n) $n * 10 }
```

```uscita
10
20
30
```

## Aggiungere i parametri comuni a una funzione {#cmdletbinding}
sintassi: [CmdletBinding()] param(…)
cosa: Con `[CmdletBinding()]` la funzione si comporta come un cmdlet vero: accetta `-Verbose`, `-ErrorAction`, `-WhatIf` e gli altri parametri comuni.
cerca: cmdletbinding advanced function verbose debug erroraction parametri comuni write-verbose
livello: avanzato
prova: esegui
vedi: ps.funzione, ps.obbligatorio

I messaggi di `Write-Verbose` compaiono solo quando chiami la funzione con `-Verbose`.

```powershell
function Test-Messaggio {
    [CmdletBinding()]
    param([string]$Testo)
    Write-Verbose "elaboro $Testo"
    $Testo.ToUpper()
}
(Get-Command Test-Messaggio).Parameters.ContainsKey('Verbose')
Test-Messaggio -Testo 'ciao'
Test-Messaggio -Testo 'ciao' -Verbose
```

## Scrivere un commento {#commento}
sintassi: # testo   /   <# testo su più righe #>
cosa: Dal cancelletto `#` a fine riga PowerShell ignora tutto; per più righe si racchiude il testo tra `<#` e `#>`.
cerca: commento commentare nota spiegazione cancelletto multiriga blocco ignorare riga
concetto: avvio.commento
livello: base
prova: esegui
vedi: ps.funzione

Un blocco `<# … #>` con `.SYNOPSIS` all’inizio di una funzione diventa la guida letta da `Get-Help`.

```powershell
# commento su una riga
'visibile' # commento a fine riga
<#
Blocco di più righe
ignorato da PowerShell
#>
'fine'
```

```uscita
visibile
fine
```

## Scrivere ed eseguire uno script {#script-ps1}
sintassi: ./script.ps1 -Parametro valore   /   pwsh -File script.ps1
cosa: Uno script è un file `.ps1` con i comandi. Dal prompt lo lanci con il percorso (anche `./`); da fuori PowerShell con `pwsh -File`.
cerca: script ps1 eseguire pwsh -file not recognized as the name of cmdlet
concetto: avvio.eseguire
livello: base
prova: esegui
ex: pl:powershell/ps-script-debug#1
vedi: ps.execution-policy, ps.obbligatorio

Un nome di script senza `./` non viene trovato: PowerShell non cerca nella cartella corrente e risponde «is not recognized as a name of a cmdlet».

```powershell prepara
Set-Content -Path saluta.ps1 -Value @'
param([string]$Nome = 'mondo')
"Ciao $Nome"
'@
```

```powershell
./saluta.ps1 -Nome 'Anna'
pwsh -NoProfile -File ./saluta.ps1
```

```uscita
Ciao Anna
Ciao mondo
```

## Sbloccare l’esecuzione degli script {#execution-policy}
sintassi: Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
cosa: Su Windows la politica di esecuzione può bloccare i file `.ps1` con l’errore «running scripts is disabled». `RemoteSigned` consente gli script locali e chiede la firma per quelli scaricati.
cerca: ExecutionPolicy politica esecuzione script disabilitati remotesigned bypass disabilitata nel sistema in uso
livello: base
prova: fermo
ex: rp:errori/1#1
vedi: ps.script-ps1

Capita soprattutto in Windows PowerShell 5.1, che sui Windows client parte con `Restricted`; PowerShell 7 usa `RemoteSigned`. Non è una barriera di sicurezza vera, e su Linux e macOS non esiste.

```powershell
Get-ExecutionPolicy -List
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

## Gestire un errore {#intercetta-errore}
sintassi: try { … } catch { … }
cosa: Il codice in `try` viene eseguito finché non si verifica un errore terminante; a quel punto il controllo passa al blocco `catch`.
cerca: try catch errore eccezione gestire intercettare terminante exception
concetto: errore.cattura
livello: base
prova: esegui
ex: pl:powershell/ps-funzioni-errori#4
vedi: ps.error-action, ps.finally

Molti cmdlet segnalano errori non terminanti, che `catch` non vede: aggiungi `-ErrorAction Stop`.

```powershell
try {
    Get-Item -Path manca.txt -ErrorAction Stop
    'non arrivo qui'
} catch {
    'file non trovato'
}
```

```uscita
file non trovato
```

## Eseguire sempre una pulizia {#finally}
sintassi: try { … } catch { … } finally { … }
cosa: Il blocco `finally` gira sempre: dopo `try` se tutto va bene, dopo `catch` se c’è stato un errore.
cerca: finally pulizia cleanup chiudere risorsa sempre try catch rilascio
concetto: errore.finalmente
livello: base
prova: esegui
vedi: ps.intercetta-errore, ps.lancia-errore

```powershell
try {
    'apro la risorsa'
    throw 'errore a metà'
} catch {
    "gestito: $($_.Exception.Message)"
} finally {
    'chiudo la risorsa'
}
```

```uscita
apro la risorsa
gestito: errore a metà
chiudo la risorsa
```

## Segnalare un errore con throw {#lancia-errore}
sintassi: throw 'messaggio'
cosa: `throw` interrompe il codice e solleva un errore terminante con il messaggio indicato. Si intercetta con `try` e `catch`.
cerca: throw lanciare sollevare errore eccezione messaggio personalizzato raise
concetto: errore.lancia
livello: base
prova: esegui
vedi: ps.intercetta-errore

Per un errore che non ferma lo script usa `Write-Error`.

```powershell
function Dividi {
    param([double]$A, [double]$B)
    if ($B -eq 0) { throw 'divisione per zero' }
    $A / $B
}
try { Dividi 10 0 } catch { "errore: $($_.Exception.Message)" }
Dividi 10 5
```

```uscita
errore: divisione per zero
2
```

## Rendere terminanti gli errori dei cmdlet {#error-action}
sintassi: -ErrorAction Stop   /   $ErrorActionPreference = 'Stop'
cosa: `-ErrorAction` decide che cosa fa un cmdlet davanti a un errore: `Stop` lo rende terminante, `SilentlyContinue` lo ignora. La variabile cambia il comportamento per tutto lo script.
cerca: erroraction stop silentlycontinue continue errorpreference ignorare errori terminanti
concetto: shell.errore-stop
livello: medio
prova: esegui
ex: pl:powershell/ps-funzioni-errori#4
vedi: ps.intercetta-errore

Metti `$ErrorActionPreference = 'Stop'` in cima agli script: ogni errore si ferma invece di passare inosservato.

```powershell
Get-Item -Path manca.txt -ErrorAction SilentlyContinue
'prosegue'
$ErrorActionPreference = 'Stop'
try { Get-Item -Path manca.txt } catch { 'fermato' }
```

```uscita
prosegue
fermato
```

## Leggere i dettagli di un errore {#errore-dettagli}
sintassi: $_.Exception.Message   $_.FullyQualifiedErrorId
cosa: Dentro `catch` la variabile `$_` descrive l’errore: il messaggio sta in `Exception.Message`, il tipo in `Exception.GetType()`, un identificativo stabile in `FullyQualifiedErrorId`.
cerca: errore messaggio exception tipo errorid dettagli catch variabile underscore
concetto: errore.messaggio
livello: avanzato
prova: esegui
vedi: ps.intercetta-errore, ps.tipo-errore

Il testo dei messaggi può cambiare con la versione e la lingua del sistema, gli identificativi no: per confrontare usa questi ultimi.

```powershell
try {
    Get-Content -Path manca.txt -ErrorAction Stop
} catch {
    $_.FullyQualifiedErrorId
    $_.Exception.GetType().Name
    $_.Exception.Message -match 'manca.txt'
}
```

```uscita
PathNotFound,Microsoft.PowerShell.Commands.GetContentCommand
ItemNotFoundException
True
```

## Gestire errori di tipo diverso {#tipo-errore}
sintassi: catch [TipoEccezione] { … } catch { … }
cosa: Puoi scrivere più blocchi `catch`, ognuno per un tipo di errore: vince il primo che corrisponde, l’ultimo senza tipo prende il resto.
cerca: catch tipo specifico exception type più blocchi itemnotfound multiple
concetto: errore.tipo-specifico
livello: avanzato
prova: esegui
vedi: ps.errore-dettagli

Il tipo si legge da `$_.Exception.GetType().FullName`.

```powershell
try {
    Get-Content -Path manca.txt -ErrorAction Stop
} catch [System.Management.Automation.ItemNotFoundException] {
    'file mancante'
} catch {
    'altro errore'
}
```

```uscita
file mancante
```
