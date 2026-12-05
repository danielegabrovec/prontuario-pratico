---
argomento: ricette
titolo: Ricette pronte
intro: Le cose che si cercano più spesso in Bash, ognuna completa e da copiare.
---

## Rinominare più file in blocco {#ricetta-rinomina-blocco}
tipo: ricetta
cosa: Cambia il nome di tutti i file di un tipo, dando una numerazione ordinata e senza sovrascrivere niente.
cerca: rename rinominare molti file numerare sequenza mv ciclo estensione blocco
livello: base
prova: esegui
vedi: bash.for-glob, bash.mv-rinomina, bash.printf-numeri

### 1. Scorrere i file
cosa: Un ciclo `for` sul modello dei nomi; la shell espande l’elenco in ordine alfabetico.

```bash
for file in *.jpeg; do
  echo "$file"
done
```

### 2. Costruire il nuovo nome
cosa: `printf -v` scrive il risultato in una variabile invece di stamparlo: `%02d` riempie il numero con gli zeri.

```bash
printf -v nuovo 'vacanza-%02d.jpg' "$n"
```

### 3. Rinominare senza sovrascrivere
cosa: `mv -n` salta il file se la destinazione esiste già; `--` evita problemi con nomi che iniziano per trattino.

```bash
mv -n -- "$file" "$nuovo"
```

### Completo

```bash prepara
touch foto1.jpeg foto2.jpeg foto3.jpeg
```

```bash
n=1
for file in *.jpeg; do
  printf -v nuovo 'vacanza-%02d.jpg' "$n"
  mv -n -- "$file" "$nuovo"
  n=$((n + 1))
done
ls
```

```uscita
vacanza-01.jpg
vacanza-02.jpg
vacanza-03.jpg
```

## Contare le righe di tutti i file {#ricetta-conta-righe}
tipo: ricetta
cosa: Stampa quante righe ha ogni file di una cartella, sottocartelle comprese, e il totale.
cerca: contare righe file cartella wc -l totale codice progetto find ricorsivo
livello: base
prova: esegui
vedi: bash.wc, bash.find-print0-xargs

### 1. Elencare i file con nomi sicuri
cosa: `find -print0` separa i nomi con un byte nullo e `sort -z` li ordina: funziona anche con gli spazi.

```bash
find progetto -type f -print0 | sort -z
```

### 2. Contare le righe di ciascuno
cosa: `read -d ''` legge un nome fino al byte nullo; `wc -l < file` stampa solo il numero, senza il nome.

```bash
while IFS= read -r -d '' file; do
  printf '%s %s\n' "$(wc -l < "$file")" "$file"
done < <(find progetto -type f -print0 | sort -z)
```

### 3. Calcolare il totale
cosa: Concatena tutti i file con `cat` e conta le righe una sola volta.

```bash
find progetto -type f -exec cat {} + | wc -l
```

### Completo

```bash prepara
mkdir -p progetto/src
printf 'uno\ndue\ntre\n' > progetto/src/app.sh
printf 'uno\ndue\n' > progetto/src/util.sh
printf 'uno\n' > progetto/leggimi.md
```

```bash
while IFS= read -r -d '' file; do
  printf '%s %s\n' "$(wc -l < "$file")" "$file"
done < <(find progetto -type f -print0 | sort -z)
totale=$(find progetto -type f -exec cat {} + | wc -l)
echo "totale: $totale"
```

```uscita
1 progetto/leggimi.md
3 progetto/src/app.sh
2 progetto/src/util.sh
totale: 6
```

## Trovare i file più grandi {#ricetta-file-grandi}
tipo: ricetta
cosa: Elenca i file di una cartella dal più pesante al più leggero, con la dimensione in byte.
cerca: file grandi pesanti dimensione spazio disco classifica top find printf sort
livello: base
prova: esegui
vedi: bash.find-size, bash.sort-n, bash.du

### 1. Stampare dimensione e percorso
cosa: `find -printf` (GNU: su macOS non c’è) scrive per ogni file la dimensione in byte (`%s`) e il percorso (`%p`).

```bash
find dati -type f -printf '%s %p\n'
```

### 2. Ordinare per dimensione
cosa: `sort -rn` ordina numericamente dal più grande.

