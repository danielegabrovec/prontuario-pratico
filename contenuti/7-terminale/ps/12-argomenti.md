---
argomento: argomenti
titolo: Parametri e argomenti
intro: param con tipi, valori predefiniti, parametri obbligatori, switch, validazione e splatting.
---

## Dare un valore predefinito a un parametro {#predefiniti}
sintassi: param([tipo]$Nome = valore)
cosa: Il parametro con valore predefinito diventa facoltativo. Il tipo davanti al nome converte e controlla ciò che viene passato.
cerca: param predefinito default tipo parametro facoltativo posizionale valore
concetto: funzione.parametri-predefiniti
livello: base
prova: esegui
ex: pl:powershell/ps-funzioni-errori#1
vedi: ps.funzione, ps.obbligatorio

I valori passati senza nome vengono assegnati ai parametri nell’ordine in cui sono dichiarati.

```powershell
function Get-Area {
    param([double]$Base = 1, [double]$Altezza = 1)
    $Base * $Altezza
}
Get-Area
Get-Area -Base 4 -Altezza 3
Get-Area 5 2
```

```uscita
1
12
10
```

## Rendere obbligatorio un parametro {#obbligatorio}
sintassi: param([Parameter(Mandatory)][tipo]$Nome)
cosa: Con `Mandatory` la funzione non parte se manca il valore. In una sessione interattiva PowerShell lo chiede; in uno script non interattivo dà errore.
cerca: mandatory obbligatorio parametro richiesto manca parameter attributo
livello: base
prova: esegui
vedi: ps.predefiniti, ps.validazione

Un parametro obbligatorio non ha senso con un valore predefinito.

```powershell
function Send-Auguri {
    param([Parameter(Mandatory)][string]$Nome)
    "Auguri $Nome"
}
Send-Auguri -Nome 'Anna'
try { Send-Auguri } catch { 'manca il parametro Nome' }
```

```uscita
Auguri Anna
manca il parametro Nome
```

## Aggiungere un’opzione on e off {#parametro-switch}
sintassi: param([switch]$Forza)
cosa: Un parametro `[switch]` non vuole un valore: se lo scrivi nella chiamata vale `$true`, altrimenti `$false`.
cerca: switch opzione flag booleano interruttore parametro force verbose
livello: base
prova: esegui
vedi: ps.predefiniti

Nel codice si controlla come un booleano: `if ($Forza) { … }`.

```powershell
function Remove-Prova {
    param([string]$Nome, [switch]$Forza)
    if ($Forza) { "elimino $Nome senza chiedere" } else { "chiedo conferma per $Nome" }
}
Remove-Prova -Nome 'a.txt'
Remove-Prova -Nome 'a.txt' -Forza
```

```uscita
chiedo conferma per a.txt
elimino a.txt senza chiedere
```

## Accettare più valori in un parametro {#parametro-array}
sintassi: param([string[]]$Nomi)
cosa: Un tipo con le parentesi quadre, come `[string[]]`, accetta un elenco separato da virgole.
cerca: array parametro più valori elenco lista varargs numero variabile argomenti
concetto: funzione.parametri-variabili
livello: base
prova: esegui
vedi: ps.args

```powershell
function Show-Nomi {
    param([string[]]$Nomi)
    foreach ($nome in $Nomi) { "- $nome" }
}
Show-Nomi -Nomi 'Anna', 'Marco'
```

```uscita
- Anna
- Marco
```

## Leggere gli argomenti con $args {#args}
sintassi: $args   $args[0]   $args.Count
cosa: Se uno script o una funzione non dichiara parametri, tutto ciò che riceve finisce nell’array `$args`.
cerca: args argomenti riga di comando argv script parametri posizionali
concetto: avvio.argomenti
livello: base
prova: esegui
vedi: ps.script-parametri, ps.predefiniti

`param()` è più chiaro: dà un nome e un tipo ad ogni valore.

```powershell prepara
Set-Content -Path args.ps1 -Value @'
"ricevuti: $($args.Count)"
"primo: $($args[0])"
'@
```

