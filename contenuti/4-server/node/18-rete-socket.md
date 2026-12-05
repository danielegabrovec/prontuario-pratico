---
argomento: rete-socket
titolo: Socket, UDP, DNS e WebSocket
intro: Server e client TCP con node:net, datagrammi UDP, risoluzione dei nomi, HTTPS e WebSocket. Negli esempi si usa 127.0.0.1 con porte scelte dal sistema.
---

## Creare un server TCP {#tcp-server-eco}
sintassi: net.createServer((socket) => {}).listen(porta, indirizzo)
cosa: `node:net` apre un server TCP: la funzione riceve un socket per ogni client collegato, da cui leggi e su cui scrivi.
cerca: net createServer socket tcp listen server eco echo connessione client dati
concetto: rete.tcp-server
livello: base
vedi: node.tcp-client, node.tcp-righe

TCP è un flusso di byte, non di messaggi: un `data` può contenere mezzo messaggio o più messaggi insieme.

```js
import net from 'node:net'

const server = net.createServer((socket) => {
  socket.on('data', (dati) => socket.write(`eco: ${dati}`))
})

server.listen(0, '127.0.0.1', () => {
  const client = net.connect(server.address().port, '127.0.0.1')
  client.write('ciao')
  client.on('data', (dati) => {
    console.log(dati.toString())
    client.end()
    server.close()
  })
})
```

```uscita
eco: ciao
```

## Collegarsi a un server TCP {#tcp-client}
sintassi: net.connect({ port, host }) · for await (const blocco of socket)
cosa: `net.connect` apre la connessione; il socket è anche un iteratore asincrono, quindi leggi tutto con `for await` fino alla chiusura.
cerca: net connect socket client tcp for await leggere risposta once connect ECONNREFUSED
concetto: rete.tcp-client
livello: base
vedi: node.tcp-server-eco

```js
import net from 'node:net'

const server = net.createServer((socket) => socket.end('Benvenuta Anna\n')).listen(0, '127.0.0.1')
await new Promise((ok) => server.once('listening', ok))

const client = net.connect({ port: server.address().port, host: '127.0.0.1' })
let testo = ''
for await (const blocco of client) testo += blocco

console.log(testo.trim())
server.close()
```

```uscita
Benvenuta Anna
```

## Dividere un flusso TCP in righe {#tcp-righe}
sintassi: readline.createInterface({ input: socket })
cosa: Un socket non conserva i confini dei messaggi: `readline` ricompone le righe, anche se arrivano spezzate in più blocchi.
cerca: readline socket righe messaggi delimitatore protocollo testo framing newline tcp
livello: medio
vedi: node.tcp-ndjson, node.readline-righe

```js
import net from 'node:net'
import readline from 'node:readline'

const server = net.createServer((socket) => {
  socket.write('Anna\nMar')
  setTimeout(() => socket.end('co\nGiulia\n'), 20)
}).listen(0, '127.0.0.1')
await new Promise((ok) => server.once('listening', ok))

const client = net.connect(server.address().port, '127.0.0.1')
for await (const riga of readline.createInterface({ input: client })) console.log('riga:', riga)
server.close()
```

```uscita
riga: Anna
riga: Marco
riga: Giulia
```

## Scambiare JSON su TCP, uno per riga {#tcp-ndjson}
sintassi: socket.write(JSON.stringify(oggetto) + '\n')
cosa: Un oggetto JSON per riga (NDJSON) è il modo più semplice di dare un confine ai messaggi su TCP.
cerca: ndjson json lines protocollo messaggi socket tcp stringify parse delimitatore
livello: medio

Il JSON compatto non contiene mai un a capo vero, quindi `\n` funziona come separatore.

```js
import net from 'node:net'
import readline from 'node:readline'

const server = net.createServer((socket) => {
  readline.createInterface({ input: socket }).on('line', (riga) => {
    socket.end(`${JSON.stringify({ saluto: `Ciao ${JSON.parse(riga).nome}` })}\n`)
  })
}).listen(0, '127.0.0.1')
await new Promise((ok) => server.once('listening', ok))

const client = net.connect(server.address().port, '127.0.0.1')
client.write(`${JSON.stringify({ nome: 'Elena' })}\n`)
for await (const riga of readline.createInterface({ input: client })) console.log(JSON.parse(riga).saluto)
server.close()
```

```uscita
Ciao Elena
```

## Chiedere una porta libera al sistema {#tcp-porta-libera}
sintassi: server.listen(0) · server.address().port
cosa: Con la porta 0 il sistema sceglie una porta libera; `address()` dice quale. Serve nei test per evitare conflitti.
cerca: porta 0 libera casuale address listen test conflitto EADDRINUSE assegnata
livello: base
vedi: node.server-porta-occupata

```js
import net from 'node:net'

const server = net.createServer().listen(0, '127.0.0.1')
await new Promise((ok) => server.once('listening', ok))

const { address, port } = server.address()
console.log(address, port > 0)
server.close()
```

```uscita
127.0.0.1 true
```

