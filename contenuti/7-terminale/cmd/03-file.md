---
argomento: file
titolo: File e cartelle
intro: Copiare, spostare, rinominare, eliminare e leggere file e cartelle, con i reindirizzamenti più usati.
---

## Copiare un file {#copy-file}
sintassi: copy [/y] origine destinazione
cosa: Copia uno o più file (anche con `*` e `?`). Con `/y` sovrascrive senza chiedere; `copy a.txt+b.txt c.txt` unisce più file in uno.
cerca: cp duplicare copia file sovrascrivere unire concatenare
concetto: file.copia
livello: base
prova: esegui
vedi: cmd.xcopy-cartella, cmd.move-file

La riga di conferma «1 file copiati» dipende dalla lingua di Windows: con `>nul` la nascondi.

```cmd prepara
@echo off
echo ciao> nota.txt
```

```cmd
copy /y nota.txt copia.txt >nul
dir /b *.txt
```

```uscita
copia.txt
nota.txt
```

## Copiare una cartella con xcopy {#xcopy-cartella}
sintassi: xcopy origine destinazione /e /i /y
cosa: Copia file e sottocartelle. `/e` include anche le cartelle vuote, `/i` crea la destinazione come cartella, `/y` evita la domanda di sovrascrittura.
cerca: copia ricorsiva cartella sottocartelle directory xcopy duplicare albero
livello: medio
prova: esegui
vedi: cmd.robocopy-specchio, cmd.ricetta-copia-cartella

Per copie grandi o da ripetere preferisci `robocopy`: riprova se un file è bloccato e scrive un log.

```cmd prepara
@echo off
mkdir origine\sotto
echo x> origine\a.txt
echo x> origine\sotto\b.txt
```

```cmd
xcopy origine copia /e /i /y >nul
dir /b copia
```

```uscita
a.txt
sotto
```

## Specchiare una cartella con robocopy /mir {#robocopy-specchio}
sintassi: robocopy origine destinazione /mir [/l]
cosa: Rende la destinazione identica all’origine: copia ciò che manca e **cancella** ciò che nell’origine non c’è più. Con `/l` mostra soltanto che cosa farebbe.
cerca: robocopy mirror sincronizzare specchio backup copia cartelle differenze
livello: avanzato
prova: fermo
vedi: cmd.ricetta-copia-cartella, cmd.xcopy-cartella

Se scambi origine e destinazione perdi i file nuovi: lancia sempre prima con `/l`. I codici di uscita da 0 a 7 sono successi, da 8 in su errori.

```cmd
robocopy origine copia /mir /l
robocopy origine copia /mir
```

## Spostare un file o una cartella {#move-file}
sintassi: move origine destinazione
cosa: Sposta file o cartelle. Se la destinazione è una cartella esistente ci mette dentro l’elemento; sullo stesso disco spostare una cartella equivale a rinominarla.
cerca: mv spostare trasferire file cartella destinazione archivio sovrascrivere
concetto: file.sposta
livello: base
prova: esegui
vedi: cmd.ren-rinomina

```cmd prepara
@echo off
mkdir archivio
echo x> relazione.txt
```

```cmd
move relazione.txt archivio >nul
dir /b archivio
```

```uscita
relazione.txt
```

## Rinominare file {#ren-rinomina}
sintassi: ren vecchio nuovo
cosa: Cambia il nome di un file o di una cartella. Accetta `*` e `?`, quindi `ren *.txt *.bak` cambia l’estensione di tutti i file di testo.
cerca: rename rinomina cambiare nome estensione massa wildcard
concetto: file.sposta
livello: base
prova: esegui
vedi: cmd.move-file, cmd.ricetta-rinomina-blocco

Il nuovo nome non può contenere un percorso: per spostare e rinominare insieme usa `move`.

```cmd prepara
@echo off
echo x> a.txt
echo x> b.txt
```

```cmd
ren *.txt *.bak
dir /b
```

```uscita
a.bak
b.bak
```

## Eliminare uno o più file {#del-elimina}
sintassi: del [/q] [/f] file
cosa: Elimina i file indicati, anche con `*` e `?`. Non usa il cestino. `/q` toglie la richiesta di conferma, `/f` forza anche i file di sola lettura.
cerca: delete rm cancellare rimuovere file temporanei wildcard cestino erase Accesso negato
concetto: file.elimina
livello: base
prova: esegui
vedi: cmd.rmdir-cartella

Prima di un `del` con il carattere jolly lancia `dir` con lo stesso modello: vedi che cosa verrà tolto.

```cmd prepara
@echo off
echo x> a.tmp
echo x> b.tmp
echo x> tieni.txt
```

```cmd
del /q *.tmp
dir /b
```

```uscita
tieni.txt
```

## Creare una cartella {#mkdir-crea}
sintassi: mkdir percorso
cosa: Crea la cartella indicata. `md` è la forma abbreviata. Se il nome contiene spazi, scrivilo tra virgolette.
cerca: md nuova cartella directory creare spazi virgolette make
concetto: cartella.crea
livello: base
prova: esegui
vedi: cmd.mkdir-annidate

Se la cartella esiste già, `mkdir` stampa un errore e imposta `errorlevel` a 1.

```cmd
@echo off
mkdir "Documenti nuovi"
dir /b
```

```uscita
Documenti nuovi
```

