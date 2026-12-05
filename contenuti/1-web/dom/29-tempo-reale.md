---
argomento: tempo-reale
titolo: Tempo reale, messaggi e richieste avanzate
intro: WebSocket, Server-Sent Events, postMessage, richieste che sopravvivono alla pagina, avanzamento di download e upload, Request, Response e FormData.
---

## Aprire una connessione WebSocket {#websocket-apri}
sintassi: new WebSocket(url) / socket.send(dati)
cosa: Una connessione bidirezionale sempre aperta: il server può scrivere quando vuole. Si apre con `wss://` e si ascoltano `open`, `message`, `close` ed `error`.
cerca: WebSocket ws wss socket bidirezionale chat tempo reale send message open close
concetto: rete.websocket
livello: base
prova: doc
vedi: dom.websocket-json, dom.eventsource-apri

I messaggi arrivano in `evento.data`: testo, oppure `Blob` se non imposti `socket.binaryType`.

```js
const socket = new WebSocket('wss://example.com/chat')
socket.addEventListener('open', () => socket.send('Ciao dal browser'))
socket.addEventListener('message', (evento) => console.log('ricevuto:', evento.data))
socket.addEventListener('close', (evento) => console.log('chiuso, codice', evento.code))
socket.addEventListener('error', () => console.log('errore di connessione'))
```

## Scambiare messaggi JSON su WebSocket {#websocket-json}
sintassi: socket.send(JSON.stringify({ tipo, dati }))
cosa: Un WebSocket trasporta solo testo o byte: spedisci oggetti con `JSON.stringify` e leggili con `JSON.parse`, controllando `readyState` prima di inviare.
cerca: WebSocket JSON stringify parse readyState OPEN invio messaggio oggetto tipo protocollo
livello: base
prova: doc
vedi: dom.websocket-apri

Un campo `tipo` in ogni messaggio permette di smistarli con uno `switch`.

```js
const socket = new WebSocket('wss://example.com/chat')
function invia(tipo, dati) {
  if (socket.readyState !== WebSocket.OPEN) return false
  socket.send(JSON.stringify({ tipo, dati }))
  return true
}
socket.addEventListener('message', (evento) => {
  const { tipo, dati } = JSON.parse(evento.data)
  if (tipo === 'messaggio') console.log(dati.autore, dati.testo)
})
socket.addEventListener('open', () => invia('messaggio', { autore: 'Anna', testo: 'Ciao' }))
```

## Chiudere un WebSocket e leggere il motivo {#websocket-chiudi}
sintassi: socket.close(codice, motivo) / evento.code / evento.wasClean
cosa: `close(1000, 'fine')` chiude in modo ordinato; nell’evento `close`, `code` e `wasClean` dicono se è stata una chiusura normale o una caduta della rete.
cerca: WebSocket close codice 1000 1006 wasClean motivo chiusura disconnessione readyState
livello: medio
prova: doc
vedi: dom.websocket-apri, dom.websocket-riconnetti

Il codice `1006` indica una chiusura anomala: nessun messaggio di chiusura è arrivato.

```js
const socket = new WebSocket('wss://example.com/chat')
socket.addEventListener('close', (evento) => {
  console.log(evento.code, evento.reason, evento.wasClean ? 'ordinata' : 'anomala')
})
document.querySelector('#esci').addEventListener('click', () => {
  socket.close(1000, 'utente uscito')
})
```

## Riconnettersi con attesa crescente {#websocket-riconnetti}
sintassi: attesa = Math.min(30000, 1000 * 2 ** tentativo)
cosa: Se la connessione cade, riprova dopo un’attesa che raddoppia a ogni tentativo e ha un tetto; azzera il contatore quando la connessione riesce.
cerca: riconnessione WebSocket backoff esponenziale retry riprovare connessione persa tentativo attesa
livello: avanzato
prova: doc
vedi: dom.websocket-chiudi

