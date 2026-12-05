---
argomento: moduli
titolo: Moduli
intro: Cercare, installare, importare e scrivere moduli PowerShell.
---

## Vedere i moduli disponibili {#get-module}
sintassi: Get-Module -ListAvailable -Name modello
cosa: `Get-Module` elenca i moduli già caricati nella sessione; con `-ListAvailable` anche quelli installati e pronti da importare.
cerca: get-module moduli installati disponibili caricati elenco listavailable pacchetti
livello: base
prova: esegui
vedi: ps.import-modulo, ps.install-modulo

Dalla versione 3 PowerShell carica da solo un modulo la prima volta che usi uno dei suoi comandi.

```powershell
Get-Module -ListAvailable -Name Microsoft.PowerShell.Utility |
    Select-Object -First 1 -ExpandProperty Name
```

```uscita
Microsoft.PowerShell.Utility
```

## Installare un modulo dalla PowerShell Gallery {#install-modulo}
sintassi: Install-PSResource -Name modulo -Scope CurrentUser
cosa: Scarica un modulo dalla PowerShell Gallery e lo installa per l’utente corrente. `Install-Module` è il comando equivalente delle versioni precedenti.
cerca: install-module install-psresource gallery scaricare installare modulo pester pacchetto nuget
livello: base
prova: fermo
vedi: ps.get-module

Installa soltanto moduli di cui ti fidi: il codice gira con i tuoi permessi. Cerca prima con `Find-PSResource`.

```powershell
Install-PSResource -Name Pester -Scope CurrentUser
Import-Module -Name Pester
```

## Importare un modulo {#import-modulo}
sintassi: Import-Module -Name modulo   /   Import-Module -Name ./file.psm1
cosa: Carica i comandi del modulo nella sessione. Si può indicare il nome o il percorso del file `.psm1`; `Remove-Module` lo scarica.
cerca: import-module importare caricare modulo psm1 percorso remove-module usare libreria
concetto: modulo.importa
livello: base
prova: esegui
vedi: ps.modulo-psm1, ps.importa-funzioni

Dopo l’importazione le funzioni esportate si usano come qualsiasi cmdlet.

```powershell prepara
Set-Content -Path Saluti.psm1 -Value @'
function Get-Saluto {
    param([string]$Nome)
    "Ciao $Nome"
}
Export-ModuleMember -Function Get-Saluto
'@
```

```powershell
Import-Module -Name ./Saluti.psm1
Get-Saluto -Nome 'Anna'
(Get-Module -Name Saluti).ExportedFunctions.Keys
Remove-Module -Name Saluti
```

```uscita
Ciao Anna
Get-Saluto
```

## Importare solo alcune funzioni {#importa-funzioni}
sintassi: Import-Module -Name modulo -Function nome1, nome2 -Prefix Pre
cosa: Con `-Function` carichi solo i comandi che servono; con `-Prefix` aggiungi un prefisso ai loro nomi per evitare conflitti con altri comandi.
cerca: import-module function prefix alias selezionare nomi conflitti solo alcuni
concetto: modulo.importa-nome
livello: medio
prova: esegui
vedi: ps.import-modulo

Con `-Prefix Rub` la funzione `Get-Saluto` diventa `Get-RubSaluto`.

```powershell prepara
Set-Content -Path Utili.psm1 -Value @'
function Get-Saluto { 'ciao' }
function Get-Addio { 'arrivederci' }
'@
```

```powershell
Import-Module -Name ./Utili.psm1 -Function Get-Saluto -Prefix Rub
Get-RubSaluto
Get-Command -Name Get-Addio -ErrorAction SilentlyContinue | Measure-Object | Select-Object -ExpandProperty Count
Remove-Module -Name Utili
```

```uscita
ciao
0
```

## Scrivere un modulo {#modulo-psm1}
sintassi: Export-ModuleMember -Function nome1, nome2
cosa: Un modulo è un file `.psm1` con funzioni. `Export-ModuleMember` decide quali sono visibili all’esterno: le altre restano di uso interno.
cerca: psm1 modulo scrivere creare export-modulemember funzioni pubbliche private psd1 manifesto
concetto: modulo.esporta
livello: medio
prova: sintassi
vedi: ps.import-modulo

Per un modulo da distribuire aggiungi un manifesto `.psd1`, che si crea con `New-ModuleManifest`.

```powershell
# Saluti.psm1
function Get-Saluto {
    param([string]$Nome)
    "Ciao $(Format-Nome $Nome)"
}

function Format-Nome {
    param([string]$Nome)
    $Nome.Trim()
}

Export-ModuleMember -Function Get-Saluto
```
