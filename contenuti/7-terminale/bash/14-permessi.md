---
argomento: permessi
titolo: Permessi e utenti
intro: Chi può leggere, scrivere ed eseguire un file, e come cambiarlo. Su Windows molti comandi hanno effetto limitato.
---

## Cambiare i permessi con un numero {#permessi-numerici}
sintassi: chmod 755 file
cosa: Tre cifre per proprietario, gruppo e altri: 4 vale lettura, 2 scrittura, 1 esecuzione, e si sommano (7 = tutto, 6 = lettura e scrittura, 5 = lettura ed esecuzione).
cerca: chmod ottale 755 644 600 permessi numerici rwx proprietario gruppo Permission denied
concetto: shell.permessi
livello: base
prova: sintassi
vedi: bash.permessi-simbolici

Valori comuni: 644 per i file normali, 755 per script e cartelle, 600 per le chiavi private.

```bash
chmod 644 note.txt
chmod 755 script.sh
chmod 600 chiave.pem
```

## Cambiare i permessi con le lettere {#permessi-simbolici}
sintassi: chmod [ugoa][+-=][rwx] file
cosa: `u` proprietario, `g` gruppo, `o` altri, `a` tutti; `+` aggiunge, `-` toglie, `=` imposta esattamente quei permessi.
cerca: chmod simbolico u+x g-w o-r permessi lettere aggiungere togliere
concetto: shell.permessi
livello: base
prova: sintassi
vedi: bash.permessi-numerici, bash.chmod-x

```bash
chmod u+x script.sh
chmod go-w note.txt
chmod a=r licenza.txt
```

## Rendere eseguibile uno script {#chmod-x}
sintassi: chmod +x script.sh
cosa: Aggiunge il permesso di esecuzione, così puoi lanciare lo script con `./script.sh`; `[[ -x file ]]` lo verifica.
cerca: chmod +x eseguibile script permesso esecuzione rendere lanciare Permission denied
livello: base
prova: esegui
vedi: bash.eseguire-script

Su un disco Windows (NTFS) il bit non sempre viene conservato: Git Bash lo deduce dallo shebang.

```bash
printf '#!/usr/bin/env bash\necho ciao\n' > saluta.sh
chmod +x saluta.sh
[[ -x saluta.sh ]] && echo "eseguibile"
./saluta.sh
```

```uscita
eseguibile
ciao
```

## Leggere i permessi di un file {#permessi-leggi}
sintassi: ls -l file  stat -c %A file
cosa: La prima colonna di `ls -l` mostra tipo e permessi (`-rwxr-xr--`): tre gruppi di `rwx` per proprietario, gruppo e altri.
cerca: leggere permessi ls -l stat rwx colonna significato proprietario controllare
livello: base
prova: sintassi

Un trattino al posto della lettera vuol dire permesso assente; `d` iniziale indica una cartella.

```bash
ls -l script.sh
stat -c '%A %U %n' script.sh
```

## Cambiare il proprietario {#chown}
sintassi: chown utente:gruppo file
cosa: Cambia utente e gruppo proprietari di un file; di solito serve l’amministratore. Con `-R` agisce sull’intera cartella.
cerca: chown proprietario utente gruppo cambiare owner chgrp ricorsivo Operation not permitted
livello: medio
prova: fermo

```bash
sudo chown anna:staff relazione.txt
sudo chown -R www-data:www-data /var/www/sito
```

## Impostare i permessi dei nuovi file {#umask}
sintassi: umask valore
cosa: La maschera dice quali permessi togliere ai file creati: con `022` i nuovi file sono 644 e le cartelle 755; con `077` solo tu puoi leggerli.
cerca: umask maschera permessi predefiniti nuovi file creazione 022 077
livello: avanzato
prova: esegui

`umask` senza argomenti mostra il valore attuale. Dura finché la shell resta aperta.

```bash
umask 077
umask
```

```uscita
0077
```

## Eseguire un comando come amministratore {#sudo}
sintassi: sudo comando
cosa: Esegue il comando con i privilegi di amministratore, dopo aver chiesto la tua password; `sudo -u utente` lo esegue come un altro utente.
cerca: sudo amministratore root privilegi permesso negato permission denied superutente
livello: base
prova: fermo

Usalo solo quando serve e leggi il comando due volte: con `sudo` nessun controllo ti ferma. Non fa parte di Git Bash: su Windows servono un terminale da amministratore o il `sudo` di Windows 11.

```bash
sudo apt install curl
sudo -u postgres psql
```

## Cambiare i permessi di un’intera cartella {#chmod-r}
sintassi: find cartella -type f -exec chmod 644 {} +
cosa: `chmod -R` applica gli stessi permessi a file e cartelle; con `find` puoi dare 644 ai file e 755 alle cartelle.
cerca: chmod ricorsivo -R cartella tutti file sottocartelle find permessi diversi
livello: avanzato
prova: sintassi
vedi: bash.find-exec

Evita `chmod -R 755`: renderebbe eseguibili anche tutti i file di testo.

```bash
find sito -type d -exec chmod 755 {} +
find sito -type f -exec chmod 644 {} +
```
