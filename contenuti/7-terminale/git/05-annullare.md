---
argomento: annullare
titolo: Annullare e recuperare
intro: Tornare indietro su un file, su un commit o su un errore, e ritrovare il lavoro che sembra perso.
---

## Annullare le modifiche a un file {#restore}
sintassi: git restore file
cosa: Riporta il file alla versione preparata, o all’ultimo commit se non l’hai preparato. Le modifiche scartate non si recuperano.
cerca: annullare modifiche scartare file discard checkout ripristinare undo
concetto: git.annulla-file
livello: base
prova: esegui
vedi: git.restore-staged

Prima di scartare, guarda cosa perdi con `git diff file`. Il vecchio comando equivalente è `git checkout -- file`.

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
echo "riga sbagliata" >> rubrica.txt
```

```bash
git restore rubrica.txt
git status -s
cat rubrica.txt
```

```uscita
Anna Bianchi
```

## Togliere un file dall’area di preparazione {#restore-staged}
sintassi: git restore --staged file
cosa: Annulla `git add`: il file torna tra quelli modificati ma non preparati. Le modifiche sul disco restano intatte.
cerca: unstage togliere staging annullare add reset HEAD file preparato
livello: base
prova: esegui

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
echo "Marco Conti" >> rubrica.txt
git add rubrica.txt
```

```bash
git restore --staged rubrica.txt
git status -s
```

```uscita
 M rubrica.txt
```

## Riprendere un file da un commit passato {#restore-source}
sintassi: git restore --source=commit file
cosa: Copia nella cartella di lavoro la versione del file presente nel commit indicato, senza spostare il ramo.
cerca: vecchia versione file recuperare commit precedente source checkout ripristino
livello: medio
prova: esegui
vedi: git.show-file

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
echo "Marco Conti" >> rubrica.txt
git commit -q -am "Aggiunge Marco"
echo "Giulia Amato" >> rubrica.txt
git commit -q -am "Aggiunge Giulia"
```

```bash
git restore --source=HEAD~2 rubrica.txt
cat rubrica.txt
git status -s
```

```uscita
Anna Bianchi
 M rubrica.txt
```

## Annullare un commit tenendo tutto preparato {#reset-soft}
sintassi: git reset --soft HEAD~1
cosa: Toglie l’ultimo commit dalla storia ma lascia le sue modifiche nell’area di preparazione, pronte per un nuovo commit.
cerca: annullare ultimo commit undo commit soft reset tornare indietro mantenere modifiche
concetto: git.annulla-commit
livello: base
prova: esegui
vedi: git.reset-modi, git.reset-hard

`HEAD~1` significa «il commit prima di quello attuale»: `HEAD~3` ne toglie tre.

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
echo "Marco Conti" >> rubrica.txt
git commit -q -am "Aggiunge Marco"
```

```bash
git reset --soft HEAD~1
git status -s
git log --format=%s
```

```uscita
M  rubrica.txt
Aggiunge Anna
```

## Annullare un commit tenendo i file modificati {#reset-mixed}
sintassi: git reset HEAD~1
cosa: Toglie l’ultimo commit e anche la preparazione: le modifiche restano nei file, da preparare di nuovo con `git add`.
cerca: reset mixed default annullare commit unstage tornare modifiche restano
livello: base
prova: esegui

È la modalità predefinita: `git reset HEAD~1` equivale a `git reset --mixed HEAD~1`.

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
echo "Marco Conti" >> rubrica.txt
git commit -q -am "Aggiunge Marco"
```

```bash
git reset -q HEAD~1
git status -s
cat rubrica.txt
```

```uscita
 M rubrica.txt
Anna Bianchi
Marco Conti
```

## Tornare a un commit cancellando tutto il resto {#reset-hard}
sintassi: git reset --hard commit
cosa: Sposta il ramo sul commit indicato e riallinea file e area di preparazione: ogni modifica non salvata va persa.
cerca: hard reset cancellare tutto tornare indietro pericoloso scartare modifiche azzerare
livello: base
prova: esegui
vedi: git.reflog-recupera, git.reset-modi

Le modifiche ai file tracciati mai salvate in un commit non si recuperano; i file non tracciati restano. I commit scartati restano nel reflog per un po’ di tempo.

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
echo "Marco Conti" >> rubrica.txt
git commit -q -am "Aggiunge Marco"
echo "bozza non salvata" >> rubrica.txt
```

```bash
git reset -q --hard HEAD~1
cat rubrica.txt
git log --format=%s
```

```uscita
Anna Bianchi
Aggiunge Anna
```