Aggiungi un po’ di casualità all’attesa: mille client che riprovano nello stesso istante sovraccaricano il server.

```js
let tentativo = 0
function connetti() {
  const socket = new WebSocket('wss://example.com/chat')
  socket.addEventListener('open', () => { tentativo = 0 })
  socket.addEventListener('close', () => {
    const attesa = Math.min(30000, 1000 * 2 ** tentativo) + Math.random() * 500
    tentativo += 1
    console.log(`riprovo tra ${Math.round(attesa)} ms`)
    setTimeout(connetti, attesa)
  })
}
connetti()
```

## Ricevere eventi dal server con EventSource {#eventsource-apri}
sintassi: new EventSource(url) + addEventListener('message', …)
cosa: Un flusso a senso unico dal server (Server-Sent Events): il browser si riconnette da solo se la connessione cade. Più semplice di un WebSocket se devi solo ricevere.
cerca: EventSource SSE server-sent events flusso eventi server push text/event-stream notifiche aggiornamenti
livello: base
prova: doc
vedi: dom.eventsource-nome, dom.websocket-apri

Il server risponde con `Content-Type: text/event-stream` e scrive righe `data: …` separate da una riga vuota.

```js
const flusso = new EventSource('/api/eventi')
flusso.addEventListener('message', (evento) => console.log(JSON.parse(evento.data)))
flusso.addEventListener('error', () => console.log('connessione persa, riprovo da solo'))
document.querySelector('#stop').addEventListener('click', () => flusso.close())
```

## Ascoltare eventi con un nome in EventSource {#eventsource-nome}
sintassi: flusso.addEventListener('nome-evento', funzione)
cosa: Se il server scrive `event: contatto-nuovo`, l’evento arriva con quel nome e non come `message`; `lastEventId` permette di riprendere dopo una caduta.
cerca: EventSource event nome evento personalizzato lastEventId SSE tipo evento server addEventListener
livello: medio
prova: doc
vedi: dom.eventsource-apri

Ricorda di ascoltare ogni nome che il server può inviare: `message` non li riceve.

```js
const flusso = new EventSource('/api/eventi')
flusso.addEventListener('contatto-nuovo', (evento) => {
  const contatto = JSON.parse(evento.data)
  console.log(`nuovo contatto ${contatto.nome} (id ${evento.lastEventId})`)
})
flusso.addEventListener('contatto-eliminato', (evento) => console.log('eliminato', evento.data))
```

## Parlare con un iframe con postMessage {#post-message-iframe}
sintassi: finestra.postMessage(messaggio, origineDestinatario)
cosa: Due pagine, anche di origini diverse, si scambiano messaggi: chi invia indica l’origine del destinatario e chi riceve controlla `evento.origin`.
cerca: postMessage iframe messaggio finestra genitore figlio origin source comunicare finestre cross-origin
livello: base
vedi: dom.post-message-origine, dom.message-channel

Nell’esempio la pagina figlia, caricata dalla stessa origine, risponde con un’eco.

```html prepara
<iframe id="figlio" src="/figlio.html"></iframe>
```

```html prepara
<!-- file: figlio.html -->
<script>
  parent.postMessage('pronto', location.origin)
  addEventListener('message', (evento) => {
    evento.source.postMessage(`eco: ${evento.data}`, evento.origin)
  })
</script>
```

```js
window.addEventListener('message', (evento) => {
  if (evento.origin !== location.origin) return
  if (evento.data === 'pronto') evento.source.postMessage('ciao', evento.origin)
  else console.log(evento.data)
})
```

```uscita
eco: ciao
```

## Controllare l’origine di un messaggio {#post-message-origine}
sintassi: if (evento.origin !== origineFidata) return
cosa: Qualsiasi pagina può mandarti un messaggio: accetta solo quelli di origini note e non usare mai `'*'` come origine del destinatario con dati riservati.
cerca: postMessage origin sicurezza controllo origine whitelist messaggio fidato XSS targetOrigin
livello: medio
vedi: dom.post-message-iframe

