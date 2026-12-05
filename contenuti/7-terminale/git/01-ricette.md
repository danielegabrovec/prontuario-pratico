---
argomento: ricette
titolo: Ricette pronte
intro: Le situazioni che capitano di più con Git, ognuna con i passi e un esempio completo da provare.
---

## Annullare l’ultimo commit tenendo le modifiche {#ricetta-annulla-commit}
tipo: ricetta
cosa: Togli l’ultimo commit dalla storia ma lascia il lavoro pronto nell’area di preparazione, per rifarlo meglio o con un altro messaggio.
cerca: annullare ultimo commit undo reset soft tornare indietro mantenere modifiche messaggio sbagliato
livello: base
prova: esegui
vedi: git.reset-soft, git.amend

### 1. Togliere il commit
cosa: `reset --soft HEAD~1` sposta il ramo indietro di un commit e non tocca i file.

```bash
git reset --soft HEAD~1
```

### 2. Controllare che sia tutto pronto
cosa: Le modifiche del commit tolto compaiono come preparate (`M` nella prima colonna).

```bash
git status -s
```

### 3. Rifare il commit
cosa: Scrivi il commit nuovo, magari dopo aver aggiunto o tolto qualcosa.

```bash
git commit -m "Aggiunge Marco alla rubrica"
```

### Completo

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
git commit -q -m "Aggiunge Marco alla rubrica"
git log --format=%s
```

```uscita
M  rubrica.txt
Aggiunge Marco alla rubrica
Aggiunge Anna
```

## Rinominare un ramo anche sul remoto {#ricetta-rinomina-ramo}
tipo: ricetta
cosa: Cambia il nome di un ramo in locale, invia il nuovo nome al server e cancella quello vecchio.
cerca: rinominare ramo remoto rename branch cambiare nome origin cancellare vecchio
livello: medio
prova: esegui
vedi: git.branch-m, git.push-delete

### 1. Rinominare in locale
cosa: `git branch -m` cambia il nome del ramo senza toccare i commit.

```bash
git branch -m prova ricerca
```

### 2. Inviare il nome nuovo
cosa: Il push crea il ramo sul server e lo collega al ramo locale.

```bash
git push -u origin ricerca
```

### 3. Cancellare il nome vecchio dal server
cosa: Il ramo vecchio esiste ancora sul remoto finché non lo elimini.

```bash
git push origin --delete prova
```

### Completo

```bash prepara
git init -q --bare remoto.git
git clone -q remoto.git progetto 2>/dev/null
cd progetto
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
git push -q origin main
git switch -q -c prova
git push -q -u origin prova
```

```bash
cd progetto
git branch -m prova ricerca
git push -q -u origin ricerca
git push -q origin --delete prova
git ls-remote --heads origin | cut -f2
```

```uscita
refs/heads/main
refs/heads/ricerca
```

## Recuperare un file cancellato {#ricetta-recupera-file}
tipo: ricetta
cosa: Ritrova un file eliminato in un commit passato: cerchi il commit che l’ha cancellato e riprendi la versione che c’era subito prima.
cerca: recuperare file cancellato eliminato ripristinare deleted restore diff-filter storia
livello: medio
prova: esegui
vedi: git.restore, git.restore-source

Se il file è stato cancellato ma il commit non c’è ancora, serve solo `git restore file`.

### 1. Trovare il commit che l’ha cancellato
cosa: `--diff-filter=D` tiene solo i commit in cui il file è stato eliminato.

```bash
git log --diff-filter=D --format=%h -1 -- contatti.txt
```

### 2. Riprendere la versione precedente
cosa: `commit~1` è il commit prima di quello che ha cancellato il file.

```bash
git restore --source=commit~1 -- contatti.txt
```

### Completo

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
echo "Marco Conti" > contatti.txt
git add .
git commit -q -m "Aggiunge i file"
git rm -q contatti.txt
git commit -q -m "Toglie i contatti"
echo "Giulia Amato" >> rubrica.txt
git commit -q -am "Aggiunge Giulia"
```

```bash
commit=$(git log --diff-filter=D --format=%h -1 -- contatti.txt)
git restore --source="$commit~1" -- contatti.txt
cat contatti.txt
git status -s
```

```uscita
Marco Conti
?? contatti.txt
```

