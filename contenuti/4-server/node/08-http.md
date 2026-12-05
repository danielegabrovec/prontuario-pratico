---
argomento: http
titolo: Chiamare servizi HTTP
intro: fetch globale, intestazioni, JSON, timeout, scaricare file e il modulo http. Negli esempi un piccolo server locale fa le veci del servizio remoto.
---

## Fare una richiesta GET con fetch {#fetch-get}
sintassi: await fetch(url, opzioni)
cosa: `fetch` è disponibile senza importare niente: restituisce una promessa con la risposta, da leggere con `text()` o `json()`.
cerca: fetch get richiesta http chiamata url response text globale
concetto: rete.get
livello: base
vedi: node.fetch-json, node.fetch-stato

Il server locale serve solo a far girare l’esempio: al suo posto metti l’indirizzo reale.

```js
import { createServer } from 'node:http'
import { once } from 'node:events'

const server = createServer((richiesta, risposta) => risposta.end('ciao dal server')).listen(0)
await once(server, 'listening')
const url = `http://127.0.0.1:${server.address().port}/saluto`

const risposta = await fetch(url)
console.log(risposta.status, risposta.ok, await risposta.text())
server.close()
```

```uscita
200 true ciao dal server
```

## Leggere una risposta JSON {#fetch-json}
sintassi: await risposta.json()
cosa: Legge il corpo e lo converte in oggetto; il corpo si può leggere una volta sola.
cerca: json parse corpo risposta oggetto api rest body response.json Unexpected token
concetto: rete.corpo-json
livello: base
vedi: node.fetch-get

Se il corpo non è JSON valido, `json()` lancia un `SyntaxError`.

```js
import { createServer } from 'node:http'
import { once } from 'node:events'

const server = createServer((richiesta, risposta) => {
  risposta.setHeader('Content-Type', 'application/json')
  risposta.end(JSON.stringify({ nome: 'Anna Bianchi', citta: 'Roma' }))
}).listen(0)
await once(server, 'listening')

const contatto = await (await fetch(`http://127.0.0.1:${server.address().port}/`)).json()
console.log(contatto.nome, contatto.citta)
server.close()
```

```uscita
Anna Bianchi Roma
```

## Controllare il codice di stato {#fetch-stato}
sintassi: risposta.ok · risposta.status
cosa: `fetch` non lancia errori per 404 o 500: sta a te controllare `ok` (stato 200–299) o `status`.
cerca: status ok 404 500 errore http statusText controllo risposta codice
concetto: rete.stato
livello: base

La promessa viene rifiutata solo per problemi di rete: indirizzo irraggiungibile, connessione caduta, timeout.

```js
import { createServer } from 'node:http'
import { once } from 'node:events'

const server = createServer((richiesta, risposta) => risposta.writeHead(404).end()).listen(0)
await once(server, 'listening')

const risposta = await fetch(`http://127.0.0.1:${server.address().port}/manca`)
console.log(risposta.ok, risposta.status, risposta.statusText)
server.close()
```

```uscita
false 404 Not Found
```

## Inviare e leggere le intestazioni {#fetch-intestazioni}
sintassi: fetch(url, { headers: { Nome: valore } }) · risposta.headers.get('nome')
cosa: Le intestazioni da inviare vanno in `headers`; quelle ricevute si leggono con `headers.get`, senza distinguere maiuscole.
cerca: headers intestazioni header content-type accept user-agent get set richiesta risposta
concetto: rete.intestazioni
livello: base

```js
import { createServer } from 'node:http'
import { once } from 'node:events'

const server = createServer((richiesta, risposta) => {
  risposta.setHeader('X-Totale', '8')
  risposta.end(`chiave: ${richiesta.headers['x-chiave']}`)
}).listen(0)
await once(server, 'listening')

const risposta = await fetch(`http://127.0.0.1:${server.address().port}/`, { headers: { 'X-Chiave': 'abc' } })
console.log(await risposta.text(), risposta.headers.get('x-totale'))
server.close()
```

```uscita
chiave: abc 8
```

## Inviare dati JSON con POST {#fetch-post}
sintassi: fetch(url, { method: 'POST', headers, body })
cosa: Con `method: 'POST'` il `body` è il testo da inviare; per il JSON aggiungi l’intestazione `Content-Type`.
cerca: post body json content-type invio dati stringify creare risorsa metodo
concetto: rete.post
livello: base
vedi: node.fetch-post-json, dom.fetch-post-json

La ricetta completa, con il server che legge il corpo, è «Inviare dati JSON con una richiesta POST».

```js
import { createServer } from 'node:http'
import { once } from 'node:events'

const server = createServer((richiesta, risposta) =>
  risposta.end(`${richiesta.method} ${richiesta.headers['content-type']}`)).listen(0)