L’esempio simula un messaggio da un altro sito creando l’evento a mano.

```js
const fidate = new Set([location.origin])
window.addEventListener('message', (evento) => {
  if (!fidate.has(evento.origin)) return console.log('ignorato', evento.origin)
  console.log('accettato', evento.data)
})
window.postMessage('ciao', location.origin)
window.dispatchEvent(new MessageEvent('message', { data: 'x', origin: 'https://sito-ignoto.example' }))
```

```uscita
ignorato https://sito-ignoto.example
accettato ciao
```

## Inviare dati alla chiusura della pagina {#send-beacon}
sintassi: navigator.sendBeacon(url, dati)
cosa: Mette in coda una richiesta POST che il browser completa anche se la pagina si chiude; restituisce `true` se l’ha accettata. Va bene per statistiche e log.
cerca: sendBeacon analytics log chiusura pagina unload invio dati POST visibilitychange tracciamento
concetto: rete.invia-alla-chiusura
livello: base
vedi: dom.fetch-keepalive, dom.pageshow-bfcache

Invialo da `visibilitychange` quando la scheda diventa nascosta: `unload` non è affidabile.

```js
const dati = JSON.stringify({ pagina: location.pathname, secondi: 42 })
const accettato = navigator.sendBeacon('/api/statistiche.json', new Blob([dati], { type: 'application/json' }))
console.log(accettato)
```

```uscita
true
```

## Fare una richiesta che sopravvive alla pagina {#fetch-keepalive}
sintassi: fetch(url, { method: 'POST', body, keepalive: true })
cosa: Con `keepalive: true` la richiesta non viene annullata se la pagina si chiude; a differenza di `sendBeacon` puoi scegliere metodo e intestazioni.
cerca: fetch keepalive chiusura pagina richiesta in background invio salvataggio uscita
livello: medio
vedi: dom.send-beacon

Il corpo non può superare 64 KB per tutte le richieste `keepalive` in corso.

```js
const risposta = await fetch('/api/bozza.json', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ testo: 'Chiama Anna' }),
  keepalive: true,
})
console.log(risposta.status)
```

```uscita
200
```

## Mostrare l’avanzamento di un download {#fetch-avanzamento}
sintassi: risposta.headers.get('content-length') + risposta.body.getReader()
cosa: Leggi la dimensione totale dall’intestazione e somma i byte di ogni pezzo: il rapporto è la percentuale. Se manca `Content-Length` il totale non è noto.
cerca: avanzamento download progress percentuale content-length getReader barra fetch scaricamento
livello: medio
vedi: dom.fetch-stream, dom.xhr-upload-avanzamento

Con una risposta compressa (gzip) `Content-Length` conta i byte compressi, mentre i pezzi letti sono già decompressi.

```text prepara
file: elenco.txt
Anna Bianchi
Marco Conti
Giulia Amato
```

```js
const risposta = await fetch('/elenco.txt')
const totale = Number(risposta.headers.get('content-length'))
const lettore = risposta.body.getReader()
let ricevuti = 0
while (true) {
  const { done, value } = await lettore.read()
  if (done) break
  ricevuti += value.length
  console.log(`${Math.round((ricevuti / totale) * 100)}%`)
}
```

```uscita
100%
```

## Mostrare l’avanzamento di un upload {#xhr-upload-avanzamento}
sintassi: xhr.upload.addEventListener('progress', (evento) => evento.loaded / evento.total)
cosa: `fetch` non segnala l’avanzamento dell’invio: per una barra di upload serve ancora `XMLHttpRequest` e il suo oggetto `upload`.
cerca: XMLHttpRequest upload progress avanzamento invio file barra loaded total lengthComputable xhr
livello: medio
vedi: dom.fetch-avanzamento, dom.file-input

```html prepara
<progress id="barra" max="100" value="0"></progress>
```