## Sapere chi si è collegato {#tcp-indirizzo-client}
sintassi: socket.remoteAddress · socket.remotePort
cosa: Dentro la funzione del server il socket espone l’indirizzo e la porta del client; con le connessioni IPv4-in-IPv6 l’indirizzo può avere il prefisso `::ffff:`.
cerca: remoteAddress remotePort ip client indirizzo chi si collega localAddress socket
concetto: rete.ip-client
livello: medio

```js
import net from 'node:net'

const server = net.createServer((socket) => {
  console.log('collegato:', socket.remoteAddress.replace('::ffff:', ''))
  socket.end()
}).listen(0, '127.0.0.1')
await new Promise((ok) => server.once('listening', ok))

const client = net.connect(server.address().port, '127.0.0.1')
await new Promise((ok) => client.once('close', ok))
server.close()
```

```uscita
collegato: 127.0.0.1
```

## Chiudere i socket inattivi {#tcp-timeout-socket}
sintassi: socket.setTimeout(millisecondi) · socket.on('timeout', funzione)
cosa: `setTimeout` lancia l’evento `timeout` se non passano dati per il tempo indicato; il socket non si chiude da solo, lo chiudi tu.
cerca: timeout socket inattivo idle setTimeout chiudere connessione keepalive destroy
livello: medio

```js
import net from 'node:net'

const server = net.createServer((socket) => {
  socket.setTimeout(50)
  socket.on('timeout', () => {
    console.log('inattivo: chiudo')
    socket.end()
  })
}).listen(0, '127.0.0.1')
await new Promise((ok) => server.once('listening', ok))

const client = net.connect(server.address().port, '127.0.0.1')
await new Promise((ok) => client.once('close', ok))
server.close()
```

```uscita
inattivo: chiudo
```

## Controllare se una porta risponde {#tcp-porta-aperta}
sintassi: net.connect(porta, host) → evento connect o error
cosa: Provi a collegarti: se arriva `connect` la porta è aperta, se arriva `error` con `ECONNREFUSED` non c’è nessuno in ascolto.
cerca: porta aperta chiusa raggiungibile ECONNREFUSED port check scan servizio attivo
livello: medio
vedi: node.tcp-client

```js
import net from 'node:net'

const risponde = (porta) => new Promise((ok) => {
  const socket = net.connect(porta, '127.0.0.1')
  socket.on('connect', () => { socket.destroy(); ok(true) })
  socket.on('error', () => ok(false))
})

const server = net.createServer().listen(0, '127.0.0.1')
await new Promise((ok) => server.once('listening', ok))
const porta = server.address().port

console.log(await risponde(porta))
await new Promise((ok) => server.close(ok))
console.log(await risponde(porta))
```

```uscita
true
false
```

## Chiudere un server con le connessioni aperte {#tcp-chiudi}
sintassi: server.close(funzione) · socket.destroy()
cosa: `close` smette di accettare nuovi client ma aspetta quelli già collegati; per terminare subito tieni un elenco dei socket e distruggili.
cerca: close server connessioni aperte destroy socket shutdown graceful chiusura set sockets
livello: avanzato
vedi: node.chiusura-pulita

Il server HTTP ha `closeAllConnections()`; `net.Server` no, quindi l’elenco lo tieni tu.

```js
import net from 'node:net'

const aperti = new Set()
const server = net.createServer((socket) => {
  aperti.add(socket)
  socket.on('close', () => aperti.delete(socket))
}).listen(0, '127.0.0.1')
await new Promise((ok) => server.once('listening', ok))

const client = net.connect(server.address().port, '127.0.0.1')
await new Promise((ok) => client.once('connect', ok))
await new Promise((ok) => setTimeout(ok, 20))

server.close(() => console.log('server chiuso'))
for (const socket of aperti) socket.destroy()
```

```uscita
server chiuso
```

## Inviare e ricevere un datagramma UDP {#udp-datagramma}
sintassi: dgram.createSocket('udp4') · socket.send(dati, porta, host) · socket.on('message')
cosa: UDP spedisce messaggi singoli senza connessione né garanzia di consegna; ogni `message` è un datagramma intero.
cerca: udp dgram datagram socket send bind message broadcast createSocket udp4
concetto: rete.udp
livello: medio

```js
import dgram from 'node:dgram'

const ricevente = dgram.createSocket('udp4')
ricevente.on('message', (messaggio, mittente) => {
  console.log(`ricevuto "${messaggio}" da ${mittente.address}`)
  ricevente.close()
})
ricevente.bind(0, '127.0.0.1', () => {
  const mittente = dgram.createSocket('udp4')
  mittente.send('ping', ricevente.address().port, '127.0.0.1', () => mittente.close())
})
```

```uscita
ricevuto "ping" da 127.0.0.1
```

## Trovare l’indirizzo di un nome con DNS {#dns-lookup}
sintassi: await dns.promises.lookup(nome, { family: 4 })
cosa: `lookup` chiede al sistema operativo (come fa `fetch`) l’indirizzo di un nome, anche del file `hosts`; `family` sceglie IPv4 o IPv6.
cerca: dns lookup risolvere nome host indirizzo ip localhost hosts getaddrinfo ENOTFOUND
concetto: rete.dns
livello: base
vedi: node.dns-record

