---
argomento: processi
titolo: Processi, job e programmi esterni
intro: Avviare programmi, leggerne output e codice di uscita, lavorare in background e misurare il tempo.
---

## Avviare un programma e aspettarlo {#start-process}
sintassi: Start-Process -FilePath programma -ArgumentList argomenti -Wait -PassThru
cosa: Avvia un programma in un nuovo processo. Con `-Wait` aspetta che finisca, con `-PassThru` restituisce l’oggetto del processo, da cui leggi `ExitCode`.
cerca: start-process avviare lanciare programma processo wait passthru exitcode apri
livello: medio
prova: esegui
vedi: ps.operatore-chiamata, ps.stop-process

`Start-Process` non cattura l’output del programma: per leggerlo usa l’operatore `&`.

```powershell
$processo = Start-Process -FilePath pwsh -ArgumentList '-NoProfile', '-Command', 'exit 3' -Wait -PassThru -NoNewWindow
$processo.ExitCode
```

```uscita
3
```

## Eseguire un comando esterno {#operatore-chiamata}
sintassi: & programma argomenti
cosa: L’operatore di chiamata `&` esegue il programma o lo script indicato, anche quando il nome è in una variabile o ha spazi nel percorso.
cerca: ampersand chiamata eseguire comando esterno programma exe percorso variabile spazi
concetto: processo.esegui-comando
livello: base
prova: esegui
vedi: ps.cattura-output, ps.lastexitcode

Se il percorso contiene spazi scrivilo tra apici e premetti `&`: senza l’operatore diventa soltanto un testo.

```powershell
$programma = 'pwsh'
& $programma -NoProfile -Command 'Write-Output "dal programma"'
& pwsh -NoProfile -Command '1 + 2'
```

```uscita
dal programma
3
```

## Catturare l’output di un comando esterno {#cattura-output}
sintassi: $risultato = programma argomenti
cosa: Assegnando il comando a una variabile ottieni ciò che il programma stampa: un array con una riga per elemento, o un testo solo se la riga è una.
cerca: catturare output stdout variabile comando esterno backtick sostituzione risultato
concetto: processo.cattura-output
livello: base
prova: esegui
vedi: ps.operatore-chiamata

Gli errori del programma (stderr) non finiscono nella variabile: uniscili con `2>&1`.

```powershell
$righe = pwsh -NoProfile -Command "'uno'; 'due'"
$righe.Count
$righe[1]
```

```uscita
2
due
```

## Leggere il codice di uscita di un programma {#lastexitcode}
sintassi: $LASTEXITCODE
cosa: Dopo un programma esterno, `$LASTEXITCODE` contiene il suo codice di uscita: `0` vuol dire successo, qualsiasi altro valore un errore.
cerca: exit code codice uscita lastexitcode errore programma status returncode errorlevel
concetto: shell.ultimo-esito
livello: base
prova: esegui
ex: pl:powershell/ps-funzioni-errori#5
vedi: ps.pipeline-chain, ps.esci-script

`$LASTEXITCODE` si legge subito dopo il comando: il successivo programma lo sovrascrive.

```powershell
pwsh -NoProfile -Command 'exit 2'
$LASTEXITCODE
pwsh -NoProfile -Command 'exit 0'
$LASTEXITCODE
```

```uscita
2
0
```

## Terminare uno script con un codice {#esci-script}
sintassi: exit codice
cosa: `exit` ferma lo script e imposta il codice di uscita del processo. Chi lancia lo script lo legge con `$LASTEXITCODE`.
cerca: exit uscire terminare script codice errore return status fine programma
concetto: processo.esci
livello: base
prova: esegui
vedi: ps.lastexitcode

Dentro una funzione `exit` chiude l’intero script, non solo la funzione: per tornare al chiamante usa `return`.

```powershell prepara
Set-Content -Path controllo.ps1 -Value @'
'controllo in corso'
exit 5
'non arrivo qui'
'@
```

```powershell
pwsh -NoProfile -File ./controllo.ps1
$LASTEXITCODE
```