```js
const barra = document.querySelector('#barra')
const file = new File([new Uint8Array(200000)], 'grande.bin')
const xhr = new XMLHttpRequest()
xhr.upload.addEventListener('progress', (evento) => {
  if (evento.lengthComputable) barra.value = (evento.loaded / evento.total) * 100
})
const fine = new Promise((risolvi) => xhr.addEventListener('load', risolvi))
xhr.open('POST', '/api/carica.json')
xhr.send(file)
await fine
console.log(xhr.status)
```

```uscita
200
```

## Costruire una richiesta HTTP come oggetto {#request-crea}
sintassi: new Request(url, { method, headers, body })
cosa: `Request` descrive una richiesta prima di inviarla: puoi ispezionarla, copiarla con `clone()` e passarla a `fetch`. È anche ciò che vede un service worker.
cerca: Request costruttore oggetto richiesta clone method headers url body fetch service worker
livello: base
vedi: dom.response-crea, dom.response-clona

```js
const richiesta = new Request('/api/contatti', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ nome: 'Anna' }),
})
console.log(richiesta.method, new URL(richiesta.url).pathname, richiesta.headers.get('content-type'))
console.log(await richiesta.clone().json())
console.log(richiesta.bodyUsed)
```

```uscita
POST /api/contatti application/json
{"nome":"Anna"}
false
```

## Leggere due volte il corpo di una risposta {#response-clona}
sintassi: risposta.clone()
cosa: Il corpo di una risposta si legge una volta sola (`bodyUsed`): per usarlo due volte fai `clone()` prima di leggere, come nelle cache dei service worker.
cerca: Response clone bodyUsed leggere due volte corpo già usato TypeError body stream
livello: medio
vedi: dom.response-crea, dom.cache-api

Il secondo `text()` sullo stesso oggetto solleva `TypeError: body stream already read`.

```js
const risposta = new Response('Ciao Anna')
const copia = risposta.clone()
console.log(await risposta.text())
console.log(risposta.bodyUsed, copia.bodyUsed)
try {
  await risposta.text()
} catch (errore) {
  console.log(errore.name)
}
console.log(await copia.text())
```

```uscita
Ciao Anna
true false
TypeError
Ciao Anna
```

## Aggiungere un file a un FormData {#formdata-file}
sintassi: dati.append(nome, file, nomeFile)
cosa: `append` accetta testo, `File` o `Blob`; con un `Blob` il terzo argomento è il nome del file. `fetch` poi invia tutto come `multipart/form-data`.
cerca: FormData append file allegato Blob multipart upload keys get entries invio
livello: medio
vedi: dom.fetch-form-data, dom.form-form-data

Per vedere il corpo esatto, leggilo da una `Request` con `text()`.

```js
const dati = new FormData()
dati.append('nome', 'Anna')
dati.append('allegato', new File(['Ciao'], 'nota.txt', { type: 'text/plain' }))
console.log([...dati.keys()], dati.get('allegato').name)
const corpo = await new Request('/carica', { method: 'POST', body: dati }).text()
console.log(corpo.includes('filename="nota.txt"'))
```

```uscita
["nome","allegato"] nota.txt
true
```

## Leggere uno stream di righe JSON {#fetch-ndjson}
sintassi: risposta.body.pipeThrough(new TextDecoderStream()).getReader()
cosa: Un server che scrive un oggetto JSON per riga (NDJSON) può inviare i risultati man mano: decodifica i pezzi, spezza sugli a capo e tieni in `resto` la riga incompleta.
cerca: NDJSON JSON lines stream TextDecoderStream pipeThrough righe streaming fetch progressivo risposta
livello: avanzato
vedi: dom.fetch-stream

Alternativa a WebSocket e SSE quando serve solo una risposta lunga a senso unico.

```text prepara
file: contatti.ndjson
{"nome":"Anna"}
{"nome":"Marco"}
{"nome":"Giulia"}
```

