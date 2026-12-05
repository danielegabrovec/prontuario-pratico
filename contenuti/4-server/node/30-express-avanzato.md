---
argomento: express-avanzato
titolo: Express avanzato
intro: Ordine dei middleware, errori con codice, cookie, flussi di eventi, CORS e limiti fatti a mano, autenticazione, moduli HTML e organizzazione in più file. Negli esempi l’app si prova con fetch su una porta libera.
---

## Mettere i middleware nell’ordine giusto {#express-ordine}
sintassi: app.use(funzione) · app.get(percorso, funzione) · next()
cosa: Express esegue middleware e rotte nell’ordine in cui li scrivi: chi risponde interrompe la catena, chi chiama `next()` la lascia proseguire.
cerca: express ordine middleware next catena sequenza app.use rotte ordine esecuzione
livello: base
vedi: node.express-middleware, node.express-404

Un middleware scritto dopo una rotta che risponde non viene mai raggiunto da quella richiesta.

```js prepara
import express from 'express'
import { once } from 'node:events'

const app = express()
const chiedi = async (percorso, opzioni) => {
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const risposta = await fetch(`http://127.0.0.1:${server.address().port}${percorso}`, opzioni)
  const testo = await risposta.text()
  server.close()
  return { stato: risposta.status, intestazioni: risposta.headers, testo }
}
```

```js
const ordine = []
app.use((req, res, next) => { ordine.push('prima'); next() })
app.get('/contatti', (req, res) => { ordine.push('rotta'); res.send('elenco') })
app.use((req, res) => { ordine.push('dopo'); res.status(404).send('non trovato') })

await chiedi('/contatti')
await chiedi('/altro')
console.log(ordine)
```

```uscita
[ 'prima', 'rotta', 'prima', 'dopo' ]
```

## Rispondere 404 alle rotte che non esistono {#express-404}
sintassi: app.use((req, res) => res.status(404).json({ … }))
cosa: Un middleware senza percorso, scritto dopo tutte le rotte, risponde a ogni richiesta che nessuna rotta ha preso: è la gestione del 404.
cerca: 404 not found rotta inesistente pagina non trovata express fallback ultimo middleware
livello: base
vedi: node.express-ordine

```js prepara
import express from 'express'
import { once } from 'node:events'

const app = express()
const chiedi = async (percorso, opzioni) => {
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const risposta = await fetch(`http://127.0.0.1:${server.address().port}${percorso}`, opzioni)
  const testo = await risposta.text()
  server.close()
  return { stato: risposta.status, intestazioni: risposta.headers, testo }
}
```

```js
app.get('/contatti', (req, res) => res.json([]))

app.use((req, res) => {
  res.status(404).json({ errore: 'non trovato', percorso: req.path })
})

const { stato, testo } = await chiedi('/rubrica')
console.log(stato, testo)
```

```uscita
404 {"errore":"non trovato","percorso":"/rubrica"}
```

## Lanciare errori con il codice HTTP {#express-errore-http}
sintassi: class ErroreHttp extends Error { stato } · app.use((errore, req, res, next) => …)
cosa: Un errore con un campo `stato` permette alle rotte di lanciare `404` o `400` con `throw`; un solo gestore in fondo li trasforma in risposte.
cerca: errore http status codice custom error handler throw 404 400 express gestione
livello: medio
vedi: node.express-errori

Per gli errori 500 non mandare al client il messaggio interno: registrali e rispondi con un testo generico.

```js prepara
import express from 'express'
import { once } from 'node:events'

const app = express()
const chiedi = async (percorso, opzioni) => {
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const risposta = await fetch(`http://127.0.0.1:${server.address().port}${percorso}`, opzioni)
  const testo = await risposta.text()
  server.close()
  return { stato: risposta.status, intestazioni: risposta.headers, testo }
}
```

```js
class ErroreHttp extends Error {
  constructor(stato, messaggio) { super(messaggio); this.stato = stato }
}

