---
argomento: fetch-avanzato
titolo: Fetch avanzato
intro: Risposte a pezzi, upload, redirect, cookie, richieste condizionate, nuovi tentativi e flussi di eventi. I server degli esempi stanno nei blocchi di preparazione.
---

## Leggere la risposta a pezzi mentre arriva {#fetch-flusso}
sintassi: for await (const blocco of risposta.body)
cosa: `risposta.body` è un flusso di byte: iterandolo con `for await` elabori i dati appena arrivano, senza aspettare la fine.
cerca: fetch body stream ReadableStream for await chunk streaming risposta parziale TextDecoder
livello: medio
vedi: node.fetch-avanzamento, node.fetch-sse-client

```js prepara
import { createServer } from 'node:http'
import { once } from 'node:events'

const server = createServer(async (richiesta, risposta) => {
  for (const parte of ['uno\n', 'due\n', 'tre\n']) {
    risposta.write(parte)
    await new Promise((ok) => setTimeout(ok, 40))
  }
  risposta.end()
}).listen(0)
await once(server, 'listening')
const url = `http://127.0.0.1:${server.address().port}/`
```

```js
const risposta = await fetch(url)
const decodifica = new TextDecoder()

for await (const blocco of risposta.body) {
  console.log('arrivato:', decodifica.decode(blocco, { stream: true }).trim())
}
server.close()
```

```uscita
arrivato: uno
arrivato: due
arrivato: tre
```

## Leggere la risposta come byte o come Blob {#fetch-bytes}
sintassi: await risposta.arrayBuffer() · await risposta.blob() · await risposta.bytes()
cosa: Per i dati non testuali scegli il formato del corpo: `bytes()` dà un `Uint8Array`, `arrayBuffer()` un buffer, `blob()` un oggetto con tipo e dimensione.
cerca: arrayBuffer blob bytes Uint8Array risposta binaria immagine content-type scaricare byte
livello: base
vedi: node.fetch-scarica

Il corpo si può leggere una sola volta: per usarlo due volte fai prima `risposta.clone()`.

```js prepara
import { createServer } from 'node:http'
import { once } from 'node:events'

const server = createServer((richiesta, risposta) => {
  risposta.writeHead(200, { 'Content-Type': 'image/png' }).end(Buffer.from([137, 80, 78, 71]))
}).listen(0)
await once(server, 'listening')
const url = `http://127.0.0.1:${server.address().port}/`
```

```js
const risposta = await fetch(url)
const blob = await risposta.clone().blob()
const byte = await risposta.bytes()

console.log(blob.type, blob.size, byte)
server.close()
```

```uscita
image/png 4 Uint8Array(4) [ 137, 80, 78, 71 ]
```

## Inviare un file con FormData {#fetch-formdata-file}
sintassi: modulo.append('campo', blob, 'nome.ext') · fetch(url, { method: 'POST', body: modulo })
cosa: `FormData` costruisce una richiesta `multipart/form-data` con campi di testo e file; l’intestazione con il separatore la aggiunge `fetch`.
cerca: upload file formdata multipart blob File allegato caricare modulo form-data boundary
concetto: rete.carica-file
livello: medio
vedi: node.fetch-form

Non scrivere tu `Content-Type`: senza il `boundary` generato da `fetch` il server non riesce a leggere i campi.

```js prepara
import { createServer } from 'node:http'
import { once } from 'node:events'
import { Readable } from 'node:stream'

const server = createServer(async (richiesta, risposta) => {
  const web = new Response(Readable.toWeb(richiesta), { headers: richiesta.headers })
  const dati = await web.formData()
  const file = dati.get('file')
  risposta.end(`${dati.get('titolo')}: ${file.name}, ${file.size} byte`)
}).listen(0)
await once(server, 'listening')
const url = `http://127.0.0.1:${server.address().port}/`
```

```js
const modulo = new FormData()
modulo.append('titolo', 'Rubrica')
modulo.append('file', new Blob(['Anna,Bianchi']), 'contatti.csv')

const risposta = await fetch(url, { method: 'POST', body: modulo })
console.log(await risposta.text())
server.close()
```

```uscita
Rubrica: contatti.csv, 12 byte
```

## Inviare un file come flusso {#fetch-invia-flusso}
sintassi: fetch(url, { method: 'POST', body: Readable.toWeb(flusso), duplex: 'half' })
cosa: Con un flusso come corpo, un file grande parte senza essere caricato tutto in memoria; con un flusso `duplex: 'half'` è obbligatorio.
cerca: upload stream createReadStream duplex half body toWeb file grande invio
livello: medio
vedi: node.fetch-formdata-file, node.stream-web

```js prepara
import { createServer } from 'node:http'
import { once } from 'node:events'
import { writeFile } from 'node:fs/promises'

