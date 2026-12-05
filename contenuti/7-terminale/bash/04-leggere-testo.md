---
argomento: leggere-testo
titolo: Leggere il testo dei file
intro: Mostrare un file, le prime o le ultime righe, contare e numerare.
---

## Mostrare il contenuto di un file {#cat}
sintassi: cat file
cosa: Stampa l’intero file sul terminale; con più file li stampa uno dopo l’altro.
cerca: leggere stampare contenuto mostrare concatenare cat type No such file or directory
concetto: shell.mostra
livello: base
prova: esegui
vedi: bash.less, bash.head

```bash
printf 'Anna Bianchi\nMarco Conti\n' > nomi.txt
printf 'Giulia Amato\n' > altri.txt
cat nomi.txt altri.txt
```

```uscita
Anna Bianchi
Marco Conti
Giulia Amato
```

## Sfogliare un file lungo {#less}
sintassi: less file
cosa: Apre il file in un visore a pagine: frecce e spazio per scorrere, `/testo` per cercare, `q` per uscire.
cerca: paginare scorrere pager sfogliare cercare more visore
livello: base
prova: sintassi
vedi: bash.cat

Serve un terminale vero: dentro una pipe o uno script `less` si comporta come `cat`.

```bash
less contatti.csv
grep Roma contatti.csv | less
```

## Mostrare le prime righe {#head}
sintassi: head -n numero file
cosa: Stampa le prime righe di un file; senza `-n` sono dieci.
cerca: prime righe inizio file intestazione anteprima head
concetto: shell.prime-righe
livello: base
prova: esegui
vedi: bash.tail

```bash
printf 'uno\ndue\ntre\nquattro\n' > numeri.txt
head -n 2 numeri.txt
```

```uscita
uno
due
```

## Mostrare le ultime righe {#tail}
sintassi: tail -n numero file
cosa: Stampa le ultime righe di un file; senza `-n` sono dieci.
cerca: ultime righe fine file coda tail log recenti
concetto: shell.ultime-righe
livello: base
prova: esegui
vedi: bash.head, bash.tail-f

```bash
printf 'uno\ndue\ntre\nquattro\n' > numeri.txt
tail -n 2 numeri.txt
```

```uscita
tre
quattro
```

## Seguire un file che cresce {#tail-f}
sintassi: tail -f file
cosa: Mostra le ultime righe e resta in attesa, stampando quelle nuove appena vengono scritte; si ferma con Ctrl+C.
cerca: follow log tempo reale monitorare seguire append tail -F
concetto: shell.segui
livello: base
prova: sintassi
vedi: bash.tail

Con `-F` continua a seguire anche se il file viene ruotato o ricreato.

```bash
tail -f registro.log
tail -n 20 -f registro.log
```

## Contare righe, parole e byte {#wc}
sintassi: wc -l -w -c file
cosa: Conta righe (`-l`), parole (`-w`) e byte (`-c`); senza opzioni stampa tutti e tre.
cerca: contare righe parole caratteri lunghezza word count wc -l
concetto: shell.conta-righe
livello: base
prova: esegui
vedi: bash.pipe

Per non vedere il nome del file leggi dallo standard input: `wc -l < file`.

```bash
printf 'Anna Bianchi\nMarco Conti\nGiulia Amato\n' > nomi.txt
wc -l nomi.txt
wc -l < nomi.txt
wc -w < nomi.txt
```

```uscita
3 nomi.txt
3
6
```

## Numerare le righe {#nl}
sintassi: nl -ba file
cosa: Premette a ogni riga il suo numero; `-ba` numera anche quelle vuote. In alternativa `cat -n`.
cerca: numeri di riga numerare nl cat -n indice righe
livello: medio
prova: esegui

```bash
printf 'Anna\nMarco\nGiulia\n' > nomi.txt
nl -ba nomi.txt | sed 's/^ *//'
```

```uscita
1	Anna
2	Marco
3	Giulia
```

## Saltare la prima riga {#tail-salta-intestazione}
sintassi: tail -n +2 file
cosa: Con il segno più, `-n +N` stampa dalla riga N alla fine: `+2` salta l’intestazione di un CSV.
cerca: salta intestazione header csv senza prima riga tail +2 dalla riga
livello: medio
prova: esegui
vedi: bash.tail, bash.head

```bash
printf 'nome,citta\nAnna,Roma\nMarco,Milano\n' > contatti.csv
tail -n +2 contatti.csv
```

```uscita
Anna,Roma
Marco,Milano
```

## Mostrare i caratteri nascosti {#cat-a}
sintassi: cat -A file
cosa: Rende visibili tabulazioni (`^I`) e fine riga (`$`); serve a scoprire spazi in più e fine riga di Windows (`^M`).
cerca: caratteri invisibili tab crlf fine riga windows spazi nascosti cat -A
livello: avanzato
prova: esegui

`-A` è l’opzione GNU; su macOS usa `cat -et`.

```bash
printf 'Anna\tRoma \r\nMarco\tMilano\n' > ospiti.txt
cat -A ospiti.txt
```

```uscita
Anna^IRoma ^M$
Marco^IMilano$
```
