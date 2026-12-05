---
argomento: dockerfile
titolo: Dockerfile
intro: Le istruzioni del Dockerfile, i due Dockerfile completi per Node e Python, le build in più fasi e il file .dockerignore.
---

## FROM: scegliere l’immagine di partenza {#dockerfile-from}
sintassi: FROM immagine:tag [AS nome]
cosa: Prima istruzione del Dockerfile: indica l’immagine su cui costruire. Scegli un tag preciso, meglio se leggero (`-alpine` o `-slim`).
cerca: from immagine base tag alpine slim partenza dockerfile versione
livello: base
vedi: docker.dockerfile-multistage, docker.immagine-build
ex: pl:docker/docker-build-file#1

Con `latest` la build di domani può dare un risultato diverso da quella di oggi.

```dockerfile
FROM node:24-alpine
```

## WORKDIR: la cartella di lavoro {#dockerfile-workdir}
sintassi: WORKDIR /percorso
cosa: Imposta la cartella in cui girano le istruzioni seguenti e il programma finale. Se non esiste viene creata. Preferiscila a `RUN cd`, che vale solo per una riga.
cerca: workdir cartella lavoro directory percorso cd dockerfile app
livello: base
vedi: docker.dockerfile-copy

```dockerfile
WORKDIR /app
```

## COPY: portare i file nell’immagine {#dockerfile-copy}
sintassi: COPY origine destinazione
cosa: Copia file dal contesto di build (la cartella indicata in `docker build`) dentro l’immagine. Copia prima i file delle dipendenze e poi il resto, per sfruttare la cache.
cerca: copy file copiare contesto build add cache livelli package.json
livello: base
vedi: docker.dockerignore, docker.dockerfile-run

`COPY . .` porta anche `node_modules` e `.env` se non li escludi con `.dockerignore`.

```dockerfile
COPY package*.json ./
COPY . .
```

## RUN: eseguire un comando durante la build {#dockerfile-run}
sintassi: RUN comando
cosa: Esegue un comando mentre costruisci l’immagine (installare pacchetti, compilare) e salva il risultato in un nuovo livello. Non parte all’avvio del contenitore.
cerca: run build installare npm ci pip install apt compilare livello comando
livello: base
vedi: docker.dockerfile-cmd

Unisci i comandi correlati con `&&`: ogni `RUN` crea un livello e quello che cancelli dopo resta nell’immagine.

```dockerfile
RUN npm ci --omit=dev
```

## ENV: variabili d’ambiente fisse {#dockerfile-env}
sintassi: ENV NOME=valore
cosa: Imposta una variabile d’ambiente visibile durante la build e nel contenitore. Per valori che cambiano a ogni avvio usa `docker run -e`.
cerca: env variabile ambiente nodeenv production dockerfile valore predefinito arg
livello: base
vedi: docker.contenitore-run-variabili

Non mettere segreti in `ENV`: restano leggibili in `docker history` e in `docker inspect`.

```dockerfile
ENV NODE_ENV=production
```

## EXPOSE: documentare la porta {#dockerfile-expose}
sintassi: EXPOSE porta
cosa: Annota la porta su cui il programma ascolta. Non apre niente: per raggiungerla dal tuo computer devi pubblicarla con `-p`.
cerca: expose porta pubblicare documentazione ascolta -p dockerfile rete
livello: medio
vedi: docker.contenitore-run-sfondo
ex: pl:docker/docker-build-file#5

```dockerfile
EXPOSE 3000
```

## CMD: il comando di avvio {#dockerfile-cmd}
sintassi: CMD ["programma", "argomento"]
cosa: Dice quale programma parte all’avvio del contenitore. Scrivilo in forma di elenco (exec form) perché riceva i segnali di arresto. `docker run immagine altro` lo sostituisce.
cerca: cmd comando avvio contenitore exec form shell form segnali sigterm predefinito
livello: base
vedi: docker.dockerfile-entrypoint

Ne vale una sola: se ne scrivi due, conta l’ultima.

```dockerfile
CMD ["node", "server.js"]
```

## ENTRYPOINT e CMD: differenza {#dockerfile-entrypoint}
sintassi: ENTRYPOINT ["programma"] + CMD ["argomenti"]
cosa: `ENTRYPOINT` fissa il programma che parte sempre; `CMD` fornisce gli argomenti predefiniti, che chi esegue può cambiare. Insieme fanno un contenitore che si comporta come un comando.
cerca: entrypoint cmd differenza argomenti predefiniti comando fisso override eseguibile
livello: medio
vedi: docker.dockerfile-cmd

