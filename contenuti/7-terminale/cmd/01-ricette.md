---
argomento: ricette
titolo: Ricette pronte
intro: Le cose più cercate al Prompt dei comandi, complete e da copiare: elenchi, copie, rinomine, date, conferme e archivi.
---

## Elencare solo i file .txt {#ricetta-elenca-txt}
tipo: ricetta
cosa: Mostra i file con una certa estensione, anche nelle sottocartelle, e salva l’elenco in un file.
cerca: filtrare estensione elenco file lista ls wildcard cartella txt
livello: base
prova: esegui
vedi: cmd.dir-elenca, cmd.dir-ricorsivo

### 1. Usare un modello
cosa: `dir /b` con `*.txt` stampa solo i nomi dei file di testo della cartella.

```cmd
dir /b *.txt
```

### 2. Includere le sottocartelle
cosa: `/s` cerca in tutte le sottocartelle e stampa i percorsi completi.

```cmd
dir /b /s *.txt
```

### 3. Salvare l’elenco
cosa: Il reindirizzamento `>` scrive l’output in un file; usa un’estensione diversa da `.txt`, così l’elenco non include se stesso.

```cmd
dir /b *.txt > elenco.lst
```

### Completo

```cmd prepara
@echo off
echo x> a.txt
echo x> b.txt
echo x> prezzi.csv
```

```cmd
@echo off
dir /b *.txt > elenco.lst
type elenco.lst
```

```uscita
a.txt
b.txt
```

## Copiare una cartella con robocopy {#ricetta-copia-cartella}
tipo: ricetta
cosa: Copia una cartella con tutte le sottocartelle e controlla l’esito: robocopy usa codici di uscita particolari.
cerca: robocopy backup copia cartella sottocartelle errorlevel codici uscita duplicare
livello: medio
prova: esegui
vedi: cmd.robocopy-specchio, cmd.xcopy-cartella

Robocopy restituisce 1 quando ha copiato dei file: è un successo. Solo i valori da 8 in su indicano un errore.

### 1. Copiare tutto
cosa: `/e` include le sottocartelle, anche vuote. Se la destinazione non esiste viene creata.

```cmd
robocopy origine copia /e
```

### 2. Ridurre il rumore
cosa: Queste opzioni tolgono intestazione, riepilogo e nomi dei file: resta solo l’essenziale.

```cmd
robocopy origine copia /e /nfl /ndl /njh /njs /np
```

### 3. Controllare l’esito
cosa: `%errorlevel%` da 8 in su è un errore vero; sotto, è un successo. Nello script completo `exit /b 0` evita di restituire l’1 di robocopy come se fosse un errore.

```cmd
if %errorlevel% geq 8 exit /b 1
```

### Completo

```cmd prepara
@echo off
mkdir origine\sotto
echo x> origine\a.txt
echo x> origine\sotto\b.txt
```

```cmd
@echo off
robocopy origine copia /e /nfl /ndl /njh /njs /np
if %errorlevel% geq 8 (
  echo Copia fallita
  exit /b 1
)
echo Copia riuscita
dir /b copia
exit /b 0
```

```uscita
Copia riuscita
a.txt
sotto
```

## Rinominare in blocco con for {#ricetta-rinomina-blocco}
tipo: ricetta
cosa: Dà a tutti i file di un tipo un nome con prefisso e numero progressivo: vacanza_1.jpg, vacanza_2.jpg…
cerca: rinominare molti file numerare prefisso batch rename massa contatore jpg
livello: avanzato
prova: esegui
vedi: cmd.ren-rinomina, cmd.espansione-ritardata, cmd.for-f-comando

Il ciclo legge l’elenco da `dir` prima di cominciare: così i file appena rinominati non rientrano nel ciclo.

### 1. Leggere l’elenco
cosa: `for /f` esegue `dir /b` fino in fondo e poi passa le righe una alla volta.

```cmd
for /f "delims=" %%f in ('dir /b *.jpg') do echo %%f
```

### 2. Contare
cosa: Dentro le parentesi del ciclo il contatore si legge con `!n!`, quindi serve l’espansione ritardata.

```cmd
setlocal enabledelayedexpansion
set n=0
```

### 3. Rinominare
cosa: `%%~xf` rimette l’estensione originale; le virgolette proteggono i nomi con spazi.

```cmd
ren "%%f" "vacanza_!n!%%~xf"
```

### Completo

```cmd prepara
@echo off
echo x> a.jpg
echo x> b.jpg
echo x> c.jpg
```

