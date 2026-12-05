---
argomento: rest
titolo: Progettare un’API REST
intro: Risorse e indirizzi, codici giusti per ogni operazione, paginazione, filtri, versioni ed errori in JSON.
---

## Risorse e indirizzi: nomi, non verbi {#rest-risorse-url}
sintassi: /risorse/{id}
cosa: Un indirizzo REST indica una cosa (un nome al plurale), e il metodo HTTP dice l’azione. Scrivi `/contatti`, non `/leggiContatti`.
cerca: rest url risorsa endpoint naming plurale percorso design api nomi
livello: base
vedi: http.rest-collezione-singolo, http.rest-crud

Usa minuscole e trattini (`/gruppi-di-lavoro`) e mantieni gli stessi nomi in tutta l’API.

```http
GET    /contatti
GET    /contatti/7
POST   /contatti
GET    /gruppi/famiglia/contatti
```

## Collezione e singolo elemento {#rest-collezione-singolo}
sintassi: /contatti (collezione) · /contatti/7 (elemento)
cosa: La collezione risponde a GET (elenco) e POST (nuovo elemento); l’elemento risponde a GET, PUT, PATCH e DELETE. Il numero in fondo è l’identificatore.
cerca: collezione elemento risorsa singola elenco id identificatore rest coppia indirizzi
livello: base
vedi: http.rest-risorse-url, http.rest-crud

La collezione restituisce un array (anche vuoto, con 200), il singolo elemento un oggetto.

```http
GET /contatti HTTP/1.1

HTTP/1.1 200 OK
Content-Type: application/json

[{"id":1,"nome":"Anna Bianchi"},{"id":2,"nome":"Marco Conti"}]
```

## I codici giusti per ogni operazione CRUD {#rest-crud}
sintassi: GET 200 · POST 201 · PUT/PATCH 200 · DELETE 204
cosa: Leggere dà 200 (o 404), creare dà 201, modificare 200, eliminare 204. Per errori del client usa 400, 401, 403, 404 e 422; per errori del server 500.
cerca: crud codici stato rest operazioni create read update delete risposta corretta
livello: base
vedi: http.stato-201, http.stato-204, http.stato-404

```http
GET    /contatti/7   -> 200 OK  oppure 404 Not Found
POST   /contatti     -> 201 Created + Location
PUT    /contatti/7   -> 200 OK  oppure 404 Not Found
PATCH  /contatti/7   -> 200 OK  oppure 404 Not Found
DELETE /contatti/7   -> 204 No Content
```

## Creare una risorsa: 201 con Location {#rest-crea-201}
sintassi: POST /collezione → 201 Created + Location
cosa: Dopo la POST rispondi 201, metti l’indirizzo nuovo in `Location` e restituisci la risorsa completa con l’`id` assegnato dal server.
cerca: creare risorsa 201 location id assegnato post risposta nuova rest
livello: base
vedi: http.stato-201, http.post-creare, dom.fetch-post-json

Così il client non deve fare una seconda richiesta per sapere l’identificatore.

```http
POST /contatti HTTP/1.1
Content-Type: application/json

{"nome":"Elena Costa","email":"elena@example.com"}

HTTP/1.1 201 Created
Location: /contatti/9
Content-Type: application/json

{"id":9,"nome":"Elena Costa","email":"elena@example.com"}
```

## Modifica parziale con JSON Merge Patch {#rest-patch-merge}
sintassi: PATCH + Content-Type: application/merge-patch+json
cosa: Il corpo è un oggetto con i soli campi da cambiare. I campi assenti restano uguali, un `null` rimuove il campo. È il modo più semplice di fare PATCH.
cerca: patch merge-patch rfc 7396 aggiornamento parziale null rimuovere campo json-patch
livello: medio
vedi: http.patch-modificare, http.put-sostituire

Per modifiche su elenchi o con operazioni precise esiste anche JSON Patch (`application/json-patch+json`).

```http
PATCH /contatti/7 HTTP/1.1
Content-Type: application/merge-patch+json

{"citta":"Torino","telefono":null}
```

## Paginazione con pagina e limite {#rest-paginazione}
sintassi: GET /contatti?pagina=2&limite=20
cosa: Restituisci pochi elementi per volta. Dentro la risposta metti il totale e, se vuoi, i collegamenti in `Link`. Imposta un limite massimo per non farti scaricare tutto.
cerca: paginazione pagination page limit offset totale elenchi link next
livello: base
vedi: http.rest-paginazione-cursore, http.rest-filtri

L’offset rallenta sulle tabelle grandi e dà risultati doppi se i dati cambiano tra due richieste.

```http
GET /contatti?pagina=2&limite=2 HTTP/1.1

HTTP/1.1 200 OK
Link: </contatti?pagina=3&limite=2>; rel="next"

{"totale":8,"pagina":2,"dati":[{"id":3},{"id":4}]}
```

