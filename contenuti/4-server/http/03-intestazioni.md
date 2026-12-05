---
argomento: intestazioni
titolo: Intestazioni HTTP
intro: Le intestazioni che usi ogni giorno: tipo del contenuto, autenticazione, cookie, indirizzi e validazione.
---

## Content-Type: dire che cos’è il corpo {#content-type}
sintassi: Content-Type: tipo/sottotipo; charset=utf-8
cosa: Descrive il formato del corpo, in richiesta e in risposta. Senza quello giusto il server non sa come leggere i dati che invii.
cerca: content-type mime media type application/json charset corpo formato
livello: base
vedi: http.accept, http.json-corpo, http.diagnosi-415-422, dom.fetch-intestazioni
ex: pl:http/http-header-autenticazione#2

Dichiararlo non trasforma il testo in JSON valido: se il corpo è sbagliato, il server risponde comunque 400.

```http
POST /contatti HTTP/1.1
Host: api.example.com
Content-Type: application/json; charset=utf-8

{"nome":"Giulia Amato"}
```

## Accept: scegliere il formato della risposta {#accept}
sintassi: Accept: tipo/sottotipo, tipo/sottotipo;q=0.8
cosa: Il client elenca i formati che sa leggere, in ordine di preferenza (`q` da 0 a 1). Il server sceglie e dichiara la scelta in `Content-Type`.
cerca: accept negoziazione contenuto formato risposta q json xml preferenza
livello: base
vedi: http.content-type, http.accept-language
ex: pl:http/http-header-autenticazione#1

Se il server non può rispettare `Accept` può rispondere 406 Not Acceptable.

```http
GET /contatti HTTP/1.1
Host: api.example.com
Accept: application/json, text/csv;q=0.5
```

## Accept-Language: scegliere la lingua {#accept-language}
sintassi: Accept-Language: it-IT, it;q=0.9, en;q=0.5
cosa: Indica le lingue preferite dell’utente. Il server risponde nella migliore disponibile e dichiara la lingua scelta con `Content-Language`.
cerca: accept-language lingua localizzazione i18n content-language traduzione
livello: medio
vedi: http.accept

```http
GET /benvenuto HTTP/1.1
Host: www.example.com
Accept-Language: it-IT, it;q=0.9, en;q=0.5

HTTP/1.1 200 OK
Content-Language: it
```

## Authorization: inviare le credenziali {#authorization}
sintassi: Authorization: schema credenziali
cosa: Porta le credenziali della richiesta. Lo schema dice come leggerle: `Basic` per utente e password, `Bearer` per un token.
cerca: authorization credenziali schema basic bearer token intestazione accesso
concetto: rete.autenticazione
livello: base
vedi: http.auth-basic, http.auth-bearer, dom.fetch-bearer
ex: pl:http/http-header-autenticazione#3

Un’API pubblica su HTTP in chiaro espone le credenziali a chiunque ascolti la rete: usa sempre HTTPS.

```http
GET /profilo HTTP/1.1
Host: api.example.com
Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiI3In0.firma
```

## Set-Cookie: far salvare un cookie al browser {#set-cookie}
sintassi: Set-Cookie: nome=valore; Attributo; Attributo=valore
cosa: Il server chiede al browser di memorizzare un cookie. Il browser lo rimanda a ogni richiesta successiva alle stesse condizioni.
cerca: set-cookie cookie sessione salvare browser risposta header memorizzare
livello: base
vedi: http.cookie, http.attributi-cookie, http.auth-sessione

Per più cookie usa più righe `Set-Cookie`: non si possono unire con la virgola.

```http
HTTP/1.1 200 OK
Set-Cookie: sessione=a8f3k2; Path=/; HttpOnly; Secure; SameSite=Lax
Set-Cookie: tema=scuro; Max-Age=31536000
```

## Attributi dei cookie: Secure, HttpOnly, SameSite {#attributi-cookie}
sintassi: Set-Cookie: nome=valore; Secure; HttpOnly; SameSite=Lax; Max-Age=3600; Path=/
cosa: `Secure` solo su HTTPS; `HttpOnly` nascosto a JavaScript; `SameSite` limita l’invio tra siti; `Max-Age` ne fissa la durata; `Path` e `Domain` ne limitano l’ambito.
cerca: cookie secure httponly samesite max-age expires path domain sicurezza csrf xss
livello: medio
vedi: http.set-cookie, http.auth-sessione

Per i cookie di sessione usa sempre `HttpOnly` e `Secure`: chi inietta uno script non può leggerli.

```http
Set-Cookie: sessione=a8f3k2; Path=/; Max-Age=3600; Secure; HttpOnly; SameSite=Strict
```

