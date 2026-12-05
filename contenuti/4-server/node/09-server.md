---
argomento: server
titolo: Server HTTP ed Express
intro: Server con node:http (rotte, JSON, file statici, CORS) e con Express 5 (app, rotte, middleware, errori). Negli esempi il server si prova con una richiesta e poi si chiude.
---

## Creare un server HTTP {#server-crea}
sintassi: createServer((richiesta, risposta) => {}).listen(porta)
cosa: `createServer` riceve una funzione chiamata a ogni richiesta; `listen` apre la porta. Con la porta 0 il sistema ne sceglie una libera.
cerca: createServer listen porta http server avviare ascolto richiesta risposta node:http
concetto: rete.server
livello: base
vedi: node.server-richiesta, node.json-leggi-scrivi, aspnet.avvio-program-minimo

In un programma vero scrivi `server.listen(3000)`; qui la porta 0 evita conflitti.

```js
import { createServer } from 'node:http'

const server = createServer((richiesta, risposta) => risposta.end('Rubrica attiva'))

server.listen(0, async () => {
  const { port } = server.address()
  console.log(await (await fetch(`http://127.0.0.1:${port}/`)).text())
  server.close()
})
```

```uscita
Rubrica attiva
```

## Leggere metodo, indirizzo e intestazioni {#server-richiesta}
sintassi: richiesta.method · richiesta.url · richiesta.headers
cosa: L’oggetto `richiesta` dice il metodo HTTP, l’indirizzo con la query e le intestazioni (con nomi in minuscolo).
cerca: request method url headers query richiesta leggere intestazioni metodo get post
livello: base
vedi: node.server-rotte

`richiesta.url` contiene anche la query: per separarla usa `new URL(richiesta.url, 'http://localhost')`.

```js
import { createServer } from 'node:http'
import { once } from 'node:events'

const server = createServer((richiesta, risposta) => {
  const { method, url, headers } = richiesta
  risposta.end(JSON.stringify({ method, url, prova: headers['x-prova'] }))
}).listen(0)
await once(server, 'listening')

const url = `http://127.0.0.1:${server.address().port}/contatti/7?forza=1`
console.log(await (await fetch(url, { method: 'DELETE', headers: { 'X-Prova': '1' } })).text())
server.close()
```

```uscita
{"method":"DELETE","url":"/contatti/7?forza=1","prova":"1"}
```

## Definire le rotte a mano {#server-rotte}
sintassi: if (richiesta.method === 'GET' && pathname === '/percorso')
cosa: Senza framework, la rotta è un controllo su metodo e percorso; quello che non corrisponde riceve 404.
cerca: routing rotte route percorso pathname switch if 404 non trovato router minimo
concetto: rete.rotta
livello: base
vedi: node.server-parametro, node.express-rotta, aspnet.rotte-metodi

```js
import { createServer } from 'node:http'
import { once } from 'node:events'
const server = createServer((richiesta, risposta) => {
  const { pathname } = new URL(richiesta.url, 'http://localhost')
  if (richiesta.method === 'GET' && pathname === '/') return risposta.end('home')
  if (richiesta.method === 'GET' && pathname === '/contatti') return risposta.end('elenco')
  risposta.writeHead(404).end('non trovato')
}).listen(0)
await once(server, 'listening')

for (const percorso of ['/', '/contatti', '/altro']) {
  const r = await fetch(`http://127.0.0.1:${server.address().port}${percorso}`)
  console.log(r.status, await r.text())
}
server.close()
```

```uscita
200 home
200 elenco
404 non trovato
```

## Leggere un parametro dal percorso {#server-parametro}
sintassi: pathname.match(/^\/contatti\/(\d+)$/)
cosa: Un’espressione regolare riconosce `/contatti/7` e ne estrae il numero; è il modo più semplice di avere parametri senza framework.
cerca: parametro percorso id regex match rotta dinamica contatti numero url
concetto: rete.rotta-parametro
livello: medio
vedi: node.server-rotte, node.express-parametri

Il valore estratto è un testo: convertilo e controllalo prima di usarlo.

```js
import { createServer } from 'node:http'
import { once } from 'node:events'

const server = createServer((richiesta, risposta) => {
  const { pathname } = new URL(richiesta.url, 'http://localhost')
  const trovato = pathname.match(/^\/contatti\/(\d+)$/)
  if (!trovato) return risposta.writeHead(404).end('non trovato')
  risposta.end(`contatto numero ${Number(trovato[1])}`)
}).listen(0)
await once(server, 'listening')

