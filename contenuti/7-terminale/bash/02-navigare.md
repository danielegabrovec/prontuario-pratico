---
argomento: navigare
titolo: Navigare tra le cartelle
intro: Dove sei, come spostarti e come guardare che cosa c’è nella cartella.
---

## Mostrare la cartella corrente {#pwd}
sintassi: pwd
cosa: Stampa il percorso assoluto della cartella in cui ti trovi.
cerca: dove sono directory corrente working directory percorso PWD
concetto: cartella.corrente
livello: base
prova: esegui
vedi: bash.cd

La variabile `$PWD` contiene lo stesso valore e si può usare dentro gli script.

```bash
mkdir progetto
cd progetto
echo "Sono in: $(basename "$PWD")"
pwd | xargs basename
```

```uscita
Sono in: progetto
progetto
```

## Cambiare cartella {#cd}
sintassi: cd cartella
cosa: Sposta la shell nella cartella indicata; se non esiste, il comando fallisce e resti dove sei.
cerca: change directory entrare cartella cd No such file or directory
livello: base
ex: pl:bash/bash-percorsi-file#1
prova: esegui
vedi: bash.pwd, bash.cd-precedente

Se il nome contiene spazi, mettilo tra virgolette: `cd "Mie note"`.

```bash
mkdir -p "Mie note/2027"
cd "Mie note/2027"
basename "$PWD"
cd ../..
basename "$PWD" | wc -l
```

```uscita
2027
1
```

## Tornare alla cartella precedente {#cd-precedente}
sintassi: cd -
cosa: Torna all’ultima cartella visitata, utile per fare avanti e indietro tra due posti.
cerca: indietro precedente OLDPWD alternare ultima directory
livello: base
prova: esegui
vedi: bash.cd

`cd -` stampa anche il percorso di destinazione; qui lo nascondo con `> /dev/null`. Il valore è nella variabile `$OLDPWD`.

```bash
mkdir lavoro-a lavoro-b
cd lavoro-a
cd ../lavoro-b
cd - > /dev/null
basename "$PWD"
```

```uscita
lavoro-a
```

## Andare nella cartella personale {#cd-casa}
sintassi: cd ~
cosa: Porta nella tua cartella personale; `cd` senza argomenti fa lo stesso, e `~/cartella` parte sempre da lì.
cerca: home HOME tilde utente cartella personale scorciatoia
concetto: percorso.cartella-utente
livello: base
prova: esegui

La tilde `~` viene espansa dalla shell solo se non è tra virgolette.

```bash
mkdir prova
cd prova
cd ~
if [[ "$PWD" == "$HOME" ]]; then
  echo "sono a casa"
fi
```

```uscita
sono a casa
```

## Elencare i file di una cartella {#ls}
sintassi: ls -A -1 cartella
cosa: Elenca i nomi presenti; `-A` aggiunge i nascosti (senza `.` e `..`), `-1` mette un nome per riga.
cerca: list elencare contenuto directory nascosti dotfile ls -a
concetto: cartella.elenca
livello: base
ex: pl:bash/bash-percorsi-file#2
prova: esegui
vedi: bash.ls-dettagli

I file nascosti iniziano con il punto. Il risultato è ordinato per nome.

```bash
mkdir dati
touch dati/note.txt dati/contatti.csv dati/.nascosto
ls -1 dati
echo ---
ls -A1 dati
```

```uscita
contatti.csv
note.txt
---
.nascosto
contatti.csv
note.txt
```

## Elencare con dimensione e dettagli {#ls-dettagli}
sintassi: ls -lh cartella
cosa: Il formato lungo mostra permessi, proprietario, dimensione e data; `-h` scrive le dimensioni in K, M, G.
cerca: ls -l dimensione permessi data lungo human readable dettagli
livello: base
prova: esegui
vedi: bash.ls, bash.dimensione-file

Le colonne cambiano da sistema a sistema: per prendere un dato preciso filtra con `awk`.

```bash
printf 'Anna Bianchi\nMarco Conti\n' > note.txt
ls -l note.txt | awk '{print $5, $NF}'
```

```uscita
25 note.txt
```

## Ordinare l’elenco per data o dimensione {#ls-ordine}
sintassi: ls -S | ls -t | ls -r
cosa: `-S` mette prima i file più grandi, `-t` i più recenti; `-r` inverte l’ordine.
cerca: ordina elenco dimensione data modifica recenti grandi sort ls
livello: medio
prova: esegui
vedi: bash.ls

```bash
printf 'a' > piccolo.txt
printf 'abcdefgh' > grande.txt
printf 'abcd' > medio.txt
ls -S
echo ---
ls -Sr
```

```uscita
grande.txt
medio.txt
piccolo.txt
---
piccolo.txt
medio.txt
grande.txt
```

## Percorsi relativi e assoluti {#percorsi-relativi-assoluti}
sintassi: ./file ../file /percorso/completo
cosa: Un percorso relativo parte dalla cartella corrente (`.` è lei, `..` la cartella sopra); un percorso assoluto parte dalla radice `/`.
cerca: relativo assoluto punto doppio punto path radice cartella superiore
livello: base
prova: esegui
vedi: bash.realpath

```bash
mkdir -p progetto/src
echo "contenuto" > progetto/leggimi.txt
cd progetto/src
cat ../leggimi.txt
cat "$PWD/../leggimi.txt"
```

```uscita
contenuto
contenuto
```

## Trovare il percorso assoluto di un file {#realpath}
sintassi: realpath percorso
cosa: Trasforma un percorso relativo in assoluto, risolvendo `.`, `..` e i collegamenti simbolici.
cerca: percorso completo assoluto risolvi canonico readlink -f
concetto: percorso.assoluto
livello: medio
prova: esegui
vedi: bash.percorsi-relativi-assoluti

```bash
mkdir -p progetto/src
touch progetto/leggimi.txt
percorso=$(realpath progetto/src/../leggimi.txt)
[[ "$percorso" == "$PWD/progetto/leggimi.txt" ]] && echo "percorso normalizzato"
basename "$percorso"
```

```uscita
percorso normalizzato
leggimi.txt
```

## Vedere l’albero delle cartelle {#tree}
sintassi: tree -L profondità cartella
cosa: Disegna la gerarchia di cartelle e file; se `tree` non è installato, `find` dà un elenco simile.
cerca: albero gerarchia sottocartelle struttura directory ricorsivo find
livello: medio
prova: sintassi

Su Git Bash `tree` manca: usa `find . -print | sort`.

```bash
tree -L 2 progetto
find progetto -print | sort
```
