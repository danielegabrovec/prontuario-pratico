---
argomento: errori
titolo: Diagnosticare gli errori
intro: Che cosa controllare quando un’API risponde con un errore: sintomo, causa probabile, rimedio.
---

## Diagnosticare un 400 {#diagnosi-400}
sintassi: 400 Bad Request
cosa: Il server non ha capito la richiesta. Controlla se il JSON è valido (virgole finali, apici singoli), se il `Content-Type` è giusto e se mancano parametri obbligatori.
cerca: 400 bad request json non valido parametro mancante errore diagnosi corpo sintassi
livello: base
vedi: http.stato-400, http.json-corpo, http.rest-errori-problem

Leggi il corpo della risposta: un buon server dice quale campo ha dato problemi.

```http
POST /contatti HTTP/1.1
Content-Type: application/json

{'nome': 'Anna'}

HTTP/1.1 400 Bad Request
{"errore":"JSON non valido alla posizione 1"}
```

## Diagnosticare 401 e 403 {#diagnosi-401-403}
sintassi: 401 Unauthorized · 403 Forbidden
cosa: Con 401 manca un’autenticazione valida: token assente, scaduto, intestazione scritta male. Con 403 sei riconosciuto ma non hai il permesso: controlla ruolo e proprietà della risorsa.
cerca: 401 403 errore token scaduto permessi authorization diagnosi accesso negato
livello: base
vedi: http.stato-401, http.stato-403, http.authorization

Verifica che la riga sia `Authorization: Bearer token`, con la parola `Bearer` e uno spazio.

```http
GET /profilo HTTP/1.1
Authorization: Bearer scaduto

HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer error="invalid_token", error_description="expired"
```

## Diagnosticare 404 e 405 {#diagnosi-404-405}
sintassi: 404 Not Found · 405 Method Not Allowed
cosa: Un 404 viene da un percorso sbagliato (maiuscole, barra finale, prefisso `/v1`) o da un identificatore inesistente. Un 405 dice che il percorso esiste ma il metodo no: leggi `Allow`.
cerca: 404 405 percorso sbagliato metodo non consentito allow route non trovata diagnosi
livello: base
vedi: http.stato-404, http.stato-405, http.options-capacita

Prova lo stesso indirizzo con una GET: se risponde, il problema è il metodo.

```http
POST /contatto HTTP/1.1
HTTP/1.1 404 Not Found

PUT /contatti HTTP/1.1
HTTP/1.1 405 Method Not Allowed
Allow: GET, POST
```

## Diagnosticare 415 e 422 {#diagnosi-415-422}
sintassi: 415 Unsupported Media Type · 422 Unprocessable Content
cosa: 415 indica che il `Content-Type` non è accettato: di solito manca `application/json`. 422 indica che il corpo è leggibile ma un valore non è valido: leggi quale campo.
cerca: 415 422 content-type mancante validazione campi errore json corpo diagnosi
livello: medio
vedi: http.stato-415, http.stato-422, http.content-type

Con curl `-d` senza `-H "Content-Type: application/json"` è la causa più frequente del 415.

```http
POST /contatti HTTP/1.1
Content-Type: text/plain

{"nome":"Anna"}

HTTP/1.1 415 Unsupported Media Type
```

## Diagnosticare un 429 {#diagnosi-429}
sintassi: 429 Too Many Requests
cosa: Hai superato il limite di richieste. Leggi `Retry-After` e le intestazioni sul limite (spesso `RateLimit-*` o `X-RateLimit-*`), poi riduci la frequenza o usa una cache.
cerca: 429 rate limit retry-after backoff limite richieste troppe diagnosi quota
livello: medio
vedi: http.stato-429, http.retry-after

Ritenta con attesa crescente (1 s, 2 s, 4 s): ritentare subito peggiora il blocco.

```http
HTTP/1.1 429 Too Many Requests
Retry-After: 30
RateLimit-Limit: 60
RateLimit-Remaining: 0
```

## Diagnosticare 500, 502, 503 e 504 {#diagnosi-5xx}
sintassi: 500 · 502 · 503 · 504
cosa: Sono errori del server: non puoi correggerli dal client. 500 si legge nel log del server; 502 e 504 dicono che il proxy non raggiunge l’applicazione; 503 indica sovraccarico o manutenzione.
cerca: 500 502 503 504 errore server log proxy nginx applicazione timeout
livello: base
vedi: http.stato-500, http.stato-502, http.stato-503, http.stato-504
ex: pl:http/http-metodi-stati#5

Se 502 compare dopo un rilascio, controlla che l’applicazione sia partita e ascolti sulla porta attesa.

```http
HTTP/1.1 502 Bad Gateway
Server: nginx

HTTP/1.1 503 Service Unavailable
Retry-After: 120
```

## Errori di rete: nessuna risposta {#diagnosi-rete}
sintassi: curl: (6) · (7) · (28) · (35)
cosa: Quando non arriva nessuna risposta curl dà un numero di errore: 6 nome non risolto, 7 connessione rifiutata, 28 tempo scaduto, 35 e 60 problemi di certificato TLS.
cerca: curl errore dns connessione rifiutata timeout certificato tls rete
livello: medio
prova: fermo
vedi: http.curl-verbose, http.curl-tempi, dom.fetch-errore-rete

Server spento o porta sbagliata dà 7; un indirizzo scritto male dà 6.

```bash
curl https://api.exmaple.com/contatti
# curl: (6) Could not resolve host: api.exmaple.com
curl http://127.0.0.1:9/contatti
# curl: (7) Failed to connect to 127.0.0.1 port 9
```

## Il corpo non è JSON: arriva una pagina HTML {#diagnosi-html-non-json}
sintassi: Unexpected token '<', "<!doctype "... is not valid JSON
cosa: L’errore compare quando il codice legge come JSON una risposta HTML: un errore del server, un reindirizzamento al login o un indirizzo sbagliato. Controlla stato e `Content-Type` prima di leggere.
cerca: unexpected token doctype json parse html risposta errore content-type reindirizzamento login position
livello: medio
vedi: http.content-type, dom.fetch-risposta-html, dom.fetch-errori-http

I motori più vecchi scrivono `Unexpected token < in JSON at position 0`; Firefox scrive `JSON.parse: unexpected character at line 1 column 1 of the JSON data`.

```http
GET /api/contatti HTTP/1.1
Accept: application/json

HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8

<!doctype html><title>Accedi</title>
```
