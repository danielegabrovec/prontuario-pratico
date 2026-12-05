---
argomento: variabili
titolo: Variabili, tipi e collezioni
intro: Variabili, conversioni di tipo, array, hashtable, oggetti personalizzati e variabili d’ambiente.
---

## Dichiarare una variabile {#variabile}
sintassi: $nome = valore
cosa: Una variabile inizia con `$` e si crea assegnandole un valore: non serve dichiararla prima. I nomi non distinguono maiuscole e minuscole.
cerca: variabile assegnare dollaro dichiarare var let valore nome
concetto: variabile.dichiara
livello: base
prova: esegui
ex: pl:powershell/ps-variabili-tipi#1
vedi: ps.tipo-di, ps.interpola

Gli operatori `+=`, `-=`, `*=` e `/=` modificano il valore in posizione.

```powershell
$nome = 'Anna'
$eta = 28
"$nome ha $eta anni"
$eta += 1
$eta
```

```uscita
Anna ha 28 anni
29
```

## Dichiarare una costante {#costante}
sintassi: Set-Variable -Name nome -Value valore -Option Constant
cosa: Una variabile costante non si può né modificare né cancellare per tutta la sessione. Con `-Option ReadOnly` la puoi almeno rimuovere con `-Force`.
cerca: const costante readonly sola lettura immutabile set-variable new-variable option
concetto: variabile.costante
livello: avanzato
prova: esegui
vedi: ps.variabile

Una costante resta fino alla chiusura della sessione: sceglila con cura nei file di profilo.

```powershell
Set-Variable -Name IVA -Value 22 -Option Constant
$IVA
try { $IVA = 10 } catch { 'valore non modificabile' }
$IVA
```

```uscita
22
valore non modificabile
22
```

## Conoscere il tipo di un valore {#tipo-di}
sintassi: valore.GetType().Name   /   valore -is [tipo]
cosa: `GetType()` restituisce il tipo .NET del valore; `-is` controlla se un valore è di un certo tipo.
cerca: typeof tipo gettype is controllare tipo int string double array
concetto: variabile.tipo-di
livello: base
prova: esegui
ex: pl:powershell/ps-variabili-tipi#5
vedi: ps.converti-tipo

I numeri con la virgola mobile come `3.14` sono `Double`.

```powershell
$numero = 42
$numero.GetType().Name
'testo'.GetType().Name
(1, 2, 3).GetType().Name
$numero -is [int]
```

```uscita
Int32
String
Object[]
True
```

## Fissare o convertire il tipo {#converti-tipo}
sintassi: [tipo]$variabile = valore   /   [tipo]valore
cosa: Un cast converte un valore; davanti al nome di una variabile ne blocca il tipo, e ogni assegnazione successiva viene convertita.
cerca: cast conversione tipo int double string forzare tipizzata [int] convert
concetto: variabile.converti-tipo
livello: medio
prova: esegui
ex: pl:powershell/ps-variabili-tipi#5
vedi: ps.testo-in-numero

Se la conversione è impossibile, per esempio `[int]'abc'`, PowerShell segnala un errore.

```powershell
[int]$eta = '28'
$eta.GetType().Name
$eta = $eta + 1
$eta
[double]'3.5' * 2
```

```uscita
Int32
29
7
```

## Convertire un testo in numero controllando l’esito {#testo-in-numero}
sintassi: [int]::TryParse(testo, [ref]$risultato)
cosa: `TryParse` restituisce `$true` o `$false` e scrive il numero nella variabile indicata, senza lanciare errori. Con `[int]'42'` invece un testo non valido interrompe il comando.
cerca: parse int numero testo tryparse convertire valido input utente
concetto: variabile.testo-in-numero
livello: medio
prova: esegui
ex: pl:powershell/ps-variabili-tipi#5
vedi: ps.converti-tipo

Per i decimali il cast `[double]'3.5'` vuole sempre il punto, mentre `[double]::TryParse` segue la lingua del sistema: in italiano `'3.5'` diventa 35 e serve `'3,5'`.