```bash
find dati -type f -printf '%s %p\n' | sort -rn
```

### 3. Tenere i primi
cosa: `head -n 2` si ferma ai due file più grandi.

```bash
find dati -type f -printf '%s %p\n' | sort -rn | head -n 2
```

### Completo

```bash prepara
mkdir -p dati
head -c 3000 /dev/zero > dati/grande.bin
head -c 500 /dev/zero > dati/piccolo.bin
head -c 1500 /dev/zero > dati/medio.bin
```

```bash
find dati -type f -printf '%s %p\n' | sort -rn | head -n 2
```

```uscita
3000 dati/grande.bin
1500 dati/medio.bin
```

## Sostituire un testo in molti file {#ricetta-sostituisci-molti}
tipo: ricetta
cosa: Cambia una parola in tutti i file che la contengono, senza toccare gli altri.
cerca: sostituire testo molti file sed -i grep -l xargs massa
livello: avanzato
prova: esegui
vedi: bash.sed-i, bash.grep-l, bash.find-print0-xargs

### 1. Trovare i file che contengono il testo
cosa: `grep -rlZ` elenca solo i nomi dei file con la parola, separati da un byte nullo.

```bash
grep -rlZ "Milano" --include="*.txt" .
```

### 2. Modificarli con sed
cosa: `xargs -0` passa i nomi a `sed -i`, che riscrive ogni file sul posto senza annullamento (su macOS: `sed -i ''`).

```bash
grep -rlZ "Milano" --include="*.txt" . | xargs -0 sed -i 's/Milano/Torino/g'
```

### Completo

```bash prepara
echo "Sede: Milano" > sede.txt
echo "Filiale: Milano e Roma" > filiale.txt
echo "Nessuna citta" > altro.txt
```

```bash
grep -rlZ "Milano" --include="*.txt" . | xargs -0 sed -i 's/Milano/Torino/g'
grep -r "" --include="*.txt" . | sort
```

```uscita
./altro.txt:Nessuna citta
./filiale.txt:Filiale: Torino e Roma
./sede.txt:Sede: Torino
```

## Fare un backup con la data nel nome {#ricetta-backup-data}
tipo: ricetta
cosa: Comprime una cartella in un archivio con la data di oggi nel nome e conserva solo gli ultimi tre.
cerca: backup data archivio tar date copia sicurezza rotazione vecchi
livello: medio
prova: esegui
uscita: varia
vedi: bash.tar-crea, bash.data-oggi

### 1. Costruire il nome
cosa: `date +%F` dà la data in formato `2027-05-03`, ordinabile in ordine alfabetico.

```bash
archivio="backup-$(date +%F).tar.gz"
```

### 2. Creare l’archivio
cosa: `tar -czf` crea e comprime; `-C .` parte dalla cartella corrente, così nell’archivio resta `dati/…` e non un percorso assoluto.

```bash
tar -czf "$archivio" -C . dati
```

### 3. Tenere solo gli ultimi tre
cosa: `ls -1t` ordina dal più recente; `tail -n +4` salta i primi tre e `xargs -r rm` elimina gli altri (`-r` è GNU). Controlla l’elenco prima: `rm` non ha cestino.

```bash
ls -1t backup-*.tar.gz | tail -n +4 | xargs -r rm --
```

### Completo

```bash prepara
mkdir dati
echo "contatti" > dati/rubrica.txt
touch -d "2027-01-01" backup-2027-01-01.tar.gz
touch -d "2027-01-02" backup-2027-01-02.tar.gz
touch -d "2027-01-03" backup-2027-01-03.tar.gz
```

```bash
archivio="backup-$(date +%F).tar.gz"
tar -czf "$archivio" -C . dati
ls -1t backup-*.tar.gz | tail -n +4 | xargs -r rm --
echo "creato: $archivio"
ls backup-*.tar.gz | wc -l
tar -tzf "$archivio" | sort
```

## Estrarre una colonna da un CSV {#ricetta-colonna-csv}
tipo: ricetta
cosa: Stampa i valori di una colonna di un file CSV, scegliendola per numero o per nome nell’intestazione.
cerca: csv colonna campo estrarre awk cut intestazione nome colonna valori unici
concetto: formato.csv-leggi
livello: medio
prova: esegui
vedi: bash.cut-campo, bash.awk-colonna

