---
argomento: configurazione
titolo: Configurazione
intro: Alias, fini riga, editor e comportamenti predefiniti. Negli esempi `--global` agisce su una configurazione temporanea.
---

## Creare un alias per un comando lungo {#alias}
sintassi: git config --global alias.nome "comando opzioni"
cosa: Definisce una scorciatoia: dopo l’alias `st`, scrivere `git st` esegue `git status -s`.
cerca: alias scorciatoia abbreviazione comando lungo st co br personalizzare
livello: base
prova: esegui
vedi: git.status-breve

Gli alias finiscono in `~/.gitconfig` e valgono per tutti i tuoi repository.

```bash prepara
git init -q
```

```bash
git config --global alias.st "status -s"
echo "Anna Bianchi" > rubrica.txt
git st
```

```uscita
?? rubrica.txt
```

## Creare un alias che esegue un comando di shell {#alias-shell}
sintassi: git config --global alias.nome "!comando"
cosa: Se il valore comincia con `!`, Git lo esegue come comando di shell: puoi unire più comandi o usare programmi esterni.
cerca: alias shell punto esclamativo comando esterno pipe composto script personalizzato
livello: avanzato

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
echo "Marco Conti" >> rubrica.txt
git commit -q -am "Aggiunge Marco"
```

```bash
git config --global alias.titoli '!git log --format=%s | sort'
git titoli
```

```uscita
Aggiunge Anna
Aggiunge Marco
```

## Gestire le fini riga tra Windows e Linux {#autocrlf}
sintassi: git config --global core.autocrlf true|input|false
cosa: `true` (Windows) converte in `CRLF` all’uscita e in `LF` al commit; `input` (macOS, Linux) converte solo al commit; `false` non converte.
cerca: autocrlf crlf lf fine riga windows warning line ending conversione core.autocrlf
livello: base

Per regole valide per tutta la squadra è meglio un file `.gitattributes`.

```bash prepara
git init -q
```

```bash
git config --global core.autocrlf input
git config core.autocrlf
```

```uscita
input
```

## Scegliere l’editor dei messaggi {#editor}
sintassi: git config --global core.editor "comando"
cosa: Imposta il programma che Git apre per scrivere messaggi di commit e per il rebase interattivo. Gli editor grafici vogliono l’opzione per aspettare.
cerca: editor vim nano code vscode messaggio commit core.editor wait scegliere programma
livello: base

Con VS Code serve `code --wait`: senza, Git crede che tu abbia già chiuso il file.

```bash prepara
git init -q
```

```bash
git config --global core.editor "code --wait"
git config core.editor
```

```uscita
code --wait
```

## Rendere il pull sempre un rebase {#pull-rebase-config}
sintassi: git config --global pull.rebase true
cosa: Fa sì che `git pull` riapplichi i tuoi commit sopra quelli remoti invece di creare un commit di unione.
cerca: pull rebase predefinito storia lineare config unire evitare merge commit divergent
livello: medio
vedi: git.pull-rebase

Se Git ti chiede come riconciliare rami divergenti, è perché questa opzione non è impostata.

```bash prepara
git init -q
```

```bash
git config --global pull.rebase true
git config pull.rebase
```

```uscita
true
```

## Collegare da solo i rami nuovi al remoto {#push-auto-setup}
sintassi: git config --global push.autoSetupRemote true
cosa: Il primo `git push` di un ramo nuovo lo crea sul remoto e lo collega, senza bisogno di `-u` o di `--set-upstream`.
cerca: autosetupremote push upstream primo push ramo nuovo senza -u fatal no upstream
livello: medio
vedi: git.push-u

```bash prepara
git init -q --bare remoto.git
git clone -q remoto.git progetto 2>/dev/null
cd progetto
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
git push -q -u origin main
```

```bash
cd progetto
git config push.autoSetupRemote true
git switch -q -c ricerca
echo "Marco Conti" >> rubrica.txt
git commit -q -am "Aggiunge Marco"
git push -q
git rev-parse --abbrev-ref @{upstream}
```

```uscita
origin/ricerca
```

## Capire i tre livelli di configurazione {#config-livelli}
sintassi: git config --system|--global|--local chiave valore
cosa: `--system` vale per tutto il computer, `--global` per il tuo utente, `--local` (predefinito) per il solo repository. Vince il livello più vicino.
cerca: livelli system global local priorità configurazione gitconfig repository utente sovrascrivere
livello: base

```bash prepara
git init -q
```

```bash
git config --global user.name "Anna Bianchi"
git config --local user.name "Marco Conti"
git config user.name
git config --global user.name
```

```uscita
Marco Conti
Anna Bianchi
```

## Vedere dove è scritta ogni impostazione {#config-list-origin}
sintassi: git config --list --show-origin
cosa: Elenca tutte le impostazioni attive e il file da cui vengono. Con un nome (`git config --show-origin user.name`) interroghi una sola chiave.
cerca: elencare configurazione list show-origin dove impostato quale file gitconfig debug
livello: medio

```bash prepara
git init -q
```

```bash
git config --show-origin user.name
```

## Togliere un’impostazione {#config-unset}
sintassi: git config --global --unset chiave
cosa: Cancella la chiave dal file di configurazione. `git config --get chiave` dà stato 1 e nessun testo quando non esiste.
cerca: rimuovere impostazione unset cancellare config chiave togliere alias default
livello: medio

```bash prepara
git init -q
git config --global alias.st "status -s"
```

```bash
git config --global --unset alias.st
git config --get alias.st || echo "non impostato"
```

```uscita
non impostato
```