const base = `http://127.0.0.1:${server.address().port}`
console.log(await (await fetch(`${base}/contatti/7`)).text())
console.log((await fetch(`${base}/contatti/abc`)).status)
server.close()
```

```uscita
contatto numero 7
404
```

## Rispondere con JSON {#server-risposta-json}
sintassi: risposta.writeHead(stato, { 'Content-Type': 'application/json' })
cosa: Una piccola funzione imposta stato e intestazione e invia l’oggetto convertito in testo con `JSON.stringify`.
cerca: json risposta content-type stringify api rest invia oggetto writeHead stato
concetto: rete.risposta-json
livello: base
vedi: node.server-json-entrata

```js
import { createServer } from 'node:http'
import { once } from 'node:events'

function inviaJson(risposta, stato, dati) {
  risposta.writeHead(stato, { 'Content-Type': 'application/json; charset=utf-8' })
  risposta.end(JSON.stringify(dati))
}

const server = createServer((richiesta, risposta) => inviaJson(risposta, 200, { nome: 'Elena Costa' })).listen(0)
await once(server, 'listening')

const r = await fetch(`http://127.0.0.1:${server.address().port}/`)
console.log(r.headers.get('content-type'), await r.json())
server.close()
```

```uscita
application/json; charset=utf-8 { nome: 'Elena Costa' }
```

## Leggere il JSON inviato dal client {#server-json-entrata}
sintassi: await json(richiesta)
cosa: La richiesta è uno stream: `json` di `node:stream/consumers` lo legge tutto e lo converte in oggetto.
cerca: body corpo richiesta json parse post stream consumers leggere dati inviati
concetto: rete.json-entrata
livello: medio
vedi: node.stream-consumers, node.fetch-post-json, aspnet.ric-json-corpo

Con un JSON non valido `json()` lancia un errore: dentro un server va messo in un try/catch che risponda 400.

```js
import { createServer } from 'node:http'
import { once } from 'node:events'
import { json } from 'node:stream/consumers'

const server = createServer(async (richiesta, risposta) => {
  const contatto = await json(richiesta)
  risposta.end(`ricevuto ${contatto.nome}`)
}).listen(0)
await once(server, 'listening')

const corpo = JSON.stringify({ nome: 'Paolo Galli' })
const r = await fetch(`http://127.0.0.1:${server.address().port}/`, { method: 'POST', body: corpo })
console.log(await r.text())
server.close()
```

```uscita
ricevuto Paolo Galli
```

## Rispondere con una pagina HTML {#server-html}
sintassi: risposta.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
cosa: Con il tipo giusto nell’intestazione il browser mostra la risposta come pagina e non come semplice testo.
cerca: html pagina content-type text/html charset utf-8 browser risposta testo
livello: base

Dimenticare `charset=utf-8` rovina le lettere accentate.

```js
import { createServer } from 'node:http'
import { once } from 'node:events'

const server = createServer((richiesta, risposta) => {
  risposta.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
  risposta.end('<!doctype html><h1>Rubrica</h1><p>8 contatti</p>')
}).listen(0)
await once(server, 'listening')

const r = await fetch(`http://127.0.0.1:${server.address().port}/`)
console.log(r.headers.get('content-type'), await r.text())
server.close()
```

```uscita
text/html; charset=utf-8 <!doctype html><h1>Rubrica</h1><p>8 contatti</p>
```

## Consentire richieste da altri siti {#server-cors}
sintassi: Access-Control-Allow-Origin · Access-Control-Allow-Methods · Access-Control-Allow-Headers
cosa: Il browser blocca le richieste verso un altro sito se il server non le autorizza con queste intestazioni; la richiesta `OPTIONS` è la verifica preliminare.
cerca: cors preflight options origin access-control-allow-origin browser cross origin bloccata
concetto: rete.cors
livello: medio
vedi: node.express-middleware, aspnet.mw-cors

Evita `*` quando la richiesta porta cookie o dati riservati: indica l’origine precisa.

```js
import { createServer } from 'node:http'
import { once } from 'node:events'

const server = createServer((richiesta, risposta) => {
  risposta.setHeader('Access-Control-Allow-Origin', 'https://rubrica.example.com')
  risposta.setHeader('Access-Control-Allow-Methods', 'GET, POST')
  if (richiesta.method === 'OPTIONS') return risposta.writeHead(204).end()
  risposta.end('dati')
}).listen(0)
await once(server, 'listening')

