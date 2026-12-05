---
argomento: ignorare
titolo: Ignorare file e fini riga
intro: Tenere fuori dal repository file generati o personali e gestire le differenze tra sistemi.
---

## Ignorare dei file con .gitignore {#gitignore}
sintassi: .gitignore
cosa: Un file di testo nella radice del progetto: ogni riga è un modello di nome, e i file che corrispondono non compaiono più come non tracciati.
cerca: ignorare file gitignore esclusione log build node_modules temporanei non tracciare
concetto: git.ignora
livello: base
prova: esegui

Il `.gitignore` va aggiunto al repository, così vale per tutta la squadra. Non ha effetto sui file già tracciati.

```bash prepara
git init -q
```

```bash
printf '*.log\nbuild/\n' > .gitignore
echo "debug" > debug.log
mkdir build
echo "binario" > build/app.exe
echo "Anna Bianchi" > rubrica.txt
git status -s
```

```uscita
?? .gitignore
?? rubrica.txt
```

## Scrivere i modelli di .gitignore {#gitignore-pattern}
sintassi: *.estensione  cartella/  /radice  !eccezione  **/nome
cosa: `*` qualsiasi testo, `/` finale per le cartelle, `/` iniziale per la sola radice, `!` per togliere un’esclusione, `#` per i commenti.
cerca: pattern modelli gitignore asterisco eccezione negazione cartella radice doppio asterisco sintassi
livello: base
prova: esegui

```bash prepara
git init -q
```

```bash
printf '*.log\n!importante.log\n/segreto.txt\ntemp/\n' > .gitignore
mkdir temp docs
touch debug.log importante.log segreto.txt temp/a.txt docs/segreto.txt
git ls-files --others --exclude-standard
```

```uscita
.gitignore
docs/segreto.txt
importante.log
```

## Capire quale regola ignora un file {#check-ignore}
sintassi: git check-ignore -v percorso
cosa: Stampa il file, il numero di riga e il modello che ignora il percorso indicato. Non stampa niente se il percorso non è ignorato.
cerca: check-ignore perché ignorato quale regola debug file non compare gitignore verificare
livello: medio
prova: esegui

```bash prepara
git init -q
printf '*.log\nbuild/\n' > .gitignore
mkdir build
echo "binario" > build/app.exe
```

```bash
git check-ignore -v build/app.exe
```

## Vedere i file ignorati {#status-ignored}
sintassi: git status --ignored -s
cosa: Mostra anche i file ignorati, segnati con `!!`, accanto a quelli normali.
cerca: elencare file ignorati status ignored vedere cosa è escluso !!
livello: base
prova: esegui

```bash prepara
git init -q
printf '*.log\n' > .gitignore
echo "debug" > debug.log
```

```bash
git status --ignored -s
```

```uscita
?? .gitignore
!! debug.log
```

## Smettere di tracciare un file già salvato {#rm-cached}
sintassi: git rm --cached file
cosa: Toglie il file dal repository ma lo lascia sul disco. È ciò che serve quando un file già tracciato va messo in `.gitignore`.
cerca: rimuovere dal repository tenere sul disco rm --cached messo per errore tracciato
livello: base
prova: esegui
vedi: git.gitignore, git.rm

Il file resta nella storia passata: se conteneva una password, cambiala comunque.

```bash prepara
git init -q
echo "CHIAVE=1234" > .env
git add .env
git commit -q -m "Aggiunge la configurazione"
```

```bash
git rm -q --cached .env
echo ".env" > .gitignore
git status -s
test -f .env && echo "il file è ancora sul disco"
```

```uscita
D  .env
?? .gitignore
il file è ancora sul disco
```

## Ignorare file solo nel tuo clone {#info-exclude}
sintassi: .git/info/exclude
cosa: Funziona come `.gitignore` ma non viene condiviso: serve per i tuoi file personali, come appunti o script di prova.
cerca: ignorare locale personale exclude info non condiviso appunti privato clone
livello: medio
prova: esegui

```bash prepara
git init -q
```

```bash
echo "appunti.txt" >> .git/info/exclude
echo "promemoria" > appunti.txt
echo "Anna Bianchi" > rubrica.txt
git status -s
```

```uscita
?? rubrica.txt
```

## Ignorare gli stessi file in tutti i progetti {#ignore-globale}
sintassi: git config --global core.excludesFile percorso
cosa: Indica un file di modelli valido per tutti i repository del tuo utente: adatto ai file dell’editor o del sistema operativo.
cerca: gitignore globale excludesfile ds_store thumbs.db editor idea tutti i progetti
livello: medio
prova: esegui

```bash prepara
git init -q
```

```bash
echo ".DS_Store" > ~/gitignore_globale
git config --global core.excludesFile ~/gitignore_globale
touch .DS_Store rubrica.txt
git status -s
```

```uscita
?? rubrica.txt
```

## Gestire le fini riga con .gitattributes {#gitattributes-eol}
sintassi: *.sh text eol=lf
cosa: Dice a Git come trattare le fini riga di certi file: così Windows e Linux non litigano su `LF` e `CRLF`. `* text=auto` lascia decidere a Git.
cerca: gitattributes eol crlf lf fine riga windows linux text auto line endings
livello: medio
prova: esegui
vedi: git.autocrlf

Con `eol=lf` uno script `.sh` resta eseguibile anche se qualcuno lo salva con le fini riga di Windows.

```bash prepara
git init -q
```

```bash
printf '*.sh text eol=lf\n' > .gitattributes
printf 'echo ciao\r\n' > avvia.sh
git add .gitattributes avvia.sh 2>/dev/null
git ls-files --eol avvia.sh
```
