---
argomento: volumi-rete
titolo: Volumi e reti
intro: Conservare i dati fuori dal contenitore, montare una cartella del tuo computer e far parlare i contenitori tra loro.
---

## Volume con nome: dati che sopravvivono {#volume-nome}
sintassi: docker run -v nome-volume:/percorso immagine
cosa: Un volume è uno spazio gestito da Docker, separato dal contenitore. Se rimuovi e ricrei il contenitore con lo stesso volume, i dati ci sono ancora.
cerca: docker volume -v volume con nome dati persistenza database conservare postgres
concetto: container.volume
livello: base
vedi: docker.volume-gestione, docker.compose-file
ex: pl:docker/docker-compose-volume-rete#1

Senza volume i dati stanno nel livello scrivibile del contenitore e spariscono con `docker rm`.

```bash
docker run -d --name db -e POSTGRES_PASSWORD=segreto \
  -v dati-rubrica:/var/lib/postgresql postgres:18
```

## Elencare, ispezionare e rimuovere i volumi {#volume-gestione}
sintassi: docker volume ls · inspect · rm nome
cosa: `ls` elenca i volumi, `inspect` mostra dove stanno sul disco, `rm` li cancella. Un volume in uso da un contenitore non si può rimuovere.
cerca: docker volume ls inspect rm elenco cancellare volumi percorso mountpoint
livello: medio
prova: fermo
vedi: docker.volume-nome, docker.pulizia-volumi
ex: pl:docker/docker-ref-stato-persistenza#1

Cancellare un volume cancella i dati per sempre: fai prima una copia.

```bash
docker volume ls
docker volume inspect dati-rubrica
docker volume rm dati-rubrica
```

## Bind mount: montare una cartella del tuo computer {#volume-bind-mount}
sintassi: docker run -v cartella-host:/percorso immagine
cosa: Collega una cartella del tuo computer a un percorso del contenitore: le modifiche ai file si vedono subito dalle due parti. Comodo in sviluppo; aggiungi `:ro` per la sola lettura.
cerca: bind mount cartella host montare sviluppo -v --mount sorgente live reload codice
livello: medio
vedi: docker.volume-nome, docker.contenitore-cp
ex: pl:docker/docker-ref-stato-persistenza#6

Il percorso del tuo computer deve essere assoluto (in PowerShell `${PWD}`); il montaggio nasconde i file che l’immagine aveva in quel percorso.

```bash
docker run -d -p 8080:80 \
  -v "$PWD/sito":/usr/share/nginx/html:ro nginx:alpine
```

## Creare una rete personalizzata {#rete-crea}
sintassi: docker network create nome
cosa: Una rete creata da te permette ai contenitori collegati di raggiungersi per nome. Sulla rete predefinita (`bridge`) i nomi non si risolvono.
cerca: docker network create rete personalizzata bridge nome collegare contenitori dns
livello: medio
vedi: docker.rete-nome-host, docker.compose-file

```bash
docker network create rubrica-rete
docker network ls
```

## Far comunicare due contenitori con il nome {#rete-nome-host}
sintassi: docker run --network rete --name nome immagine
cosa: Su una rete personalizzata il nome del contenitore è il suo indirizzo. L’app raggiunge il database con `db:5432`, non con `localhost`: dentro il contenitore `localhost` è lui stesso.
cerca: docker network contenitori comunicare nome host dns localhost db connessione stringa
livello: medio
vedi: docker.rete-crea, docker.compose-file
ex: pl:docker/docker-compose-volume-rete#6

Se l’app non vede il database, controlla di aver scritto il nome del servizio e non `localhost`.

```bash
docker run -d --name db --network rubrica-rete -e POSTGRES_PASSWORD=segreto postgres:18
docker run --rm --network rubrica-rete -e PGPASSWORD=segreto postgres:18 psql -h db -U postgres -c "select 1"
```

## Pubblicare una porta solo sul tuo computer {#rete-porte-loopback}
sintassi: -p 127.0.0.1:porta-host:porta-contenitore
cosa: Con `-p 8080:80` la porta è aperta su tutte le interfacce, quindi raggiungibile da altri computer della rete. Indicando `127.0.0.1` la limiti al tuo computer.
cerca: docker -p 127.0.0.1 loopback porta pubblicare sicurezza esposta rete locale firewall
livello: medio
vedi: docker.contenitore-run-sfondo, docker.dockerfile-expose

Per un database di sviluppo pubblica sempre su `127.0.0.1`.

```bash
docker run -d --name db -p 127.0.0.1:5432:5432 -e POSTGRES_PASSWORD=segreto postgres:18
docker port db
```
