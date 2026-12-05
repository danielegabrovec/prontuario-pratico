---
argomento: unire
titolo: Unire il lavoro dei rami
intro: Merge, rebase e cherry-pick: tre modi di portare i commit da un ramo a un altro.
---

## Unire un ramo nel ramo corrente {#merge}
sintassi: git merge ramo
cosa: Porta nel ramo su cui sei il lavoro di un altro ramo. Se i rami sono divergenti crea un commit di unione (merge commit).
cerca: unire merge fondere integrare ramo feature main combinare branch
concetto: git.unisci
livello: base
prova: esegui
vedi: git.merge-no-ff, git.merge-abort

Prima passa sul ramo che deve ricevere il lavoro (di solito `main`), poi lancia il merge.

```bash prepara
git init -q
echo "a" > a.txt
git add a.txt
git commit -q -m "Primo commit"
git switch -q -c ricerca
echo "b" > b.txt
git add b.txt
git commit -q -m "Aggiunge b"
git switch -q main
echo "c" > c.txt
git add c.txt
git commit -q -m "Aggiunge c"
```

```bash
git merge ricerca
git log --format=%s
```

## Unire solo avanzando, senza commit di unione {#merge-ff}
sintassi: git merge --ff-only ramo
cosa: Se il ramo corrente non ha commit propri, sposta il puntatore in avanti (fast-forward). Se non è possibile, si ferma.
cerca: fast-forward ff-only avanzare lineare senza merge commit storia lineare
livello: medio

Con `--ff-only` non rischi di creare un merge commit per sbaglio.

```bash prepara
git init -q
echo "a" > a.txt
git add a.txt
git commit -q -m "Primo commit"
git switch -q -c ricerca
echo "b" > b.txt
git add b.txt
git commit -q -m "Aggiunge b"
git switch -q main
```

```bash
git merge --ff-only ricerca
git log --format=%s
```

## Unire sempre con un commit di unione {#merge-no-ff}
sintassi: git merge --no-ff ramo
cosa: Crea il commit di unione anche quando basterebbe un fast-forward, così nella storia resta visibile dove il ramo è stato unito.
cerca: no-ff merge commit forzare storia ramo feature visibile non fast-forward
livello: base

```bash prepara
git init -q
echo "a" > a.txt
git add a.txt
git commit -q -m "Primo commit"
git switch -q -c ricerca
echo "b" > b.txt
git add b.txt
git commit -q -m "Aggiunge b"
git switch -q main
```

```bash
git merge --no-ff ricerca > /dev/null
git log --first-parent --format=%s
```

```uscita
Merge branch 'ricerca'
Primo commit
```

## Unire un ramo in un solo commit {#merge-squash}
sintassi: git merge --squash ramo
cosa: Applica tutte le modifiche del ramo come modifiche non salvate: scegli tu il messaggio del commit unico. Il ramo non risulta unito.
cerca: squash schiacciare unire commit unico un solo commit pulire storia feature
livello: medio

Dopo uno squash, `git branch -d` rifiuta di cancellare il ramo perché per Git non è unito: serve `-D`.

```bash prepara
git init -q
echo "a" > a.txt
git add a.txt
git commit -q -m "Primo commit"
git switch -q -c ricerca
echo "b" > b.txt
git add b.txt
git commit -q -m "Aggiunge b"
echo "c" > c.txt
git add c.txt
git commit -q -m "Aggiunge c"
git switch -q main
```

```bash
git merge --squash ricerca > /dev/null
git commit -q -m "Aggiunge la ricerca"
git log --format=%s
```

```uscita
Aggiunge la ricerca
Primo commit
```

## Rinunciare a un merge in corso {#merge-abort}
sintassi: git merge --abort
cosa: Se un merge si ferma per un conflitto e non vuoi risolverlo ora, riporta tutto allo stato di prima dell’unione.
cerca: annullare merge conflitto abort interrompere unione tornare indietro
livello: base

Funziona bene se avevi il lavoro già salvato prima del merge.

```bash prepara
git init -q
echo "Anna Bianchi: 333 000 0101" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
git switch -q -c ricerca
echo "Anna Bianchi: 333 000 0102" > rubrica.txt
git commit -q -am "Cambia il telefono di Anna"
git switch -q main
echo "Anna Bianchi: 333 000 0103" > rubrica.txt
git commit -q -am "Corregge il telefono di Anna"
```

```bash
git merge ricerca
git merge --abort
git status -s
cat rubrica.txt
```

```uscita
Auto-merging rubrica.txt
CONFLICT (content): Merge conflict in rubrica.txt
Automatic merge failed; fix conflicts and then commit the result.
Anna Bianchi: 333 000 0103
```

