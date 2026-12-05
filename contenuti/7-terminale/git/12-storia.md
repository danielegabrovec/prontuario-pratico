---
argomento: storia
titolo: Cercare nella storia
intro: Filtrare i commit, scoprire chi ha scritto una riga, trovare il commit che ha rotto qualcosa.
---

## Filtrare i commit per autore {#log-autore}
sintassi: git log --author="testo"
cosa: Mostra solo i commit il cui autore contiene il testo indicato (nome o email, senza distinguere maiuscole se usi `-i`).
cerca: autore filtrare commit di una persona author chi ha scritto email nome
livello: medio
prova: esegui

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
GIT_AUTHOR_DATE="2027-01-10T10:00:00+0200" GIT_COMMITTER_DATE="2027-01-10T10:00:00+0200" git commit -q -m "Aggiunge Anna"
echo "Marco Conti" >> rubrica.txt
GIT_AUTHOR_NAME="Marco Conti" GIT_AUTHOR_EMAIL=marco@example.com GIT_AUTHOR_DATE="2027-03-15T10:00:00+0200" GIT_COMMITTER_DATE="2027-03-15T10:00:00+0200" git commit -q -am "Aggiunge Marco"
echo "Giulia Amato" >> rubrica.txt
GIT_AUTHOR_DATE="2027-05-02T10:00:00+0200" GIT_COMMITTER_DATE="2027-05-02T10:00:00+0200" git commit -q -am "Corregge il telefono di Giulia"
```

```bash
git log --author="Marco" --format=%s
```

```uscita
Aggiunge Marco
```

## Filtrare i commit per data {#log-since}
sintassi: git log --since="data" --until="data"
cosa: Limita la storia a un periodo. Le date si scrivono come `2027-03-01` o in forma relativa, per esempio `"2 weeks ago"`.
cerca: data periodo since until dopo prima commit recenti ultimo mese settimana
livello: medio

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
GIT_AUTHOR_DATE="2027-01-10T10:00:00+0200" GIT_COMMITTER_DATE="2027-01-10T10:00:00+0200" git commit -q -m "Aggiunge Anna"
echo "Marco Conti" >> rubrica.txt
GIT_AUTHOR_DATE="2027-03-15T10:00:00+0200" GIT_COMMITTER_DATE="2027-03-15T10:00:00+0200" git commit -q -am "Aggiunge Marco"
echo "Giulia Amato" >> rubrica.txt
GIT_AUTHOR_DATE="2027-05-02T10:00:00+0200" GIT_COMMITTER_DATE="2027-05-02T10:00:00+0200" git commit -q -am "Corregge il telefono di Giulia"
```

```bash
git log --since="2027-03-01" --format=%s
```

```uscita
Corregge il telefono di Giulia
Aggiunge Marco
```

## Cercare nei messaggi dei commit {#log-grep}
sintassi: git log --grep="testo"
cosa: Mostra i commit il cui messaggio contiene il testo. Con `-i` ignora maiuscole e minuscole.
cerca: cercare messaggio commit grep testo parola nel messaggio ricerca storia
livello: medio

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
echo "Marco Conti" >> rubrica.txt
git commit -q -am "Corregge il telefono di Marco"
echo "Giulia Amato" >> rubrica.txt
git commit -q -am "Aggiunge Giulia"
```

```bash
git log --grep="telefono" --format=%s
```

```uscita
Corregge il telefono di Marco
```

## Trovare quando un testo è comparso o sparito {#log-s}
sintassi: git log -S"testo"
cosa: Mostra i commit in cui il numero di occorrenze del testo cambia: cioè quello che l’ha aggiunto o l’ha tolto dal codice.
cerca: pickaxe -S cercare testo nel codice quando comparso rimosso funzione commit introdotto
livello: avanzato
vedi: git.log-grep

`-S` guarda il contenuto dei file; `--grep` guarda i messaggi. Con `-G` usi un’espressione regolare.

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
echo "Marco Conti" >> rubrica.txt
git commit -q -am "Aggiunge Marco"
echo "Giulia Amato" >> rubrica.txt
git commit -q -am "Aggiunge Giulia"
echo "Luca Ferri" >> rubrica.txt
git commit -q -am "Aggiunge Luca"
```

```bash
git log -S"Giulia" --format=%s
```

```uscita
Aggiunge Giulia
```

## Vedere chi ha scritto ogni riga {#blame}
sintassi: git blame file
cosa: Mostra il file riga per riga, con il commit, l’autore e la data dell’ultima modifica di ognuna.
cerca: blame annotate chi ha scritto riga autore responsabile ultima modifica colpa
livello: base
prova: esegui