```powershell
$numero = 0
$valido = [int]::TryParse('42', [ref]$numero)
"$valido $numero"
[int]::TryParse('abc', [ref]$numero)
[int]'7' + 1
```

```uscita
True 42
False
8
```

## Creare un array {#array}
sintassi: $elenco = @(valore1, valore2)
cosa: Un array è una sequenza ordinata di valori. `@()` da solo crea un array vuoto; `.Count` dice quanti elementi contiene.
cerca: array lista creare elenco vettore collezione count lunghezza
concetto: lista.crea
livello: base
prova: esegui
ex: pl:powershell/ps-variabili-tipi#3
vedi: ps.array-indice, ps.array-aggiungi

Si scrive anche solo `$nomi = 'Anna', 'Marco'`: la virgola crea l’array.

```powershell
$nomi = @('Anna', 'Marco', 'Giulia')
$nomi.Count
$nomi
$vuoto = @()
$vuoto.Count
```

```uscita
3
Anna
Marco
Giulia
0
```

## Leggere elementi per posizione {#array-indice}
sintassi: $elenco[0]   $elenco[-1]   $elenco[1..2]
cosa: Il primo elemento ha indice `0`. Un indice negativo conta dalla fine (`-1` è l’ultimo); un intervallo `1..2` restituisce una parte dell’array.
cerca: indice posizione ultimo elemento fetta slice range array leggere
concetto: lista.leggi
livello: base
prova: esegui
vedi: ps.array

Un indice fuori dall’array restituisce `$null` senza errori.

```powershell
$nomi = 'Anna', 'Marco', 'Giulia', 'Luca'
$nomi[0]
$nomi[-1]
$nomi[1..2] -join ','
```

```uscita
Anna
Luca
Marco,Giulia
```

## Aggiungere un elemento a un array {#array-aggiungi}
sintassi: $elenco += valore
cosa: `+=` crea un array nuovo con l’elemento in più. Per molti elementi usa invece una `List` generica, che si modifica sul posto.
cerca: aggiungere append push array lista add accodare list generic
concetto: lista.aggiungi-fondo
livello: medio
prova: esegui
vedi: ps.array

Ripetere `+=` in un ciclo lungo è lento: ogni volta l’array viene copiato.

```powershell
$nomi = @('Anna')
$nomi += 'Marco'
$nomi += 'Giulia'
$nomi -join ', '
$lista = [System.Collections.Generic.List[string]]::new()
$lista.Add('Luca')
$lista.Count
```

```uscita
Anna, Marco, Giulia
1
```

## Creare una hashtable {#hashtable}
sintassi: $mappa = @{ chiave = valore; chiave2 = valore2 }
cosa: Una hashtable associa una chiave a un valore. Si legge con `$mappa['chiave']` o `$mappa.chiave`.
cerca: hashtable dizionario mappa chiave valore dictionary map associativo
concetto: mappa.crea
livello: base
prova: esegui
ex: pl:powershell/ps-variabili-tipi#4
vedi: ps.hashtable-scorri, ps.ordered

Le chiavi di testo ignorano maiuscole e minuscole. L’ordine di stampa non è garantito.

```powershell
$utente = @{ Nome = 'Anna'; Eta = 28 }
$utente['Nome']
$utente.Eta
$utente.ContainsKey('Citta')
$utente.Count
```

```uscita
Anna
28
False
2
```

## Modificare e scorrere una hashtable {#hashtable-scorri}
sintassi: $mappa['chiave'] = valore; $mappa.Remove('chiave')
cosa: Assegnare a una chiave nuova la aggiunge, assegnare a una esistente la cambia, `Remove` la toglie. Le chiavi si scorrono con `.Keys`.
cerca: hashtable aggiungere rimuovere scorrere chiavi keys remove foreach dizionario
concetto: mappa.scorri
livello: medio
prova: esegui
vedi: ps.hashtable, ps.ordered

Ordina le chiavi con `Sort-Object` se ti serve un ordine fisso.

```powershell
$prezzi = @{ pane = 2; latte = 1 }
$prezzi['uova'] = 3
$prezzi.Remove('latte')
foreach ($chiave in $prezzi.Keys | Sort-Object) {
    "$chiave = $($prezzi[$chiave])"
}
```

