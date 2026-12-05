---
argomento: funzioni-script
titolo: Funzioni e script
intro: Scrivere uno script, eseguirlo, definire funzioni, gestire gli errori con set e trap.
---

## Scrivere la prima riga di uno script {#shebang}
sintassi: #!/usr/bin/env bash
cosa: La riga `#!` (shebang) dice al sistema quale interprete usare quando lanci il file direttamente; deve essere la prima riga.
cerca: shebang interprete prima riga #! env bash script sh hashbang
livello: base
ex: pl:bash/bash-script-debug#1
prova: esegui
vedi: bash.eseguire-script

Salva il file con fine riga LF: i ritorni a capo di Windows rompono lo shebang.

```bash
cat > saluta.sh <<'FINE'
#!/usr/bin/env bash
echo "Ciao dallo script"
FINE
head -n 1 saluta.sh
bash saluta.sh
```

```uscita
#!/usr/bin/env bash
Ciao dallo script
```

## Scrivere un commento {#commento}
sintassi: # testo
cosa: Dal cancelletto `#` a fine riga Bash ignora tutto. Per più righe non esiste una sintassi apposta: si usa un `#` per riga, o un here document dato a `:`.
cerca: commento commentare nota spiegazione cancelletto hash multiriga ignorare riga
concetto: avvio.commento
livello: base
prova: esegui
vedi: bash.shebang

`#` vale solo all’inizio di una parola: in `echo a#b` non è un commento.

```bash
# commento su una riga
echo "visibile" # commento a fine riga
echo a#b
: <<'NOTA'
Blocco di più righe
che la shell non esegue
NOTA
echo "fine"
```

```uscita
visibile
a#b
fine
```

## Eseguire uno script {#eseguire-script}
sintassi: bash script.sh  ./script.sh
cosa: Con `bash script.sh` lo script parte senza altri passaggi; con `./script.sh` serve prima il permesso di esecuzione (`chmod +x`).
cerca: eseguire lanciare script chmod +x ./ command not found Permission denied
concetto: avvio.eseguire
livello: base
ex: pl:bash/bash-script-debug#2
prova: esegui
vedi: bash.shebang, bash.permessi-numerici

Il `./` è obbligatorio: la shell cerca i comandi nel `PATH`, non nella cartella corrente, e senza risponde «command not found». «Permission denied» vuol dire che manca `chmod +x`.

```bash
printf '#!/usr/bin/env bash\necho "Eseguito con $0"\n' > saluta.sh
bash saluta.sh
chmod +x saluta.sh
./saluta.sh
```

```uscita
Eseguito con saluta.sh
Eseguito con ./saluta.sh
```

## Definire una funzione {#funzione}
sintassi: nome() { comandi; }
cosa: Raggruppa dei comandi sotto un nome; i parametri arrivano come `$1`, `$2`… e le funzioni si chiamano come i comandi.
cerca: funzione definire function parametri $1 chiamare riutilizzare subroutine
concetto: funzione.definisci
livello: base
ex: pl:bash/bash-flusso-processi#3
prova: esegui
vedi: bash.local, bash.return

La funzione va definita prima del punto in cui viene chiamata.

```bash
saluta() {
  echo "Ciao, $1!"
}
saluta Anna
saluta "Marco Conti"
```

```uscita
Ciao, Anna!
Ciao, Marco Conti!
```

## Tenere le variabili dentro la funzione {#local}
sintassi: local nome=valore
cosa: `local` limita la variabile alla funzione; senza, ogni variabile assegnata è globale e può sovrascrivere quella dello script.
cerca: local variabile locale ambito scope funzione globale sovrascrivere
livello: base
prova: esegui
vedi: bash.funzione

```bash
contatore=10
incrementa() {
  local contatore=0
  contatore=$((contatore + 1))
  echo "dentro: $contatore"
}
incrementa
echo "fuori: $contatore"
```

```uscita
dentro: 1
fuori: 10
```

## Restituire un esito con return {#return}
sintassi: return codice
cosa: `return` termina la funzione con un codice da 0 a 255: 0 vuol dire riuscita e vale come vero in un `if`. Per restituire un testo, stampalo con `echo`.
cerca: return valore restituire funzione codice uscita output echo risultato
livello: base
ex: pl:bash/bash-ref-flusso-argomenti#5
prova: esegui
vedi: bash.funzione, bash.ultimo-esito

Il testo stampato si cattura con `risultato=$(funzione)`.

```bash
maggiorenne() {
  (( $1 >= 18 )) && return 0
  return 1
}
maggiorenne 20 && echo "20: sì"
maggiorenne 15 || echo "15: no"
doppio() { echo $(( $1 * 2 )); }
risultato=$(doppio 21)
echo "$risultato"
```

```uscita
20: sì
15: no
42
```

## Leggere l’esito dell’ultimo comando {#ultimo-esito}
sintassi: $?
cosa: Contiene lo stato di uscita dell’ultimo comando: 0 è successo, qualsiasi altro numero è un errore.
cerca: exit status codice uscita $? esito ultimo comando errore successo return code
concetto: shell.ultimo-esito
livello: base
ex: pl:bash/bash-ref-flusso-argomenti#4
prova: esegui
vedi: bash.exit, bash.set-e

