---
argomento: riscrivere
titolo: Riscrivere la storia
intro: Pulire, unire e correggere i commit prima di condividerli. Riscrivere commit già pubblicati richiede un push forzato e coordinamento con gli altri.
---

## Modificare gli ultimi commit in modo interattivo {#rebase-i}
sintassi: git rebase -i HEAD~n
cosa: Apre l’elenco degli ultimi `n` commit (dal più vecchio): cambi la parola davanti a ognuno con `pick`, `reword`, `squash`, `fixup`, `drop` o riordini le righe.
cerca: rebase interattivo -i riscrivere storia squash reword fixup drop editor todo
livello: medio
prova: fermo
vedi: git.rebase-i-squash, git.rebase-i-reword

`pick` tiene il commit, `reword` cambia il messaggio, `edit` si ferma per modificarlo, `squash` e `fixup` lo uniscono al precedente, `drop` lo toglie. I commit riscritti cambiano codice: se erano già pubblicati serve `git push --force-with-lease`.

```bash
git rebase -i HEAD~3
```

## Unire più commit in uno {#rebase-i-squash}
sintassi: git rebase -i HEAD~n  (con squash)
cosa: Con `squash` un commit si fonde in quello precedente e i messaggi si sommano: poi puoi riscriverli. Il primo commit dell’elenco resta `pick`.
cerca: squash unire commit schiacciare ultimi 3 commit uno solo compattare storia
livello: medio
prova: esegui

Qui l’editor è sostituito da `sed`, così l’esempio funziona in uno script; a mano cambi `pick` in `squash` nell’editor.

```bash prepara
git init -q
for n in Anna Marco Giulia Luca; do
  echo "$n" > "$n.txt"
  git add "$n.txt"
  git commit -q -m "Aggiunge $n"
done
```

```bash
GIT_SEQUENCE_EDITOR="sed -i '2,3s/^pick/squash/'" git rebase -q -i HEAD~3 > /dev/null
git log --format=%s
```

```uscita
Aggiunge Marco
Aggiunge Anna
```

## Unire un commit al precedente senza il messaggio {#rebase-i-fixup}
sintassi: git rebase -i HEAD~n  (con fixup)
cosa: Come `squash`, ma il messaggio del commit unito viene buttato: resta solo quello del commit precedente.
cerca: fixup unire commit scartare messaggio correzione piccola compattare storia
livello: medio
prova: esegui

```bash prepara
git init -q
for n in Anna Marco Giulia Luca; do
  echo "$n" > "$n.txt"
  git add "$n.txt"
  git commit -q -m "Aggiunge $n"
done
```

```bash
GIT_SEQUENCE_EDITOR="sed -i '2s/^pick/fixup/'" git rebase -q -i HEAD~3
git log --format=%s
```

```uscita
Aggiunge Luca
Aggiunge Marco
Aggiunge Anna
```

## Cambiare il messaggio di un commit vecchio {#rebase-i-reword}
sintassi: git rebase -i HEAD~n  (con reword)
cosa: Con `reword` Git riapplica il commit e apre l’editor per scrivere un messaggio nuovo; il contenuto non cambia.
cerca: reword cambiare messaggio commit vecchio correggere testo messaggio rinominare commit
livello: medio
prova: esegui

L’esempio usa `sed` anche come editor del messaggio: a mano scrivi il nuovo testo e salvi.

```bash prepara
git init -q
for n in Anna Marco Giulia Luca; do
  echo "$n" > "$n.txt"
  git add "$n.txt"
  git commit -q -m "Aggiunge $n"
done
```

```bash
GIT_SEQUENCE_EDITOR="sed -i '1s/^pick/reword/'" GIT_EDITOR="sed -i '1s/.*/Aggiunge Marco Conti/'" git rebase -q -i HEAD~3 > /dev/null
git log --format=%s
```

```uscita
Aggiunge Luca
Aggiunge Giulia
Aggiunge Marco Conti
Aggiunge Anna
```