Costruita come `pinger`, l’immagine con `docker run pinger example.com` cambia solo l’argomento.

```dockerfile
FROM alpine:3.22
ENTRYPOINT ["ping", "-c", "3"]
CMD ["localhost"]
```

## USER: non eseguire come amministratore {#dockerfile-user}
sintassi: USER nome
cosa: Fa girare le istruzioni seguenti e il programma con un utente senza privilegi. Se il programma viene compromesso, ha meno poteri dentro il contenitore.
cerca: user non root sicurezza utente privilegi node dockerfile permessi
livello: medio
vedi: docker.dockerfile-esempio-node

Le immagini ufficiali di Node includono già l’utente `node`.

```dockerfile
USER node
```

## Dockerfile completo per un’app Node {#dockerfile-esempio-node}
sintassi: FROM node · COPY · RUN npm ci · CMD
cosa: Un Dockerfile tipico per un server Node: dipendenze copiate prima del codice (così la cache regge), solo pacchetti di produzione, utente senza privilegi.
cerca: dockerfile node npm ci esempio completo server express produzione immagine
livello: base
vedi: docker.dockerignore, docker.immagine-build, docker.dockerfile-esempio-python

Costruiscilo con `docker build -t rubrica-node .` e avvialo con `docker run -p 3000:3000 rubrica-node`.

```dockerfile
FROM node:24-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
ENV NODE_ENV=production
EXPOSE 3000
USER node
CMD ["node", "server.js"]
```

## Dockerfile completo per un’app Python {#dockerfile-esempio-python}
sintassi: FROM python · pip install -r · CMD
cosa: Un Dockerfile tipico per un’app web Python: prima `requirements.txt` e le dipendenze, poi il codice. L’app ascolta su `0.0.0.0`, altrimenti dall’esterno non si raggiunge.
cerca: dockerfile python pip requirements gunicorn flask esempio completo server immagine
livello: base
vedi: docker.dockerfile-esempio-node, docker.dockerignore

Se l’app ascolta su `127.0.0.1` dentro il contenitore, la porta pubblicata non risponde.

```dockerfile
FROM python:3.13-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
ENV PYTHONUNBUFFERED=1
EXPOSE 8000
CMD ["gunicorn", "-b", "0.0.0.0:8000", "app:app"]
```

## Build in più fasi (multi-stage) {#dockerfile-multistage}
sintassi: FROM immagine AS fase · COPY --from=fase
cosa: Usi una fase con tutti gli strumenti per compilare e una seconda, leggera, che riceve solo il risultato. L’immagine finale resta piccola e senza codice sorgente.
cerca: multi-stage build fasi from as copy --from immagine piccola compilare leggera
livello: avanzato
vedi: docker.dockerfile-from, docker.immagine-storia, aspnet.dist-docker

Qui Node compila il sito e Nginx lo serve: l’immagine finale non contiene Node.

```dockerfile
FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
```

## .dockerignore: escludere file dalla build {#dockerignore}
sintassi: .dockerignore (un modello per riga)
cosa: Elenca i file e le cartelle che non vanno inviati al motore con il contesto di build. Rende la build più veloce e tiene fuori segreti e cartelle pesanti.
cerca: dockerignore escludere node_modules env git contesto build segreti file ignorare
livello: medio
vedi: docker.dockerfile-copy, docker.immagine-build
ex: pl:docker/docker-build-file#2

Il file ha la stessa forma di `.gitignore` e sta accanto al `Dockerfile`.

```text
.git
.env
node_modules
*.log
dist
```

## ARG: parametri della build {#dockerfile-arg}
sintassi: ARG NOME=predefinito · docker build --build-arg NOME=valore
cosa: Dichiara un parametro che passi solo durante la build. A differenza di `ENV`, non esiste più nel contenitore in esecuzione.
cerca: arg build-arg parametro versione build dockerfile variabile tempo di build
livello: avanzato
vedi: docker.dockerfile-env

Non passare segreti con `ARG`: restano visibili nella storia dell’immagine.

```dockerfile
ARG VERSIONE_NODE=24
FROM node:${VERSIONE_NODE}-alpine
```