const server = createServer(async (richiesta, risposta) => {
  let totale = 0
  for await (const blocco of richiesta) totale += blocco.length
  risposta.end(`ricevuti ${totale} byte`)
}).listen(0)
await once(server, 'listening')
const url = `http://127.0.0.1:${server.address().port}/`
await writeFile('grande.txt', 'riga della rubrica\n'.repeat(1000))
```

```js
import { createReadStream } from 'node:fs'
import { Readable } from 'node:stream'

const flusso = Readable.toWeb(createReadStream('grande.txt'))
const risposta = await fetch(url, { method: 'POST', body: flusso, duplex: 'half' })

console.log(await risposta.text())
server.close()
```

```uscita
ricevuti 19000 byte
```

## Seguire o fermare i redirect {#fetch-redirect}
sintassi: fetch(url, { redirect: 'follow' | 'manual' | 'error' })
cosa: Di norma `fetch` segue i redirect (fino a 20); con `manual` ricevi la risposta 3xx e leggi `Location`, con `error` la richiesta fallisce.
cerca: redirect 301 302 307 308 location follow manual error seguire reindirizzamento redirected
livello: base

`risposta.redirected` dice se almeno un redirect è stato seguito; `risposta.url` è l’indirizzo finale.

```js prepara
import { createServer } from 'node:http'
import { once } from 'node:events'

const server = createServer((richiesta, risposta) => {
  if (richiesta.url === '/vecchio') risposta.writeHead(302, { Location: '/nuovo' }).end()
  else risposta.end('pagina nuova')
}).listen(0)
await once(server, 'listening')
const base = `http://127.0.0.1:${server.address().port}`
```

```js
const manuale = await fetch(`${base}/vecchio`, { redirect: 'manual' })
console.log(manuale.status, manuale.headers.get('location'))

const seguito = await fetch(`${base}/vecchio`)
console.log(seguito.status, seguito.redirected, await seguito.text())
server.close()
```

```uscita
302 /nuovo
200 true pagina nuova
```

## Leggere i cookie impostati dal server {#fetch-cookie}
sintassi: risposta.headers.getSetCookie()
cosa: Più intestazioni `Set-Cookie` non si possono unire con `get`: `getSetCookie()` le restituisce come array, una per cookie.
cerca: cookie set-cookie getSetCookie sessione intestazioni multiple leggere cookie fetch jar
livello: medio
vedi: node.express-cookie

`fetch` non conserva i cookie tra una richiesta e l’altra: rimandali tu nell’intestazione `Cookie`.

```js prepara
import { createServer } from 'node:http'
import { once } from 'node:events'

const server = createServer((richiesta, risposta) => {
  risposta.setHeader('Set-Cookie', ['sessione=abc123; HttpOnly; Path=/', 'tema=scuro; Path=/'])
  risposta.end(`cookie ricevuti: ${richiesta.headers.cookie ?? 'nessuno'}`)
}).listen(0)
await once(server, 'listening')
const url = `http://127.0.0.1:${server.address().port}/`
```

```js
const primo = await fetch(url)
const cookie = primo.headers.getSetCookie().map((riga) => riga.split(';')[0]).join('; ')
console.log(cookie)

const secondo = await fetch(url, { headers: { Cookie: cookie } })
console.log(await secondo.text())
server.close()
```

```uscita
sessione=abc123; tema=scuro
cookie ricevuti: sessione=abc123; tema=scuro
```

## Chiedere solo se qualcosa è cambiato con ETag {#fetch-etag}
sintassi: headers: { 'If-None-Match': etag } → stato 304
cosa: Rimandando l’`ETag` ricevuto in `If-None-Match`, il server risponde 304 senza corpo se la risorsa non è cambiata: risparmi banda.
cerca: etag if-none-match 304 not modified cache condizionale if-modified-since validazione
livello: medio

```js prepara
import { createServer } from 'node:http'
import { once } from 'node:events'

