---
argomento: api-web
titolo: API web
intro: Server REST per la rubrica senza librerie, client robusti con fetch e urllib, validazione, errori uniformi, paginazione, token, limiti, cache ed eventi dal server. Ogni ricetta avvia il server, lo interroga e lo chiude.
---

## Node: server REST JSON per la rubrica {#api-rest-node}
tipo: ricetta
cosa: Un’API completa per i contatti con il solo `node:http`: elenco con filtro, lettura, creazione, modifica, cancellazione, errori in JSON; poi un test che la interroga con `fetch` e la chiude.
cerca: rest crud createServer rotte endpoint get post patch delete node:http
livello: base
vedi: node.server-rotte, node.server-json-entrata, node.server-risposta-json, node.fetch-post

`listen(0)` chiede al sistema una porta libera: il programma di prova non si scontra mai con un altro server già acceso. La porta vera si legge da `server.address().port`.

### 1. Rispondere sempre in JSON
cosa: Una funzione sola imposta stato, tipo e corpo: tutte le risposte, errori compresi, hanno la stessa forma.

```js
function rispondi(res, stato, dati) {
  res.writeHead(stato, { 'Content-Type': 'application/json; charset=utf-8' })
  res.end(dati === undefined ? '' : JSON.stringify(dati))
}
```

### 2. Leggere il corpo con un limite
cosa: Il corpo arriva a pezzi: si accumula con `for await` e si interrompe se supera la dimensione massima.

```js
async function leggiCorpo(req, limite = 10_000) {
  let testo = ''
  for await (const pezzo of req) {
    testo += pezzo
    if (testo.length > limite) throw errore(413, 'Corpo troppo grande')
  }
  try { return JSON.parse(testo) } catch { throw errore(400, 'JSON non valido') }
}
```

### 3. Riconoscere la rotta
cosa: Un’espressione regolare separa `/contatti` da `/contatti/7`; `URL` legge i parametri dopo il `?`.

```js
const url = new URL(req.url, 'http://localhost')
const trovata = /^\/contatti(?:\/(\d+))?$/.exec(url.pathname)
const id = trovata?.[1] ? Number(trovata[1]) : null
```

### 4. Gestire i metodi
cosa: `POST` crea e risponde 201 con `Location`; `PATCH` cambia solo i campi inviati; `DELETE` risponde 204 senza corpo.

```js
if (req.method === 'PATCH') {
  const aggiornato = { ...contatto, ...pulisci(await leggiCorpo(req)), id }
  contatti.set(id, aggiornato)
  return rispondi(res, 200, aggiornato)
}
```

### 5. Trasformare le eccezioni in risposte
cosa: Gli errori previsti portano il loro stato; quelli imprevisti diventano 500 senza mostrare dettagli interni.

```js
} catch (e) {
  rispondi(res, e.stato ?? 500, { errore: e.stato ? e.message : 'Errore interno' })
}
```

### 6. Provare l’API e chiuderla
cosa: Si avvia sulla porta 0, si aspetta `listening`, si fanno le chiamate e si chiude con `server.close()`.

```js
server.listen(0, '127.0.0.1')
await once(server, 'listening')
const base = `http://127.0.0.1:${server.address().port}`
```

### Completo

```js
import { createServer } from 'node:http'
import { once } from 'node:events'

const contatti = new Map([
  [1, { id: 1, nome: 'Anna', cognome: 'Bianchi', citta: 'Roma' }],
  [2, { id: 2, nome: 'Marco', cognome: 'Conti', citta: 'Milano' }],
  [3, { id: 3, nome: 'Giulia', cognome: 'Amato', citta: 'Torino' }],
])
let prossimoId = 4

const errore = (stato, messaggio) => Object.assign(new Error(messaggio), { stato })

function rispondi(res, stato, dati) {
  res.writeHead(stato, { 'Content-Type': 'application/json; charset=utf-8' })
  res.end(dati === undefined ? '' : JSON.stringify(dati))
}

async function leggiCorpo(req, limite = 10_000) {
  let testo = ''
  for await (const pezzo of req) {
    testo += pezzo
    if (testo.length > limite) throw errore(413, 'Corpo troppo grande')
  }
  try { return JSON.parse(testo) } catch { throw errore(400, 'JSON non valido') }
}

function pulisci(dati, completo = false) {
  if (typeof dati !== 'object' || dati === null) throw errore(400, 'Serve un oggetto JSON')
  if ((completo || 'nome' in dati) && !String(dati.nome ?? '').trim()) throw errore(422, 'Il nome è obbligatorio')
  const campi = {}
  for (const k of ['nome', 'cognome', 'citta']) if (k in dati) campi[k] = String(dati[k]).trim()
  return campi
}

async function gestisci(req, res) {
  try {
    const url = new URL(req.url, 'http://localhost')
    const trovata = /^\/contatti(?:\/(\d+))?$/.exec(url.pathname)
    if (!trovata) throw errore(404, 'Risorsa inesistente')
    const id = trovata[1] ? Number(trovata[1]) : null

    if (id === null) {
      if (req.method === 'GET') {
        const citta = url.searchParams.get('citta')
        return rispondi(res, 200, [...contatti.values()].filter((c) => !citta || c.citta === citta))
      }
      if (req.method === 'POST') {
        const nuovo = { id: prossimoId++, ...pulisci(await leggiCorpo(req), true) }
        contatti.set(nuovo.id, nuovo)
        res.setHeader('Location', `/contatti/${nuovo.id}`)
        return rispondi(res, 201, nuovo)
      }
      res.setHeader('Allow', 'GET, POST')
      throw errore(405, 'Metodo non ammesso')
    }

    const contatto = contatti.get(id)
    if (!contatto) throw errore(404, `Contatto ${id} inesistente`)
    if (req.method === 'GET') return rispondi(res, 200, contatto)
    if (req.method === 'PUT' || req.method === 'PATCH') {
      const campi = pulisci(await leggiCorpo(req), req.method === 'PUT')
      const aggiornato = req.method === 'PUT' ? { id, ...campi } : { ...contatto, ...campi, id }
      contatti.set(id, aggiornato)
      return rispondi(res, 200, aggiornato)
    }
    if (req.method === 'DELETE') {
      contatti.delete(id)
      return rispondi(res, 204)
    }
    res.setHeader('Allow', 'GET, PUT, PATCH, DELETE')
    throw errore(405, 'Metodo non ammesso')
  } catch (e) {
    if (!e.stato) console.error(e)
    rispondi(res, e.stato ?? 500, { errore: e.stato ? e.message : 'Errore interno' })
  }
}

const server = createServer(gestisci)
server.listen(0, '127.0.0.1')
await once(server, 'listening')
const base = `http://127.0.0.1:${server.address().port}`

async function chiama(metodo, percorso, corpo) {
  const risposta = await fetch(base + percorso, {
    method: metodo,
    headers: corpo === undefined ? {} : { 'Content-Type': 'application/json' },
    body: corpo === undefined ? undefined : typeof corpo === 'string' ? corpo : JSON.stringify(corpo),
  })
  const testo = await risposta.text()
  console.log(`${metodo} ${percorso} -> ${risposta.status} ${testo}`.trimEnd())
}

await chiama('GET', '/contatti?citta=Milano')
await chiama('POST', '/contatti', { nome: 'Luca', cognome: 'Ferri', citta: 'Milano' })
await chiama('GET', '/contatti/4')
await chiama('PATCH', '/contatti/2', { citta: 'Bologna' })
await chiama('DELETE', '/contatti/3')
await chiama('GET', '/contatti/3')
await chiama('POST', '/contatti', { cognome: 'Senza nome' })
await chiama('POST', '/contatti', '{rotto')
await chiama('DELETE', '/contatti')
await chiama('GET', '/gruppi')
server.close()
```

```uscita
GET /contatti?citta=Milano -> 200 [{"id":2,"nome":"Marco","cognome":"Conti","citta":"Milano"}]
POST /contatti -> 201 {"id":4,"nome":"Luca","cognome":"Ferri","citta":"Milano"}
GET /contatti/4 -> 200 {"id":4,"nome":"Luca","cognome":"Ferri","citta":"Milano"}
PATCH /contatti/2 -> 200 {"id":2,"nome":"Marco","cognome":"Conti","citta":"Bologna"}
DELETE /contatti/3 -> 204
GET /contatti/3 -> 404 {"errore":"Contatto 3 inesistente"}
POST /contatti -> 422 {"errore":"Il nome è obbligatorio"}
POST /contatti -> 400 {"errore":"JSON non valido"}
DELETE /contatti -> 405 {"errore":"Metodo non ammesso"}
GET /gruppi -> 404 {"errore":"Risorsa inesistente"}
```

## Python: server REST con http.server {#api-rest-python}
tipo: ricetta
cosa: La stessa API della rubrica con la libreria standard di Python: `BaseHTTPRequestHandler` per le rotte, server in un thread, client `urllib` che la interroga e poi la spegne.
cerca: http.server BaseHTTPRequestHandler ThreadingHTTPServer rest api json urllib thread shutdown
livello: base
vedi: py.httpserver-base, py.httpserver-json, py.httpserver-post, py.urllib-json

`http.server` va bene per prove, strumenti interni e test; per un servizio esposto su internet usa un framework con un server di produzione. Con `ThreadingHTTPServer` ogni richiesta ha il suo thread: i dati condivisi vanno protetti con un `Lock`.

### 1. Un metodo per ogni verbo HTTP
cosa: Il server chiama `do_GET`, `do_POST`… a seconda del metodo; un metodo mancante produce da solo un 501.

```python
class Gestore(BaseHTTPRequestHandler):
    def do_GET(self):
        self.esegui(self.leggi)

    def do_POST(self):
        self.esegui(self.crea)