```powershell
./args.ps1 Anna Marco Giulia
```

```uscita
ricevuti: 3
primo: Anna
```

## Sapere quali parametri sono stati passati {#psboundparameters}
sintassi: $PSBoundParameters.ContainsKey('Nome')
cosa: `$PSBoundParameters` è una hashtable con i soli parametri scritti dal chiamante, esclusi quelli che usano il valore predefinito.
cerca: psboundparameters passato esplicito parametri chiamante containskey bound
livello: avanzato
prova: esegui
vedi: ps.predefiniti

Serve per distinguere «non passato» da «passato con il valore predefinito».

```powershell
function Test-Parametri {
    param([string]$Nome, [int]$Eta = 18)
    "Nome passato: $($PSBoundParameters.ContainsKey('Nome'))"
    "Eta passata: $($PSBoundParameters.ContainsKey('Eta'))"
    "Eta usata: $Eta"
}
Test-Parametri -Nome 'Anna'
```

```uscita
Nome passato: True
Eta passata: False
Eta usata: 18
```

## Passare i parametri con una hashtable {#splatting}
sintassi: $parametri = @{ Nome = valore }; comando @parametri
cosa: Lo splatting raccoglie i parametri in una hashtable e li passa con `@` davanti al nome della variabile. Rende leggibili le chiamate lunghe.
cerca: splatting hashtable parametri chiamata at chiocciola passare nominati
concetto: funzione.parametri-nominati
livello: medio
prova: esegui
ex: pl:powershell/ps-ref-dati-parametri#6
vedi: ps.hashtable

Con `$parametri` al posto di `@parametri` passi un unico argomento: la hashtable stessa.

```powershell prepara
Set-Content -Path a.txt -Value 'x'
```

```powershell
$opzioni = @{ Path = '.'; File = $true; Name = $true }
Get-ChildItem @opzioni
```

```uscita
a.txt
```

## Limitare i valori ammessi {#validazione}
sintassi: [ValidateSet('a','b')]   [ValidateRange(1,10)]
cosa: Gli attributi di validazione rifiutano i valori non ammessi prima che la funzione parta. `ValidateSet` offre anche il completamento con il tasto Tab.
cerca: validate validateset validaterange validazione valori ammessi parametro attributo pattern
livello: avanzato
prova: esegui
vedi: ps.obbligatorio

Altri attributi utili: `ValidateNotNullOrEmpty`, `ValidatePattern`, `ValidateLength`.

```powershell
function Set-Livello {
    param(
        [ValidateSet('basso', 'medio', 'alto')][string]$Livello,
        [ValidateRange(1, 10)][int]$Volume = 5
    )
    "$Livello $Volume"
}
Set-Livello -Livello 'alto' -Volume 7
try { Set-Livello -Livello 'enorme' } catch { 'valore non ammesso' }
```

```uscita
alto 7
valore non ammesso
```

## Dare parametri e opzioni a uno script {#script-parametri}
sintassi: param([string]$Nome, [switch]$Opzione)   (in cima allo script)
cosa: Un blocco `param()` all’inizio del file `.ps1` definisce parametri e opzioni dello script, che si passano con `-Nome valore` dalla riga di comando.
cerca: script parametri opzioni riga comando param file ps1 pwsh -file switch
concetto: processo.argomenti-analizza
livello: medio
prova: esegui
vedi: ps.script-ps1, ps.parametro-switch

`param()` deve essere la prima istruzione eseguibile del file.

```powershell prepara
Set-Content -Path saluta.ps1 -Value @'
param([string]$Nome = 'mondo', [switch]$Maiuscolo)
$testo = "Ciao $Nome"
if ($Maiuscolo) { $testo.ToUpper() } else { $testo }
'@
```

```powershell
pwsh -NoProfile -File ./saluta.ps1 -Nome Anna -Maiuscolo
pwsh -NoProfile -File ./saluta.ps1
```

```uscita
CIAO ANNA
Ciao mondo
```
