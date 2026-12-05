---
argomento: guardare
titolo: Guardare lo stato e la storia
intro: Capire cosa è cambiato, cosa è pronto per il commit e cosa è successo in passato.
---

## Vedere lo stato del repository {#status}
sintassi: git status
cosa: Mostra su quale ramo sei, cosa è pronto per il commit, cosa è modificato e quali file Git non conosce ancora.
cerca: stato situazione modifiche untracked staged non tracciati cosa è cambiato
concetto: git.stato
livello: base
prova: esegui
vedi: git.status-breve

Le tre sezioni sono le tre aree di Git: preparati (staged), modificati (unstaged) e non tracciati (untracked).

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
echo "Marco Conti" >> rubrica.txt
echo "Giulia Amato" > contatti.txt
git add contatti.txt
echo "bozza" > bozza.txt
```

```bash
git status
```

## Vedere lo stato in forma breve {#status-breve}
sintassi: git status -s
cosa: Una riga per file: la prima colonna è lo staging, la seconda la cartella di lavoro. `??` indica un file non tracciato.
cerca: short breve sintesi compatta status -s due colonne codici M A D
livello: base
prova: esegui

`M ` è preparato, ` M` è modificato ma non preparato, `A ` è nuovo e preparato, `D ` è cancellato.

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
echo "Marco Conti" >> rubrica.txt
echo "Giulia Amato" > contatti.txt
git add contatti.txt
echo "bozza" > bozza.txt
```

```bash
git status -s
```

```uscita
A  contatti.txt
 M rubrica.txt
?? bozza.txt
```

## Vedere le modifiche non ancora preparate {#diff}
sintassi: git diff file
cosa: Mostra riga per riga cosa è cambiato nei file tracciati rispetto all’ultima versione preparata. I file nuovi non compaiono.
cerca: differenze modifiche cambiamenti confronto righe + - unstaged diff
concetto: git.differenze
livello: base
prova: esegui
vedi: git.diff-staged

Le righe con `-` sono state tolte, quelle con `+` aggiunte.

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
echo "Marco Conti" >> rubrica.txt
```

```bash
git diff
```

## Vedere ciò che entrerà nel commit {#diff-staged}
sintassi: git diff --staged
cosa: Mostra le modifiche già preparate con `git add`, cioè quelle che il prossimo commit conterrà.
cerca: cached staged index prima del commit controllare preparato diff --cached
livello: base
prova: esegui

`--cached` è un sinonimo di `--staged`.

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
echo "Marco Conti" >> rubrica.txt
git add rubrica.txt
echo "Giulia Amato" >> rubrica.txt
```

```bash
git diff --staged
```

## Confrontare due commit {#diff-commit}
sintassi: git diff commit1 commit2
cosa: Mostra le differenze tra due punti della storia (commit, rami, tag). Con `--name-status` elenca solo i file toccati.
cerca: confrontare rami differenze tra commit name-status due punti branch compare
livello: base
prova: esegui

Con due punti (`a..b`) il confronto è tra le due punte; con tre punti (`a...b`) parte dal loro antenato comune.

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
echo "Marco Conti" >> rubrica.txt
git commit -q -am "Aggiunge Marco"
echo "Giulia Amato" > contatti.txt
git add contatti.txt
git commit -q -m "Aggiunge i contatti"
```

```bash
git diff --name-status HEAD~2 HEAD
```

## Vedere la storia dei commit {#log-oneline}
sintassi: git log --oneline
cosa: Elenca i commit dal più recente: una riga ciascuno, con il codice abbreviato e il titolo. Con `-n 5` limiti il numero.
cerca: cronologia storia elenco commit history log breve lista
concetto: git.storia
livello: base
prova: esegui

Se il risultato è lungo si apre in un lettore: esci con `q`.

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
git log --oneline -n 2
```

## Vedere i rami come grafo {#log-grafo}
sintassi: git log --oneline --graph --all --decorate
cosa: Disegna la storia con le linee dei rami e delle unioni, includendo tutti i rami e indicando dove puntano.
cerca: grafo albero rami merge decorate visualizzare tutti i rami tree graph all
livello: medio
prova: esegui
vedi: git.log-oneline

Il simbolo `*` è un commit; le barre mostrano rami che si dividono o si uniscono.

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
echo "c" > c.txt
git add c.txt
git commit -q -m "Aggiunge c"
git merge -q --no-edit prova
```

```bash
git log --oneline --graph --all --decorate
```

## Vedere un commit {#show}
sintassi: git show commit
cosa: Mostra autore, data, messaggio e modifiche di un commit. Senza argomenti mostra l’ultimo.
cerca: dettagli commit contenuto ultimo commit HEAD mostra cambiamenti show
livello: base
prova: esegui

Con `git show --stat` vedi solo i file toccati, con `git show HEAD~2` un commit più vecchio.

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
echo "Marco Conti" >> rubrica.txt
git commit -q -am "Aggiunge Marco"
```

```bash
git show HEAD
```

## Vedere le modifiche di ogni commit {#log-p}
sintassi: git log -p
cosa: Per ogni commit mostra anche le righe cambiate. Con `--stat` mostra solo il riepilogo dei file.
cerca: patch modifiche commit diff cronologia dettagliata log -p codice cambiato
livello: base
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
git log -p --format=%s
```

## Vedere la storia di un solo file {#log-file}
sintassi: git log -- file
cosa: Elenca solo i commit che hanno toccato il file o la cartella indicati. I due trattini separano le opzioni dal percorso.
cerca: storia file cronologia singolo file commit che toccano percorso history path
livello: base
prova: esegui
vedi: git.log-follow

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
echo "nota" > nota.txt
git add .
git commit -q -m "Aggiunge i file"
echo "Marco Conti" >> rubrica.txt
git commit -q -am "Aggiunge Marco"
echo "bis" >> nota.txt
git commit -q -am "Aggiorna la nota"
```

```bash
git log --format=%s -- rubrica.txt
```

```uscita
Aggiunge Marco
Aggiunge i file
```

## Contare i commit per autore {#shortlog}
sintassi: git shortlog -sn HEAD
cosa: Raggruppa i commit per autore. Con `-s` mostra solo il numero, con `-n` ordina dal più attivo.
cerca: autori contributori classifica quanti commit chi ha scritto statistiche authors
livello: medio
prova: esegui

Senza `HEAD`, quando l’input non è un terminale (script, pipe), `git shortlog` aspetta la storia dallo standard input e non stampa niente.

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
echo "Marco Conti" >> rubrica.txt
GIT_AUTHOR_NAME="Marco Conti" GIT_AUTHOR_EMAIL=marco@example.com git commit -q -am "Aggiunge Marco"
echo "Giulia Amato" >> rubrica.txt
git commit -q -am "Aggiunge Giulia"
```

```bash
git shortlog -sn HEAD
```

## Scegliere il formato del log {#log-formato}
sintassi: git log --format="%an: %s"
cosa: Stampa di ogni commit solo i campi che indichi: `%h` codice breve, `%an` autore, `%s` titolo, `%ad` data.
cerca: formato personalizzato pretty format placeholder log campi autore data
livello: base
prova: esegui

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
echo "Marco Conti" >> rubrica.txt
GIT_AUTHOR_NAME="Marco Conti" GIT_AUTHOR_EMAIL=marco@example.com git commit -q -am "Aggiunge Marco"
```

```bash
git log --format="%an: %s"
```

```uscita
Marco Conti: Aggiunge Marco
Anna Bianchi: Aggiunge Anna
```
