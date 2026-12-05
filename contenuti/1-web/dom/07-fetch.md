---
argomento: fetch
titolo: Richieste di rete con fetch
intro: Leggere e inviare dati con fetch, controllare gli errori, annullare e dare un tempo massimo.
---

## Leggere un JSON con fetch {#fetch-get-json}
sintassi: await fetch(url).then((risposta) => risposta.json())
cosa: `fetch` fa una richiesta GET e restituisce una promessa; `risposta.json()` legge il corpo e lo converte in oggetto.
cerca: fetch get json richiesta api ajax scaricare dati risposta await
concetto: rete.get
livello: base
vedi: dom.fetch-errori-http, dom.fetch-text
ex: rp:js/13#1

Negli esempi l’indirizzo è un URL `data:`: così gira senza server. Con un’API vera scrivi `/api/contatti`.

```js
const url = 'data:application/json,' + encodeURIComponent(JSON.stringify({ nome: 'Anna', citta: 'Roma' }))
const risposta = await fetch(url)
const contatto = await risposta.json()
console.log(contatto.nome, risposta.status)
```

```uscita
Anna 200
```

## Inviare un JSON con POST {#fetch-post-json}
sintassi: fetch(url, { method: 'POST', headers, body })
cosa: Passa `method`, l’intestazione `Content-Type` e il corpo già convertito in testo con `JSON.stringify`.
cerca: fetch post json inviare body headers content-type creare salvare api
concetto: rete.post
livello: base
prova: fermo
vedi: dom.form-oggetto, dom.fetch-errori-http
ex: pl:javascript/js-rete-errori#2

Serve un server che risponda: l’esempio non è eseguito. Senza `Content-Type` molti server non leggono il JSON.

```js
const risposta = await fetch('/api/contatti', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ nome: 'Anna', citta: 'Roma' }),
})
if (!risposta.ok) throw new Error(`Errore ${risposta.status}`)
const creato = await risposta.json()
console.log(creato.id)
```

## Controllare lo stato della risposta {#fetch-errori-http}
sintassi: if (!risposta.ok) { … } // risposta.status
cosa: `fetch` non fallisce per un 404 o un 500: controlla `ok` (stato 200–299) oppure `status` prima di leggere i dati.
cerca: ok status 404 500 errore http fetch controllo risposta codice stato
concetto: rete.stato
livello: base
vedi: dom.fetch-errore-rete
ex: pl:javascript/js-rete-errori#1

Nell’esempio le risposte sono costruite a mano con `new Response`.

```js
async function leggiJson(risposta) {
  if (!risposta.ok) throw new Error(`Errore HTTP ${risposta.status}`)
  return risposta.json()
}

try {
  await leggiJson(new Response('non trovato', { status: 404 }))
} catch (errore) {
  console.log(errore.message)
}
console.log((await leggiJson(new Response('{"nome":"Anna"}'))).nome)
```

```uscita
Errore HTTP 404
Anna
```

## Gestire un errore di rete {#fetch-errore-rete}
sintassi: try { await fetch(url) } catch (errore) { … }
cosa: `fetch` lancia un `TypeError` solo se la richiesta non riesce a partire o la rete cade: server spento, offline, indirizzo non valido.
cerca: Failed to fetch TypeError rete offline server spento catch errore connessione
concetto: errore.cattura
livello: base
vedi: dom.fetch-errori-http, dom.fetch-errore-cors

Nell’esempio un indirizzo non valido provoca lo stesso errore di una rete assente.

```js
try {
  await fetch('http://')
} catch (errore) {
  console.log(errore.name)
}
```

```uscita
TypeError
```

## Capire l’errore di CORS {#fetch-errore-cors}
sintassi: blocked by CORS policy
cosa: Il server di un altro sito non ha dato il permesso di leggere la risposta: la correzione è sul server con l’intestazione `Access-Control-Allow-Origin`.
cerca: cors blocked policy origin access-control-allow-origin preflight errore cross-origin
livello: medio
prova: fermo
vedi: dom.fetch-errore-rete

In sviluppo un proxy del server (Vite, Next.js) evita il problema. `mode: 'no-cors'` non lo risolve: rende la risposta illeggibile.

```js
// Il server deve rispondere con questa intestazione:
// Access-Control-Allow-Origin: https://miosito.example
const risposta = await fetch('https://api.example.com/contatti')
```

## Riconoscere una risposta non JSON {#fetch-risposta-html}
sintassi: risposta.headers.get('content-type')
cosa: L’errore «Unexpected token <» arriva da una pagina HTML letta come JSON: controlla il tipo del contenuto prima di `json()`.
cerca: Unexpected token doctype html json parse errore content-type risposta sbagliata
livello: medio
vedi: dom.fetch-intestazioni, dom.fetch-errori-http

