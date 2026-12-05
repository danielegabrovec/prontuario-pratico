---
argomento: remoti
titolo: Repository remoti
intro: Collegare un repository a un server, scaricare le novità e inviare i propri commit. Gli esempi usano un repository locale al posto del server.
---

## Collegare un repository remoto {#remote-add}
sintassi: git remote add nome indirizzo
cosa: Registra un indirizzo con un nome breve; per convenzione il remoto principale si chiama `origin`.
cerca: aggiungere remoto collegare server origin url github remote add
concetto: git.remoto
livello: base
prova: esegui

Con un servizio come GitHub l’indirizzo ha la forma `https://github.com/utente/progetto.git`. Qui è un percorso locale.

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
git remote
```

```uscita
origin
```

## Vedere i remoti configurati {#remote-v}
sintassi: git remote -v
cosa: Elenca i remoti con gli indirizzi usati per scaricare (fetch) e per inviare (push).
cerca: elencare remoti indirizzi url origin fetch push verificare dove invia
livello: base
prova: esegui

```bash prepara
git init -q --bare remoto.git
git clone -q remoto.git progetto 2>/dev/null
```

```bash
cd progetto
git remote -v
```

## Cambiare l’indirizzo di un remoto {#remote-set-url}
sintassi: git remote set-url nome nuovo-indirizzo
cosa: Sostituisce l’indirizzo di un remoto esistente, per esempio quando il repository cambia server o passi da HTTPS a SSH.
cerca: cambiare url remoto set-url get-url rename spostare repository ssh https
livello: medio

Con `git remote rename vecchio nuovo` cambi invece il nome del remoto.

```bash prepara
git init -q --bare remoto.git
git clone -q remoto.git progetto 2>/dev/null
```

```bash
cd progetto
git remote set-url origin ../altro.git
git remote get-url origin
```

```uscita
../altro.git
```

## Scaricare le novità senza unirle {#fetch}
sintassi: git fetch
cosa: Scarica dal remoto i commit nuovi e aggiorna i rami `origin/…`, senza toccare il tuo ramo né i file.
cerca: scaricare aggiornare remoto fetch novità senza unire origin controllare
livello: base
vedi: git.pull

Con `git log main..origin/main` vedi cosa è arrivato prima di unirlo.

```bash prepara
git init -q --bare remoto.git
git clone -q remoto.git progetto 2>/dev/null
cd progetto
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
git push -q -u origin main
cd ..
git clone -q remoto.git collega 2>/dev/null
cd collega
echo "Marco Conti" >> rubrica.txt
git commit -q -am "Aggiunge Marco"
git push -q
```

```bash
cd progetto
git fetch -q
git log --format=%s main..origin/main
```

```uscita
Aggiunge Marco
```

## Scaricare e unire le novità {#pull}
sintassi: git pull
cosa: Fa `git fetch` e poi unisce nel ramo corrente i commit nuovi del ramo remoto collegato (upstream).
cerca: aggiornare scaricare unire novità remoto pull sincronizzare ultima versione divergent branches reconcile
concetto: git.aggiorna
livello: base

```bash prepara
git init -q --bare remoto.git
git clone -q remoto.git progetto 2>/dev/null
cd progetto
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
git push -q -u origin main
cd ..
git clone -q remoto.git collega 2>/dev/null
cd collega
echo "Marco Conti" >> rubrica.txt
git commit -q -am "Aggiunge Marco"
git push -q
```

```bash
cd progetto
git pull -q
git log --format=%s
```

```uscita
Aggiunge Marco
Aggiunge Anna
```

## Scaricare riapplicando i tuoi commit {#pull-rebase}
sintassi: git pull --rebase
cosa: Dopo il fetch rimette i tuoi commit locali sopra quelli nuovi del remoto, invece di creare un commit di unione.
cerca: pull rebase storia lineare commit locali sopra remoto evitare merge commit
livello: base
vedi: git.rebase, git.pull-rebase-config

```bash prepara
git init -q --bare remoto.git
git clone -q remoto.git progetto 2>/dev/null
cd progetto
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
git push -q -u origin main
cd ..
git clone -q remoto.git collega 2>/dev/null
cd collega
echo "Marco Conti" >> rubrica.txt
git commit -q -am "Aggiunge Marco"
git push -q
cd ../progetto
echo "Giulia Amato" > contatti.txt
git add contatti.txt
git commit -q -m "Aggiunge Giulia"
```

```bash
cd progetto
git pull -q --rebase
git log --format=%s
```

```uscita
Aggiunge Giulia
Aggiunge Marco
Aggiunge Anna
```

## Scaricare solo se è possibile avanzare {#pull-ff-only}
sintassi: git pull --ff-only
cosa: Aggiorna solo quando il tuo ramo non ha commit propri da unire; se la storia è divergente, si ferma senza fare danni.
cerca: pull ff-only sicuro divergente fast-forward rifiutare non unire automaticamente
livello: medio

Quando si ferma, decidi tu: `git pull --rebase` oppure `git pull --no-rebase`.

```bash prepara
git init -q --bare remoto.git
git clone -q remoto.git progetto 2>/dev/null
cd progetto
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
git push -q -u origin main
cd ..
git clone -q remoto.git collega 2>/dev/null
cd collega
echo "Marco Conti" >> rubrica.txt
git commit -q -am "Aggiunge Marco"
git push -q
cd ../progetto
echo "Giulia Amato" > contatti.txt
git add contatti.txt
git commit -q -m "Aggiunge Giulia"
```

```bash
cd progetto
git pull -q --ff-only 2>&1 | tail -n 1
```

```uscita
fatal: Not possible to fast-forward, aborting.
```

## Inviare i commit al remoto {#push}
sintassi: git push
cosa: Invia al remoto i commit del ramo corrente che non ci sono ancora, sul ramo collegato (upstream).
cerca: inviare pubblicare caricare commit upload non-fast-forward rejected failed to push some refs
concetto: git.invia
livello: base
vedi: git.push-u

Se il remoto ha commit che tu non hai, il push viene rifiutato: prima fai `git pull`.

```bash prepara
git init -q --bare remoto.git
git clone -q remoto.git progetto 2>/dev/null
cd progetto
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
git push -q -u origin main
echo "Marco Conti" >> rubrica.txt
git commit -q -am "Aggiunge Marco"
```

```bash
cd progetto
git push -q
git -C ../remoto.git log --format=%s main
```

```uscita
Aggiunge Marco
Aggiunge Anna
```

## Inviare un ramo nuovo e collegarlo {#push-u}
sintassi: git push -u origin ramo
cosa: Invia il ramo la prima volta e ricorda il collegamento (upstream): dopo basteranno `git push` e `git pull` senza argomenti.
cerca: primo push upstream set-upstream -u ramo nuovo tracking collegare ramo remoto
livello: base

```bash prepara
git init -q --bare remoto.git
git clone -q remoto.git progetto 2>/dev/null
cd progetto
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
git push -q origin main
git switch -q -c ricerca
echo "Marco Conti" >> rubrica.txt
git commit -q -am "Aggiunge Marco"
```

```bash
cd progetto
git push -q -u origin ricerca
git rev-parse --abbrev-ref ricerca@{upstream}
```

```uscita
origin/ricerca
```

## Forzare un push con una rete di sicurezza {#push-force-with-lease}
sintassi: git push --force-with-lease
cosa: Sovrascrive il ramo remoto (dopo un amend o un rebase) solo se nessun altro ci ha aggiunto commit nel frattempo.
cerca: force push forzare sovrascrivere dopo rebase amend lease sicuro non perdere
livello: avanzato

Preferiscilo sempre a `--force`, che cancella anche il lavoro degli altri. Il controllo usa il tuo `origin/ramo`: se hai fatto `git fetch` senza guardare le novità, la protezione non scatta.

```bash prepara
git init -q --bare remoto.git
git clone -q remoto.git progetto 2>/dev/null
cd progetto
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Ana"
git push -q -u origin main
```

```bash
cd progetto
git commit -q --amend -m "Aggiunge Anna"
git push -q --force-with-lease
git -C ../remoto.git log --format=%s main
```

```uscita
Aggiunge Anna
```

## Lavorare su un ramo che esiste solo sul remoto {#rami-remoti}
sintassi: git switch nome
cosa: Se esiste solo `origin/nome`, `git switch nome` crea il ramo locale con lo stesso nome già collegato al remoto.
cerca: ramo remoto checkout tracking prendere ramo collega origin switch nuovo locale
livello: base
vedi: git.branch-a

Prima fai `git fetch`, così il ramo remoto è visibile.

```bash prepara
git init -q --bare remoto.git
git clone -q remoto.git progetto 2>/dev/null
cd progetto
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
git push -q -u origin main
cd ..
git clone -q remoto.git collega 2>/dev/null
cd collega
git switch -q -c ricerca
echo "Marco Conti" >> rubrica.txt
git commit -q -am "Aggiunge Marco"
git push -q -u origin ricerca
```

```bash
cd progetto
git fetch -q
git switch -q ricerca
git branch --show-current
git rev-parse --abbrev-ref @{upstream}
```

```uscita
ricerca
origin/ricerca
```

## Togliere i rami remoti che non esistono più {#remote-prune}
sintassi: git fetch --prune
cosa: Aggiorna e cancella i rami `origin/…` locali il cui ramo è stato eliminato sul server.
cerca: prune rami remoti vecchi cancellati pulire tracking fetch -p remote prune stale
livello: medio

Con `git config fetch.prune true` la pulizia avviene a ogni fetch.

```bash prepara
git init -q --bare remoto.git
git clone -q remoto.git progetto 2>/dev/null
cd progetto
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
git push -q -u origin main
git switch -q -c ricerca
git push -q -u origin ricerca
git switch -q main
cd ..
git clone -q remoto.git collega 2>/dev/null
git -C collega push -q origin --delete ricerca
```

```bash
cd progetto
git branch -r | grep -v HEAD
git fetch -q --prune
git branch -r | grep -v HEAD
```

```uscita
  origin/main
  origin/ricerca
  origin/main
```

## Cancellare un ramo sul remoto {#push-delete}
sintassi: git push origin --delete ramo
cosa: Elimina il ramo dal server. Il ramo locale con lo stesso nome non viene toccato.
cerca: cancellare ramo remoto delete push :ramo eliminare server origin
livello: base

```bash prepara
git init -q --bare remoto.git
git clone -q remoto.git progetto 2>/dev/null
cd progetto
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
git push -q -u origin main
git switch -q -c ricerca
git push -q -u origin ricerca
```

```bash
cd progetto
git push -q origin --delete ricerca
git -C ../remoto.git branch
```

```uscita
* main
```
