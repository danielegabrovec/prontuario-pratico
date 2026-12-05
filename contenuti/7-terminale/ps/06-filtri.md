---
argomento: filtri
titolo: Ordinare, raggruppare, trasformare
intro: Sort-Object, Group-Object, Measure-Object, Format-Table, gli operatori sui testi e la conversione da e verso CSV e JSON.
---

## Ordinare le righe di un testo {#ordina-righe}
sintassi: Get-Content file | Sort-Object
cosa: Ordina i valori in ordine alfabetico senza distinguere maiuscole e minuscole. Con `-Descending` l’ordine si inverte.
cerca: sort ordinare alfabetico righe crescente decrescente descending
concetto: shell.ordina-righe
livello: base
prova: esegui
ex: pl:powershell/ps-pipeline-oggetti#2
vedi: ps.ordina-proprieta

Per ordinare i numeri come numeri converti prima il testo: `Sort-Object { [int]$_ }`.

```text prepara
file: nomi.txt
Marco
Anna
Luca
Giulia
```

```powershell
Get-Content -Path nomi.txt | Sort-Object
```

```uscita
Anna
Giulia
Luca
Marco
```

## Ordinare gli oggetti per una o più proprietà {#ordina-proprieta}
sintassi: Sort-Object -Property proprietà1, proprietà2
cosa: Ordina per la prima proprietà e, a parità, per la seconda. Per un ordine diverso su ogni proprietà usa una hashtable con `Expression` e `Descending`.
cerca: sort-object property ordinare per colonna più criteri tabella oggetti
concetto: lista.ordina-per
livello: base
prova: esegui
vedi: ps.ordina-righe, ps.scegli-colonne

```text prepara
file: contatti.csv
nome,cognome,citta
Anna,Bianchi,Roma
Marco,Conti,Milano
Giulia,Amato,Torino
Luca,Ferri,Milano
```

```powershell
Import-Csv -Path contatti.csv |
    Sort-Object -Property citta, nome |
    ForEach-Object { "$($_.citta) $($_.nome)" }
```

```uscita
Milano Luca
Milano Marco
Roma Anna
Torino Giulia
```

## Togliere i doppioni {#unici}
sintassi: Sort-Object -Unique   /   Select-Object -Unique
cosa: `Sort-Object -Unique` ordina e tiene un solo elemento per ogni valore; `Select-Object -Unique` mantiene l’ordine originale.
cerca: unique distinct doppioni duplicati uniq elementi ripetuti
concetto: lista.unici
livello: base
prova: esegui
vedi: ps.conta-occorrenze

`Select-Object -Unique` distingue maiuscole e minuscole, `Sort-Object -Unique` no.

```powershell
'Roma', 'Milano', 'Roma', 'Torino', 'Milano' | Sort-Object -Unique
'Roma', 'Milano', 'Roma', 'Torino', 'Milano' | Select-Object -Unique
```

```uscita
Milano
Roma
Torino
Roma
Milano
Torino
```

## Prendere i primi, gli ultimi o saltarne alcuni {#primi-n}
sintassi: Select-Object -First n -Last n -Skip n
cosa: Tiene solo i primi `n` elementi della pipeline, gli ultimi `n`, oppure salta i primi `n`. `-First` interrompe la pipeline appena ha abbastanza elementi.
cerca: first last skip head tail primi ultimi saltare limit select-object
livello: base
prova: esegui
vedi: ps.prime-righe

```powershell
(1..10 | Select-Object -First 3) -join ','
(1..10 | Select-Object -Last 2) -join ','
(1..10 | Select-Object -Skip 2 -First 3) -join ','
```

```uscita
1,2,3
9,10
3,4,5
```

## Scegliere le colonne {#scegli-colonne}
sintassi: Select-Object -Property proprietà1, proprietà2
cosa: Crea nuovi oggetti con solo le proprietà indicate. Le altre colonne spariscono dal risultato.
cerca: colonne campi select-object property cut awk proprietà scegliere
concetto: shell.colonna
livello: base
prova: esegui
ex: pl:powershell/ps-pipeline-oggetti#2
vedi: ps.espandi-proprieta, ps.format-table

```text prepara
file: contatti.csv
nome,cognome,citta
Anna,Bianchi,Roma
Marco,Conti,Milano
Giulia,Amato,Torino
```

```powershell
Import-Csv -Path contatti.csv |
    Select-Object -Property nome, citta
```

```uscita
nome   citta
----   -----
Anna   Roma
Marco  Milano
Giulia Torino
```

## Raggruppare per una proprietà {#raggruppa}
sintassi: Group-Object -Property proprietà
cosa: Raggruppa gli oggetti con lo stesso valore. Ogni gruppo ha `Name` (il valore), `Count` (quanti) e `Group` (gli elementi).
cerca: group by raggruppare gruppo count name group-object categoria
concetto: lista.raggruppa
livello: base
prova: esegui
ex: pl:powershell/ps-ref-dati-parametri#3
vedi: ps.conta-occorrenze

