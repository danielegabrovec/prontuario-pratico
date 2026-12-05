---
argomento: conflitti
titolo: Conflitti
intro: Cosa succede quando due rami cambiano le stesse righe e come si risolve.
---

## Riconoscere un conflitto nel file {#conflitto-aspetto}
sintassi: <<<<<<< HEAD … ======= … >>>>>>> ramo
cosa: Git scrive nel file entrambe le versioni tra tre marcatori: sopra la tua (`HEAD`), sotto quella del ramo che stai unendo.
cerca: conflitto marcatori merge conflict markers righe HEAD CONFLICT automatic merge failed
livello: base
prova: esegui
vedi: git.conflitto-risolvi

Un file con i marcatori ancora dentro non è risolto: cercali con `grep -n '<<<<<<<' file` prima del commit.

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
git merge ricerca > /dev/null
cat rubrica.txt
```

```uscita
<<<<<<< HEAD
Anna Bianchi: 333 000 0103
=======
Anna Bianchi: 333 000 0102
>>>>>>> ricerca
```

## Risolvere un conflitto {#conflitto-risolvi}
sintassi: modifica il file ; git add file ; git commit
cosa: Modifica il file lasciando la versione finale e togliendo i marcatori, poi preparalo con `git add` e concludi con `git commit`.
cerca: risolvere conflitto merge editare file concludere unione resolve unmerged paths fix conflicts
livello: base
prova: esegui

Prima del commit controlla che il progetto funzioni: Git non verifica il contenuto.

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
git merge ricerca > /dev/null
echo "Anna Bianchi: 333 000 0104" > rubrica.txt
git add rubrica.txt
git commit -q -m "Risolve il conflitto sul telefono"
git status -s
git log --first-parent --format=%s
```

```uscita
Risolve il conflitto sul telefono
Corregge il telefono di Anna
Aggiunge Anna
```

## Vedere i file in conflitto {#conflitto-elenco}
sintassi: git diff --name-only --diff-filter=U
cosa: Elenca solo i file ancora da risolvere. Nello stato breve compaiono con `UU` (modificati da entrambi).
cerca: elencare file in conflitto unmerged UU da risolvere status diff-filter
livello: medio

```bash prepara
git init -q
echo "Anna Bianchi: 333 000 0101" > rubrica.txt
echo "Marco Conti" > contatti.txt
git add .
git commit -q -m "Aggiunge i contatti"
git switch -q -c ricerca
echo "Anna Bianchi: 333 000 0102" > rubrica.txt
echo "Chiamare Giulia" > note.txt
git add .
git commit -q -m "Cambia il telefono di Anna"
git switch -q main
echo "Anna Bianchi: 333 000 0103" > rubrica.txt
echo "Marco Conti, Milano" > contatti.txt
git commit -q -am "Aggiorna i contatti"
```

```bash
git merge ricerca > /dev/null
git status -s
git diff --name-only --diff-filter=U
```

```uscita
A  note.txt
UU rubrica.txt
rubrica.txt
```

## Scegliere una delle due versioni {#conflitto-ours-theirs}
sintassi: git checkout --ours|--theirs file
cosa: Sostituisce il file in conflitto con la versione di un solo lato. In un merge `ours` è il tuo ramo, `theirs` quello che stai unendo.
cerca: ours theirs scegliere versione conflitto tenere mia loro checkout --ours --theirs
livello: base
vedi: git.conflitto-risolvi

Nel rebase i ruoli sono invertiti: `ours` è il ramo su cui stai riapplicando, `theirs` il tuo commit.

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
git merge ricerca > /dev/null
git checkout --theirs rubrica.txt
git add rubrica.txt
git commit -q -m "Tiene la versione di ricerca"
cat rubrica.txt
```

```uscita
Updated 1 path from the index
Anna Bianchi: 333 000 0102
```

## Vedere base, tua versione e loro versione {#conflitto-stadi}
sintassi: git show :1:file ; :2:file ; :3:file
cosa: Durante un conflitto l’indice tiene tre copie: `:1:` l’antenato comune, `:2:` la tua, `:3:` quella dell’altro ramo.
cerca: stadi indice stage antenato base ours theirs conflitto git show :2:
livello: avanzato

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
git merge ricerca > /dev/null
git show :1:rubrica.txt
git show :2:rubrica.txt
git show :3:rubrica.txt
```

```uscita
Anna Bianchi: 333 000 0101
Anna Bianchi: 333 000 0103
Anna Bianchi: 333 000 0102
```

## Mostrare anche l’antenato nei marcatori {#conflitto-stile}
sintassi: git config merge.conflictStyle zdiff3
cosa: Aggiunge ai marcatori la versione originale (tra `|||||||` e `=======`): capire cosa è cambiato da entrambe le parti diventa più facile.
cerca: diff3 zdiff3 conflictStyle marcatori antenato base stile conflitto configurazione
livello: avanzato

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
git config merge.conflictStyle zdiff3
git merge ricerca > /dev/null
grep -E '^(<{7}|\|{7}|={7}|>{7})' rubrica.txt | cut -c1-7
```

```uscita
<<<<<<<
|||||||
=======
>>>>>>>
```

## Riusare le risoluzioni già fatte {#rerere}
sintassi: git config rerere.enabled true
cosa: Git ricorda come hai risolto un conflitto e, se ricapita lo stesso, lo risolve da solo. Utile con rebase ripetuti.
cerca: rerere reuse recorded resolution ricordare risoluzione conflitti ripetuti automatico
livello: avanzato

La risoluzione automatica va comunque controllata e preparata con `git add`.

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
git config rerere.enabled true
git merge ricerca > /dev/null 2>&1
echo "Anna Bianchi: 333 000 0104" > rubrica.txt
git add rubrica.txt
git commit -q -m "Risolve il conflitto" 2>/dev/null
git reset -q --hard HEAD~1
git merge ricerca 2>&1 | grep Resolved
cat rubrica.txt
```

```uscita
Resolved 'rubrica.txt' using previous resolution.
Anna Bianchi: 333 000 0104
```

## Preferire un lato nei conflitti {#merge-strategia-x}
sintassi: git merge -X ours|theirs ramo
cosa: Nei punti in conflitto sceglie da solo un lato; le parti senza conflitto si uniscono normalmente. Non è `-s ours`, che ignora l’altro ramo.
cerca: merge strategy option -X theirs ours conflitti automatici preferire versione
livello: avanzato

Controlla il risultato: scelte automatiche possono scartare modifiche che servivano.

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
git merge -X theirs ricerca > /dev/null
cat rubrica.txt
git status -s
```

```uscita
Anna Bianchi: 333 000 0102
```

## Risolvere con uno strumento grafico {#mergetool}
sintassi: git mergetool
cosa: Apre lo strumento di confronto configurato (`merge.tool`) su ogni file in conflitto, con base, tua versione, loro versione e risultato.
cerca: mergetool vimdiff meld vscode strumento grafico merge tool configurare conflitti
livello: medio
prova: fermo

Dopo l’uso Git lascia dei file `.orig`: `git config mergetool.keepBackup false` li evita.

```bash
git config merge.tool vimdiff
git mergetool
```