const server = createServer((richiesta, risposta) => {
  if (richiesta.headers['if-none-match'] === '"v1"') return risposta.writeHead(304).end()
  risposta.writeHead(200, { ETag: '"v1"' }).end('elenco dei contatti')
}).listen(0)
await once(server, 'listening')
const url = `http://127.0.0.1:${server.address().port}/`
```

```js
const prima = await fetch(url)
const etag = prima.headers.get('etag')
console.log(prima.status, await prima.text())

const dopo = await fetch(url, { headers: { 'If-None-Match': etag } })
console.log(dopo.status)
server.close()
```

```uscita
200 elenco dei contatti
304
```

## Riprovare solo gli errori temporanei {#fetch-riprova}
sintassi: if ([429, 502, 503, 504].includes(risposta.status)) → attendi e riprova
cosa: Si riprova con attesa crescente solo se l’errore può passare da solo (rete, 429, 5xx); un 400 o un 404 ripetuto darebbe lo stesso risultato.
cerca: retry riprovare backoff 503 429 Retry-After tentativi errore temporaneo resilienza
concetto: asincrono.riprova
livello: medio
vedi: js.retry-attesa

```js prepara
import { createServer } from 'node:http'
import { once } from 'node:events'

let chiamate = 0
const server = createServer((richiesta, risposta) => {
  risposta.writeHead(++chiamate < 3 ? 503 : 200).end('ok')
}).listen(0)
await once(server, 'listening')
const url = `http://127.0.0.1:${server.address().port}/`
```

```js
async function chiedi(indirizzo, tentativi = 4) {
  for (let n = 1; ; n++) {
    const risposta = await fetch(indirizzo)
    if (risposta.ok || n === tentativi || ![429, 502, 503, 504].includes(risposta.status)) return risposta
    console.log(`tentativo ${n}: ${risposta.status}`)
    await new Promise((ok) => setTimeout(ok, 20 * 2 ** n))
  }
}

console.log((await chiedi(url)).status)
server.close()
```

```uscita
tentativo 1: 503
tentativo 2: 503
200
```

## Calcolare l’avanzamento di un download {#fetch-avanzamento}
sintassi: Number(risposta.headers.get('content-length')) · somma delle lunghezze dei blocchi
cosa: Confronti i byte ricevuti con `Content-Length` mentre leggi il flusso: ottieni la percentuale per una barra di avanzamento.
cerca: progresso download percentuale content-length barra avanzamento byte ricevuti progress
concetto: rete.avanzamento-download
livello: medio
vedi: node.fetch-flusso, node.barra-avanzamento

```js prepara
import { createServer } from 'node:http'
import { once } from 'node:events'

const server = createServer(async (richiesta, risposta) => {
  risposta.writeHead(200, { 'Content-Length': 1000 })
  for (let i = 0; i < 4; i++) {
    risposta.write(Buffer.alloc(250))
    await new Promise((ok) => setTimeout(ok, 40))
  }
  risposta.end()
}).listen(0)
await once(server, 'listening')
const url = `http://127.0.0.1:${server.address().port}/`
```

```js
const risposta = await fetch(url)
const totale = Number(risposta.headers.get('content-length'))
let ricevuti = 0

for await (const blocco of risposta.body) {
  ricevuti += blocco.length
  console.log(`${Math.round((ricevuti / totale) * 100)}%`)
}
server.close()
```

```uscita
25%
50%
75%
100%
```

## Rifiutare le risposte troppo grandi {#fetch-limite-dimensione}
sintassi: controllo di content-length · conteggio dei byte · AbortController
cosa: Una risposta enorme può esaurire la memoria: conta i byte mentre leggi e interrompi la lettura appena superi il limite.
cerca: limite dimensione max size troppo grande memoria abort cancel body dos
livello: medio
vedi: node.fetch-annulla

Non fidarti solo di `Content-Length`: il server può mentire o non inviarlo.

```js prepara
import { createServer } from 'node:http'
import { once } from 'node:events'

const server = createServer((richiesta, risposta) => risposta.end(Buffer.alloc(50_000))).listen(0)
await once(server, 'listening')
const url = `http://127.0.0.1:${server.address().port}/`
```

```js
async function leggiConLimite(risposta, massimo) {
  let totale = 0
  for await (const blocco of risposta.body) {
    totale += blocco.length
    if (totale > massimo) {
      throw new Error(`risposta oltre ${massimo} byte`)
    }
  }
  return totale
}

