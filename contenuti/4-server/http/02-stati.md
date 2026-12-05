---
argomento: stati
titolo: Codici di stato
intro: Le risposte che servono davvero, gruppo per gruppo (2xx, 3xx, 4xx, 5xx), con quando usarle.
---

## Le cinque classi dei codici di stato {#classi-stato}
sintassi: 1xx · 2xx · 3xx · 4xx · 5xx
cosa: La prima cifra dice l’esito: 2xx riuscita, 3xx spostamento, 4xx errore del client, 5xx errore del server. Il client deve gestire la classe, anche per codici che non conosce.
cerca: status code classi 2xx 3xx 4xx 5xx codici http errori significato
concetto: rete.stato
livello: base
vedi: http.stato-200, http.stato-400, http.stato-500, dom.fetch-errori-http

Un codice sconosciuto si tratta come il primo della sua classe: 299 come 200, 499 come 400.

```http
HTTP/1.1 200 OK
HTTP/1.1 301 Moved Permanently
HTTP/1.1 404 Not Found
HTTP/1.1 503 Service Unavailable
```

## 200 OK: la richiesta è riuscita {#stato-200}
sintassi: HTTP/1.1 200 OK
cosa: Risposta di successo generica. Con GET il corpo contiene la risorsa; con POST o PUT descrive il risultato dell’azione.
cerca: 200 ok successo risposta corpo riuscita
livello: base
vedi: http.stato-201, http.stato-204

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":7,"nome":"Anna Bianchi"}
```

## 201 Created: risorsa creata {#stato-201}
sintassi: HTTP/1.1 201 Created
cosa: Dopo una POST riuscita che ha creato una risorsa. Metti l’indirizzo della nuova risorsa in `Location` e, se serve, la risorsa nel corpo.
cerca: 201 created creata location nuova risorsa post
livello: base
vedi: http.post-creare, http.rest-crea-201
ex: pl:http/http-metodi-stati#3

```http
HTTP/1.1 201 Created
Location: /contatti/8
Content-Type: application/json

{"id":8,"nome":"Marco Conti"}
```

## 202 Accepted: preso in carico, non finito {#stato-202}
sintassi: HTTP/1.1 202 Accepted
cosa: Il server ha accettato la richiesta ma il lavoro continua in coda. Indica dove controllare l’avanzamento.
cerca: 202 accepted asincrono coda lavoro in background polling
livello: medio
vedi: http.stato-200

```http
HTTP/1.1 202 Accepted
Location: /esportazioni/55
Retry-After: 5

{"stato":"in corso"}
```

## 204 No Content: riuscito, nessun corpo {#stato-204}
sintassi: HTTP/1.1 204 No Content
cosa: L’operazione è riuscita e non c’è niente da restituire. È la risposta tipica di DELETE e di molti PUT.
cerca: 204 no content vuoto senza corpo delete risposta vuota
livello: base
vedi: http.delete-eliminare, http.stato-200

Non chiamare `risposta.json()` su un 204: il corpo è vuoto e il parsing fallisce.

```http
HTTP/1.1 204 No Content
```

## 206 Partial Content: una parte del file {#stato-206}
sintassi: HTTP/1.1 206 Partial Content
cosa: Risposta a una richiesta con `Range`: contiene solo i byte chiesti. Serve per riprendere un download o saltare in un video.
cerca: 206 partial content range byte download ripresa video streaming
livello: avanzato
vedi: http.cache-last-modified

Il server può ignorare `Range` e rispondere 200 con il file intero: controlla `Content-Range`.

```http
GET /video.mp4 HTTP/1.1
Range: bytes=0-99

HTTP/1.1 206 Partial Content
Content-Range: bytes 0-99/20480
Content-Length: 100
```

## 301 Moved Permanently: spostato per sempre {#stato-301}
sintassi: HTTP/1.1 301 Moved Permanently
cosa: La risorsa ha un nuovo indirizzo definitivo, indicato in `Location`. Browser e motori di ricerca aggiornano i collegamenti.
cerca: 301 redirect permanente spostato nuovo indirizzo seo location
livello: base
vedi: http.stato-307-308, http.stato-302

I browser possono trasformare una POST in GET dopo un 301: per mantenere il metodo usa 308.

```http
GET /vecchia-rubrica HTTP/1.1

HTTP/1.1 301 Moved Permanently
Location: https://www.example.com/rubrica
```

## 302 Found: spostamento temporaneo {#stato-302}
sintassi: HTTP/1.1 302 Found
cosa: Per ora la risorsa sta a un altro indirizzo (`Location`), ma il client deve continuare a usare quello originale.
cerca: 302 found redirect temporaneo location login reindirizzamento
livello: base
vedi: http.stato-301, http.stato-303, http.stato-307-308

```http
HTTP/1.1 302 Found
Location: /accedi?da=/contatti
```

## 303 See Other: dopo una POST vai a leggere {#stato-303}
sintassi: HTTP/1.1 303 See Other
cosa: Dice al client di continuare con una GET su un altro indirizzo. Si usa dopo l’invio di un modulo, per evitare un secondo invio se l’utente ricarica la pagina.
cerca: 303 see other post redirect get prg invio modulo ricarica
livello: medio
vedi: http.stato-302

```http
POST /contatti HTTP/1.1

