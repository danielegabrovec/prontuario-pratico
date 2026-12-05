---
argomento: variabili
titolo: Variabili e array
intro: Assegnare e leggere variabili, virgolette, sostituzione di comando, variabili d’ambiente, array e array associativi.
---

## Assegnare una variabile {#assegna}
sintassi: nome=valore
cosa: Crea o aggiorna una variabile; attorno al segno `=` non ci vogliono spazi, altrimenti Bash cerca di eseguire un comando.
cerca: assegnare variabile dichiarare impostare valore uguale spazi errore command not found
concetto: variabile.dichiara
livello: base
ex: pl:bash/bash-variabili-quote#1
prova: esegui
vedi: bash.espansione, bash.virgolette

Le variabili non hanno tipo: sono tutte testo, e le operazioni aritmetiche le interpretano come numeri.

```bash
nome="Anna"
cognome=Bianchi
citta="Roma Nord"
echo "$nome $cognome vive a $citta"
```

```uscita
Anna Bianchi vive a Roma Nord
```

## Leggere una variabile {#espansione}
sintassi: $nome  ${nome}
cosa: Il dollaro legge il valore; le graffe servono quando il nome è seguito da lettere, cifre o underscore che potrebbero confondersi.
cerca: leggere variabile dollaro graffe espansione expansion valore ${var} parametro
livello: base
prova: esegui
vedi: bash.assegna

Una variabile che non esiste vale testo vuoto, senza errori: `set -u` la trasforma in errore.

```bash
file="rubrica"
echo "$file.csv"
echo "${file}_2027.csv"
echo "$file_2027.csv"
```

```uscita
rubrica.csv
rubrica_2027.csv
.csv
```

## Virgolette singole e doppie {#virgolette}
sintassi: '$testo'  "$testo"
cosa: Tra apici singoli il testo resta letterale; tra virgolette doppie la shell espande variabili e comandi ma non divide in parole.
cerca: quote virgolette apici singoli doppi spazi quoting letterale espansione parole
livello: base
ex: pl:bash/bash-variabili-quote#2
prova: esegui
vedi: bash.espansione

Metti sempre le virgolette attorno a `"$variabile"`: senza, un valore con spazi diventa più argomenti.

```bash
nome="Anna Bianchi"
echo '$nome'
echo "$nome"
printf '[%s]\n' $nome
printf '[%s]\n' "$nome"
```

```uscita
$nome
Anna Bianchi
[Anna]
[Bianchi]
[Anna Bianchi]
```

## Salvare l’output di un comando {#sostituzione-comando}
sintassi: variabile=$(comando)
cosa: Esegue il comando e sostituisce l’espressione con il suo output, senza i ritorni a capo finali.
cerca: sostituzione comando command substitution catturare output variabile backtick $()
concetto: shell.sostituzione
livello: base
ex: pl:bash/bash-ref-input-espansioni#2
prova: esegui
vedi: bash.virgolette

Preferisci `$(...)` ai backtick: si annida e si legge meglio.

```bash
printf 'Anna\nMarco\nGiulia\n' > nomi.txt
righe=$(wc -l < nomi.txt)
primo=$(head -n 1 nomi.txt)
echo "Ci sono $righe nomi, il primo è $primo"
```

```uscita
Ci sono 3 nomi, il primo è Anna
```

## Esportare una variabile ai programmi lanciati {#export}
sintassi: export NOME=valore
cosa: Una variabile esportata passa ai processi figli; senza `export` resta visibile solo nella shell corrente.
cerca: export variabile ambiente environment processi figli env passare
concetto: processo.imposta-ambiente
livello: base
ex: pl:bash/bash-ref-input-espansioni#4
prova: esegui
vedi: bash.env-comando

Per darla a un solo comando scrivila prima: `LINGUA=it comando`.

```bash
lingua="it"
bash -c 'echo "senza export: [${lingua:-vuota}]"'
export lingua
bash -c 'echo "con export: [$lingua]"'
```

```uscita
senza export: [vuota]
con export: [it]
```

## Dichiarare una costante {#readonly}
sintassi: readonly NOME=valore
cosa: Dopo `readonly` la variabile non si può più modificare né cancellare, fino alla fine della shell.
cerca: costante sola lettura readonly declare -r immutabile non modificabile
concetto: variabile.costante
livello: medio
prova: esegui
vedi: bash.assegna