```cmd
@echo off
setlocal enabledelayedexpansion
set n=0
for /f "delims=" %%f in ('dir /b *.jpg') do (
  set /a n+=1
  ren "%%f" "vacanza_!n!%%~xf"
)
dir /b
```

```uscita
vacanza_1.jpg
vacanza_2.jpg
vacanza_3.jpg
```

## Mettere la data nel nome di un file {#ricetta-data-nel-nome}
tipo: ricetta
cosa: Copia un file aggiungendo la data di oggi al nome, nel formato ordinabile anno-mese-giorno.
cerca: data nome file timestamp backup copia datata yyyy-mm-dd oggi
livello: avanzato
prova: esegui
uscita: varia
vedi: cmd.variabili-sistema, cmd.for-f-comando

La variabile `%date%` cambia formato con le impostazioni regionali, per questo qui la data la prende PowerShell.

### 1. Leggere la data
cosa: `for /f` cattura l’output di PowerShell in una variabile, nel formato scelto da te.

```cmd
for /f %%d in ('powershell -nop -c "Get-Date -f yyyy-MM-dd"') do set "data=%%d"
```

### 2. Usarla nel nome
cosa: Metti `%data%` dentro il nome di destinazione, tra virgolette.

```cmd
copy rubrica.txt "rubrica_%data%.txt" >nul
```

### Completo

```cmd prepara
@echo off
echo Anna Bianchi> rubrica.txt
```

```cmd
@echo off
for /f %%d in ('powershell -nop -c "Get-Date -f yyyy-MM-dd"') do set "data=%%d"
copy rubrica.txt "rubrica_%data%.txt" >nul
dir /b rubrica*
```

## Script che chiede conferma {#ricetta-conferma}
tipo: ricetta
cosa: Fa una domanda sì o no prima di un’operazione pericolosa, con `choice`, e prosegue solo se la risposta è sì.
cerca: conferma domanda sì no choice prompt utente interattivo errorlevel annullare
livello: base
prova: doc
vedi: cmd.set-p-chiedi, cmd.errorlevel-esito

`if errorlevel N` è vero quando il codice è N **o più**: controlla prima il valore più alto.

### 1. Fare la domanda
cosa: `choice` accetta solo i tasti elencati in `/c` e restituisce la posizione del tasto premuto.

```cmd
choice /c SN /m "Eliminare i file temporanei"
```

### 2. Reagire alla risposta
cosa: S vale 1 e N vale 2: se il codice è almeno 2, l’utente ha detto no.

```cmd
if errorlevel 2 exit /b 0
```

### Completo

```cmd
@echo off
choice /c SN /m "Eliminare i file temporanei"
if errorlevel 2 (
  echo Operazione annullata.
  exit /b 0
)
echo Eliminazione in corso...
del /q *.tmp
```

## Comprimere una cartella in un file zip {#ricetta-zip}
tipo: ricetta
cosa: Crea un archivio zip, ne controlla il contenuto e lo estrae, con `tar`, già incluso in Windows 10 e 11.
cerca: zip comprimere archivio estrarre unzip tar backup cartella compress
livello: medio
prova: esegui
vedi: cmd.ricetta-copia-cartella

Con `-a` l’estensione del file decide il formato: `.zip` crea uno zip. La cartella di destinazione di `-C` deve esistere già.

### 1. Creare l’archivio
cosa: `-c` crea, `-a` sceglie il formato dall’estensione, `-f` indica il file.

```cmd
tar -a -c -f backup.zip documenti
```

### 2. Vedere il contenuto
cosa: `-t` elenca i file dell’archivio senza estrarli.

```cmd
tar -tf backup.zip
```

### 3. Estrarre
cosa: `-x` estrae; `-C` indica la cartella in cui mettere i file.

```cmd
tar -xf backup.zip -C ripristino
```

### Completo

```cmd prepara
@echo off
mkdir documenti
echo Anna Bianchi> documenti\rubrica.txt
```

```cmd
@echo off
tar -a -c -f backup.zip documenti
mkdir ripristino
tar -xf backup.zip -C ripristino
dir /b ripristino\documenti
```

```uscita
rubrica.txt
```

## Eliminare i file più vecchi di 30 giorni {#ricetta-elimina-vecchi}
tipo: ricetta
cosa: Cancella da una cartella i file non modificati da almeno 30 giorni, con `forfiles`: prima mostra l’elenco, poi elimina.
cerca: forfiles vecchi giorni pulizia log temporanei data modifica cancellare
livello: avanzato
prova: fermo
vedi: cmd.del-elimina

Il `del` finale non passa dal cestino: lancia sempre prima la riga con `echo` e controlla l’elenco.

