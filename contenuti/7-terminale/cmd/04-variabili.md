---
argomento: variabili
titolo: Variabili
intro: Creare, leggere e calcolare variabili, tagliarne il testo e usare i modificatori dei percorsi come %~dp0.
---

## Impostare e leggere una variabile {#variabile-imposta}
sintassi: set "nome=valore" · %nome%
cosa: `set` crea o cambia una variabile; `%nome%` ne legge il valore. Le virgolette attorno a `nome=valore` evitano spazi finali nascosti.
cerca: assegnare variabile set valore echo percorso spazi virgolette ambiente
concetto: variabile.dichiara
livello: base
prova: esegui
vedi: cmd.set-elenca, cmd.setlocal-endlocal

Niente spazi attorno al segno `=`: `set nome = Anna` crea una variabile chiamata «nome » (con lo spazio).

```cmd
@echo off
set "cliente=Anna Bianchi"
echo Ciao %cliente%
```

```uscita
Ciao Anna Bianchi
```

## Variabili di sistema e dinamiche {#variabili-sistema}
sintassi: %USERNAME% · %TEMP% · %DATE% · %RANDOM%
cosa: Windows prepara variabili come `%USERNAME%`, `%USERPROFILE%`, `%TEMP%`, `%PATH%`, `%OS%`. Altre cambiano a ogni lettura: `%DATE%`, `%TIME%`, `%RANDOM%` (0–32767), `%CD%`.
cerca: environment variabili ambiente utente profilo temp path data ora casuale random computername
concetto: processo.variabile-ambiente
livello: base
prova: esegui
uscita: varia
vedi: cmd.variabile-imposta, cmd.testo-sostituisci

Per un numero casuale da 1 a 6: `set /a dado=%random% %% 6 + 1`.

```cmd
@echo off
echo Utente: %USERNAME%
echo Cartella temporanea: %TEMP%
echo Sistema: %OS%
echo Numero casuale: %RANDOM%
```

## Elencare le variabili {#set-elenca}
sintassi: set · set prefisso
cosa: `set` da solo elenca tutte le variabili. `set app_` mostra soltanto quelle il cui nome comincia per «app_».
cerca: elenco variabili ambiente mostrare filtrare prefisso env printenv
livello: base
prova: esegui
vedi: cmd.variabile-imposta

```cmd
@echo off
set "app_nome=Rubrica"
set "app_versione=2"
set app_
```

```uscita
app_nome=Rubrica
app_versione=2
```

## Calcolare con set /a {#set-a-calcola}
sintassi: set /a risultato=espressione
cosa: Valuta un’espressione con numeri interi: `+ - * / %` e anche `<< >> & | ^`. `set /a n+=1` incrementa. La divisione scarta i decimali: `7/2` dà 3.
cerca: calcolo aritmetica somma divisione incrementare contatore resto modulo intero
concetto: operatore.aritmetici
livello: base
prova: esegui
vedi: cmd.espansione-ritardata

Il resto della divisione è `%`, ma in un file batch va raddoppiato: `set /a r=17 %% 5`. Al prompt resta singolo.

```cmd
@echo off
set /a totale=3*4+2
set /a meta=totale/2
set /a resto=17 %% 5
echo %totale% %meta% %resto%
```

```uscita
14 7 2
```

## Chiedere un valore all’utente {#set-p-chiedi}
sintassi: set /p variabile=messaggio
cosa: Mostra il messaggio e mette in una variabile ciò che l’utente scrive. Con `set /p riga=<file.txt` legge invece la prima riga di un file.
cerca: input tastiera chiedere domanda prompt leggere utente scanf readline interattivo
concetto: avvio.leggi-input
livello: base
prova: doc
vedi: cmd.ricetta-conferma

Se l’utente preme solo Invio, la variabile mantiene il valore che aveva prima.

```cmd
@echo off
set /p nome=Come ti chiami? 
echo Ciao %nome%
```

