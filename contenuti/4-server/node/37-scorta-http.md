---
argomento: scorta-http
titolo: Magazzino · HTTP e permessi
intro: Confronta il codice con il progetto web scaricabile e ripeti le prove sugli stessi tre prodotti.
---

## Avviare il server HTTP locale {#scorta-avvio}
sintassi: listen
cosa: Apri una porta solo su loopback.
cerca: node nodejs magazzino avvio listen http
livello: medio
prova: compila

Il gestore SIGINT interrompe l’ascolto alla chiusura.

```js
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const {Porta,Chiavi__lettore,Chiavi__gestore,LETTURA_PORTA} = process.env
  const server = creaServer('magazzino-web.sqlite',{lettore:Chiavi__lettore,gestore:Chiavi__gestore},LETTURA_PORTA)
  server.listen(Number(Porta ?? 5190),'127.0.0.1',() => {
    console.log('Magazzino locale http://127.0.0.1:'+server.address().port)
  })
  process.once('SIGINT',() => server.close())
}
```

## Impostare le intestazioni comuni {#scorta-intestazioni}
sintassi: createServer
cosa: Applica le intestazioni a tutte le risposte.
cerca: node nodejs magazzino intestazioni createServer http
livello: medio
prova: compila

La politica del laboratorio limita le risorse alla stessa origine.

```js
export function creaServer(file,chiavi={},portaEsterna) {
  const db = apri(file)
  const server = createServer({requestTimeout:10000},async (req,res) => {
    res.setHeader('Cache-Control','no-store')
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Content-Security-Policy',"default-src 'self'; base-uri 'none'; frame-ancestors 'none'; object-src 'none'")
    res.setHeader('Content-Type','application/json; charset=utf-8')
```

## Elencare le risorse statiche ammesse {#scorta-risorse}
sintassi: Map
cosa: Associa ogni percorso a un file e un tipo.
cerca: node nodejs magazzino risorse Map http
livello: medio
prova: compila

Il browser non può scegliere il percorso fisico sul disco.

```js
const risorse = new Map([
  ['/', ['index.html','text/html']],
  ['/react', ['react.html','text/html']],
  ['/stile.css', ['stile.css','text/css']],
  ['/vista.js', ['vista.js','text/javascript']],
  ['/react.js', ['react.js','text/javascript']]
])
```

## Servire gli asset della vista {#scorta-lettura}
sintassi: readFile
cosa: Controlla l’origine e leggi soltanto i file previsti.
cerca: node nodejs magazzino lettura readFile http
livello: medio
prova: compila

Specifica il tipo della risorsa prima di inviarla.

```js
const origine = 'http://127.0.0.1:' + req.socket.localPort
if (req.headers.host !== new URL(origine).host) throw new Problema(400,'Host non valido')
const url = new URL(req.url,origine)
if (url.origin !== new URL(origine).origin) throw new Problema(400,'Origine non valida')
const asset = risorse.get(url.pathname)
if (req.method === 'GET' && asset) {
  const contenuto = await readFile(new URL('../dist/'+asset[0],import.meta.url))
  res.setHeader('Content-Type',asset[1]+'; charset=utf-8')
  return res.end(contenuto)
}
```

## Cambiare il servizio di lettura {#scorta-origine}
sintassi: LETTURA_PORTA
cosa: Usa il database locale oppure inoltra una lettura a una porta configurata.
cerca: node nodejs magazzino origine LETTURA_PORTA http
livello: medio
prova: compila

Questa scelta riguarda solo la vista.

```js
if (req.method === 'GET' && url.pathname === '/dati') {
  const dati = portaEsterna ? await leggiPorta(portaEsterna) : db.elenco()
  return res.end(JSON.stringify(dati))
}
```

## Uniformare gli errori HTTP {#scorta-errore}
sintassi: statusCode
cosa: Restituisci 409 per i duplicati SQLite.
cerca: node nodejs magazzino errore statusCode http
livello: medio
prova: compila

