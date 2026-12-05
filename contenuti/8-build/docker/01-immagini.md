---
argomento: immagini
titolo: Immagini
intro: Scaricare, elencare, costruire, etichettare e rimuovere le immagini. Gli esempi non vengono eseguiti: Docker non serve per verificarli.
---

## Controllare che Docker funzioni {#motore-controlla}
sintassi: docker version · docker info
cosa: `docker version` mostra le versioni di client e motore; `docker info` legge lo stato del motore (contenitori, immagini, archiviazione). Se il motore è spento, la parte server dà errore.
cerca: docker version info daemon motore avviato Cannot connect to the Docker daemon
livello: base
vedi: docker.contenitori-elenco
ex: pl:docker/docker-concetti-stato#1

Un client installato non vuol dire motore attivo: su Windows e macOS avvia prima Docker Desktop.

```bash
docker version
docker info
```

## Scaricare un’immagine {#immagine-pull}
sintassi: docker pull nome:tag
cosa: Scarica un’immagine dal registro (Docker Hub, se non indichi altro). Senza tag prende `latest`: indica sempre una versione precisa.
cerca: docker pull scaricare immagine registro hub tag latest download
livello: base
vedi: docker.immagine-elenco, docker.contenitore-run-sfondo
ex: pl:docker/docker-avvio-diagnosi#1

`docker run` scarica da solo l’immagine mancante: `pull` serve per averla pronta o per aggiornarla.

```bash
docker pull node:24-alpine
docker pull postgres:18
```

## Elencare le immagini locali {#immagine-elenco}
sintassi: docker image ls · docker images
cosa: Mostra le immagini sul computer con nome, tag, identificatore, età e dimensione. Con `--filter dangling=true` vedi quelle senza nome, rimaste dopo le ricostruzioni.
cerca: docker images image ls elenco immagini locali dimensione dangling filtro
livello: base
vedi: docker.immagine-rimuovi, docker.pulizia-immagini
ex: pl:docker/docker-concetti-stato#2

```bash
docker image ls
docker image ls --filter dangling=true
```

## Costruire un’immagine {#immagine-build}
sintassi: docker build -t nome:tag cartella
cosa: Legge il `Dockerfile` nella cartella e produce un’immagine con il nome dato. Il punto finale indica la cartella corrente come contesto di build.
cerca: docker build -t costruire immagine dockerfile contesto tag no-cache
concetto: container.costruisci
livello: base
vedi: docker.dockerfile-esempio-node, docker.dockerignore
ex: pl:docker/docker-build-file#3

Se la build sembra usare codice vecchio aggiungi `--no-cache`; per un altro file usa `-f Dockerfile.prod`.

```bash
docker build -t rubrica:1.0 .
docker build -f Dockerfile.prod -t rubrica:prod .
```

## Dare un nome o un’etichetta a un’immagine {#immagine-tag}
sintassi: docker tag origine destinazione
cosa: Aggiunge un nuovo nome a un’immagine esistente, senza copiarla. Serve per prepararla al registro: il nome deve iniziare con l’indirizzo del registro e il tuo spazio.
cerca: docker tag etichetta nome registro versione rinominare immagine alias
livello: medio
vedi: docker.immagine-push

Un tag può cambiare nel tempo; per fissare una versione esatta usa il digest (`nome@sha256:...`).

```bash
docker tag rubrica:1.0 registro.example.com/team/rubrica:1.0
```

## Pubblicare un’immagine sul registro {#immagine-push}
sintassi: docker login · docker push nome:tag
cosa: Invia l’immagine al registro. Prima fai `docker login`; poi `push` carica i soli livelli che il registro non ha già.
cerca: docker push login registro pubblicare caricare immagine hub deploy
livello: medio
prova: fermo
vedi: docker.immagine-tag

Controlla che l’immagine non contenga segreti (file `.env`, chiavi): chi può scaricarla può leggerli.

```bash
docker login registro.example.com
docker push registro.example.com/team/rubrica:1.0
```

## Rimuovere un’immagine {#immagine-rimuovi}
sintassi: docker rmi nome:tag · docker image rm id
cosa: Cancella l’immagine dal computer. Se un contenitore (anche fermo) la usa, Docker rifiuta: rimuovi prima il contenitore.
cerca: docker rmi image rm rimuovere cancellare immagine conflict being used contenitore
livello: base
prova: fermo
vedi: docker.contenitore-rm, docker.pulizia-immagini

```bash
docker rmi rubrica:1.0
```

## Vedere i livelli di un’immagine {#immagine-storia}
sintassi: docker image history nome:tag
cosa: Elenca i livelli dell’immagine con il comando che li ha creati e la dimensione. Aiuta a capire quale istruzione del Dockerfile rende l’immagine pesante.
cerca: docker history livelli layer dimensione immagine pesante ottimizzare istruzioni
livello: avanzato
vedi: docker.immagine-build, docker.dockerfile-multistage
ex: pl:docker/docker-ref-stato-persistenza#5

```bash
docker image history node:24-alpine
```
