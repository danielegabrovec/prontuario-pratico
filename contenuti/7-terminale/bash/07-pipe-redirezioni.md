---
argomento: pipe-redirezioni
titolo: Pipe e redirezioni
intro: Collegare i comandi tra loro e dirottare ingresso, uscita ed errori su file.
---

## Collegare due comandi con una pipe {#pipe}
sintassi: comando1 | comando2
cosa: L’output del primo comando diventa l’input del secondo: così si costruiscono catene di filtri.
cerca: pipe pipeline tubo catena comandi stdout stdin collegare barra verticale
concetto: shell.pipe
livello: base
ex: pl:bash/bash-pipeline#1
prova: esegui
vedi: bash.scrivi-file, bash.pipefail

Con `set -o pipefail` la catena fallisce se fallisce uno qualsiasi dei comandi, non solo l’ultimo.

```bash
printf 'pera\nmela\nbanana\n' | sort | head -n 2
```

```uscita
banana
mela
```

## Salvare l’output in un file {#scrivi-file}
sintassi: comando > file
cosa: Scrive l’output del comando nel file, creandolo o sostituendo tutto il contenuto che aveva.
cerca: redirezione output salvare file sovrascrivere maggiore stdout scrivere
concetto: shell.reindirizza
livello: base
ex: pl:bash/bash-pipeline#3
prova: esegui
vedi: bash.aggiungi-file

Per non sovrascrivere per sbaglio, attiva `set -o noclobber`: servirà `>|` per forzare.

```bash
echo "prima versione" > nota.txt
echo "seconda versione" > nota.txt
cat nota.txt
```

```uscita
seconda versione
```

## Aggiungere l’output in fondo a un file {#aggiungi-file}
sintassi: comando >> file
cosa: Accoda l’output alla fine del file, che viene creato se non esiste, senza toccare il resto.
cerca: append accodare aggiungere fondo log file doppio maggiore
concetto: shell.aggiungi-output
livello: base
prova: esegui
vedi: bash.scrivi-file

```bash
echo "Anna Bianchi" > rubrica.txt
echo "Marco Conti" >> rubrica.txt
echo "Giulia Amato" >> rubrica.txt
cat rubrica.txt
```

```uscita
Anna Bianchi
Marco Conti
Giulia Amato
```

## Leggere l’input da un file {#redirect-input}
sintassi: comando < file
cosa: Il file diventa lo standard input del comando, come se lo scrivessi da tastiera; `wc -l < file` stampa il numero senza il nome.
cerca: stdin ingresso input redirezione minore leggere da file
livello: base
prova: esegui
vedi: bash.wc

```bash
printf 'Anna\nMarco\nGiulia\n' > nomi.txt
wc -l < nomi.txt
sort -r < nomi.txt
```

```uscita
3
Marco
Giulia
Anna
```

## Separare gli errori dall’output {#redirect-errori}
sintassi: comando 2> file
cosa: Il numero 2 indica lo standard error: `2>` manda sul file solo i messaggi di errore, mentre l’output normale resta sullo schermo.
cerca: stderr errori redirezione 2> file log separare messaggi errore
concetto: shell.reindirizza-errori
livello: base
ex: pl:bash/bash-pipeline#4
prova: esegui
vedi: bash.redirect-2-1, bash.dev-null

```bash
cat nonesiste.txt 2> errori.log
echo "stato: $?"
cat errori.log
```

```uscita
stato: 1
cat: nonesiste.txt: No such file or directory
```

## Unire errori e output {#redirect-2-1}
sintassi: comando > file 2>&1
cosa: `2>&1` manda lo standard error dove va lo standard output; l’ordine conta: prima `> file`, poi `2>&1`.
cerca: stderr stdout unire 2>&1 errori output stesso file redirezione
livello: avanzato
prova: esegui
vedi: bash.redirect-errori, bash.redirect-tutto

Scritto come `2>&1 > file` non funziona come speri: gli errori vanno ancora sullo schermo.

```bash
{ echo "tutto bene"; cat nonesiste.txt; } > registro.log 2>&1
cat registro.log
```

```uscita
tutto bene
cat: nonesiste.txt: No such file or directory
```

## Reindirizzare output ed errori insieme {#redirect-tutto}
sintassi: comando &> file
cosa: Scorciatoia di Bash per `> file 2>&1`; con `&>>` accoda invece di sovrascrivere.
cerca: stdout stderr insieme &> &>> redirezione abbreviata bash tutto
livello: medio
prova: esegui
vedi: bash.redirect-2-1

`&>` non esiste in `sh` puro: negli script portabili usa `> file 2>&1`.

```bash
{ echo "ok"; cat nonesiste.txt; } &> tutto.log
wc -l < tutto.log
```

```uscita
2
```