Per gli errori inattesi conserva i dettagli tecnici fuori dalla risposta.

```js
  const [stato,dati] = await rotta(req,url,db,chiavi)
  res.statusCode = stato
  res.end(JSON.stringify(dati))
} catch (e) {
  const duplicato = e.errcode === 1555 || e.errcode === 2067
  res.statusCode = e instanceof Problema ? e.stato : duplicato ? 409 : 500
  const errore = e instanceof Problema ? e.message :
    duplicato ? 'Codice o nome già presente' : 'Servizio non disponibile'
  res.end(JSON.stringify({errore}))
}
```

## Distinguere autenticazione e ruolo {#scorta-permessi}
sintassi: timingSafeEqual
cosa: Verifica la chiave del laboratorio prima di consentire scritture.
cerca: node nodejs magazzino permessi timingSafeEqual http
livello: medio
prova: compila

Una chiave lettore valida non autorizza la modifica.

```js
function autorizza(req,chiavi) {
  const ricevuta = Buffer.from(req.headers['x-laboratorio'] ?? '')
  for (const ruolo of ['lettore','gestore']) {
    const chiave = Buffer.from(chiavi[ruolo] ?? '')
    if (chiave.length < 32 || chiave.length !== ricevuta.length) continue
    if (!timingSafeEqual(chiave,ricevuta)) continue
    if (ruolo === 'gestore') return
    throw new Problema(403,'Operazione riservata')
  }
  throw new Problema(401,'Accesso richiesto')
}
```

## Leggere il corpo JSON a blocchi {#scorta-corpo}
sintassi: Buffer.concat
cosa: Controlla il tipo della richiesta e limita i byte ricevuti.
cerca: node nodejs magazzino corpo Buffer concat http
livello: medio
prova: compila

Un documento malformato produce un errore 400.

```js
async function corpo(req) {
  if (req.headers['content-type']?.split(';')[0].trim() !== 'application/json')
    throw new Problema(415,'Richiesto JSON')
  const parti = []
  let byte = 0
  for await (const parte of req) {
    byte += parte.length
    if (byte > 65536) throw new Problema(413,'Richiesta troppo grande')
    parti.push(parte)
  }
  try { return JSON.parse(Buffer.concat(parti).toString('utf8')) }
  catch { throw new Problema(400,'JSON non valido') }
}
```

## Verificare il prodotto in ingresso {#scorta-valida}
sintassi: isSafeInteger
cosa: Controlla elenco di campi, nome, quantità e prezzo.
cerca: node nodejs magazzino valida isSafeInteger http
livello: medio
prova: compila

Un codice non rappresentabile esattamente viene rifiutato.

```js
export function prodotto(dato) {
  if (!dato || Object.keys(dato).sort().join() !== 'centesimi,id,nome,pezzi')
    throw new TypeError('Campi del prodotto non validi')
  const {id, pezzi, centesimi} = dato
  const nome = typeof dato.nome === 'string' ? dato.nome.trim() : ''
  if (!Number.isSafeInteger(id) || id < 1) throw new TypeError('Codice non valido')
  if (!nome || [...nome].length > 48 || /\p{Cc}/u.test(nome)) throw new TypeError('Nome non valido')
  if (!Number.isInteger(pezzi) || pezzi < 0 || pezzi > 1_000_000) throw new TypeError('Quantità non valida')
  if (!Number.isInteger(centesimi) || centesimi < 0 || centesimi > 100_000_000)
    throw new TypeError('Prezzo non valido')
  return {id,nome,pezzi,centesimi}
}
```

## Chiudere la connessione SQLite {#scorta-chiusura}
sintassi: close
cosa: Registra la chiusura una sola volta.
cerca: node nodejs magazzino chiusura close http
livello: medio
prova: compila

Il server restituito è utilizzabile anche dal collaudo con porta temporanea.

```js
  server.once('close',db.chiudi)
  return server
}
```