const r = await fetch(`http://127.0.0.1:${server.address().port}/`, { method: 'OPTIONS' })
console.log(r.status, r.headers.get('access-control-allow-origin'))
server.close()
```

```uscita
204 https://rubrica.example.com
```

## Gestire la porta già occupata {#server-porta-occupata}
sintassi: server.on('error', (errore) => errore.code === 'EADDRINUSE')
cosa: Se un altro programma usa già la porta, `listen` non lancia un errore: emette l’evento `error` con codice `EADDRINUSE`.
cerca: EADDRINUSE porta occupata in uso errore listen address already in use conflitto
livello: medio
vedi: node.emitter-error

Senza un ascoltatore per `error` il programma termina con un’eccezione.

```js
import { createServer } from 'node:http'
import { once } from 'node:events'

const primo = createServer().listen(0)
await once(primo, 'listening')

const secondo = createServer()
secondo.on('error', (errore) => console.log(errore.code))
secondo.listen(primo.address().port)
await once(secondo, 'error')
primo.close()
```

```uscita
EADDRINUSE
```

## Servire una cartella di file statici {#server-statici}
tipo: ricetta
cosa: Un server che legge i file da una cartella, imposta il tipo di contenuto e impedisce di uscire dalla cartella con `..`.
cerca: static file statici html css cartella pubblica content-type path traversal server file
concetto: rete.file-statici
livello: avanzato
vedi: node.percorso-sicuro, node.express-statici, aspnet.mw-file-statici

### 1. Calcolare il percorso sul disco
cosa: `resolve` unisce la radice e l’indirizzo richiesto; il controllo con `startsWith` blocca i percorsi come `../segreto.txt`.

```js
const percorso = resolve(radice, '.' + decodeURIComponent(pathname))
if (!percorso.startsWith(radice + sep)) return risposta.writeHead(403).end('vietato')
```

### 2. Leggere e rispondere
cosa: Il tipo del file si ricava dall’estensione; se la lettura fallisce si risponde 404.

```js
const contenuto = await readFile(percorso)
risposta.writeHead(200, { 'Content-Type': tipi[extname(percorso)] ?? 'application/octet-stream' })
risposta.end(contenuto)
```

### Completo

```js
import { createServer } from 'node:http'
import { once } from 'node:events'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'

await mkdir('pubblico')
await writeFile('pubblico/index.html', '<h1>Rubrica</h1>')
await writeFile('pubblico/stile.css', 'body { margin: 0 }')
await writeFile('segreto.txt', 'non pubblico')

const radice = resolve('pubblico')
const tipi = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript' }

const server = createServer(async (richiesta, risposta) => {
  try {
    const { pathname } = new URL(richiesta.url, 'http://localhost')
    const richiesto = pathname === '/' ? '/index.html' : pathname
    const percorso = resolve(radice, '.' + decodeURIComponent(richiesto))
    if (!percorso.startsWith(radice + sep)) return risposta.writeHead(403).end('vietato')

    const contenuto = await readFile(percorso)
    risposta.writeHead(200, { 'Content-Type': tipi[extname(percorso)] ?? 'application/octet-stream' })
    risposta.end(contenuto)
  } catch {
    risposta.writeHead(404).end('non trovato')
  }
})
server.listen(0)
await once(server, 'listening')

const base = `http://127.0.0.1:${server.address().port}`
for (const indirizzo of ['/', '/stile.css', '/manca.html', '/..%2fsegreto.txt']) {
  const r = await fetch(base + indirizzo)
  console.log(r.status, r.headers.get('content-type') ?? '-', await r.text())
}
server.close()
```

```uscita
200 text/html; charset=utf-8 <h1>Rubrica</h1>
200 text/css body { margin: 0 }
404 - non trovato
403 - vietato
```

## Creare un’app Express {#express-app}
sintassi: const app = express() · app.listen(porta)
cosa: Express nasconde il lavoro di `node:http`: crei l’app, definisci le rotte e la metti in ascolto.
cerca: express app listen installare npm web server Cannot find package express
concetto: rete.server
livello: base
prova: compila
vedi: node.server-crea, node.express-rotta

Si installa con `npm install express`. Express 5 richiede una versione recente di Node.

```js
import express from 'express'

const app = express()

app.get('/', (req, res) => {
  res.send('Rubrica attiva')
})

app.listen(3000, () => console.log('In ascolto su http://localhost:3000'))
```

## Definire le rotte in Express {#express-rotta}
sintassi: app.get(percorso, gestore) · app.post · app.put · app.delete
cosa: Ogni metodo HTTP ha il suo metodo sull’app: la funzione riceve richiesta e risposta.
cerca: express rotta get post put delete route percorso handler metodi http crud
concetto: rete.rotta
livello: base
prova: compila
vedi: node.express-parametri

```js prepara
import express from 'express'

