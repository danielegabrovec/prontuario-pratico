---
argomento: sicurezza
titolo: Sicurezza delle applicazioni Node
intro: Modello dei permessi, iniezioni (HTML, SQL, comandi), validazione dei dati, limiti alle richieste, intestazioni di sicurezza e inquinamento dei prototipi.
---

## Vedere un permesso negato con --permission {#sec-permission-errore}
sintassi: node --permission · process.permission.has('fs.read', percorso)
cosa: Con `--permission` ogni accesso non consentito lancia `ERR_ACCESS_DENIED`; `process.permission.has` chiede a runtime se un permesso c’è.
cerca: permission ERR_ACCESS_DENIED allow-fs-read allow-fs-write allow-child-process sandbox permessi has
livello: avanzato
vedi: node.permessi

Per consentire qualcosa si aggiungono opzioni come `--allow-fs-read=./dati` o `--allow-fs-write=./uscita`. Fuori dal modello dei permessi `process.permission` non esiste.

```js
import { spawnSync } from 'node:child_process'

const programma = `
  try { require('node:fs').readFileSync('dati.txt') } catch (errore) { console.log(errore.code) }
  console.log(process.permission.has('fs.write'))
`
const { stdout } = spawnSync(process.execPath, ['--permission', '-e', programma], { encoding: 'utf8' })
console.log(stdout.trim())
```

```uscita
ERR_ACCESS_DENIED
false
```

