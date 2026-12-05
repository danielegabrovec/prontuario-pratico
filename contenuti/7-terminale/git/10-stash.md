---
argomento: stash
titolo: Stash, mettere da parte il lavoro
intro: Parcheggiare le modifiche non finite per cambiare ramo o fare altro, e riprenderle dopo.
---

## Mettere da parte le modifiche {#stash}
sintassi: git stash push
cosa: Salva le modifiche ai file tracciati in un deposito temporaneo e ripulisce la cartella di lavoro, riportandola all’ultimo commit.
cerca: stash parcheggiare nascondere mettere da parte modifiche non finite cambiare ramo shelve
concetto: git.stash
livello: base
prova: esegui
vedi: git.stash-pop

Lo stash è locale: non viene inviato al remoto con `git push`.

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
echo "Marco Conti" >> rubrica.txt
```

```bash
git stash push -q
git status -s
cat rubrica.txt
```

```uscita
Anna Bianchi
```

## Mettere da parte con una descrizione {#stash-m}
sintassi: git stash push -m "descrizione"
cosa: Salva lo stash con un nome leggibile: dopo qualche giorno saprai riconoscerlo nell’elenco.
cerca: stash messaggio nome descrizione etichetta riconoscere push -m
livello: base

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
echo "Marco Conti" >> rubrica.txt
```

```bash
git stash push -q -m "ricerca a metà"
git stash list
```

```uscita
stash@{0}: On main: ricerca a metà
```

## Mettere da parte anche i file nuovi {#stash-u}
sintassi: git stash push -u
cosa: Include nello stash anche i file non tracciati, che altrimenti restano dove sono. Con `-a` anche quelli ignorati.
cerca: stash untracked file nuovi non tracciati include -u --include-untracked tutto
livello: base

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
echo "bozza" > bozza.txt
```

```bash
git stash push -q -u
ls
```

```uscita
rubrica.txt
```

## Vedere l’elenco degli stash {#stash-list}
sintassi: git stash list
cosa: Elenca gli stash dal più recente (`stash@{0}`) al più vecchio, con ramo e descrizione.
cerca: elencare stash lista depositi salvati quanti stash list
livello: base

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
echo "Marco Conti" >> rubrica.txt
git stash push -q -m "prima"
echo "Giulia Amato" >> rubrica.txt
git stash push -q -m "seconda"
```

```bash
git stash list
```

```uscita
stash@{0}: On main: seconda
stash@{1}: On main: prima
```

## Riprendere uno stash e toglierlo dall’elenco {#stash-pop}
sintassi: git stash pop
cosa: Riapplica lo stash più recente alla cartella di lavoro e lo elimina dall’elenco. Se ci sono conflitti, lo stash resta.
cerca: ripristinare riprendere stash pop applicare recuperare modifiche parcheggiate
livello: base

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
echo "Marco Conti" >> rubrica.txt
git stash push -q
```

```bash
git stash pop -q
git status -s
git stash list | wc -l
```

```uscita
 M rubrica.txt
0
```

## Riprendere uno stash tenendolo in elenco {#stash-apply}
sintassi: git stash apply stash@{n}
cosa: Riapplica lo stash ma lo lascia nell’elenco: utile per provarlo su più rami. Si sceglie con `stash@{1}` e così via.
cerca: applicare stash apply copia mantenere riusare più rami stash@{0} indice
livello: base

Le graffe vanno tra virgolette in PowerShell: `"stash@{1}"`.

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
echo "Marco Conti" >> rubrica.txt
git stash push -q -m "ricerca a metà"
```

```bash
git stash apply -q 'stash@{0}'
git status -s
git stash list
```

```uscita
 M rubrica.txt
stash@{0}: On main: ricerca a metà
```

## Eliminare uno stash {#stash-drop}
sintassi: git stash drop stash@{n}
cosa: Cancella uno stash. Con `git stash clear` li cancelli tutti. Non c’è cestino: l’operazione si può recuperare solo con strumenti avanzati.
cerca: cancellare eliminare stash drop clear svuotare pulire deposito
livello: base

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
echo "Marco Conti" >> rubrica.txt
git stash push -q
```

```bash
git stash drop -q
git stash list | wc -l
```

```uscita
0
```

## Trasformare uno stash in un ramo {#stash-branch}
sintassi: git stash branch nome
cosa: Crea un ramo dal commit in cui avevi fatto lo stash e ci applica le modifiche: evita i conflitti quando il ramo originale è cambiato.
cerca: stash branch nuovo ramo da stash conflitti ripartire lavoro parcheggiato
livello: avanzato

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
echo "Marco Conti" >> rubrica.txt
git stash push -q
```

```bash
git stash branch ricerca > /dev/null 2>&1
git branch --show-current
git status -s
```

```uscita
ricerca
 M rubrica.txt
```