## Leggere una variabile dentro un ciclo con !var! {#espansione-ritardata}
sintassi: setlocal enabledelayedexpansion · !variabile!
cosa: `%var%` viene sostituita quando cmd legge l’intero blocco tra parentesi; `!var!` solo quando la riga viene eseguita. Serve per vedere il valore appena cambiato in un ciclo.
cerca: delayed expansion punto esclamativo contatore ciclo for blocco parentesi enabledelayedexpansion
livello: avanzato
prova: esegui
vedi: cmd.set-a-calcola, cmd.for-in-file

Con `%totale%` il ciclo qui sotto stamperebbe sempre 0. Con l’espansione ritardata attiva, un `!` dentro un testo sparisce.

```cmd
@echo off
setlocal enabledelayedexpansion
set totale=0
for %%n in (1 2 3) do (
  set /a totale+=%%n
  echo Dopo %%n: !totale!
)
```

```uscita
Dopo 1: 1
Dopo 2: 3
Dopo 3: 6
```

## Limitare le variabili allo script {#setlocal-endlocal}
sintassi: setlocal · endlocal
cosa: Le variabili create o cambiate dopo `setlocal` tornano come prima con `endlocal`, o alla fine dello script: non sporchi la finestra da cui lo hai lanciato.
cerca: scope ambito locale variabili temporanee isolare ripristinare valore precedente
livello: avanzato
prova: esegui
vedi: cmd.variabile-imposta, cmd.espansione-ritardata

```cmd
@echo off
set "x=fuori"
setlocal
set "x=dentro"
echo %x%
endlocal
echo %x%
```

```uscita
dentro
fuori
```

## Sostituire o tagliare il testo di una variabile {#testo-sostituisci}
sintassi: %var:vecchio=nuovo% · %var:~inizio,lunghezza%
cosa: `%var:a=b%` sostituisce ogni «a» con «b» (senza distinguere maiuscole e minuscole). `%var:~5,4%` prende 4 caratteri dalla posizione 5, che parte da 0; `~-5` prende gli ultimi 5.
cerca: replace substring sostituire sottostringa tagliare ultimi caratteri cercare testo variabile
concetto: testo.sostituisci
livello: avanzato
prova: esegui
vedi: cmd.variabile-imposta

Il testo da cercare non può cominciare con `*` né contenere `=`. Per il resto usa PowerShell.

```cmd
@echo off
set "frase=Ciao Anna, ciao Marco"
echo %frase:ciao=salve%
echo %frase:~5,4%
echo %frase:~-5%
```

```uscita
salve Anna, salve Marco
Anna
Marco
```

## Cartella dello script con %~dp0 {#percorso-script}
sintassi: %~dp0 · %~f0 · %~nx0
cosa: Dentro uno script, `%0` è lo script stesso. `%~dp0` è la sua cartella (con `\` finale), `%~f0` il percorso completo, `%~nx0` solo il nome: così lo script funziona da qualunque cartella.
cerca: cartella script percorso relativo directory corrente batch file dp0 posizione eseguibile
concetto: percorso.cartella-padre
livello: base
prova: esegui
uscita: varia
vedi: cmd.modificatori-percorso, cmd.cd-unita

Per lavorare accanto allo script: `cd /d "%~dp0"`. Le virgolette servono se il percorso ha spazi.

```cmd
@echo off
echo Cartella: %~dp0
echo Script:   %~nx0
echo Completo: %~f0
```

## Nome, estensione e dimensione con i modificatori {#modificatori-percorso}
sintassi: %%~nf · %%~xf · %%~nxf · %%~zf
cosa: Sulla variabile di un ciclo, o su un argomento come `%1`, i modificatori estraggono una parte: `n` nome, `x` estensione, `d` unità, `p` cartella, `z` dimensione in byte, `t` data. Si combinano.
cerca: nome file estensione dimensione byte percorso tilde modificatori basename dirname for argomento
concetto: percorso.nome-file
livello: medio
prova: esegui
vedi: cmd.percorso-script, cmd.argomenti-script

Al prompt la variabile del ciclo ha una sola percentuale (`%~nf`), negli script due.

```cmd prepara
@echo off
echo ciao> relazione.txt
```

```cmd
for %%f in (relazione.txt) do (
  echo nome: %%~nf
  echo estensione: %%~xf
  echo dimensione: %%~zf byte
)
```

```uscita
nome: relazione
estensione: .txt
dimensione: 6 byte
```