app.get('/contatti/:id', (req, res) => {
  if (req.params.id !== '1') throw new ErroreHttp(404, 'contatto non trovato')
  res.json({ id: 1, nome: 'Anna Bianchi' })
})
app.use((errore, req, res, next) => res.status(errore.stato ?? 500).json({ errore: errore.message }))

const { stato, testo } = await chiedi('/contatti/9')
console.log(stato, testo)
```

```uscita
404 {"errore":"contatto non trovato"}
```

## Impostare e leggere i cookie {#express-cookie}
sintassi: res.cookie(nome, valore, { httpOnly, secure, sameSite, maxAge }) · parse(req.headers.cookie)
cosa: `res.cookie` aggiunge l’intestazione `Set-Cookie`; per leggere i cookie in arrivo usi `parse` del pacchetto `cookie` (Express non ha `req.cookies` senza `cookie-parser`).
cerca: cookie res.cookie set-cookie httpOnly sameSite secure maxAge sessione cookie-parser req.cookies
concetto: rete.cookie
livello: base
vedi: node.fetch-cookie

Per i cookie di sessione usa sempre `httpOnly` (illeggibile da JavaScript) e, su HTTPS, `secure`. Si installa con `npm install cookie`.

```js prepara
import express from 'express'
import { once } from 'node:events'

const app = express()
const chiedi = async (percorso, opzioni) => {
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const risposta = await fetch(`http://127.0.0.1:${server.address().port}${percorso}`, opzioni)
  const testo = await risposta.text()
  server.close()
  return { stato: risposta.status, intestazioni: risposta.headers, testo }
}
```

```js
import { parse } from 'cookie'

app.get('/entra', (req, res) => {
  res.cookie('sessione', 'abc123', { httpOnly: true, sameSite: 'lax', maxAge: 3600_000 }).send('ok')
})
app.get('/profilo', (req, res) => res.send(`sessione: ${parse(req.headers.cookie ?? '').sessione}`))

const entrata = await chiedi('/entra')
const cookie = entrata.intestazioni.getSetCookie()[0]
console.log(cookie.split('; ').slice(0, 3))
console.log((await chiedi('/profilo', { headers: { Cookie: cookie.split(';')[0] } })).testo)
```

```uscita
[ 'sessione=abc123', 'Max-Age=3600', 'Path=/' ]
sessione: abc123
```

## Mandare eventi al browser con SSE {#express-sse}
sintassi: res.set('Content-Type', 'text/event-stream') · res.write(`data: …\n\n`)
cosa: Con Server-Sent Events il server tiene aperta la risposta e manda messaggi quando vuole; il browser li riceve con `EventSource`. È più semplice di WebSocket se serve solo il verso server→client.
cerca: sse server-sent events text/event-stream eventsource push notifiche tempo reale flushHeaders streaming
concetto: rete.eventi-server
livello: medio
vedi: node.fetch-sse-client

Ogni messaggio finisce con una riga vuota. Ascolta `req.on('close')` per smettere di scrivere quando il client se ne va.

```js prepara
import express from 'express'
import { once } from 'node:events'

const app = express()
const chiedi = async (percorso, opzioni) => {
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const risposta = await fetch(`http://127.0.0.1:${server.address().port}${percorso}`, opzioni)
  const testo = await risposta.text()
  server.close()
  return { stato: risposta.status, intestazioni: risposta.headers, testo }
}
```

```js
app.get('/eventi', async (req, res) => {
  res.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' })
  res.flushHeaders()
  for (const n of [1, 2, 3]) {
    res.write(`data: messaggio ${n}\n\n`)
    await new Promise((ok) => setTimeout(ok, 20))
  }
  res.end()
})

