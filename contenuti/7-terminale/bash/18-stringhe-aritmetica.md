---
argomento: stringhe-aritmetica
titolo: Stringhe, aritmetica e date
intro: Tagliare e trasformare il testo di una variabile, fare calcoli, formattare con printf e lavorare con le date.
---

## Togliere un prefisso {#togli-prefisso}
sintassi: ${nome#prefisso}  ${nome##prefisso}
cosa: Toglie dall’inizio il più corto testo che corrisponde al modello; con due cancelletti toglie il più lungo.
cerca: rimuovere prefisso inizio stringa ${var#} ${var##} tagliare parametro expansion
livello: medio
ex: pl:bash/bash-ref-input-espansioni#5
prova: esegui
vedi: bash.togli-suffisso

Il modello usa i caratteri jolly (`*`, `?`), non le espressioni regolari.

```bash
file="report-2027-maggio.csv"
echo "${file#report-}"
echo "${file#*-}"
echo "${file##*-}"
```

```uscita
2027-maggio.csv
2027-maggio.csv
maggio.csv
```

## Togliere un suffisso {#togli-suffisso}
sintassi: ${nome%suffisso}  ${nome%%suffisso}
cosa: Toglie dalla fine il più corto testo che corrisponde al modello; con due percentuali toglie il più lungo.
cerca: rimuovere suffisso fine stringa ${var%} ${var%%} tagliare parametro expansion
livello: medio
prova: esegui
vedi: bash.togli-prefisso, bash.senza-estensione

Per ricordare: il cancelletto sta a sinistra sulla tastiera, la percentuale a destra.

```bash
file="report-2027.csv"
echo "${file%.csv}"
echo "${file%-*}"
```

```uscita
report-2027
report
```

## Ricavare l’estensione di un file {#estensione}
sintassi: ${nome##*.}
cosa: Toglie tutto fino all’ultimo punto e lascia l’estensione; se il nome non ha punti restituisce il nome intero.
cerca: estensione file suffisso tipo .csv ultimo punto nome file
concetto: percorso.estensione
livello: base
prova: esegui
vedi: bash.senza-estensione

```bash
for nome in rubrica.csv archivio.tar.gz; do
  echo "${nome##*.}"
done
```

```uscita
csv
gz
```

## Togliere l’estensione da un nome {#senza-estensione}
sintassi: ${nome%.*}
cosa: Toglie l’ultima estensione; `${nome%%.*}` toglie tutto dal primo punto in poi. Serve a rinominare o convertire i file.
cerca: senza estensione rinominare nome base togliere .txt .csv stem
concetto: percorso.senza-estensione
livello: base
prova: esegui
vedi: bash.estensione, bash.togli-suffisso

```bash
nome="archivio.tar.gz"
echo "${nome%.*}"
echo "${nome%%.*}"
echo "${nome%.gz}.zip"
```

```uscita
archivio.tar
archivio
archivio.tar.zip
```

## Ricavare il nome di un file da un percorso {#basename}
sintassi: basename percorso [estensione]
cosa: Stampa solo l’ultimo elemento del percorso; con un secondo argomento toglie anche quel suffisso.
cerca: basename nome file percorso togliere cartella ultimo elemento
concetto: percorso.nome-file
livello: base
prova: esegui
vedi: bash.dirname

```bash
percorso="/home/anna/progetti/rubrica.csv"
basename "$percorso"
basename "$percorso" .csv
```

```uscita
rubrica.csv
rubrica
```

## Ricavare la cartella di un file {#dirname}
sintassi: dirname percorso
cosa: Stampa il percorso senza l’ultimo elemento, cioè la cartella che contiene il file.
cerca: dirname cartella padre percorso directory contenitore togliere nome file
concetto: percorso.cartella-padre
livello: base
prova: esegui
vedi: bash.basename

Per la cartella dello script in esecuzione: `dirname "${BASH_SOURCE[0]}"`.

```bash
percorso="/home/anna/progetti/rubrica.csv"
dirname "$percorso"
dirname "$(dirname "$percorso")"
```

```uscita
/home/anna/progetti
/home/anna
```

## Sostituire un testo in una variabile {#sostituisci-variabile}
sintassi: ${nome/cerca/nuovo}  ${nome//cerca/nuovo}
cosa: Con una barra sostituisce la prima occorrenza, con due barre tutte; senza il testo nuovo la cancella.
cerca: sostituire replace variabile ${var/} ${var//} cercare testo stringa
concetto: testo.sostituisci
livello: medio
prova: esegui
vedi: bash.sed-sostituisci

Non serve richiamare `sed`: è più veloce e non crea un processo.

```bash
testo="Roma, Roma, Milano"
echo "${testo/Roma/Torino}"
echo "${testo//Roma/Torino}"
echo "${testo//, /;}"
```

```uscita
Torino, Roma, Milano
Torino, Torino, Milano
Roma;Roma;Milano
```

## Maiuscole e minuscole {#maiuscole-minuscole}
sintassi: ${nome^^}  ${nome,,}  ${nome^}
cosa: `^^` converte tutto in maiuscolo, `,,` in minuscolo, `^` mette maiuscola solo la prima lettera. Richiede Bash 4 o successivo.
cerca: maiuscolo minuscolo upper lower case convertire iniziale ${var^^} ${var,,}
concetto: testo.maiuscolo
livello: medio
prova: esegui
vedi: bash.tr-maiuscolo

Su macOS la Bash di sistema è la 3: installane una più recente.

```bash
nome="anna BIANCHI"
echo "${nome^^}"
echo "${nome,,}"
echo "${nome^}"
```

```uscita
ANNA BIANCHI
anna bianchi
Anna BIANCHI
```

## Estrarre una parte di un testo {#sottostringa}
sintassi: ${nome:inizio:lunghezza}
cosa: Prende la parte del testo a partire da una posizione (da 0) per un certo numero di caratteri; con un numero negativo conta dalla fine.
cerca: sottostringa substring estrarre caratteri posizione slice taglio ${var:0:3}
concetto: testo.sottostringa
livello: medio
prova: esegui

Prima di un numero negativo ci vuole uno spazio: `${nome: -3}`.

```bash
testo="Anna Bianchi"
echo "${testo:0:4}"
echo "${testo:5}"
echo "${testo: -7}"
```

```uscita
Anna
Bianchi
Bianchi
```

## Fare calcoli con $(( )) {#aritmetica}
sintassi: $(( espressione ))
cosa: Calcola con i numeri interi: `+ - * / % **` e le parentesi; dentro le variabili si scrivono senza dollaro. I decimali non esistono: la divisione tronca.
cerca: aritmetica calcolo somma moltiplicazione divisione resto potenza espressione numeri interi
concetto: operatore.aritmetici
livello: base
ex: pl:bash/bash-ref-input-espansioni#3
prova: esegui
vedi: bash.decimali

```bash
totale=$((3 + 4 * 2))
echo "$totale"
a=17
echo "$((a / 5)) $((a % 5)) $((2 ** 10))"
```

```uscita
11
3 2 1024
```

## Incrementare una variabile {#incrementa}
sintassi: (( n++ ))  n=$(( n + 1 ))  let n+=1
cosa: Tre modi per aggiungere uno (o un altro numero) a una variabile numerica.
cerca: incrementare contatore ++ += let aumentare decrementare variabile numero
concetto: operatore.incrementa
livello: base
prova: esegui

`(( n++ ))` restituisce stato 1 quando `n` valeva 0: con `set -e` può fermare lo script.

```bash
n=5
(( n++ ))
n=$(( n + 1 ))
let n+=3
echo "$n"
```

```uscita
10
```

## Calcolare con i decimali {#decimali}
sintassi: awk 'BEGIN {printf "%.2f\n", 10 / 3}'
cosa: Bash conosce solo gli interi: per i decimali usa `awk`, che c’è quasi sempre. In alternativa `bc` (`echo "scale=2; 10/3" | bc`), se installato.
cerca: decimali virgola mobile float awk bc divisione arrotondare calcoli reali
concetto: numero.decimali
livello: medio
prova: esegui
vedi: bash.aritmetica

`bc` non è incluso in Git Bash.

```bash
awk 'BEGIN {printf "%.2f\n", 10 / 3}'
totale=78
chiamate=7
awk -v t="$totale" -v n="$chiamate" 'BEGIN {printf "media: %.1f\n", t / n}'
```

```uscita
3.33
media: 11.1
```

## Formattare il testo con printf {#printf-testo}
sintassi: printf 'formato' argomenti
cosa: Sostituisce `%s` con testi e `%d` con interi; se gli argomenti sono più dei segnaposto, ripete il formato. Non aggiunge il ritorno a capo: scrivi `\n`.
cerca: printf formato stampare segnaposto %s %d interpolare testo formattare output
concetto: testo.interpola
livello: base
prova: esegui
vedi: bash.printf-numeri

Preferisci `printf` a `echo` quando il testo viene da una variabile: `echo` può interpretare opzioni come `-n`.

```bash
printf '%s ha %d anni\n' Anna 34 Marco 39
```

```uscita
Anna ha 34 anni
Marco ha 39 anni
```

## Allineare e formattare i numeri {#printf-numeri}
sintassi: printf '%05d %.2f %8s %-8s'
cosa: `%05d` riempie con zeri, `%.2f` fissa due decimali, `%8s` allinea a destra su 8 caratteri e `%-8s` a sinistra.
cerca: printf zeri iniziali decimali allineare larghezza padding formato numero tabella
concetto: numero.formatta
livello: avanzato
prova: esegui
vedi: bash.printf-testo

```bash
printf '%05d|%.2f|%8s|%-8s|\n' 42 3.14159 Anna Anna
```

```uscita
00042|3.14|    Anna|Anna    |
```

## Estrarre un numero casuale {#casuale}
sintassi: $RANDOM  $(( RANDOM % n ))
cosa: `$RANDOM` vale un intero casuale da 0 a 32767; con il resto della divisione ottieni un intervallo, come un dado da 1 a 6.
cerca: casuale random numero dado intervallo $RANDOM shuf estrazione
concetto: numero.casuale-intervallo
livello: medio
prova: esegui
uscita: varia
vedi: bash.aritmetica

Per scegliere una riga a caso da un file: `shuf -n 1 file`.

```bash
echo "Dado: $(( RANDOM % 6 + 1 ))"
```

## Scrivere la data di oggi {#data-oggi}
sintassi: date +formato
cosa: `date` stampa data e ora; il formato dopo il `+` decide come: `%F` anno-mese-giorno, `%H:%M` ore e minuti, `%d/%m/%Y` all’italiana.
cerca: data oggi ora date formato timestamp strftime orario data corrente
concetto: data.formatta
livello: base
prova: esegui
uscita: varia
vedi: bash.data-aggiungi

Per un nome di file con la data: `backup-$(date +%F).tar.gz`.

```bash
date +%F
date "+%d/%m/%Y alle %H:%M"
```

## Calcolare una data nel futuro o nel passato {#data-aggiungi}
sintassi: date -d "data + 30 days" +%F
cosa: Con `-d` (GNU date) indichi una data di partenza e uno spostamento in testo naturale: `+30 days`, `- 1 month`, `next friday`.
cerca: aggiungere giorni data futuro passato date -d giorno settimana scadenza calcolo
concetto: data.aggiungi
livello: medio
prova: esegui
vedi: bash.data-oggi

Su macOS `date` non conosce `-d`: si usa `date -v+30d`.

```bash
date -d "2027-05-03 + 30 days" +%F
date -d "2027-05-03" +%A
```

```uscita
2027-06-02
Monday
```