## Unire gli ultimi 3 commit in uno {#ricetta-unisci-3-commit}
tipo: ricetta
cosa: Compatta una serie di piccoli commit in uno solo, prima di condividerli, con un reset soft e un commit nuovo.
cerca: unire commit squash compattare ultimi tre uno solo pulire storia reset
livello: medio
prova: esegui
vedi: git.rebase-i-squash, git.reset-soft

Se i commit sono già stati inviati, serve poi un `git push --force-with-lease`.

### 1. Tornare indietro di tre commit
cosa: Il reset soft toglie i commit ma tiene tutte le loro modifiche preparate.

```bash
git reset --soft HEAD~3
```

### 2. Fare un unico commit
cosa: Il messaggio nuovo sostituisce i tre vecchi.

```bash
git commit -m "Aggiunge Marco, Giulia e Luca"
```

### Completo

```bash prepara
git init -q
for n in Anna Marco Giulia Luca; do
  echo "$n" > "$n.txt"
  git add "$n.txt"
  git commit -q -m "Aggiunge $n"
done
```

```bash
git reset --soft HEAD~3
git commit -q -m "Aggiunge Marco, Giulia e Luca"
git log --format=%s
git diff --name-only HEAD~1 HEAD
```

```uscita
Aggiunge Marco, Giulia e Luca
Aggiunge Anna
Giulia.txt
Luca.txt
Marco.txt
```

## Vedere chi ha cambiato una riga {#ricetta-chi-ha-cambiato}
tipo: ricetta
cosa: Trova l’autore e il commit di una riga precisa di un file, e leggi il perché dal messaggio.
cerca: blame riga chi ha scritto autore commit responsabile storia riga log -L
livello: base
prova: esegui
vedi: git.blame, git.blame-l

### 1. Chiedere l’autore della riga
cosa: `-L 2,2` limita il blame alla riga 2.

```bash
git blame -L 2,2 rubrica.txt
```

### 2. Leggere il commit
cosa: Con il codice del commit vedi messaggio e modifiche complete.

```bash
git show codice-del-commit
```

### 3. Seguire la storia della riga
cosa: `git log -L` mostra come quelle righe sono cambiate nel tempo.

```bash
git log -L 2,2:rubrica.txt
```

### Completo

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
echo "Marco Conti" >> rubrica.txt
GIT_AUTHOR_NAME="Marco Conti" GIT_AUTHOR_EMAIL=marco@example.com git commit -q -am "Aggiunge Marco"
```

```bash
git blame -L 2,2 --line-porcelain rubrica.txt | grep -E '^(author|summary) '
```

```uscita
author Marco Conti
summary Aggiunge Marco
```

## Togliere dal repository un file messo per errore {#ricetta-file-per-errore}
tipo: ricetta
cosa: Un file (una password, un file generato) è finito nel repository: lo togli dal tracciamento ma resta sul tuo disco, e lo ignori in futuro.
cerca: file errore rimuovere tenere disco gitignore segreto env tracciato rm cached
livello: base
prova: esegui
vedi: git.rm-cached, git.gitignore

Il file resta nella storia dei commit vecchi: se contiene un segreto, cambialo.

### 1. Smettere di tracciarlo
cosa: `--cached` lavora solo sul repository e lascia intatto il file.

```bash
git rm --cached .env
```

### 2. Ignorarlo
cosa: Aggiungi il nome a `.gitignore` perché non torni tra i file da salvare.

```bash
echo ".env" >> .gitignore
```

### 3. Salvare la correzione
cosa: Un solo commit con la rimozione e il nuovo `.gitignore`.

```bash
git add .gitignore
git commit -m "Smette di tracciare .env"
```

### Completo

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
echo "CHIAVE=1234" > .env
git add .
git commit -q -m "Aggiunge i file"
```

```bash
git rm -q --cached .env
echo ".env" >> .gitignore
git add .gitignore
git commit -q -m "Smette di tracciare .env"
git ls-files
test -f .env && echo "il file è ancora sul disco"
```

```uscita
.gitignore
rubrica.txt
il file è ancora sul disco
```

## Spostare un commit sul ramo giusto {#ricetta-commit-altro-ramo}
tipo: ricetta
cosa: Hai fatto un commit sul ramo sbagliato: lo copi sul ramo giusto con `cherry-pick` e lo togli da quello sbagliato.
cerca: commit ramo sbagliato spostare cherry-pick altro ramo copiare commit errore ramo
livello: medio
prova: esegui
vedi: git.cherry-pick, git.reset-hard