console.log((await chiedi('/eventi')).testo.trim().split('\n\n'))
```

```uscita
[ 'data: messaggio 1', 'data: messaggio 2', 'data: messaggio 3' ]
```

## Far scaricare un file con res.download {#express-download}
sintassi: res.download(percorsoAssoluto, nomeProposto)
cosa: `res.download` manda il file con l’intestazione `Content-Disposition: attachment`: il browser lo salva con il nome che scegli invece di mostrarlo.
cerca: download scaricare file res.download sendFile attachment content-disposition esportare csv allegato
concetto: rete.risposta-file
livello: base
vedi: node.express-statici

Il percorso deve essere assoluto (o indicare `root`): non usare mai un percorso preso dall’utente senza controllarlo.

```js prepara
import express from 'express'
import { once } from 'node:events'
import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const app = express()
const chiedi = async (percorso, opzioni) => {
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const risposta = await fetch(`http://127.0.0.1:${server.address().port}${percorso}`, opzioni)
  const testo = await risposta.text()
  server.close()
  return { stato: risposta.status, intestazioni: risposta.headers, testo }
}
await writeFile('rubrica.csv', 'nome,citta\nAnna,Roma\n')
```

```js
app.get('/esporta', (req, res) => {
  res.download(join(process.cwd(), 'rubrica.csv'), 'contatti.csv')
})

const { stato, intestazioni, testo } = await chiedi('/esporta')
console.log(stato, intestazioni.get('content-disposition'))
console.log(testo.trim())
```

```uscita
200 attachment; filename=contatti.csv
nome,citta
Anna,Roma
```

## Abilitare CORS con un middleware {#express-cors-mano}
sintassi: res.set('Access-Control-Allow-Origin', origine) · risposta 204 alle richieste OPTIONS
cosa: Il browser blocca le richieste tra siti diversi se il server non le permette: un middleware aggiunge le intestazioni `Access-Control-*` e risponde 204 alla richiesta preliminare `OPTIONS`.
cerca: cors access-control-allow-origin preflight options cross-origin express middleware cors package origine consentita
concetto: rete.cors
livello: base
vedi: node.server-cors

Scrivi l’origine esatta, non `*`, se la richiesta porta cookie. Per casi complessi esiste il pacchetto `cors`.

```js prepara
import express from 'express'
import { once } from 'node:events'

const app = express()
const chiedi = async (percorso, opzioni) => {
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const risposta = await fetch(`http://127.0.0.1:${server.address().port}${percorso}`, opzioni)
  const testo = await risposta.text()
  server.close()
  return { stato: risposta.status, intestazioni: risposta.headers, testo }
}
```

```js
app.use((req, res, next) => {
  res.set('Access-Control-Allow-Origin', 'https://rubrica.example.com')
  res.set('Access-Control-Allow-Methods', 'GET, POST')
  res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  if (req.method === 'OPTIONS') return res.sendStatus(204)
  next()
})
app.get('/contatti', (req, res) => res.json([]))

const preflight = await chiedi('/contatti', { method: 'OPTIONS' })
console.log(preflight.stato, preflight.intestazioni.get('access-control-allow-methods'))
```

```uscita
204 GET, POST
```

## Limitare le richieste di ogni client {#express-limita-richieste}
sintassi: contatore per indirizzo (req.ip) → 429 Too Many Requests
cosa: Un middleware conta le richieste di ogni indirizzo e, oltre il limite, risponde `429` con `Retry-After`: protegge dal sovraccarico e dai tentativi di indovinare le password.
cerca: rate limit limitare richieste 429 too many requests retry-after throttling express-rate-limit ip
concetto: rete.limita-richieste
livello: medio
vedi: node.express-trust-proxy

Un contatore in memoria si azzera al riavvio e non vale tra più processi: per la produzione usa `express-rate-limit` con Redis.

```js prepara
import express from 'express'
import { once } from 'node:events'

const app = express()
const chiedi = async (percorso, opzioni) => {
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const risposta = await fetch(`http://127.0.0.1:${server.address().port}${percorso}`, opzioni)
  const testo = await risposta.text()
  server.close()
  return { stato: risposta.status, intestazioni: risposta.headers, testo }
}
```

```js
const conteggi = new Map()

app.use((req, res, next) => {
  const quante = (conteggi.get(req.ip) ?? 0) + 1
  conteggi.set(req.ip, quante)
  if (quante > 2) return res.status(429).set('Retry-After', '60').send('troppe richieste')
  next()
})
app.get('/', (req, res) => res.send('ok'))