```

### 2. Rispondere in JSON
cosa: Stato, intestazioni, riga vuota, corpo: `Content-Length` permette al client di sapere quando la risposta è finita.

```python
corpo = json.dumps(dati, ensure_ascii=False).encode("utf-8")
self.send_response(stato)
self.send_header("Content-Type", "application/json; charset=utf-8")
self.send_header("Content-Length", str(len(corpo)))
self.end_headers()
self.wfile.write(corpo)
```

### 3. Leggere il corpo della richiesta
cosa: Si leggono esattamente `Content-Length` byte da `rfile`.

```python
lunghezza = int(self.headers.get("Content-Length", 0))
dati = json.loads(self.rfile.read(lunghezza) or b"null")
```

### 4. Avviare il server in un thread
cosa: La porta 0 sceglie una porta libera; `serve_forever` gira in un thread separato e `shutdown` lo ferma.

```python
server = ThreadingHTTPServer(("127.0.0.1", 0), Gestore)
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.server_port}"
```

### 5. Interrogarlo e leggere anche gli errori
cosa: `urlopen` solleva `HTTPError` per gli stati 4xx e 5xx: l’eccezione contiene comunque stato e corpo.

```python
try:
    with apri(richiesta, timeout=5) as risposta:
        stato, testo = risposta.status, risposta.read().decode()
except HTTPError as errore:
    stato, testo = errore.code, errore.read().decode()
```

### Completo

```python
import json
import re
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.error import HTTPError
from urllib.parse import parse_qs, urlsplit
from urllib.request import ProxyHandler, Request, build_opener

contatti = {
    1: {"id": 1, "nome": "Anna", "cognome": "Bianchi", "citta": "Roma"},
    2: {"id": 2, "nome": "Marco", "cognome": "Conti", "citta": "Milano"},
    3: {"id": 3, "nome": "Giulia", "cognome": "Amato", "citta": "Torino"},
}
prossimo_id = 4
blocco = threading.Lock()


class ErroreApi(Exception):
    def __init__(self, stato, messaggio):
        super().__init__(messaggio)
        self.stato = stato


class Gestore(BaseHTTPRequestHandler):
    def log_message(self, formato, *argomenti):
        pass  # niente righe di log a ogni richiesta

    def rispondi(self, stato, dati=None):
        corpo = b"" if dati is None else json.dumps(dati, ensure_ascii=False).encode("utf-8")
        self.send_response(stato)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(corpo)))
        self.end_headers()
        self.wfile.write(corpo)

    def corpo(self):
        lunghezza = int(self.headers.get("Content-Length", 0))
        try:
            dati = json.loads(self.rfile.read(lunghezza) or b"null")
        except json.JSONDecodeError:
            raise ErroreApi(400, "JSON non valido")
        if not isinstance(dati, dict) or not str(dati.get("nome", "")).strip():
            raise ErroreApi(422, "Il nome è obbligatorio")
        return {k: str(dati[k]).strip() for k in ("nome", "cognome", "citta") if k in dati}

    def rotta(self):
        url = urlsplit(self.path)
        trovata = re.fullmatch(r"/contatti(?:/(\d+))?", url.path)
        if not trovata:
            raise ErroreApi(404, "Risorsa inesistente")
        return (int(trovata[1]) if trovata[1] else None), parse_qs(url.query)

    def esegui(self, azione):
        try:
            azione(*self.rotta())
        except ErroreApi as errore:
            self.rispondi(errore.stato, {"errore": str(errore)})

    def leggi(self, id, query):
        if id is None:
            citta = query.get("citta", [None])[0]
            return self.rispondi(200, [c for c in contatti.values() if citta in (None, c["citta"])])
        if id not in contatti:
            raise ErroreApi(404, f"Contatto {id} inesistente")
        self.rispondi(200, contatti[id])

    def crea(self, id, query):
        global prossimo_id
        if id is not None:
            raise ErroreApi(405, "Metodo non ammesso")
        dati = self.corpo()
        with blocco:
            nuovo = {"id": prossimo_id, **dati}
            contatti[prossimo_id] = nuovo
            prossimo_id += 1
        self.rispondi(201, nuovo)

    def elimina(self, id, query):
        with blocco:
            if contatti.pop(id, None) is None:
                raise ErroreApi(404, f"Contatto {id} inesistente")
        self.rispondi(204)

    def do_GET(self):
        self.esegui(self.leggi)

    def do_POST(self):
        self.esegui(self.crea)

    def do_DELETE(self):
        self.esegui(self.elimina)


server = ThreadingHTTPServer(("127.0.0.1", 0), Gestore)
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.server_port}"
apri = build_opener(ProxyHandler({})).open  # niente proxy di sistema per 127.0.0.1


def chiama(metodo, percorso, dati=None):
    corpo = None if dati is None else (dati if isinstance(dati, bytes) else json.dumps(dati).encode())
    richiesta = Request(base + percorso, data=corpo, method=metodo, headers={"Content-Type": "application/json"})
    try:
        with apri(richiesta, timeout=5) as risposta:
            stato, testo = risposta.status, risposta.read().decode()
    except HTTPError as errore:
        stato, testo = errore.code, errore.read().decode()
    print(f"{metodo} {percorso} -> {stato} {testo}".rstrip())


chiama("GET", "/contatti?citta=Milano")
chiama("POST", "/contatti", {"nome": "Luca", "cognome": "Ferri", "citta": "Milano"})
chiama("DELETE", "/contatti/3")
chiama("GET", "/contatti/3")
chiama("POST", "/contatti", {"cognome": "Senza nome"})
chiama("POST", "/contatti", b"{rotto")
chiama("GET", "/gruppi")
server.shutdown()
server.server_close()
```

```uscita
GET /contatti?citta=Milano -> 200 [{"id": 2, "nome": "Marco", "cognome": "Conti", "citta": "Milano"}]
POST /contatti -> 201 {"id": 4, "nome": "Luca", "cognome": "Ferri", "citta": "Milano"}
DELETE /contatti/3 -> 204
GET /contatti/3 -> 404 {"errore": "Contatto 3 inesistente"}
POST /contatti -> 422 {"errore": "Il nome è obbligatorio"}
POST /contatti -> 400 {"errore": "JSON non valido"}
GET /gruppi -> 404 {"errore": "Risorsa inesistente"}
```

## JavaScript: fetch con timeout e nuovi tentativi {#api-client-retry}
tipo: ricetta
cosa: Una funzione `richiestaJson` che dà un tempo massimo a ogni tentativo, riprova gli errori temporanei con attese crescenti e non riprova gli errori definitivi come 404.
cerca: fetch retry riprovare timeout AbortSignal backoff esponenziale 503 retry-after errore di rete
livello: medio
vedi: node.fetch-timeout, node.fetch-errore-rete, node.fetch-stato, js.retry-attesa, ricette.auto-bash-ritenta

Riprova da solo solo le richieste che si possono ripetere senza danni (`GET`, `PUT`, `DELETE`): un `POST` ripetuto può creare due ordini. Per i `POST` serve una chiave di idempotenza che il server riconosce.

### 1. Dare un tempo massimo a ogni tentativo
cosa: `AbortSignal.timeout(ms)` interrompe la richiesta con un errore `TimeoutError`.

```js
const risposta = await fetch(url, { ...opzioni, signal: AbortSignal.timeout(timeout) })
```

### 2. Distinguere gli errori temporanei
cosa: 408, 429 e i 5xx possono passare da soli; un 400 o un 404 resterà tale, quindi si esce subito.

```js
const DA_RIPROVARE = new Set([408, 429, 500, 502, 503, 504])
if (!DA_RIPROVARE.has(risposta.status)) throw new ErroreHttp(risposta.status, corpo)
```

### 3. Aspettare sempre di più
cosa: L’attesa raddoppia a ogni tentativo; un po’ di caso evita che mille client riprovino tutti nello stesso istante.

```js
let attesa = attesaBase * 2 ** (tentativo - 1) * (0.5 + Math.random() / 2)
```

### 4. Rispettare Retry-After
cosa: Se il server dice quanti secondi aspettare, si usa il suo valore.

```js
const dopo = Number(risposta.headers.get('retry-after'))
if (dopo > 0) attesa = dopo * 1000
```

### 5. Riconoscere timeout ed errori di rete
cosa: Il timeout ha nome `TimeoutError`; un errore di rete ha il codice di sistema in `errore.cause.code`.

```js
motivo = errore.name === 'TimeoutError' ? 'tempo scaduto' : `rete: ${errore.cause?.code ?? errore.message}`
```

### Completo

```js
import { createServer } from 'node:http'
import { once } from 'node:events'

const attendi = (ms) => new Promise((fatto) => setTimeout(fatto, ms))
const DA_RIPROVARE = new Set([408, 429, 500, 502, 503, 504])

class ErroreHttp extends Error {
  constructor(stato, corpo) {
    super(`HTTP ${stato}: ${corpo}`)
    this.stato = stato
  }
}

async function richiestaJson(url, { tentativi = 4, timeout = 1000, attesaBase = 50, registra = () => {}, ...opzioni } = {}) {
  for (let tentativo = 1; ; tentativo++) {
    let motivo
    let attesa = attesaBase * 2 ** (tentativo - 1) * (0.5 + Math.random() / 2)
    try {
      const risposta = await fetch(url, { ...opzioni, signal: AbortSignal.timeout(timeout) })
      if (risposta.ok) return await risposta.json()
      const corpo = await risposta.text()
      if (!DA_RIPROVARE.has(risposta.status)) throw new ErroreHttp(risposta.status, corpo)
      motivo = `HTTP ${risposta.status}`
      const dopo = Number(risposta.headers.get('retry-after'))
      if (dopo > 0) attesa = dopo * 1000
    } catch (errore) {
      if (errore instanceof ErroreHttp) throw errore
      motivo = errore.name === 'TimeoutError' ? 'tempo scaduto' : `rete: ${errore.cause?.code ?? errore.message}`
    }
    if (tentativo >= tentativi) throw new Error(`Fallito dopo ${tentativi} tentativi (${motivo})`)
    registra(`  tentativo ${tentativo}: ${motivo}, riprovo`)
    await attendi(attesa)
  }
}