Ogni comando aggiorna `$?`: salvalo subito in una variabile se ti serve dopo.

```bash
printf 'Anna\n' > nomi.txt
grep -q "Anna" nomi.txt
echo "cercata Anna: $?"
grep -q "Marco" nomi.txt
echo "cercato Marco: $?"
```

```uscita
cercata Anna: 0
cercato Marco: 1
```

## Terminare lo script con un codice {#exit}
sintassi: exit codice
cosa: Ferma lo script (o la shell) con il codice indicato; chi ti ha lanciato lo legge in `$?`.
cerca: exit uscire terminare script codice errore fine status
concetto: processo.esci
livello: base
prova: esegui
vedi: bash.ultimo-esito

Per convenzione `exit 0` è successo, `exit 1` errore generico e `exit 2` uso sbagliato.

```bash
bash -c 'echo "prima"; exit 3; echo "dopo"'
echo "lo script è uscito con $?"
```

```uscita
prima
lo script è uscito con 3
```

## Fermare lo script al primo errore {#set-e}
sintassi: set -e
cosa: Dopo `set -e` la shell termina appena un comando fallisce, invece di continuare con i dati sbagliati.
cerca: set -e errexit fermare errore primo fallimento script robusto abort
concetto: shell.errore-stop
livello: medio
prova: esegui
vedi: bash.set-u, bash.pipefail

Non scatta nei comandi dentro un `if`, in una catena `&&` o `||`. Per un controllo sicuro usa `set -euo pipefail` in cima agli script.

```bash
bash -c 'set -e; echo "uno"; false; echo "due"'
echo "stato: $?"
```

```uscita
uno
stato: 1
```

## Segnalare le variabili non definite {#set-u}
sintassi: set -u
cosa: Con `set -u` usare una variabile mai assegnata è un errore e non un testo vuoto: scopre i refusi nei nomi.
cerca: set -u nounset variabile non definita unbound variable refuso errore
livello: medio
ex: pl:bash/bash-script-debug#5
prova: esegui
vedi: bash.set-e, bash.argomento-predefinito

Per le variabili facoltative usa un valore di riserva: `${nome:-}`.

```bash
bash -c 'set -u; nome="Anna"; echo "Ciao $nome"; echo "Ciao $nmoe"' || echo "lo script si è fermato"
```

```uscita
Ciao Anna
bash: line 1: nmoe: unbound variable
lo script si è fermato
```

## Far fallire le pipe {#pipefail}
sintassi: set -o pipefail
cosa: Normalmente una pipe riporta lo stato dell’ultimo comando; con `pipefail` fallisce se fallisce uno qualsiasi.
cerca: pipefail pipe errore stato fallimento pipeline set -o set -euo
livello: medio
ex: pl:bash/bash-pipeline#5
prova: esegui
vedi: bash.pipe, bash.set-e

```bash
false | true
echo "senza pipefail: $?"
set -o pipefail
false | true
echo "con pipefail: $?"
```

```uscita
senza pipefail: 0
con pipefail: 1
```

## Fare pulizia alla fine con trap {#trap}
sintassi: trap comando EXIT
cosa: `trap ... EXIT` esegue il comando quando lo script termina, anche per un errore o per `exit`: serve a cancellare i file temporanei.
cerca: trap EXIT pulizia cleanup segnali ctrl+c file temporanei finalmente
concetto: errore.finalmente
livello: avanzato
ex: pl:bash/bash-ref-flusso-argomenti#6
prova: esegui
vedi: bash.mktemp

Con `trap comando INT TERM` intercetti anche Ctrl+C e la richiesta di chiusura.

```bash
pulizia() {
  rm -f lavoro.tmp
  echo "pulizia fatta"
}
trap pulizia EXIT
echo "dati" > lavoro.tmp
echo "lavoro in corso"
```

```uscita
lavoro in corso
pulizia fatta
```

## Caricare un altro file di comandi {#source}
sintassi: source file  . file
cosa: Esegue il file nella shell corrente, così variabili e funzioni che definisce restano disponibili.
cerca: source include importare caricare file config funzioni libreria punto
concetto: modulo.importa
livello: medio
prova: esegui

Con `bash file` invece il file gira in un processo a parte e le sue variabili spariscono.

```bash
printf 'saluto="Buongiorno"\nsaluta() { echo "$saluto, $1"; }\n' > libreria.sh
source ./libreria.sh
saluta "Anna"
```

```uscita
Buongiorno, Anna
```

## Controllare e tracciare uno script {#debug-script}
sintassi: bash -n script.sh  bash -x script.sh
cosa: `-n` controlla la sintassi senza eseguire; `-x` stampa ogni comando, con le variabili già espanse, prima di eseguirlo.
cerca: debug tracciare traccia -x -n sintassi controllare errori script verbose
concetto: debug.stampa-valore
livello: medio
ex: pl:bash/bash-script-debug#3
prova: esegui

Dentro lo script, `set -x` e `set +x` attivano e disattivano la traccia solo per un tratto.

```bash
printf 'nome=Anna\necho "Ciao $nome"\n' > prova.sh
bash -n prova.sh && echo "sintassi ok"
bash -x prova.sh
```

```uscita
sintassi ok
+ nome=Anna
+ echo 'Ciao Anna'
Ciao Anna
```