HTTP/1.1 303 See Other
Location: /contatti/8
```

## 304 Not Modified: usa la copia che hai {#stato-304}
sintassi: HTTP/1.1 304 Not Modified
cosa: Risposta a una richiesta condizionale (`If-None-Match`, `If-Modified-Since`): la risorsa non è cambiata, il client riusa la copia in cache. Non ha corpo.
cerca: 304 not modified cache condizionale if-none-match etag risparmio banda
livello: medio
vedi: http.cache-validazione-304, http.etag-if-none-match

```http
GET /contatti HTTP/1.1
If-None-Match: "v42"

HTTP/1.1 304 Not Modified
ETag: "v42"
```

## 307 e 308: redirect che mantengono il metodo {#stato-307-308}
sintassi: HTTP/1.1 307 Temporary Redirect · 308 Permanent Redirect
cosa: Come 302 e 301, ma il client deve ripetere la stessa richiesta con lo stesso metodo e lo stesso corpo. Usali per spostare un’API che riceve POST.
cerca: 307 308 redirect temporary permanent metodo invariato api spostata
livello: medio
vedi: http.stato-301, http.stato-302

```http
POST /v1/contatti HTTP/1.1

HTTP/1.1 308 Permanent Redirect
Location: /v2/contatti
```

## 400 Bad Request: richiesta malformata {#stato-400}
sintassi: HTTP/1.1 400 Bad Request
cosa: Il server non capisce la richiesta: JSON rotto, parametro mancante o di tipo sbagliato. Nel corpo spiega che cosa correggere.
cerca: 400 bad request richiesta errata json non valido parametro mancante
livello: base
vedi: http.stato-422, http.diagnosi-400, http.rest-errori-problem
ex: pl:http/http-metodi-stati#4

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"errore":"Il corpo non è un JSON valido"}
```

## 401 Unauthorized: serve l’autenticazione {#stato-401}
sintassi: HTTP/1.1 401 Unauthorized
cosa: Mancano credenziali valide (token assente, scaduto o sbagliato). Il nome è ingannevole: parla di autenticazione, non di permessi. Aggiungi `WWW-Authenticate`.
cerca: 401 unauthorized non autenticato token scaduto www-authenticate login
livello: base
vedi: http.stato-403, http.diagnosi-401-403, http.auth-bearer
ex: pl:http/http-metodi-stati#4

```http
HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer realm="api"
Content-Type: application/json

{"errore":"Token scaduto"}
```

## 403 Forbidden: sei noto ma non puoi {#stato-403}
sintassi: HTTP/1.1 403 Forbidden
cosa: Il server sa chi sei e rifiuta comunque: non hai il permesso per quella risorsa. Rifare il login non cambia l’esito.
cerca: 403 forbidden permesso negato ruolo autorizzazione accesso vietato
livello: base
vedi: http.stato-401, http.diagnosi-401-403

Per nascondere che una risorsa esiste, alcuni server rispondono 404 al posto di 403.

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"errore":"Solo il proprietario può modificare il contatto"}
```

## 404 Not Found: risorsa non trovata {#stato-404}
sintassi: HTTP/1.1 404 Not Found
cosa: L’indirizzo non corrisponde a nessuna risorsa. Lo stesso codice vale per un percorso sbagliato e per un identificatore inesistente.
cerca: 404 not found non trovato percorso sbagliato risorsa inesistente
livello: base
vedi: http.stato-410, http.diagnosi-404-405

```http
GET /contatti/999 HTTP/1.1

HTTP/1.1 404 Not Found
Content-Type: application/json

{"errore":"Contatto 999 inesistente"}
```

## 405 Method Not Allowed: metodo non previsto {#stato-405}
sintassi: HTTP/1.1 405 Method Not Allowed
cosa: L’indirizzo esiste ma non accetta quel metodo. La risposta deve elencare quelli ammessi in `Allow`.
cerca: 405 method not allowed metodo non consentito allow errore
livello: base
vedi: http.options-capacita, http.diagnosi-404-405

```http
DELETE /contatti HTTP/1.1

HTTP/1.1 405 Method Not Allowed
Allow: GET, POST
```

## 409 Conflict: in conflitto con lo stato attuale {#stato-409}
sintassi: HTTP/1.1 409 Conflict
cosa: La richiesta è corretta ma non si può eseguire per lo stato della risorsa: email già registrata, versione superata, modifica concorrente.
cerca: 409 conflict duplicato email già esistente concorrenza versione
livello: medio
vedi: http.stato-422

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"errore":"L’email anna@example.com esiste già"}
```

## 410 Gone: eliminata per sempre {#stato-410}
sintassi: HTTP/1.1 410 Gone
cosa: Come 404, ma dice che la risorsa è esistita ed è stata rimossa di proposito. I motori di ricerca tolgono la pagina dall’indice più in fretta.
cerca: 410 gone rimossa definitivamente eliminata pagina cancellata seo
livello: avanzato
vedi: http.stato-404