// Un server di prova con quattro comportamenti
let instabile = 0
const server = createServer(async (req, res) => {
  if (req.url === '/instabile' && ++instabile <= 2) {
    res.writeHead(503)
    return res.end('occupato')
  }
  if (req.url === '/lento') await attendi(400)
  if (req.url === '/manca') {
    res.writeHead(404)
    return res.end('nessun contatto')
  }
  res.writeHead(200, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify({ percorso: req.url, nome: 'Anna' }))
})
server.listen(0, '127.0.0.1')
await once(server, 'listening')
const base = `http://127.0.0.1:${server.address().port}`

// Una porta su cui non ascolta nessuno
const spento = createServer().listen(0, '127.0.0.1')
await once(spento, 'listening')
const portaSpenta = spento.address().port
spento.close()

const prove = [
  ['instabile', `${base}/instabile`, {}],
  ['lento', `${base}/lento`, { timeout: 100, tentativi: 2 }],
  ['manca', `${base}/manca`, {}],
  ['spento', `http://127.0.0.1:${portaSpenta}/`, { tentativi: 2 }],
]
for (const [nome, url, opzioni] of prove) {
  console.log(`${nome}:`)
  try {
    const dati = await richiestaJson(url, { ...opzioni, registra: console.log })
    console.log('  ok', dati)
  } catch (errore) {
    console.log(`  ${errore.message}`)
  }
}
server.closeAllConnections()
server.close()
```

```uscita
instabile:
  tentativo 1: HTTP 503, riprovo
  tentativo 2: HTTP 503, riprovo
  ok { percorso: '/instabile', nome: 'Anna' }
lento:
  tentativo 1: tempo scaduto, riprovo
  Fallito dopo 2 tentativi (tempo scaduto)
manca:
  HTTP 404: nessun contatto
spento:
  tentativo 1: rete: ECONNREFUSED, riprovo
  Fallito dopo 2 tentativi (rete: ECONNREFUSED)
```

## Node: validare l’input di un’API {#api-valida-input}
tipo: ricetta
cosa: Un validatore a schema senza librerie: tipi, campi obbligatori, lunghezze, email e date, campi sconosciuti; l’API risponde 422 con l’elenco completo degli errori.
cerca: validazione schema input 422 415 obbligatori email data sanitizzare zod
livello: medio
vedi: node.server-json-entrata, ricette.api-rest-node

Il server non si fida mai del client, anche se il modulo nel browser controlla già i campi: chiunque può mandare una richiesta scritta a mano. Restituisci **tutti** gli errori insieme, così chi usa l’API li corregge in un giro solo.

### 1. Descrivere le regole come dati
cosa: Uno schema è un oggetto: per ogni campo tipo e vincoli. Aggiungere un campo non richiede nuovo codice.

```js
const SCHEMA = {
  nome: { tipo: 'string', obbligatorio: true, max: 50 },
  email: { tipo: 'string', formato: 'email' },
  nato: { tipo: 'string', formato: 'data' },
  gruppoId: { tipo: 'number', intero: true, min: 1 },
}
```

### 2. Rifiutare i campi che non esistono
cosa: Un campo sconosciuto è spesso un errore di battitura (`emial`) oppure un tentativo di scrivere dove non si deve (`ruolo`).

```js
for (const campo of Object.keys(dati))
  if (!(campo in schema)) errori.push({ campo, messaggio: 'campo non previsto' })
```

### 3. Controllare ogni regola e raccogliere gli errori
cosa: Gli errori si accumulano in un elenco invece di fermarsi al primo.

```js
if (typeof valore !== regola.tipo) { errori.push({ campo, messaggio: `deve essere di tipo ${regola.tipo}` }); continue }
if (regola.max && valore.length > regola.max) errori.push({ campo, messaggio: `al massimo ${regola.max} caratteri` })
```

### 4. Controllare che una data esista
cosa: `2027-02-30` ha la forma giusta ma non esiste: `Date` la sposta al 2 marzo, e il confronto lo scopre.

```js
const dataValida = (t) => /^\d{4}-\d{2}-\d{2}$/.test(t) && new Date(`${t}T00:00:00Z`).toISOString().startsWith(t)
```

### 5. Rispondere con il codice giusto
cosa: 415 se non è JSON, 400 se il JSON è rotto, 422 se è JSON ma i dati non vanno bene.

```js
if (!req.headers['content-type']?.startsWith('application/json')) return rispondi(res, 415, { errore: 'Serve application/json' })
```

### Completo

```js
import { createServer } from 'node:http'
import { once } from 'node:events'
import { text } from 'node:stream/consumers'

const SCHEMA = {
  nome: { tipo: 'string', obbligatorio: true, max: 50 },
  cognome: { tipo: 'string', max: 50 },
  email: { tipo: 'string', formato: 'email' },
  nato: { tipo: 'string', formato: 'data' },
  preferito: { tipo: 'boolean' },
  gruppoId: { tipo: 'number', intero: true, min: 1 },
}
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const dataValida = (t) => /^\d{4}-\d{2}-\d{2}$/.test(t) && new Date(`${t}T00:00:00Z`).toISOString().startsWith(t)

function valida(dati, schema) {
  if (typeof dati !== 'object' || dati === null || Array.isArray(dati))
    return { errori: [{ campo: null, messaggio: 'serve un oggetto JSON' }] }
  const errori = [], pulito = {}
  for (const campo of Object.keys(dati))
    if (!(campo in schema)) errori.push({ campo, messaggio: 'campo non previsto' })
  for (const [campo, regola] of Object.entries(schema)) {
    let valore = dati[campo]
    if (typeof valore === 'string') valore = valore.trim()
    if (valore === undefined || valore === null || valore === '') {
      if (regola.obbligatorio) errori.push({ campo, messaggio: 'obbligatorio' })
      continue
    }
    if (typeof valore !== regola.tipo) { errori.push({ campo, messaggio: `deve essere di tipo ${regola.tipo}` }); continue }
    if (regola.max && valore.length > regola.max) errori.push({ campo, messaggio: `al massimo ${regola.max} caratteri` })
    if (regola.formato === 'email' && !EMAIL.test(valore)) errori.push({ campo, messaggio: 'email non valida' })
    if (regola.formato === 'data' && !dataValida(valore)) errori.push({ campo, messaggio: 'data inesistente (AAAA-MM-GG)' })
    if (regola.intero && !Number.isInteger(valore)) errori.push({ campo, messaggio: 'deve essere un intero' })
    if (regola.min !== undefined && valore < regola.min) errori.push({ campo, messaggio: `almeno ${regola.min}` })
    pulito[campo] = valore
  }
  return errori.length ? { errori } : { valore: pulito }
}

