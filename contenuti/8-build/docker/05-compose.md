---
argomento: compose
titolo: Docker Compose
intro: Descrivere più servizi in un file compose.yaml e gestirli con un solo comando: app, database, variabili e controllo di avvio.
---

## compose.yaml con un’app e PostgreSQL {#compose-file}
sintassi: services: nome: image / build / ports / environment / volumes
cosa: Ogni servizio è un contenitore. L’app raggiunge il database con il nome del servizio (`db`) come indirizzo. Il volume `dati` conserva i dati di PostgreSQL.
cerca: compose.yaml docker-compose servizi app database postgres volumi esempio completo yaml
concetto: container.compose
livello: base
prova: sintassi
vedi: docker.compose-su-giu, docker.compose-healthcheck, docker.volume-nome
ex: pl:docker/docker-compose-volume-rete#1

Dalla versione 18 l’immagine di PostgreSQL tiene i dati sotto `/var/lib/postgresql`: monta il volume lì. Il file si chiama `compose.yaml` e non ha più bisogno della riga `version`.

```yaml
services:
  app:
    build: .
    ports: ["3000:3000"]
    environment:
      DATABASE_URL: postgres://postgres:segreto@db:5432/rubrica
    depends_on: [db]
  db:
    image: postgres:18
    environment: { POSTGRES_PASSWORD: segreto, POSTGRES_DB: rubrica }
    volumes: ["dati:/var/lib/postgresql"]
volumes: { dati: {} }
```

## Avviare e fermare tutto: up e down {#compose-su-giu}
sintassi: docker compose up -d · docker compose down
cosa: `up -d` crea reti, volumi e contenitori e li avvia in background; `down` ferma e rimuove contenitori e rete. I volumi restano, salvo che tu aggiunga `-v`.
cerca: docker compose up down avviare fermare progetto background rimuovere volumi -v stop
livello: base
prova: fermo
vedi: docker.compose-file, docker.compose-logs
ex: pl:docker/docker-compose-volume-rete#3

`docker compose down -v` cancella anche i dati del database: usalo solo per ripartire da zero.

```bash
docker compose up -d
docker compose down
```

## Leggere lo stato e i log dei servizi {#compose-logs}
sintassi: docker compose ps · docker compose logs -f servizio
cosa: `ps` mostra lo stato dei servizi del progetto; `logs` ne legge l’output. Con `-f` segui le nuove righe, con un nome di servizio filtri su quello.
cerca: docker compose ps logs servizi stato log seguire follow diagnosi progetto
concetto: container.log
livello: base
vedi: docker.contenitore-logs, docker.compose-exec
ex: pl:docker/docker-compose-volume-rete#4

```bash
docker compose ps
docker compose logs -f app
docker compose logs --tail 20 db
```

## Eseguire comandi in un servizio {#compose-exec}
sintassi: docker compose exec servizio comando · docker compose run --rm servizio comando
cosa: `exec` lancia un comando in un servizio già acceso (per esempio `psql` nel database). `run --rm` crea un contenitore nuovo e temporaneo per un lavoro una tantum, come una migrazione.
cerca: docker compose exec run psql shell comando servizio migrazione database entrare
livello: medio
vedi: docker.contenitore-exec, docker.compose-su-giu
ex: pl:docker/docker-compose-volume-rete#5

```bash
docker compose exec db psql -U postgres rubrica
docker compose run --rm app npm run migra
```

## Variabili e file .env in Compose {#compose-variabili}
sintassi: ${NOME} · ${NOME:-predefinito} · ${NOME:?messaggio}
cosa: Compose legge il file `.env` accanto a `compose.yaml` e sostituisce `${NOME}` nel file. Con `:-` imposti un valore predefinito, con `:?` blocchi l’avvio se manca.
cerca: compose env file .env variabili interpolazione segreti password predefinito environment
livello: medio
prova: sintassi
vedi: docker.contenitore-run-variabili

Aggiungi `.env` al `.gitignore`: la password non deve finire nel repository.

```yaml
services:
  db:
    image: postgres:18
    environment:
      POSTGRES_PASSWORD: "${DB_PASSWORD:?manca DB_PASSWORD nel file .env}"
      POSTGRES_DB: "${DB_NOME:-rubrica}"
```

## depends_on con healthcheck {#compose-healthcheck}
sintassi: depends_on: servizio: condition: service_healthy
cosa: `depends_on` da solo aspetta solo che il contenitore parta, non che il database sia pronto. Con un `healthcheck` e `service_healthy` l’app parte solo quando PostgreSQL risponde.
cerca: depends_on healthcheck service_healthy pg_isready attesa database pronto ordine avvio
livello: avanzato
prova: sintassi
vedi: docker.compose-file, aspnet.dist-health

`pg_isready` è incluso nell’immagine di PostgreSQL.

```yaml
services:
  db:
    image: postgres:18
    environment: { POSTGRES_PASSWORD: segreto }
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 3s
      retries: 10
  app:
    build: .
    depends_on:
      db:
        condition: service_healthy
```

## Ricostruire le immagini in Compose {#compose-build}
sintassi: docker compose up -d --build · docker compose build
cosa: Se un servizio ha `build:`, dopo aver cambiato il codice o il Dockerfile devi ricostruire l’immagine. Con `--build` lo fa prima di avviare i contenitori.
cerca: docker compose build --build ricostruire immagine dockerfile modifica codice aggiornare servizio
livello: medio
prova: fermo
vedi: docker.immagine-build, docker.compose-su-giu

```bash
docker compose up -d --build
docker compose build app
```

## Controllare il file compose.yaml {#compose-config}
sintassi: docker compose config
cosa: Valida il file, sostituisce le variabili e stampa la configurazione finale. Con `--quiet` stampa solo gli errori: un modo veloce per scoprire un errore di rientro.
cerca: docker compose config validare yaml controllo variabili risolte errore rientro quiet
livello: avanzato
vedi: docker.compose-variabili
ex: pl:docker/docker-compose-volume-rete#2

Senza `--quiet` l’output mostra anche i segreti: controllalo prima di condividerlo.

```bash
docker compose config --quiet
docker compose config
```
