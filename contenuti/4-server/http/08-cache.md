---
argomento: cache
titolo: Cache HTTP
intro: Cache-Control, ETag, Last-Modified e il codice 304: far riusare le risposte e rivalidarle.
---

## Cache-Control: max-age e public/private {#cache-control-max-age}
sintassi: Cache-Control: public, max-age=secondi
cosa: `max-age` dice per quanti secondi la risposta è fresca e si può riusare senza chiedere al server. `public` ammette le cache condivise, `private` solo quella del browser.
cerca: cache-control max-age public private cache durata fresca secondi riutilizzo
livello: base
vedi: http.cache-no-store, http.cache-risorse-versionate
ex: pl:http/http-ref-trasferimenti-cache#7

Le risposte con dati personali vanno marcate `private`, altrimenti un proxy può servirle a un altro utente.

```http
HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: private, max-age=60

{"id":7,"nome":"Anna Bianchi"}
```

## no-store contro no-cache {#cache-no-store}
sintassi: Cache-Control: no-store · no-cache
cosa: `no-store` vieta di memorizzare la risposta. `no-cache` permette di memorizzarla ma obbliga a rivalidarla con il server prima di ogni riuso. Il nome inganna.
cerca: no-store no-cache cache vietare memorizzare rivalidare dati sensibili must-revalidate
livello: medio
vedi: http.cache-control-max-age, http.cache-validazione-304

Per pagine con dati bancari o sanitari usa `no-store`; per contenuti che cambiano spesso usa `no-cache` con un ETag.

```http
HTTP/1.1 200 OK
Cache-Control: no-store
```

## Rivalidare con ETag e ricevere 304 {#cache-validazione-304}
sintassi: If-None-Match: "etag" → 304 Not Modified
cosa: Quando la copia scade il client chiede al server se è ancora valida mandando l’ETag. Se sì, risposta 304 senza corpo e il client riusa la copia: risparmi banda.
cerca: validazione condizionale etag if-none-match 304 rivalidare copia cache scaduta
livello: medio
vedi: http.etag-if-none-match, http.stato-304
ex: pl:http/http-ref-trasferimenti-cache#6

Nella 304 ripeti `ETag` e `Cache-Control`: il client aggiorna la freschezza della copia.

```http
GET /contatti HTTP/1.1
If-None-Match: "v42"

HTTP/1.1 304 Not Modified
ETag: "v42"
Cache-Control: max-age=60
```

## Last-Modified e If-Modified-Since {#cache-last-modified}
sintassi: Last-Modified: data · If-Modified-Since: data
cosa: Alternativa a ETag basata sulla data: il server dichiara quando la risorsa è cambiata, il client la rimanda e riceve 304 se non c’è nulla di nuovo.
cerca: last-modified if-modified-since data modifica cache condizionale file statici 304
livello: medio
vedi: http.cache-validazione-304, http.head-intestazioni

La data ha precisione di un secondo: per risorse che cambiano più spesso usa ETag.

```http
GET /logo.png HTTP/1.1
If-Modified-Since: Wed, 02 Dec 2026 09:30:00 GMT

HTTP/1.1 304 Not Modified
Last-Modified: Wed, 02 Dec 2026 09:30:00 GMT
```

## File con nome versionato: immutable {#cache-risorse-versionate}
sintassi: Cache-Control: public, max-age=31536000, immutable
cosa: Se il nome del file cambia a ogni versione (`app.3f9a1c.js`) puoi farlo memorizzare per un anno e dire che non cambierà mai. Il browser non lo rivalida.
cerca: immutable file versionati hash nome bundle asset un anno cache lunga
livello: avanzato
vedi: http.cache-control-max-age

L’HTML che li richiama deve restare con cache breve, altrimenti i lettori non vedranno le versioni nuove.

```http
GET /assets/app.3f9a1c.js HTTP/1.1

HTTP/1.1 200 OK
Cache-Control: public, max-age=31536000, immutable
```

## Vary: una cache per ogni variante {#cache-vary}
sintassi: Vary: Intestazione, Intestazione
cosa: Elenca le intestazioni della richiesta che cambiano la risposta. La cache salva una copia per ogni valore, per esempio per ogni lingua o compressione.
cerca: vary cache varianti accept-encoding accept-language origin proxy cdn
livello: avanzato
vedi: http.corpo-compressione, http.cors-allow-origin

Senza `Vary` una cache può dare a un utente la versione compressa o in lingua sbagliata di un altro.

```http
HTTP/1.1 200 OK
Content-Language: it
Vary: Accept-Language, Accept-Encoding
Cache-Control: public, max-age=300
```
