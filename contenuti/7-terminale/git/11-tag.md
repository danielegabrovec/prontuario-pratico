---
argomento: tag
titolo: Tag e versioni
intro: Dare un nome permanente a un commit, di solito per segnare una versione rilasciata.
---

## Segnare una versione con un tag {#tag}
sintassi: git tag nome
cosa: Crea un tag leggero sul commit attuale: un nome fisso, come `v1.0`, che non si sposta con i nuovi commit.
cerca: tag versione release etichetta segnare v1.0 punto fisso lightweight
concetto: git.tag
livello: base
prova: esegui
vedi: git.tag-annotato

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
```

```bash
git tag v1.0
git tag
```

```uscita
v1.0
```

## Creare un tag con messaggio {#tag-annotato}
sintassi: git tag -a nome -m "messaggio"
cosa: Crea un tag annotato: conserva autore, data e messaggio. È quello consigliato per le versioni da pubblicare.
cerca: tag annotato annotated messaggio release firmato -a -m versione pubblicare
livello: base

I tag annotati sono oggetti veri e propri, quelli leggeri sono solo un nome: `git cat-file -t` li distingue.

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
```

```bash
git tag -a v1.0 -m "Prima versione"
git cat-file -t v1.0
git tag -n
```

## Elencare i tag {#tag-list}
sintassi: git tag --list "schema"
cosa: Elenca i tag, anche filtrati da un modello con `*`. Con `--sort=-v:refname` mette per primi i numeri di versione più alti.
cerca: elencare tag filtrare pattern versioni ordinare list sort numeri versione
livello: base

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
git tag v1.0
git tag v1.1
git tag v2.0
```

```bash
git tag --list "v1.*"
git tag --sort=-v:refname
```

```uscita
v1.0
v1.1
v2.0
v1.1
v1.0
```

## Mettere un tag su un commit passato {#tag-commit}
sintassi: git tag nome commit
cosa: Aggiunge il tag a un commit qualsiasi della storia, non solo all’ultimo. Utile quando ti accorgi tardi di una versione.
cerca: tag commit vecchio retroattivo segnare versione passata codice commit
livello: medio

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
echo "Marco Conti" >> rubrica.txt
git commit -q -am "Aggiunge Marco"
```

```bash
git tag v0.9 HEAD~1
git log -1 --format=%s v0.9
```

```uscita
Aggiunge Anna
```

## Inviare i tag al remoto {#tag-push}
sintassi: git push origin nome-tag
cosa: I tag non partono con un normale `git push`: vanno inviati uno per uno o tutti insieme con `git push --tags`.
cerca: push tag remoto pubblicare versione --tags inviare release github
livello: base

```bash prepara
git init -q --bare remoto.git
git clone -q remoto.git progetto 2>/dev/null
cd progetto
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
git push -q -u origin main
git tag v1.0
```

```bash
cd progetto
git push -q origin v1.0
git -C ../remoto.git tag
```

```uscita
v1.0
```

## Trovare il tag più vicino a un commit {#describe}
sintassi: git describe --tags
cosa: Descrive il commit attuale partendo dall’ultimo tag: `v1.0-2-g…` significa due commit dopo `v1.0`. Con `--abbrev=0` stampa solo il tag.
cerca: describe ultimo tag versione corrente numero versione automatico build
livello: medio

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
git tag v1.0
echo "Marco Conti" >> rubrica.txt
git commit -q -am "Aggiunge Marco"
```

```bash
git describe --tags --abbrev=0
```

```uscita
v1.0
```

## Cancellare un tag {#tag-d}
sintassi: git tag -d nome
cosa: Elimina il tag in locale. Per eliminarlo anche dal server serve `git push origin --delete nome`.
cerca: cancellare eliminare tag delete -d rimuovere versione sbagliata remoto
livello: medio

```bash prepara
git init -q
echo "Anna Bianchi" > rubrica.txt
git add rubrica.txt
git commit -q -m "Aggiunge Anna"
git tag v1.0
```

```bash
git tag -d v1.0
git tag | wc -l
```