È utile per capire il perché di una riga: leggi il messaggio del commit con `git show codice`.

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
echo "Marco Conti" >> rubrica.txt
GIT_AUTHOR_NAME="Marco Conti" GIT_AUTHOR_EMAIL=marco@example.com git commit -q -am "Aggiunge Marco"
```

```bash
git blame --date=short rubrica.txt
```

## Chiedere l’autore di una riga precisa {#blame-l}
sintassi: git blame -L inizio,fine file
cosa: Limita il blame a un intervallo di righe. Con `--line-porcelain` ottieni un formato facile da filtrare negli script.
cerca: blame riga specifica intervallo -L porcelain autore riga numero script
livello: medio

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
echo "Marco Conti" >> rubrica.txt
GIT_AUTHOR_NAME="Marco Conti" GIT_AUTHOR_EMAIL=marco@example.com git commit -q -am "Aggiunge Marco"
```

```bash
git blame -L 2,2 --line-porcelain rubrica.txt | grep '^author '
```

```uscita
author Marco Conti
```

## Cercare a mano il commit difettoso con bisect {#bisect}
sintassi: git bisect start ; git bisect bad ; git bisect good commit
cosa: Cerca nella storia con una ricerca binaria: ti fa provare un commit alla volta, dicendo `good` o `bad`, finché trova il primo difettoso.
cerca: bisect bug regressione ricerca binaria good bad trovare commit rotto
livello: avanzato
vedi: git.bisect-run

Alla fine `git bisect reset` riporta il ramo dove eri.

```bash prepara
git init -q
for n in 1 2 3 4 5; do
  echo "versione $n" > valore.txt
  git add valore.txt
  git commit -q -m "Versione $n"
done
```

```bash
git bisect start
git bisect bad HEAD
git bisect good HEAD~4
git bisect reset > /dev/null 2>&1
```

## Trovare il commit difettoso in automatico {#bisect-run}
sintassi: git bisect run comando
cosa: Dopo `bisect start`, esegue il comando a ogni passo: stato 0 vuol dire commit buono, altro vuol dire difettoso. Alla fine indica il primo commit rotto.
cerca: bisect run automatico script test trovare regressione exit code
livello: avanzato

Dopo il termine, `refs/bisect/bad` punta al primo commit difettoso.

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
git log -1 --format=%s refs/bisect/bad
git bisect reset > /dev/null 2>&1
```

```uscita
Versione 3
```

## Leggere un file com’era in un commit {#show-file}
sintassi: git show commit:percorso
cosa: Stampa il contenuto del file come era nel commit indicato, senza toccare la cartella di lavoro. Il percorso parte dalla radice del repository.
cerca: vecchia versione file stampare contenuto commit show commit:file leggere storico
livello: medio

Usa sempre `/` nel percorso, anche su Windows. Per salvarlo: `git show HEAD~1:file > vecchio.txt`.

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
git show HEAD~1:rubrica.txt
```

```uscita
Anna Bianchi
Marco Conti
```

## Seguire la storia di un file rinominato {#log-follow}
sintassi: git log --follow -- file
cosa: Continua a mostrare la storia di un file anche prima che fosse rinominato; senza `--follow` la storia si ferma alla rinomina.
cerca: follow rinominato storia file rename spostato cronologia prima del cambio nome
livello: medio

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
git mv rubrica.txt contatti.txt
git commit -q -m "Rinomina la rubrica"
```

```bash
git log --follow --format=%s -- contatti.txt
```

```uscita
Rinomina la rubrica
Aggiunge Anna
```

## Cercare un testo nei file del repository {#grep}
sintassi: git grep -n testo
cosa: Cerca nei file tracciati, più veloce di `grep -r` e senza guardare `.git` né i file ignorati. Con un commit dopo il testo cerca in quella versione.
cerca: grep cercare testo nei file repository codice trovare occorrenze riga numero
livello: base

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
echo "Marco Conti" >> rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge i contatti"
echo "Marco non risponde" > nota.txt
```

```bash
git grep -n "Marco"
```

```uscita
rubrica.txt:2:Marco Conti
```

## Vedere i commit presenti solo in un ramo {#log-intervallo}
sintassi: git log ramo1..ramo2
cosa: Elenca i commit raggiungibili da `ramo2` ma non da `ramo1`: cioè quello che manca al primo per avere tutto il secondo.
cerca: commit mancanti differenza rami due punti intervallo cosa devo unire ahead behind
livello: medio

```bash prepara
git init -q
echo "a" > a.txt
git add a.txt
git commit -q -m "Primo commit"
git switch -q -c ricerca
echo "b" > b.txt
git add b.txt
git commit -q -m "Aggiunge b"
git switch -q main
```

```bash
git log --format=%s main..ricerca
```

```uscita
Aggiunge b
```