const app = express()
const contatti = [{ id: 1, nome: 'Anna Bianchi' }]
```

```js
app.get('/contatti', (req, res) => res.json(contatti))

app.post('/contatti', (req, res) => res.status(201).json(req.body))

app.put('/contatti/:id', (req, res) => res.json({ id: req.params.id, ...req.body }))

app.delete('/contatti/:id', (req, res) => res.sendStatus(204))
```

## Leggere parametri e query in Express {#express-parametri}
sintassi: req.params.nome · req.query.nome
cosa: `:nome` nel percorso diventa un campo di `req.params`; i parametri dopo il `?` stanno in `req.query`. Sono sempre testi.
cerca: req.params req.query parametro percorso query string id express leggere
concetto: rete.rotta-parametro
livello: base
prova: compila

```js prepara
import express from 'express'

const app = express()
```

```js
// GET /contatti/7?citta=Roma
app.get('/contatti/:id', (req, res) => {
  res.json({ id: Number(req.params.id), citta: req.query.citta ?? null })
})
```

## Leggere il corpo JSON in Express {#express-json}
sintassi: app.use(express.json())
cosa: Il middleware `express.json()` legge il corpo delle richieste JSON e lo mette in `req.body`.
cerca: express.json body-parser req.body json corpo richiesta post middleware undefined
concetto: rete.json-entrata
livello: base
prova: compila
vedi: node.api-express

In Express 5 senza questo middleware (o con un `Content-Type` diverso) `req.body` è `undefined`, non un oggetto vuoto.

```js prepara
import express from 'express'

const app = express()
```

```js
app.use(express.json())

app.post('/contatti', (req, res) => {
  const { nome, email } = req.body
  res.status(201).json({ id: 1, nome, email })
})
```

## Rispondere in Express {#express-risposta}
sintassi: res.json(dati) · res.send(testo) · res.status(codice) · res.sendStatus(codice)
cosa: `res.json` invia JSON con l’intestazione giusta, `res.send` testo o HTML, `res.status` imposta il codice, `res.redirect` rimanda altrove.
cerca: res.json res.send res.status sendStatus redirect sendFile risposta express ERR_HTTP_HEADERS_SENT
concetto: rete.risposta-json
livello: base
prova: compila

Dopo la risposta non scrivere altro: un secondo `res.send` lancia l’errore «headers already sent».

```js prepara
import express from 'express'

const app = express()
```

```js
app.get('/contatti/:id', (req, res) => {
  if (req.params.id !== '1') return res.status(404).json({ errore: 'non trovato' })
  res.json({ id: 1, nome: 'Anna Bianchi' })
})

app.get('/vecchia', (req, res) => res.redirect(301, '/contatti'))
```

## Eseguire codice prima di ogni richiesta {#express-middleware}
sintassi: app.use((req, res, next) => { … next() })
cosa: Un middleware vede ogni richiesta prima delle rotte: può registrarla, controllarla o fermarla; con `next()` passa la mano.
cerca: middleware use next log autenticazione filtro catena richiesta ordine express
concetto: rete.middleware
livello: medio
prova: compila

L’ordine conta: un middleware vale per le rotte definite dopo di lui. Se non chiami `next()` né rispondi, la richiesta resta appesa.

```js prepara
import express from 'express'

const app = express()
```

```js
app.use((req, res, next) => {
  console.log(req.method, req.url)
  next()
})

app.use('/admin', (req, res, next) => {
  if (req.get('Authorization') !== 'Bearer prova123') return res.sendStatus(401)
  next()
})
```

## Gestire gli errori in Express {#express-errori}
sintassi: app.use((errore, req, res, next) => {})
cosa: Un middleware con quattro parametri riceve gli errori; in Express 5 anche quelli lanciati o rifiutati nelle funzioni `async`.
cerca: errori error handler 500 async await next errore express gestione eccezioni 404
livello: medio
prova: compila
vedi: node.express-middleware

Mettilo per ultimo, dopo le rotte. In Express 4 le funzioni `async` richiedevano `try/catch` e `next(errore)`.

```js prepara
import express from 'express'

const app = express()
const cercaContatto = async (id) => ({ id, nome: 'Anna Bianchi' })
```

```js
app.get('/contatti/:id', async (req, res) => {
  const contatto = await cercaContatto(req.params.id) // se lancia, finisce nel gestore sotto
  res.json(contatto)
})