L’ordine dei gruppi non è garantito: se serve, aggiungi `Sort-Object -Property Name`.

```text prepara
file: contatti.csv
nome,gruppo
Anna,Famiglia
Marco,Lavoro
Giulia,Amici
Luca,Lavoro
Paolo,Famiglia
```

```powershell
Import-Csv -Path contatti.csv |
    Group-Object -Property gruppo |
    ForEach-Object { "$($_.Name): " + ($_.Group.nome -join ', ') }
```

```uscita
Amici: Giulia
Famiglia: Anna, Paolo
Lavoro: Marco, Luca
```

## Contare le occorrenze di ogni valore {#conta-occorrenze}
sintassi: Group-Object | Sort-Object -Property Count -Descending
cosa: Raggruppa i valori uguali e usa `Count` per sapere quante volte compaiono; poi ordina dal più frequente.
cerca: frequenza contare occorrenze uniq -c histogram group-object count
concetto: mappa.conta
livello: base
prova: esegui
ex: pl:powershell/ps-ref-dati-parametri#3
vedi: ps.raggruppa, ps.unici

`-NoElement` risparmia memoria: tiene soltanto `Name` e `Count`.

```powershell
'rosso', 'blu', 'rosso', 'verde', 'rosso', 'blu' |
    Group-Object |
    Sort-Object -Property Count -Descending |
    ForEach-Object { "$($_.Name) $($_.Count)" }
```

```uscita
rosso 3
blu 2
verde 1
```

## Sommare una proprietà {#somma-proprieta}
sintassi: Measure-Object -Property proprietà -Sum
cosa: Somma i valori di una proprietà numerica. I valori letti da un CSV sono testo, ma `Measure-Object` li converte da solo.
cerca: sum somma totale measure-object colonna numeri addizione
concetto: lista.somma
livello: base
prova: esegui
ex: pl:powershell/ps-ref-dati-parametri#4
vedi: ps.statistiche, ps.importa-csv

```text prepara
file: chiamate.csv
contatto,minuti
Anna,12
Marco,4
Anna,7
Giulia,25
```

```powershell
Import-Csv -Path chiamate.csv |
    Measure-Object -Property minuti -Sum |
    Select-Object -ExpandProperty Sum
```

```uscita
48
```

## Media, minimo e massimo {#statistiche}
sintassi: Measure-Object -Property proprietà -Average -Minimum -Maximum
cosa: Calcola in un colpo solo media, valore più piccolo e più grande; il risultato ha le proprietà `Average`, `Minimum` e `Maximum`.
cerca: average media minimo massimo min max statistiche measure-object
concetto: numero.media
livello: base
prova: esegui
ex: pl:powershell/ps-ref-dati-parametri#4
vedi: ps.somma-proprieta

Con più opzioni insieme il costo non cambia: i dati si scorrono una volta sola.

```text prepara
file: chiamate.csv
contatto,minuti
Anna,12
Marco,4
Anna,7
Giulia,25
```

```powershell
$m = Import-Csv -Path chiamate.csv |
    Measure-Object -Property minuti -Average -Minimum -Maximum
"media $($m.Average), minimo $($m.Minimum), massimo $($m.Maximum)"
```

```uscita
media 12, minimo 4, massimo 25
```

## Mostrare i risultati in tabella {#format-table}
sintassi: Format-Table -Property proprietà1, proprietà2 -AutoSize
cosa: Disegna gli oggetti come tabella di testo, con le colonne che scegli. Serve solo per la visualizzazione.
cerca: ft tabella colonne format-table autosize wrap mostrare schermo
livello: base
prova: esegui
vedi: ps.format-list, ps.scegli-colonne

Metti `Format-Table` sempre alla fine della pipeline: produce oggetti di formattazione che gli altri cmdlet non capiscono.

```text prepara
file: chiamate.csv
contatto,minuti
Anna,12
Marco,4
```

```powershell
Import-Csv -Path chiamate.csv |
    Format-Table -Property contatto, minuti -AutoSize
```

```uscita
contatto minuti
-------- ------
Anna     12
Marco    4
```

## Mostrare tutte le proprietà come elenco {#format-list}
sintassi: Format-List -Property *
cosa: Scrive una riga per proprietà, nella forma `nome : valore`. È comodo quando gli oggetti hanno molte colonne.
cerca: fl elenco proprietà tutte format-list dettagli oggetto scheda
livello: base
prova: esegui
vedi: ps.format-table, ps.membri

```text prepara
file: contatti.csv
nome,cognome,citta
Anna,Bianchi,Roma
```

