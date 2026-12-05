---
argomento: metodi
titolo: Metodi HTTP
intro: GET, POST, PUT, PATCH, DELETE, HEAD e OPTIONS: che cosa chiede ognuno e quali si possono ripetere senza danni.
---

## GET: leggere una risorsa {#get-leggere}
sintassi: GET /percorso HTTP/1.1
cosa: Chiede una rappresentazione della risorsa e non la modifica. Non ha corpo: i filtri vanno nella query dell’indirizzo.
cerca: get leggere richiesta lettura query string recuperare risorsa
concetto: rete.get
livello: base
vedi: http.metodi-sicuri, http.head-intestazioni, dom.fetch-get-json

Una GET può essere memorizzata dalle cache e ripetuta dal browser: non usarla per azioni che cambiano dati.

```http
GET /contatti/7 HTTP/1.1
Host: api.example.com
Accept: application/json

HTTP/1.1 200 OK
Content-Type: application/json

{"id":7,"nome":"Anna Bianchi"}
```

## POST: creare o eseguire un’azione {#post-creare}
sintassi: POST /collezione HTTP/1.1
cosa: Invia dati al server perché li elabori: di solito crea una nuova risorsa nella collezione. Il server sceglie l’identificatore.
cerca: post creare inviare dati nuovo inserimento form submit corpo
concetto: rete.post
livello: base
vedi: http.stato-201, http.metodi-idempotenti, dom.fetch-post-json

Ripetere una POST può creare due risorse uguali: per i pagamenti e gli ordini usa una chiave di idempotenza.

```http
POST /contatti HTTP/1.1
Host: api.example.com
Content-Type: application/json

{"nome":"Marco Conti","email":"marco@example.com"}

HTTP/1.1 201 Created
Location: /contatti/8
```

## PUT: sostituire una risorsa {#put-sostituire}
sintassi: PUT /collezione/id HTTP/1.1
cosa: Sostituisce l’intera risorsa con il corpo inviato; se non esiste può crearla. Il client conosce l’indirizzo finale.
cerca: put sostituire aggiornare completo overwrite replace risorsa intera
livello: base
vedi: http.patch-modificare, http.metodi-idempotenti

I campi che non invii vengono persi: per cambiare un solo campo usa PATCH.

```http
PUT /contatti/7 HTTP/1.1
Host: api.example.com
Content-Type: application/json

{"nome":"Anna Bianchi","email":"anna@example.com","citta":"Roma"}

HTTP/1.1 200 OK
```

## PATCH: modificare solo alcuni campi {#patch-modificare}
sintassi: PATCH /collezione/id HTTP/1.1
cosa: Applica una modifica parziale: nel corpo ci sono solo i campi da cambiare. Con `application/merge-patch+json` un valore `null` cancella il campo.
cerca: patch modifica parziale aggiornare campo merge-patch update
livello: base
vedi: http.put-sostituire, http.rest-patch-merge

```http
PATCH /contatti/7 HTTP/1.1
Host: api.example.com
Content-Type: application/merge-patch+json

{"citta":"Milano"}

HTTP/1.1 200 OK
Content-Type: application/json

{"id":7,"nome":"Anna Bianchi","citta":"Milano"}
```

## DELETE: eliminare una risorsa {#delete-eliminare}
sintassi: DELETE /collezione/id HTTP/1.1
cosa: Chiede di rimuovere la risorsa. Se ha successo il server risponde 204 senza corpo, oppure 200 con un messaggio.
cerca: delete eliminare cancellare rimuovere risorsa remove
livello: base
vedi: http.stato-204, http.stato-404

Ripetere una DELETE è sicuro per i dati, ma la seconda volta il server può rispondere 404.

```http
DELETE /contatti/7 HTTP/1.1
Host: api.example.com

HTTP/1.1 204 No Content
```

## HEAD: leggere solo le intestazioni {#head-intestazioni}
sintassi: HEAD /percorso HTTP/1.1
cosa: Come GET, ma la risposta non ha corpo: serve a controllare esistenza, dimensione (`Content-Length`) o data di modifica senza scaricare il file.
cerca: head intestazioni controllare esistenza dimensione file senza corpo
livello: base
vedi: http.get-leggere, http.curl-includi

```http
HEAD /documenti/guida.pdf HTTP/1.1
Host: www.example.com

HTTP/1.1 200 OK
Content-Type: application/pdf
Content-Length: 482113
Last-Modified: Wed, 02 Dec 2026 09:30:00 GMT
```

## OPTIONS: chiedere che cosa è permesso {#options-capacita}
sintassi: OPTIONS /percorso HTTP/1.1
cosa: Chiede quali metodi accetta un indirizzo; la risposta li elenca in `Allow`. Il browser lo usa anche per il preflight CORS.
cerca: options allow metodi consentiti preflight capacità
livello: medio
vedi: http.cors-preflight, http.stato-405

```http
OPTIONS /contatti HTTP/1.1
Host: api.example.com

HTTP/1.1 204 No Content
Allow: GET, POST, OPTIONS
```

## Metodi sicuri {#metodi-sicuri}
sintassi: sicuri: GET, HEAD, OPTIONS
cosa: Un metodo è sicuro se il client non chiede di modificare lo stato del server. GET, HEAD e OPTIONS lo sono; POST, PUT, PATCH e DELETE no.
cerca: safe sicuro lettura effetti collaterali cache prefetch metodo
livello: medio
vedi: http.metodi-idempotenti, http.get-leggere
ex: pl:http/http-metodi-stati#1

Sicuro non vuol dire che il server non scriva nulla: un log o un contatore di visite è accettabile. Conta quello che il client chiede.

```http
GET /contatti HTTP/1.1
HEAD /contatti HTTP/1.1
OPTIONS /contatti HTTP/1.1
```

## Metodi idempotenti {#metodi-idempotenti}
sintassi: idempotenti: GET, HEAD, OPTIONS, PUT, DELETE
cosa: Un metodo è idempotente se ripeterlo dà lo stesso stato finale di una volta sola. È la regola per decidere se ritentare dopo un timeout: POST e PATCH in generale no.
cerca: idempotenza idempotent retry ripetere timeout tentativi sicurezza metodo
livello: medio
vedi: http.metodi-sicuri, http.rest-idempotency-key
ex: pl:http/http-metodi-stati#2

Stesso stato finale non significa stessa risposta: la seconda DELETE può dare 404 invece di 204.

```http
PUT /contatti/7 HTTP/1.1
PUT /contatti/7 HTTP/1.1
```