await leggiConLimite(await fetch(url), 10_000).catch((e) => console.log(e.message))
server.close()
```

```uscita
risposta oltre 10000 byte
```

## Leggere un flusso di eventi SSE {#fetch-sse-client}
sintassi: risposta.body.pipeThrough(new TextDecoderStream())
cosa: Un server che manda `text/event-stream` tiene aperta la risposta: decodifichi il flusso come testo e separi gli eventi sulle righe vuote.
cerca: sse server-sent events eventsource text/event-stream client flusso eventi push TextDecoderStream
livello: avanzato
vedi: node.express-sse

Node non ha `EventSource` globale: con `fetch` leggi lo stesso flusso.

```js prepara
import { createServer } from 'node:http'
import { once } from 'node:events'

const server = createServer(async (richiesta, risposta) => {
  risposta.writeHead(200, { 'Content-Type': 'text/event-stream' })
  for (const n of [1, 2, 3]) {
    risposta.write(`data: messaggio ${n}\n\n`)
    await new Promise((ok) => setTimeout(ok, 30))
  }
  risposta.end()
}).listen(0)
await once(server, 'listening')
const url = `http://127.0.0.1:${server.address().port}/`
```

```js
const risposta = await fetch(url)
let resto = ''

for await (const testo of risposta.body.pipeThrough(new TextDecoderStream())) {
  const eventi = (resto + testo).split('\n\n')
  resto = eventi.pop()
  for (const evento of eventi) console.log(evento.replace('data: ', ''))
}
server.close()
```

```uscita
messaggio 1
messaggio 2
messaggio 3
```

## Autenticarsi con utente e password (Basic) {#fetch-basic-auth}
sintassi: headers: { Authorization: `Basic ${base64(utente:password)}` }
cosa: L’autenticazione Basic manda `utente:password` in base64 nell’intestazione `Authorization`; usala solo su HTTPS.
cerca: basic auth utente password authorization base64 401 www-authenticate credenziali Buffer
concetto: rete.autenticazione-basic
livello: base
vedi: node.fetch-autenticazione

`fetch` rifiuta le credenziali scritte nell’indirizzo (`https://anna:pw@host`): vanno nell’intestazione.

```js prepara
import { createServer } from 'node:http'
import { once } from 'node:events'

const atteso = `Basic ${Buffer.from('anna:segreto').toString('base64')}`
const server = createServer((richiesta, risposta) => {
  risposta.writeHead(richiesta.headers.authorization === atteso ? 200 : 401).end()
}).listen(0)
await once(server, 'listening')
const url = `http://127.0.0.1:${server.address().port}/`
```

```js
const credenziali = Buffer.from('anna:segreto').toString('base64')
const risposta = await fetch(url, { headers: { Authorization: `Basic ${credenziali}` } })

console.log(risposta.status)
server.close()
```

```uscita
200
```

## Leggere risposte compresse senza usare zlib {#fetch-gzip}
sintassi: Accept-Encoding: gzip, deflate → risposta.text() già decompressa
cosa: `fetch` dichiara che accetta risposte compresse e le decomprime prima di darti il corpo: non devi chiamare `zlib`.
cerca: gzip brotli deflate content-encoding accept-encoding decomprimere risposta compressa fetch automatico
livello: base
vedi: node.zlib-gzip-buffer

```js prepara
import { createServer } from 'node:http'
import { once } from 'node:events'
import { gzipSync } from 'node:zlib'

const server = createServer((richiesta, risposta) => {
  risposta.writeHead(200, { 'Content-Encoding': 'gzip' }).end(gzipSync('contatti compressi'))
}).listen(0)
await once(server, 'listening')
const url = `http://127.0.0.1:${server.address().port}/`
```

```js
const risposta = await fetch(url)

console.log(risposta.headers.get('content-encoding'))
console.log(await risposta.text())
server.close()
```

```uscita
gzip
contatti compressi
```

## Creare una Response a mano {#fetch-response-a-mano}
sintassi: new Response(corpo, { status, headers }) · Response.json(dati)
cosa: `Response` e `Request` sono classi globali: puoi costruirle da solo, per esempio per simulare `fetch` in un test.
cerca: Response json costruire finta mock fetch stub status headers Request clone
livello: medio
vedi: node.mock-method

```js
const ok = Response.json({ nome: 'Anna Bianchi' }, { status: 201 })
console.log(ok.status, ok.headers.get('content-type'), await ok.json())

const errore = new Response('non trovato', { status: 404, statusText: 'Not Found' })
console.log(errore.ok, errore.status, await errore.text())
```

```uscita
201 application/json { nome: 'Anna Bianchi' }
false 404 non trovato
```