```js
async function leggi(risposta) {
  const tipo = risposta.headers.get('content-type') ?? ''
  if (!tipo.includes('application/json')) throw new Error(`Non è JSON ma ${tipo}`)
  return risposta.json()
}

const pagina = new Response('<!doctype html><p>Errore</p>', { headers: { 'Content-Type': 'text/html' } })
try {
  await leggi(pagina)
} catch (errore) {
  console.log(errore.message)
}
```

```uscita
Non è JSON ma text/html
```

## Leggere e scrivere le intestazioni {#fetch-intestazioni}
sintassi: risposta.headers.get(nome) / new Headers({ nome: valore })
cosa: Le intestazioni della risposta si leggono con `get` (il nome non distingue maiuscole); per quelle della richiesta usi l’opzione `headers`.
cerca: headers intestazioni Accept content-type Headers get set richiesta risposta
concetto: rete.intestazioni
livello: base
vedi: dom.fetch-bearer, dom.response-crea

```js
const risposta = await fetch('data:application/json,{}')
console.log(risposta.headers.get('Content-Type'))

const intestazioni = new Headers({ Accept: 'application/json' })
intestazioni.set('X-Versione', '2')
console.log([...intestazioni.keys()].join(', '))
```

```uscita
application/json
accept, x-versione
```

## Autenticarsi con un token {#fetch-bearer}
sintassi: fetch(url, { headers: { Authorization: `Bearer ${token}` } })
cosa: Invia il token nell’intestazione `Authorization`; il server la legge e decide se rispondere.
cerca: authorization bearer token jwt autenticazione header api chiave
concetto: rete.autenticazione
livello: medio
vedi: dom.fetch-intestazioni

Un token scritto nel codice della pagina lo vede chiunque: i segreti stanno sul server.

```js
const token = 'abc123'
const richiesta = new Request('/api/contatti', {
  headers: { Authorization: `Bearer ${token}` },
})
console.log(richiesta.headers.get('authorization'))
```

```uscita
Bearer abc123
```

## Annullare una richiesta {#fetch-abort}
sintassi: fetch(url, { signal: controllo.signal }) / controllo.abort()
cosa: `AbortController` ferma la richiesta: la promessa fallisce con un errore di nome `AbortError`.
cerca: AbortController abort annullare richiesta signal AbortError interrompere cancel
livello: medio
vedi: dom.fetch-timeout, dom.signal-listener
ex: pl:javascript/js-rete-errori#3

Annulla la richiesta precedente quando ne parte una nuova (ricerca mentre scrivi).

```js
const controllo = new AbortController()
const richiesta = fetch('data:text/plain,ciao', { signal: controllo.signal })
controllo.abort()
try {
  await richiesta
} catch (errore) {
  console.log(errore.name)
}
```

```uscita
AbortError
```

## Dare un tempo massimo a una richiesta {#fetch-timeout}
sintassi: fetch(url, { signal: AbortSignal.timeout(millisecondi) })
cosa: Il segnale si annulla da solo dopo il tempo indicato e `fetch` fallisce con `TimeoutError`.
cerca: timeout AbortSignal.timeout tempo massimo scadenza TimeoutError lenta
concetto: asincrono.timeout
livello: medio
vedi: dom.fetch-abort
ex: pl:javascript/js-ref-segnali-testo#1

Nell’esempio il segnale è già scaduto quando parte la richiesta.

```js
const segnale = AbortSignal.timeout(20)
await new Promise((risolvi) => setTimeout(risolvi, 60))
console.log(segnale.aborted, segnale.reason.name)
try {
  await fetch('data:text/plain,ciao', { signal: segnale })
} catch (errore) {
  console.log(errore.name)
}
```

```uscita
true TimeoutError
TimeoutError
```

## Leggere la risposta come testo {#fetch-text}
sintassi: await risposta.text()
cosa: Legge tutto il corpo come stringa: va bene per HTML, CSV e testo semplice.
cerca: text testo html csv risposta corpo leggere stringa
livello: base
vedi: dom.fetch-get-json, dom.fetch-blob

Il corpo si legge una volta sola: se ti servono due letture usa `risposta.clone()`.

```js
const risposta = await fetch('data:text/plain,Ciao%20da%20Anna')
const testo = await risposta.text()
console.log(testo)
console.log(risposta.bodyUsed)
```

```uscita
Ciao da Anna
true
```

## Leggere la risposta come file {#fetch-blob}
sintassi: await risposta.blob()
cosa: Restituisce il corpo come `Blob`, adatto a immagini, PDF e file da scaricare o mostrare.
cerca: blob immagine file binario risposta scaricare arrayBuffer createObjectURL
livello: base
vedi: dom.object-url, dom.fetch-text

`arrayBuffer()` dà i byte grezzi se devi elaborarli.

```js
const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"/>'
const risposta = await fetch('data:image/svg+xml,' + encodeURIComponent(svg))
const blob = await risposta.blob()
console.log(blob.type, blob.size === svg.length)
```

```uscita
image/svg+xml true
```

