---
argomento: batch
titolo: Script batch
intro: I mattoni di un file .cmd: messaggi, commenti, funzioni, salti, argomenti e uscita con un codice.
---

## Stampare un messaggio con echo {#echo-messaggio}
sintassi: @echo off · echo testo · echo.
cosa: `echo` stampa il testo. `@echo off` in cima allo script nasconde i comandi mentre vengono eseguiti, e la `@` nasconde anche quella riga. `echo.` stampa una riga vuota.
cerca: stampare print output messaggio echo off riga vuota hello world console
concetto: avvio.ciao-mondo
livello: base
prova: esegui
vedi: cmd.rem-commento

Per stampare `& | < > ^` mettici davanti `^`: `echo Rosso ^& Blu`. Per scrivere sull’errore standard: `echo Errore 1>&2`.

```cmd
@echo off
echo Ciao dal Prompt dei comandi
echo.
echo Fine
```

```uscita
Ciao dal Prompt dei comandi

Fine
```

## Scrivere un commento {#rem-commento}
sintassi: rem testo · :: testo
cosa: Una riga che comincia con `rem` o con `::` non viene eseguita. Serve a spiegare lo script a chi lo legge.
cerca: commento nota spiegazione ignorare riga rem doppi due punti documentare
concetto: avvio.commento
livello: base
prova: esegui
vedi: cmd.echo-messaggio

`::` è in realtà un’etichetta: dentro un blocco tra parentesi può dare errori, lì usa `rem`.

```cmd
@echo off
rem Questo è un commento
:: Anche questo
echo Visibile
```

```uscita
Visibile
```

## Definire e richiamare una funzione {#call-etichetta}
sintassi: call :nome argomenti · :nome … exit /b
cosa: Un’etichetta può fare da funzione: `call :nome args` la richiama, dentro i parametri sono `%1`, `%2`…, e `exit /b` riporta al punto della chiamata.
cerca: funzione subroutine procedura etichetta call parametri riutilizzare function
concetto: funzione.definisci
livello: medio
prova: esegui
vedi: cmd.exit-b-esci, cmd.argomenti-script, cmd.ricetta-log

Una funzione non restituisce valori: scrivi il risultato in una variabile, o usa `exit /b N` per un codice. Metti un `exit /b` prima delle funzioni, altrimenti lo script ci cade dentro.

```cmd
@echo off
call :saluta Anna
call :saluta Marco
exit /b 0

:saluta
echo Ciao %1
exit /b 0
```

```uscita
Ciao Anna
Ciao Marco
```

## Eseguire un altro script con call {#call-script}
sintassi: call .\altro.cmd [argomenti]
cosa: Lancia un altro file batch e, quando finisce, riprende dalla riga dopo. Senza `call` il controllo passa all’altro script e non torna indietro. `.\` indica la cartella corrente.
cerca: script batch bat richiamare eseguire non riconosciuto come comando interno o esterno
concetto: avvio.eseguire
livello: base
prova: esegui
vedi: cmd.call-etichetta

Per aprire un programma senza aspettare che finisca usa `start`: `start notepad`.

```cmd prepara
@echo off
echo @echo off> saluta.cmd
echo echo Dentro saluta.cmd>> saluta.cmd
```

```cmd
call .\saluta.cmd
echo Tornato nello script
```

```uscita
Dentro saluta.cmd
Tornato nello script
```

## Saltare a un’etichetta con goto {#goto-etichetta}
sintassi: goto etichetta · goto :eof
cosa: `goto` salta alla riga che comincia con `:etichetta`. Con un `if` costruisce un ciclo; `goto :eof` termina lo script o la funzione corrente.
cerca: salto ciclo while etichetta label loop ripetere condizione goto eof
concetto: ciclo.finche
livello: base
prova: esegui
vedi: cmd.for-l-conta, cmd.if-confronto

Il nome dell’etichetta ha il `:` solo dove la definisci, non nel `goto`.

```cmd
@echo off
set n=1
:ripeti
echo Giro %n%
set /a n+=1
if %n% leq 3 goto ripeti
echo Fine
```

```uscita
Giro 1
Giro 2
Giro 3
Fine
```

## Uscire con un codice {#exit-b-esci}
sintassi: exit /b [codice]
cosa: `exit /b` termina lo script (o la funzione richiamata con `call`) e imposta `errorlevel` al codice dato: 0 vuol dire riuscito. Senza `/b`, `exit` chiude l’intera finestra.
cerca: uscire terminare exit code codice di uscita errorlevel fine script return stop
concetto: processo.esci
livello: base
prova: esegui
vedi: cmd.errorlevel-esito, cmd.call-etichetta

Il chiamante di uno script legge il codice con `%errorlevel%`.

```cmd
@echo off
call :controlla
echo Codice: %errorlevel%
exit /b 0

:controlla
exit /b 3
```

```uscita
Codice: 3
```

## Leggere gli argomenti dello script {#argomenti-script}
sintassi: %1 … %9 · %* · %~1
cosa: `%1`…`%9` sono i primi nove argomenti, `%*` li contiene tutti, `%0` è il nome dello script. `%~1` toglie le virgolette dall’argomento.
cerca: parametri argomenti riga di comando args argv script batch percentuale uno
concetto: avvio.argomenti
livello: base
prova: esegui
vedi: cmd.shift-argomenti, cmd.modificatori-percorso

Lanciato come `saluta Anna`, lo script stampa «Ciao Anna». Senza argomenti, mostra l’uso.

```cmd
@echo off
if "%~1"=="" (
  echo Uso: saluta nome
) else (
  echo Ciao %~1
)
```

```uscita
Uso: saluta nome
```

## Scorrere un numero variabile di argomenti {#shift-argomenti}
sintassi: shift
cosa: `shift` fa scalare gli argomenti di una posizione: `%2` diventa `%1`, e così via. In un ciclo con `goto` permette di leggerli tutti, anche più di nove.
cerca: shift argomenti variabili scorrere elenco parametri tutti numero variabile varargs
concetto: funzione.parametri-variabili
livello: avanzato
prova: esegui
vedi: cmd.argomenti-script, cmd.goto-etichetta

```cmd
@echo off
call :elenca Anna Marco Giulia
exit /b 0

:elenca
if "%~1"=="" exit /b 0
echo Contatto: %~1
shift
goto elenca
```

```uscita
Contatto: Anna
Contatto: Marco
Contatto: Giulia
```

## Aspettare la pressione di un tasto {#pause-tasto}
sintassi: pause
cosa: Mostra «Premere un tasto per continuare…» e aspetta. Si mette alla fine di uno script lanciato con un doppio clic, perché la finestra non si chiuda subito.
cerca: attendere tasto premere fermare finestra chiusura doppio clic keypress
livello: base
vedi: cmd.timeout-attesa

Per nascondere il messaggio: `pause >nul`.

```cmd
@echo off
echo Operazione completata
pause
```

## Aspettare alcuni secondi {#timeout-attesa}
sintassi: timeout /t secondi [/nobreak]
cosa: Ferma lo script per il numero di secondi indicato. Con `/nobreak` i tasti non lo interrompono; `/t -1` aspetta all’infinito.
cerca: attesa pausa sleep ritardo secondi aspettare delay wait
concetto: data.pausa
livello: base
vedi: cmd.pause-tasto

Con l’input reindirizzato (da file o da un altro comando) `timeout` dà errore: in quel caso usa `ping -n 3 127.0.0.1 >nul`.

```cmd
@echo off
echo Attendo 3 secondi...
timeout /t 3 /nobreak >nul
echo Fatto
```