### 1. Per numero con cut
cosa: `cut -d, -f3` prende la terza colonna; `tail -n +2` salta l’intestazione.

```bash
tail -n +2 contatti.csv | cut -d, -f3
```

### 2. Per nome con awk
cosa: Nella prima riga awk cerca la colonna che si chiama come richiesto e ne ricorda il numero.

```bash
awk -F, -v nome="citta" 'NR == 1 {for (i = 1; i <= NF; i++) if ($i == nome) c = i; next} {print $c}' contatti.csv
```

### 3. Togliere vuoti e doppioni
cosa: `grep .` scarta le righe vuote, `sort -u` ordina e toglie i doppioni.

```bash
... | grep . | sort -u
```

### Completo

```text prepara
file: contatti.csv
nome,cognome,citta,gruppo
Anna,Bianchi,Roma,Famiglia
Marco,Conti,Milano,Lavoro
Giulia,Amato,Torino,Amici
Luca,Ferri,Milano,Lavoro
Sara,Bruni,,Amici
Paolo,Galli,Napoli,Famiglia
Elena,Costa,Bologna,Amici
Davide,Marini,Roma,
```

```bash
colonna="citta"
awk -F, -v nome="$colonna" '
  NR == 1 { for (i = 1; i <= NF; i++) if ($i == nome) c = i; next }
  { print $c }
' contatti.csv | grep . | sort -u
```

```uscita
Bologna
Milano
Napoli
Roma
Torino
```

## Scorrere file con spazi nel nome {#ricetta-file-con-spazi}
tipo: ricetta
cosa: Elabora ogni file di una cartella senza che i nomi con spazi vengano spezzati in più parti.
cerca: spazi nome file ciclo virgolette find print0 read -d glob sicuro
livello: avanzato
prova: esegui
vedi: bash.for-glob, bash.find-print0-xargs, bash.virgolette

### 1. Con il glob e le virgolette
cosa: Il modello `*.txt` espande ogni nome come una parola sola: ricorda le virgolette attorno a `"$file"`.

```bash
for file in *.txt; do
  echo "- $file"
done
```

### 2. Con find per le sottocartelle
cosa: Con `find -print0` e `read -d ''` funziona anche con nomi che contengono a capo.

```bash
while IFS= read -r -d '' file; do
  echo "- $file"
done < <(find . -name "*.txt" -print0 | sort -z)
```

### Completo

```bash prepara
touch "Mie note.txt" "relazione finale.txt" semplice.txt
```

```bash
echo "Con il glob:"
for file in *.txt; do
  echo "- $file ($(wc -c < "$file") byte)"
done
echo "Con find:"
while IFS= read -r -d '' file; do
  echo "- $file"
done < <(find . -maxdepth 1 -name "*.txt" -print0 | sort -z)
```

```uscita
Con il glob:
- Mie note.txt (0 byte)
- relazione finale.txt (0 byte)
- semplice.txt (0 byte)
Con find:
- ./Mie note.txt
- ./relazione finale.txt
- ./semplice.txt
```

## Scrivere uno script robusto {#ricetta-script-robusto}
tipo: ricetta
cosa: Uno script che si ferma al primo errore, controlla gli argomenti e ripulisce i file temporanei anche quando fallisce.
cerca: set -euo pipefail trap exit errore robusto sicuro script modello template
concetto: shell.errore-stop
livello: avanzato
prova: esegui
vedi: bash.set-e, bash.set-u, bash.pipefail, bash.trap

### 1. Attivare le protezioni
cosa: `-e` ferma al primo errore, `-u` segnala le variabili non definite, `pipefail` fa fallire le pipe.

```bash
set -euo pipefail
```

### 2. Ripulire alla fine
cosa: `mktemp -d` crea una cartella di lavoro; `trap ... EXIT` la cancella sempre.

```bash
lavoro=$(mktemp -d)
trap 'rm -rf "$lavoro"' EXIT
```

### 3. Controllare gli argomenti
cosa: `${1:?}` interrompe se manca l’argomento; il test `-f` verifica che il file esista.

