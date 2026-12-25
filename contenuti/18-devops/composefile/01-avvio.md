---
argomento: avvio
titolo: Servizi locali
intro: File compose.yaml in una cartella di prova con Docker Compose.
---

## Validare un servizio Compose {#esempio}
sintassi: docker compose config --quiet
cosa: Descrivi un servizio web e limita la porta pubblicata all’interfaccia locale.
cerca: Docker Compose Validare un servizio Compose Servizi locali
livello: base

Esegui docker compose config --quiet. Un codice di uscita zero conferma la validità della configurazione, senza avviare contenitori.

```yaml
services:
  web:
    image: nginx:alpine
    ports:
      - "127.0.0.1:8080:80"
```
