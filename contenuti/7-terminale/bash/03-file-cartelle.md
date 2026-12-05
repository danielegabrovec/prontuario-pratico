---
argomento: file-cartelle
titolo: File e cartelle
intro: Creare, copiare, spostare ed eliminare file e cartelle, e conoscerne la dimensione.
---

## Creare un file vuoto {#touch}
sintassi: touch file
cosa: Crea il file se non esiste; se esiste ne aggiorna solo la data di modifica, senza toccare il contenuto.
cerca: nuovo file vuoto creare timestamp data modifica
livello: base
prova: esegui
vedi: bash.scrivi-file

```bash
touch note.txt contatti.csv
ls
```

```uscita
contatti.csv
note.txt
```

## Creare una cartella {#mkdir}
sintassi: mkdir cartella
cosa: Crea una cartella; dà errore se esiste già o se la cartella superiore manca.
cerca: nuova directory creare cartella make directory
concetto: cartella.crea
livello: base
prova: esegui
vedi: bash.mkdir-p

```bash
mkdir archivio
ls -d archivio
```

```uscita
archivio
```

## Creare cartelle annidate {#mkdir-p}
sintassi: mkdir -p percorso/completo
cosa: Crea tutte le cartelle del percorso che mancano e non dà errore se esistono già.
cerca: parents ricorsivo annidate sottocartelle creare percorso idempotente
concetto: cartella.crea-annidata
livello: base
ex: pl:bash/bash-percorsi-file#3
prova: esegui
vedi: bash.mkdir

Per creare più rami insieme usa le graffe: `mkdir -p app/{src,test}`.

```bash
mkdir -p app/src/util
mkdir -p app/src/util
mkdir -p app/{test,docs}
find app -type d | sort
```

```uscita
app
app/docs
app/src
app/src/util
app/test
```

## Copiare un file {#cp}
sintassi: cp origine destinazione
cosa: Copia un file; se la destinazione esiste, la sovrascrive in silenzio (con `-i` chiede conferma, con `-n` non la tocca).
cerca: copy duplicare file backup sovrascrivere cp -i cp -n
concetto: file.copia
livello: base
ex: pl:bash/bash-percorsi-file#4
prova: esegui
vedi: bash.cp-r

```bash
echo "Anna Bianchi" > note.txt
cp note.txt copia.txt
cp -n note.txt copia.txt
cat copia.txt
```

```uscita
Anna Bianchi
```

## Copiare una cartella {#cp-r}
sintassi: cp -r origine destinazione
cosa: Copia una cartella con tutto il contenuto; se la destinazione esiste già, la copia finisce dentro di lei.
cerca: copy ricorsivo directory duplicare cartella cp -R sottocartelle
concetto: cartella.copia
livello: base
prova: esegui
vedi: bash.cp

Aggiungi `-a` per conservare anche date e permessi.

```bash
mkdir -p progetto/src
echo "ciao" > progetto/src/app.sh
cp -r progetto progetto-copia
find progetto-copia -type f
```

```uscita
progetto-copia/src/app.sh
```

## Spostare un file {#mv}
sintassi: mv origine cartella/
cosa: Sposta il file nella cartella indicata, senza lasciare copie; funziona anche tra cartelle diverse.
cerca: move spostare file cartella taglia incolla
concetto: file.sposta
livello: base
prova: esegui
vedi: bash.mv-rinomina

```bash
mkdir archivio
echo "vecchio" > relazione.txt
mv relazione.txt archivio/
ls archivio
ls relazione.txt 2> /dev/null || echo "non è più qui"
```

```uscita
relazione.txt
non è più qui
```

## Rinominare un file o una cartella {#mv-rinomina}
sintassi: mv vecchio nuovo
cosa: Se la destinazione non è una cartella esistente, `mv` cambia il nome; un file con quel nome viene sovrascritto.
cerca: rename rinominare cambiare nome file cartella mv
concetto: file.sposta
livello: base
prova: esegui
vedi: bash.mv

Usa `mv -n` per non sovrascrivere mai.

```bash
echo "bozza" > bozza.txt
mv bozza.txt definitivo.txt
ls
```

```uscita
definitivo.txt
```