```bash
file="${1:?uso: robusto.sh file}"
[[ -f "$file" ]] || { echo "errore: $file non esiste" >&2; exit 1; }
```

### Completo

```bash
cat > robusto.sh <<'FINE'
#!/usr/bin/env bash
set -euo pipefail

lavoro=$(mktemp -d)
trap 'rm -rf "$lavoro"' EXIT

file="${1:?uso: robusto.sh file}"
[[ -f "$file" ]] || { echo "errore: $file non esiste" >&2; exit 1; }

sort "$file" | uniq > "$lavoro/ordinato.txt"
echo "righe uniche: $(wc -l < "$lavoro/ordinato.txt")"
FINE
printf 'b\na\nb\n' > dati.txt
bash robusto.sh dati.txt
bash robusto.sh manca.txt || echo "lo script è uscito con un errore"
```

```uscita
righe uniche: 2
errore: manca.txt non esiste
lo script è uscito con un errore
```

## Classifica delle parole più frequenti {#ricetta-parole-frequenti}
tipo: ricetta
cosa: Conta quante volte compare ogni parola di un testo e mostra le più usate.
cerca: frequenza parole contare word count classifica tr sort uniq top testo
livello: medio
prova: esegui
vedi: bash.uniq-c, bash.tr-maiuscolo

### 1. Una parola per riga
cosa: `tr -cs 'A-Za-z' '\n'` sostituisce tutto ciò che non è una lettera con un a capo e unisce i ripetuti.

```bash
tr -cs 'A-Za-z' '\n' < testo.txt
```

### 2. Tutto minuscolo
cosa: Così «Il» e «il» contano come la stessa parola.

```bash
... | tr 'A-Z' 'a-z'
```

### 3. Contare e ordinare
cosa: `sort` raggruppa le parole uguali, `uniq -c` le conta, `sort -rn` le mette dalla più frequente.

```bash
... | sort | uniq -c | sort -rn | head -n 2
```

### Completo

```bash
printf 'Il gatto e il cane e il topo\n' > testo.txt
tr -cs 'A-Za-z' '\n' < testo.txt \
  | tr 'A-Z' 'a-z' \
  | sort | uniq -c | sort -rn \
  | head -n 2 \
  | sed 's/^ *//'
```

```uscita
3 il
2 e
```

## Trovare i file duplicati {#ricetta-duplicati}
tipo: ricetta
cosa: Individua i file con lo stesso contenuto confrontando le loro impronte md5.
cerca: duplicati file uguali contenuto md5sum hash checksum doppioni cartella
livello: avanzato
prova: esegui
concetto: sicurezza.hash
vedi: bash.sort

### 1. Calcolare le impronte
cosa: `md5sum` stampa un’impronta e il nome per ogni file: file con lo stesso contenuto hanno la stessa impronta. `-t` evita l’asterisco che Git Bash aggiunge al nome.

```bash
md5sum -t *.txt
```

### 2. Ordinare e confrontare
cosa: Dopo `sort` le righe con la stessa impronta sono vicine: awk confronta ogni riga con la precedente.

```bash
md5sum -t *.txt | sort | awk '$1 == prec {print $2 " è uguale a " precf} {prec = $1; precf = $2}'
```

### Completo

```bash prepara
printf 'uguale\n' > a.txt
printf 'uguale\n' > b.txt
printf 'diverso\n' > c.txt
```

```bash
md5sum -t *.txt | sort | awk '
  $1 == prec { print $2 " è uguale a " precf }
  { prec = $1; precf = $2 }
'
```

```uscita
b.txt è uguale a a.txt
```

## Smistare i file in cartelle per estensione {#ricetta-smista-estensione}
tipo: ricetta
cosa: Crea una cartella per ogni estensione e vi sposta i file corrispondenti.
cerca: organizzare smistare file estensione cartelle ordinare download mv mkdir
livello: medio
prova: esegui
vedi: bash.estensione, bash.mkdir-p

### 1. Ricavare l’estensione
cosa: `${file##*.}` toglie tutto fino all’ultimo punto.

```bash
estensione="${file##*.}"
```

### 2. Creare la cartella e spostare
cosa: `mkdir -p` non dà errore se la cartella c’è già; `mv -n` non sovrascrive.