## Scegliere tra reset soft, mixed e hard {#reset-modi}
sintassi: git reset --soft|--mixed|--hard commit
cosa: Tutti spostano il ramo; cambia cosa succede a staging e file. Soft li lascia, mixed svuota lo staging, hard svuota anche i file.
cerca: differenza soft mixed hard reset confronto modalità staging working tree
livello: medio
prova: esegui

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
echo "Marco Conti" >> rubrica.txt
git commit -q -am "Aggiunge Marco"
```

```bash
for modo in --soft --mixed --hard; do
  git reset -q $modo HEAD~1
  echo "$modo: $(git status -s | tr '\n' ' ')"
  git reset -q --hard ORIG_HEAD
done
```

```uscita
--soft: M  rubrica.txt
--mixed:  M rubrica.txt
--hard:
```

## Annullare un commit con un nuovo commit {#revert}
sintassi: git revert commit
cosa: Crea un commit che fa l’opposto di quello indicato. La storia non si riscrive, quindi è sicuro anche per commit già inviati.
cerca: revert annullare commit pubblicato inverso undo sicuro storia condivisa
concetto: git.annulla-commit
livello: base
prova: esegui
vedi: git.reset-soft

Usa `--no-edit` per accettare il messaggio automatico senza aprire l’editor.

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
echo "Marco Conti" >> rubrica.txt
git commit -q -am "Aggiunge Marco"
```

```bash
git revert --no-edit HEAD > /dev/null
git log --format=%s
cat rubrica.txt
```

```uscita
Revert "Aggiunge Marco"
Aggiunge Marco
Aggiunge Anna
Anna Bianchi
```

## Annullare un merge {#revert-merge}
sintassi: git revert -m 1 commit-del-merge
cosa: Un merge ha due genitori: `-m 1` dice di mantenere la linea del primo (di solito `main`) e di togliere ciò che veniva dall’altro ramo.
cerca: annullare merge revert -m mainline unione sbagliata pubblicato parent
livello: avanzato
prova: esegui

Se in seguito vuoi riunire lo stesso ramo, annulla prima l’annullamento (`git revert` sul revert).

```bash prepara
git init -q
echo "a" > a.txt
git add a.txt
git commit -q -m "Primo commit"
git switch -q -c prova
echo "b" > b.txt
git add b.txt
git commit -q -m "Aggiunge b"
git switch -q main
git merge -q --no-ff --no-edit prova
```

```bash
git revert -m 1 --no-edit HEAD > /dev/null
ls
git log -1 --format=%s
```

```uscita
a.txt
Revert "Merge branch 'prova'"
```

## Vedere cosa verrebbe cancellato {#clean-n}
sintassi: git clean -n
cosa: Prova a vuoto `git clean`: elenca i file non tracciati che verrebbero eliminati, senza cancellare niente.
cerca: dry run anteprima file non tracciati untracked pulire elencare clean -n
livello: base
prova: esegui
vedi: git.clean-f

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
echo "x" > bozza.txt
echo "y" > appunti.tmp
```

```bash
git clean -n
```

```uscita
Would remove appunti.tmp
Would remove bozza.txt
```

## Cancellare i file non tracciati {#clean-f}
sintassi: git clean -fd
cosa: Elimina dal disco i file e le cartelle che Git non conosce. Non ha cestino: usa prima `git clean -n`. Con `-x` toglie anche gli ignorati.
cerca: pulire cancellare untracked file cartelle ripartire pulito clean -f -d -x
livello: base
prova: esegui

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
echo "x" > bozza.txt
mkdir temp
echo "y" > temp/file.txt
```

```bash
git clean -fd
git status -s
ls
```

```uscita
Removing bozza.txt
Removing temp/
rubrica.txt
```

## Vedere dove è stato HEAD {#reflog}
sintassi: git reflog
cosa: Elenca gli spostamenti recenti di HEAD (commit, reset, cambi di ramo) in questo repository. È il tuo registro di sicurezza locale.
cerca: reflog storia locale head movimenti recuperare cronologia riferimenti
livello: base
prova: esegui
vedi: git.reflog-recupera

Il reflog esiste solo sul tuo computer: le voci scadono dopo 90 giorni (30 per i commit non più raggiungibili da un ramo).

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
echo "Marco Conti" >> rubrica.txt
git commit -q -am "Aggiunge Marco"
git reset -q --hard HEAD~1
```

```bash
git reflog
```

## Ritrovare un commit scartato dal reflog {#reflog-recupera}
sintassi: git branch nome HEAD@{n}
cosa: Trova nel reflog il commit scartato e crea un ramo che lo punta: così torna raggiungibile e non viene più eliminato.
cerca: recuperare commit perso cancellato reset hard dopo errore ripristinare branch reflog
livello: base
prova: esegui

`HEAD@{1}` è la posizione di HEAD una mossa fa; guarda `git reflog` per trovare quella giusta.

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
echo "Marco Conti" >> rubrica.txt
git commit -q -am "Aggiunge Marco"
git reset -q --hard HEAD~1
```

```bash
git branch recuperato 'HEAD@{1}'
git log --format=%s recuperato
```

```uscita
Aggiunge Marco
Aggiunge Anna
```