## Riscrivere un ramo sopra un altro {#rebase}
sintassi: git rebase ramo-base
cosa: Stacca i commit del ramo corrente e li riapplica sopra la punta di un altro ramo: la storia diventa lineare, senza commit di unione.
cerca: rebase riapplicare aggiornare ramo sopra main storia lineare spostare commit
concetto: git.rebase
livello: medio
vedi: git.merge

I commit riapplicati hanno codici nuovi: non fare rebase di rami già condivisi con altri.

```bash prepara
git init -q
echo "a" > a.txt
git add a.txt
git commit -q -m "Primo commit"
git switch -q -c ricerca
echo "b" > b.txt
git add b.txt
git commit -q -m "Aggiunge b"
git switch -q main
echo "c" > c.txt
git add c.txt
git commit -q -m "Aggiunge c"
git switch -q ricerca
```

```bash
git rebase -q main
git log --format=%s
```

```uscita
Aggiunge b
Aggiunge c
Primo commit
```

## Spostare un ramo su un’altra base {#rebase-onto}
sintassi: git rebase --onto nuova-base vecchia-base ramo
cosa: Prende i commit di `ramo` che vengono dopo `vecchia-base` e li riapplica sopra `nuova-base`. Serve per staccare un ramo da un altro.
cerca: rebase onto spostare ramo nuova base staccare ramo da ramo dipendente
livello: avanzato

```bash prepara
git init -q
echo "a" > a.txt
git add a.txt
git commit -q -m "Primo commit"
git switch -q -c prima
echo "x" > x.txt
git add x.txt
git commit -q -m "Aggiunge x"
git switch -q -c dopo
echo "b" > b.txt
git add b.txt
git commit -q -m "Aggiunge b"
git switch -q main
```

```bash
git rebase -q --onto main prima dopo
git log --format=%s
```

```uscita
Aggiunge b
Primo commit
```

## Continuare o interrompere un rebase {#rebase-continue}
sintassi: git rebase --continue | --abort
cosa: Quando un rebase si ferma su un conflitto: risolvi i file e `git add`, poi `--continue`. Con `--abort` torni a prima del rebase.
cerca: rebase conflitto continuare abort skip risolvere interrotto in corso
livello: medio
vedi: git.rebase

Con `--skip` salti il commit che causa il conflitto.

```bash prepara
git init -q
echo "Anna Bianchi: 333 000 0101" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
git switch -q -c ricerca
echo "Anna Bianchi: 333 000 0102" > rubrica.txt
git commit -q -am "Cambia il telefono di Anna"
git switch -q main
echo "Anna Bianchi: 333 000 0103" > rubrica.txt
git commit -q -am "Corregge il telefono di Anna"
git switch -q ricerca
```

```bash
git rebase main > /dev/null 2>&1
echo "Anna Bianchi: 333 000 0102" > rubrica.txt
git add rubrica.txt
git rebase --continue > /dev/null 2>&1
git log --format=%s
```

```uscita
Cambia il telefono di Anna
Corregge il telefono di Anna
Aggiunge Anna
```

## Portare un commit su un altro ramo {#cherry-pick}
sintassi: git cherry-pick commit
cosa: Copia un solo commit, preso da un altro ramo, sopra il ramo corrente. Il nuovo commit ha un codice diverso.
cerca: cherry pick copiare commit singolo altro ramo prendere un commit backport
livello: base
vedi: git.merge

Per più commit: `git cherry-pick a..b` (escluso `a`, incluso `b`).

```bash prepara
git init -q
echo "a" > a.txt
git add a.txt
git commit -q -m "Primo commit"
git switch -q -c ricerca
echo "b" > b.txt
git add b.txt
git commit -q -m "Aggiunge b"
echo "c" > c.txt
git add c.txt
git commit -q -m "Aggiunge c"
git switch -q main
```

```bash
git cherry-pick ricerca > /dev/null
git log --format=%s
ls
```

```uscita
Aggiunge c
Primo commit
a.txt
c.txt
```

## Trovare il commit in comune di due rami {#merge-base}
sintassi: git merge-base ramo1 ramo2
cosa: Stampa il codice dell’antenato comune: il punto da cui i due rami hanno preso strade diverse.
cerca: antenato comune base divergenza merge-base punto di partenza rami
livello: avanzato

```bash prepara
git init -q
echo "a" > a.txt
git add a.txt
git commit -q -m "Primo commit"
git switch -q -c ricerca
echo "b" > b.txt
git add b.txt
git commit -q -m "Aggiunge b"
git switch -q main
echo "c" > c.txt
git add c.txt
git commit -q -m "Aggiunge c"
```

```bash
base=$(git merge-base main ricerca)
git log -1 --format=%s "$base"
```

```uscita
Primo commit
```