## Paginazione a cursore {#rest-paginazione-cursore}
sintassi: GET /contatti?dopo=cursore&limite=20
cosa: Invece del numero di pagina il client rimanda un cursore, cioè un segnaposto opaco dell’ultimo elemento letto. Resta stabile anche se i dati cambiano.
cerca: cursore cursor paginazione keyset infinite scroll prossimo token elenco
livello: avanzato
vedi: http.rest-paginazione

Il cursore è opaco: il client non deve interpretarlo, solo rimandarlo.

```http
GET /contatti?limite=2 HTTP/1.1

HTTP/1.1 200 OK

{"dati":[{"id":1},{"id":2}],"prossimo":"b2Zmc2V0OjI"}
```

## Filtri e ordinamento nella query {#rest-filtri}
sintassi: GET /contatti?gruppo=Amici&ordina=-nome
cosa: Filtra con parametri che hanno il nome del campo e ordina con un parametro `ordina` (il segno meno indica l’ordine decrescente). Tutto resta nella query di una GET.
cerca: filtri ordinamento query string sort filter ricerca parametri campo ordine
concetto: rete.parametri-query
livello: base
vedi: http.rest-paginazione, dom.fetch-parametri

Valori con spazi o `&` vanno codificati: `q=Anna+Bianchi`, oppure lascia fare alla libreria.

```http
GET /contatti?gruppo=Amici&citta=Roma&ordina=-nome&limite=10 HTTP/1.1
Host: api.example.com
```

## Versionare un’API {#rest-versioni}
sintassi: /v1/contatti · Accept: application/vnd.rubrica.v2+json
cosa: Quando cambi l’API in modo incompatibile, esci con una nuova versione e mantieni la vecchia per un po’. Il modo più diffuso è il prefisso nel percorso.
cerca: versione versioning v1 v2 compatibilità breaking change prefisso accept api
livello: medio
vedi: http.rest-risorse-url, http.stato-307-308, aspnet.ricetta-versioni

Aggiungere un campo non rompe i client: crea una versione nuova solo per rimozioni e cambi di significato.

```http
GET /v1/contatti/7 HTTP/1.1
GET /v2/contatti/7 HTTP/1.1
```

## Errori in JSON: problem details {#rest-errori-problem}
sintassi: Content-Type: application/problem+json
cosa: Il formato standard (RFC 9457) per descrivere un errore: `type`, `title`, `status`, `detail` e `instance`. Puoi aggiungere campi tuoi, per esempio `errori`.
cerca: problem details rfc 9457 rfc 7807 errore json problem+json formato errori api
livello: medio
prova: sintassi
vedi: http.stato-422, http.stato-400, http.diagnosi-400, aspnet.val-problemdetails

Rispondi con lo stesso `status` che metti nel corpo e lo stesso formato per tutti gli errori della tua API. Il `Content-Type` della risposta è `application/problem+json`.

```json
{
  "type": "https://api.example.com/errori/email-non-valida",
  "title": "Dati non validi",
  "status": 422,
  "detail": "L’indirizzo email non ha una chiocciola.",
  "instance": "/contatti",
  "errori": [{ "campo": "email", "messaggio": "Indirizzo non valido" }]
}
```

## Azioni che non sono CRUD {#rest-azioni}
sintassi: POST /risorsa/id/azione
cosa: Per un’operazione che non è creare, leggere, modificare o eliminare, usa una POST su un sottopercorso con un nome per l’azione, oppure modella il risultato come nuova risorsa.
cerca: azione verbo non crud archivia invia rest rpc comando sottorisorsa
livello: medio
vedi: http.rest-risorse-url, http.stato-202

```http
POST /contatti/7/archivia HTTP/1.1

HTTP/1.1 200 OK
Content-Type: application/json

{"id":7,"archiviato":true}
```

## Chiave di idempotenza per le POST {#rest-idempotency-key}
sintassi: Idempotency-Key: valore-unico
cosa: Il client genera un valore unico per ogni operazione e lo manda nell’intestazione. Se ripete la POST dopo un timeout, il server riconosce la chiave e non esegue due volte.
cerca: idempotency-key idempotenza pagamento duplicati retry post doppio ordine
livello: avanzato
vedi: http.metodi-idempotenti, http.stato-409

L’intestazione non fa parte dello standard HTTP di base: è una convenzione adottata da molte API di pagamento.

```http
POST /ordini HTTP/1.1
Idempotency-Key: 7e6f2c1a-4d3b-4a1f-9b0e-2c5d8a7f1e33
Content-Type: application/json

{"contatto":7,"importo":25.00}
```

## Risorse annidate {#rest-annidate}
sintassi: /gruppi/{id}/contatti
cosa: Quando una risorsa appartiene a un’altra, annida l’indirizzo. Limita la profondità a due livelli: oltre, offri l’indirizzo diretto della risorsa.
cerca: annidate nested sottorisorse relazione percorso gerarchia gruppi contatti
livello: medio
vedi: http.rest-collezione-singolo

```http
GET /gruppi/3/contatti HTTP/1.1
GET /contatti/7 HTTP/1.1
```