```js
import dns from 'node:dns/promises'

const { address, family } = await dns.lookup('localhost', { family: 4 })
console.log(address, family)
```

```uscita
127.0.0.1 4
```

## Interrogare i record DNS {#dns-record}
sintassi: await dns.resolve(nome, 'MX') · resolve4 · resolveTxt
cosa: `resolve` interroga direttamente i server DNS e restituisce i record richiesti: A, AAAA, MX, TXT, NS, CNAME.
cerca: dns resolve mx txt record spf ns cname resolve4 server posta dominio
livello: avanzato
prova: fermo
vedi: node.dns-lookup

Passa sempre dalla rete: non usa il file `hosts`, a differenza di `lookup`.

```js
import dns from 'node:dns/promises'

const record = await dns.resolveMx('example.com')
for (const { exchange, priority } of record) console.log(priority, exchange)
```

## Riconoscere un indirizzo IP {#net-isip}
sintassi: net.isIP(testo) · net.isIPv4(testo) · net.isIPv6(testo)
cosa: Restituisce 4 per un IPv4, 6 per un IPv6 e 0 se il testo non è un indirizzo IP valido.
cerca: isIP isIPv4 isIPv6 validare indirizzo ip controllare formato address
livello: base

```js
import net from 'node:net'

console.log(net.isIP('192.168.1.10'))
console.log(net.isIP('::1'))
console.log(net.isIP('192.168.1.300'))
console.log(net.isIPv4('anna@example.com'))
```

```uscita
4
6
0
false
```

## Avviare un server HTTPS {#https-server}
sintassi: https.createServer({ key, cert }, funzione).listen(porta)
cosa: `node:https` funziona come `node:http`, ma serve una chiave privata e un certificato in formato PEM.
cerca: https tls ssl certificato key cert pem openssl createServer sicuro self-signed
concetto: rete.https-server
livello: medio
prova: sintassi

Per provare in locale crea un certificato autofirmato con `openssl req -x509 -newkey rsa:2048 -nodes -keyout chiave.pem -out certificato.pem -days 30 -subj /CN=localhost`.

```js
import { readFileSync } from 'node:fs'
import https from 'node:https'

const opzioni = {
  key: readFileSync('chiave.pem'),
  cert: readFileSync('certificato.pem'),
}

https.createServer(opzioni, (richiesta, risposta) => {
  risposta.end('connessione cifrata')
}).listen(8443, () => console.log('https://localhost:8443'))
```

## Collegarsi a un WebSocket con il client globale {#websocket-client}
sintassi: const socket = new WebSocket('ws://host:porta') · socket.send(dati)
cosa: Da Node 22 `WebSocket` è globale come nel browser: `open`, `message`, `close` e `error` si ascoltano con `addEventListener`.
cerca: websocket client globale ws wss open message send close addEventListener tempo reale
concetto: rete.websocket
livello: medio
vedi: node.websocket-server-ws

Il server dell’esempio usa il pacchetto `ws` (`npm install ws`); il client è quello integrato in Node.

```js
import ws from 'ws'

const server = new ws.Server({ port: 0, host: '127.0.0.1' })
server.on('connection', (socket) => {
  socket.on('message', (dati) => socket.send(`eco: ${dati}`))
})
await new Promise((ok) => server.once('listening', ok))

const client = new WebSocket(`ws://127.0.0.1:${server.address().port}`)
client.addEventListener('open', () => client.send('ciao'))
client.addEventListener('message', (evento) => {
  console.log(evento.data)
  client.close()
  server.close()
})
```

```uscita
eco: ciao
```

## Mandare un messaggio a tutti i client WebSocket {#websocket-server-ws}
sintassi: server.clients.forEach((client) => client.send(dati))
cosa: Con il pacchetto `ws` il server tiene l’insieme `clients`: scorrendolo con controllo su `readyState` fai un messaggio a tutti.
cerca: ws websocket server broadcast clients chat readyState OPEN WebSocketServer npm install ws
livello: medio
vedi: node.websocket-client

Si installa con `npm install ws`; dalla versione 8 il server si chiama anche `WebSocketServer`. Controlla `readyState === ws.OPEN` prima di scrivere.

```js
import ws from 'ws'

const server = new ws.Server({ port: 0, host: '127.0.0.1' })
await new Promise((ok) => server.once('listening', ok))
const url = `ws://127.0.0.1:${server.address().port}`

const clienti = [new WebSocket(url), new WebSocket(url)]
await Promise.all(clienti.map((c) => new Promise((ok) => c.addEventListener('open', ok))))

let ricevuti = 0
for (const c of clienti) c.addEventListener('message', (e) => {
  console.log('client:', e.data)
  if (++ricevuti === 2) { clienti.forEach((x) => x.close()); server.close() }
})
for (const c of server.clients) if (c.readyState === ws.OPEN) c.send('avviso a tutti')
```

```uscita
client: avviso a tutti
client: avviso a tutti
```
