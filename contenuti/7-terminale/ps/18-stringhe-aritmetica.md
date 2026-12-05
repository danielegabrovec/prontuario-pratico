---
argomento: stringhe-aritmetica
titolo: Testi, numeri e date
intro: Interpolazione e formattazione dei testi, metodi .NET di string, funzioni matematiche e date.
---

## Inserire valori in un testo {#interpola}
sintassi: "testo $variabile $($oggetto.Proprietà)"
cosa: Tra virgolette doppie `$nome` viene sostituito con il valore. Per proprietà e espressioni usa `$( )`. Con gli apici singoli il testo resta letterale.
cerca: interpolazione variabile stringa dollaro sottoespressione template format virgolette
concetto: testo.interpola
livello: base
prova: esegui
ex: pl:powershell/ps-variabili-tipi#2
vedi: ps.formato-f, ps.variabile

Il backtick `` ` `` davanti a `$` toglie il significato speciale; dopo una variabile seguita da `:` scrivi `${nome}:`.

```powershell
$nome = 'Anna'
$contatto = [pscustomobject]@{ Nome = 'Marco'; Cognome = 'Conti' }
"Ciao $nome"
"Contatto: $($contatto.Nome) $($contatto.Cognome)"
"Costo: `$5 per $nome"
'Apici singoli: $nome'
```

```uscita
Ciao Anna
Contatto: Marco Conti
Costo: $5 per Anna
Apici singoli: $nome
```

## Formattare un testo con -f {#formato-f}
sintassi: 'modello {0} {1}' -f valore0, valore1
cosa: L’operatore `-f` riempie i segnaposto `{0}`, `{1}`… e li formatta: `{0:D5}` aggiunge zeri, `{0,-8}` allinea a sinistra su otto caratteri.
cerca: format operatore f segnaposto padding allineare zeri string.format printf
concetto: testo.riempi
livello: medio
prova: esegui
vedi: ps.interpola, ps.numero-formatta

I valori dopo `-f` si separano con la virgola; metti l’operatore tra parentesi se lo usi dentro un’espressione più lunga.

```powershell
'{0} ha {1} anni' -f 'Anna', 28
'{0:D5}' -f 42
'[{0,-8}]' -f 'ab'
'[{0,8}]' -f 'ab'
```

```uscita
Anna ha 28 anni
00042
[ab      ]
[      ab]
```

## Maiuscole, minuscole e lunghezza {#maiuscole}
sintassi: testo.ToUpper()   testo.ToLower()   testo.Length
cosa: I metodi .NET della stringa non modificano l’originale: restituiscono un testo nuovo. `Length` conta i caratteri.
cerca: maiuscolo minuscolo upper lower lunghezza length toupper tolower stringa metodi
concetto: testo.maiuscolo
livello: base
prova: esegui
vedi: ps.contiene

Per ignorare le maiuscole in un confronto usa l’operatore `-eq`, che già le ignora.

```powershell
$testo = 'Ciao Mondo'
$testo.Length
$testo.ToUpper()
$testo.ToLower()
```

```uscita
10
CIAO MONDO
ciao mondo
```

## Togliere gli spazi ai bordi {#trim}
sintassi: testo.Trim()   .TrimStart()   .TrimEnd()
cosa: `Trim()` toglie gli spazi all’inizio e alla fine; con un carattere come argomento toglie quello al posto degli spazi.
cerca: trim spazi bordi pulire rimuovere strip whitespace inizio fine
concetto: testo.rimuovi-spazi
livello: base
prova: esegui
vedi: ps.sostituisci-regex

```powershell
"[$('  ciao  '.Trim())]"
"[$('  ciao  '.TrimStart())]"
"[$('  ciao  '.TrimEnd())]"
'--ciao--'.Trim('-')
```

```uscita
[ciao]
[ciao  ]
[  ciao]
ciao
```

## Cercare dentro un testo {#contiene}
sintassi: testo.Contains(x)   .StartsWith(x)   .EndsWith(x)   .IndexOf(x)
cosa: Verificano se un testo contiene, inizia o finisce con un altro, e `IndexOf` restituisce la posizione (da zero), oppure `-1` se manca.
cerca: contains startswith endswith indexof contiene inizia finisce posizione cercare stringa
concetto: testo.contiene
livello: base
prova: esegui
vedi: ps.like, ps.sottostringa

Questi metodi distinguono maiuscole e minuscole; `-like` e `-match` no.

```powershell
$file = 'rubrica_2027.csv'
$file.Contains('2027')
$file.StartsWith('rubrica')
$file.EndsWith('.csv')
$file.IndexOf('_')
```

```uscita
True
True
True
7
```

## Estrarre una parte di un testo {#sottostringa}
sintassi: testo.Substring(inizio, lunghezza)
cosa: Restituisce la parte che parte da `inizio` (contando da zero) e dura `lunghezza` caratteri; senza lunghezza va fino alla fine. Un testo si legge anche come array di caratteri.
cerca: substring sottostringa estrarre parte slice taglia indice caratteri
concetto: testo.sottostringa
livello: base
prova: esegui
vedi: ps.contiene, ps.array-indice

Se `inizio` o la lunghezza superano il testo, `Substring` lancia un errore.

```powershell
$codice = 'ID-2027-ABC'
$codice.Substring(3, 4)
$codice.Substring(8)
$codice[0..1] -join ''
```

```uscita
2027
ABC
ID
```

## Arrotondare e fare calcoli con [math] {#math}
sintassi: [math]::Round(x)   [math]::Floor(x)   [math]::Sqrt(x)
cosa: La classe `[math]` offre `Round`, `Floor`, `Ceiling`, `Abs`, `Sqrt`, `Pow` e le altre funzioni. `Round` arrotonda al pari più vicino: `2.5` diventa `2`.
cerca: math round floor ceiling abs sqrt pow arrotondare radice potenza numeri matematica
concetto: numero.arrotonda
livello: base
prova: esegui
vedi: ps.numero-formatta

Per arrotondare `2.5` a `3` aggiungi `[MidpointRounding]::AwayFromZero`.

```powershell
[math]::Round(7.4)
[math]::Round(2.5)
[math]::Round(2.5, [MidpointRounding]::AwayFromZero)
[math]::Floor(2.9)
[math]::Ceiling(2.1)
[math]::Sqrt(16)
[math]::Pow(2, 10)
```

```uscita
7
2
3
2
3
4
1024
```

## Formattare un numero per una lingua {#numero-formatta}
sintassi: numero.ToString('N2', [cultureinfo]'it-IT')
cosa: Il formato `N2` mette il separatore delle migliaia e due decimali; la cultura decide quali segni usare: in italiano `1.234,50`, in inglese `1,234.50`. `P1` scrive una percentuale.
cerca: formattare numero decimali migliaia virgola punto cultura locale tostring percentuale
concetto: numero.formatta
livello: avanzato
prova: esegui
vedi: ps.formato-f

Senza cultura esplicita il risultato dipende dalle impostazioni del sistema.

```powershell
$numero = 1234.5
$numero.ToString('N2', [System.Globalization.CultureInfo]'it-IT')
$numero.ToString('N2', [System.Globalization.CultureInfo]'en-US')
(0.256).ToString('P1', [System.Globalization.CultureInfo]'en-US')
```

```uscita
1.234,50
1,234.50
25.6%
```

## Generare un numero o una scelta a caso {#casuale}
sintassi: Get-Random -Minimum a -Maximum b   /   Get-Random -InputObject elenco
cosa: `Get-Random` restituisce un intero casuale: il massimo è escluso. Con `-InputObject` sceglie un elemento da un elenco.
cerca: random casuale numero dado scegliere elemento rand sorteggio get-random
concetto: numero.casuale-intervallo
livello: base
prova: esegui
vedi: ps.intervallo

Con `-SetSeed` ottieni sempre la stessa sequenza, utile nei test.

```powershell
$dado = Get-Random -Minimum 1 -Maximum 7
$dado -in 1..6
$scelto = Get-Random -InputObject 'rosso', 'verde', 'blu'
$scelto -in 'rosso', 'verde', 'blu'
```

```uscita
True
True
```

## Leggere la data e l’ora attuali {#adesso}
sintassi: Get-Date   /   Get-Date -Format 'yyyy-MM-dd'
cosa: `Get-Date` restituisce un oggetto `DateTime` con data e ora correnti; con `-Format` ottieni subito un testo.
cerca: data ora adesso oggi now today get-date corrente orologio timestamp
concetto: data.adesso
livello: base
prova: esegui
uscita: varia
vedi: ps.formatta-data

`(Get-Date).Date` restituisce la data a mezzanotte, senza ora.

```powershell
Get-Date -Format 'yyyy-MM-dd HH:mm'
(Get-Date).Year
```

## Scrivere una data in un testo {#formatta-data}
sintassi: data.ToString('yyyy-MM-dd')   /   Get-Date -Date data -Format formato
cosa: I formati usano `yyyy` per l’anno, `MM` per il mese, `dd` per il giorno, `HH` per l’ora e `mm` per i minuti. Con una cultura i nomi di giorni e mesi sono nella lingua scelta.
cerca: formato data tostring format dd mm yyyy giorno mese anno cultura italiano
concetto: data.formatta
livello: base
prova: esegui
vedi: ps.adesso, ps.aggiungi-giorni

`MM` indica il mese e `mm` i minuti: confonderli è un errore comune.

```powershell
$data = [datetime]'2027-06-10 14:30'
$data.ToString('yyyy-MM-dd HH:mm')
Get-Date -Date $data -Format 'dd/MM/yyyy'
$data.ToString('dddd d MMMM yyyy', [System.Globalization.CultureInfo]'it-IT')
```

```uscita
2027-06-10 14:30
10/06/2027
giovedì 10 giugno 2027
```

## Aggiungere giorni a una data {#aggiungi-giorni}
sintassi: data.AddDays(n)   .AddMonths(n)   .AddHours(n)
cosa: I metodi `Add…` restituiscono una data nuova, spostata in avanti o, con un numero negativo, indietro. L’originale non cambia.
cerca: aggiungere giorni mesi ore data adddays addmonths sommare scadenza spostare
concetto: data.aggiungi
livello: base
prova: esegui
vedi: ps.differenza-date

```powershell
$data = [datetime]'2027-06-10'
$data.AddDays(30).ToString('yyyy-MM-dd')
$data.AddMonths(-1).ToString('yyyy-MM-dd')
$data.AddHours(36).ToString('yyyy-MM-dd HH:mm')
```

```uscita
2027-07-10
2027-05-10
2027-06-11 12:00
```

## Calcolare la distanza tra due date {#differenza-date}
sintassi: New-TimeSpan -Start data1 -End data2   /   data2 - data1
cosa: La differenza tra due date è un `TimeSpan`, con le proprietà `Days`, `TotalHours`, `TotalMinutes` e simili.
cerca: differenza date giorni timespan new-timespan intervallo sottrarre tempo trascorso
concetto: data.differenza
livello: base
prova: esegui
vedi: ps.aggiungi-giorni

`Days` è la sola parte intera in giorni, `TotalDays` il totale con la parte decimale.

```powershell
$partenza = [datetime]'2027-06-10'
$arrivo = [datetime]'2027-07-01'
$durata = New-TimeSpan -Start $partenza -End $arrivo
$durata.Days
($arrivo - $partenza).TotalHours
```

```uscita
21
504
```