app.use((errore, req, res, next) => {
  console.error(errore)
  res.status(500).json({ errore: 'errore interno' })
})
```

## Servire file statici in Express {#express-statici}
sintassi: app.use(express.static(cartella))
cosa: `express.static` risponde con i file di una cartella (HTML, CSS, immagini) e imposta da solo i tipi di contenuto.
cerca: static file statici cartella pubblica public immagini css html express.static
concetto: rete.file-statici
livello: base
prova: compila
vedi: node.server-statici

Con un percorso relativo conta la cartella da cui lanci Node: meglio costruirlo con `import.meta.dirname`.

```js prepara
import express from 'express'

const app = express()
```

```js
import { join } from 'node:path'

app.use(express.static(join(import.meta.dirname, 'pubblico')))
app.use('/immagini', express.static(join(import.meta.dirname, 'foto')))
```

## Dividere le rotte con un Router {#express-router}
sintassi: express.Router() · app.use('/prefisso', router)
cosa: Un `Router` raccoglie le rotte di un tema in un file a parte; `app.use` lo monta con un prefisso comune.
cerca: router express.Router montare prefisso organizzare rotte moduli file separati
livello: medio
prova: compila

Nel router i percorsi sono relativi al prefisso: `'/'` diventa `/contatti`.

```js
// contatti.mjs
import express from 'express'

export const contatti = express.Router()
contatti.get('/', (req, res) => res.json([]))
contatti.get('/:id', (req, res) => res.json({ id: req.params.id }))

// app.mjs
// app.use('/contatti', contatti)
```

## Usare jolly e parti facoltative in Express 5 {#express-5-percorsi}
sintassi: app.get('/file/*percorso') · app.get('/contatti{/:id}')
cosa: In Express 5 il jolly `*` deve avere un nome e le parti facoltative si scrivono tra graffe, non più con `?`.
cerca: express 5 wildcard splat path-to-regexp migrazione graffe opzionale percorso asterisco
livello: avanzato

Questa è la differenza che rompe più spesso il codice scritto per Express 4, dove bastava `'/*'`.

```js prepara
import express from 'express'

const app = express()
```

```js
app.get('/file/*percorso', (req, res) => res.send('jolly con nome'))

app.get('/contatti{/:id}', (req, res) => res.send('con o senza id'))
```

## Rispondere a pezzi con write {#server-risposta-a-pezzi}
sintassi: risposta.write(parte) · risposta.end()
cosa: Senza `Content-Length` ogni `write` invia subito una parte e Node usa `Transfer-Encoding: chunked`: serve per esportazioni lunghe e per testo prodotto poco per volta.
cerca: streaming chunked transfer-encoding write end risposta a pezzi progressiva http lunga
concetto: rete.risposta-a-pezzi
livello: medio
vedi: node.express-sse, node.stream-file-risposta

Chiama sempre `end()`: senza, il client resta in attesa della fine.

```js
import { createServer } from 'node:http'
import { setTimeout as attendi } from 'node:timers/promises'

const server = createServer(async (richiesta, risposta) => {
  risposta.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' })
  for (const parte of ['uno\n', 'due\n', 'tre\n']) {
    risposta.write(parte)
    await attendi(10)
  }
  risposta.end()
}).listen(0, async () => {
  const risposta = await fetch(`http://127.0.0.1:${server.address().port}/`)
  console.log(risposta.headers.get('transfer-encoding'), (await risposta.text()).trim().split('\n'))
  server.close()
})
```

```uscita
chunked [ 'uno', 'due', 'tre' ]
```

## Leggere il corpo con gli eventi data e end {#server-corpo-eventi}
sintassi: richiesta.on('data', (pezzo) => {}) · richiesta.on('end', () => {})
cosa: Il corpo di una richiesta arriva a pezzi: raccogli i `Buffer` in `data` e uniscili con `Buffer.concat` quando arriva `end`.
cerca: req.on data end body corpo richiesta post leggere raw chunks buffer concat
livello: medio
vedi: node.server-json-entrata, node.buffer-concat, node.stream-consumers

È la forma dei vecchi tutorial: oggi `await text(richiesta)` di `node:stream/consumers` fa lo stesso in una riga.

```js
import { createServer } from 'node:http'

const server = createServer((richiesta, risposta) => {
  const pezzi = []
  richiesta.on('data', (pezzo) => pezzi.push(pezzo))
  richiesta.on('end', () => {
    const testo = Buffer.concat(pezzi).toString('utf8')
    risposta.end(`Ricevuti ${testo.length} caratteri`)
  })
}).listen(0, async () => {
  const risposta = await fetch(`http://127.0.0.1:${server.address().port}/`, { method: 'POST', body: 'ciao mondo' })
  console.log(await risposta.text())
  server.close()
})
```

```uscita
Ricevuti 10 caratteri
```
