---
catalogo: docker
titolo: Docker
descrizione: Piattaforma per impacchettare un programma con tutto ciò che gli serve in un’immagine e avviarlo identico su qualsiasi computer.
---

## Scheda

| Voce | Valore |
|---|---|
| Che cos’è | contenitori (container) avviati da immagini |
| File principali | `Dockerfile`, `compose.yaml`, `.dockerignore` |
| Costruire un’immagine | `docker build -t nome:tag .` |
| Avviare un contenitore | `docker run -d -p 8080:80 nome:tag` |
| Più servizi insieme | `docker compose up -d` |
| Registro predefinito | Docker Hub (`docker.io`) |
| Piattaforme | Linux, Windows e macOS (con Docker Desktop) |
| Prova degli esempi | da documentazione: Docker non è usato per verificarli |

## Fonti

- [Documentazione di Docker](https://docs.docker.com/)
- [Riferimento della riga di comando](https://docs.docker.com/reference/cli/docker/)
- [Riferimento del Dockerfile](https://docs.docker.com/reference/dockerfile/)
- [Riferimento di Compose](https://docs.docker.com/reference/compose-file/)
- [Docker Hub](https://hub.docker.com/)
