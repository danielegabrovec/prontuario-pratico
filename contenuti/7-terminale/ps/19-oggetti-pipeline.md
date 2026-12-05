---
argomento: oggetti-pipeline
titolo: Oggetti e pipeline
intro: Ispezionare gli oggetti, filtrarli, calcolare proprietà e lavorare in parallelo.
---

## Scoprire proprietà e metodi di un oggetto {#membri}
sintassi: oggetto | Get-Member -MemberType Property
cosa: Elenca proprietà e metodi di ciò che passa nella pipeline. Serve per capire che cosa puoi leggere o chiamare su un risultato.
cerca: get-member membri proprietà metodi tipo oggetto ispezionare introspezione gm
livello: base
prova: esegui
ex: pl:powershell/ps-pipeline-oggetti#2
vedi: ps.espandi-proprieta, ps.format-list

Con `-MemberType NoteProperty` vedi le proprietà aggiunte a mano o lette da un CSV.

```powershell
$contatto = [pscustomobject]@{ Nome = 'Anna'; Eta = 28 }
$contatto | Get-Member -MemberType NoteProperty |
    Select-Object -ExpandProperty Name
'testo' | Get-Member -Name ToUpper | Select-Object -ExpandProperty Name
```

```uscita
Eta
Nome
ToUpper
```

## Usare l’oggetto corrente $_ {#oggetto-corrente}
sintassi: $_   $PSItem
cosa: Nei blocchi di `ForEach-Object` e `Where-Object` la variabile `$_` (o `$PSItem`) è l’oggetto che sta attraversando la pipeline in quel momento.
cerca: underscore psitem oggetto corrente variabile automatica pipeline blocco
livello: base
prova: esegui
ex: pl:powershell/ps-pipeline-oggetti#3
vedi: ps.foreach-oggetto, ps.filtra-oggetti

`$_` fuori da un blocco di pipeline è vuota.

```powershell
1..3 | ForEach-Object { $_ * 2 }
'anna', 'marco' | ForEach-Object { $PSItem.ToUpper() }
'anna', 'marco' | Where-Object { $_ -like 'm*' }
```

```uscita
2
4
6
ANNA
MARCO
marco
```

## Filtrare gli oggetti con Where-Object {#filtra-oggetti}
sintassi: Where-Object { condizione }   /   Where-Object Proprietà -eq valore
cosa: Tiene solo gli oggetti che soddisfano la condizione. La forma breve `Proprietà -operatore valore` è adatta ai confronti semplici; il blocco serve per condizioni composte.
cerca: where-object filtrare filtro condizione proprietà seleziona tenere grep where
concetto: lista.filtra
livello: base
prova: esegui
ex: pl:powershell/ps-pipeline-oggetti#1
vedi: ps.oggetto-corrente, ps.metodi-where-foreach

Il `Where-Object` va il più possibile all’inizio della pipeline: meno oggetti attraversano i passi successivi.

```text prepara
file: contatti.csv
nome,cognome,citta
Anna,Bianchi,Roma
Marco,Conti,Milano
Giulia,Amato,Torino
Luca,Ferri,Milano
```

```powershell
$contatti = Import-Csv -Path contatti.csv
$contatti | Where-Object citta -eq 'Roma' | Select-Object -ExpandProperty nome
$contatti | Where-Object { $_.citta -eq 'Milano' -and $_.nome -ne 'Luca' } |
    Select-Object -ExpandProperty nome
```

```uscita
Anna
Marco
```

## Aggiungere una proprietà calcolata {#proprieta-calcolate}
sintassi: Select-Object @{ n = 'Nome'; e = { espressione } }
cosa: In `Select-Object` una hashtable con `n` (nome) ed `e` (espressione) crea una nuova proprietà calcolata a partire dall’oggetto `$_`.
cerca: proprietà calcolata calculated property select-object hashtable name expression colonna nuova
livello: avanzato
prova: esegui
vedi: ps.scegli-colonne

Puoi scrivere per esteso `Name` ed `Expression`. Lo stesso schema funziona con `Sort-Object` e `Group-Object`.

```text prepara
file: contatti.csv
nome,cognome,citta
Anna,Bianchi,Roma
Marco,Conti,Milano
```

```powershell
Import-Csv -Path contatti.csv |
    Select-Object -Property @{ n = 'Completo'; e = { "$($_.nome) $($_.cognome)" } }, citta
```

```uscita
Completo     citta
--------     -----
Anna Bianchi Roma
Marco Conti  Milano
```

## Ottenere solo i valori di una proprietà {#espandi-proprieta}
sintassi: Select-Object -ExpandProperty Proprietà
cosa: `-ExpandProperty` restituisce i valori puri, come stringhe o numeri, invece di oggetti con una sola proprietà.
cerca: expandproperty valori solo colonna estrarre proprietà array pluck select-object
livello: base
prova: esegui
vedi: ps.scegli-colonne, ps.membri

Con PowerShell 3 e successivi `(comando).Proprietà` ottiene lo stesso risultato.

```text prepara
file: contatti.csv
nome,cognome,citta
Anna,Bianchi,Roma
Marco,Conti,Milano
Giulia,Amato,Torino
Luca,Ferri,Milano
```