function rispondi(res, stato, dati) {
  res.writeHead(stato, { 'Content-Type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify(dati))
}

const server = createServer(async (req, res) => {
  if (req.method !== 'POST' || req.url !== '/contatti') return rispondi(res, 404, { errore: 'Risorsa inesistente' })
  if (!req.headers['content-type']?.startsWith('application/json')) return rispondi(res, 415, { errore: 'Serve application/json' })
  let dati
  try {
    dati = JSON.parse(await text(req))
  } catch {
    return rispondi(res, 400, { errore: 'JSON non valido' })
  }
  const { valore, errori } = valida(dati, SCHEMA)
  if (errori) return rispondi(res, 422, { errore: 'Dati non validi', errori })
  rispondi(res, 201, { id: 9, ...valore })
})
server.listen(0, '127.0.0.1')
await once(server, 'listening')
const url = `http://127.0.0.1:${server.address().port}/contatti`

async function invia(corpo, tipo = 'application/json') {
  const risposta = await fetch(url, { method: 'POST', headers: { 'Content-Type': tipo }, body: corpo })
  const dati = await risposta.json()
  console.log(risposta.status, dati.errori ? dati.errori.map((e) => `${e.campo}: ${e.messaggio}`).join('; ') : JSON.stringify(dati))
}

await invia(JSON.stringify({ nome: '  Elena ', cognome: 'Costa', email: 'elena@example.com', nato: '2001-09-15' }))
await invia(JSON.stringify({ cognome: 'x'.repeat(60), email: 'elena@', nato: '2027-02-30', gruppoId: 1.5, ruolo: 'admin' }))
await invia(JSON.stringify({ nome: 'Sara', preferito: 'sì', gruppoId: 0 }))
await invia('[1, 2]')
await invia('{"nome": ')
await invia('nome=Sara', 'application/x-www-form-urlencoded')
server.close()
```

```uscita
201 {"id":9,"nome":"Elena","cognome":"Costa","email":"elena@example.com","nato":"2001-09-15"}
422 ruolo: campo non previsto; nome: obbligatorio; cognome: al massimo 50 caratteri; email: email non valida; nato: data inesistente (AAAA-MM-GG); gruppoId: deve essere un intero
422 preferito: deve essere di tipo boolean; gruppoId: almeno 1
422 null: serve un oggetto JSON
400 {"errore":"JSON non valido"}
415 {"errore":"Serve application/json"}
```

## Node: paginare le risposte di un’API {#api-paginazione}
tipo: ricetta
cosa: Il server restituisce una pagina alla volta con totale e intestazione `Link`; il client segue i collegamenti `next` con un generatore asincrono finché le pagine finiscono.
cerca: paginazione perPagina link rel next totale generatore asincrono for await
livello: medio
vedi: ricette.db-paginazione-ricerca, node.server-parametro, js.await-ciclo

Il client non costruisce gli indirizzi delle pagine: segue quello che il server gli indica. Così il server può cambiare il modo di paginare (numero di pagina, cursore) senza rompere i client.

### 1. Leggere e limitare i parametri
cosa: Pagina e dimensione arrivano come testo nella query: si convertono e si tengono dentro limiti sensati.

```js
const perPagina = Math.min(Math.max(1, Number(url.searchParams.get('perPagina')) || 10), 100)
const pagina = Math.max(1, Number(url.searchParams.get('pagina')) || 1)
```

### 2. Restituire dati e informazioni sulla pagina
cosa: Insieme ai dati, il numero di pagina, il totale e quante pagine ci sono.

```js
const dati = tutti.slice((pagina - 1) * perPagina, pagina * perPagina)
rispondi(res, { dati, pagina, perPagina, totale: tutti.length, pagine })
```

### 3. Indicare la pagina successiva
cosa: L’intestazione `Link` con `rel="next"` contiene l’indirizzo pronto della pagina dopo.

```js
if (pagina < pagine) res.setHeader('Link', `</contatti?pagina=${pagina + 1}&perPagina=${perPagina}>; rel="next"`)
```

### 4. Scorrere tutte le pagine dal client
cosa: Un generatore `async function*` restituisce i contatti uno alla volta e chiede la pagina dopo solo quando serve.

```js
async function* tutti(url) {
  while (url) {
    const risposta = await fetch(url)
    yield* (await risposta.json()).dati
    url = prossima(risposta.headers.get('link'), url)
  }
}
```

### Completo

```js
import { createServer } from 'node:http'
import { once } from 'node:events'

const CONTATTI = ['Anna Bianchi', 'Marco Conti', 'Giulia Amato', 'Luca Ferri', 'Sara Bruni',
  'Paolo Galli', 'Elena Costa', 'Davide Marini'].map((nome, i) => ({ id: i + 1, nome }))

const server = createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost')
  if (url.pathname !== '/contatti') {
    res.writeHead(404)
    return res.end()
  }
  const perPagina = Math.min(Math.max(1, Number(url.searchParams.get('perPagina')) || 10), 100)
  const pagine = Math.max(1, Math.ceil(CONTATTI.length / perPagina))
  const pagina = Math.min(Math.max(1, Number(url.searchParams.get('pagina')) || 1), pagine)
  const dati = CONTATTI.slice((pagina - 1) * perPagina, pagina * perPagina)
  if (pagina < pagine) res.setHeader('Link', `</contatti?pagina=${pagina + 1}&perPagina=${perPagina}>; rel="next"`)
  res.writeHead(200, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify({ dati, pagina, perPagina, totale: CONTATTI.length, pagine }))
})
server.listen(0, '127.0.0.1')
await once(server, 'listening')
const base = `http://127.0.0.1:${server.address().port}`

function prossima(link, attuale) {
  const trovato = /<([^>]+)>;\s*rel="next"/.exec(link ?? '')
  return trovato ? new URL(trovato[1], attuale).href : null
}

let richieste = 0
async function* tutti(url) {
  while (url) {
    const risposta = await fetch(url)
    if (!risposta.ok) throw new Error(`HTTP ${risposta.status}`)
    richieste++
    const pagina = await risposta.json()
    console.log(`  pagina ${pagina.pagina}/${pagina.pagine}: ${pagina.dati.length} contatti`)
    yield* pagina.dati
    url = prossima(risposta.headers.get('link'), url)
  }
}

const prima = await fetch(`${base}/contatti?perPagina=3`)
console.log('Link:', prima.headers.get('link'))
console.log('Corpo:', JSON.stringify(await prima.json()))

console.log('Tutti, 3 per pagina:')
const nomi = []
for await (const contatto of tutti(`${base}/contatti?perPagina=3`)) nomi.push(contatto.nome.split(' ')[0])
console.log(nomi.join(', '), `(${richieste} richieste)`)

console.log('Solo i primi 4:')
richieste = 0
const primi = []
for await (const contatto of tutti(`${base}/contatti?perPagina=3`)) {
  primi.push(contatto.id)
  if (primi.length === 4) break
}
console.log(primi.join(', '), `(${richieste} richieste)`)
server.close()
```

```uscita
Link: </contatti?pagina=2&perPagina=3>; rel="next"
Corpo: {"dati":[{"id":1,"nome":"Anna Bianchi"},{"id":2,"nome":"Marco Conti"},{"id":3,"nome":"Giulia Amato"}],"pagina":1,"perPagina":3,"totale":8,"pagine":3}
Tutti, 3 per pagina:
  pagina 1/3: 3 contatti
  pagina 2/3: 3 contatti
  pagina 3/3: 2 contatti
Anna, Marco, Giulia, Luca, Sara, Paolo, Elena, Davide (3 richieste)
Solo i primi 4:
  pagina 1/3: 3 contatti
  pagina 2/3: 3 contatti
1, 2, 3, 4 (2 richieste)
```

## Python: chiamare un’API JSON con urllib {#api-client-python}
tipo: ricetta
cosa: Un piccolo client riusabile con la sola libreria standard: parametri nell’indirizzo, corpo JSON, token, tempo massimo, nuovi tentativi sui 503 ed errori chiari.
cerca: urllib urlopen Request HTTPError URLError json bearer timeout urlencode client riusabile
livello: base
vedi: py.urllib-json, py.urllib-post, py.urllib-stato, py.urllib-parametri

`HTTPError` è una sottoclasse di `URLError`: nel `try` va intercettata **prima**, altrimenti un 404 verrebbe trattato come un problema di rete.

### 1. Costruire l’indirizzo con i parametri
cosa: `urlencode` mette `&` e `=` e codifica spazi e lettere accentate.

```python
url = self.base + percorso + ("?" + urlencode(query) if query else "")
```

### 2. Preparare intestazioni e corpo
cosa: Il corpo JSON va codificato in byte; il token viaggia nell’intestazione `Authorization`.

```python
intestazioni = {"Accept": "application/json"}
if dati is not None:
    corpo = json.dumps(dati).encode("utf-8")
    intestazioni["Content-Type"] = "application/json"
if self.token:
    intestazioni["Authorization"] = f"Bearer {self.token}"
```

### 3. Inviare con un tempo massimo
cosa: `timeout` vale per la connessione e per ogni lettura: senza, un server bloccato ferma il programma per sempre.

```python
with self.apri(Request(url, data=corpo, headers=intestazioni, method=metodo), timeout=self.timeout) as r:
    testo = r.read().decode("utf-8")
    return json.loads(testo) if testo else None
```

### 4. Tradurre gli errori
cosa: Gli stati 4xx e 5xx diventano un’eccezione del client con stato e messaggio del server; i 502-504 si riprovano prima.

```python
except HTTPError as errore:
    if errore.code in (502, 503, 504) and tentativo < self.tentativi:
        time.sleep(0.05 * 2**tentativo)
        continue
    raise ErroreApi(errore.code, errore.read().decode()) from None
```

### Completo

```python
import json
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.error import HTTPError, URLError
from urllib.parse import parse_qs, urlencode, urlsplit
from urllib.request import ProxyHandler, Request, build_opener


class ErroreApi(Exception):
    def __init__(self, stato, messaggio):
        super().__init__(f"{stato or 'rete'}: {messaggio}")
        self.stato = stato


class ClientApi:
    def __init__(self, base, token=None, timeout=5, tentativi=3):
        self.base, self.token, self.timeout, self.tentativi = base, token, timeout, tentativi
        self.apri = build_opener(ProxyHandler({})).open

    def richiesta(self, metodo, percorso, dati=None, **query):
        url = self.base + percorso + ("?" + urlencode(query) if query else "")
        intestazioni, corpo = {"Accept": "application/json"}, None
        if dati is not None:
            corpo = json.dumps(dati).encode("utf-8")
            intestazioni["Content-Type"] = "application/json"
        if self.token:
            intestazioni["Authorization"] = f"Bearer {self.token}"
        for tentativo in range(1, self.tentativi + 1):
            try:
                richiesta = Request(url, data=corpo, headers=intestazioni, method=metodo)
                with self.apri(richiesta, timeout=self.timeout) as r:
                    testo = r.read().decode("utf-8")
                    return json.loads(testo) if testo else None
            except HTTPError as errore:
                if errore.code in (502, 503, 504) and tentativo < self.tentativi:
                    print(f"  {errore.code}, riprovo")
                    time.sleep(0.05 * 2**tentativo)
                    continue
                messaggio = json.loads(errore.read() or b"{}").get("errore", errore.reason)
                raise ErroreApi(errore.code, messaggio) from None
            except (URLError, TimeoutError) as errore:
                if tentativo < self.tentativi:
                    continue
                raise ErroreApi(None, getattr(errore, "reason", errore)) from None

    def get(self, percorso, **query):
        return self.richiesta("GET", percorso, **query)

    def post(self, percorso, dati):
        return self.richiesta("POST", percorso, dati)


# Un server di prova: elenco filtrabile, scrittura con token, un percorso instabile
CONTATTI = [{"nome": "Anna", "citta": "Roma"}, {"nome": "Marco", "citta": "Milano"}, {"nome": "Luca", "citta": "Milano"}]
instabile = 0