## Scartare l’output con /dev/null {#dev-null}
sintassi: comando > /dev/null 2>&1
cosa: `/dev/null` è un file che butta via tutto quello che riceve: serve a mettere a tacere un comando e a guardare solo il suo stato di uscita.
cerca: silenzio nascondere output scartare null quiet zittire errori
livello: base
prova: esegui
vedi: bash.redirect-errori

```bash
echo "rumore inutile" > /dev/null
ls nonesiste > /dev/null 2>&1
echo "stato: $?"
```

```uscita
stato: 2
```

## Scrivere su file e sullo schermo insieme {#tee}
sintassi: comando | tee file
cosa: `tee` copia l’input sia sullo schermo sia nel file; con `-a` accoda invece di sovrascrivere.
cerca: tee salvare e mostrare duplicare output log file schermo contemporaneamente
livello: medio
prova: esegui

Serve anche per scrivere in un file protetto, su Linux e macOS: `echo riga | sudo tee -a /etc/hosts`.

```bash
echo "Anna Bianchi" | tee rubrica.txt
echo "Marco Conti" | tee -a rubrica.txt
wc -l < rubrica.txt
```

```uscita
Anna Bianchi
Marco Conti
2
```

## Scrivere un testo su più righe {#heredoc}
sintassi: comando <<FINE ... FINE
cosa: L’here document passa al comando le righe fino alla parola di chiusura; le variabili vengono espanse, a meno che la parola sia tra apici.
cerca: heredoc here document testo multiriga delimitatore stdin cat <<
concetto: testo.multiriga
livello: medio
ex: pl:bash/bash-ref-input-espansioni#6
prova: esegui
vedi: bash.herestring

Con `<<'FINE'` il testo resta letterale; con `<<-FINE` si ignorano i tab iniziali.

```bash
nome="Anna"
cat <<FINE > lettera.txt
Ciao $nome,
ti scrivo da un file.
FINE
cat <<'FINE'
Resta letterale: $nome
FINE
cat lettera.txt
```

```uscita
Resta letterale: $nome
Ciao Anna,
ti scrivo da un file.
```

## Passare una stringa come input {#herestring}
sintassi: comando <<< "testo"
cosa: La here string manda una stringa allo standard input di un comando, senza `echo` e senza pipe.
cerca: here string stringa input <<< stdin variabile read senza pipe
livello: avanzato
prova: esegui
vedi: bash.heredoc

Utile con `read`, perché non crea una sottoshell come fa `echo ... | read`.

```bash
nome="Anna Bianchi"
read -r nome_proprio cognome <<< "$nome"
echo "$cognome, $nome_proprio"
tr 'a-z' 'A-Z' <<< "ciao"
```

```uscita
Bianchi, Anna
CIAO
```

## Usare l’output di un comando come un file {#sostituzione-processo}
sintassi: comando <(altro comando)
cosa: La sostituzione di processo fornisce l’output di un comando come se fosse un file: serve ai programmi che vogliono due file in ingresso.
cerca: process substitution <() diff comm confrontare due output file virtuale
livello: avanzato
prova: esegui

Solo Bash e Zsh la conoscono: in `sh` puro non esiste.

```bash
printf 'Anna\nMarco\n' > prima.txt
printf 'Marco\nAnna\nGiulia\n' > dopo.txt
echo "Nuovi:"
comm -13 <(sort prima.txt) <(sort dopo.txt)
```

```uscita
Nuovi:
Giulia
```

## Stampare un messaggio con echo {#echo}
sintassi: echo [-n] "testo"
cosa: Scrive il testo sullo schermo seguito da un a capo; con `-n` l’a capo non viene aggiunto. Le variabili si espandono solo tra virgolette doppie.
cerca: echo stampare scrivere messaggio output print console hello world printf
concetto: avvio.ciao-mondo
livello: base
prova: esegui
vedi: bash.printf-testo, bash.stampa-errore

Se il testo viene da una variabile e può iniziare con `-`, usa `printf '%s\n' "$testo"`: `echo` lo scambierebbe per un’opzione.

```bash
nome="Anna"
echo "Ciao, $nome"
echo 'Nessuna espansione: $nome'
echo -n "senza a capo, "
echo "e di seguito"
```

```uscita
Ciao, Anna
Nessuna espansione: $nome
senza a capo, e di seguito
```

## Stampare sull’errore standard {#stampa-errore}
sintassi: echo "messaggio" >&2
cosa: `>&2` manda il testo sullo standard error: i messaggi di errore restano separati dai dati che lo script produce.
cerca: stderr stampare errore messaggio >&2 echo errori script diagnostica
concetto: avvio.stampa-errore
livello: base
prova: esegui
vedi: bash.redirect-errori

```bash
echo "dati"
echo "attenzione: file mancante" >&2
echo "fine"
```

```uscita
dati
attenzione: file mancante
fine
```