```powershell
Import-Csv -Path contatti.csv | Format-List
```

```uscita
nome    : Anna
cognome : Bianchi
citta   : Roma
```

## Sostituire un testo {#sostituisci}
sintassi: testo -replace 'modello', 'sostituto'
cosa: `-replace` cerca con una regex, ignora maiuscole e minuscole e sostituisce tutte le occorrenze. Il metodo `.Replace()` invece è letterale e sensibile alle maiuscole.
cerca: replace sostituire cambiare testo sed stringa operatore
concetto: testo.sostituisci
livello: base
prova: esegui
vedi: ps.sostituisci-regex

Per cercare un punto con `-replace` scrivi `\.`: da solo il punto vale «qualsiasi carattere».

```powershell
'Ciao mondo, ciao a tutti' -replace 'ciao', 'addio'
'a.b.c' -replace '\.', '-'
'a.b.c'.Replace('.', '-')
```

```uscita
addio mondo, addio a tutti
a-b-c
a-b-c
```

## Sostituire con una regex e i gruppi {#sostituisci-regex}
sintassi: testo -replace '(gruppo1)(gruppo2)', '$2$1'
cosa: Nel sostituto `$1`, `$2`… richiamano i gruppi catturati. Usa gli apici singoli, altrimenti PowerShell espande `$1` prima.
cerca: regex gruppi backreference riordinare data formato replace cattura
concetto: regex.sostituisci
livello: avanzato
prova: esegui
ex: pl:powershell/ps-ref-dati-parametri#5
vedi: ps.sostituisci

Con gli apici doppi `$1` diventa una variabile vuota e il risultato è sbagliato senza alcun errore.

```powershell
'2027-06-10' -replace '(\d+)-(\d+)-(\d+)', '$3/$2/$1'
('  troppi   spazi  ' -replace '\s+', ' ').Trim()
```

```uscita
10/06/2027
troppi spazi
```

## Dividere un testo in parti {#dividi}
sintassi: testo -split 'separatore'
cosa: Spezza un testo e restituisce un array. Il separatore è una regex: `'\s+'` divide sugli spazi, anche multipli.
cerca: split dividere separatore virgola spazi array token explode
concetto: testo.dividi
livello: base
prova: esegui
vedi: ps.unisci

Per un separatore letterale, senza regex, usa il metodo `'a,b'.Split(',')`.

```powershell
$parti = 'Anna,Marco,Giulia' -split ','
$parti.Count
$parti[1]
'uno   due tre' -split '\s+'
```

```uscita
3
Marco
uno
due
tre
```

## Unire gli elementi con un separatore {#unisci}
sintassi: array -join 'separatore'
cosa: Concatena gli elementi di un array in un solo testo, mettendo il separatore tra uno e l’altro.
cerca: join unire concatenare array separatore virgola implode testo
concetto: testo.unisci-lista
livello: base
prova: esegui
vedi: ps.dividi

Per unire senza separatore usa `-join ''`.

```powershell
'Anna', 'Marco', 'Giulia' -join ', '
-join ('a', 'b', 'c')
```

```uscita
Anna, Marco, Giulia
abc
```

## Leggere un CSV {#importa-csv}
sintassi: Import-Csv -Path file.csv
cosa: Legge un CSV e crea un oggetto per riga, con le proprietà prese dall’intestazione. Tutti i valori sono testo.
cerca: csv leggere importare tabella righe intestazione import-csv
concetto: formato.csv-leggi
livello: base
prova: esegui
ex: pl:powershell/ps-ref-dati-parametri#1
vedi: ps.esporta-csv, ps.csv-delimitatore

Converti i numeri quando serve: `[int]$riga.minuti`.

```text prepara
file: chiamate.csv
contatto,minuti
Anna,12
Marco,4
Anna,7
Giulia,25
```

```powershell
$righe = Import-Csv -Path chiamate.csv
$righe.Count
$righe[0].contatto
$righe[0].minuti.GetType().Name
[int]$righe[0].minuti + 1
```

```uscita
4
Anna
String
13
```

## Scrivere un CSV {#esporta-csv}
sintassi: Export-Csv -Path file.csv -UseQuotes AsNeeded
cosa: Salva gli oggetti come CSV: una riga di intestazione con i nomi delle proprietà e poi una riga per oggetto.
cerca: csv scrivere esportare salvare tabella export-csv virgolette
concetto: formato.csv-scrivi
livello: base
prova: esegui
ex: pl:powershell/ps-ref-dati-parametri#2
vedi: ps.importa-csv

Senza `-UseQuotes AsNeeded` PowerShell 7 mette tra virgolette ogni valore. In Windows PowerShell 5.1 il parametro non esiste: ogni valore resta tra virgolette e va aggiunto `-NoTypeInformation`.

