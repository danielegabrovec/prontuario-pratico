---
argomento: worktree-submodule
titolo: Worktree e submodule
intro: Lavorare su più rami in cartelle separate e includere un altro repository dentro il tuo.
---

## Aprire un ramo in una seconda cartella {#worktree-add}
sintassi: git worktree add -b nuovo-ramo cartella
cosa: Crea una seconda cartella di lavoro, collegata allo stesso repository, con il ramo che scegli: puoi lavorare su due rami senza cambiare ramo.
cerca: worktree seconda cartella due rami contemporaneamente senza stash cartella di lavoro parallela
livello: medio
prova: esegui

Di solito la cartella sta accanto al progetto (`../progetto-ricerca`); qui è dentro per tenere l’esempio isolato.

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
```

```bash
git worktree add -q -b ricerca copia-ricerca
ls copia-ricerca
git -C copia-ricerca branch --show-current
```

```uscita
rubrica.txt
ricerca
```

## Elencare le cartelle di lavoro {#worktree-list}
sintassi: git worktree list
cosa: Mostra tutte le cartelle collegate al repository, con il commit e il ramo di ognuna.
cerca: elencare worktree cartelle collegate rami aperti list dove sono
livello: medio

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
git worktree add -q -b ricerca copia-ricerca
```

```bash
git worktree list
```

## Chiudere una cartella di lavoro {#worktree-remove}
sintassi: git worktree remove cartella
cosa: Cancella la cartella aggiuntiva e il suo collegamento. Si rifiuta se contiene modifiche non salvate, salvo `--force`.
cerca: rimuovere worktree cancellare cartella remove prune pulire chiudere
livello: medio

Se hai cancellato la cartella a mano, `git worktree prune` pulisce i collegamenti rimasti.

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
git worktree add -q -b ricerca copia-ricerca
```

```bash
git worktree remove copia-ricerca
git worktree list | wc -l
```

```uscita
1
```

## Includere un altro repository {#submodule-add}
sintassi: git submodule add indirizzo cartella
cosa: Inserisce un altro repository come sottocartella, fissato a un commit preciso. Git salva il collegamento in `.gitmodules`.
cerca: submodule sottomodulo repository dentro repository libreria esterna dipendenza .gitmodules
livello: avanzato
prova: esegui

L’opzione `-c protocol.file.allow=always` serve solo qui, dove l’origine è una cartella locale: con indirizzi `https://` non va scritta.

```bash prepara
git init -q libreria
cd libreria
echo "funzioni utili" > libreria.txt
git add libreria.txt
git commit -q -m "Prima versione"
cd ..
git init -q progetto
cd progetto
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
```

```bash
cd progetto
git -c protocol.file.allow=always submodule add -q ../libreria lib
git status -s
```

```uscita
A  .gitmodules
A  lib
```

## Scaricare i submodule dopo un clone {#submodule-update}
sintassi: git submodule update --init --recursive
cosa: Dopo `git clone` le cartelle dei submodule sono vuote: questo comando le riempie con il commit che il progetto richiede.
cerca: submodule update init recursive clone vuota cartella sottomodulo scaricare dopo clone
livello: avanzato

Con `git clone --recurse-submodules` fai tutto in un solo passo.

```bash prepara
git init -q libreria
cd libreria
echo "funzioni utili" > libreria.txt
git add libreria.txt
git commit -q -m "Prima versione"
cd ..
git init -q progetto
cd progetto
git -c protocol.file.allow=always submodule add -q ../libreria lib
git commit -q -m "Aggiunge la libreria"
```

```bash
git clone -q progetto copia
cd copia
ls lib | wc -l
git -c protocol.file.allow=always submodule update --init -q
ls lib
```

```uscita
0
libreria.txt
```