class Gestore(BaseHTTPRequestHandler):
    def log_message(self, *argomenti):
        pass

    def rispondi(self, stato, dati):
        corpo = json.dumps(dati).encode()
        self.send_response(stato)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(corpo)))
        self.end_headers()
        self.wfile.write(corpo)

    def do_GET(self):
        global instabile
        url = urlsplit(self.path)
        if url.path == "/instabile":
            instabile += 1
            return self.rispondi(503, {"errore": "occupato"}) if instabile < 3 else self.rispondi(200, {"ok": True})
        citta = parse_qs(url.query).get("citta", [None])[0]
        self.rispondi(200, [c for c in CONTATTI if citta in (None, c["citta"])])

    def do_POST(self):
        if self.headers.get("Authorization") != "Bearer segreto-di-prova":
            return self.rispondi(401, {"errore": "token mancante o sbagliato"})
        dati = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        self.rispondi(201, {"id": 4, **dati})


server = ThreadingHTTPServer(("127.0.0.1", 0), Gestore)
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.server_port}"

anonimo = ClientApi(base)
print("A Milano:", [c["nome"] for c in anonimo.get("/contatti", citta="Milano")])
print("Instabile:")
print(" ", anonimo.get("/instabile"))
for client in (anonimo, ClientApi(base, token="segreto-di-prova")):
    try:
        print("Creato:", client.post("/contatti", {"nome": "Giulia", "citta": "Torino"}))
    except ErroreApi as errore:
        print("Errore", errore)
server.shutdown()
server.server_close()
try:
    ClientApi(base, timeout=1, tentativi=2).get("/contatti")
except ErroreApi as errore:
    print("Server spento:", errore.stato is None)
```

```uscita
A Milano: ['Marco', 'Luca']
Instabile:
  503, riprovo
  503, riprovo
  {'ok': True}
Errore 401: token mancante o sbagliato
Creato: {'id': 4, 'nome': 'Giulia', 'citta': 'Torino'}
Server spento: True
```

## C#: API minimale con ASP.NET Core {#api-csharp-minimal}
tipo: ricetta
cosa: Un’API REST per la rubrica con le Minimal API di ASP.NET Core in un solo file: rotte raggruppate, risultati tipizzati, avvio su una porta libera e test con `HttpClient`.
cerca: minimal api asp.net core MapGet MapPost MapGroup Results HttpClient kestrel WebApplication
livello: base
vedi: cs.rete-api-server, cs.rete-api-rotta, cs.rete-get-json, cs.rete-post-json

La riga `#:sdk Microsoft.NET.Sdk.Web` trasforma l’app a file singolo in un’app web: ASP.NET Core fa già parte di .NET, nessun pacchetto da scaricare.

### 1. Creare l’applicazione
cosa: `CreateSlimBuilder` prepara un server leggero; i log della console si spengono per tenere pulita l’uscita.

```csharp
var builder = WebApplication.CreateSlimBuilder(args);
builder.Logging.ClearProviders();
var app = builder.Build();
```

### 2. Raggruppare le rotte
cosa: `MapGroup` dà un prefisso comune; i parametri della query e del percorso arrivano come argomenti della funzione.

```csharp
var gruppo = app.MapGroup("/contatti");
gruppo.MapGet("/", (string? citta) => contatti.Values.Where(c => citta is null || c.Citta == citta));
gruppo.MapGet("/{id:int}", (int id) => contatti.TryGetValue(id, out var c) ? Results.Ok(c) : Results.NotFound());
```

### 3. Ricevere un corpo JSON
cosa: Un parametro di tipo record viene letto dal corpo JSON; `Results.Created` risponde 201 con l’intestazione `Location`.

```csharp
gruppo.MapPost("/", (NuovoContatto dati) =>
{
    var c = new Contatto(Interlocked.Increment(ref prossimoId), dati.Nome.Trim(), dati.Citta);
    contatti[c.Id] = c;
    return Results.Created($"/contatti/{c.Id}", c);
});
```

### 4. Avviare su una porta libera e trovarla
cosa: Con la porta 0 il sistema ne sceglie una libera; dopo `StartAsync` l’indirizzo vero si legge dalle funzioni del server.

```csharp
app.Urls.Add("http://127.0.0.1:0");
await app.StartAsync();
var indirizzo = app.Services.GetRequiredService<IServer>().Features.Get<IServerAddressesFeature>()!.Addresses.First();
```

### 5. Interrogarla e fermarla
cosa: `PostAsJsonAsync` e `GetFromJsonAsync` serializzano e leggono il JSON; `StopAsync` spegne il server.

```csharp
using var http = new HttpClient { BaseAddress = new Uri(indirizzo) };
var tutti = await http.GetFromJsonAsync<List<Contatto>>("/contatti");
await app.StopAsync();
```

### Completo

```csharp
#:sdk Microsoft.NET.Sdk.Web
#:property PublishAot=false

using System.Collections.Concurrent;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Hosting.Server;
using Microsoft.AspNetCore.Hosting.Server.Features;

var builder = WebApplication.CreateSlimBuilder(args);
builder.Logging.ClearProviders();
var app = builder.Build();

var contatti = new ConcurrentDictionary<int, Contatto>();
var prossimoId = 0;
foreach (var (nome, citta) in new[] { ("Anna", "Roma"), ("Marco", "Milano"), ("Giulia", "Torino") })
{
    var id = Interlocked.Increment(ref prossimoId);
    contatti[id] = new Contatto(id, nome, citta);
}

var gruppo = app.MapGroup("/contatti");
gruppo.MapGet("/", (string? citta) =>
    contatti.Values.Where(c => citta is null || c.Citta == citta).OrderBy(c => c.Id));
gruppo.MapGet("/{id:int}", (int id) =>
    contatti.TryGetValue(id, out var c) ? Results.Ok(c) : Results.NotFound(new { errore = $"Contatto {id} inesistente" }));
gruppo.MapPost("/", (NuovoContatto dati) =>
{
    if (string.IsNullOrWhiteSpace(dati.Nome))
        return Results.UnprocessableEntity(new { errore = "Serve il nome" });
    var c = new Contatto(Interlocked.Increment(ref prossimoId), dati.Nome.Trim(), dati.Citta);
    contatti[c.Id] = c;
    return Results.Created($"/contatti/{c.Id}", c);
});
gruppo.MapDelete("/{id:int}", (int id) =>
    contatti.TryRemove(id, out _) ? Results.NoContent() : Results.NotFound());

app.Urls.Add("http://127.0.0.1:0");
await app.StartAsync();
var indirizzo = app.Services.GetRequiredService<IServer>().Features.Get<IServerAddressesFeature>()!.Addresses.First();

using var http = new HttpClient { BaseAddress = new Uri(indirizzo) };
async Task Mostra(string metodo, HttpResponseMessage r)
{
    var corpo = await r.Content.ReadAsStringAsync();
    Console.WriteLine($"{metodo} {r.RequestMessage!.RequestUri!.PathAndQuery} -> {(int)r.StatusCode} {corpo}".TrimEnd());
}

await Mostra("GET", await http.GetAsync("/contatti?citta=Milano"));
var creato = await http.PostAsJsonAsync("/contatti", new NuovoContatto("Luca", "Milano"));
await Mostra("POST", creato);
Console.WriteLine($"  Location: {creato.Headers.Location}");
await Mostra("GET", await http.GetAsync("/contatti/4"));
await Mostra("DELETE", await http.DeleteAsync("/contatti/3"));
await Mostra("GET", await http.GetAsync("/contatti/3"));
await Mostra("POST", await http.PostAsJsonAsync("/contatti", new NuovoContatto(" ", null)));

var tutti = await http.GetFromJsonAsync<List<Contatto>>("/contatti");
Console.WriteLine($"Rimasti: {string.Join(", ", tutti!.Select(c => $"{c.Nome} ({c.Citta})"))}");
await app.StopAsync();

record Contatto(int Id, string Nome, string? Citta);
record NuovoContatto(string Nome, string? Citta);
```

```uscita
GET /contatti?citta=Milano -> 200 [{"id":2,"nome":"Marco","citta":"Milano"}]
POST /contatti -> 201 {"id":4,"nome":"Luca","citta":"Milano"}
  Location: /contatti/4
GET /contatti/4 -> 200 {"id":4,"nome":"Luca","citta":"Milano"}
DELETE /contatti/3 -> 204
GET /contatti/3 -> 404 {"errore":"Contatto 3 inesistente"}
POST /contatti -> 422 {"errore":"Serve il nome"}
Rimasti: Anna (Roma), Marco (Milano), Luca (Milano)
```

## Node: risposte di errore uniformi in JSON {#api-errori-json}
tipo: ricetta
cosa: Tutti gli errori dell’API nello stesso formato (Problem Details, RFC 9457): una classe d’errore, un involucro che cattura anche le eccezioni asincrone, 500 senza dettagli interni.
cerca: problem+json rfc 9457 problem details 500 try catch wrapper middleware
livello: medio
vedi: http.rest-errori-problem, http.stato-500, node.server-risposta-json

Un 500 non deve mai mostrare al client il messaggio interno o lo stack: possono contenere percorsi, query SQL o dati di altri utenti. Il dettaglio va nel registro del server, con un identificativo che il client può citare.

### 1. Una classe per gli errori previsti
cosa: Ogni errore porta stato HTTP, titolo e dettaglio; nel codice si lancia con `throw` e l’involucro pensa al resto.

```js
class ErroreApi extends Error {
  constructor(stato, titolo, dettaglio) {
    super(dettaglio ?? titolo)
    Object.assign(this, { stato, titolo, dettaglio })
  }
}
```

### 2. Rispondere nel formato standard
cosa: `application/problem+json` con `type`, `title`, `status`, `detail`, `instance`: i client sanno già leggerlo.

```js
res.writeHead(stato, { 'Content-Type': 'application/problem+json' })
res.end(JSON.stringify({ type: 'about:blank', title: titolo, status: stato, detail: dettaglio, instance: req.url }))
```