### 1. Copiare il commit sul ramo giusto
cosa: Dal ramo di destinazione, `cherry-pick` prende l’ultimo commit del ramo sbagliato.

```bash
git switch ricerca
git cherry-pick main
```

### 2. Toglierlo dal ramo sbagliato
cosa: Torna sul ramo sbagliato e fai un reset di un commit. Fallo solo se il commit non è stato inviato.

```bash
git switch main
git reset --hard HEAD~1
```

### Completo

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
git branch ricerca
echo "Marco Conti" >> rubrica.txt
git commit -q -am "Aggiunge Marco"
```

```bash
git switch -q ricerca
git cherry-pick main > /dev/null
git switch -q main
git reset -q --hard HEAD~1
echo "ricerca:"; git log --format=%s ricerca
echo "main:"; git log --format=%s main
```

```uscita
ricerca:
Aggiunge Marco
Aggiunge Anna
main:
Aggiunge Anna
```

## Ripartire da zero allineandosi al remoto {#ricetta-ripartire-pulito}
tipo: ricetta
cosa: Butta via ogni modifica e commit locale non inviato e rimetti la cartella uguale a quella del server.
cerca: ripartire pulito azzerare scartare modifiche locali allineare remoto reset hard clean origin
livello: medio
prova: esegui
vedi: git.reset-hard, git.clean-f

Il comando è distruttivo: ciò che non è stato inviato al remoto si perde.

### 1. Aggiornare le informazioni sul remoto
cosa: Il fetch scarica lo stato del server senza toccare i tuoi file.

```bash
git fetch origin
```

### 2. Allineare il ramo e i file
cosa: Il reset hard porta ramo e file allo stato di `origin/main`.

```bash
git reset --hard origin/main
```

### 3. Togliere i file non tracciati
cosa: `clean -fd` elimina i file e le cartelle che Git non conosce.

```bash
git clean -fd
```

### Completo

```bash prepara
git init -q --bare remoto.git
git clone -q remoto.git progetto 2>/dev/null
cd progetto
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
git push -q -u origin main
echo "prova" >> rubrica.txt
git commit -q -am "Esperimento"
echo "bozza" > bozza.txt
```

```bash
cd progetto
git fetch -q origin
git reset -q --hard origin/main
git clean -fdq
git status -s | wc -l
git log --format=%s
```

```uscita
0
Aggiunge Anna
```

## Correggere il messaggio dell’ultimo commit {#ricetta-correggi-messaggio}
tipo: ricetta
cosa: Cambia il testo dell’ultimo commit senza toccarne il contenuto. Se era già stato inviato, serve un push forzato con rete di sicurezza.
cerca: correggere messaggio ultimo commit amend refuso cambiare testo commit message typo
livello: base
prova: esegui
vedi: git.amend, git.push-force-with-lease

### 1. Riscrivere il messaggio
cosa: `--amend -m` sostituisce l’ultimo commit con uno uguale e il messaggio nuovo.

```bash
git commit --amend -m "Aggiunge Anna alla rubrica"
```

### 2. Se era già pubblicato
cosa: La storia è cambiata: il push normale viene rifiutato, serve `--force-with-lease`.

```bash
git push --force-with-lease
```

### Completo

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Agiunge Ana"
```

```bash
git commit -q --amend -m "Aggiunge Anna alla rubrica"
git log --format=%s
```

```uscita
Aggiunge Anna alla rubrica
```

## Mettere da parte il lavoro per cambiare ramo {#ricetta-lavoro-a-meta}
tipo: ricetta
cosa: Hai modifiche a metà e devi correggere altro su un altro ramo: le parcheggi con lo stash, lavori altrove e le riprendi.
cerca: stash lavoro a metà cambiare ramo urgente parcheggiare modifiche riprendere pop hotfix
livello: base
prova: esegui
vedi: git.stash, git.stash-pop

### 1. Parcheggiare le modifiche
cosa: `-u` include anche i file nuovi non ancora tracciati.

```bash
git stash push -u -m "ricerca a metà"
```

### 2. Fare il lavoro urgente
cosa: Crea un ramo, correggi e fai il commit.

