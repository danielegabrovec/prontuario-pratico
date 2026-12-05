---
argomento: condizioni-cicli
titolo: Condizioni e cicli
intro: if per decidere, for per ripetere, con i codici di uscita e gli operatori che concatenano i comandi.
---

## Confrontare valori con if e else {#if-confronto}
sintassi: if [/i] "a"=="b" (…) else (…) · if n1 equ n2
cosa: `==` confronta i testi; `equ neq lss leq gtr geq` confrontano i numeri. `/i` ignora maiuscole e minuscole. `else` va sulla stessa riga della parentesi chiusa.
cerca: confronto uguale maggiore minore equ gtr lss neq numeri testi
concetto: condizione.se-altrimenti
livello: base
prova: esegui
vedi: cmd.if-defined, cmd.errorlevel-esito

Metti le virgolette attorno ai testi (`"%a%"=="x"`): senza, una variabile vuota fa saltare la riga con un errore.

```cmd
@echo off
set "eta=17"
if %eta% geq 18 (
  echo Maggiorenne
) else (
  echo Minorenne
)
```

```uscita
Minorenne
```

## Verificare se un file o una cartella esiste {#if-exist}
sintassi: if exist percorso comando · if not exist percorso\ comando
cosa: `if exist` è vera se il file c’è. Per una cartella aggiungi `\` in fondo: `if exist backup\`. `if not exist` è il contrario.
cerca: esiste esistenza controllo file cartella presenza test exist test -f test -d
concetto: file.esiste
livello: base
prova: esegui
vedi: cmd.mkdir-crea

```cmd
@echo off
echo x> rubrica.txt
if exist rubrica.txt echo Il file esiste
if not exist backup\ mkdir backup
if exist backup\ echo La cartella backup esiste
```

```uscita
Il file esiste
La cartella backup esiste
```

## Verificare se una variabile è definita {#if-defined}
sintassi: if defined nome comando · if not defined nome comando
cosa: `if defined` è vera se la variabile esiste e non è vuota. Con `if not defined` puoi dare un valore di riserva quando manca.
cerca: variabile vuota esiste null default valore predefinito controllo defined undefined
concetto: variabile.controlla-nullo
livello: base
prova: esegui
vedi: cmd.variabile-imposta

Qui il nome della variabile si scrive senza percentuali: `if defined cliente`, non `%cliente%`.

```cmd
@echo off
if not defined cliente set "cliente=sconosciuto"
echo Cliente: %cliente%
```

```uscita
Cliente: sconosciuto
```

## Controllare l’esito di un comando {#errorlevel-esito}
sintassi: if %errorlevel% equ 0 · if errorlevel 1
cosa: Ogni comando lascia in `%errorlevel%` un codice: 0 significa riuscito, altri valori un problema. `if errorlevel 1` è vera per 1 e per qualsiasi valore maggiore.
cerca: errorlevel codice uscita exit code successo fallito errore comando riuscito esito
concetto: shell.ultimo-esito
livello: base
prova: esegui
vedi: cmd.and-or-concatena, cmd.exit-b-esci, cmd.robocopy-specchio

Dentro un blocco tra parentesi `%errorlevel%` è già sostituito all’inizio: usa `!errorlevel!` con l’espansione ritardata.

```cmd prepara
@echo off
echo Anna Bianchi> contatti.txt
```

```cmd
findstr "Anna" contatti.txt >nul
if %errorlevel% equ 0 (echo Trovata) else (echo Non trovata)
```

```uscita
Trovata
```

## Ripetere per ogni file {#for-in-file}
sintassi: for %%v in (insieme) do comando
cosa: Esegue il comando una volta per ogni elemento. L’insieme può essere un modello di file (`*.txt`) o un elenco di valori separati da spazi.
cerca: for each ciclo per ogni file wildcard elenco valori iterare scorrere
concetto: ciclo.per-ogni
livello: base
prova: esegui
vedi: cmd.for-l-conta, cmd.for-ricorsivo, cmd.ricetta-rinomina-blocco

Nei file batch la variabile è `%%f`, al prompt `%f`. Il nome è una sola lettera.

```cmd prepara
@echo off
echo x> a.txt
echo x> b.txt
```

```cmd
for %%f in (*.txt) do echo File: %%f
for %%c in (Famiglia Amici Lavoro) do echo Gruppo: %%c
```

```uscita
File: a.txt
File: b.txt
Gruppo: Famiglia
Gruppo: Amici
Gruppo: Lavoro
```

## Leggere un file riga per riga con for /f {#for-f-righe}
sintassi: for /f "opzioni" %%v in (file) do comando
cosa: Legge il file una riga alla volta. Con `delims=,` e `tokens=1,2` divide ogni riga in colonne (`%%a`, `%%b`); `skip=1` salta l’intestazione; `delims=` vuoto tiene la riga intera.
cerca: leggere file righe csv colonne delims tokens skip split dividere
concetto: file.leggi-righe
livello: medio
prova: esegui
vedi: cmd.for-f-comando

Le righe vuote vengono ignorate. Le righe che cominciano con `;` pure, a meno di cambiare `eol`.

```cmd prepara
@echo off
echo Anna Bianchi,333 000 0101> contatti.csv
echo Marco Conti,333 000 0102>> contatti.csv
```

```cmd
for /f "tokens=1,2 delims=," %%a in (contatti.csv) do echo %%a - %%b
```

```uscita
Anna Bianchi - 333 000 0101
Marco Conti - 333 000 0102
```

## Usare l’output di un comando con for /f {#for-f-comando}
sintassi: for /f "delims=" %%v in ('comando') do …
cosa: Con il comando tra apici singoli, `for /f` lo esegue e passa al ciclo le righe che stampa. È il modo per mettere l’output di un comando in una variabile.
cerca: catturare output comando variabile backtick sostituzione comando risultato usebackq pipe
concetto: shell.sostituzione
livello: avanzato
prova: esegui
vedi: cmd.for-f-righe, cmd.ricetta-data-nel-nome, cmd.ricetta-conta-file

Se il comando contiene una pipe o un `>`, proteggili con `^`: `'dir /b ^| sort'`. Il ciclo vede ogni riga: la variabile finale tiene l’ultima.

```cmd prepara
@echo off
echo Anna Bianchi> contatti.txt
echo Marco Conti>> contatti.txt
echo Giulia Amato>> contatti.txt
```

```cmd
for /f "delims=" %%r in ('type contatti.txt') do set "ultima=%%r"
echo Ultima riga: %ultima%
```

```uscita
Ultima riga: Giulia Amato
```

## Ripetere un numero di volte con for /l {#for-l-conta}
sintassi: for /l %%i in (inizio,passo,fine) do comando
cosa: Conta da `inizio` a `fine` con il `passo` indicato; il passo può essere negativo per contare all’indietro.
cerca: contatore ciclo numerico range intervallo ripetere n volte for loop countdown
concetto: ciclo.per
livello: base
prova: esegui
vedi: cmd.for-in-file, cmd.goto-etichetta

```cmd
@echo off
for /l %%i in (1,1,3) do echo Giro %%i
for /l %%i in (3,-1,1) do echo Conto alla rovescia: %%i
```

```uscita
Giro 1
Giro 2
Giro 3
Conto alla rovescia: 3
Conto alla rovescia: 2
Conto alla rovescia: 1
```

## Visitare le sottocartelle con for /d e for /r {#for-ricorsivo}
sintassi: for /d %%d in (modello) do … · for /r [radice] %%f in (modello) do …
cosa: `for /d` ripete per ogni cartella che corrisponde al modello. `for /r` scende in tutte le sottocartelle a partire dalla radice e ripete per ogni file trovato.
cerca: ricorsivo sottocartelle cartelle visita recursive walk find directory tree
concetto: cartella.visita
livello: medio
prova: esegui
vedi: cmd.dir-ricorsivo

Con `for /r` il file arriva con il percorso completo: `%%~nxf` tiene solo nome ed estensione.

```cmd prepara
@echo off
mkdir src\util
echo x> src\main.c
echo x> src\util\aiuto.c
```

```cmd
for /d %%d in (*) do echo Cartella: %%d
for /r src %%f in (*.c) do echo File: %%~nxf
```

```uscita
Cartella: src
File: main.c
File: aiuto.c
```

## Concatenare comandi con &, && e || {#and-or-concatena}
sintassi: a & b · a && b · a || b
cosa: `&` esegue sempre il secondo comando. `&&` lo esegue solo se il primo è riuscito, `||` solo se è fallito. Insieme fanno un «se… altrimenti» in una riga.
cerca: concatenare comandi operatori and or riuscito fallito catena una riga ampersand
concetto: shell.concatena-esito
livello: base
prova: esegui
vedi: cmd.errorlevel-esito

Per nascondere un errore atteso, `2>nul`: così `||` può rispondere in modo pulito.

```cmd
@echo off
mkdir progetto && echo Creata
mkdir progetto 2>nul || echo Esiste gia
echo Primo & echo Secondo
```

```uscita
Creata
Esiste gia
Primo
Secondo
```