```uscita
controllo in corso
5
```

## Eseguire un comando solo se il precedente riesce {#pipeline-chain}
sintassi: comando1 && comando2   /   comando1 || comando2
cosa: In PowerShell 7 `&&` esegue il secondo comando solo se il primo riesce, `||` solo se fallisce. Il successo è `$?`, vero quando l’ultimo comando è andato a buon fine.
cerca: and or && || concatenare comandi condizionale successo fallimento catena
concetto: shell.concatena-esito
livello: avanzato
da: PowerShell 7
prova: esegui
vedi: ps.lastexitcode

Non esistono in Windows PowerShell 5.1.

```powershell
pwsh -NoProfile -Command 'exit 0' && 'primo riuscito'
pwsh -NoProfile -Command 'exit 1' || 'secondo fallito'
```

```uscita
primo riuscito
secondo fallito
```

## Elencare i processi {#get-process}
sintassi: Get-Process -Name nome   /   Get-Process -Id numero
cosa: Restituisce oggetti con nome, identificatore (`Id`), memoria e altre proprietà. La variabile `$PID` contiene l’identificatore del processo PowerShell corrente.
cerca: ps process processi elenco id pid memoria cpu get-process task manager
concetto: shell.processi
livello: base
prova: esegui
ex: pl:powershell/ps-script-debug#2
vedi: ps.stop-process

Alcune proprietà, come `CPU`, possono essere vuote per i processi di sistema a cui non hai accesso.

```powershell
(Get-Process -Id $PID).ProcessName
(Get-Process | Measure-Object).Count -gt 0
```

```uscita
pwsh
True
```

## Terminare un processo {#stop-process}
sintassi: Stop-Process -Id numero   /   Stop-Process -Name nome
cosa: Chiude il processo indicato. Con il nome termina tutti i processi con quel nome; l’identificatore è più preciso.
cerca: kill terminare chiudere fermare processo stop-process taskkill id nome
concetto: shell.termina
livello: base
prova: esegui
vedi: ps.get-process, ps.start-process

Prova prima con `-WhatIf`: terminare il processo sbagliato fa perdere lavoro non salvato.

```powershell
$processo = Start-Process -FilePath pwsh -ArgumentList '-NoProfile', '-Command', 'Start-Sleep 60' -PassThru -NoNewWindow
Stop-Process -Id $processo.Id
$processo.WaitForExit()
$processo.HasExited
```

```uscita
True
```

## Eseguire un comando in background {#start-job}
sintassi: Start-Job -ScriptBlock { … }   /   Receive-Job
cosa: `Start-Job` esegue il blocco in un processo separato e restituisce subito un job. `Wait-Job` aspetta, `Receive-Job` raccoglie il risultato.
cerca: job background sfondo parallelo asincrono start-job receive-job wait-job
concetto: shell.sfondo
livello: avanzato
prova: esegui
ex: pl:powershell/ps-script-debug#2
vedi: ps.start-process

Un job non vede le variabili dello script: passale con `-ArgumentList` e leggile con `param()`.

```powershell
$job = Start-Job -ScriptBlock { 1..3 | ForEach-Object { $_ * 10 } }
$job | Wait-Job | Out-Null
Receive-Job -Job $job
Remove-Job -Job $job
```

```uscita
10
20
30
```

## Misurare quanto dura un comando {#measure-command}
sintassi: Measure-Command { … }
cosa: Esegue il blocco e restituisce un oggetto `TimeSpan` con la durata, da leggere in `TotalSeconds` o `TotalMilliseconds`. L’output del blocco viene scartato.
cerca: tempo durata cronometro misurare timer measure-command time performance
concetto: data.misura-tempo
livello: base
prova: esegui
vedi: ps.pausa

Per vedere anche l’output del blocco aggiungi `| Out-Host` dentro le graffe.

```powershell
$durata = Measure-Command { Start-Sleep -Milliseconds 300 }
$durata.GetType().Name
$durata.TotalMilliseconds -ge 300
```

```uscita
TimeSpan
True
```