```js
const risposta = await fetch('/contatti.ndjson')
const lettore = risposta.body.pipeThrough(new TextDecoderStream()).getReader()
let resto = ''
while (true) {
  const { done, value } = await lettore.read()
  if (done) break
  const righe = (resto + value).split('\n')
  resto = righe.pop()
  for (const riga of righe) console.log(JSON.parse(riga).nome)
}
if (resto) console.log(JSON.parse(resto).nome)
```

```uscita
Anna
Marco
Giulia
```

## Interrogare un’API a intervalli {#polling}
sintassi: while (…) { await fetch(url); await attesa(ms) }
cosa: Il polling ripete la richiesta finché lo stato cambia. Usa un ciclo con `await` e non `setInterval`: così una richiesta lenta non si sovrappone alla successiva.
cerca: polling interrogare api intervallo ripetere richiesta stato attesa completamento setInterval ciclo
concetto: asincrono.ripeti
livello: base
vedi: dom.attesa-promessa, dom.interval-imposta

Nell’esempio le risposte sono indirizzi `data:`; con un’API vera scrivi il tuo URL.

```js
async function aspetta(ogniMs, tentativi) {
  const risposte = [{ pronto: false }, { pronto: false }, { pronto: true }]
  for (let i = 1; i <= tentativi; i++) {
    const url = 'data:application/json,' + encodeURIComponent(JSON.stringify(risposte[i - 1]))
    const stato = await (await fetch(url)).json()
    console.log(`tentativo ${i}: ${stato.pronto}`)
    if (stato.pronto) return true
    await new Promise((risolvi) => setTimeout(risolvi, ogniMs))
  }
  return false
}
await aspetta(20, 5)
```

```uscita
tentativo 1: false
tentativo 2: false
tentativo 3: true
```

## Scegliere cache, credenziali e modalità di fetch {#fetch-opzioni}
sintassi: fetch(url, { cache, credentials, mode, redirect })
cosa: `cache: 'no-store'` salta la cache, `credentials: 'include'` invia i cookie anche tra siti, `mode` e `redirect` regolano CORS e reindirizzamenti.
cerca: fetch cache no-store credentials include mode cors redirect referrerPolicy opzioni cookie reload
livello: medio
vedi: dom.fetch-intestazioni, dom.fetch-errore-cors

Per le richieste verso lo stesso sito i cookie sono già inviati: `credentials` serve per gli altri siti.

```js
const richiesta = new Request('/api/contatti', {
  cache: 'no-store',
  credentials: 'include',
  mode: 'cors',
  redirect: 'manual',
})
console.log(richiesta.cache, richiesta.credentials, richiesta.mode, richiesta.redirect)
```

```uscita
no-store include cors manual
```

## Modificare un iframe della stessa origine {#iframe-contenuto}
sintassi: iframe.contentDocument / iframe.contentWindow
cosa: Un iframe della stessa origine (come uno `srcdoc`) si legge e si modifica come la tua pagina; di un’altra origine `contentDocument` è `null` e si può solo usare `postMessage`.
cerca: iframe contentDocument contentWindow srcdoc incorporare pagina dentro pagina stessa origine same-origin accedere
livello: medio
vedi: dom.post-message-iframe, dom.iframe-sandbox

Aspetta l’evento `load` dell’iframe: prima il suo documento non è ancora quello giusto.

```js
const iframe = document.createElement('iframe')
iframe.srcdoc = '<h1 id="titolo">Ciao</h1>'
const caricato = new Promise((risolvi) => iframe.addEventListener('load', risolvi))
document.body.append(iframe)
await caricato
const doc = iframe.contentDocument
console.log(doc.querySelector('#titolo').textContent)
doc.body.append(Object.assign(doc.createElement('p'), { textContent: 'Aggiunto da fuori' }))
console.log(doc.body.children.length)
```

```uscita
Ciao
2
```