## Creare cartelle annidate {#mkdir-annidate}
sintassi: mkdir a\b\c
cosa: In cmd `mkdir` crea da solo tutte le cartelle intermedie mancanti: non serve un’opzione come `-p` di Bash.
cerca: parents annidate sottocartelle catena percorso intermedie mkdir -p
concetto: cartella.crea-annidata
livello: base
prova: esegui
vedi: cmd.mkdir-crea

```cmd
@echo off
mkdir progetto\src\util
dir /b progetto\src
```

```uscita
util
```

## Eliminare una cartella e il contenuto {#rmdir-cartella}
sintassi: rmdir /s /q cartella
cosa: Elimina la cartella con tutto ciò che contiene. Senza `/s` funziona solo se è vuota; `/q` salta la conferma. Non passa dal cestino.
cerca: rd remove directory cancellare cartella ricorsivo svuotare sottocartelle
concetto: cartella.elimina
livello: base
prova: esegui
vedi: cmd.del-elimina

Controlla due volte il percorso: `rmdir /s /q` non chiede niente e non si annulla.

```cmd prepara
@echo off
mkdir temp\dentro
echo x> temp\dentro\a.txt
```

```cmd
rmdir /s /q temp
if not exist temp echo Cartella eliminata
```

```uscita
Cartella eliminata
```

## Mostrare il contenuto di un file {#type-mostra}
sintassi: type file
cosa: Stampa il testo di un file nella finestra. Si può unire a un reindirizzamento: `type a.txt b.txt > tutto.txt` concatena i file.
cerca: cat leggere stampare mostrare contenuto impossibile trovare il file specificato
concetto: shell.mostra
livello: base
prova: esegui
vedi: cmd.more-pagine

```cmd prepara
@echo off
echo Anna Bianchi> contatti.txt
echo Marco Conti>> contatti.txt
```

```cmd
type contatti.txt
```

```uscita
Anna Bianchi
Marco Conti
```

## Leggere un file a pagine {#more-pagine}
sintassi: more file · comando | more
cosa: Mostra il testo una schermata alla volta: Spazio per la pagina dopo, Invio per una riga, Q per uscire. Serve per file e output lunghi.
cerca: less paginare scorrere output lungo schermata pager
livello: base
prova: esegui
vedi: cmd.type-mostra

Con l’output reindirizzato verso un file o un altro comando `more` non si ferma.

```cmd prepara
@echo off
echo Anna Bianchi> contatti.txt
echo Marco Conti>> contatti.txt
```

```cmd
more contatti.txt
```

```uscita
Anna Bianchi
Marco Conti
```

## Cercare un testo nei file {#findstr-cerca}
sintassi: findstr [/i] [/n] [/s] "testo" file
cosa: Stampa le righe che contengono il testo. `/i` ignora maiuscole e minuscole, `/n` numera le righe, `/s` cerca anche nelle sottocartelle, `/c:"due parole"` cerca una frase.
cerca: grep cercare testo righe contenuto espressione regolare filtro
concetto: shell.cerca-testo
livello: base
prova: esegui
vedi: cmd.ricetta-cerca-testo

Senza `/c:` le parole separate da spazi sono alternative: `findstr "rosso blu"` trova le righe con rosso oppure blu. Il testo è un’espressione regolare semplificata; `/l` lo prende alla lettera.

```cmd prepara
@echo off
echo Anna Bianchi,333 000 0101> contatti.txt
echo Marco Conti,333 000 0102>> contatti.txt
echo Giulia Amato,333 000 0103>> contatti.txt
```

```cmd
findstr /i /n "conti" contatti.txt
```

```uscita
2:Marco Conti,333 000 0102
```

## Scrivere un file con > {#redir-scrivi}
sintassi: comando > file
cosa: Manda l’output di un comando in un file; se esiste, lo sovrascrive. Scrivi `echo testo> file` senza spazio prima di `>`, altrimenti lo spazio finisce nel file.
cerca: redirect reindirizzare salvare output su file creare file di testo echo
concetto: shell.reindirizza
livello: base
prova: esegui
vedi: cmd.redir-aggiungi

Se il testo termina con una cifra, `echo 2> file` reindirizza l’errore: scrivi `(echo 2)> file`.

```cmd
@echo off
echo Anna Bianchi> contatti.txt
type contatti.txt
```

```uscita
Anna Bianchi
```

## Aggiungere in fondo a un file {#redir-aggiungi}
sintassi: comando >> file
cosa: Accoda l’output alla fine del file senza cancellare quello che c’è. Se il file non esiste lo crea.
cerca: append accodare aggiungere riga log reindirizzare fine file
concetto: shell.aggiungi-output
livello: base
prova: esegui
vedi: cmd.redir-scrivi, cmd.ricetta-log

```cmd prepara
@echo off
echo Anna Bianchi> contatti.txt
```

```cmd
echo Marco Conti>> contatti.txt
type contatti.txt
```

```uscita
Anna Bianchi
Marco Conti
```

## Separare errori e output {#redir-errori}
sintassi: comando 2> errori.txt · comando >nul 2>&1
cosa: `2>` manda i messaggi di errore in un file a parte. `>nul` butta via l’output; `>nul 2>&1` butta via anche gli errori.
cerca: stderr stdout errore nul silenzioso nascondere 2>&1 devnull
concetto: shell.reindirizza-errori
livello: avanzato
prova: esegui
vedi: cmd.redir-scrivi

L’ordine conta: `>nul 2>&1` funziona, `2>&1 >nul` no.

```cmd
@echo off
type inesistente.txt 2>errori.txt
echo Errori salvati: %errorlevel%
```

```uscita
Errori salvati: 1
```
