---
argomento: condizioni
titolo: Condizioni e confronti
intro: if, switch, gli operatori di confronto e quelli propri di PowerShell 7.
---

## Eseguire codice se una condizione è vera {#se}
sintassi: if (condizione) { … } else { … }
cosa: Esegue il primo blocco se la condizione è vera, altrimenti il blocco `else` (facoltativo). La condizione sta tra parentesi tonde, i blocchi tra graffe.
cerca: if else condizione se altrimenti ramo decisione booleano
concetto: condizione.se-altrimenti
livello: base
prova: esegui
ex: pl:powershell/ps-funzioni-errori#2
vedi: ps.catena, ps.confronto

Le graffe sono sempre obbligatorie, anche per un solo comando.

```powershell
$eta = 20
if ($eta -ge 18) { 'Maggiorenne' } else { 'Minorenne' }
if ($eta -lt 10) { 'Bambino' }
'fine'
```

```uscita
Maggiorenne
fine
```

## Scegliere tra più condizioni {#catena}
sintassi: if (c1) { … } elseif (c2) { … } else { … }
cosa: Controlla le condizioni in ordine e usa il primo blocco la cui condizione è vera; `else` copre tutti gli altri casi.
cerca: elseif else if catena più condizioni scaglioni voto fasce
concetto: condizione.catena
livello: base
prova: esegui
vedi: ps.se, ps.switch

`elseif` si scrive tutto attaccato: `else if` apre un nuovo `if` dentro l’`else`.

```powershell
$voto = 75
if ($voto -ge 90) { 'ottimo' }
elseif ($voto -ge 60) { 'buono' }
else { 'insufficiente' }
```

```uscita
buono
```

## Confrontare due valori {#confronto}
sintassi: -eq  -ne  -gt  -ge  -lt  -le
cosa: PowerShell usa operatori a parole al posto di `==` e `>`. Sui testi ignorano maiuscole e minuscole, a meno di usare la versione con `c`: `-ceq`, `-cne`.
cerca: eq ne gt lt confronto uguale diverso maggiore minore operatori maiuscole
concetto: operatore.confronto
livello: base
prova: esegui
ex: pl:powershell/ps-funzioni-errori#2
vedi: ps.logici

Il tipo dell’operando a sinistra decide il confronto: `'10' -lt '9'` confronta testi, `[int]'10' -lt 9` confronta numeri.

```powershell
5 -eq 5
'Anna' -eq 'anna'
'Anna' -ceq 'anna'
10 -gt 9
'10' -lt '9'
[int]'10' -lt 9
```

```uscita
True
True
False
True
True
False
```

## Combinare condizioni {#logici}
sintassi: -and  -or  -not  -xor   (anche !)
cosa: `-and` richiede che entrambe le condizioni siano vere, `-or` che lo sia almeno una, `-not` (o `!`) inverte, `-xor` che lo sia una sola.
cerca: and or not xor logici booleani combinare condizioni && ||
concetto: operatore.logici
livello: base
prova: esegui
vedi: ps.confronto

Metti ogni confronto tra parentesi: `($a -gt 1) -and ($b -lt 5)`.

```powershell
$eta = 25
$socio = $true
($eta -ge 18) -and $socio
($eta -lt 18) -or $socio
-not $socio
$true -xor $true
```

```uscita
True
True
False
False
```

## Confrontare un testo con un modello {#like}
sintassi: testo -like 'modello*'   /   -notlike
cosa: `-like` accetta i caratteri jolly: `*` per qualsiasi sequenza, `?` per un solo carattere, `[a-c]` per un insieme. Non usa le regex.
cerca: like wildcard jolly asterisco modello glob inizia finisce notlike
livello: base
prova: esegui
vedi: ps.match, ps.switch-wildcard

Come gli altri operatori, `-like` ignora maiuscole e minuscole; la versione sensibile è `-clike`.

```powershell
'rubrica.csv' -like '*.csv'
'rubrica.csv' -like 'ru?rica.*'
'Anna' -notlike 'M*'
```

```uscita
True
True
True
```

## Controllare un testo con una regex {#match}
sintassi: testo -match 'regex'   /   $Matches
cosa: `-match` restituisce `$true` se la regex corrisponde e riempie `$Matches` con la corrispondenza e i gruppi catturati.
cerca: match regex espressione regolare matches gruppi cattura notmatch
concetto: regex.corrisponde
livello: medio
prova: esegui
ex: pl:powershell/ps-ref-dati-parametri#5
vedi: ps.cerca-gruppi, ps.sostituisci-regex

`$Matches` conserva il risultato dell’ultimo successo: leggilo solo dopo aver controllato che `-match` sia vero. Su un array `-match` filtra gli elementi.

