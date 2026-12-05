---
argomento: filtri
titolo: Filtri di testo
intro: sort, uniq, cut, tr, sed, awk, paste e column: i comandi che trasformano il testo riga per riga.
---

## Ordinare le righe {#sort}
sintassi: sort file
cosa: Ordina le righe in ordine alfabetico; legge da un file o dallo standard input e scrive il risultato sullo schermo.
cerca: ordinare alfabetico sort righe ordine elenco
concetto: shell.ordina-righe
livello: base
prova: esegui
vedi: bash.sort-n, bash.sort-k

L’ordine dipende dalla lingua del sistema: con `LC_ALL=C` le maiuscole vengono prima delle minuscole.

```bash
printf 'Marco\nAnna\nGiulia\n' > nomi.txt
sort nomi.txt
```

```uscita
Anna
Giulia
Marco
```

## Ordinare i numeri {#sort-n}
sintassi: sort -n -r file
cosa: `-n` ordina per valore numerico (senza, «10» viene prima di «9»); `-r` inverte l’ordine.
cerca: ordinare numeri numerico decrescente crescente sort -n sort -r
concetto: shell.ordina-righe
livello: base
prova: esegui
vedi: bash.sort

```bash
printf '10\n9\n100\n' > numeri.txt
sort numeri.txt
echo ---
sort -n numeri.txt
echo ---
sort -nr numeri.txt
```

```uscita
10
100
9
---
9
10
100
---
100
10
9
```

## Ordinare per una colonna {#sort-k}
sintassi: sort -t separatore -k colonna file
cosa: `-t` indica il separatore dei campi e `-k N` la colonna da usare come chiave; aggiungi `n` per i numeri, come in `-k2n`.
cerca: ordinare colonna campo csv chiave sort -k sort -t separatore
concetto: lista.ordina-per
livello: medio
prova: esegui
vedi: bash.sort-n

Scrivi `-k2,2` per usare solo la seconda colonna: con `-k2` la chiave arriva fino a fine riga.

```text prepara
file: chiamate.csv
nome,minuti
Anna,12
Marco,4
Giulia,25
Paolo,3
```

```bash
tail -n +2 chiamate.csv | sort -t, -k2,2nr
```

```uscita
Giulia,25
Anna,12
Marco,4
Paolo,3
```

## Togliere i doppioni ordinando {#sort-u}
sintassi: sort -u file
cosa: Ordina le righe e tiene una sola copia di quelle uguali.
cerca: doppioni duplicati unici distinti sort -u elenco senza ripetizioni
concetto: lista.unici
livello: base
prova: esegui
vedi: bash.uniq

```bash
printf 'Roma\nMilano\nRoma\nTorino\nMilano\n' | sort -u
```

```uscita
Milano
Roma
Torino
```

## Togliere le righe uguali consecutive {#uniq}
sintassi: uniq file
cosa: Elimina le righe ripetute una dopo l’altra; per togliere tutti i doppioni ordina prima con `sort`.
cerca: duplicati consecutivi uniq ripetute unici ordinare prima
livello: base
prova: esegui
vedi: bash.sort-u, bash.uniq-c

`uniq -d` stampa solo le righe che compaiono più di una volta, `uniq -u` solo quelle uniche.

```bash
printf 'a\na\nb\na\n' | uniq
```

```uscita
a
b
a
```

## Contare le ripetizioni {#uniq-c}
sintassi: sort | uniq -c | sort -rn
cosa: `uniq -c` antepone a ogni riga il numero di ripetizioni; con i due `sort` ottieni una classifica dal più frequente.
cerca: frequenza contare ripetizioni classifica istogramma uniq -c occorrenze top
concetto: mappa.conta
livello: medio
prova: esegui
vedi: bash.uniq, bash.awk-gruppo

```text prepara
file: contatti.csv
nome,cognome,citta,gruppo
Anna,Bianchi,Roma,Famiglia
Marco,Conti,Milano,Lavoro
Giulia,Amato,Torino,Amici
Luca,Ferri,Milano,Lavoro
Davide,Marini,Roma,
```