await once(server, 'listening')

const risposta = await fetch(`http://127.0.0.1:${server.address().port}/contatti`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ nome: 'Sara Bruni' }),
})
console.log(await risposta.text())
server.close()
```

```uscita
POST application/json
```

## Inviare un modulo come form {#fetch-form}
sintassi: fetch(url, { method: 'POST', body: new URLSearchParams(oggetto) })
cosa: Un `URLSearchParams` come corpo viene inviato come `application/x-www-form-urlencoded`, senza impostare l’intestazione.
cerca: form urlencoded URLSearchParams FormData multipart modulo post invio campi
livello: medio

Per inviare file usa `FormData`: il tipo `multipart/form-data` è impostato da `fetch`.

```js
import { createServer } from 'node:http'
import { once } from 'node:events'

const server = createServer((richiesta, risposta) => risposta.end(richiesta.headers['content-type'])).listen(0)
await once(server, 'listening')

const corpo = new URLSearchParams({ nome: 'Anna', citta: 'Roma' })
const risposta = await fetch(`http://127.0.0.1:${server.address().port}/`, { method: 'POST', body: corpo })
console.log(await risposta.text())
server.close()
```

```uscita
application/x-www-form-urlencoded;charset=UTF-8
```

## Mettere parametri nell’indirizzo {#fetch-query}
sintassi: url.searchParams.set('nome', valore)
cosa: `URL` e `searchParams` costruiscono la query string e codificano da soli spazi e caratteri speciali.
cerca: query string parametri searchParams URL encode encodeURIComponent filtro indirizzo
concetto: rete.parametri-query
livello: base
vedi: node.url-analizza, dom.fetch-parametri

Non serve rete: la costruzione dell’indirizzo è puro codice.

```js
const url = new URL('https://example.com/contatti')
url.searchParams.set('citta', 'Roma')
url.searchParams.set('nome', 'Anna Bianchi')

console.log(url.href)
```

```uscita
https://example.com/contatti?citta=Roma&nome=Anna+Bianchi
```

## Analizzare un indirizzo URL {#url-analizza}
sintassi: new URL(testo)
cosa: Scompone un indirizzo in protocollo, host, porta, percorso, query e frammento; un indirizzo non valido lancia un errore.
cerca: URL parse hostname port pathname search hash protocollo analizzare indirizzo
concetto: rete.url
livello: base

```js
const url = new URL('https://example.com:8080/contatti/7?citta=Roma#note')

console.log(url.hostname, url.port, url.pathname)
console.log(url.searchParams.get('citta'), url.hash)
```

```uscita
example.com 8080 /contatti/7
Roma #note
```

## Impostare un tempo massimo per la richiesta {#fetch-timeout}
sintassi: fetch(url, { signal: AbortSignal.timeout(millisecondi) })
cosa: Se il server non risponde entro il tempo indicato la richiesta viene interrotta con un errore `TimeoutError`.
cerca: timeout AbortSignal.timeout tempo massimo attesa lenta server bloccato signal interrompere
concetto: rete.timeout
livello: medio
vedi: node.fetch-annulla, dom.fetch-timeout

Senza timeout, `fetch` può restare in attesa per molto tempo.

```js
import { createServer } from 'node:http'
import { once } from 'node:events'

const server = createServer(() => {}).listen(0) // non risponde mai
await once(server, 'listening')

try {
  await fetch(`http://127.0.0.1:${server.address().port}/`, { signal: AbortSignal.timeout(100) })
} catch (errore) {
  console.log(errore.name)
}
server.closeAllConnections()
server.close()
```

```uscita
TimeoutError
```

## Annullare una richiesta {#fetch-annulla}
sintassi: controllo.abort() con fetch(url, { signal: controllo.signal })
cosa: Un `AbortController` interrompe la richiesta quando vuoi tu, per esempio quando l’utente cambia pagina.
cerca: abort AbortController annullare interrompere cancel signal richiesta AbortError
concetto: asincrono.annulla
livello: medio
vedi: node.fetch-timeout, js.abort-controller

```js
import { createServer } from 'node:http'
import { once } from 'node:events'

const server = createServer(() => {}).listen(0)
await once(server, 'listening')

const controllo = new AbortController()
setTimeout(() => controllo.abort(), 50)
try {
  await fetch(`http://127.0.0.1:${server.address().port}/`, { signal: controllo.signal })
} catch (errore) {
  console.log(errore.name)
}
server.closeAllConnections()
server.close()
```

```uscita
AbortError
```

## Gestire un errore di rete {#fetch-errore-rete}
sintassi: catch (errore) { errore.cause.code }
cosa: Se il server non è raggiungibile `fetch` lancia un `TypeError: fetch failed`; la causa vera sta in `errore.cause`.
cerca: errore rete ECONNREFUSED ENOTFOUND fetch failed cause connessione rifiutata dns
livello: base

Codici frequenti: `ECONNREFUSED` (nessuno in ascolto), `ENOTFOUND` (nome inesistente), `ECONNRESET` (connessione caduta).

```js
import { createServer } from 'node:http'
import { once } from 'node:events'