`declare -r NOME=valore` fa lo stesso e funziona anche dentro una funzione.

```bash
readonly IVA=22
IVA=10
echo "IVA vale ancora $IVA"
```

```uscita
line 2: IVA: readonly variable
IVA vale ancora 22
```

## Cancellare una variabile {#unset}
sintassi: unset nome
cosa: Elimina la variabile (o la funzione con `-f`); da quel momento vale come se non fosse mai stata definita.
cerca: cancellare eliminare variabile unset rimuovere svuotare
concetto: variabile.nullo
livello: medio
prova: esegui

`nome=` la svuota ma la lascia definita: `${nome+x}` distingue i due casi.

```bash
nome="Anna"
unset nome
echo "[${nome-non definita}]"
vuota=
echo "[${vuota-non definita}]"
```

```uscita
[non definita]
[]
```

## Creare un array {#array}
sintassi: nome=(elemento1 elemento2)
cosa: Un array indicizzato contiene più valori; `${nome[0]}` legge il primo elemento, `${nome[-1]}` l’ultimo, `${nome[@]}` tutti.
cerca: array lista vettore indicizzato elementi indice creare bash
concetto: lista.crea
livello: base
ex: pl:bash/bash-variabili-quote#5
prova: esegui
vedi: bash.array-aggiungi, bash.array-lunghezza

Gli indici partono da 0 e gli elementi con spazi vanno tra virgolette. `[-1]` richiede Bash 4.3 o successivo: il Bash 3.2 di macOS non lo capisce.

```bash
colori=(rosso verde "blu notte")
echo "${colori[0]}"
echo "${colori[-1]}"
echo "${colori[@]}"
```

```uscita
rosso
blu notte
rosso verde blu notte
```

## Aggiungere elementi a un array {#array-aggiungi}
sintassi: nome+=(elemento)
cosa: L’operatore `+=` accoda uno o più elementi in fondo all’array; `nome[2]=valore` cambia un elemento esistente.
cerca: aggiungere push append array elemento accodare modificare elemento
concetto: lista.aggiungi-fondo
livello: base
prova: esegui
vedi: bash.array

```bash
colori=(rosso verde)
colori+=(blu)
colori+=(giallo arancione)
colori[1]="lime"
echo "${colori[@]}"
```

```uscita
rosso lime blu giallo arancione
```

## Contare gli elementi di un array {#array-lunghezza}
sintassi: ${#nome[@]}
cosa: Con il cancelletto davanti al nome, `[@]` restituisce il numero di elementi; `${!nome[@]}` restituisce gli indici.
cerca: lunghezza array numero elementi contare size length indici
concetto: lista.lunghezza
livello: base
prova: esegui
vedi: bash.array, bash.lunghezza

```bash
colori=(rosso verde blu)
echo "Elementi: ${#colori[@]}"
echo "Indici: ${!colori[@]}"
```

```uscita
Elementi: 3
Indici: 0 1 2
```

## Usare un array associativo {#array-associativo}
sintassi: declare -A nome=([chiave]=valore)
cosa: Con `declare -A` l’array usa testi come chiavi, come un dizionario; `${!nome[@]}` elenca le chiavi.
cerca: dizionario mappa associativo chiave valore declare -A hash map array
concetto: mappa.crea
livello: avanzato
prova: esegui
vedi: bash.array

Richiede Bash 4 o successivo (non c’è nel Bash 3.2 di macOS). L’ordine delle chiavi non è garantito: aggiungi `| sort` quando serve.

```bash
declare -A eta=([Anna]=34 [Marco]=39)
eta[Giulia]=27
echo "Marco ha ${eta[Marco]} anni"
for nome in "${!eta[@]}"; do echo "$nome ${eta[$nome]}"; done | sort
```

```uscita
Marco ha 39 anni
Anna 34
Giulia 27
Marco 39
```

## Contare i caratteri di una variabile {#lunghezza}
sintassi: ${#nome}
cosa: Restituisce la lunghezza del testo contenuto nella variabile, contando i caratteri.
cerca: lunghezza stringa caratteri length strlen contare ${#var}
concetto: testo.lunghezza
livello: base
prova: esegui
vedi: bash.array-lunghezza

```bash
nome="Anna Bianchi"
echo "${#nome}"
```

```uscita
12
```