```bash
tail -n +2 contatti.csv | cut -d, -f3 | sort | uniq -c | sort -rn | sed 's/^ *//' | head -n 2
```

```uscita
2 Roma
2 Milano
```

## Estrarre una colonna {#cut-campo}
sintassi: cut -d separatore -f campi file
cosa: Prende uno o più campi di ogni riga, separati dal carattere `-d`; i campi si contano da 1 e si indicano con `-f1,3` o `-f2-4`.
cerca: colonna campo estrarre csv separatore cut -d cut -f delimitatore
concetto: shell.colonna
livello: base
prova: esegui
vedi: bash.awk-colonna

`cut` non gestisce virgole dentro le virgolette: per CSV complessi usa `awk` o uno strumento dedicato.

```text prepara
file: contatti.csv
nome,cognome,citta,gruppo
Anna,Bianchi,Roma,Famiglia
Marco,Conti,Milano,Lavoro
Giulia,Amato,Torino,Amici
```

```bash
cut -d, -f1,3 contatti.csv
```

```uscita
nome,citta
Anna,Roma
Marco,Milano
Giulia,Torino
```

## Trasformare in maiuscolo {#tr-maiuscolo}
sintassi: tr 'a-z' 'A-Z'
cosa: `tr` sostituisce ogni carattere del primo insieme con quello corrispondente del secondo; legge solo dallo standard input.
cerca: maiuscolo minuscolo tr convertire caratteri upper lower traduci
livello: base
prova: esegui
vedi: bash.maiuscole-minuscole

Per le lettere accentate usa `${variabile^^}` o `awk`: `tr` lavora byte per byte.

```bash
echo "anna bianchi" | tr 'a-z' 'A-Z'
```

```uscita
ANNA BIANCHI
```

## Cancellare caratteri {#tr-d}
sintassi: tr -d 'caratteri'
cosa: Elimina dal flusso tutti i caratteri indicati: spazi, cifre, ritorni a capo di Windows (`\r`).
cerca: cancellare togliere caratteri tr -d rimuovere spazi crlf ritorno carrello
livello: base
prova: esegui

```bash
echo "333 000 0101" | tr -d ' '
printf 'Anna\r\n' | tr -d '\r' | od -c | head -n 1
```

```uscita
3330000101
0000000   A   n   n   a  \n
```

## Comprimere i caratteri ripetuti {#tr-s}
sintassi: tr -s 'carattere'
cosa: Sostituisce una sequenza dello stesso carattere con una sola copia: utile per ridurre gli spazi multipli a uno.
cerca: squeeze spazi multipli ripetuti comprimere tr -s allineamento
livello: medio
prova: esegui

Dopo `tr -s ' '` puoi usare `cut -d' '` per estrarre i campi.

```bash
echo "Anna     Bianchi    Roma" | tr -s ' '
```

```uscita
Anna Bianchi Roma
```

## Sostituire un testo con sed {#sed-sostituisci}
sintassi: sed 's/cerca/sostituisci/' file
cosa: Sostituisce la prima occorrenza di ogni riga; il comando `s` usa il carattere dopo la `s` come separatore.
cerca: sostituire replace cercare sostituisci sed s// testo stream editor
concetto: testo.sostituisci
livello: base
prova: esegui
vedi: bash.sed-g, bash.sed-i

Se il testo contiene barre, cambia separatore: `sed 's|/usr|/opt|'`.

```bash
echo "Roma, Roma, Milano" | sed 's/Roma/Torino/'
```

```uscita
Torino, Roma, Milano
```

## Sostituire tutte le occorrenze {#sed-g}
sintassi: sed 's/cerca/sostituisci/g' file
cosa: Il flag `g` fa sostituire ogni occorrenza della riga, non solo la prima; `I` (solo GNU sed) ignora maiuscole e minuscole.
cerca: sostituire tutte globale sed g flag occorrenze ripetute replace all
concetto: testo.sostituisci
livello: base
prova: esegui
vedi: bash.sed-sostituisci

