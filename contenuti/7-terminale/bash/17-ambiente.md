---
argomento: ambiente
titolo: Ambiente e configurazione
intro: Variabili d’ambiente, PATH, alias, file di avvio e cronologia dei comandi.
---

## Leggere una variabile d’ambiente {#variabile-ambiente}
sintassi: $NOME  printenv NOME
cosa: Le variabili esportate sono visibili a tutti i programmi: `$HOME` è la tua cartella, `$USER` il tuo nome, `$PATH` l’elenco delle cartelle dei comandi.
cerca: variabile ambiente environment HOME USER PATH printenv leggere env
concetto: processo.variabile-ambiente
livello: base
prova: esegui
vedi: bash.env-comando, bash.path

`printenv NOME` stampa solo il valore e fallisce se la variabile non esiste. `env` senza argomenti le elenca tutte.

```bash
export PROGETTO="prontuario"
printenv PROGETTO
echo "${INESISTENTE:-non impostata}"
[[ -n "$HOME" ]] && echo "HOME è impostata"
```

```uscita
prontuario
non impostata
HOME è impostata
```

## Impostare una variabile solo per un comando {#env-comando}
sintassi: NOME=valore comando  env NOME=valore comando
cosa: Scritta davanti al comando, l’assegnazione vale solo per quel processo e per i suoi figli: la shell non cambia.
cerca: env variabile temporanea un solo comando prefisso ambiente processo figlio
livello: medio
prova: esegui
vedi: bash.export

```bash
MODALITA=demo bash -c 'echo "dentro: $MODALITA"'
echo "fuori: [${MODALITA:-vuota}]"
env LINGUA=it bash -c 'echo "con env: $LINGUA"'
```

```uscita
dentro: demo
fuori: [vuota]
con env: it
```

## Aggiungere una cartella al PATH {#path}
sintassi: export PATH="cartella:$PATH"
cosa: `PATH` elenca, separate da due punti, le cartelle dove la shell cerca i comandi; aggiungendone una puoi lanciare i tuoi script senza `./`.
cerca: PATH percorso comandi aggiungere cartella bin script eseguibili comando command not found
concetto: shell.path
livello: base
prova: esegui
vedi: bash.type, bash.bashrc

Metti la tua cartella all’inizio per darle la precedenza, alla fine per non coprire i comandi di sistema.

```bash
mkdir bin
printf '#!/usr/bin/env bash\necho "Ciao dal mio comando"\n' > bin/ciao
chmod +x bin/ciao
export PATH="$PWD/bin:$PATH"
ciao
```

```uscita
Ciao dal mio comando
```

## Scoprire che cos’è un comando {#type}
sintassi: type -t comando  command -v comando
cosa: `type -t` risponde `builtin`, `alias`, `function` o `file`; `command -v` stampa come verrebbe eseguito; `which` mostra il percorso.
cerca: which type command -v dove trova installato builtin command not found where
concetto: shell.trova-comando
livello: medio
prova: esegui
vedi: bash.path

Per controllare in uno script se un programma è installato: `command -v git > /dev/null`.

```bash
type -t cd
type -t ls
if command -v bash > /dev/null; then echo "bash è installato"; fi
command -v programma-inesistente || echo "non trovato"
```

```uscita
builtin
file
bash è installato
non trovato
```

## Creare un alias {#alias}
sintassi: alias nome='comando'
cosa: Un alias è un nome corto per un comando lungo; per renderlo permanente va scritto in `.bashrc`.
cerca: alias scorciatoia abbreviazione comando lungo unalias bashrc shopt expand_aliases
concetto: shell.alias
livello: base
prova: esegui
vedi: bash.bashrc

Negli script gli alias sono spenti: serve `shopt -s expand_aliases`. Per i casi con argomenti usa una funzione.

```bash
shopt -s expand_aliases
alias elenca='ls -1'
touch rubrica.csv note.txt
elenca
```

```uscita
note.txt
rubrica.csv
```

## Salvare le impostazioni in .bashrc {#bashrc}
sintassi: ~/.bashrc
cosa: Bash legge `~/.bashrc` a ogni nuovo terminale: qui metti alias, funzioni e modifiche a `PATH`. Dopo una modifica, `source ~/.bashrc` la applica subito.
cerca: bashrc bash_profile profilo configurazione avvio alias permanente source login
concetto: shell.profilo
livello: medio
prova: sintassi
vedi: bash.alias, bash.path

Per le shell di login (SSH, Git Bash) si legge `~/.bash_profile`: di solito richiama `.bashrc`.

```bash
echo "alias ll='ls -lh'" >> ~/.bashrc
echo 'export PATH="$HOME/bin:$PATH"' >> ~/.bashrc
source ~/.bashrc
```

## Rivedere i comandi già scritti {#history}
sintassi: history  Ctrl+R  !!
cosa: `history` elenca i comandi precedenti; Ctrl+R cerca scrivendo una parte del comando; `!!` ripete l’ultimo e `!n` il numero n.
cerca: history cronologia comandi precedenti ctrl+r ricerca ripetere !! storico
concetto: shell.cronologia
livello: base
prova: sintassi

La cronologia è salvata in `~/.bash_history`. Un comando che comincia con uno spazio non viene registrato, se `HISTCONTROL=ignorespace`.

```bash
history | tail -n 5
history | grep "git commit"
```

## Leggere la guida di un comando {#guida}
sintassi: comando --help   help comando   man comando
cosa: `--help` stampa l’uso breve di un programma, `help cd` spiega i comandi interni della shell e `man comando` apre il manuale completo (Spazio scorre, `q` esce).
cerca: guida aiuto manuale help man --help documentazione opzioni come si usa manpage
concetto: shell.guida
livello: base
prova: esegui
uscita: varia
vedi: bash.type

Git Bash non ha `man`: usa `--help` e la documentazione online. Su macOS `ls --help` non esiste, ma `man ls` sì.

```bash
help pwd | head -n 1
ls --help | head -n 1
```

## Conoscere il sistema operativo {#uname}
sintassi: uname -s -m -r
cosa: `uname -s` stampa il nome del sistema (Linux, Darwin, MINGW per Git Bash), `-m` l’architettura, `-r` la versione del kernel.
cerca: sistema operativo uname linux darwin windows piattaforma architettura os
concetto: processo.sistema
livello: medio
prova: esegui
uscita: varia
vedi: bash.variabile-ambiente

Per uno script che si comporta in modo diverso su sistemi diversi usa `case "$(uname -s)" in`.

```bash
case "$(uname -s)" in
  Linux*)  echo "Linux" ;;
  Darwin*) echo "macOS" ;;
  MINGW*)  echo "Windows (Git Bash)" ;;
  *)       echo "altro" ;;
esac
```
