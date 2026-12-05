---
argomento: archivi
titolo: Archivi e compressione
intro: tar, gzip e zip per raggruppare e comprimere file e cartelle.
---

## Creare un archivio compresso {#tar-crea}
sintassi: tar -czf archivio.tar.gz cartella
cosa: `c` crea, `z` comprime con gzip, `f` indica il nome dell’archivio; dentro finisce la cartella con tutto il contenuto.
cerca: tar creare archivio compresso tar.gz tgz backup comprimere cartella czf
concetto: shell.archivia
livello: base
prova: esegui
vedi: bash.tar-estrai, bash.tar-elenca

Il nome dell’archivio viene subito dopo `-f`: va scritto prima delle cartelle da includere.

```bash
mkdir -p progetto
echo "ciao" > progetto/leggimi.txt
tar -czf progetto.tar.gz progetto
ls progetto.tar.gz
```

```uscita
progetto.tar.gz
```

## Estrarre un archivio {#tar-estrai}
sintassi: tar -xzf archivio.tar.gz -C cartella
cosa: `x` estrae, `z` decomprime e `-C` sceglie la cartella di destinazione, che deve già esistere.
cerca: tar estrarre decomprimere scompattare unpack tar.gz xzf destinazione -C
concetto: shell.estrai
livello: base
prova: esegui
vedi: bash.tar-crea, bash.tar-elenca

Prima di estrarre un archivio sconosciuto controlla cosa contiene con `tar -tzf`.

```bash
mkdir -p progetto
echo "ciao" > progetto/leggimi.txt
tar -czf progetto.tar.gz progetto
mkdir ripristino
tar -xzf progetto.tar.gz -C ripristino
find ripristino -type f
```

```uscita
ripristino/progetto/leggimi.txt
```

## Vedere il contenuto di un archivio {#tar-elenca}
sintassi: tar -tzf archivio.tar.gz
cosa: `t` elenca i file dell’archivio senza estrarli.
cerca: tar elencare contenuto archivio list tzf vedere cosa contiene senza estrarre
livello: base
prova: esegui
vedi: bash.tar-estrai

```bash
mkdir -p progetto/src
touch progetto/leggimi.txt progetto/src/app.sh
tar -czf progetto.tar.gz progetto
tar -tzf progetto.tar.gz | sort
```

```uscita
progetto/
progetto/leggimi.txt
progetto/src/
progetto/src/app.sh
```

## Comprimere un singolo file con gzip {#gzip}
sintassi: gzip -k file  gunzip file.gz
cosa: `gzip` sostituisce il file con la versione compressa `.gz`; `-k` conserva l’originale. `gunzip -c` stampa il contenuto senza decomprimere il file.
cerca: gzip gunzip comprimere file singolo .gz zcat decomprimere log
concetto: file.comprimi
livello: medio
prova: esegui
vedi: bash.tar-crea

`gzip` comprime un file alla volta: per più file o cartelle usa `tar`.

```bash
printf 'riga uno\nriga due\n' > registro.log
gzip -k registro.log
ls
gunzip -c registro.log.gz
```

```uscita
registro.log
registro.log.gz
riga uno
riga due
```

## Creare un archivio zip {#zip-crea}
sintassi: zip -r archivio.zip cartella
cosa: Crea un archivio nel formato zip, leggibile anche da Windows e macOS; `-r` include le sottocartelle.
cerca: zip comprimere archivio zip cartella windows condividere -r creare
livello: base
prova: fermo
vedi: bash.zip-estrai

Il programma `zip` non è incluso in Git Bash: se manca, installalo oppure usa `tar.gz`.

```bash
zip -r progetto.zip progetto
zip -r -e riservato.zip documenti
```

## Estrarre un archivio zip {#zip-estrai}
sintassi: unzip archivio.zip -d cartella
cosa: Estrae lo zip nella cartella indicata da `-d`; `unzip -l` elenca il contenuto senza estrarre.
cerca: unzip estrarre zip decomprimere scompattare archivio -d elencare
livello: base
prova: fermo
vedi: bash.zip-crea

```bash
unzip -l progetto.zip
unzip progetto.zip -d ripristino
```