Con `-E` puoi usare le espressioni regolari estese e i gruppi `\1`.

```bash
echo "Roma, Roma, Milano" | sed 's/Roma/Torino/g'
echo "anna.bianchi" | sed -E 's/(.*)\.(.*)/\2 \1/'
```

```uscita
Torino, Torino, Milano
bianchi anna
```

## Modificare un file sul posto {#sed-i}
sintassi: sed -i 's/cerca/sostituisci/g' file
cosa: Con `-i` sed riscrive il file invece di stampare il risultato; con `-i.bak` ne tiene una copia di sicurezza.
cerca: modificare file sul posto in place sed -i sostituire backup riscrivere
livello: avanzato
prova: esegui
vedi: bash.sed-g

Con `-i` non c’è annullamento: prova prima senza, poi aggiungi l’opzione. Su macOS la forma è `sed -i ''`.

```bash
printf 'citta=Milano\nsede=Milano\n' > config.txt
sed -i.bak 's/Milano/Torino/g' config.txt
cat config.txt
ls config.txt.bak
```

```uscita
citta=Torino
sede=Torino
config.txt.bak
```

## Cancellare le righe che corrispondono {#sed-d}
sintassi: sed '/modello/d' file
cosa: Il comando `d` elimina dall’output le righe che corrispondono al modello o all’indirizzo (`1d` toglie la prima, `$d` l’ultima).
cerca: cancellare righe delete rimuovere commenti righe vuote sed d prima riga
livello: medio
prova: esegui
vedi: bash.sed-n

```bash
printf '# elenco\nAnna\n\nMarco\n' > nomi.txt
sed -e '/^#/d' -e '/^$/d' nomi.txt
```

```uscita
Anna
Marco
```

## Stampare un intervallo di righe {#sed-n}
sintassi: sed -n 'inizio,finep' file
cosa: Con `-n` sed stampa solo ciò che chiedi: `2,3p` le righe dalla 2 alla 3, `5p` la quinta, `$p` l’ultima.
cerca: intervallo righe range stampa riga numero sed -n estrarre righe
livello: medio
prova: esegui
vedi: bash.head, bash.tail

```bash
printf 'uno\ndue\ntre\nquattro\n' > numeri.txt
sed -n '2,3p' numeri.txt
```

```uscita
due
tre
```

## Stampare colonne con awk {#awk-colonna}
sintassi: awk -F separatore '{print $1, $3}' file
cosa: `awk` divide ogni riga in campi (`$1`, `$2`…, `$NF` è l’ultimo); `NR` è il numero di riga, utile per saltare l’intestazione.
cerca: awk colonne campi print separatore csv NR NF estrarre
concetto: shell.colonna
livello: base
prova: esegui
vedi: bash.cut-campo

Senza `-F` il separatore è una sequenza di spazi o tabulazioni.

```text prepara
file: contatti.csv
nome,cognome,citta,gruppo
Anna,Bianchi,Roma,Famiglia
Marco,Conti,Milano,Lavoro
```

```bash
awk -F, 'NR > 1 {print $1 " abita a " $3}' contatti.csv
```

```uscita
Anna abita a Roma
Marco abita a Milano
```

## Filtrare le righe con awk {#awk-condizione}
sintassi: awk -F, '$3 == "valore" {print}' file
cosa: Prima delle graffe puoi mettere una condizione: l’azione si esegue solo sulle righe che la rispettano.
cerca: awk filtro condizione se riga confronto numerico uguale maggiore
concetto: lista.filtra
livello: medio
prova: esegui
vedi: bash.awk-colonna, bash.grep

Confronta i numeri senza virgolette e i testi con le virgolette: `$2 > 10` oppure `$3 == "Roma"`.

