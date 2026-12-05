---
argomento: pulizia
titolo: Pulizia e spazio su disco
intro: Capire quanto spazio occupa Docker e togliere ciò che non serve, senza cancellare i dati che ti servono.
---

## Vedere quanto spazio occupa Docker {#pulizia-df}
sintassi: docker system df
cosa: Riassume lo spazio usato da immagini, contenitori, volumi e cache di build, con la parte che si può recuperare. Con `-v` mostra il dettaglio di ogni elemento.
cerca: docker system df spazio disco occupato immagini volumi cache build recuperabile
livello: medio
vedi: docker.pulizia-prune-sistema, docker.pulizia-immagini

Guardalo prima di pulire: spesso la cache di build è la voce più grande.

```bash
docker system df
docker system df -v
```

## Rimuovere contenitori fermi e immagini inutili {#pulizia-immagini}
sintassi: docker container prune · docker image prune [-a]
cosa: `container prune` toglie tutti i contenitori fermi. `image prune` toglie le immagini senza nome (dangling); con `-a` anche quelle che nessun contenitore usa.
cerca: docker prune container image fermi dangling pulire liberare spazio immagini inutilizzate
concetto: container.pulisci
livello: base
prova: fermo
vedi: docker.contenitore-rm, docker.immagine-rimuovi

Docker chiede conferma; l’opzione `-f` la salta, quindi attenzione negli script.

```bash
docker container prune
docker image prune
docker image prune -a
```

## Pulire volumi e reti inutilizzati {#pulizia-volumi}
sintassi: docker volume prune · docker network prune
cosa: `volume prune` rimuove i volumi anonimi inutilizzati, con `-a` anche quelli con nome; `network prune` le reti senza contenitori. Un database in un volume con nome si perde con `-a`.
cerca: docker volume prune network prune volumi inutilizzati reti dati persi database cancellare
livello: medio
prova: fermo
vedi: docker.volume-gestione, docker.pulizia-prune-sistema

Prima di `volume prune` esegui `docker volume ls` e controlla che non ci siano dati che ti servono. L’opzione `-a` richiede Docker 23 o successivo.

```bash
docker volume ls
docker volume prune
docker volume prune -a
docker network prune
```

## Pulizia generale con system prune {#pulizia-prune-sistema}
sintassi: docker system prune [-a] [--volumes]
cosa: Un solo comando che rimuove contenitori fermi, reti non usate, immagini senza nome e cache di build. `-a` toglie tutte le immagini inutilizzate; `--volumes` anche i volumi anonimi.
cerca: docker system prune -a --volumes pulizia generale liberare spazio cache build tutto
concetto: container.pulisci
livello: avanzato
prova: fermo
vedi: docker.pulizia-df, docker.pulizia-volumi

Con `--volumes` perdi i dati rimasti in volumi anonimi, anche di database: aggiungilo solo se vuoi ripartire da zero. Il comando agisce su tutti i progetti del computer, non solo sul tuo.

```bash
docker system prune
docker builder prune
```
