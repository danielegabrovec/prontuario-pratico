---
argomento: github
titolo: GitHub con gh
intro: Repository, pull request e issue dalla riga di comando con GitHub CLI (`gh`). Servono un account GitHub e `gh auth login`; gli esempi non vengono eseguiti.
---

## Accedere a GitHub dal terminale {#gh-auth}
sintassi: gh auth login
cosa: Guida all’accesso con il browser e salva le credenziali: dopo, `gh` e `git` parlano con GitHub senza richiedere la password.
cerca: login accesso autenticazione gh auth account token github cli
livello: base
prova: fermo

`gh auth status` mostra con quale account sei collegato.

```bash
gh auth login
gh auth status
```

## Creare un repository su GitHub dal progetto locale {#gh-repo-create}
sintassi: gh repo create nome --private --source=. --push
cosa: Crea il repository su GitHub, lo collega come `origin` e invia i commit esistenti, tutto in un solo comando.
cerca: creare repository github gh repo create pubblicare progetto privato push origin nuovo
livello: base
prova: fermo
vedi: git.remote-add, git.push-u

Usa `--public` per un repository visibile a tutti. Senza `--source`, `gh` ti chiede come procedere.

```bash
gh repo create rubrica --private --source=. --remote=origin --push
```

## Clonare un repository di GitHub {#gh-repo-clone}
sintassi: gh repo clone utente/repository
cosa: Clona un repository dal nome breve `utente/repository`, senza scrivere l’indirizzo completo.
cerca: clonare gh repo clone scaricare repository github nome breve fork
livello: base
prova: fermo
vedi: git.clone

```bash
gh repo clone anna/rubrica
```

## Aprire una pull request {#gh-pr-create}
sintassi: gh pr create --title "titolo" --body "testo"
cosa: Apre una pull request dal ramo corrente verso il ramo principale. Con `--fill` usa il titolo e il messaggio dei commit.
cerca: pull request pr create aprire richiesta unione review github titolo descrizione fill
livello: base
prova: fermo

Il ramo deve già essere stato inviato con `git push -u origin nome-ramo`: altrimenti `gh` ti propone di farlo.

```bash
gh pr create --title "Aggiunge la ricerca" --body "Cerca per nome e cognome." --base main
```

## Elencare le pull request {#gh-pr-list}
sintassi: gh pr list --state open
cosa: Elenca le pull request del repository, di default quelle aperte. Si filtra con `--author`, `--label` o `--state merged`.
cerca: elencare pull request aperte list stato autore filtri review pr aperte
livello: base
prova: fermo

```bash
gh pr list --state open --author "@me"
```

## Provare in locale una pull request {#gh-pr-checkout}
sintassi: gh pr checkout numero
cosa: Scarica il ramo della pull request indicata e ci passa, così puoi eseguire il codice e provarlo prima di approvarlo.
cerca: checkout pull request provare revisione scaricare ramo pr numero review locale
livello: medio
prova: fermo

```bash
gh pr checkout 12
```

## Unire una pull request {#gh-pr-merge}
sintassi: gh pr merge numero --squash --delete-branch
cosa: Unisce la pull request da riga di comando. Scegli la modalità con `--merge`, `--squash` o `--rebase`; `--delete-branch` elimina il ramo.
cerca: unire merge pull request squash rebase chiudere pr cancellare ramo
livello: medio
prova: fermo

Con `--delete-branch` `gh` cancella anche il ramo locale e ti riporta su `main`: poi serve solo `git pull`.

```bash
gh pr merge 12 --squash --delete-branch
```

## Aprire un’issue {#gh-issue-create}
sintassi: gh issue create --title "titolo" --body "testo"
cosa: Crea una segnalazione (issue) nel repository: un bug da correggere o un’attività da fare, con eventuali etichette.
cerca: issue creare segnalazione bug problema attività etichetta label github gh issue
livello: base
prova: fermo

```bash
gh issue create --title "La ricerca ignora gli accenti" --body "Cercando Elena non trova Éléna." --label bug
```

## Elencare le issue {#gh-issue-list}
sintassi: gh issue list --label etichetta
cosa: Elenca le issue aperte del repository; si filtra con `--label`, `--assignee` o `--state closed`.
cerca: elencare issue aperte filtrare etichetta assegnate chiuse list bug lista problemi
livello: base
prova: fermo

```bash
gh issue list --label bug --assignee "@me"
```

## Lavorare con le pull request {#flusso-pull-request}
sintassi: ramo → commit → push → pull request → merge
cosa: Il flusso di tutti i giorni: ramo nuovo, commit, push, pull request, revisione, unione e pulizia del ramo.
cerca: flusso lavoro pull request feature branch workflow github revisione unione ciclo completo
livello: medio
prova: fermo
vedi: git.switch-c, git.push-u, git.gh-pr-create

Se qualcuno unisce dal sito di GitHub, passa tu a `main`, fai `git pull` e cancella il ramo con `git branch -D ricerca`: dopo uno squash Git non lo vede come unito, quindi `-d` rifiuta.

```bash
git switch -c ricerca
git commit -am "Aggiunge la ricerca"
git push -u origin ricerca
gh pr create --fill
gh pr merge --squash --delete-branch
git pull
```
