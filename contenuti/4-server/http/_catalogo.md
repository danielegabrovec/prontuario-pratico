---
catalogo: http
titolo: HTTP e REST
descrizione: Il protocollo del web: metodi, codici di stato, intestazioni, formati, cache, CORS e le regole per progettare un’API REST.
---

## Scheda

| Voce | Valore |
|---|---|
| Che cos’è | protocollo di richiesta e risposta tra client e server |
| Versioni in uso | HTTP/1.1, HTTP/2, HTTP/3 (stessa semantica) |
| Porte predefinite | 80 (HTTP), 443 (HTTPS) |
| Forma di una richiesta | metodo, percorso, intestazioni, corpo facoltativo |
| Forma di una risposta | codice di stato, intestazioni, corpo facoltativo |
| Provare a mano | `curl -i https://api.example.com/contatti` |
| Formato dei dati più comune | JSON (`application/json`) |
| Prova degli esempi | da documentazione: nessun server reale |

## Fonti

- [Semantica di HTTP (RFC 9110)](https://www.rfc-editor.org/rfc/rfc9110)
- [Cache HTTP (RFC 9111)](https://www.rfc-editor.org/rfc/rfc9111)
- [Problem Details per le API HTTP (RFC 9457)](https://www.rfc-editor.org/rfc/rfc9457)
- [Guida HTTP di MDN](https://developer.mozilla.org/it/docs/Web/HTTP)
- [Manuale di curl](https://curl.se/docs/manpage.html)