```powershell
$nomi = Import-Csv -Path contatti.csv | Select-Object -ExpandProperty nome
$nomi.GetType().Name
$nomi -join ', '
```

```uscita
Object[]
Anna, Marco, Giulia, Luca
```

## Usare i metodi Where e ForEach {#metodi-where-foreach}
sintassi: $lista.Where({ condizione })   $lista.ForEach({ azione })
cosa: Gli array hanno i metodi `Where` e `ForEach`, più rapidi dei cmdlet con raccolte già in memoria. `Where` accetta un secondo argomento, come `'First'`, per fermarsi al primo risultato.
cerca: where foreach metodo array first prima trovare veloce raccolta metodi
concetto: lista.trova
livello: avanzato
prova: esegui
vedi: ps.filtra-oggetti, ps.foreach-oggetto

Restituiscono sempre una raccolta, anche con un solo elemento.

```powershell
$numeri = 1..6
$numeri.Where({ $_ % 2 -eq 0 }) -join ','
$numeri.ForEach({ $_ * 10 }) -join ','
$numeri.Where({ $_ -gt 3 }, 'First')
```

```uscita
2,4,6
10,20,30,40,50,60
4
```

## Eseguire un blocco in parallelo {#foreach-parallel}
sintassi: … | ForEach-Object -Parallel { … } -ThrottleLimit n
cosa: Elabora gli elementi in parallelo, ognuno in un proprio runspace. `-ThrottleLimit` fissa quanti ne girano insieme (predefinito 5); le variabili esterne si leggono con `$using:`.
cerca: parallel parallelo thread throttlelimit foreach-object using concorrenza velocizzare
concetto: asincrono.thread
livello: avanzato
da: PowerShell 7
prova: esegui
vedi: ps.start-job, ps.foreach-oggetto

L’ordine dei risultati non è garantito: ordinali alla fine. Conviene solo per lavori lenti, come richieste di rete: avviare ogni runspace ha un costo.

```powershell
1..4 | ForEach-Object -Parallel { $_ * 2 } -ThrottleLimit 4 | Sort-Object
$moltiplicatore = 10
1..3 | ForEach-Object -Parallel { $_ * $using:moltiplicatore } | Sort-Object
```

```uscita
2
4
6
8
10
20
30
```

## Confrontare due raccolte {#compare-object}
sintassi: Compare-Object -ReferenceObject $a -DifferenceObject $b
cosa: Restituisce gli elementi che stanno in una raccolta e non nell’altra. `SideIndicator` vale `<=` per quelli presenti solo nella prima e `=>` solo nella seconda.
cerca: compare-object differenza confrontare liste insiemi sideindicator diff elementi mancanti
concetto: insieme.differenza
livello: avanzato
prova: esegui
vedi: ps.contains-in

Per confrontare il contenuto di due file passa `Get-Content` a entrambi i parametri.

```powershell
$vecchi = 'Anna', 'Marco', 'Giulia'
$nuovi = 'Marco', 'Giulia', 'Luca'
$differenze = Compare-Object -ReferenceObject $vecchi -DifferenceObject $nuovi
($differenze | Where-Object SideIndicator -eq '<=').InputObject
($differenze | Where-Object SideIndicator -eq '=>').InputObject
```

```uscita
Anna
Luca
```

## Trovare l’oggetto con il valore più alto {#massimo-oggetto}
sintassi: Sort-Object -Property proprietà -Descending | Select-Object -First 1
cosa: `Measure-Object -Maximum` restituisce solo il numero; per avere l’intero oggetto che lo contiene ordina in senso decrescente e prendi il primo.
cerca: massimo maggiore più alto max oggetto ordinare primo record trovare
concetto: lista.massimo
livello: medio
prova: esegui
vedi: ps.statistiche, ps.primi-n

Il valore letto da un CSV è testo: convertilo con `[int]` nel blocco di ordinamento.

```text prepara
file: chiamate.csv
contatto,minuti
Anna,12
Marco,4
Anna,7
Giulia,25
```

```powershell
$piuLunga = Import-Csv -Path chiamate.csv |
    Sort-Object -Property { [int]$_.minuti } -Descending |
    Select-Object -First 1
"$($piuLunga.contatto): $($piuLunga.minuti) minuti"
```

```uscita
Giulia: 25 minuti
```

## Ricevere oggetti dalla pipeline in una funzione {#parametro-pipeline}
sintassi: [Parameter(ValueFromPipeline)]  …  process { … }
cosa: Con `ValueFromPipeline` il parametro riceve un elemento alla volta dalla pipeline; il codice che li elabora va nel blocco `process`.
cerca: valuefromPipeline process begin end funzione pipeline input filtro avanzata
livello: avanzato
prova: esegui
vedi: ps.funzione, ps.cmdletbinding

Il blocco `process` gira una volta per elemento; `begin` e `end` una volta sola, prima e dopo.

```powershell
function Get-Doppio {
    param([Parameter(ValueFromPipeline)][int]$Numero)
    process { $Numero * 2 }
}
1..3 | Get-Doppio
```

```uscita
2
4
6
```
