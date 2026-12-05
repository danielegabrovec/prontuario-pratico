---
argomento: condizioni
titolo: Condizioni
intro: if, test con [[ ]], confronti di testi e numeri, operatori logici e case.
---

## Scegliere tra due strade con if {#if-else}
sintassi: if condizione; then ...; else ...; fi
cosa: Esegue il primo ramo se il comando della condizione termina con stato 0, altrimenti il ramo `else`; `fi` chiude il blocco.
cerca: if else se altrimenti condizione ramo fi then bash
concetto: condizione.se-altrimenti
livello: base
prova: esegui
vedi: bash.elif, bash.test-numeri

Dopo `[[` e prima di `]]` ci vuole uno spazio: `[[ $x -gt 3 ]]`, non `[[$x -gt 3]]`.

```bash
eta=17
if [[ $eta -ge 18 ]]; then
  echo "maggiorenne"
else
  echo "minorenne"
fi
```

```uscita
minorenne
```

## Scegliere tra più condizioni {#elif}
sintassi: if ...; then ...; elif ...; then ...; else ...; fi
cosa: `elif` aggiunge altre condizioni, provate in ordine; vince il primo ramo vero e gli altri vengono saltati.
cerca: elif else if catena condizioni multiple più rami scaglioni
concetto: condizione.catena
livello: base
prova: esegui
vedi: bash.if-else, bash.case

```bash
minuti=18
if [[ $minuti -lt 5 ]]; then
  echo "chiamata breve"
elif [[ $minuti -lt 15 ]]; then
  echo "chiamata media"
else
  echo "chiamata lunga"
fi
```

```uscita
chiamata lunga
```

## Controllare se un file esiste {#test-file}
sintassi: [[ -f file ]]
cosa: `-f` è vero se esiste un file normale; `-e` se esiste qualunque cosa, `-s` se il file non è vuoto, `-r` `-w` `-x` se si può leggere, scrivere, eseguire.
cerca: esiste file test -f -e -s -r -w -x controllo esistenza
concetto: file.esiste
livello: base
ex: pl:bash/bash-flusso-processi#1
prova: esegui
vedi: bash.test-cartella

```bash
echo "Anna" > note.txt
touch vuoto.txt
[[ -f note.txt ]] && echo "note.txt esiste"
[[ -s vuoto.txt ]] || echo "vuoto.txt è vuoto"
[[ -f manca.txt ]] || echo "manca.txt non esiste"
```

```uscita
note.txt esiste
vuoto.txt è vuoto
manca.txt non esiste
```

## Controllare se una cartella esiste {#test-cartella}
sintassi: [[ -d cartella ]]
cosa: `-d` è vero se il percorso esiste ed è una cartella; con `!` davanti si capovolge il risultato.
cerca: esiste cartella directory test -d controllo creare se manca
concetto: cartella.esiste
livello: base
prova: esegui
vedi: bash.test-file

```bash
mkdir archivio
[[ -d archivio ]] && echo "archivio c’è"
if [[ ! -d backup ]]; then
  mkdir backup
  echo "backup creata"
fi
```

```uscita
archivio c’è
backup creata
```

## Controllare se un testo è vuoto {#test-vuoto}
sintassi: [[ -z "$testo" ]]  [[ -n "$testo" ]]
cosa: `-z` è vero se il testo è lungo zero, `-n` se ha almeno un carattere.
cerca: vuoto stringa vuota variabile non impostata -z -n controllo empty
concetto: testo.vuoto
livello: base
prova: esegui
vedi: bash.test-testo

```bash
nome=""
cognome="Bianchi"
[[ -z "$nome" ]] && echo "nome vuoto"
[[ -n "$cognome" ]] && echo "cognome presente"
```

```uscita
nome vuoto
cognome presente
```

## Confrontare due testi {#test-testo}
sintassi: [[ "$a" == "$b" ]]  [[ "$a" != modello* ]]
cosa: `==` e `!=` confrontano testi; a destra, senza virgolette, il valore è un modello con `*`, `?` e `[abc]`.
cerca: confrontare stringhe uguale diverso glob modello == != wildcard test testo
concetto: operatore.confronto
livello: base
prova: esegui
vedi: bash.test-regex, bash.test-numeri

Con le virgolette a destra il confronto è alla lettera: `[[ $f == "*.txt" ]]` cerca proprio un asterisco.

```bash
citta="Roma"
file="relazione.txt"
[[ "$citta" == "Roma" ]] && echo "capitale"
[[ "$file" == *.txt ]] && echo "file di testo"
[[ "$citta" != "Milano" ]] && echo "non è Milano"
```

```uscita
capitale
file di testo
non è Milano
```

## Verificare un testo con un’espressione regolare {#test-regex}
sintassi: [[ "$testo" =~ modello ]]
cosa: `=~` confronta con un’espressione regolare estesa; i gruppi di cattura finiscono nell’array `BASH_REMATCH`.
cerca: regex espressione regolare =~ BASH_REMATCH validare email numero corrisponde
concetto: regex.corrisponde
livello: avanzato
prova: esegui
vedi: bash.test-testo

Metti il modello in una variabile, senza virgolette, per evitare problemi con gli spazi.