```bash
git switch -c correzione
```

### 3. Tornare e riprendere
cosa: Torna sul ramo di prima e riapplica lo stash.

```bash
git switch main
git stash pop
```

### Completo

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
echo "Marco Conti" >> rubrica.txt
```

```bash
git stash push -q -u -m "ricerca a metà"
git switch -q -c correzione
echo "Correzione urgente" > nota.txt
git add nota.txt
git commit -q -m "Corregge l’errore urgente"
git switch -q main
git stash pop -q
git status -s
```

```uscita
 M rubrica.txt
```

## Recuperare un commit perso {#ricetta-commit-perso}
tipo: ricetta
cosa: Dopo un reset sbagliato o un ramo cancellato, il commit esiste ancora per un po’: lo ritrovi nel reflog e lo riporti su un ramo.
cerca: commit perso recuperare reflog reset hard ramo cancellato ripristinare lost commit
livello: medio
prova: esegui
vedi: git.reflog, git.reflog-recupera

### 1. Cercare nel reflog
cosa: Il reflog elenca i movimenti di HEAD: trova la riga prima del danno.

```bash
git reflog
```

### 2. Dargli un ramo
cosa: Un ramo sul commit trovato lo rende di nuovo raggiungibile.

```bash
git branch recuperato 'HEAD@{1}'
```

### Completo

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
git reflog --format='%gd %gs'
git branch recuperato 'HEAD@{1}'
git log --format=%s recuperato
```

```uscita
HEAD@{0} reset: moving to HEAD~1
HEAD@{1} commit: Aggiunge Marco
HEAD@{2} commit (initial): Aggiunge Anna
Aggiunge Marco
Aggiunge Anna
```

## Aggiornare il proprio ramo con le novità di main {#ricetta-aggiorna-ramo}
tipo: ricetta
cosa: Il ramo `main` è andato avanti mentre lavoravi: scarichi le novità e riapplichi i tuoi commit sopra, senza commit di unione.
cerca: aggiornare ramo feature main rebase origin sincronizzare novità fetch indietro behind
livello: medio
prova: esegui
vedi: git.fetch, git.rebase

Se il ramo è già condiviso con altri, usa `git merge origin/main` al posto del rebase.

### 1. Scaricare le novità
cosa: Il fetch aggiorna `origin/main` senza toccare il tuo ramo.

```bash
git fetch origin
```

### 2. Riapplicare i tuoi commit
cosa: Il rebase mette i tuoi commit sopra la punta aggiornata di `origin/main`.

```bash
git rebase origin/main
```

### Completo

```bash prepara
git init -q --bare remoto.git
git clone -q remoto.git progetto 2>/dev/null
cd progetto
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
git push -q -u origin main
git switch -q -c ricerca
echo "Giulia Amato" > contatti.txt
git add contatti.txt
git commit -q -m "Aggiunge Giulia"
cd ..
git clone -q remoto.git collega 2>/dev/null
cd collega
echo "Marco Conti" >> rubrica.txt
git commit -q -am "Aggiunge Marco"
git push -q
```

```bash
cd progetto
git fetch -q origin
git rebase -q origin/main
git log --format=%s
```

```uscita
Aggiunge Giulia
Aggiunge Marco
Aggiunge Anna
```

## Annullare un commit già pubblicato {#ricetta-annulla-pubblicato}
tipo: ricetta
cosa: Un commit è già sul server e gli altri l’hanno scaricato: non riscrivi la storia, aggiungi un commit che fa l’opposto.
cerca: annullare commit pubblicato inviato revert push sicuro storia condivisa errore in produzione
livello: base
prova: esegui
vedi: git.revert, git.push

### 1. Creare il commit inverso
cosa: `revert` prepara un commit che annulla le modifiche di quello indicato.

```bash
git revert HEAD
```

### 2. Inviarlo
cosa: È un commit normale: il push non viene rifiutato.

```bash
git push
```

### Completo

```bash prepara
git init -q --bare remoto.git
git clone -q remoto.git progetto 2>/dev/null
cd progetto
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
echo "Marco Conti" >> rubrica.txt
git commit -q -am "Aggiunge Marco"
git push -q -u origin main
```

```bash
cd progetto
git revert --no-edit HEAD > /dev/null
git push -q
git -C ../remoto.git log --format=%s main
```