```http
HTTP/1.1 410 Gone
```

## 413 Content Too Large: corpo troppo grande {#stato-413}
sintassi: HTTP/1.1 413 Content Too Large
cosa: Il corpo della richiesta supera il limite del server: un upload troppo pesante o un JSON enorme. Il server può chiudere la connessione dopo la risposta.
cerca: 413 payload too large request entity too large limite dimensione upload client_max_body_size
livello: medio
vedi: http.stato-400, http.corpo-multipart, axum.ricetta-limite-corpo

Fino alla RFC 9110 il nome era «Payload Too Large» (e prima «Request Entity Too Large»): il numero non è cambiato.

```http
POST /foto HTTP/1.1
Content-Length: 52428800

HTTP/1.1 413 Content Too Large
Connection: close
```

## 415 Unsupported Media Type: formato rifiutato {#stato-415}
sintassi: HTTP/1.1 415 Unsupported Media Type
cosa: Il `Content-Type` della richiesta non è tra quelli che il server sa leggere: per esempio invii testo semplice a un endpoint che vuole JSON.
cerca: 415 unsupported media type content-type sbagliato json formato corpo
livello: medio
vedi: http.content-type, http.diagnosi-415-422

```http
HTTP/1.1 415 Unsupported Media Type
Accept-Post: application/json
```

## 422 Unprocessable Content: dati non validi {#stato-422}
sintassi: HTTP/1.1 422 Unprocessable Content
cosa: Il JSON è scritto bene ma i valori non passano la validazione: email senza chiocciola, età negativa. Elenca i campi sbagliati nel corpo.
cerca: 422 unprocessable validazione campi errori form dati non validi
livello: base
vedi: http.stato-400, http.diagnosi-415-422, http.rest-errori-problem

Molte API usano 400 per tutto; 422 distingue l’errore di sintassi da quello di significato.

```http
HTTP/1.1 422 Unprocessable Content
Content-Type: application/json

{"errori":[{"campo":"email","messaggio":"Indirizzo non valido"}]}
```

## 429 Too Many Requests: troppe richieste {#stato-429}
sintassi: HTTP/1.1 429 Too Many Requests
cosa: Hai superato il limite di richieste per periodo (rate limit). `Retry-After` dice dopo quanti secondi riprovare.
cerca: 429 too many requests rate limit limite richieste retry-after throttling
livello: base
vedi: http.retry-after, http.diagnosi-429
ex: pl:http/http-metodi-stati#5

```http
HTTP/1.1 429 Too Many Requests
Retry-After: 30
Content-Type: application/json

{"errore":"Limite di 60 richieste al minuto superato"}
```

## 500 Internal Server Error: errore del server {#stato-500}
sintassi: HTTP/1.1 500 Internal Server Error
cosa: Il server ha avuto un problema imprevisto, di solito un’eccezione non gestita. Il client non può correggerlo: i dettagli sono nel log del server.
cerca: 500 internal server error eccezione crash bug log server errore interno
livello: base
vedi: http.diagnosi-5xx, http.stato-503

Non mostrare mai lo stack trace al client: contiene dettagli utili a un attaccante.

```http
HTTP/1.1 500 Internal Server Error
Content-Type: application/json

{"errore":"Errore interno","riferimento":"a1b2c3"}
```

## 502 Bad Gateway: il proxy non ha risposta {#stato-502}
sintassi: HTTP/1.1 502 Bad Gateway
cosa: Un proxy o un gateway (Nginx, un load balancer) ha ricevuto una risposta non valida dal server dietro di sé, spesso perché l’applicazione è spenta o si è bloccata.
cerca: 502 bad gateway nginx proxy load balancer applicazione spenta upstream
livello: medio
vedi: http.stato-504, http.diagnosi-5xx

```http
HTTP/1.1 502 Bad Gateway
Server: nginx
```

## 503 Service Unavailable: servizio non disponibile {#stato-503}
sintassi: HTTP/1.1 503 Service Unavailable
cosa: Il server non può rispondere ora: è sovraccarico o in manutenzione. Con `Retry-After` indichi quando riprovare.
cerca: 503 service unavailable manutenzione sovraccarico retry-after downtime
livello: base
vedi: http.retry-after, http.diagnosi-5xx
ex: pl:http/http-metodi-stati#5

```http
HTTP/1.1 503 Service Unavailable
Retry-After: 120
Content-Type: application/json

{"errore":"Manutenzione in corso"}
```

## 504 Gateway Timeout: server a monte lento {#stato-504}
sintassi: HTTP/1.1 504 Gateway Timeout
cosa: Il proxy ha aspettato troppo la risposta del server a monte e ha rinunciato. Il lavoro può essere ancora in corso: controlla prima di ripetere una POST.
cerca: 504 gateway timeout proxy lento timeout upstream nginx richiesta lunga
livello: medio
vedi: http.stato-502, http.diagnosi-5xx

```http
HTTP/1.1 504 Gateway Timeout
Server: nginx
```