```powershell
$contatti = @(
    [pscustomobject]@{ nome = 'Anna'; citta = 'Roma' }
    [pscustomobject]@{ nome = 'Marco'; citta = 'Milano' }
)
$contatti | Export-Csv -Path export.csv -UseQuotes AsNeeded
Get-Content -Path export.csv
```

```uscita
nome,citta
Anna,Roma
Marco,Milano
```

## Leggere un CSV con un altro separatore {#csv-delimitatore}
sintassi: Import-Csv -Path file.csv -Delimiter ';'
cosa: I file CSV esportati da Excel in italiano usano spesso il punto e virgola. `-Delimiter` indica il separatore, sia in lettura sia in scrittura.
cerca: punto e virgola separatore delimiter excel csv semicolon tab
livello: base
prova: esegui
ex: pl:powershell/ps-ref-dati-parametri#1
vedi: ps.importa-csv

Per i file senza intestazione usa `-Header 'nome','citta'`.

```text prepara
file: rubrica.csv
nome;citta
Anna;Roma
Marco;Milano
```

```powershell
Import-Csv -Path rubrica.csv -Delimiter ';' |
    ForEach-Object { "$($_.nome) abita a $($_.citta)" }
```

```uscita
Anna abita a Roma
Marco abita a Milano
```

## Leggere un testo JSON {#da-json}
sintassi: testo | ConvertFrom-Json
cosa: Trasforma un testo JSON in oggetti: i campi diventano proprietà, gli array diventano array, i numeri restano numeri.
cerca: json parse leggere convertfrom-json oggetto deserializzare
concetto: json.da-testo
livello: base
prova: esegui
ex: pl:powershell/ps-pipeline-oggetti#4
vedi: ps.in-json, ps.json-campo

Con `-AsHashtable` (da PowerShell 6) ottieni una hashtable al posto di un oggetto.

```powershell
$testo = '{"nome": "Anna", "eta": 28, "lingue": ["it", "en"]}'
$dati = $testo | ConvertFrom-Json
$dati.nome
$dati.eta + 1
$dati.lingue.Count
```

```uscita
Anna
29
2
```

## Convertire oggetti in JSON {#in-json}
sintassi: oggetto | ConvertTo-Json -Depth n -Compress
cosa: Produce il testo JSON. `-Depth` fissa quanti livelli di annidamento includere (predefinito 2), `-Compress` toglie spazi e ritorni a capo.
cerca: json serializzare converto-json depth compress stringify testo
concetto: json.in-testo
livello: base
prova: esegui
ex: pl:powershell/ps-pipeline-oggetti#4
vedi: ps.da-json

Con `-Depth` troppo basso gli oggetti più interni vengono troncati e scritti come testo: alza il valore per i dati annidati.

```powershell
$utente = [ordered]@{
    nome = 'Anna'
    lingue = @('it', 'en')
    indirizzo = @{ citta = 'Roma' }
}
$utente | ConvertTo-Json -Depth 5 -Compress
```

```uscita
{"nome":"Anna","lingue":["it","en"],"indirizzo":{"citta":"Roma"}}
```

## Leggere un campo annidato di un JSON {#json-campo}
sintassi: $dati.livello1.livello2[indice].campo
cosa: Dopo `ConvertFrom-Json` scendi nella struttura con il punto; gli array si leggono con l’indice. Su un array, il punto raccoglie il campo di ogni elemento.
cerca: json annidato campo percorso proprietà nested array indice
concetto: json.leggi-campo
livello: medio
prova: esegui
vedi: ps.da-json

```powershell
$dati = '{"ordine": {"cliente": {"nome": "Anna"}, "righe": [{"prodotto": "libro", "qta": 2}]}}' |
    ConvertFrom-Json
$dati.ordine.cliente.nome
$dati.ordine.righe[0].prodotto
$dati.ordine.righe.qta
```

```uscita
Anna
libro
2
```

## Salvare e rileggere un file JSON {#file-json}
sintassi: Get-Content -Raw file.json | ConvertFrom-Json
cosa: Per scrivere converti con `ConvertTo-Json` e salva con `Set-Content`; per leggere usa `-Raw`, così il file arriva come un solo testo.
cerca: json file leggere scrivere salvare config configurazione get-content raw
concetto: file.leggi-json
livello: base
prova: esegui
vedi: ps.da-json, ps.in-json

Senza `-Raw` il JSON arriva riga per riga e `ConvertFrom-Json` può fallire.

```powershell
$config = [ordered]@{ tema = 'scuro'; porta = 8080 }
$config | ConvertTo-Json | Set-Content -Path config.json
$letto = Get-Content -Path config.json -Raw | ConvertFrom-Json
$letto.tema
$letto.porta
```

```uscita
scuro
8080
```