```uscita
pane = 2
uova = 3
```

## Mantenere l’ordine delle chiavi {#ordered}
sintassi: [ordered]@{ chiave = valore }
cosa: Una hashtable ordinata conserva le chiavi nell’ordine di inserimento e si può leggere anche con un indice numerico.
cerca: ordered ordinata dizionario ordine inserimento chiavi ordereddictionary
concetto: mappa.ordinata
livello: medio
prova: esegui
vedi: ps.hashtable

Per ottenere un JSON o un CSV con le colonne nell’ordine voluto usa sempre `[ordered]`.

```powershell
$passi = [ordered]@{ primo = 'ingredienti'; secondo = 'cottura'; terzo = 'servire' }
$passi.Keys -join ' > '
$passi[1]
```

```uscita
primo > secondo > terzo
cottura
```

## Creare un oggetto con proprietà {#pscustomobject}
sintassi: [pscustomobject]@{ Proprietà = valore }
cosa: Trasforma una hashtable in un oggetto con le proprietà indicate: è il modo più rapido per creare una struttura di dati.
cerca: pscustomobject oggetto struttura record proprietà classe semplice dati
concetto: oggetto.struttura-dati
livello: base
prova: esegui
ex: pl:powershell/ps-ref-dati-parametri#2
vedi: ps.membri, ps.esporta-csv

Un elenco di questi oggetti si salva subito con `Export-Csv` o `ConvertTo-Json`.

```powershell
$contatto = [pscustomobject]@{ Nome = 'Anna'; Cognome = 'Bianchi'; Citta = 'Roma' }
$contatto.Nome
$contatto.Citta = 'Milano'
$contatto.Citta
```

```uscita
Anna
Milano
```

## Leggere e impostare una variabile d’ambiente {#env}
sintassi: $env:NOME = valore   /   $env:NOME
cosa: Il prefisso `$env:` dà accesso alle variabili d’ambiente del processo; i programmi avviati da PowerShell le ereditano. Per toglierla usa `Remove-Item Env:NOME`.
cerca: env ambiente variabile environment export setenv getenv path processo
concetto: processo.imposta-ambiente
livello: base
prova: esegui
vedi: ps.percorso-ambiente

Il valore resta solo per la sessione corrente, non viene scritto nelle impostazioni di sistema.

```powershell
$env:SALUTO = 'ciao'
$env:SALUTO
Get-ChildItem -Path Env:SALUTO | Select-Object -ExpandProperty Value
Remove-Item -Path Env:SALUTO
Test-Path -Path Env:SALUTO
```

```uscita
ciao
ciao
False
```

## Controllare se un valore manca {#controlla-nullo}
sintassi: $null -eq $valore   /   [string]::IsNullOrEmpty($testo)
cosa: `$null` rappresenta l’assenza di valore. Scrivilo a sinistra nel confronto; per i testi `IsNullOrEmpty` controlla anche la stringa vuota.
cerca: null vuoto mancante isnull undefined empty controllare nullo assenza
concetto: variabile.controlla-nullo
livello: base
prova: esegui
vedi: ps.valore-riserva

Con `$null` a destra, su un array il confronto non restituisce un booleano ma filtra gli elementi.

```powershell
$valore = $null
$null -eq $valore
[string]::IsNullOrEmpty($valore)
$altro = 'x'
$null -ne $altro
```

```uscita
True
True
True
```

## Assegnare più variabili in una riga {#destruttura}
sintassi: $a, $b = valore1, valore2
cosa: Assegna più variabili insieme. Se i valori sono più delle variabili, l’ultima prende tutto il resto come array; serve anche a scambiare due valori.
cerca: destrutturare assegnazione multipla scambiare swap tupla unpack variabili
concetto: variabile.destruttura
livello: medio
prova: esegui
vedi: ps.variabile

```powershell
$primo, $secondo = 10, 20
$primo, $secondo = $secondo, $primo
"$primo $secondo"
$testa, $resto = 1, 2, 3
$resto -join ','
```

```uscita
20 10
2,3
```
