---
argomento: corpo-formati
titolo: Corpo e formati dei dati
intro: Come viaggiano i dati nel corpo: JSON, moduli, file, testo, flussi e compressione.
---

## Corpo JSON {#json-corpo}
sintassi: Content-Type: application/json
cosa: Il formato più comune per le API. Chiavi e testi tra virgolette doppie, niente virgola finale, niente commenti. Invialo con `Content-Type: application/json`.
cerca: json corpo body application/json oggetto api invio dati serializzare
livello: base
prova: sintassi
vedi: http.content-type, http.post-creare, dom.fetch-post-json, node.server-json-entrata

Il JSON non ha un tipo per le date: scrivile come testo ISO 8601, per esempio `2026-12-05T10:30:00Z`.

```json
{
  "nome": "Luca Ferri",
  "email": "luca@example.com",
  "gruppi": ["Amici", "Lavoro"],
  "attivo": true
}
```

## Corpo di un modulo: form urlencoded {#corpo-form}
sintassi: Content-Type: application/x-www-form-urlencoded
cosa: Coppie `nome=valore` unite da `&`, con spazi e simboli codificati in percentuale. È il formato di un form HTML senza file.
cerca: x-www-form-urlencoded form modulo coppie nome valore codifica percentuale post html
livello: base
vedi: http.corpo-multipart, http.curl-corpo, dom.fetch-form-data

Lo spazio diventa `+` e `@` diventa `%40`: lascia la codifica alla libreria.

```http
POST /iscrizione HTTP/1.1
Host: www.example.com
Content-Type: application/x-www-form-urlencoded

nome=Sara+Bruni&email=sara%40example.com
```

## Corpo con file: multipart/form-data {#corpo-multipart}
sintassi: Content-Type: multipart/form-data; boundary=separatore
cosa: Divide il corpo in parti separate da un confine (`boundary`); ogni parte ha le sue intestazioni e può essere un campo di testo o un file.
cerca: multipart form-data upload file caricare allegato boundary parti
livello: medio
vedi: http.corpo-form, http.curl-form, dom.fetch-form-data

Il `boundary` lo sceglie il client: non scrivere il `Content-Type` a mano, lascia che la libreria lo generi.

```http
POST /foto HTTP/1.1
Content-Type: multipart/form-data; boundary=XYZ

--XYZ
Content-Disposition: form-data; name="titolo"

Gita al lago
--XYZ
Content-Disposition: form-data; name="file"; filename="lago.png"
Content-Type: image/png

(byte dell’immagine)
--XYZ--
```

## Corpo di testo e HTML {#corpo-testo}
sintassi: Content-Type: text/plain; charset=utf-8
cosa: Per testo semplice usa `text/plain`, per pagine `text/html`, per tabelle `text/csv`. Indica sempre `charset=utf-8` per non rompere le lettere accentate.
cerca: text/plain text/html text/csv charset utf-8 testo semplice codifica accenti
livello: base
vedi: http.content-type, http.content-length

```http
HTTP/1.1 200 OK
Content-Type: text/csv; charset=utf-8

nome,email
Anna Bianchi,anna@example.com
Paolo Galli,paolo@example.com
```

## Risposte in streaming {#corpo-streaming}
sintassi: Transfer-Encoding: chunked · Content-Type: text/event-stream
cosa: Il server invia il corpo a pezzi, senza dichiarare la lunghezza, e il client lo legge man mano. Serve per file grandi, righe `application/x-ndjson` ed eventi `text/event-stream`.
cerca: streaming chunked ndjson server-sent events sse flusso pezzi progressivo
livello: avanzato
vedi: http.content-length, dom.fetch-stream

Con il formato `text/event-stream` ogni messaggio è una riga `data:` seguita da una riga vuota.

```http
HTTP/1.1 200 OK
Content-Type: text/event-stream
Cache-Control: no-cache

data: {"progresso":25}

data: {"progresso":100}
```

## Compressione del corpo {#corpo-compressione}
sintassi: Accept-Encoding: gzip, br · Content-Encoding: gzip
cosa: Il client elenca le compressioni che sa leggere; il server ne sceglie una e la dichiara in `Content-Encoding`. Riduce il peso di testo, JSON e HTML.
cerca: gzip brotli compressione content-encoding accept-encoding deflate peso banda
livello: medio
vedi: http.curl-verbose, http.cache-vary

La compressione è inutile per immagini e video, che sono già compressi.

```http
GET /contatti HTTP/1.1
Host: api.example.com
Accept-Encoding: gzip, br

HTTP/1.1 200 OK
Content-Encoding: gzip
Vary: Accept-Encoding
```