```bash
mkdir -p "$estensione"
mv -n -- "$file" "$estensione/"
```

### Completo

```bash prepara
touch a.txt b.txt foto.png sito.html
```

```bash
for file in *.*; do
  [[ -f "$file" ]] || continue
  estensione="${file##*.}"
  mkdir -p "$estensione"
  mv -n -- "$file" "$estensione/"
done
find . -type f | sort
```

```uscita
./html/sito.html
./png/foto.png
./txt/a.txt
./txt/b.txt
```

## Eliminare i file più vecchi di 30 giorni {#ricetta-file-vecchi}
tipo: ricetta
cosa: Cerca i file non modificati da più di 30 giorni, li mostra e poi li cancella.
cerca: pulizia vecchi giorni mtime delete find log eliminare temporanei scaduti
livello: medio
prova: esegui
vedi: bash.find-data, bash.rm

### 1. Prima guardare
cosa: Esegui `find` senza `-delete` e controlla l’elenco: la cancellazione non si annulla.

```bash
find . -name "*.log" -mtime +30
```

### 2. Poi cancellare
cosa: Con `-delete` la stessa ricerca elimina i file trovati.

```bash
find . -name "*.log" -mtime +30 -delete
```

### Completo

```bash prepara
touch -d "2020-01-01" vecchio1.log vecchio2.log
touch recente.log
```

```bash
echo "Da eliminare:"
find . -name "*.log" -mtime +30 | sort
find . -name "*.log" -mtime +30 -delete
echo "Rimasti:"
ls *.log
```

```uscita
Da eliminare:
./vecchio1.log
./vecchio2.log
Rimasti:
recente.log
```

## Verificare che i programmi necessari esistano {#ricetta-controlla-comandi}
tipo: ricetta
cosa: Verifica all’inizio dello script che i comandi richiesti esistano e li elenca tutti prima di uscire.
cerca: dipendenze comandi installati command -v which controllare requisiti script mancanti
livello: medio
prova: esegui
vedi: bash.type, bash.array-aggiungi

### 1. Elencare i comandi richiesti
cosa: Un array contiene i nomi dei programmi che lo script usa.

```bash
richiesti=(bash sort programma-inesistente)
```

### 2. Cercare quelli che mancano
cosa: `command -v` riesce solo se il comando esiste; gli altri finiscono in un secondo array.

```bash
command -v "$comando" > /dev/null || mancanti+=("$comando")
```

### Completo

```bash
richiesti=(bash sort programma-inesistente)
mancanti=()
for comando in "${richiesti[@]}"; do
  command -v "$comando" > /dev/null || mancanti+=("$comando")
done
if (( ${#mancanti[@]} > 0 )); then
  echo "Mancano: ${mancanti[*]}"
else
  echo "Tutto a posto"
fi
```

```uscita
Mancano: programma-inesistente
```

## Script con opzioni e messaggio di aiuto {#ricetta-script-opzioni}
tipo: ricetta
cosa: Uno script che accetta `-h` e `-n numero`, controlla gli argomenti e stampa l’uso quando sono sbagliati.
cerca: getopts opzioni aiuto usage help argomenti script parametri shift controllo
concetto: processo.argomenti-analizza
livello: avanzato
prova: esegui
vedi: bash.getopts, bash.shift, bash.numero-argomenti

### 1. Leggere le opzioni
cosa: `getopts "hn:"` riconosce `-h` e `-n valore`; il valore è in `$OPTARG`.

```bash
while getopts "hn:" opzione; do
  case "$opzione" in
    h) uso; exit 0 ;;
    n) numero="$OPTARG" ;;
    *) uso; exit 2 ;;
  esac
done
```

### 2. Togliere le opzioni e controllare il resto
cosa: `shift $((OPTIND - 1))` lascia in `$@` solo gli argomenti normali.

```bash
shift $((OPTIND - 1))
[[ $# -eq 1 ]] || { uso; exit 2; }
```

### Completo