### 3. Avvolgere ogni gestore
cosa: L’involucro aspetta il gestore con `await`, così cattura anche gli errori dentro le funzioni asincrone.

```js
const conErrori = (gestore) => async (req, res) => {
  try {
    await gestore(req, res)
  } catch (e) {
    problema(req, res, e)
  }
}
```

### 4. Nascondere i dettagli degli errori imprevisti
cosa: Un errore che non è `ErroreApi` diventa un 500 generico; il messaggio vero resta nel registro con un codice.

```js
if (!(e instanceof ErroreApi)) {
  const codice = `E${++contatoreErrori}`
  registro.push(`${codice} ${e.name}: ${e.message}`)
  e = new ErroreApi(500, 'Errore interno', `Comunica il codice ${codice} all’assistenza`)
}
```

### Completo

```js
import { createServer } from 'node:http'
import { once } from 'node:events'
import { text } from 'node:stream/consumers'

class ErroreApi extends Error {
  constructor(stato, titolo, dettaglio) {
    super(dettaglio ?? titolo)
    Object.assign(this, { stato, titolo, dettaglio })
  }
}

const registro = []
let contatoreErrori = 0

function problema(req, res, e) {
  if (e instanceof SyntaxError) e = new ErroreApi(400, 'JSON non valido', e.message.split('\n')[0])
  if (!(e instanceof ErroreApi)) {
    const codice = `E${++contatoreErrori}`
    registro.push(`${codice} ${e.name}: ${e.message}`)
    e = new ErroreApi(500, 'Errore interno', `Comunica il codice ${codice} all’assistenza`)
  }
  if (e.stato === 405) res.setHeader('Allow', e.ammessi)
  res.writeHead(e.stato, { 'Content-Type': 'application/problem+json' })
  res.end(JSON.stringify({ type: 'about:blank', title: e.titolo, status: e.stato, detail: e.dettaglio, instance: req.url }))
}

const conErrori = (gestore) => async (req, res) => {
  try {
    await gestore(req, res)
  } catch (e) {
    problema(req, res, e)
  }
}

const contatti = new Map([[1, { id: 1, nome: 'Anna' }], [2, { id: 2, nome: 'Marco' }]])

const rotte = {
  '/contatti': {
    GET: () => [...contatti.values()],
    POST: async (req) => {
      const dati = JSON.parse(await text(req))
      if (!dati.nome) throw new ErroreApi(422, 'Dati non validi', 'Il campo nome è obbligatorio')
      return { id: 3, nome: dati.nome }
    },
  },
  '/statistiche': {
    GET: () => {
      const minuti = undefined
      return { media: minuti.totale / contatti.size } // errore di programmazione
    },
  },
}

const server = createServer(conErrori(async (req, res) => {
  const percorso = new URL(req.url, 'http://localhost').pathname
  const metodi = rotte[percorso]
  if (!metodi) throw new ErroreApi(404, 'Risorsa inesistente', `Nessuna risorsa in ${percorso}`)
  const gestore = metodi[req.method]
  if (!gestore) throw Object.assign(new ErroreApi(405, 'Metodo non ammesso'), { ammessi: Object.keys(metodi).join(', ') })
  const risultato = await gestore(req)
  res.writeHead(req.method === 'POST' ? 201 : 200, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify(risultato))
}))
server.listen(0, '127.0.0.1')
await once(server, 'listening')
const base = `http://127.0.0.1:${server.address().port}`

async function prova(metodo, percorso, corpo) {
  const r = await fetch(base + percorso, { method: metodo, body: corpo })
  const tipo = r.headers.get('content-type')
  const allow = r.headers.get('allow') ? ` (Allow: ${r.headers.get('allow')})` : ''
  console.log(`${metodo} ${percorso} -> ${r.status} ${tipo}${allow}`)
  console.log(`  ${await r.text()}`)
}

await prova('GET', '/contatti')
await prova('GET', '/gruppi')
await prova('DELETE', '/contatti')
await prova('POST', '/contatti', '{"nome": ')
await prova('POST', '/contatti', '{"citta": "Roma"}')
await prova('GET', '/statistiche')
console.log('Registro del server:', registro.join('; '))
server.close()
```

```uscita
GET /contatti -> 200 application/json
  [{"id":1,"nome":"Anna"},{"id":2,"nome":"Marco"}]
GET /gruppi -> 404 application/problem+json
  {"type":"about:blank","title":"Risorsa inesistente","status":404,"detail":"Nessuna risorsa in /gruppi","instance":"/gruppi"}
DELETE /contatti -> 405 application/problem+json (Allow: GET, POST)
  {"type":"about:blank","title":"Metodo non ammesso","status":405,"instance":"/contatti"}
POST /contatti -> 400 application/problem+json
  {"type":"about:blank","title":"JSON non valido","status":400,"detail":"Unexpected end of JSON input","instance":"/contatti"}
POST /contatti -> 422 application/problem+json
  {"type":"about:blank","title":"Dati non validi","status":422,"detail":"Il campo nome è obbligatorio","instance":"/contatti"}
GET /statistiche -> 500 application/problem+json
  {"type":"about:blank","title":"Errore interno","status":500,"detail":"Comunica il codice E1 all’assistenza","instance":"/statistiche"}
Registro del server: E1 TypeError: Cannot read properties of undefined (reading 'totale')
```

## Node: proteggere le rotte con un token {#api-token}
tipo: ricetta
cosa: Un token firmato con HMAC che contiene utente, ruolo e scadenza; il server lo verifica a ogni richiesta e risponde 401 se manca o è falso, 403 se il ruolo non è sufficiente.
cerca: autenticazione bearer authorization hmac jwt firma scadenza ruolo 401 403 timingSafeEqual
livello: avanzato
vedi: http.auth-bearer, http.auth-jwt, http.diagnosi-401-403, node.hmac, node.timing-safe-equal

Questo è lo stesso principio di un JWT, ridotto all’osso per capire come funziona. In un progetto vero usa una libreria collaudata (per esempio `jose`) e tieni il segreto fuori dal codice, in una variabile d’ambiente.

### 1. Firmare il contenuto
cosa: Il token è `contenuto.firma`, entrambi in base64url; la firma è un HMAC-SHA256 del contenuto con il segreto del server.

```js
function creaToken(dati) {
  const contenuto = Buffer.from(JSON.stringify(dati)).toString('base64url')
  return `${contenuto}.${firma(contenuto)}`
}
const firma = (testo) => createHmac('sha256', SEGRETO).update(testo).digest('base64url')
```

### 2. Verificare la firma senza fughe di tempo
cosa: `timingSafeEqual` impiega lo stesso tempo qualunque sia il primo carattere diverso: un attaccante non indovina la firma un pezzo alla volta.

```js
const attesa = Buffer.from(firma(contenuto))
const ricevuta = Buffer.from(firmaRicevuta ?? '')
if (attesa.length !== ricevuta.length || !timingSafeEqual(attesa, ricevuta)) return null
```

### 3. Controllare la scadenza
cosa: Un token firmato ma scaduto si rifiuta come uno falso.

```js
const dati = JSON.parse(Buffer.from(contenuto, 'base64url').toString())
if (dati.scade <= Date.now()) return null
```

### 4. Leggere il token dalla richiesta
cosa: Arriva nell’intestazione `Authorization: Bearer …`; il 401 include `WWW-Authenticate` per dire al client che cosa serve.

```js
const [schema, token] = (req.headers.authorization ?? '').split(' ')
const utente = schema === 'Bearer' ? verifica(token) : null
if (!utente) {
  res.setHeader('WWW-Authenticate', 'Bearer')
  return rispondi(res, 401, { errore: 'Accesso richiesto' })
}
```

### 5. Distinguere 401 e 403
cosa: 401 vuol dire «non so chi sei», 403 «so chi sei, ma non puoi farlo».

```js
if (ruoloRichiesto && utente.ruolo !== ruoloRichiesto) return rispondi(res, 403, { errore: 'Permesso negato' })
```

### Completo

```js
import { createServer } from 'node:http'
import { once } from 'node:events'
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

const SEGRETO = process.env.SEGRETO_TOKEN ?? randomBytes(32)
const firma = (testo) => createHmac('sha256', SEGRETO).update(testo).digest('base64url')

function creaToken(utente, ruolo, durataMs = 15 * 60_000) {
  const contenuto = Buffer.from(JSON.stringify({ utente, ruolo, scade: Date.now() + durataMs })).toString('base64url')
  return `${contenuto}.${firma(contenuto)}`
}

function verifica(token) {
  const [contenuto, firmaRicevuta] = String(token).split('.')
  if (!contenuto) return null
  const attesa = Buffer.from(firma(contenuto))
  const ricevuta = Buffer.from(firmaRicevuta ?? '')
  if (attesa.length !== ricevuta.length || !timingSafeEqual(attesa, ricevuta)) return null
  try {
    const dati = JSON.parse(Buffer.from(contenuto, 'base64url').toString())
    return dati.scade > Date.now() ? dati : null
  } catch {
    return null
  }
}

function rispondi(res, stato, dati) {
  res.writeHead(stato, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify(dati))
}

// Ogni rotta dice se è pubblica (null), per utenti registrati ('utente') o solo per 'admin'
const ROTTE = {
  'GET /stato': null,
  'GET /contatti': 'utente',
  'DELETE /contatti': 'admin',
}