```bash
telefono="333 000 0101"
modello='^([0-9]{3}) ([0-9]{3}) ([0-9]{4})$'
if [[ $telefono =~ $modello ]]; then
  echo "valido, prefisso ${BASH_REMATCH[1]}"
fi
```

```uscita
valido, prefisso 333
```

## Confrontare numeri {#test-numeri}
sintassi: [[ $a -eq $b ]]  -ne -lt -le -gt -ge
cosa: Per i numeri non si usano `==` e `<`: servono `-eq`, `-ne`, `-lt`, `-le`, `-gt` e `-ge`.
cerca: confrontare numeri eq lt gt ge le ne maggiore minore uguale numerico
concetto: operatore.confronto
livello: base
prova: esegui
vedi: bash.test-aritmetico

`[[ 10 < 9 ]]` confronta come testi e risulta vero: è un errore frequente.

```bash
chiamate=12
[[ $chiamate -gt 10 ]] && echo "più di 10"
[[ $chiamate -le 12 ]] && echo "al massimo 12"
[[ $chiamate -ne 0 ]] && echo "diverso da zero"
```

```uscita
più di 10
al massimo 12
diverso da zero
```

## Condizioni aritmetiche con (( )) {#test-aritmetico}
sintassi: (( espressione ))
cosa: Dentro le doppie parentesi vale la sintassi dei numeri: `>=`, `==`, `&&`, e le variabili si scrivono senza `$`.
cerca: aritmetica (( )) condizione numerica operatori confronto intero if
livello: medio
prova: esegui
vedi: bash.test-numeri

```bash
eta=30
if (( eta >= 18 && eta < 65 )); then
  echo "età lavorativa"
fi
(( eta % 2 == 0 )) && echo "pari"
```

```uscita
età lavorativa
pari
```

## Combinare condizioni con && e || {#e-o}
sintassi: [[ a && b ]]  comando1 && comando2 || comando3
cosa: Dentro `[[ ]]` `&&` richiede che entrambi i test siano veri e `||` che lo sia almeno uno; `!` inverte. Fuori dalle parentesi collegano due comandi.
cerca: and or not logici && || combinare condizioni cortocircuito operatori
concetto: operatore.logici
livello: base
ex: pl:bash/bash-flusso-processi#5
prova: esegui
vedi: bash.if-comando, bash.concatena-comandi

`a && b || c` non è un `if`: se `b` fallisce, parte anche `c`.

```bash
echo "Anna" > note.txt
[[ -f note.txt && -s note.txt ]] && echo "esiste e non è vuoto"
[[ -d manca || -f note.txt ]] && echo "almeno uno vero"
mkdir lavoro && cd lavoro && echo "dentro lavoro"
```

```uscita
esiste e non è vuoto
almeno uno vero
dentro lavoro
```

## Eseguire un comando solo se il precedente riesce {#concatena-comandi}
sintassi: comando1 && comando2   comando1 || comando2
cosa: `&&` lancia il secondo comando solo se il primo termina con stato 0, `||` solo se il primo fallisce; `;` li lancia sempre tutti e due.
cerca: concatenare comandi catena successo fallimento stato uscita && || punto e virgola
concetto: shell.concatena-esito
livello: base
prova: esegui
vedi: bash.e-o, bash.ultimo-esito

Se un anello della catena fallisce, i comandi seguenti legati da `&&` vengono saltati in silenzio.

```bash
mkdir lavoro && echo "creata"
mkdir lavoro 2> /dev/null || echo "esiste già"
false; echo "dopo il punto e virgola si prosegue comunque"
```

```uscita
creata
esiste già
dopo il punto e virgola si prosegue comunque
```

## Usare l’esito di un comando come condizione {#if-comando}
sintassi: if comando; then ...; fi
cosa: `if` guarda lo stato di uscita di qualsiasi comando: 0 è vero. Con `grep -q` cerchi un testo senza stampare nulla.
cerca: if comando stato uscita grep -q successo fallimento esito condizione
concetto: condizione.se
livello: base
prova: esegui
vedi: bash.e-o, bash.ultimo-esito

```text prepara
file: contatti.csv
nome,cognome,citta
Anna,Bianchi,Roma
Marco,Conti,Milano
```

```bash
if grep -q "Milano" contatti.csv; then
  echo "c’è qualcuno a Milano"
fi
if ! grep -q "Napoli" contatti.csv; then
  echo "nessuno a Napoli"
fi
```

```uscita
c’è qualcuno a Milano
nessuno a Napoli
```

## Scegliere in base a un valore con case {#case}
sintassi: case "$valore" in modello) ...;; esac
cosa: Confronta il valore con una serie di modelli (non espressioni regolari) ed esegue il primo ramo che corrisponde; `*` è il caso finale.
cerca: case switch esac modelli scegliere valore ramo default opzioni
concetto: condizione.switch
livello: base
ex: pl:bash/bash-ref-flusso-argomenti#1
prova: esegui
vedi: bash.elif

Ogni ramo finisce con `;;`; separa più modelli con `|`.

```bash
formato="tsv"
case "$formato" in
  csv|tsv) echo "tabella" ;;
  json)    echo "dati annidati" ;;
  *)       echo "formato sconosciuto" ;;
esac
```

```uscita
tabella
```