const server = createServer().listen(0)
await once(server, 'listening')
const { port } = server.address()
server.close()
await once(server, 'close')

try {
  await fetch(`http://127.0.0.1:${port}/`)
} catch (errore) {
  console.log(errore.message, errore.cause.code)
}
```

```uscita
fetch failed ECONNREFUSED
```

## Autenticarsi con un token {#fetch-autenticazione}
sintassi: headers: { Authorization: `Bearer ${token}` }
cosa: Molte API vogliono un token nell’intestazione `Authorization`, preceduto da `Bearer`.
cerca: authorization bearer token autenticazione api key jwt header accesso 401
concetto: rete.autenticazione
livello: base

Leggi il token da `process.env`: non scriverlo nel codice né in un repository.

```js
import { createServer } from 'node:http'
import { once } from 'node:events'

const server = createServer((richiesta, risposta) =>
  risposta.writeHead(richiesta.headers.authorization === 'Bearer prova123' ? 200 : 401).end()).listen(0)
await once(server, 'listening')
const url = `http://127.0.0.1:${server.address().port}/`

const senza = await fetch(url)
const con = await fetch(url, { headers: { Authorization: 'Bearer prova123' } })
console.log(senza.status, con.status)
server.close()
```

```uscita
401 200
```

## Scaricare un file in memoria e salvarlo {#fetch-scarica}
sintassi: Buffer.from(await risposta.arrayBuffer())
cosa: `arrayBuffer()` restituisce i byte della risposta: li scrivi su file con `writeFile`. Per file grandi usa uno stream.
cerca: download scaricare arrayBuffer buffer writeFile immagine pdf binario salvare
concetto: rete.scarica
livello: medio
vedi: node.scarica-file

```js
import { createServer } from 'node:http'
import { once } from 'node:events'
import { writeFile } from 'node:fs/promises'

const server = createServer((richiesta, risposta) => risposta.end(Buffer.from([1, 2, 3, 4]))).listen(0)
await once(server, 'listening')

const risposta = await fetch(`http://127.0.0.1:${server.address().port}/dati.bin`)
const byte = Buffer.from(await risposta.arrayBuffer())
await writeFile('dati.bin', byte)
console.log(byte.length, 'byte salvati')
server.close()
```

```uscita
4 byte salvati
```

## Fare una richiesta GET con node:http {#http-get}
sintassi: http.get(url, (risposta) => {})
cosa: Il modulo `node:http` è l’API di base per HTTP in Node, più vecchia di `fetch`: la risposta è uno stream da leggere a pezzi.
cerca: http.get request callback risposta statusCode headers data end stream basso livello
livello: medio
vedi: node.http-richiesta

Oggi `fetch` è quasi sempre più comodo; `http.get` serve per controllare ogni dettaglio.

```js
import http from 'node:http'

const server = http.createServer((richiesta, risposta) => risposta.end('ciao')).listen(0, () => {
  http.get(`http://127.0.0.1:${server.address().port}/`, (risposta) => {
    let corpo = ''
    risposta.setEncoding('utf8')
    risposta.on('data', (pezzo) => (corpo += pezzo))
    risposta.on('end', () => {
      console.log(risposta.statusCode, corpo)
      server.close()
    })
  })
})
```

```uscita
200 ciao
```

## Fare una richiesta POST con node:http {#http-richiesta}
sintassi: http.request(url, { method, headers }, callback)
cosa: `request` restituisce un oggetto da cui scrivi il corpo con `end(dati)`; la funzione riceve la risposta.
cerca: http.request POST end write corpo headers method richiesta basso livello
livello: avanzato
vedi: node.http-get

Va sempre chiamato `end()`, anche senza corpo. Se non leggi la risposta con `resume()`, la connessione resta aperta.

```js
import http from 'node:http'

const server = http.createServer((richiesta, risposta) => risposta.writeHead(201).end()).listen(0, () => {
  const url = `http://127.0.0.1:${server.address().port}/contatti`
  const richiesta = http.request(url, { method: 'POST' }, (risposta) => {
    console.log(risposta.statusCode)
    risposta.resume()
    risposta.on('end', () => server.close())
  })
  richiesta.end(JSON.stringify({ nome: 'Anna' }))
})
```

```uscita
201
```