const server = createServer((req, res) => {
  const chiave = `${req.method} ${req.url}`
  if (!(chiave in ROTTE)) return rispondi(res, 404, { errore: 'Risorsa inesistente' })
  const richiesto = ROTTE[chiave]
  if (richiesto) {
    const [schema, token] = (req.headers.authorization ?? '').split(' ')
    const utente = schema === 'Bearer' ? verifica(token) : null
    if (!utente) {
      res.setHeader('WWW-Authenticate', 'Bearer')
      return rispondi(res, 401, { errore: 'Accesso richiesto' })
    }
    if (richiesto === 'admin' && utente.ruolo !== 'admin') return rispondi(res, 403, { errore: 'Permesso negato' })
    return rispondi(res, 200, { ok: chiave, utente: utente.utente })
  }
  rispondi(res, 200, { ok: chiave })
})
server.listen(0, '127.0.0.1')
await once(server, 'listening')
const base = `http://127.0.0.1:${server.address().port}`

const marco = creaToken('marco', 'utente')
const anna = creaToken('anna', 'admin')
const scaduto = creaToken('anna', 'admin', -1000)
const [contenuto, firmaMarco] = marco.split('.')
const datiFalsi = JSON.parse(Buffer.from(contenuto, 'base64url').toString())
const falso = `${Buffer.from(JSON.stringify({ ...datiFalsi, ruolo: 'admin' })).toString('base64url')}.${firmaMarco}`

async function prova(descrizione, metodo, percorso, token) {
  const r = await fetch(base + percorso, { method: metodo, headers: token ? { Authorization: `Bearer ${token}` } : {} })
  const extra = r.headers.get('www-authenticate') ? ` [WWW-Authenticate: ${r.headers.get('www-authenticate')}]` : ''
  console.log(`${descrizione.padEnd(28)} ${r.status} ${await r.text()}${extra}`)
}

await prova('pubblica, senza token', 'GET', '/stato')
await prova('senza token', 'GET', '/contatti')
await prova('Marco', 'GET', '/contatti', marco)
await prova('Marco cancella', 'DELETE', '/contatti', marco)
await prova('Marco si fa admin da solo', 'DELETE', '/contatti', falso)
await prova('Anna cancella', 'DELETE', '/contatti', anna)
await prova('Anna con token scaduto', 'DELETE', '/contatti', scaduto)
server.close()
```

```uscita
pubblica, senza token        200 {"ok":"GET /stato"}
senza token                  401 {"errore":"Accesso richiesto"} [WWW-Authenticate: Bearer]
Marco                        200 {"ok":"GET /contatti","utente":"marco"}
Marco cancella               403 {"errore":"Permesso negato"}
Marco si fa admin da solo    401 {"errore":"Accesso richiesto"} [WWW-Authenticate: Bearer]
Anna cancella                200 {"ok":"DELETE /contatti","utente":"anna"}
Anna con token scaduto       401 {"errore":"Accesso richiesto"} [WWW-Authenticate: Bearer]
```

## Node: limitare le richieste di ogni client {#api-limite-richieste}
tipo: ricetta
cosa: Un limitatore a «secchiello di gettoni»: ogni client ha N richieste di scorta che si ricaricano nel tempo; oltre, l’API risponde 429 con `Retry-After`.
cerca: rate limit 429 token bucket retry-after throttling ratelimit-remaining abuso chiave api
livello: avanzato
vedi: http.stato-429, http.diagnosi-429, ricette.api-client-retry

Il limitatore qui sotto tiene i contatori in memoria: con più processi o più server dietro un bilanciatore serve un archivio condiviso (per esempio Redis), altrimenti ogni processo conta per conto suo.

### 1. Un secchiello per client
cosa: Ogni secchiello ricorda quanti gettoni ha e quando è stato ricaricato l’ultima volta.

```js
const secchiello = secchielli.get(chiave) ?? { gettoni: capienza, ultimo: adesso() }
```

### 2. Ricaricare in base al tempo passato
cosa: Si aggiungono i gettoni maturati dall’ultima volta, senza superare la capienza: niente timer, solo un calcolo.

```js
const ora = adesso()
secchiello.gettoni = Math.min(capienza, secchiello.gettoni + ((ora - secchiello.ultimo) / 1000) * perSecondo)
secchiello.ultimo = ora
```

### 3. Consumare o rifiutare
cosa: Con almeno un gettone la richiesta passa; altrimenti si calcola fra quanti secondi ne arriverà uno.

```js
if (secchiello.gettoni >= 1) {
  secchiello.gettoni -= 1
  return { ok: true, rimasti: Math.floor(secchiello.gettoni) }
}
return { ok: false, riprovaTra: Math.ceil((1 - secchiello.gettoni) / perSecondo) }
```

### 4. Identificare il client
cosa: Meglio la chiave dell’API, se c’è; altrimenti l’indirizzo IP della connessione.

```js
const chiave = req.headers['x-api-key'] ?? req.socket.remoteAddress
```

### 5. Rispondere 429
cosa: `Retry-After` dice quanti secondi aspettare; `RateLimit-Remaining` permette al client di rallentare prima di sbattere contro il limite.

```js
res.writeHead(429, { 'Retry-After': String(esito.riprovaTra), 'Content-Type': 'application/json' })
```

### Completo

```js
import { createServer } from 'node:http'
import { once } from 'node:events'

function creaLimitatore({ capienza = 5, perSecondo = 1, adesso = Date.now } = {}) {
  const secchielli = new Map()
  return function consuma(chiave) {
    const ora = adesso()
    const secchiello = secchielli.get(chiave) ?? { gettoni: capienza, ultimo: ora }
    secchiello.gettoni = Math.min(capienza, secchiello.gettoni + ((ora - secchiello.ultimo) / 1000) * perSecondo)
    secchiello.ultimo = ora
    secchielli.set(chiave, secchiello)
    if (secchielli.size > 10_000) secchielli.delete(secchielli.keys().next().value) // memoria limitata
    if (secchiello.gettoni >= 1) {
      secchiello.gettoni -= 1
      return { ok: true, rimasti: Math.floor(secchiello.gettoni) }
    }
    return { ok: false, rimasti: 0, riprovaTra: Math.ceil((1 - secchiello.gettoni) / perSecondo) }
  }
}

// Orologio finto per una prova ripetibile; nel server vero resta Date.now
let ora = 0
const limita = creaLimitatore({ capienza: 5, perSecondo: 0.5, adesso: () => ora })

const server = createServer((req, res) => {
  const chiave = req.headers['x-api-key'] ?? req.socket.remoteAddress
  const esito = limita(chiave)
  res.setHeader('RateLimit-Limit', '5')
  res.setHeader('RateLimit-Remaining', String(esito.rimasti))
  if (!esito.ok) {
    res.writeHead(429, { 'Retry-After': String(esito.riprovaTra), 'Content-Type': 'application/json' })
    return res.end(JSON.stringify({ errore: 'Troppe richieste' }))
  }
  res.writeHead(200, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify({ contatti: ['Anna', 'Marco'] }))
})
server.listen(0, '127.0.0.1')
await once(server, 'listening')
const url = `http://127.0.0.1:${server.address().port}/contatti`

async function raffica(chiave, quante) {
  const esiti = []
  for (let i = 0; i < quante; i++) {
    const r = await fetch(url, { headers: { 'X-Api-Key': chiave } })
    await r.arrayBuffer()
    const dopo = r.headers.get('retry-after')
    esiti.push(`${r.status}(${r.headers.get('ratelimit-remaining')}${dopo ? `, riprova tra ${dopo} s` : ''})`)
  }
  console.log(`${chiave.padEnd(5)} ${esiti.join(' ')}`)
}

