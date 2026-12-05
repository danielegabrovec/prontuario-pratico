---
argomento: rete-sistema
titolo: Rete e sistema
intro: Controllare la rete, i processi e il PATH dal Prompt dei comandi. Quasi tutti gli esempi toccano il sistema e non vengono eseguiti.
---

## Vedere la configurazione di rete {#ipconfig-rete}
sintassi: ipconfig [/all] [/flushdns]
cosa: Mostra gli indirizzi IP, la maschera e il gateway di ogni scheda di rete. `/all` aggiunge indirizzo fisico, server DNS e DHCP; `/flushdns` svuota la cache dei nomi.
cerca: ip indirizzo rete scheda gateway dns dhcp ifconfig mac configurazione
livello: base
prova: fermo
vedi: cmd.ping-risposta

Con `/release` e `/renew` rilasci e richiedi di nuovo l’indirizzo: la connessione si interrompe per qualche secondo.

```cmd
ipconfig
ipconfig /all
ipconfig /flushdns
```

## Controllare se un indirizzo risponde {#ping-risposta}
sintassi: ping [-n quante] indirizzo
cosa: Manda dei pacchetti all’indirizzo e mostra se risponde e in quanto tempo. `-n` fissa il numero di prove (4 per impostazione predefinita); `-t` continua finché non premi Ctrl+C.
cerca: ping raggiungibile rete host risposta latenza connessione test internet
livello: base
prova: esegui
vedi: cmd.ipconfig-rete, cmd.and-or-concatena

Un computer può essere acceso e non rispondere al ping, perché il firewall lo blocca. `127.0.0.1` è il computer stesso.

```cmd
@echo off
ping -n 1 127.0.0.1 >nul && echo Il computer risponde
```

```uscita
Il computer risponde
```

## Trovare dove si trova un comando {#where-percorso}
sintassi: where programma
cosa: Stampa il percorso completo dei programmi che hanno quel nome, nella cartella corrente e in quelle del PATH. Utile per capire quale versione viene lanciata.
cerca: which percorso eseguibile programma path non riconosciuto come comando interno
concetto: shell.trova-comando
livello: base
prova: esegui
uscita: varia
vedi: cmd.path-aggiungi

Se il programma non si trova, `where` imposta `errorlevel` a 1.

```cmd
@echo off
where cmd
```

## Elencare i processi {#tasklist-processi}
sintassi: tasklist [/fi "filtro"] [/nh]
cosa: Elenca i processi in esecuzione con il numero PID e la memoria. `/fi "imagename eq cmd.exe"` filtra per nome, `/nh` toglie l’intestazione.
cerca: processi in esecuzione pid memoria task manager ps elenco programmi attivi
concetto: shell.processi
livello: base
prova: esegui
uscita: varia
vedi: cmd.taskkill-termina

```cmd
@echo off
tasklist /fi "imagename eq cmd.exe" /nh
```

## Terminare un processo {#taskkill-termina}
sintassi: taskkill /im nome.exe [/f] [/t] · taskkill /pid numero
cosa: Chiude i processi con quel nome o con quel PID. Senza `/f` chiede al programma di chiudersi; con `/f` lo forza e perdi il lavoro non salvato; `/t` chiude anche i processi figli.
cerca: kill terminare chiudere processo bloccato forzare pid programma non risponde
concetto: shell.termina
livello: medio
prova: fermo
vedi: cmd.tasklist-processi

Cerca il PID con `tasklist` prima: `/im` chiude tutti i processi con quel nome, non uno solo.

```cmd
taskkill /im notepad.exe
taskkill /pid 4120 /f
```

## Leggere le informazioni sul sistema {#systeminfo-sistema}
sintassi: systeminfo [| findstr testo]
cosa: Mostra versione e build di Windows, processore, memoria, data di installazione e aggiornamenti. Ci mette qualche secondo; filtralo con `findstr`.
cerca: informazioni computer versione windows memoria build processore hardware sistema operativo
livello: base
prova: doc
vedi: cmd.findstr-cerca

Le etichette sono nella lingua di Windows: in italiano «Nome SO» al posto di «OS Name».

```cmd
systeminfo | findstr /b /c:"OS Name" /c:"System Type"
```

## Leggere la guida di un comando {#help-guida}
sintassi: help comando · comando /?
cosa: `help` da solo elenca i comandi interni; `help dir` o `dir /?` spiega la sintassi e le opzioni di un comando. Il testo è nella lingua di Windows.
cerca: guida aiuto help manuale opzioni sintassi man documentazione come si usa
concetto: shell.guida
livello: base
prova: esegui
uscita: varia
vedi: cmd.where-percorso

Per i programmi esterni la guida è quasi sempre `programma /?`; `help` conosce solo i comandi interni e pochi altri.

```cmd
@echo off
dir /? | findstr /b "DIR"
```

## Creare un alias con doskey {#doskey-alias}
sintassi: doskey nome=comando $*
cosa: `doskey` crea una macro, cioè un nome breve per un comando; `$*` passa gli argomenti scritti dopo il nome. Vale soltanto nella finestra in cui la crei.
cerca: alias macro scorciatoia abbreviazione comando lungo doskey ll cronologia
concetto: shell.alias
livello: medio
prova: doc
vedi: cmd.where-percorso

Le macro non funzionano dentro i file batch. Per averle sempre, lancia `cmd /k` con un file di avvio, ad esempio `cmd /k "%USERPROFILE%\alias.cmd"`.

```cmd
doskey ll=dir /b $*
ll *.txt
doskey /macros
```

## Aggiungere una cartella al PATH {#path-aggiungi}
sintassi: set "PATH=%PATH%;cartella" · setx variabile valore
cosa: `set` cambia il PATH solo per la finestra e i programmi che lancia, e sparisce alla chiusura. `setx` scrive il valore in modo permanente, ma vale solo per le finestre aperte dopo.
cerca: path variabile ambiente permanente setx eseguibili cartella comandi sistema
concetto: shell.path
livello: avanzato
prova: fermo
vedi: cmd.where-percorso, cmd.variabile-imposta

Non usare `setx PATH "%PATH%;…"`: scrive anche i valori di sistema nel PATH dell’utente e può troncarlo a 1024 caratteri. Meglio la finestra delle Variabili d’ambiente.

```cmd
@echo off
set "PATH=%PATH%;C:\strumenti\bin"
where mio-programma
```