```bash
cat > conta.sh <<'FINE'
#!/usr/bin/env bash
uso() { echo "uso: $0 [-h] [-n numero] file" >&2; }
numero=3
while getopts "hn:" opzione; do
  case "$opzione" in
    h) uso; exit 0 ;;
    n) numero="$OPTARG" ;;
    *) uso; exit 2 ;;
  esac
done
shift $((OPTIND - 1))
[[ $# -eq 1 ]] || { uso; exit 2; }
head -n "$numero" "$1"
FINE
printf 'a\nb\nc\nd\n' > lettere.txt
bash conta.sh -n 2 lettere.txt
bash conta.sh -h
bash conta.sh || echo "stato $?"
```

```uscita
a
b
uso: conta.sh [-h] [-n numero] file
uso: conta.sh [-h] [-n numero] file
stato 2
```

## Raggruppare le righe di un CSV per colonna {#ricetta-raggruppa-csv}
tipo: ricetta
cosa: Legge un CSV riga per riga e raccoglie i nomi sotto ogni gruppo con un array associativo.
cerca: raggruppare group by csv array associativo declare -A while read gruppo colonna
concetto: lista.raggruppa
livello: avanzato
prova: esegui
vedi: bash.array-associativo, bash.while-read

### 1. Dichiarare l’array associativo
cosa: `declare -A` crea un array con chiavi di testo: una chiave per ogni gruppo.

```bash
declare -A per_gruppo
```

### 2. Leggere le righe e accumulare
cosa: `IFS=,` divide la riga nei campi; `+=` aggiunge il nome al testo del gruppo; `${gruppo:-…}` gestisce il campo vuoto.

```bash
while IFS=, read -r nome cognome citta gruppo; do
  per_gruppo[${gruppo:-senza gruppo}]+="$nome "
done < <(tail -n +2 contatti.csv)
```

### 3. Stampare i gruppi
cosa: `"${!per_gruppo[@]}"` elenca le chiavi; l’ordine non è garantito, quindi `sort`.

```bash
for gruppo in "${!per_gruppo[@]}"; do
  echo "$gruppo: ${per_gruppo[$gruppo]}"
done | sort
```

### Completo

```text prepara
file: contatti.csv
nome,cognome,citta,gruppo
Anna,Bianchi,Roma,Famiglia
Marco,Conti,Milano,Lavoro
Giulia,Amato,Torino,Amici
Luca,Ferri,Milano,Lavoro
Sara,Bruni,,Amici
Paolo,Galli,Napoli,Famiglia
Elena,Costa,Bologna,Amici
Davide,Marini,Roma,
```

```bash
declare -A per_gruppo
while IFS=, read -r nome cognome citta gruppo; do
  per_gruppo[${gruppo:-senza gruppo}]+="$nome "
done < <(tail -n +2 contatti.csv)
for gruppo in "${!per_gruppo[@]}"; do
  echo "$gruppo: ${per_gruppo[$gruppo]}"
done | sort
```

```uscita
Amici: Giulia Sara Elena
Famiglia: Anna Paolo
Lavoro: Marco Luca
senza gruppo: Davide
```

## Unire più file CSV senza ripetere l’intestazione {#ricetta-unisci-csv}
tipo: ricetta
cosa: Mette in un solo file i dati di più CSV con le stesse colonne, tenendo una sola riga di intestazione.
cerca: unire csv concatenare file intestazione header merge head tail append
concetto: formato.csv-scrivi
livello: base
prova: esegui
vedi: bash.tail-salta-intestazione, bash.aggiungi-file

### 1. Copiare l’intestazione
cosa: `head -n 1` prende la prima riga del primo file e crea il file unito.

```bash
head -n 1 gennaio.csv > unito.csv
```

### 2. Accodare i dati
cosa: Per ogni file `tail -n +2` salta l’intestazione e `>>` accoda il resto.

```bash
for file in gennaio.csv febbraio.csv; do
  tail -n +2 "$file" >> unito.csv
done
```

### Completo

```bash prepara
printf 'nome,minuti\nAnna,12\nMarco,4\n' > gennaio.csv
printf 'nome,minuti\nGiulia,25\nPaolo,3\n' > febbraio.csv
```

```bash
head -n 1 gennaio.csv > unito.csv
for file in gennaio.csv febbraio.csv; do
  tail -n +2 "$file" >> unito.csv
done
cat unito.csv
```

```uscita
nome,minuti
Anna,12
Marco,4
Giulia,25
Paolo,3
```