## Eliminare un file {#rm}
sintassi: rm file
cosa: Cancella il file per sempre: non esiste cestino. Con `-i` chiede conferma, con `-f` ignora i file che mancano.
cerca: delete cancellare eliminare rimuovere file remove rm -f rm -i
concetto: file.elimina
livello: base
prova: esegui

```bash
touch vecchio.txt nuovo.txt
rm vecchio.txt
rm -f non-esiste.txt
ls
```

```uscita
nuovo.txt
```

## Eliminare una cartella con il contenuto {#rm-r}
sintassi: rm -r cartella
cosa: Cancella la cartella e tutto quello che contiene, senza chiedere nulla e senza cestino.
cerca: delete cartella ricorsivo rm -rf rmdir svuotare directory pericoloso
concetto: cartella.elimina
livello: base
prova: esegui
vedi: bash.rm

Prima di lanciarlo con una variabile, controlla che non sia vuota: `rm -r "$cartella"/` con `$cartella` vuota punta alla radice. Per cartelle già vuote usa `rmdir`.

```bash
mkdir -p temp/cache
touch temp/cache/a.tmp temp/b.tmp
rm -r temp
ls temp 2> /dev/null || echo "temp non esiste più"
```

```uscita
temp non esiste più
```

## Creare un collegamento simbolico {#ln-s}
sintassi: ln -s destinazione nome-del-collegamento
cosa: Crea un collegamento che punta a un altro file o cartella: aprirlo equivale ad aprire l’originale.
cerca: symlink link simbolico scorciatoia alias file ln readlink
livello: medio
prova: sintassi

Il primo argomento è il bersaglio, il secondo è il nome nuovo. In Git Bash `ln -s` crea soltanto una copia, a meno di impostare `MSYS=winsymlinks:nativestrict` (serve la modalità sviluppatore di Windows o un terminale da amministratore).

```bash
echo "versione 2" > app-2.0.txt
ln -s app-2.0.txt app-corrente.txt
cat app-corrente.txt
readlink app-corrente.txt
```

## Conoscere la dimensione di un file {#dimensione-file}
sintassi: stat -c %s file
cosa: Stampa la dimensione in byte; in alternativa `wc -c < file` conta i byte leggendo il contenuto.
cerca: size byte peso lunghezza file stat wc -c
concetto: file.dimensione
livello: base
prova: esegui
vedi: bash.du

`stat -c` è la forma GNU (Linux, Git Bash): su macOS si scrive `stat -f %z file`. `wc -c < file` vale ovunque.

```bash
printf 'Anna Bianchi\n' > note.txt
stat -c %s note.txt
wc -c < note.txt
```

```uscita
13
13
```

## Calcolare lo spazio occupato da una cartella {#du}
sintassi: du -sh cartella
cosa: Stampa la dimensione totale di una cartella in forma leggibile; senza `-s` elenca anche ogni sottocartella.
cerca: disk usage spazio peso cartella megabyte du -h du -s ordinare grandi
livello: medio
prova: esegui
uscita: varia
vedi: bash.dimensione-file, bash.df

Per trovare le cartelle più pesanti: `du -s */ | sort -n`.

```bash
mkdir dati
head -c 2048 /dev/zero > dati/blocco.bin
du -sh dati
```

## Vedere lo spazio libero sul disco {#df}
sintassi: df -h percorso
cosa: Mostra spazio totale, usato e libero del disco che contiene il percorso indicato.
cerca: disco spazio libero partizione filesystem df -h capacità
livello: medio
prova: esegui
uscita: varia
vedi: bash.du

```bash
df -h . | tail -n 1 | awk '{print "Libero:", $4}'
```

## Creare un file temporaneo {#mktemp}
sintassi: mktemp [-d]
cosa: Crea un file (o una cartella con `-d`) con un nome casuale e unico, e stampa il percorso.
cerca: temporaneo tmp temp file casuale unico scratch mktemp -d
concetto: file.temporaneo
livello: medio
prova: esegui

Con `trap 'rm -f "$tmp"' EXIT` il file sparisce da solo alla fine dello script.

```bash
tmp=$(mktemp)
echo "dati provvisori" > "$tmp"
cat "$tmp"
rm "$tmp"
[[ -e "$tmp" ]] || echo "eliminato"
```

```uscita
dati provvisori
eliminato
```
