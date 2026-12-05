---
argomento: avvio
titolo: Avvio e primi comandi
intro: Creare o scaricare un repository, dire a Git chi sei, trovare aiuto.
---

## Creare un repository {#init}
sintassi: git init
cosa: Trasforma la cartella corrente in un repository: crea la cartella nascosta `.git` e parte senza nessun commit.
cerca: nuovo progetto inizializzare repository cartella inizio start new
concetto: git.inizia
livello: base
prova: esegui

Si fa una volta sola per progetto. Se la cartella è già un repository, il comando non cancella niente.

```bash
git init -q
git branch --show-current
git status -s
ls -a
```

## Scegliere il nome del ramo iniziale {#init-ramo}
sintassi: git init -b nome
cosa: Crea il repository con il ramo iniziale che scegli tu, senza dipendere dall’impostazione predefinita.
cerca: initial branch main master principale nome ramo iniziale default
livello: medio
prova: esegui
vedi: git.config-ramo-iniziale

```bash
git init -q -b sviluppo
git branch --show-current
```

```uscita
sviluppo
```

## Clonare un repository {#clone}
sintassi: git clone indirizzo cartella
cosa: Scarica un repository con tutta la sua storia e crea una cartella di lavoro già collegata all’originale (`origin`).
cerca: scaricare copiare repository url https ssh download copy remoto
concetto: git.clona
livello: base
prova: esegui

L’indirizzo può essere un URL (`https://…`, `git@…`) o un percorso locale. Senza il nome della cartella, Git usa quello del repository.

```bash prepara
git init -q --bare remoto.git
git clone -q remoto.git progetto 2>/dev/null
cd progetto
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
git push -q origin main
```

```bash
git clone -q remoto.git copia
git -C copia log --format=%s
git -C copia remote -v
```

## Clonare solo gli ultimi commit {#clone-shallow}
sintassi: git clone --depth 1 indirizzo
cosa: Scarica solo l’ultimo commit invece di tutta la storia: più veloce e più leggero per repository grandi.
cerca: shallow depth veloce leggero grande storia parziale clone superficiale
livello: avanzato
prova: fermo
vedi: git.clone

Con un clone superficiale `git log` mostra solo i commit scaricati. Per riavere tutta la storia usa `git fetch --unshallow`.

```bash
git clone --depth 1 https://example.com/anna/rubrica.git
```

## Impostare nome e email {#config-utente}
sintassi: git config user.name "Nome" ; git config user.email "indirizzo"
cosa: Dice a Git chi firma i commit. Senza `--global` vale solo per il repository corrente.
cerca: autore identità name email firma commit author tell me who you are
concetto: git.configura
livello: base
prova: esegui

Con `--global` l’impostazione vale per tutti i repository del tuo utente. Se non sono impostati, il commit può fallire con «Please tell me who you are».

```bash
git init -q
git config user.name "Marco Conti"
git config user.email "marco@example.com"
echo "Prova" > nota.txt
git add nota.txt
git commit -q -m "Prima nota"
git log -1 --format="%an <%ae>"
```

```uscita
Marco Conti <marco@example.com>
```

## Scegliere il ramo iniziale predefinito {#config-ramo-iniziale}
sintassi: git config --global init.defaultBranch nome
cosa: Imposta il nome del ramo che `git init` crea da solo, in tutti i nuovi repository.
cerca: default branch main master init.defaultBranch predefinito ramo iniziale
livello: medio
prova: esegui
vedi: git.init-ramo

```bash
git config --global init.defaultBranch principale
git init -q
git branch --show-current
```

```uscita
principale
```

## Leggere la guida di un comando {#help}
sintassi: git help comando
cosa: Apre il manuale del comando. Con `-h` stampa invece un riassunto delle opzioni direttamente nel terminale.
cerca: aiuto manuale man documentazione opzioni usage help
livello: base
prova: fermo

`git comando -h` è più veloce quando ti serve solo ricordare un’opzione. `git help -a` elenca tutti i comandi.

```bash
git help commit
git commit -h
```

## Vedere la versione di Git {#versione}
sintassi: git --version
cosa: Stampa la versione di Git installata.
cerca: version installato aggiornare release numero
livello: base
prova: esegui
uscita: varia

```bash
git --version
```