```powershell
'ID-42' -match '^ID-(\d+)$'
$Matches[1]
'abc' -match '^\d+$'
```

```uscita
True
42
False
```

## Verificare se una lista contiene un valore {#contains-in}
sintassi: lista -contains valore   /   valore -in lista
cosa: `-contains` e `-in` controllano l’appartenenza a una lista; cambia solo l’ordine degli operandi. Il confronto è sull’elemento intero, non su una parte.
cerca: contains in notin appartenenza lista elemento presente includes
concetto: lista.contiene
livello: base
prova: esegui
vedi: ps.like

Non confondere `-contains` con `-like '*x*'`: il primo non cerca dentro il testo degli elementi.

```powershell
$nomi = 'Anna', 'Marco', 'Giulia'
$nomi -contains 'Marco'
'Luca' -in $nomi
$nomi -notcontains 'Luca'
```

```uscita
True
False
True
```

## Scegliere in base a un valore {#switch}
sintassi: switch (valore) { caso { … } default { … } }
cosa: Confronta il valore con ogni caso ed esegue il blocco corrispondente. `default` copre i valori non previsti.
cerca: switch case default scelta valore multiplo select
concetto: condizione.switch
livello: base
prova: esegui
vedi: ps.catena, ps.switch-wildcard

A differenza di altri linguaggi non si ferma al primo caso trovato: aggiungi `break` se vuoi uscire subito.

```powershell
$giorno = 3
switch ($giorno) {
    1 { 'lunedì' }
    2 { 'martedì' }
    3 { 'mercoledì' }
    default { 'altro' }
}
```

```uscita
mercoledì
```

## Usare switch con wildcard o regex {#switch-wildcard}
sintassi: switch -Wildcard (valore) { 'modello' { … } }
cosa: Con `-Wildcard` i casi sono modelli come `*.txt`; con `-Regex` sono espressioni regolari. Anche `-CaseSensitive` distingue le maiuscole.
cerca: switch wildcard regex modello estensione pattern casi corrispondenza
concetto: condizione.pattern-matching
livello: avanzato
prova: esegui
vedi: ps.switch, ps.like

```powershell
foreach ($file in 'foto.jpg', 'note.txt', 'dati.csv') {
    switch -Wildcard ($file) {
        '*.jpg' { "${file}: immagine" }
        '*.txt' { "${file}: testo" }
        default { "${file}: altro" }
    }
}
```

```uscita
foto.jpg: immagine
note.txt: testo
dati.csv: altro
```

## Scegliere un valore in una riga {#ternario}
sintassi: condizione ? valoreSeVero : valoreSeFalso
cosa: L’operatore ternario sceglie tra due valori senza scrivere un `if` completo.
cerca: ternario operatore condizionale punto interrogativo inline se
concetto: operatore.ternario
livello: medio
da: PowerShell 7
prova: esegui
vedi: ps.se

Non esiste in Windows PowerShell 5.1.

```powershell
$eta = 20
$stato = $eta -ge 18 ? 'maggiorenne' : 'minorenne'
$stato
```

```uscita
maggiorenne
```

## Usare un valore di riserva {#valore-riserva}
sintassi: valore ?? riserva   /   $variabile ??= riserva
cosa: `??` restituisce il valore a sinistra se non è `$null`, altrimenti quello a destra; `??=` assegna il valore solo quando la variabile è `$null`.
cerca: null coalescing predefinito default riserva operatore doppio punto interrogativo
concetto: variabile.valore-riserva
livello: medio
da: PowerShell 7
prova: esegui
vedi: ps.controlla-nullo

Una stringa vuota non è `$null`: `'' ?? 'x'` restituisce la stringa vuota.

```powershell
$citta = $null
$citta ?? 'sconosciuta'
$citta ??= 'Roma'
$citta
$nome = 'Anna'
$nome ?? 'sconosciuto'
```

```uscita
sconosciuta
Roma
Anna
```

## Verificare che tutti rispettino una regola {#tutti-qualcuno}
sintassi: (lista | Where-Object { condizione }).Count -eq 0
cosa: PowerShell non ha `all` e `any`: filtra con `Where-Object` e controlla quanti elementi restano. Zero scartati significa che tutti rispettano la regola.
cerca: all any tutti almeno uno every some verificare regola elenco count
concetto: condizione.tutti
livello: medio
prova: esegui
vedi: ps.contains-in, ps.filtra-oggetti

Il `.Count` funziona anche con un solo risultato o con nessuno: PowerShell lo tratta come array.

```powershell
$voti = 18, 24, 30, 27
($voti | Where-Object { $_ -lt 18 }).Count -eq 0
($voti | Where-Object { $_ -ge 30 }).Count -gt 0
```

```uscita
True
True
```
