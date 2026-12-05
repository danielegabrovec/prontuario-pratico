---
argomento: processi
titolo: Processi e job
intro: Eseguire comandi in background, aspettarli, fermarli e misurarne il tempo.
---

## Eseguire un comando in background {#sfondo}
sintassi: comando &
cosa: Con la `&` finale il comando parte in background e la shell torna subito disponibile; `wait` aspetta che finisca.
cerca: background sfondo & parallelo asincrono lanciare processo non bloccare
concetto: shell.sfondo
livello: base
prova: esegui
vedi: bash.wait, bash.job

```bash
(sleep 0.3; echo "lavoro finito") &
echo "intanto continuo"
wait
```

```uscita
intanto continuo
lavoro finito
```

## Aspettare un processo in background {#wait}
sintassi: wait [pid]
cosa: Blocca la shell finché il processo indicato (o tutti i figli, senza argomenti) termina; restituisce il suo stato di uscita.
cerca: wait attendere aspettare processo figlio $! pid terminare sincronizzare
livello: base
ex: pl:bash/bash-flusso-processi#4
prova: esegui
vedi: bash.sfondo, bash.pid

```bash
sleep 1 &
pid=$!
echo "in attesa"
wait "$pid"
echo "finito con stato $?"
```

```uscita
in attesa
finito con stato 0
```

## Conoscere i PID: $$ e $! {#pid}
sintassi: $$  $!
cosa: `$$` è il numero di processo della shell o dello script in corso; `$!` quello dell’ultimo comando lanciato in background.
cerca: pid process id $$ $! numero processo identificativo ultimo background
livello: avanzato
prova: esegui
vedi: bash.wait, bash.kill

`$$` serve a creare nomi di file temporanei unici: `/tmp/lavoro.$$`.

```bash
sleep 1 &
[[ $$ =~ ^[0-9]+$ ]] && echo "PID dello script: un numero"
[[ $! =~ ^[0-9]+$ ]] && echo "PID dell’ultimo background: un numero"
wait
```

```uscita
PID dello script: un numero
PID dell’ultimo background: un numero
```

## Gestire i job con jobs, fg e bg {#job}
sintassi: jobs  fg %1  bg %1
cosa: `jobs` elenca i lavori della shell; `fg %1` porta il lavoro 1 in primo piano, `bg %1` lo fa ripartire in background. Ctrl+Z sospende il comando in corso.
cerca: jobs fg bg sospendere ctrl+z riprendere primo piano lavori terminale interattivo
livello: medio
prova: sintassi

Funzionano nel terminale interattivo: negli script i job non sono controllabili così.

```bash
sleep 100 &
jobs
fg %1
```

## Elencare i processi {#ps}
sintassi: ps aux
cosa: Mostra i processi in esecuzione con utente, PID e comando; per cercarne uno filtra con `grep`.
cerca: processi elenco ps aux top lista running cercare processo pid tasklist Get-Process
concetto: shell.processi
livello: base
prova: sintassi
vedi: bash.kill

In Git Bash `ps` elenca solo i processi MSYS: con `ps -W` vedi anche quelli di Windows. Su Linux e macOS `pgrep nome` stampa solo i PID, ma in Git Bash non c’è.

```bash
ps aux | grep "[n]ode"
ps -p "$$"
```

## Terminare un processo {#kill}
sintassi: kill [-segnale] pid
cosa: Invia un segnale al processo: di base `TERM` (chiusura gentile); `kill -9 pid` lo uccide senza dargli il tempo di pulire.
cerca: kill terminare fermare uccidere processo segnale SIGTERM SIGKILL pid
concetto: shell.termina
livello: base
prova: esegui
vedi: bash.pid, bash.trap

Prova prima la chiusura gentile, `-9` solo se non funziona; un processo chiuso da `kill` ha stato 128 più il numero del segnale. In Git Bash `kill` vale per i processi MSYS: per un programma Windows usa `taskkill`.

```bash
sleep 30 &
pid=$!
kill "$pid"
wait "$pid"
echo "stato: $?"
```

```uscita
stato: 143
```

## Far continuare un comando dopo la chiusura {#nohup}
sintassi: nohup comando > file.log 2>&1 &
cosa: `nohup` fa ignorare il segnale di chiusura del terminale: il comando continua anche se esci dalla sessione.
cerca: nohup hangup terminale chiudere sessione persistente daemon background log
livello: avanzato
prova: esegui
vedi: bash.sfondo

Se non redirigi l’output, `nohup` lo scrive nel file `nohup.out`.

```bash
nohup echo "lavoro lungo" > lavoro.log 2>&1 &
wait
cat lavoro.log
```

```uscita
lavoro lungo
```

## Fermare un comando dopo un tempo massimo {#timeout}
sintassi: timeout secondi comando
cosa: Lancia il comando e lo interrompe se supera i secondi indicati; in quel caso lo stato di uscita è 124.
cerca: timeout limite tempo massimo interrompere scadenza bloccato kill
concetto: asincrono.timeout
livello: medio
prova: esegui

`timeout -k 5 30 comando` manda un `kill -9` se dopo 5 secondi non si è chiuso.

```bash
timeout 1 sleep 5
echo "stato: $?"
timeout 5 echo "veloce"
```

```uscita
stato: 124
veloce
```

## Misurare quanto dura un comando {#time}
sintassi: time comando
cosa: Esegue il comando e, alla fine, stampa il tempo reale (`real`), quello di calcolo (`user`) e quello di sistema (`sys`).
cerca: time misurare durata tempo esecuzione prestazioni benchmark cronometro
concetto: data.misura-tempo
livello: base
prova: esegui
uscita: varia

`time` è una parola riservata di Bash: misura anche intere pipe.

```bash
time sleep 1
```

## Aspettare qualche secondo {#sleep}
sintassi: sleep secondi
cosa: Ferma lo script per il tempo indicato; accetta decimali (`0.5`) e suffissi `m`, `h`, `d` con GNU.
cerca: sleep pausa attesa ritardo secondi aspettare fermare script
concetto: data.pausa
livello: base
prova: esegui

```bash
echo "inizio"
sleep 0.5
echo "dopo mezzo secondo"
```

```uscita
inizio
dopo mezzo secondo
```
