---
argomento: cicli
titolo: Cicli
intro: for, while, until, lettura di un file riga per riga, break e continue.
---

## Ripetere per ogni elemento di una lista {#for-lista}
sintassi: for nome in elementi; do ...; done
cosa: Assegna a una variabile ogni elemento della lista, uno per volta, ed esegue il blocco `do ... done`.
cerca: for in lista ciclo ripetere elementi parole foreach iterare
concetto: ciclo.per-ogni
livello: base
ex: pl:bash/bash-flusso-processi#2
prova: esegui
vedi: bash.for-array, bash.for-glob

Gli elementi sono separati da spazi: per valori con spazi, mettili tra virgolette.

```bash
for nome in Anna Marco "Giulia Amato"; do
  echo "Ciao, $nome"
done
```

```uscita
Ciao, Anna
Ciao, Marco
Ciao, Giulia Amato
```

## Scorrere i file di una cartella {#for-glob}
sintassi: for file in *.estensione; do ...; done
cosa: La shell espande il modello nei nomi dei file esistenti, anche con spazi: tra virgolette `"$file"` il ciclo li gestisce bene.
cerca: for file glob wildcard asterisco cartella elenco nomi spazi iterare file
concetto: cartella.cerca-modello
livello: base
prova: esegui
vedi: bash.for-lista, bash.find-print0-xargs

Se nessun file corrisponde, il modello resta com’è: controlla con `[[ -e "$file" ]]` o attiva `shopt -s nullglob`.

```bash
touch "note di Anna.txt" diario.txt copertina.png
for file in *.txt; do
  echo "trovato: $file"
done
```

```uscita
trovato: diario.txt
trovato: note di Anna.txt
```

## Ripetere con un contatore {#for-contatore}
sintassi: for (( i = 0; i < n; i++ )); do ...; done
cosa: Il ciclo in stile C ha inizio, condizione e passo tra le doppie parentesi; dentro non serve il dollaro davanti a `i`.
cerca: for c style contatore indice incremento (( )) ciclo numerico
concetto: ciclo.per
livello: base
prova: esegui
vedi: bash.seq

```bash
for (( i = 1; i <= 3; i++ )); do
  echo "giro $i"
done
```

```uscita
giro 1
giro 2
giro 3
```

## Generare una sequenza di numeri {#seq}
sintassi: seq inizio passo fine  {inizio..fine}
cosa: `seq 5` stampa i numeri da 1 a 5; le graffe `{1..5}` sono più rapide ma non accettano variabili come estremi.
cerca: sequenza numeri intervallo range seq brace expansion contare passo
concetto: ciclo.intervallo
livello: base
prova: esegui
vedi: bash.for-contatore

Con `seq 2 2 10` il passo è 2; con `seq -w 1 10` i numeri hanno gli zeri iniziali.

```bash
for n in {1..3}; do echo -n "$n "; done
echo
seq 2 2 10 | tr '\n' ' '
echo
```

```uscita
1 2 3 
2 4 6 8 10 
```

## Ripetere finché la condizione è vera {#while}
sintassi: while condizione; do ...; done
cosa: Valuta la condizione prima di ogni giro e si ferma appena diventa falsa; se è falsa subito, il corpo non viene eseguito.
cerca: while finché ripetere condizione ciclo contatore loop attesa
concetto: ciclo.finche
livello: base
prova: esegui
vedi: bash.until

```bash
n=1
while [[ $n -le 3 ]]; do
  echo "n vale $n"
  n=$((n + 1))
done
```

```uscita
n vale 1
n vale 2
n vale 3
```

## Ripetere fino a quando la condizione diventa vera {#until}
sintassi: until condizione; do ...; done
cosa: È il contrario di `while`: il corpo gira finché la condizione è falsa e si ferma quando diventa vera.
cerca: until fino a quando ripetere attesa ciclo condizione falsa
concetto: ciclo.fai-finche
livello: medio
prova: esegui
vedi: bash.while

Utile per attendere un evento, ad esempio finché un file non compare.

```bash
n=3
until [[ $n -eq 0 ]]; do
  echo "$n..."
  n=$((n - 1))
done
echo "via!"
```

```uscita
3...
2...
1...
via!
```

## Leggere un file riga per riga {#while-read}
sintassi: while IFS= read -r riga; do ...; done < file
cosa: `read` legge una riga per volta dallo standard input, rediretto dal file; `IFS=` e `-r` preservano spazi e barre rovesciate.
cerca: leggere file riga per riga while read IFS campi csv ciclo righe
concetto: file.leggi-righe
livello: base
ex: pl:bash/bash-ref-flusso-argomenti#2
prova: esegui
vedi: bash.for-glob

Con `IFS=,` e più variabili, `read` divide ogni riga nei campi. Non scrivere `cat file | while read`: il ciclo girerebbe in una sottoshell.

```text prepara
file: contatti.csv
nome,cognome,citta
Anna,Bianchi,Roma
Marco,Conti,Milano
Giulia,Amato,Torino
```

```bash
tail -n +2 contatti.csv | head -n 3 > righe.txt
while IFS=, read -r nome cognome citta; do
  echo "$nome $cognome ($citta)"
done < righe.txt
```

```uscita
Anna Bianchi (Roma)
Marco Conti (Milano)
Giulia Amato (Torino)
```

## Uscire da un ciclo {#break}
sintassi: break
cosa: Interrompe subito il ciclo in cui si trova ed esegue il comando che viene dopo `done`.
cerca: break uscire interrompere ciclo fermare cercare primo trovato
concetto: ciclo.interrompi
livello: base
prova: esegui
vedi: bash.continue

`break 2` esce da due cicli annidati.

```bash
for nome in Anna Marco Giulia Luca; do
  echo "controllo $nome"
  [[ $nome == "Giulia" ]] && break
done
echo "trovata"
```

```uscita
controllo Anna
controllo Marco
controllo Giulia
trovata
```

## Saltare al giro successivo {#continue}
sintassi: continue
cosa: Salta il resto del corpo e passa subito all’iterazione seguente, senza uscire dal ciclo.
cerca: continue saltare iterazione successiva ignorare elemento filtro ciclo
concetto: ciclo.continua
livello: base
prova: esegui
vedi: bash.break

```bash
for n in 1 2 3 4 5 6; do
  (( n % 2 == 0 )) && continue
  echo "dispari: $n"
done
```

```uscita
dispari: 1
dispari: 3
dispari: 5
```

## Scorrere un array con gli indici {#for-array}
sintassi: for i in "${!nome[@]}"; do ...; done
cosa: `"${nome[@]}"` scorre i valori, ognuno come un argomento intero; `"${!nome[@]}"` scorre gli indici, utile quando serve anche la posizione.
cerca: array ciclo indici elementi scorrere posizione enumerate valori
concetto: ciclo.per-indice
livello: medio
prova: esegui
vedi: bash.array, bash.for-lista

```bash
citta=(Roma Milano "Reggio Emilia")
for i in "${!citta[@]}"; do
  echo "$i: ${citta[$i]}"
done
```

```uscita
0: Roma
1: Milano
2: Reggio Emilia
```