## Mettere parametri nell’indirizzo {#fetch-parametri}
sintassi: url.searchParams.set(nome, valore)
cosa: Costruisci l’indirizzo con `URL` e `searchParams`: spazi e simboli vengono codificati al posto tuo.
cerca: query string parametri url searchParams encodeURIComponent filtri ricerca
concetto: rete.parametri-query
livello: base
vedi: dom.search-params-scrivi
ex: rp:js/13#6

Concatenare testo a mano rompe l’indirizzo con caratteri come `&` e `#`.

```js
const url = new URL('https://example.com/api/contatti')
url.searchParams.set('citta', 'Roma')
url.searchParams.set('q', 'Anna & Marco')
console.log(url.href)
```

```uscita
https://example.com/api/contatti?citta=Roma&q=Anna+%26+Marco
```

## Inviare i dati di un form {#fetch-form-data}
sintassi: fetch(url, { method: 'POST', body: new FormData(form) })
cosa: Con `FormData` come corpo il browser sceglie da solo il formato `multipart/form-data`, file compresi.
cerca: FormData body multipart upload file invio form post caricare allegato
livello: medio
vedi: dom.form-form-data, dom.file-input
ex: rp:js/13#7

Non scrivere `Content-Type` a mano: manca il separatore (boundary) e il server non legge il corpo.

```html prepara
<form id="modulo">
  <input name="nome" value="Anna">
</form>
```

```js
const form = document.querySelector('#modulo')
const richiesta = new Request('/api/iscrizione', { method: 'POST', body: new FormData(form) })
console.log(richiesta.method)
console.log(richiesta.headers.get('content-type').startsWith('multipart/form-data'))
```

```uscita
POST
true
```

## Fare più richieste insieme {#fetch-tutte-insieme}
sintassi: await Promise.all([fetch(a), fetch(b)])
cosa: Lancia le richieste in parallelo e aspetta che finiscano tutte; se una fallisce, fallisce l’intero gruppo.
cerca: Promise.all parallelo più richieste insieme allSettled concorrenza attendere
concetto: asincrono.attendi-tutte
livello: medio
vedi: dom.fetch-get-json

Con `Promise.allSettled` ottieni anche i risultati delle richieste riuscite quando una fallisce.

```js
const leggi = async (nome) => {
  const risposta = await fetch('data:application/json,' + encodeURIComponent(JSON.stringify({ nome })))
  return risposta.json()
}
const [anna, marco] = await Promise.all([leggi('Anna'), leggi('Marco')])
console.log(anna.nome, marco.nome)
```

```uscita
Anna Marco
```

## Creare una risposta finta {#response-crea}
sintassi: new Response(corpo, { status, headers })
cosa: Costruisce una risposta HTTP a mano: utile nei test, nelle cache e nei service worker.
cerca: Response costruttore finta mock test status headers service worker cache
livello: medio
vedi: dom.fetch-errori-http

```js
const risposta = new Response(JSON.stringify({ ok: true }), {
  status: 201,
  headers: { 'Content-Type': 'application/json' },
})
console.log(risposta.status, risposta.ok)
console.log((await risposta.json()).ok)
```

```uscita
201 true
true
```

## Leggere una risposta a pezzi {#fetch-stream}
sintassi: risposta.body.getReader().read()
cosa: `body` è un flusso: leggi i pezzi man mano che arrivano, senza aspettare la fine del download.
cerca: stream ReadableStream getReader body chunk progresso download grandi file
livello: avanzato
vedi: dom.fetch-text

Il pezzo è un `Uint8Array`: decodificalo con `TextDecoder`.

```js
const risposta = await fetch('data:text/plain,abcdef')
const lettore = risposta.body.getReader()
const decodifica = new TextDecoder()
let testo = ''
while (true) {
  const { done, value } = await lettore.read()
  if (done) break
  testo += decodifica.decode(value, { stream: true })
}
console.log(testo)
```

```uscita
abcdef
```

## Unire timeout e annullamento manuale {#fetch-segnali-insieme}
sintassi: AbortSignal.any([controllo.signal, AbortSignal.timeout(ms)])
cosa: `AbortSignal.any` crea un segnale che scatta appena scatta uno di quelli dati: un pulsante «Annulla» e un tempo massimo insieme, con un solo `signal` per `fetch`.
cerca: AbortSignal.any combinare segnali timeout annulla pulsante abort fetch reason TimeoutError
livello: avanzato
vedi: dom.fetch-abort, dom.fetch-timeout, js.abort-signal-any

`segnale.reason` dice quale dei due è scattato: `AbortError` per `abort()`, `TimeoutError` per il tempo massimo.

```js
const controllo = new AbortController()
const segnale = AbortSignal.any([controllo.signal, AbortSignal.timeout(5000)])
const richiesta = fetch('data:text/plain,ciao', { signal: segnale })
  .then((risposta) => risposta.text())
  .catch((errore) => errore.name)
controllo.abort()
console.log(await richiesta)
console.log(segnale.aborted, segnale.reason.name)
```

```uscita
AbortError
true AbortError
```