```text prepara
file: contatti.csv
nome,cognome,citta,gruppo
Anna,Bianchi,Roma,Famiglia
Marco,Conti,Milano,Lavoro
Luca,Ferri,Milano,Lavoro
```

```bash
awk -F, '$3 == "Milano" {print $1, $2}' contatti.csv
```

```uscita
Marco Conti
Luca Ferri
```

## Sommare una colonna {#awk-somma}
sintassi: awk -F, '{somma += $2} END {print somma}' file
cosa: Accumula il valore di una colonna in una variabile e lo stampa nel blocco `END`, che gira dopo l’ultima riga.
cerca: somma totale colonna numeri awk END accumulare sum
concetto: lista.somma
livello: medio
prova: esegui
vedi: bash.awk-media

```text prepara
file: chiamate.csv
nome,minuti
Anna,12
Marco,4
Anna,7
Giulia,25
Paolo,3
Marco,18
Luca,9
```

```bash
awk -F, 'NR > 1 {somma += $2} END {print somma, "minuti"}' chiamate.csv
```

```uscita
78 minuti
```

## Calcolare la media di una colonna {#awk-media}
sintassi: awk -F, '{s += $2; n++} END {printf "%.1f\n", s / n}' file
cosa: Conta le righe in `n`, somma i valori in `s` e nel blocco `END` stampa la media con i decimali scelti da `printf`.
cerca: media average awk printf decimali contare righe aritmetica colonna
concetto: numero.media
livello: medio
prova: esegui
vedi: bash.awk-somma

```text prepara
file: chiamate.csv
nome,minuti
Anna,12
Marco,4
Anna,7
Giulia,25
Paolo,3
Marco,18
Luca,9
```

```bash
awk -F, 'NR > 1 {s += $2; n++} END {printf "%.1f\n", s / n}' chiamate.csv
```

```uscita
11.1
```

## Raggruppare e sommare per chiave {#awk-gruppo}
sintassi: awk -F, '{tot[$1] += $2} END {for (k in tot) print k, tot[k]}' file
cosa: Un array associativo di awk somma i valori per ogni chiave; il ciclo `for (k in tot)` li stampa alla fine.
cerca: raggruppare group by totale per chiave array associativo awk contare per gruppo
concetto: lista.raggruppa
livello: avanzato
prova: esegui
vedi: bash.uniq-c

L’ordine di `for (k in …)` non è garantito: aggiungi `| sort` per un risultato stabile.

```text prepara
file: chiamate.csv
nome,minuti
Anna,12
Marco,4
Anna,7
Giulia,25
Marco,18
```

```bash
awk -F, 'NR > 1 {tot[$1] += $2} END {for (k in tot) print k, tot[k]}' chiamate.csv | sort
```

```uscita
Anna 19
Giulia 25
Marco 22
```

## Affiancare due file {#paste}
sintassi: paste -d separatore file1 file2
cosa: Unisce le righe di più file una accanto all’altra, separate da una tabulazione o dal separatore scelto con `-d`.
cerca: unire affiancare colonne due file paste righe parallele merge
livello: medio
prova: esegui

```bash
printf 'Anna\nMarco\nGiulia\n' > nomi.txt
printf 'Roma\nMilano\nTorino\n' > citta.txt
paste -d, nomi.txt citta.txt
```

```uscita
Anna,Roma
Marco,Milano
Giulia,Torino
```

## Allineare il testo in colonne {#column}
sintassi: column -t -s separatore file
cosa: Calcola la larghezza di ogni colonna e allinea il testo in una tabella leggibile.
cerca: tabella allineare colonne formattare csv column -t leggibile
livello: medio
prova: esegui

```text prepara
file: contatti.csv
nome,cognome,citta
Anna,Bianchi,Roma
Marco,Conti,Milano
Giulia,Amato,Torino
```

```bash
column -t -s, contatti.csv
```

```uscita
nome    cognome  citta
Anna    Bianchi  Roma
Marco   Conti    Milano
Giulia  Amato    Torino
```
