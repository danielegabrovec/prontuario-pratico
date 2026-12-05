---
argomento: salvare
titolo: Preparare e salvare
intro: Dalla cartella di lavoro all’area di preparazione (staging), fino al commit.
---

## Preparare un file per il commit {#add}
sintassi: git add file
cosa: Mette la versione attuale del file nell’area di preparazione (staging): il prossimo commit conterrà proprio questa versione.
cerca: staging index stage aggiungere file area preparazione tracciare track
concetto: git.aggiungi
livello: base
prova: esegui

Se modifichi il file dopo `git add`, devi ripetere `git add` per includere le nuove modifiche.

```bash prepara
git init -q
```

```bash
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git status -s
```

```uscita
A  rubrica.txt
```

## Preparare tutto con un punto {#add-tutto}
sintassi: git add .
cosa: Prepara tutti i file nuovi, modificati e cancellati della cartella corrente e delle sue sottocartelle.
cerca: aggiungere tutto add all add -A tutti i file cartella punto
livello: base
prova: esegui

Controlla prima con `git status`: il punto prende anche file che non volevi, per esempio quelli temporanei non ignorati.

```bash prepara
git init -q
```

```bash
echo "Anna Bianchi" > rubrica.txt
echo "Marco Conti" > contatti.txt
mkdir note
echo "Chiamare Giulia" > note/idee.txt
git add .
git status -s
```

```uscita
A  contatti.txt
A  note/idee.txt
A  rubrica.txt
```

## Preparare solo i file già tracciati {#add-u}
sintassi: git add -u
cosa: Prepara le modifiche e le cancellazioni dei file già tracciati, ignorando i file nuovi.
cerca: update tracked modificati solo tracciati aggiornare index senza nuovi
livello: base
prova: esegui

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
```

```bash
echo "Marco Conti" >> rubrica.txt
echo "bozza" > bozza.txt
git add -u
git status -s
```

```uscita
M  rubrica.txt
?? bozza.txt
```

## Scegliere i pezzi da salvare {#add-p}
sintassi: git add -p file
cosa: Mostra le modifiche a pezzi (hunk) e chiede per ognuno se prepararlo: così un commit contiene solo ciò che vuoi.
cerca: patch hunk interattivo parziale staging selezionare pezzi modifiche split
livello: medio
prova: esegui

Le risposte più usate: `y` sì, `n` no, `s` divide il pezzo, `q` esce. Qui le risposte arrivano da `printf`.

```bash prepara
git init -q
seq 1 12 > numeri.txt
git add numeri.txt
git commit -q -m "Aggiunge i numeri"
sed -i '1s/.*/uno/;12s/.*/dodici/' numeri.txt
```

```bash
printf 'y\nn\n' | git add -p numeri.txt > /dev/null
git status -s
git diff --staged | grep '^[-+][^-+]'
```

```uscita
MM numeri.txt
-1
+uno
```

## Salvare una versione {#commit}
sintassi: git commit -m "messaggio"
cosa: Registra nella storia tutto ciò che è nell’area di preparazione, con il messaggio indicato.
cerca: commit salvare snapshot versione messaggio registrare save
concetto: git.commit
livello: base
prova: esegui

Il commit contiene solo ciò che hai preparato con `git add`, non tutte le modifiche presenti sul disco.

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
```

```bash
git commit -m "Aggiunge Anna alla rubrica"
git log --format=%s
```

## Salvare i file tracciati senza add {#commit-am}
sintassi: git commit -am "messaggio"
cosa: Prepara tutti i file già tracciati e modificati e fa subito il commit. I file nuovi restano fuori.
cerca: commit -a scorciatoia add commit insieme tracciati modificati veloce
livello: base
prova: esegui

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
```

```bash
echo "Marco Conti" >> rubrica.txt
echo "bozza" > bozza.txt
git commit -q -am "Aggiunge Marco"
git status -s
```

```uscita
?? bozza.txt
```

## Correggere l’ultimo commit {#amend}
sintassi: git commit --amend
cosa: Sostituisce l’ultimo commit con uno nuovo: puoi aggiungere file dimenticati o cambiare il messaggio. Con `--no-edit` tiene il messaggio.
cerca: modificare ultimo commit dimenticato file messaggio sbagliato correggere amend
livello: base
prova: esegui
vedi: git.messaggio-commit

L’amend crea un commit diverso: non usarlo su commit già inviati ad altri, a meno che tu sappia cosa fai.

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
echo "Marco Conti" > contatti.txt
git add rubrica.txt
git commit -q -m "Aggiunge i contatti"
```

```bash
git add contatti.txt
git commit -q --amend --no-edit
git show --name-only --format=%s HEAD
```

```uscita
Aggiunge i contatti

contatti.txt
rubrica.txt
```

## Cancellare un file dal repository {#rm}
sintassi: git rm file
cosa: Cancella il file dal disco e prepara la cancellazione: il prossimo commit lo toglie dal progetto, ma resta nei commit vecchi.
cerca: rimuovere eliminare file delete remove tracciato cancellare
livello: base
prova: esegui
vedi: git.rm-cached

Per toglierlo solo dal repository e tenerlo sul disco serve `git rm --cached`.

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
echo "vecchio" > vecchio.txt
git add .
git commit -q -m "Aggiunge i file"
```

```bash
git rm vecchio.txt
git status -s
ls
```

```uscita
rm 'vecchio.txt'
D  vecchio.txt
rubrica.txt
```

## Spostare o rinominare un file {#mv}
sintassi: git mv origine destinazione
cosa: Rinomina o sposta un file e prepara subito la modifica. Git la riconosce come rinomina dal contenuto.
cerca: rinominare spostare rename move file cartella nome
livello: base
prova: esegui

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
```

```bash
git mv rubrica.txt contatti.txt
git status -s
```

```uscita
R  rubrica.txt -> contatti.txt
```

## Scrivere un buon messaggio di commit {#messaggio-commit}
sintassi: git commit -m "titolo" -m "spiegazione"
cosa: Il primo `-m` è il titolo (breve, al presente); ogni `-m` successivo diventa un paragrafo che spiega il motivo.
cerca: messaggio titolo corpo descrizione convenzioni subject body commit message
livello: base
prova: esegui

Un buon titolo dice cosa cambia, in meno di 70 caratteri, senza il punto finale. La spiegazione serve per il perché.

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
```

```bash
git commit -q -m "Aggiunge la ricerca per cognome" -m "Ignora maiuscole e minuscole. Prima si poteva cercare solo per nome."
git log -1 --format=%B
```

```uscita
Aggiunge la ricerca per cognome

Ignora maiuscole e minuscole. Prima si poteva cercare solo per nome.

```

## Fare un commit vuoto {#commit-vuoto}
sintassi: git commit --allow-empty -m "messaggio"
cosa: Crea un commit senza modifiche: serve per far ripartire una build automatica o per segnare un punto nella storia.
cerca: empty vuoto senza modifiche ci trigger build allow-empty marcatore
livello: avanzato
prova: esegui

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
```

```bash
git commit -q --allow-empty -m "Riavvia la build"
git log --format=%s
```

```uscita
Riavvia la build
Aggiunge Anna
```