## Eliminare un commit dalla storia {#rebase-i-drop}
sintassi: git rebase -i HEAD~n  (con drop)
cosa: Con `drop` (o cancellando la riga) il commit scompare dalla storia insieme alle sue modifiche; gli altri vengono riapplicati.
cerca: drop eliminare commit cancellare dalla storia togliere un commit rebase
livello: medio
prova: esegui
vedi: git.revert

Se i commit successivi dipendono da quello eliminato, ottieni un conflitto da risolvere.

```bash prepara
git init -q
for n in Anna Marco Giulia Luca; do
  echo "$n" > "$n.txt"
  git add "$n.txt"
  git commit -q -m "Aggiunge $n"
done
```

```bash
GIT_SEQUENCE_EDITOR="sed -i '2s/^pick/drop/'" git rebase -q -i HEAD~3
git log --format=%s
ls
```

```uscita
Aggiunge Luca
Aggiunge Marco
Aggiunge Anna
Anna.txt
Luca.txt
Marco.txt
```

## Cambiare l’ordine dei commit {#rebase-i-riordina}
sintassi: git rebase -i HEAD~n  (righe scambiate)
cosa: Le righe dell’elenco sono applicate dall’alto in basso: spostandole cambi l’ordine dei commit.
cerca: riordinare ordine commit scambiare righe rebase interattivo spostare commit
livello: avanzato
prova: esegui

Qui `sed` scambia le prime due righe dell’elenco; nell’editor sposti una riga.

```bash prepara
git init -q
for n in Anna Marco Giulia Luca; do
  echo "$n" > "$n.txt"
  git add "$n.txt"
  git commit -q -m "Aggiunge $n"
done
```

```bash
GIT_SEQUENCE_EDITOR="sed -i '1{h;d};2{G}'" git rebase -q -i HEAD~3
git log --format=%s
```

```uscita
Aggiunge Luca
Aggiunge Marco
Aggiunge Giulia
Aggiunge Anna
```

## Correggere un commit vecchio con autosquash {#fixup-autosquash}
sintassi: git commit --fixup=commit ; git rebase -i --autosquash base
cosa: `--fixup` crea un commit marcato per il commit da correggere; poi `--autosquash` lo sposta e lo fonde da solo nel rebase.
cerca: fixup autosquash correggere commit vecchio dimenticato modifica rebase automatico
livello: avanzato
prova: esegui

Con `git config rebase.autoSquash true` non serve scrivere `--autosquash`.

```bash prepara
git init -q
for n in Anna Marco Giulia Luca; do
  echo "$n" > "$n.txt"
  git add "$n.txt"
  git commit -q -m "Aggiunge $n"
done
echo "Milano" >> Marco.txt
```

```bash
git commit -q -a --fixup=HEAD~2
git rebase -q -i --autosquash HEAD~4
git log --format=%s
cat Marco.txt
```

```uscita
Aggiunge Luca
Aggiunge Giulia
Aggiunge Marco
Aggiunge Anna
Marco
Milano
```

## Cambiare l’autore dell’ultimo commit {#amend-autore}
sintassi: git commit --amend --author="Nome <email>"
cosa: Sostituisce l’autore dell’ultimo commit. Con `--reset-author` usa invece nome e email attuali dalla configurazione.
cerca: cambiare autore commit amend author email sbagliata reset-author firma
livello: medio
prova: esegui

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
```

```bash
git commit -q --amend --no-edit --author="Marco Conti <marco@example.com>"
git log -1 --format="%an <%ae>"
```

```uscita
Marco Conti <marco@example.com>
```

## Cancellare un file da tutta la storia {#filter-repo}
sintassi: git filter-repo --path file --invert-paths
cosa: Strumento esterno (`git-filter-repo`) che riscrive tutti i commit per togliere un file, per esempio una password finita per errore nel repository.
cerca: filter-repo rimuovere file storia segreto password grande bleach filter-branch riscrivere tutto
livello: avanzato
prova: fermo

Cambia tutti i codici dei commit: lavora su un clone nuovo, poi cambia anche la password e avvisa chi collabora.

```bash
git filter-repo --path segreti.env --invert-paths
```