await raffica('app-a', 7)
await raffica('app-b', 2)
ora += 3000 // passano 3 secondi: 1,5 gettoni per app-a
await raffica('app-a', 2)
ora += 60_000 // dopo un minuto il secchiello è di nuovo pieno, ma non oltre la capienza
await raffica('app-a', 6)
server.close()
```

```uscita
app-a 200(4) 200(3) 200(2) 200(1) 200(0) 429(0, riprova tra 2 s) 429(0, riprova tra 2 s)
app-b 200(4) 200(3)
app-a 200(0) 429(0, riprova tra 1 s)
app-a 200(4) 200(3) 200(2) 200(1) 200(0) 429(0, riprova tra 2 s)
```

## Node: risparmiare banda con ETag e 304 {#api-etag}
tipo: ricetta
cosa: Il server marca ogni risposta con un `ETag`; il client lo rimanda e riceve 304 senza corpo se niente è cambiato. Con `If-Match` le modifiche contemporanee non si sovrascrivono.
cerca: etag if-none-match 304 not modified cache if-match 412 aggiornamento perso concorrenza
livello: avanzato
vedi: http.cache-validazione-304, http.etag-if-none-match, http.cache-control-max-age

`Cache-Control: no-cache` non vuol dire «non salvare»: il browser può tenere la copia, ma prima di usarla chiede al server se è ancora buona. È proprio il caso in cui l’`ETag` fa risparmiare.

### 1. Calcolare l’ETag dal contenuto
cosa: Un’impronta del corpo, fra virgolette: cambia solo se cambiano i dati.

```js
const corpo = JSON.stringify(dati)
const etag = `"${createHash('sha256').update(corpo).digest('base64url').slice(0, 16)}"`
```

### 2. Rispondere 304 se il client ha già questa versione
cosa: `If-None-Match` contiene gli ETag che il client conosce; se uno coincide, niente corpo.

```js
const conosciuti = (req.headers['if-none-match'] ?? '').split(',').map((t) => t.trim().replace(/^W\//, ''))
if (conosciuti.includes(etag) || conosciuti.includes('*')) {
  res.writeHead(304, { ETag: etag })
  return res.end()
}
```

### 3. Mandare la versione con la risposta
cosa: Con il 200 si inviano corpo, `ETag` e la regola di cache.

```js
res.writeHead(200, { 'Content-Type': 'application/json', ETag: etag, 'Cache-Control': 'no-cache' })
res.end(corpo)
```

### 4. Impedire gli aggiornamenti persi
cosa: Chi modifica manda `If-Match` con l’ETag letto; se nel frattempo un altro ha cambiato i dati, risposta 412.

```js
if (req.headers['if-match'] && req.headers['if-match'] !== etagAttuale) {
  res.writeHead(412)
  return res.end(JSON.stringify({ errore: 'Dati cambiati nel frattempo: rileggi e riprova' }))
}
```

### Completo

```js
import { createServer } from 'node:http'
import { once } from 'node:events'
import { createHash } from 'node:crypto'
import { text } from 'node:stream/consumers'

let contatto = { id: 1, nome: 'Anna', citta: 'Roma' }
const etagDi = (corpo) => `"${createHash('sha256').update(corpo).digest('base64url').slice(0, 16)}"`

const server = createServer(async (req, res) => {
  const corpoAttuale = JSON.stringify(contatto)
  const etag = etagDi(corpoAttuale)
  if (req.method === 'GET') {
    const conosciuti = (req.headers['if-none-match'] ?? '').split(',').map((t) => t.trim().replace(/^W\//, ''))
    if (conosciuti.includes(etag) || conosciuti.includes('*')) {
      res.writeHead(304, { ETag: etag })
      return res.end()
    }
    res.writeHead(200, { 'Content-Type': 'application/json', ETag: etag, 'Cache-Control': 'no-cache' })
    return res.end(corpoAttuale)
  }
  if (req.method === 'PATCH') {
    if (req.headers['if-match'] && req.headers['if-match'] !== etag) {
      res.writeHead(412, { 'Content-Type': 'application/json' })
      return res.end(JSON.stringify({ errore: 'Dati cambiati nel frattempo: rileggi e riprova' }))
    }
    contatto = { ...contatto, ...JSON.parse(await text(req)), id: contatto.id }
    const nuovo = JSON.stringify(contatto)
    res.writeHead(200, { 'Content-Type': 'application/json', ETag: etagDi(nuovo) })
    return res.end(nuovo)
  }
  res.writeHead(405, { Allow: 'GET, PATCH' })
  res.end()
})
server.listen(0, '127.0.0.1')
await once(server, 'listening')
const url = `http://127.0.0.1:${server.address().port}/contatti/1`

// Un client con una piccola cache: indirizzo → { etag, dati }
const cache = new Map()
async function leggi() {
  const salvato = cache.get(url)
  const r = await fetch(url, { headers: salvato ? { 'If-None-Match': salvato.etag } : {} })
  if (r.status === 304) {
    console.log('  304: uso la copia, 0 byte scaricati')
    return salvato.dati
  }
  const testo = await r.text()
  console.log(`  ${r.status}: ${testo.length} byte scaricati`)
  const dati = JSON.parse(testo)
  cache.set(url, { etag: r.headers.get('etag'), dati })
  return dati
}

async function modifica(modifiche, etag) {
  const r = await fetch(url, { method: 'PATCH', body: JSON.stringify(modifiche), headers: { 'If-Match': etag } })
  console.log(`  PATCH ${JSON.stringify(modifiche)} -> ${r.status} ${await r.text()}`)
}

console.log('Prima lettura:')
await leggi()
console.log('Seconda lettura:')
await leggi()

const versioneLetta = cache.get(url).etag
console.log('Due persone modificano partendo dalla stessa versione:')
await modifica({ citta: 'Bologna' }, versioneLetta)
await modifica({ citta: 'Torino' }, versioneLetta)
console.log('Dopo la modifica:')
const aggiornato = await leggi()
console.log('  città:', aggiornato.citta)
server.close()
```

```uscita
Prima lettura:
  200: 37 byte scaricati
Seconda lettura:
  304: uso la copia, 0 byte scaricati
Due persone modificano partendo dalla stessa versione:
  PATCH {"citta":"Bologna"} -> 200 {"id":1,"nome":"Anna","citta":"Bologna"}
  PATCH {"citta":"Torino"} -> 412 {"errore":"Dati cambiati nel frattempo: rileggi e riprova"}
Dopo la modifica:
  200: 40 byte scaricati
  città: Bologna
```

## Node: inviare eventi dal server con SSE {#api-sse}
tipo: ricetta
cosa: Server-Sent Events: il server tiene aperta la risposta e manda eventi quando vuole; il client li legge riga per riga e, se la connessione cade, riprende dall’ultimo id ricevuto.
cerca: server-sent events eventsource text/event-stream push tempo reale streaming last-event-id notifiche
livello: avanzato
vedi: node.server-crea, dom.fetch-stream

Nel browser c’è già `new EventSource('/eventi')`, che fa da solo la lettura e la riconnessione con `Last-Event-ID`. Qui il client è scritto a mano per vedere il formato; per comunicare nei due sensi serve invece un WebSocket.

### 1. Aprire il flusso
cosa: `text/event-stream` e niente cache; la risposta non si chiude finché ci sono eventi da mandare.

```js
res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' })
res.write('retry: 2000\n\n')
```

### 2. Scrivere un evento
cosa: Righe `campo: valore` e una riga vuota per chiudere l’evento; `id` permette di riprendere dopo una caduta.

```js
res.write(`id: ${n}\nevent: chiamata\ndata: ${JSON.stringify(dati)}\n\n`)
```

### 3. Riprendere da dove si era rimasti
cosa: Il client che si riconnette manda `Last-Event-ID`; il server ricomincia dall’evento successivo.

```js
const ultimo = Number(req.headers['last-event-id'] ?? 0)
const daMandare = EVENTI.filter((e) => e.id > ultimo)
```

### 4. Leggere gli eventi dal client
cosa: Il corpo arriva a pezzi: si accumula testo finché c’è una riga vuota, poi si interpretano i campi dell’evento.

```js
buffer += pezzo
let fine
while ((fine = buffer.indexOf('\n\n')) >= 0) {
  const blocco = buffer.slice(0, fine)
  buffer = buffer.slice(fine + 2)
  yield interpreta(blocco)
}
```

### Completo

```js
import { createServer } from 'node:http'
import { once } from 'node:events'

const EVENTI = [
  { id: 1, tipo: 'chiamata', dati: { da: 'Anna', minuti: 12 } },
  { id: 2, tipo: 'chiamata', dati: { da: 'Marco', minuti: 4 } },
  { id: 3, tipo: 'messaggio', dati: { da: 'Giulia', testo: 'Ci vediamo alle 8?' } },
  { id: 4, tipo: 'fine', dati: {} },
]
let connessioni = 0

const server = createServer((req, res) => {
  connessioni++
  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' })
  res.write('retry: 2000\n\n')
  const ultimo = Number(req.headers['last-event-id'] ?? 0)
  const daMandare = EVENTI.filter((e) => e.id > ultimo)
  let inviati = 0
  const timer = setInterval(() => {
    const evento = daMandare.shift()
    res.write(': battito, tiene viva la connessione\n')
    res.write(`id: ${evento.id}\nevent: ${evento.tipo}\ndata: ${JSON.stringify(evento.dati)}\n\n`)
    inviati++
    // la prima connessione «cade» dopo due eventi; dopo l’ultimo evento il server chiude
    if (!daMandare.length || (connessioni === 1 && inviati === 2)) {
      clearInterval(timer)
      res.end()
    }
  }, 20)
  req.on('close', () => clearInterval(timer))
})
server.listen(0, '127.0.0.1')
await once(server, 'listening')
const url = `http://127.0.0.1:${server.address().port}/eventi`

function interpreta(blocco) {
  const evento = { tipo: 'message', id: null, dati: '' }
  for (const riga of blocco.split('\n')) {
    if (!riga || riga.startsWith(':')) continue
    const due = riga.indexOf(':')
    const campo = due < 0 ? riga : riga.slice(0, due)
    const valore = due < 0 ? '' : riga.slice(due + 1).replace(/^ /, '')
    if (campo === 'data') evento.dati += (evento.dati ? '\n' : '') + valore
    else if (campo === 'event') evento.tipo = valore
    else if (campo === 'id') evento.id = valore
  }
  return evento
}

async function* eventi(risposta) {
  let buffer = ''
  for await (const pezzo of risposta.body.pipeThrough(new TextDecoderStream())) {
    buffer += pezzo
    let fine
    while ((fine = buffer.indexOf('\n\n')) >= 0) {
      const evento = interpreta(buffer.slice(0, fine))
      buffer = buffer.slice(fine + 2)
      if (evento.dati) yield evento
    }
  }
}

let ultimoId = null
for (let tentativo = 1; tentativo <= 3; tentativo++) {
  console.log(`Connessione ${tentativo}${ultimoId ? ` (Last-Event-ID: ${ultimoId})` : ''}`)
  const risposta = await fetch(url, { headers: ultimoId ? { 'Last-Event-ID': ultimoId } : {} })
  let finito = false
  for await (const evento of eventi(risposta)) {
    ultimoId = evento.id
    if (evento.tipo === 'fine') { finito = true; break }
    console.log(`  #${evento.id} ${evento.tipo}: ${evento.dati}`)
  }
  if (finito) break
  console.log('  connessione caduta, mi riconnetto')
}
console.log('Connessioni aperte dal server:', connessioni)
server.close()
```

```uscita
Connessione 1
  #1 chiamata: {"da":"Anna","minuti":12}
  #2 chiamata: {"da":"Marco","minuti":4}
  connessione caduta, mi riconnetto
Connessione 2 (Last-Event-ID: 2)
  #3 messaggio: {"da":"Giulia","testo":"Ci vediamo alle 8?"}
Connessioni aperte dal server: 2
```