### 1. Vedere che cosa verrebbe eliminato
cosa: `/d -30` seleziona i file più vecchi di 30 giorni; `@path` è il percorso completo del file.

```cmd
forfiles /p "C:\Temp\log" /m *.log /d -30 /c "cmd /c echo @path"
```

### 2. Eliminare
cosa: Stessa selezione, ma il comando eseguito per ogni file è `del`.

```cmd
forfiles /p "C:\Temp\log" /m *.log /d -30 /c "cmd /c del @path"
```

### Completo

```cmd
@echo off
set "cartella=C:\Temp\log"
echo File che verranno eliminati:
forfiles /p "%cartella%" /m *.log /d -30 /c "cmd /c echo @path"
choice /m "Procedere"
if errorlevel 2 exit /b 0
forfiles /p "%cartella%" /m *.log /d -30 /c "cmd /c del @path"
```

## Contare i file di una cartella {#ricetta-conta-file}
tipo: ricetta
cosa: Conta quanti file ci sono nella cartella corrente e salva il numero in una variabile.
cerca: contare numero file totale quanti count wc find variabile pipe
livello: medio
prova: esegui
vedi: cmd.for-f-comando, cmd.dir-elenca

Se vuoi solo il numero a video, `dir /a-d /b | find /c /v ""` lo stampa subito: dentro `for /f` la pipe va scritta `^|`.

### 1. Elencare solo i file
cosa: `/a-d` esclude le cartelle e `/b` stampa un nome per riga.

```cmd
dir /a-d /b
```

### 2. Contare le righe con un ciclo
cosa: `for /f` esegue `dir` e, per ogni riga letta, aumenta il contatore di uno.

```cmd
for /f "delims=" %%f in ('dir /a-d /b') do set /a totale+=1
```

### 3. Partire da zero
cosa: Una variabile mai impostata vale zero in `set /a`, ma azzerarla evita sorprese se lo script gira due volte nella stessa finestra.

```cmd
set totale=0
```

### Completo

```cmd prepara
@echo off
echo x> a.txt
echo x> b.txt
echo x> c.txt
```

```cmd
@echo off
set totale=0
for /f "delims=" %%f in ('dir /a-d /b') do set /a totale+=1
echo File: %totale%
```

```uscita
File: 3
```

## Cercare un testo in tutti i file di una cartella {#ricetta-cerca-testo}
tipo: ricetta
cosa: Cerca una parola nei file di testo, sottocartelle comprese, e stampa il file, il numero di riga e la riga.
cerca: grep cercare parola contenuto file sottocartelle findstr ricorsivo righe
livello: base
prova: esegui
vedi: cmd.findstr-cerca

### 1. Cercare in un file
cosa: `/i` ignora maiuscole e minuscole, `/n` mostra il numero di riga.

```cmd
findstr /i /n "anna" marzo.txt
```

### 2. Cercare in più file
cosa: Con un modello come `*.txt` cerca in tutti i file della cartella.

```cmd
findstr /i /n "anna" *.txt
```

### 3. Scendere nelle sottocartelle
cosa: `/s` aggiunge le sottocartelle; ogni risultato porta il percorso del file.

```cmd
findstr /s /i /n "anna" *.txt
```

### Completo

```cmd prepara
@echo off
mkdir relazioni
echo Contratto firmato da Anna Bianchi> relazioni\marzo.txt
echo Riunione con Marco Conti> relazioni\aprile.txt
```

```cmd
@echo off
findstr /s /i /n "anna" *.txt
```

```uscita
relazioni\marzo.txt:1:Contratto firmato da Anna Bianchi
```

## Tenere un registro con data e ora {#ricetta-log}
tipo: ricetta
cosa: Una funzione dello script che aggiunge a un file di registro una riga con data, ora e messaggio.
cerca: log registro append data ora timestamp call funzione messaggio file di log
livello: medio
prova: esegui
uscita: varia
vedi: cmd.redir-aggiungi, cmd.call-etichetta

### 1. Scrivere una riga
cosa: `>>` accoda in fondo al file; `%time:~0,8%` tiene solo ore, minuti e secondi.

```cmd
echo %date% %time:~0,8% avvio>> registro.log
```

### 2. Metterla in una funzione
cosa: Un’etichetta richiamata con `call` riceve il messaggio come `%~1`, senza virgolette.

```cmd
call :scrivi "Avvio del backup"
```

### Completo

```cmd
@echo off
call :scrivi "Avvio del backup"
call :scrivi "Backup terminato"
type registro.log
exit /b 0

:scrivi
echo %date% %time:~0,8% %~1>> registro.log
exit /b 0
```