## Cookie: rimandare i cookie al server {#cookie}
sintassi: Cookie: nome=valore; nome=valore
cosa: Il browser aggiunge questa intestazione alle richieste verso il sito che ha impostato i cookie. Contiene solo coppie nome e valore, senza attributi.
cerca: cookie invio richiesta sessione header credentials browser coppie
livello: base
vedi: http.set-cookie, http.cors-credenziali
ex: pl:http/http-header-autenticazione#5

Non copiare un cookie di sessione reale in un log o in un esempio pubblico: chi lo ha può impersonarti.

```http
GET /contatti HTTP/1.1
Host: www.example.com
Cookie: sessione=a8f3k2; tema=scuro
```

## Location: dove si trova la risorsa {#location}
sintassi: Location: /percorso oppure https://dominio/percorso
cosa: Con 201 indica l’indirizzo della risorsa creata; con 301, 302, 303, 307 e 308 indica dove andare. Il percorso può essere relativo.
cerca: location redirect reindirizzamento nuova risorsa creata indirizzo header
livello: base
vedi: http.stato-201, http.stato-301

```http
HTTP/1.1 201 Created
Location: /contatti/9
```

## User-Agent: chi sta facendo la richiesta {#user-agent}
sintassi: User-Agent: programma/versione
cosa: Identifica il client (browser, curl, la tua app). Serve ai log e alle statistiche; i server non devono fidarsene per la sicurezza, perché si falsifica.
cerca: user-agent client browser curl identificare bot log header
livello: medio
vedi: http.curl-intestazioni

Se scrivi un client per un’API pubblica, dai un nome riconoscibile e un contatto: aiuta chi gestisce il server.

```http
GET /contatti HTTP/1.1
Host: api.example.com
User-Agent: rubrica-client/1.2 (assistenza@example.com)
```

## Content-Length: quanti byte ha il corpo {#content-length}
sintassi: Content-Length: numero-di-byte
cosa: Dice la lunghezza del corpo in byte, non in caratteri. Un testo con lettere accentate in UTF-8 pesa più dei suoi caratteri. Senza, il corpo può viaggiare con `Transfer-Encoding: chunked`.
cerca: content-length lunghezza byte corpo dimensione chunked transfer-encoding
livello: medio
vedi: http.head-intestazioni, http.corpo-streaming

Non impostarlo a mano: librerie e framework lo calcolano; un valore sbagliato tronca o blocca la risposta.

```http
HTTP/1.1 200 OK
Content-Type: text/plain; charset=utf-8
Content-Length: 6

città
```

## ETag e If-None-Match: riconoscere una versione {#etag-if-none-match}
sintassi: ETag: "versione" · If-None-Match: "versione"
cosa: `ETag` è l’etichetta di una versione della risorsa. Il client la rimanda in `If-None-Match`: se non è cambiata, il server risponde 304 senza corpo.
cerca: etag if-none-match versione validazione cache 304 hash condizionale
livello: medio
vedi: http.cache-validazione-304, http.stato-304
ex: pl:http/http-ref-trasferimenti-cache#5

Un ETag debole (`W/"v42"`) dice solo che il contenuto è equivalente, non identico byte per byte.

```http
HTTP/1.1 200 OK
ETag: "v42"

GET /contatti HTTP/1.1
If-None-Match: "v42"
```

## Content-Disposition: scaricare o mostrare {#content-disposition}
sintassi: Content-Disposition: attachment; filename="nome.ext"
cosa: Con `attachment` il browser salva il file invece di aprirlo; `filename` propone il nome. Con `inline` lo mostra nella pagina.
cerca: content-disposition attachment filename download scaricare file nome inline
livello: medio
vedi: http.corpo-multipart, dom.fetch-blob

```http
HTTP/1.1 200 OK
Content-Type: text/csv; charset=utf-8
Content-Disposition: attachment; filename="rubrica.csv"
```

## Retry-After: quando riprovare {#retry-after}
sintassi: Retry-After: secondi oppure data
cosa: Accompagna 429, 503 e alcuni 3xx: dice per quanti secondi (o fino a quale data) il client deve aspettare prima di riprovare.
cerca: retry-after attesa riprovare rate limit backoff 429 503 secondi
livello: medio
vedi: http.stato-429, http.stato-503

Un client educato rispetta il valore e usa un’attesa crescente se gli errori continuano.

```http
HTTP/1.1 429 Too Many Requests
Retry-After: 30
```

## Host: quale sito vuoi {#host}
sintassi: Host: dominio:porta
cosa: Obbligatoria in HTTP/1.1: dice a quale sito è rivolta la richiesta, perché un solo server può ospitarne molti. Il client la imposta da solo a partire dall’indirizzo.
cerca: host dominio virtual host server nome sito porta intestazione
livello: medio
vedi: http.get-leggere

```http
GET /contatti HTTP/1.1
Host: api.example.com
```