const stati = []
for (let i = 0; i < 4; i++) stati.push((await chiedi('/')).stato)
console.log(stati)
```

```uscita
[ 200, 200, 429, 429 ]
```

## Sapere l’indirizzo vero dietro un proxy {#express-trust-proxy}
sintassi: app.set('trust proxy', true) · req.ip
cosa: Dietro un proxy inverso (nginx, un servizio cloud) l’indirizzo del client arriva in `X-Forwarded-For`: con `trust proxy` Express lo usa per `req.ip` e per `req.protocol`.
cerca: trust proxy x-forwarded-for req.ip proxy inverso nginx indirizzo client protocollo https cloud
concetto: rete.ip-client
livello: medio
vedi: node.express-limita-richieste

In produzione indica quanti proxy hai (`app.set('trust proxy', 1)`): con `true` un client può falsificare l’intestazione.

```js prepara
import express from 'express'
import { once } from 'node:events'

const app = express()
const chiedi = async (percorso, opzioni) => {
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const risposta = await fetch(`http://127.0.0.1:${server.address().port}${percorso}`, opzioni)
  const testo = await risposta.text()
  server.close()
  return { stato: risposta.status, intestazioni: risposta.headers, testo }
}
```

```js
app.set('trust proxy', true)
app.get('/ip', (req, res) => res.send(req.ip))

const risposta = await chiedi('/ip', { headers: { 'X-Forwarded-For': '203.0.113.7' } })
console.log(risposta.testo)
```

```uscita
203.0.113.7
```

## Nascondere Express e aggiungere intestazioni {#express-helmet-mano}
sintassi: app.disable('x-powered-by') · res.set('X-Frame-Options', 'DENY')
cosa: Per impostazione Express dichiara `X-Powered-By: Express`, utile a chi cerca falle note. Disattivalo e aggiungi le intestazioni di sicurezza con un middleware (o con `helmet`).
cerca: x-powered-by helmet intestazioni sicurezza express nosniff x-frame-options nascondere versione hardening
concetto: sicurezza.intestazioni
livello: base
vedi: node.sec-intestazioni

```js prepara
import express from 'express'
import { once } from 'node:events'

