---
argomento: cercare
titolo: Cercare testo e file
intro: grep per cercare dentro i file, find per cercare i file stessi, xargs per lavorare sul risultato.
---

## Cercare un testo in un file {#grep}
sintassi: grep testo file
cosa: Stampa le righe del file che contengono il testo; stato 0 se ne trova almeno una, 1 se nessuna.
cerca: cercare testo righe filtrare pattern grep stringa trovare
concetto: shell.cerca-testo
livello: base
prova: esegui
vedi: bash.grep-i, bash.grep-e

Usa `grep -F` per cercare un testo letterale, senza interpretare caratteri come `.` o `*`.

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
grep Roma contatti.csv
```

```uscita
Anna,Bianchi,Roma,Famiglia
Davide,Marini,Roma,
```

## Ignorare maiuscole e minuscole {#grep-i}
sintassi: grep -i testo file
cosa: Con `-i` «milano», «Milano» e «MILANO» corrispondono tutte alla stessa ricerca.
cerca: case insensitive maiuscole minuscole ignora caso grep -i
livello: base
prova: esegui
vedi: bash.grep

```text prepara
file: contatti.csv
nome,cognome,citta,gruppo
Anna,Bianchi,Roma,Famiglia
Marco,Conti,Milano,Lavoro
Luca,Ferri,Milano,Lavoro
Elena,Costa,Bologna,Amici
```

```bash
grep -i "MILANO" contatti.csv
```

```uscita
Marco,Conti,Milano,Lavoro
Luca,Ferri,Milano,Lavoro
```

## Cercare in tutti i file di una cartella {#grep-r}
sintassi: grep -r testo cartella
cosa: Scende in tutte le sottocartelle e prefissa ogni riga trovata con il nome del file; `--include` limita ai file con quel nome.
cerca: ricorsivo recursive cartella progetto codice sorgente include grep -R
livello: base
prova: esegui
vedi: bash.grep-l

L’ordine dei file dipende dal disco: aggiungi `| sort` se serve un risultato stabile.

```bash prepara
mkdir -p progetto/src progetto/docs
echo "TODO: validare l’email" > progetto/src/app.sh
echo "echo ciao" > progetto/src/util.sh
echo "TODO: scrivere la guida" > progetto/docs/guida.md
```

```bash
grep -r "TODO" progetto | sort
echo ---
grep -r --include="*.sh" "TODO" progetto
```

```uscita
progetto/docs/guida.md:TODO: scrivere la guida
progetto/src/app.sh:TODO: validare l’email
---
progetto/src/app.sh:TODO: validare l’email
```

## Mostrare il numero di riga {#grep-n}
sintassi: grep -n testo file
cosa: Antepone a ogni riga trovata il suo numero nel file, comodo per aprire il file nel punto giusto.
cerca: numero riga line number posizione grep -n
livello: base
ex: pl:bash/bash-pipeline#2
prova: esegui
vedi: bash.grep

```text prepara
file: contatti.csv
nome,cognome,citta,gruppo
Anna,Bianchi,Roma,Famiglia
Marco,Conti,Milano,Lavoro
Luca,Ferri,Milano,Lavoro
```

```bash
grep -n "Lavoro" contatti.csv
```

```uscita
3:Marco,Conti,Milano,Lavoro
4:Luca,Ferri,Milano,Lavoro
```

## Escludere le righe che corrispondono {#grep-v}
sintassi: grep -v testo file
cosa: Inverte la ricerca: stampa le righe che NON contengono il testo.
cerca: escludere invertire negare senza righe not grep -v
livello: base
prova: esegui
vedi: bash.grep

Per togliere righe vuote e commenti: `grep -v -e '^$' -e '^#' file`.

```text prepara
file: contatti.csv
nome,cognome,citta,gruppo
Anna,Bianchi,Roma,Famiglia
Marco,Conti,Milano,Lavoro
Luca,Ferri,Milano,Lavoro
```

```bash
grep -v "Milano" contatti.csv
```

```uscita
nome,cognome,citta,gruppo
Anna,Bianchi,Roma,Famiglia
```

## Contare le righe che corrispondono {#grep-c}
sintassi: grep -c testo file
cosa: Stampa solo quante righe contengono il testo, non le righe stesse.
cerca: contare occorrenze righe quante grep -c numero corrispondenze
livello: base
prova: esegui
vedi: bash.grep

Conta le righe, non le occorrenze: una riga con due «Roma» vale uno.

```text prepara
file: contatti.csv
nome,cognome,citta,gruppo
Anna,Bianchi,Roma,Famiglia
Marco,Conti,Milano,Lavoro
Luca,Ferri,Milano,Lavoro
Davide,Marini,Roma,
```

```bash
grep -c "Roma" contatti.csv
```

```uscita
2
```

## Cercare con un’espressione regolare {#grep-e}
sintassi: grep -E 'modello' file
cosa: `-E` attiva le espressioni regolari estese: `|` per l’alternativa, `+` e `?` per le ripetizioni, `^` e `$` per inizio e fine riga.
cerca: regex espressioni regolari extended egrep alternativa pattern grep -E
concetto: regex.corrisponde
livello: medio
prova: esegui
vedi: bash.grep-o

Metti il modello tra apici singoli, così la shell non tocca i caratteri speciali.

```text prepara
file: contatti.csv
nome,cognome,citta,gruppo
Anna,Bianchi,Roma,Famiglia
Marco,Conti,Milano,Lavoro
Giulia,Amato,Torino,Amici
Paolo,Galli,Napoli,Famiglia
```

```bash
grep -E '^(Anna|Paolo),' contatti.csv
```

```uscita
Anna,Bianchi,Roma,Famiglia
Paolo,Galli,Napoli,Famiglia
```

## Estrarre solo la parte che corrisponde {#grep-o}
sintassi: grep -oE 'modello' file
cosa: Con `-o` stampa soltanto il pezzo di riga che corrisponde, uno per riga: utile per estrarre email, numeri, date.
cerca: estrarre email numeri date solo parte only matching grep -o regex
concetto: regex.trova-tutti
livello: medio
prova: esegui
vedi: bash.grep-e

```bash
printf 'Scrivi ad anna@example.com o a marco@example.com\n' > messaggio.txt
grep -oE '[a-z]+@example\.com' messaggio.txt
```

```uscita
anna@example.com
marco@example.com
```

## Elencare i file che contengono un testo {#grep-l}
sintassi: grep -l testo file...
cosa: Stampa solo i nomi dei file con almeno una corrispondenza; `-L` stampa quelli senza.
cerca: nomi file contengono elenco files with matches grep -l grep -L
livello: base
prova: esegui
vedi: bash.grep-r

```bash
echo "Roma" > a.txt
echo "Torino" > b.txt
echo "Roma e Milano" > c.txt
grep -l "Roma" *.txt
echo ---
grep -L "Roma" *.txt
```

```uscita
a.txt
c.txt
---
b.txt
```

## Mostrare le righe attorno alla corrispondenza {#grep-contesto}
sintassi: grep -B righe -A righe testo file
cosa: `-B` mostra le righe prima, `-A` quelle dopo, `-C` le une e le altre: serve per capire il contesto di un errore.
cerca: contesto righe prima dopo attorno before after context grep -C
livello: medio
prova: esegui
vedi: bash.grep

```text prepara
file: contatti.csv
nome,cognome,citta,gruppo
Luca,Ferri,Milano,Lavoro
Sara,Bruni,,Amici
Paolo,Galli,Napoli,Famiglia
Elena,Costa,Bologna,Amici
Davide,Marini,Roma,
```

```bash
grep -B 1 -A 1 "Napoli" contatti.csv
```

```uscita
Sara,Bruni,,Amici
Paolo,Galli,Napoli,Famiglia
Elena,Costa,Bologna,Amici
```

## Trovare file per nome {#find-nome}
sintassi: find cartella -name 'modello'
cosa: Cerca nelle sottocartelle i file il cui nome corrisponde al modello; `-iname` ignora maiuscole e minuscole.
cerca: trovare file nome estensione wildcard glob find -name -iname cercare
concetto: cartella.cerca-modello
livello: base
ex: pl:bash/bash-percorsi-file#5
prova: esegui
vedi: bash.find-tipo

Metti il modello tra apici: deve arrivare a `find`, non essere espanso dalla shell.

```bash prepara
mkdir -p progetto/src progetto/docs
touch progetto/leggimi.md progetto/src/app.sh progetto/src/util.SH progetto/docs/guida.md
```

```bash
find progetto -name "*.sh"
echo ---
find progetto -iname "*.sh" | sort
```

```uscita
progetto/src/app.sh
---
progetto/src/app.sh
progetto/src/util.SH
```

## Trovare file o cartelle per tipo {#find-tipo}
sintassi: find cartella -type f|d
cosa: `-type f` seleziona i file, `-type d` le cartelle; `-maxdepth` limita quanti livelli scendere.
cerca: tipo file cartelle directory find -type maxdepth profondità visitare
concetto: cartella.visita
livello: base
prova: esegui
vedi: bash.find-nome

```bash prepara
mkdir -p progetto/src progetto/docs
touch progetto/leggimi.md progetto/src/app.sh progetto/docs/guida.md
```

```bash
find progetto -type d | sort
echo ---
find progetto -maxdepth 1 -type f
```

```uscita
progetto
progetto/docs
progetto/src
---
progetto/leggimi.md
```

## Trovare file per data di modifica {#find-data}
sintassi: find cartella -mtime +giorni
cosa: `-mtime +30` trova i file modificati più di 30 giorni fa, `-mtime -1` quelli dell’ultimo giorno; `-mmin` conta in minuti.
cerca: data modificati vecchi recenti giorni mtime mmin newer find tempo
livello: medio
prova: esegui
vedi: bash.find-exec

```bash prepara
touch -d "2020-01-01" vecchio.log
touch nuovo.log
```

```bash
echo "vecchi:"
find . -name "*.log" -mtime +30
echo "recenti:"
find . -name "*.log" -mtime -1
```

```uscita
vecchi:
./vecchio.log
recenti:
./nuovo.log
```

## Trovare file per dimensione {#find-size}
sintassi: find cartella -size +dimensione
cosa: `-size +1M` trova i file più grandi di 1 megabyte, `-size -10k` quelli sotto i 10 kilobyte; suffissi `c` byte, `k`, `M`, `G`.
cerca: dimensione grandi piccoli peso megabyte find -size file pesanti
livello: medio
prova: esegui
vedi: bash.find-exec

```bash
head -c 3000 /dev/zero > grande.bin
echo "ciao" > piccolo.txt
find . -type f -size +1k
find . -type f -size -100c
```

```uscita
./grande.bin
./piccolo.txt
```

## Eseguire un comando su ogni file trovato {#find-exec}
sintassi: find cartella -name 'modello' -exec comando {} +
cosa: `{}` è il file trovato; con `+` il comando parte una volta sola con tutti i file, con `\;` una volta per file.
cerca: exec eseguire comando ogni file trovato find -exec applicare
livello: avanzato
prova: esegui
vedi: bash.find-print0-xargs

```bash
printf 'uno\ndue\n' > a.txt
printf 'tre\n' > b.txt
find . -name "*.txt" -exec echo "trovato: {}" \; | sort
find . -name "*.txt" -exec cat {} + | sort
```

```uscita
trovato: ./a.txt
trovato: ./b.txt
due
tre
uno
```

## Passare i file trovati a xargs {#find-print0-xargs}
sintassi: find . -print0 | xargs -0 comando
cosa: `-print0` separa i nomi con un byte nullo e `xargs -0` li legge così: funziona anche con spazi e a capo nei nomi.
cerca: xargs print0 spazi nomi sicuri pipe find argomenti null separatore
livello: avanzato
prova: esegui
vedi: bash.find-exec

Senza `-print0` e `-0`, un file chiamato «Mie note.txt» viene spezzato in due argomenti.

```bash
printf 'uno\ndue\n' > "Mie note.txt"
printf 'tre\n' > diario.txt
find . -name "*.txt" -print0 | sort -z | xargs -0 cat
```

```uscita
uno
due
tre
```
