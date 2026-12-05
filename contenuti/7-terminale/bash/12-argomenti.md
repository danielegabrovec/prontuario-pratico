---
argomento: argomenti
titolo: Argomenti e input
intro: Leggere gli argomenti di uno script o di una funzione, le opzioni con getopts e l’input da tastiera.
---

## Leggere gli argomenti di uno script {#argomenti}
sintassi: $1 $2 ... ${10}
cosa: `$1`, `$2`… sono gli argomenti nell’ordine in cui li passi; `$0` è il nome dello script. Dal decimo in poi servono le graffe.
cerca: argomenti parametri posizionali $1 $2 $0 riga di comando argv passare
concetto: avvio.argomenti
livello: base
prova: esegui
vedi: bash.numero-argomenti, bash.tutti-argomenti

Gli argomenti con spazi vanno tra virgolette quando chiami lo script.

```bash
cat > saluta.sh <<'FINE'
echo "Script: $0"
echo "Primo: $1, secondo: $2"
FINE
bash saluta.sh Anna "Marco Conti"
```

```uscita
Script: saluta.sh
Primo: Anna, secondo: Marco Conti
```

## Contare gli argomenti {#numero-argomenti}
sintassi: $#
cosa: Contiene quanti argomenti sono stati passati; serve a controllare che l’utente li abbia dati tutti.
cerca: numero argomenti contare $# argc quanti parametri controllo uso
livello: base
prova: esegui
vedi: bash.argomenti, bash.argomento-obbligatorio

```bash
cat > conta.sh <<'FINE'
if [[ $# -lt 2 ]]; then
  echo "uso: $0 nome cognome" >&2
  exit 1
fi
echo "Ricevuti $# argomenti"
FINE
bash conta.sh Anna Bianchi
bash conta.sh Anna || echo "errore: servono due argomenti"
```

```uscita
Ricevuti 2 argomenti
uso: conta.sh nome cognome
errore: servono due argomenti
```

## Passare tutti gli argomenti: $@ e $* {#tutti-argomenti}
sintassi: "$@"  "$*"
cosa: `"$@"` conserva ogni argomento come elemento separato, anche con spazi; `"$*"` li fonde in un solo testo. Quasi sempre serve `"$@"`.
cerca: tutti argomenti $@ $* differenza inoltrare wrapper virgolette array
livello: medio
ex: pl:bash/bash-variabili-quote#4
prova: esegui
vedi: bash.shift

```bash
mostra() {
  echo "con @:"
  printf '[%s]\n' "$@"
  echo "con *:"
  printf '[%s]\n' "$*"
}
mostra "Anna Bianchi" Marco
```

```uscita
con @:
[Anna Bianchi]
[Marco]
con *:
[Anna Bianchi Marco]
```

## Scorrere gli argomenti con shift {#shift}
sintassi: shift [n]
cosa: Elimina il primo argomento e fa scalare gli altri: `$2` diventa `$1`. Con un ciclo `while` li leggi tutti uno alla volta.
cerca: shift scalare argomenti scorrere consumare primo rimuovere parametri
livello: medio
prova: esegui
vedi: bash.tutti-argomenti, bash.getopts

```bash
elenca() {
  while [[ $# -gt 0 ]]; do
    echo "argomento: $1"
    shift
  done
}
elenca Anna Marco Giulia
```

```uscita
argomento: Anna
argomento: Marco
argomento: Giulia
```

## Analizzare le opzioni con getopts {#getopts}
sintassi: getopts "opzioni" variabile
cosa: Legge le opzioni brevi (`-v`, `-n Anna`): i due punti dopo una lettera indicano che vuole un valore, che trovi in `$OPTARG`.
cerca: getopts opzioni flag -v -n OPTARG OPTIND parsing riga di comando switch
concetto: processo.argomenti-analizza
livello: avanzato
ex: pl:bash/bash-ref-flusso-argomenti#3
prova: esegui
vedi: bash.argomenti, bash.shift

Dopo il ciclo, `shift $((OPTIND - 1))` lascia in `$@` solo gli argomenti che non sono opzioni.

```bash
cat > opzioni.sh <<'FINE'
while getopts "n:v" opzione; do
  case "$opzione" in
    n) nome="$OPTARG" ;;
    v) verboso=1 ;;
    *) echo "uso: $0 [-v] -n nome" >&2; exit 2 ;;
  esac
done
echo "nome=$nome verboso=${verboso:-0}"
FINE
bash opzioni.sh -v -n Anna
```

```uscita
nome=Anna verboso=1
```

## Usare un valore di riserva {#argomento-predefinito}
sintassi: ${1:-valore}
cosa: Se la variabile o l’argomento manca o è vuoto, l’espressione vale il valore di riserva; la variabile non cambia. Con `:=` lo assegna.
cerca: default predefinito valore riserva ${var:-} fallback argomento facoltativo
concetto: variabile.valore-riserva
livello: base
ex: pl:bash/bash-variabili-quote#3
prova: esegui
vedi: bash.argomento-obbligatorio

```bash
cat > saluta.sh <<'FINE'
nome="${1:-sconosciuto}"
echo "Ciao, $nome"
FINE
bash saluta.sh Anna
bash saluta.sh
```

```uscita
Ciao, Anna
Ciao, sconosciuto
```

## Pretendere un argomento obbligatorio {#argomento-obbligatorio}
sintassi: ${1:?messaggio}
cosa: Se manca l’argomento, la shell stampa il messaggio ed esce con un errore: è il modo più corto per rendere obbligatorio un parametro.
cerca: obbligatorio parametro mancante errore ${var:?} richiesto usage controllo
livello: medio
prova: esegui
vedi: bash.argomento-predefinito, bash.numero-argomenti

```bash
cat > apri.sh <<'FINE'
file="${1:?serve il nome del file}"
echo "Apro $file"
FINE
bash apri.sh note.txt
bash apri.sh || echo "fallito"
```

```uscita
Apro note.txt
apri.sh: line 1: 1: serve il nome del file
fallito
```

## Leggere una riga dalla tastiera {#read}
sintassi: read -r variabile
cosa: Legge una riga dallo standard input e la mette nella variabile; `-p` mostra un invito, `-s` nasconde ciò che scrivi, `-t` imposta un tempo massimo.
cerca: input tastiera leggere utente prompt read -p read -s chiedere interattivo
concetto: avvio.leggi-input
livello: base
ex: pl:bash/bash-ref-input-espansioni#1
prova: esegui
vedi: bash.herestring

`-r` impedisce che la barra rovesciata venga interpretata. Qui l’input arriva da una here string; da terminale lo scrivi tu.

```bash
read -r -p "Come ti chiami? " nome <<< "Anna"
echo "Ciao, $nome"
```

```uscita
Ciao, Anna
```
