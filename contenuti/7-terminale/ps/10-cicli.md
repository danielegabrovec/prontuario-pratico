---
argomento: cicli
titolo: Cicli
intro: foreach, for, while, do e ForEach-Object, con break e continue.
---

## Scorrere gli elementi di una raccolta {#per-ogni}
sintassi: foreach ($elemento in $raccolta) { … }
cosa: Esegue il blocco una volta per ogni elemento, con l’elemento corrente nella variabile indicata.
cerca: foreach for each ciclo scorrere elementi array lista iterare
concetto: ciclo.per-ogni
livello: base
prova: esegui
ex: pl:powershell/ps-funzioni-errori#3
vedi: ps.foreach-oggetto, ps.per-indice

L’istruzione `foreach` è diversa dal cmdlet `ForEach-Object`: la prima carica tutta la raccolta, il secondo lavora un elemento alla volta nella pipeline.

```powershell
$nomi = 'Anna', 'Marco', 'Giulia'
foreach ($nome in $nomi) {
    "Ciao $nome"
}
```

```uscita
Ciao Anna
Ciao Marco
Ciao Giulia
```

## Ripetere un numero di volte {#for}
sintassi: for ($i = 0; $i -lt $n; $i++) { … }
cosa: Il ciclo `for` ha tre parti: partenza, condizione di continuazione e passo. Il blocco gira finché la condizione è vera.
cerca: for contatore ripetere n volte incremento indice classico
concetto: ciclo.per
livello: base
prova: esegui
vedi: ps.intervallo, ps.while

```powershell
for ($i = 1; $i -le 3; $i++) {
    "giro $i"
}
```

```uscita
giro 1
giro 2
giro 3
```

## Scorrere con l’indice {#per-indice}
sintassi: for ($i = 0; $i -lt $lista.Count; $i++) { $lista[$i] }
cosa: Quando ti serve la posizione dell’elemento oltre al valore, scorri gli indici da `0` a `Count - 1`.
cerca: indice posizione enumerate numerare elementi array for index
concetto: ciclo.per-indice
livello: base
prova: esegui
vedi: ps.per-ogni, ps.for

```powershell
$nomi = 'Anna', 'Marco', 'Giulia'
for ($i = 0; $i -lt $nomi.Count; $i++) {
    "$($i + 1). $($nomi[$i])"
}
```

```uscita
1. Anna
2. Marco
3. Giulia
```

## Generare una sequenza di numeri {#intervallo}
sintassi: inizio..fine
cosa: L’operatore `..` produce tutti i numeri interi da un estremo all’altro, anche in ordine decrescente.
cerca: range intervallo sequenza numeri punto punto da a 1..10
concetto: ciclo.intervallo
livello: base
prova: esegui
ex: pl:powershell/ps-pipeline-oggetti#3
vedi: ps.for, ps.foreach-oggetto

Gli estremi sono entrambi inclusi. `'a'..'e'` genera le lettere da PowerShell 6 in poi.

```powershell
1..5 -join ','
5..1 -join ','
(1..10 | Where-Object { $_ % 3 -eq 0 }) -join ','
```

```uscita
1,2,3,4,5
5,4,3,2,1
3,6,9
```

## Elaborare ogni elemento nella pipeline {#foreach-oggetto}
sintassi: … | ForEach-Object { $_ … }
cosa: Esegue un blocco per ogni oggetto che arriva dalla pipeline; l’oggetto corrente è `$_`. Se il blocco produce valori, diventano l’output.
cerca: foreach-object pipeline trasformare ogni elemento map alias percento
concetto: lista.trasforma
livello: base
prova: esegui
ex: pl:powershell/ps-pipeline-oggetti#3
vedi: ps.per-ogni, ps.oggetto-corrente

Per leggere una sola proprietà puoi abbreviare: `ForEach-Object Name`.

```powershell
1..3 | ForEach-Object { $_ * 2 }
'anna', 'marco' | ForEach-Object { $_.ToUpper() }
```

```uscita
2
4
6
ANNA
MARCO
```

## Ripetere finché una condizione è vera {#while}
sintassi: while (condizione) { … }
cosa: Controlla la condizione prima di ogni giro: se è falsa fin dall’inizio, il blocco non gira mai.
cerca: while finché ripetere condizione ciclo conto alla rovescia
concetto: ciclo.finche
livello: base
prova: esegui
vedi: ps.do-until, ps.break

Se la condizione non cambia mai, il ciclo non finisce: ferma con Ctrl+C.

```powershell
$conto = 3
while ($conto -gt 0) {
    "mancano $conto"
    $conto--
}
```

```uscita
mancano 3
mancano 2
mancano 1
```

## Ripetere almeno una volta {#do-until}
sintassi: do { … } until (condizione)   /   do { … } while (condizione)
cosa: Il blocco gira una volta prima del controllo. `until` ripete finché la condizione è falsa, `while` finché è vera.
cerca: do while until almeno una volta ripeti ciclo post condizione
concetto: ciclo.fai-finche
livello: base
prova: esegui
vedi: ps.while

```powershell
$n = 10
do {
    $n++
    "n = $n"
} until ($n -ge 12)
```

```uscita
n = 11
n = 12
```

## Uscire da un ciclo {#break}
sintassi: break
cosa: `break` termina subito il ciclo in cui si trova e il programma prosegue dopo di esso.
cerca: break uscire interrompere ciclo fermare stop foreach while
concetto: ciclo.interrompi
livello: base
prova: esegui
vedi: ps.continue

Dentro `ForEach-Object` non usare `break`: esce dall’intero script. Per saltare un elemento usa `return`.

```powershell
foreach ($numero in 1..10) {
    if ($numero -gt 3) { break }
    $numero
}
```

```uscita
1
2
3
```

## Saltare al giro successivo {#continue}
sintassi: continue
cosa: `continue` salta il resto del blocco e passa all’elemento seguente.
cerca: continue saltare iterazione successiva skip ciclo pari dispari
concetto: ciclo.continua
livello: base
prova: esegui
vedi: ps.break

```powershell
foreach ($numero in 1..6) {
    if ($numero % 2 -eq 0) { continue }
    $numero
}
```

```uscita
1
3
5
```

## Fermare lo script per un po’ {#pausa}
sintassi: Start-Sleep -Seconds n   /   Start-Sleep -Milliseconds n
cosa: Sospende lo script per il tempo indicato; serve per aspettare tra un tentativo e il successivo.
cerca: sleep pausa attesa ritardo delay wait secondi millisecondi
concetto: data.pausa
livello: base
prova: esegui
vedi: ps.while

```powershell
'attendo...'
Start-Sleep -Milliseconds 200
'fatto'
```

```uscita
attendo...
fatto
```
