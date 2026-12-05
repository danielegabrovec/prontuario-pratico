---
argomento: contenitori
titolo: Contenitori
intro: Avviare, elencare, leggere i log, entrare, fermare e rimuovere i contenitori. Gli esempi non vengono eseguiti.
---

## Eseguire un comando in un contenitore usa e getta {#contenitore-run}
sintassi: docker run --rm immagine comando
cosa: Crea un contenitore dall’immagine, esegue il comando nel terminale e, con `--rm`, lo elimina alla fine. Ottimo per provare uno strumento senza installarlo.
cerca: docker run rm primo piano comando provare usa e getta alpine eseguire
livello: base
vedi: docker.contenitore-run-sfondo, docker.contenitore-run-nome

```bash
docker run --rm alpine echo "Ciao dalla rubrica"
docker run --rm node:24-alpine node --version
```

## Avviare un servizio in background con una porta {#contenitore-run-sfondo}
sintassi: docker run -d -p porta-host:porta-contenitore immagine
cosa: `-d` stacca il contenitore dal terminale; `-p 8080:80` collega la porta 8080 del tuo computer alla 80 del contenitore. Poi apri `http://localhost:8080`.
cerca: docker run -d detach -p pubblicare porta background port already allocated
concetto: container.avvia
livello: base
vedi: docker.contenitore-run-nome, docker.rete-porte-loopback
ex: pl:docker/docker-avvio-diagnosi#2

Il primo numero è la porta del tuo computer, il secondo quella nel contenitore: non scambiarli.

```bash
docker run -d -p 8080:80 nginx:alpine
```

## Dare un nome al contenitore e usare --rm {#contenitore-run-nome}
sintassi: docker run --name nome --rm -d immagine
cosa: `--name` ti permette di usare un nome al posto dell’identificatore casuale nei comandi seguenti. Con `--rm` il contenitore sparisce appena si ferma.
cerca: docker run --name nome rm contenitore name already in use conflict
livello: medio
vedi: docker.contenitore-logs, docker.contenitore-stop
ex: pl:docker/docker-avvio-diagnosi#2

Due contenitori non possono avere lo stesso nome: se esiste già uno fermo con quel nome, rimuovilo o usa `--rm`.

```bash
docker run --name rubrica-web --rm -d -p 8080:80 nginx:alpine
```

## Passare variabili d’ambiente {#contenitore-run-variabili}
sintassi: docker run -e NOME=valore · --env-file file
cosa: `-e` imposta una variabile d’ambiente nel contenitore, ripetibile; con `--env-file` le leggi da un file di righe `NOME=valore`. Molte immagini si configurano così.
cerca: docker run -e env variabile ambiente env-file configurazione password postgres
livello: base
vedi: docker.compose-variabili

Non scrivere password vere nei comandi che condividi: finiscono nella cronologia della shell.

```bash
docker run -d --name db -e POSTGRES_PASSWORD=segreto -p 5432:5432 postgres:18
docker run -d --env-file .env rubrica:1.0
```

## Elencare i contenitori {#contenitori-elenco}
sintassi: docker ps · docker ps -a
cosa: `docker ps` mostra i contenitori in esecuzione; con `-a` anche quelli fermi. Le colonne dicono immagine, stato, porte e nome.
cerca: docker ps container ls elenco contenitori attivi fermi stato porte lista
livello: base
vedi: docker.contenitore-stop, docker.contenitore-rm
ex: pl:docker/docker-concetti-stato#3

Con `-q` stampa solo gli identificatori, utili per gli script: `docker rm $(docker ps -aq)`.

```bash
docker ps
docker ps -a
```

## Leggere i log di un contenitore {#contenitore-logs}
sintassi: docker logs -f --tail n nome
cosa: Mostra quello che il programma ha scritto su standard output ed errori. `-f` segue le nuove righe, `--tail 50` limita alle ultime 50.
cerca: docker logs log output seguire follow tail errori diagnosi contenitore
concetto: container.log
livello: base
vedi: docker.compose-logs
ex: pl:docker/docker-avvio-diagnosi#3

Con Ctrl+C smetti di leggere, il contenitore resta acceso.

```bash
docker logs --tail 50 rubrica-web
docker logs -f rubrica-web
```

## Aprire una shell dentro un contenitore {#contenitore-exec}
sintassi: docker exec -it nome comando
cosa: Esegue un comando in un contenitore già in esecuzione. Con `-it` ottieni una shell interattiva: usa `sh` sulle immagini Alpine, `bash` dove c’è.
cerca: docker exec -it shell bash sh entrare terminale eseguire comando dentro
concetto: container.entra
livello: base
vedi: docker.contenitore-logs, docker.compose-exec
ex: pl:docker/docker-avvio-diagnosi#4

`exec` agisce su un contenitore acceso; per provare un’immagine da zero usa `docker run -it immagine sh`.

```bash
docker exec -it rubrica-web sh
docker exec rubrica-web nginx -t
```

## Fermare, avviare e riavviare {#contenitore-stop}
sintassi: docker stop · docker start · docker restart nome
cosa: `stop` chiude il contenitore con calma (segnale SIGTERM, poi dopo 10 secondi SIGKILL); `start` lo riavvia con gli stessi dati; `restart` fa entrambe le cose.
cerca: docker stop start restart fermare avviare riavviare contenitore sigterm
concetto: container.ferma
livello: base
vedi: docker.contenitore-rm
ex: pl:docker/docker-avvio-diagnosi#6

Non usare `docker stop $(docker ps -q)` se non vuoi fermare anche i contenitori di altri progetti.

```bash
docker stop rubrica-web
docker start rubrica-web
docker restart rubrica-web
```

## Rimuovere un contenitore {#contenitore-rm}
sintassi: docker rm nome · docker rm -f nome
cosa: Cancella un contenitore fermo con il suo livello scrivibile. Con `-f` ferma e cancella un contenitore acceso. I dati non salvati in un volume si perdono.
cerca: docker rm remove cancellare contenitore force fermo volume dati persi
livello: base
prova: fermo
vedi: docker.volume-nome, docker.pulizia-immagini

```bash
docker rm rubrica-web
docker rm -f rubrica-web
```

## Ispezionare un contenitore {#contenitore-inspect}
sintassi: docker inspect nome
cosa: Stampa in JSON configurazione e stato: variabili, porte, volumi, indirizzo IP, comando. Con `--format` estrai un solo valore.
cerca: docker inspect json configurazione stato ip porte volumi format dettagli
livello: medio
vedi: docker.contenitore-logs, docker.rete-nome-host
ex: pl:docker/docker-concetti-stato#4

L’output può contenere variabili con segreti: non incollarlo in una chat senza controllarlo.

```bash
docker inspect rubrica-web
docker inspect --format '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' rubrica-web
```

## Copiare file da e verso un contenitore {#contenitore-cp}
sintassi: docker cp origine destinazione
cosa: Copia un file tra il tuo computer e un contenitore, acceso o fermo. Il contenitore si indica con `nome:percorso`.
cerca: docker cp copiare file contenitore host scaricare caricare percorso
livello: medio
vedi: docker.volume-bind-mount

```bash
docker cp rubrica-web:/etc/nginx/nginx.conf ./nginx.conf
docker cp ./index.html rubrica-web:/usr/share/nginx/html/
```