const app = express()
const chiedi = async (percorso, opzioni) => {
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const risposta = await fetch(`http://127.0.0.1:${server.address().port}${percorso}`, opzioni)
  const testo = await risposta.text()
  server.close()
  return { stato: risposta.status, intestazioni: risposta.headers, testo }
}
```

```js
app.disable('x-powered-by')
app.use((req, res, next) => {
  res.set({ 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY' })
  next()
})
app.get('/', (req, res) => res.send('ok'))

const { intestazioni } = await chiedi('/')
console.log(intestazioni.get('x-powered-by'), intestazioni.get('x-frame-options'))
```

```uscita
null DENY
```

## Controllare i campi con un middleware {#express-valida-campi}
sintassi: const richiedi = (...campi) => (req, res, next) => { … }
cosa: Una funzione che restituisce un middleware permette di dichiarare i campi obbligatori sulla rotta: se ne manca uno risponde `400` con l’elenco, senza toccare il gestore.
cerca: validazione middleware body campi obbligatori 400 express zod joi richiesta factory controllo
concetto: sicurezza.validazione-input
livello: base
vedi: node.sec-validazione, node.express-json

```js prepara
import express from 'express'
import { once } from 'node:events'

const app = express()
const chiedi = async (percorso, opzioni) => {
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const risposta = await fetch(`http://127.0.0.1:${server.address().port}${percorso}`, opzioni)
  const testo = await risposta.text()
  server.close()
  return { stato: risposta.status, intestazioni: risposta.headers, testo }
}
```

```js
const richiedi = (...campi) => (req, res, next) => {
  const mancanti = campi.filter((campo) => !req.body?.[campo])
  if (mancanti.length > 0) return res.status(400).json({ mancanti })
  next()
}

app.use(express.json())
app.post('/contatti', richiedi('nome', 'email'), (req, res) => res.status(201).json(req.body))

const intestazioni = { 'Content-Type': 'application/json' }
const r = await chiedi('/contatti', { method: 'POST', headers: intestazioni, body: '{"nome":"Anna"}' })
console.log(r.stato, r.testo)
```

```uscita
400 {"mancanti":["email"]}
```

## Proteggere un gruppo di rotte con un token {#express-proteggi}
sintassi: app.use('/privato', controllaToken)
cosa: Montando un middleware di autenticazione su un prefisso, tutte le rotte sotto quel prefisso richiedono il token; le altre restano pubbliche.
cerca: autenticazione middleware token bearer 401 proteggere rotte privato authorization express accesso
concetto: rete.verifica-token
livello: base
vedi: node.fetch-autenticazione, node.timing-safe-equal

Nei programmi veri il token viene da `process.env` e si confronta con `timingSafeEqual`, o è un JWT verificato.

```js prepara
import express from 'express'
import { once } from 'node:events'

const app = express()
const chiedi = async (percorso, opzioni) => {
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const risposta = await fetch(`http://127.0.0.1:${server.address().port}${percorso}`, opzioni)
  const testo = await risposta.text()
  server.close()
  return { stato: risposta.status, intestazioni: risposta.headers, testo }
}
```

```js
const controllaToken = (req, res, next) => {
  if (req.get('Authorization') !== 'Bearer segreto123') return res.status(401).json({ errore: 'non autorizzato' })
  next()
}

app.get('/pubblico', (req, res) => res.send('aperto'))
app.use('/privato', controllaToken)
app.get('/privato/contatti', (req, res) => res.json(['Anna Bianchi']))

const valido = { headers: { Authorization: 'Bearer segreto123' } }
console.log((await chiedi('/pubblico')).stato, (await chiedi('/privato/contatti')).stato)
console.log((await chiedi('/privato/contatti', valido)).stato)
```

```uscita
200 401
200
```

## Caricare i dati di un parametro una volta sola {#express-param}
sintassi: app.param('id', (req, res, next, id) => { … })
cosa: `app.param` esegue una funzione ogni volta che un percorso contiene quel parametro: carichi il contatto una volta e le rotte lo trovano già in `req`.
cerca: app.param router.param parametro percorso precaricare risorsa id middleware parametri express
livello: medio

```js prepara
import express from 'express'
import { once } from 'node:events'

const app = express()
const chiedi = async (percorso, opzioni) => {
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const risposta = await fetch(`http://127.0.0.1:${server.address().port}${percorso}`, opzioni)
  const testo = await risposta.text()
  server.close()
  return { stato: risposta.status, intestazioni: risposta.headers, testo }
}
```

```js
const nomi = { 1: 'Anna Bianchi', 2: 'Marco Conti' }

app.param('id', (req, res, next, id) => {
  req.contatto = nomi[id]
  req.contatto ? next() : res.status(404).send('contatto inesistente')
})
app.get('/contatti/:id', (req, res) => res.send(req.contatto))
app.get('/contatti/:id/chiamate', (req, res) => res.send(`chiamate di ${req.contatto}`))

console.log((await chiedi('/contatti/2/chiamate')).testo, (await chiedi('/contatti/9')).stato)
```

```uscita
chiamate di Marco Conti 404
```

## Raggruppare i metodi della stessa rotta {#express-route-catena}
sintassi: app.route(percorso).get(…).put(…).delete(…)
cosa: `app.route` evita di ripetere il percorso: concateni i gestori dei vari metodi HTTP per la stessa risorsa.
cerca: app.route catena get put delete post metodi stessa rotta rest crud percorso
livello: base

```js prepara
import express from 'express'
import { once } from 'node:events'

const app = express()
const chiedi = async (percorso, opzioni) => {
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const risposta = await fetch(`http://127.0.0.1:${server.address().port}${percorso}`, opzioni)
  const testo = await risposta.text()
  server.close()
  return { stato: risposta.status, intestazioni: risposta.headers, testo }
}
```

```js
app.route('/contatti/:id')
  .get((req, res) => res.send(`leggi ${req.params.id}`))
  .put((req, res) => res.send(`aggiorna ${req.params.id}`))
  .delete((req, res) => res.sendStatus(204))

console.log((await chiedi('/contatti/5')).testo)
console.log((await chiedi('/contatti/5', { method: 'PUT' })).testo)
console.log((await chiedi('/contatti/5', { method: 'DELETE' })).stato)
```

```uscita
leggi 5
aggiorna 5
204
```

## Passare dati da un middleware alla rotta {#express-locals}
sintassi: res.locals.nome = valore
cosa: `res.locals` è un oggetto che vive quanto la richiesta: un middleware ci mette l’utente o l’identificatore, le rotte successive lo leggono.
cerca: res.locals req condividere dati middleware richiesta utente contesto request id express stato
livello: base
vedi: node.express-middleware

```js prepara
import express from 'express'
import { once } from 'node:events'

const app = express()
const chiedi = async (percorso, opzioni) => {
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const risposta = await fetch(`http://127.0.0.1:${server.address().port}${percorso}`, opzioni)
  const testo = await risposta.text()
  server.close()
  return { stato: risposta.status, intestazioni: risposta.headers, testo }
}
```

```js
app.use((req, res, next) => {
  res.locals.utente = { nome: 'Anna', ruolo: 'amministratrice' }
  next()
})
app.get('/', (req, res) => res.send(`Benvenuta ${res.locals.utente.nome}, ${res.locals.utente.ruolo}`))

console.log((await chiedi('/')).testo)
```

```uscita
Benvenuta Anna, amministratrice
```

## Leggere i parametri di paginazione dalla query {#express-query-numeri}
sintassi: Number.parseInt(req.query.pagina) || 1
cosa: I parametri della query arrivano come testo e possono mancare o essere assurdi: convertili, dai un valore di riserva e imponi un massimo.
cerca: query paginazione pagina limite parseInt req.query numero validare page limit offset express
livello: base
vedi: node.express-parametri

```js prepara
import express from 'express'
import { once } from 'node:events'

const app = express()
const chiedi = async (percorso, opzioni) => {
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const risposta = await fetch(`http://127.0.0.1:${server.address().port}${percorso}`, opzioni)
  const testo = await risposta.text()
  server.close()
  return { stato: risposta.status, intestazioni: risposta.headers, testo }
}
```

```js
app.get('/contatti', (req, res) => {
  const pagina = Math.max(1, Number.parseInt(req.query.pagina) || 1)
  const perPagina = Math.min(50, Number.parseInt(req.query.perPagina) || 10)
  res.json({ pagina, perPagina })
})

console.log((await chiedi('/contatti?pagina=3&perPagina=500')).testo)
console.log((await chiedi('/contatti?pagina=abc')).testo)
```

```uscita
{"pagina":3,"perPagina":50}
{"pagina":1,"perPagina":10}
```

## Leggere un modulo HTML inviato dal browser {#express-form-html}
sintassi: app.use(express.urlencoded({ extended: false })) → req.body
cosa: Un `<form>` HTML invia i campi come `application/x-www-form-urlencoded`: il middleware `express.urlencoded` li legge e li mette in `req.body`.
cerca: form html urlencoded req.body post modulo campi express.urlencoded application/x-www-form-urlencoded invio
livello: base
vedi: node.fetch-form

Per i file caricati (`multipart/form-data`) serve un altro pacchetto, come `multer`.

```js prepara
import express from 'express'
import { once } from 'node:events'

const app = express()
const chiedi = async (percorso, opzioni) => {
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const risposta = await fetch(`http://127.0.0.1:${server.address().port}${percorso}`, opzioni)
  const testo = await risposta.text()
  server.close()
  return { stato: risposta.status, intestazioni: risposta.headers, testo }
}
```

```js
app.use(express.urlencoded({ extended: false }))
app.post('/contatti', (req, res) => res.send(`ricevuto ${req.body.nome} di ${req.body.citta}`))

const modulo = new URLSearchParams({ nome: 'Anna', citta: 'Roma' })
const risposta = await chiedi('/contatti', { method: 'POST', body: modulo })
console.log(risposta.testo)
```

```uscita
ricevuto Anna di Roma
```

## Limitare la dimensione del JSON ricevuto {#express-json-limite}
sintassi: express.json({ limit: '100kb' })
cosa: `express.json` rifiuta con `413` i corpi più grandi del limite (predefinito 100 kb): impostalo in base ai dati che ti aspetti davvero.
cerca: express.json limit 413 payload too large dimensione body limite json bodyParser upload
concetto: rete.limite-corpo
livello: base
vedi: node.sec-limite-corpo

```js prepara
import express from 'express'
import { once } from 'node:events'

const app = express()
const chiedi = async (percorso, opzioni) => {
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const risposta = await fetch(`http://127.0.0.1:${server.address().port}${percorso}`, opzioni)
  const testo = await risposta.text()
  server.close()
  return { stato: risposta.status, intestazioni: risposta.headers, testo }
}
```

```js
app.use(express.json({ limit: '100b' }))
app.post('/', (req, res) => res.json({ campi: Object.keys(req.body).length }))

const invia = (corpo) => chiedi('/', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(corpo),
})
console.log((await invia({ nome: 'Anna' })).stato, (await invia({ nota: 'x'.repeat(500) })).stato)
```

```uscita
200 413
```

## Servire file statici con la cache del browser {#express-statici-cache}
sintassi: express.static(cartella, { maxAge: '1d', index: false })
cosa: Le opzioni di `express.static` controllano `Cache-Control` e altro: con `maxAge` il browser riusa i file senza richiederli di nuovo.
cerca: express.static maxAge cache-control etag immutable index dotfiles file statici css js cache
livello: base
vedi: node.express-statici

Per file con il contenuto nel nome (`app.3f9a.js`) puoi usare `immutable: true` e un `maxAge` lungo.

```js prepara
import express from 'express'
import { once } from 'node:events'

const app = express()
const chiedi = async (percorso, opzioni) => {
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const risposta = await fetch(`http://127.0.0.1:${server.address().port}${percorso}`, opzioni)
  const testo = await risposta.text()
  server.close()
  return { stato: risposta.status, intestazioni: risposta.headers, testo }
}
```

```text prepara
file: pubblica/stile.css
body { font-family: sans-serif }
```

```js
app.use(express.static('pubblica', { maxAge: '1d', index: false }))

const { stato, intestazioni } = await chiedi('/stile.css')
console.log(stato, intestazioni.get('cache-control'))
console.log(intestazioni.get('content-type'))
```

```uscita
200 public, max-age=86400
text/css; charset=utf-8
```

## Dividere l’applicazione in più file {#express-organizza}
sintassi: export const contatti = Router() · app.use('/api/contatti', contatti)
cosa: Ogni gruppo di rotte vive in un file con il suo `Router`; il file principale li monta con un prefisso. L’app resta leggibile anche con molte rotte.
cerca: organizzare progetto express router moduli file struttura cartelle rotte separate architettura mvc
livello: medio
vedi: node.express-router

```js prepara
import express from 'express'
import { once } from 'node:events'

const app = express()
const chiedi = async (percorso, opzioni) => {
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const risposta = await fetch(`http://127.0.0.1:${server.address().port}${percorso}`, opzioni)
  const testo = await risposta.text()
  server.close()
  return { stato: risposta.status, intestazioni: risposta.headers, testo }
}
```

```text prepara
file: rotte/contatti.mjs
import { Router } from 'express'

export const contatti = Router()
contatti.get('/', (req, res) => res.json(['Anna Bianchi', 'Marco Conti']))
```

```js
import { contatti } from './rotte/contatti.mjs'

app.use('/api/contatti', contatti)

console.log((await chiedi('/api/contatti')).testo)
```

```uscita
["Anna Bianchi","Marco Conti"]
```