## Proteggere un testo prima di metterlo in HTML {#sec-escape-html}
sintassi: testo.replace(/[&<>"']/g, (carattere) => entità[carattere])
cosa: Un testo inserito in HTML senza protezione può contenere un `<script>` e attaccare chi visita la pagina (XSS): sostituisci i caratteri speciali con le entità.
cerca: xss escape html sanitize sanitizzare script iniezione entità &lt; innerHTML sicurezza template
concetto: sicurezza.escape-html
livello: base

Se usi un motore di template, di solito fa già l’escape: controlla la documentazione prima di disattivarlo.

```js
const entita = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const proteggi = (testo) => String(testo).replace(/[&<>"']/g, (carattere) => entita[carattere])

const nome = '<script>alert("rubati i dati")</script>'
console.log(`<p>Ciao ${proteggi(nome)}</p>`)
```

```uscita
<p>Ciao &lt;script&gt;alert(&quot;rubati i dati&quot;)&lt;/script&gt;</p>
```

## Evitare l’iniezione SQL con i parametri {#sec-sql-injection}
sintassi: db.prepare('… WHERE campo = ?').all(valore)
cosa: Se incolli un testo dell’utente dentro la query, può cambiarne il significato. Con i parametri (`?`) il valore resta sempre un dato, mai codice SQL.
cerca: sql injection iniezione sql parametri prepared statement sqlite pg sicurezza query concatenazione
concetto: sicurezza.iniezione-sql
livello: base
vedi: node.sqlite-get, node.sqlite-nominati

```js
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec("CREATE TABLE contatti (nome TEXT, citta TEXT)")
db.exec("INSERT INTO contatti VALUES ('Anna', 'Roma'), ('Marco', 'Milano')")

const input = "x' OR '1'='1" // testo scritto da un attaccante
console.log(db.prepare(`SELECT nome FROM contatti WHERE citta = '${input}'`).all().length)
console.log(db.prepare('SELECT nome FROM contatti WHERE citta = ?').all(input).length)
```

```uscita
2
0
```

## Evitare l’iniezione di comandi {#sec-comando-iniezione}
sintassi: execFile(programma, [argomenti]) invece di exec(`programma ${testo}`)
cosa: `exec` passa la stringa a una shell: un testo come `Anna && altro` esegue un secondo comando. `execFile` non usa la shell e tratta ogni argomento come dato.
cerca: command injection iniezione comandi exec execFile shell sicurezza spawn argomenti && ;
concetto: sicurezza.iniezione-comandi
livello: base
vedi: node.execfile, node.exec-comando

Non costruire mai comandi incollando testi che arrivano dall’esterno.

```js
import { exec, execFile } from 'node:child_process'
import { promisify } from 'node:util'

const nome = 'Anna && echo COMANDO-ESTRANEO'
const righe = (r) => r.stdout.trim().split(/\r?\n/).length

const conShell = await promisify(exec)(`echo Ciao ${nome}`)
const senzaShell = await promisify(execFile)(process.execPath, ['-p', 'process.argv[1]', nome])

console.log('righe di output:', righe(conShell), righe(senzaShell))
```

```uscita
righe di output: 2 1
```

## Controllare i dati ricevuti prima di usarli {#sec-validazione}
sintassi: funzione che restituisce l’elenco degli errori
cosa: I dati di una richiesta sono sempre sospetti: verifica tipo, lunghezza e formato di ogni campo e restituisci tutti gli errori in una volta, con un 400.
cerca: validazione input dati richiesta zod joi schema controllo tipo campo obbligatorio 400
concetto: sicurezza.validazione-input
livello: base
vedi: node.server-json-entrata

Per schemi grandi conviene una libreria come Zod, ma la logica è questa.

```js
function valida(contatto) {
  const errori = []
  if (typeof contatto.nome !== 'string' || contatto.nome.trim() === '') errori.push('nome obbligatorio')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contatto.email ?? '')) errori.push('email non valida')
  if (!Number.isInteger(contatto.eta) || contatto.eta < 0) errori.push('età non valida')
  return errori
}

console.log(valida({ nome: 'Anna', email: 'anna@example.com', eta: 34 }))
console.log(valida({ nome: '  ', email: 'anna', eta: -1 }))
```

```uscita
[]
[ 'nome obbligatorio', 'email non valida', 'età non valida' ]
```

## Rifiutare le richieste troppo grandi {#sec-limite-corpo}
sintassi: contare i byte di richiesta e rispondere 413 oltre il limite
cosa: Un client può mandare un corpo enorme per esaurire la memoria: conta i byte mentre arrivano e rispondi `413 Payload Too Large` appena superi il massimo.
cerca: 413 payload too large limite corpo richiesta body size dos memoria upload
concetto: rete.limite-corpo
livello: medio
vedi: node.server-json-entrata, node.express-json-limite

In Express il limite è un’opzione: `express.json({ limit: '100kb' })`.

```js prepara
import { createServer } from 'node:http'
import { once } from 'node:events'

const server = createServer(async (richiesta, risposta) => {
  let totale = 0
  for await (const blocco of richiesta) {
    if ((totale += blocco.length) > 1000) return risposta.writeHead(413, { Connection: 'close' }).end()
  }
  risposta.end('ricevuto')
}).listen(0)
await once(server, 'listening')
const url = `http://127.0.0.1:${server.address().port}/`
```

```js
const piccolo = await fetch(url, { method: 'POST', body: 'a'.repeat(200) })
const grande = await fetch(url, { method: 'POST', body: 'a'.repeat(5000) })

console.log(piccolo.status, grande.status)
server.close()
```

```uscita
200 413
```

## Mandare le intestazioni di sicurezza {#sec-intestazioni}
sintassi: risposta.setHeader('X-Content-Type-Options', 'nosniff')
cosa: Poche intestazioni chiudono molte falle: `nosniff`, `Content-Security-Policy`, `X-Frame-Options`, `Strict-Transport-Security` (solo su HTTPS) e `Referrer-Policy`.
cerca: helmet csp content-security-policy hsts x-frame-options nosniff intestazioni sicurezza clickjacking referrer
concetto: sicurezza.intestazioni
livello: medio
vedi: node.express-helmet-mano

In Express il pacchetto `helmet` le imposta tutte con una riga.

```js prepara
import { createServer } from 'node:http'
import { once } from 'node:events'

const server = createServer((richiesta, risposta) => {
  risposta.setHeader('X-Content-Type-Options', 'nosniff')
  risposta.setHeader('X-Frame-Options', 'DENY')
  risposta.setHeader('Content-Security-Policy', "default-src 'self'")
  risposta.end('pagina')
}).listen(0)
await once(server, 'listening')
const url = `http://127.0.0.1:${server.address().port}/`
```

```js
const { headers } = await fetch(url)

for (const nome of ['x-content-type-options', 'x-frame-options', 'content-security-policy']) {
  console.log(nome, '→', headers.get(nome))
}
server.close()
```

```uscita
x-content-type-options → nosniff
x-frame-options → DENY
content-security-policy → default-src 'self'
```

## Impostare i tempi massimi del server HTTP {#sec-timeout-server}
sintassi: server.headersTimeout · server.requestTimeout · server.keepAliveTimeout
cosa: Questi tre valori (in millisecondi) chiudono i client lenti o fermi, che altrimenti occuperebbero connessioni per sempre (attacchi «slowloris»).
cerca: headersTimeout requestTimeout keepAliveTimeout slowloris timeout server http connessioni lente chiusura
livello: medio

I valori predefiniti di Node 24 sono ragionevoli; riducili se il tuo servizio riceve solo richieste piccole.

```js
import { createServer } from 'node:http'

const server = createServer()
console.log(server.headersTimeout, server.requestTimeout, server.keepAliveTimeout)

server.requestTimeout = 30_000
server.headersTimeout = 10_000
console.log(server.headersTimeout, server.requestTimeout)
```

```uscita
60000 300000 5000
10000 30000
```

## Evitare l’inquinamento dei prototipi {#sec-prototype-pollution}
sintassi: ignorare le chiavi __proto__, constructor e prototype quando unisci oggetti
cosa: Un JSON con la chiave `__proto__` può far scrivere proprietà su `Object.prototype` in un’unione ricorsiva: da quel momento tutti gli oggetti le hanno.
cerca: prototype pollution __proto__ inquinamento prototipo merge ricorsivo json sicurezza lodash object.create(null)
livello: avanzato

Alternative: costruire con `Object.create(null)` o usare `Map`, che non ha prototipo condiviso.

```js
function unisci(a, b, sicuro) {
  for (const chiave of Object.keys(b)) {
    if (sicuro && chiave === '__proto__') continue
    if (typeof b[chiave] === 'object') unisci((a[chiave] ??= {}), b[chiave], sicuro)
    else a[chiave] = b[chiave]
  }
  return a
}
const dati = '{"__proto__": {"amministratore": true}}'

unisci({}, JSON.parse(dati), true)
console.log('con il controllo:', {}.amministratore)
unisci({}, JSON.parse(dati), false)
console.log('senza controllo:', {}.amministratore)
```

```uscita
con il controllo: undefined
senza controllo: true
```
