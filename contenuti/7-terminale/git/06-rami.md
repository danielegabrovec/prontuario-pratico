---
argomento: rami
titolo: Rami
intro: Creare, cambiare, rinominare e cancellare rami, e capire quelli che seguono un ramo remoto.
---

## Elencare i rami {#branch}
sintassi: git branch
cosa: Elenca i rami locali. L’asterisco segna quello su cui stai lavorando.
cerca: elencare rami lista branch locali ramo corrente asterisco
livello: base
prova: esegui
vedi: git.branch-a

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
git branch prova
git branch ricerca
```

```bash
git branch
```

```uscita
* main
  prova
  ricerca
```

## Creare un ramo senza cambiarlo {#branch-crea}
sintassi: git branch nome punto-di-partenza
cosa: Crea un ramo che punta al commit attuale (o a quello indicato) ma resta dove sei.
cerca: creare nuovo ramo branch nome senza spostarsi punto partenza
livello: base

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
echo "Marco Conti" >> rubrica.txt
git commit -q -am "Aggiunge Marco"
```

```bash
git branch prova HEAD~1
git branch
git log --format=%s prova
```

```uscita
* main
  prova
Aggiunge Anna
```

## Creare un ramo e passarci {#switch-c}
sintassi: git switch -c nome
cosa: Crea il ramo dal commit attuale e ci passa subito. È il modo normale di iniziare un lavoro nuovo.
cerca: nuovo ramo creare spostarsi switch checkout -b feature branch crea e cambia
concetto: git.ramo-crea
livello: base
prova: esegui

Vecchio modo equivalente: `git checkout -b nome`.

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
```

```bash
git switch -c ricerca
git branch --show-current
```

```uscita
Switched to a new branch 'ricerca'
ricerca
```

## Passare a un altro ramo {#switch}
sintassi: git switch nome
cosa: Sposta la cartella di lavoro sul ramo indicato. Git rifiuta se perderesti modifiche non salvate.
cerca: cambiare ramo spostarsi checkout switch branch passare local changes would be overwritten
concetto: git.ramo-cambia
livello: base

Se hai modifiche non salvate, fai prima un commit oppure usa `git stash`.

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
git switch -q -c ricerca
echo "Marco Conti" >> rubrica.txt
git commit -q -am "Aggiunge Marco"
```

```bash
git switch main
cat rubrica.txt
```

```uscita
Switched to branch 'main'
Anna Bianchi
```

## Tornare al ramo precedente {#switch-precedente}
sintassi: git switch -
cosa: Torna al ramo su cui eri prima dell’ultimo cambio, come l’ultimo canale di un telecomando.
cerca: ramo precedente tornare indietro alternare ultimo ramo trattino switch -
livello: base

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
git switch -q -c ricerca
```

```bash
git switch -q -
git branch --show-current
```

```uscita
main
```

## Vedere il ramo corrente {#branch-corrente}
sintassi: git branch --show-current
cosa: Stampa solo il nome del ramo attuale, comodo negli script. Con HEAD staccato non stampa niente.
cerca: nome ramo attuale corrente script current branch show-current
livello: base
prova: esegui

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
git switch -q -c ricerca
```

```bash
git branch --show-current
```

```uscita
ricerca
```

## Cancellare un ramo già unito {#branch-d}
sintassi: git branch -d nome
cosa: Elimina il ramo solo se il suo lavoro è già dentro un altro ramo; altrimenti Git rifiuta, per non perdere commit.
cerca: cancellare eliminare ramo delete branch -d rimuovere unito merged not fully merged
livello: base
vedi: git.branch-d-forza

Cancellare un ramo toglie solo l’etichetta: i commit non spariscono subito.

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
git switch -q -c ricerca
echo "Marco Conti" >> rubrica.txt
git commit -q -am "Aggiunge Marco"
git switch -q main
git merge -q ricerca
```

```bash
git branch -d ricerca
git branch
```

## Cancellare un ramo non unito {#branch-d-forza}
sintassi: git branch -D nome
cosa: Elimina il ramo anche se contiene commit che non sono in nessun altro ramo. Quei commit si recuperano solo dal reflog.
cerca: forzare cancellazione ramo non unito delete -D perdere commit not fully merged
livello: medio
vedi: git.reflog-recupera

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
git switch -q -c esperimento
echo "idea da buttare" >> rubrica.txt
git commit -q -am "Prova un’idea"
git switch -q main
```

```bash
git branch -D esperimento
git branch
```

## Rinominare un ramo {#branch-m}
sintassi: git branch -m vecchio nuovo
cosa: Cambia il nome di un ramo locale. Senza il nome vecchio rinomina il ramo corrente.
cerca: rinominare ramo rename move branch -m cambiare nome
livello: base

Se il ramo era già stato inviato, il remoto resta con il nome vecchio finché non lo aggiorni.

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
git branch prova
```

```bash
git branch -m prova ricerca
git branch
```

```uscita
* main
  ricerca
```

## Vedere quali rami sono già uniti {#branch-merged}
sintassi: git branch --merged
cosa: Elenca i rami il cui lavoro è già nel ramo corrente: sono quelli che puoi cancellare senza paura.
cerca: rami uniti merged pulizia vecchi rami cancellare no-merged non uniti
livello: medio

Con `--no-merged` vedi invece i rami con lavoro ancora da unire.

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
git switch -q -c ricerca
echo "Marco Conti" >> rubrica.txt
git commit -q -am "Aggiunge Marco"
git switch -q main
git merge -q ricerca
git switch -q -c da-finire
echo "bozza" > bozza.txt
git add bozza.txt
git commit -q -m "Inizia una bozza"
git switch -q main
```

```bash
git branch --merged
```

```uscita
* main
  ricerca
```

## Guardare un commit senza essere su un ramo {#switch-detach}
sintassi: git switch --detach commit
cosa: Mette HEAD direttamente su un commit (HEAD staccato): serve per guardare o provare, ma i nuovi commit non appartengono a nessun ramo.
cerca: detached head staccato esplorare vecchio commit checkout senza ramo
livello: avanzato

Per tenere il lavoro fatto in HEAD staccato crea un ramo con `git switch -c nome`.

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
echo "Marco Conti" >> rubrica.txt
git commit -q -am "Aggiunge Marco"
```

```bash
git switch -q --detach HEAD~1
git rev-parse --abbrev-ref HEAD
cat rubrica.txt
```

```uscita
HEAD
Anna Bianchi
```

## Vedere i rami remoti insieme a quelli locali {#branch-a}
sintassi: git branch -a
cosa: Elenca anche i rami di tracciamento (`remotes/origin/…`), cioè l’ultima posizione nota dei rami sul remoto.
cerca: rami remoti tutti locali remotes origin branch -a -r elenco
livello: base

Con `-r` vedi solo quelli remoti. Si aggiornano con `git fetch`.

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
cd progetto
git branch -a
```

```uscita
* main
  remotes/origin/main
```

## Vedere quale ramo remoto segue il tuo {#branch-tracking}
sintassi: git branch -vv
cosa: Mostra per ogni ramo l’ultimo commit e, tra parentesi quadre, il ramo remoto collegato (upstream), con eventuali commit avanti o indietro.
cerca: upstream tracking ahead behind collegato remoto branch -vv seguire
livello: medio

`[origin/main: ahead 2]` significa due commit locali non ancora inviati.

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
git branch -vv
```