```uscita
Revert "Aggiunge Marco"
Aggiunge Marco
Aggiunge Anna
```

## Trovare il commit che ha introdotto un bug {#ricetta-trova-bug}
tipo: ricetta
cosa: Sai che una versione vecchia funzionava e quella attuale no: `git bisect` con un test automatico trova il primo commit difettoso.
cerca: bisect bug regressione commit rotto ricerca binaria test automatico good bad
livello: avanzato
prova: esegui
vedi: git.bisect, git.bisect-run

### 1. Indicare l’intervallo
cosa: Il commit attuale è difettoso (`bad`), uno vecchio è buono (`good`).

```bash
git bisect start HEAD HEAD~4
```

### 2. Far decidere a un comando
cosa: Il comando termina con 0 se il commit è buono, con un altro numero se è difettoso.

```bash
git bisect run sh -c '! grep -q errore valore.txt'
```

### 3. Tornare al punto di partenza
cosa: `reset` riporta il ramo dove eri prima del bisect.

```bash
git bisect reset
```

### Completo

```bash prepara
git init -q
for n in 1 2 3 4 5; do
  if [ $n -ge 3 ]; then echo "errore $n" > valore.txt; else echo "ok $n" > valore.txt; fi
  git add valore.txt
  git commit -q -m "Versione $n"
done
```

```bash
git bisect start HEAD HEAD~4 > /dev/null 2>&1
git bisect run sh -c '! grep -q errore valore.txt' > /dev/null
echo "Primo commit difettoso: $(git log -1 --format=%s refs/bisect/bad)"
git bisect reset > /dev/null 2>&1
```

```uscita
Primo commit difettoso: Versione 3
```

## Collegare un progetto locale a un remoto {#ricetta-collega-remoto}
tipo: ricetta
cosa: Hai già un repository con dei commit e hai creato un repository vuoto sul server: li colleghi e invii tutto.
cerca: collegare progetto locale remoto github primo push origin remote add upstream pubblicare
livello: base
prova: esegui
vedi: git.remote-add, git.push-u

### 1. Aggiungere il remoto
cosa: `origin` è il nome abituale; l’indirizzo te lo dà il servizio.

```bash
git remote add origin https://github.com/anna/rubrica.git
```

### 2. Controllare il nome del ramo
cosa: Il ramo principale deve avere il nome usato dal server, di solito `main`.

```bash
git branch -M main
```

### 3. Inviare e collegare
cosa: `-u` ricorda il collegamento: poi bastano `git push` e `git pull`.

```bash
git push -u origin main
```

### Completo

```bash prepara
git init -q --bare remoto.git
git init -q progetto
cd progetto
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
```

```bash
cd progetto
git remote add origin ../remoto.git
git branch -M main
git push -q -u origin main
git rev-parse --abbrev-ref @{upstream}
git -C ../remoto.git log --format=%s main
```

```uscita
origin/main
Aggiunge Anna
```

## Risolvere un conflitto di merge {#ricetta-risolvi-conflitto}
tipo: ricetta
cosa: L’unione di due rami si ferma perché hanno cambiato la stessa riga: scegli il testo finale, lo prepari e concludi il merge.
cerca: conflitto merge risolvere marcatori unione fallita conflict resolve add commit
livello: base
prova: esegui
vedi: git.conflitto-aspetto, git.conflitto-risolvi

### 1. Lanciare l’unione
cosa: Git applica quello che può e si ferma sui file in conflitto.

```bash
git merge ricerca
```

### 2. Vedere i file da sistemare
cosa: I file con `UU` hanno i marcatori `<<<<<<<` da togliere.

```bash
git status -s
```

### 3. Scrivere il testo finale
cosa: Modifica il file lasciando solo la versione giusta, senza marcatori.

### 4. Concludere
cosa: Prepara il file e fai il commit di unione.

```bash
git add rubrica.txt
git commit -m "Risolve il conflitto"
```

### Completo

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
git status -s
echo "Anna Bianchi: 333 000 0104" > rubrica.txt
git add rubrica.txt
git commit -q -m "Risolve il conflitto"
git status -s | wc -l
git log --first-parent --format=%s
```

```uscita
UU rubrica.txt
0
Risolve il conflitto
Corregge il telefono di Anna
Aggiunge Anna
```
