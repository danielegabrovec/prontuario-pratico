---
argomento: rete
titolo: Rete dal processo principale
intro: Fare richieste con net.fetch, scaricare e verificare file, aggirare i limiti CORS dalla parte sicura e avviare un server locale.
---

## Fare una richiesta HTTP dal processo principale {#net-fetch}
sintassi: net.fetch(url, opzioni)
cosa: `net.fetch` è `fetch` con la rete di Chromium: usa il proxy di sistema, i certificati del sistema e i cookie della sessione.
cerca: net.fetch fetch http richiesta post json proxy sistema cookie richiamare api rest
concetto: rete.get
livello: base
vedi: electron.richiesta-via-main

Usalo dopo `whenReady`. In Node 24 c’è anche `fetch` globale, ma non conosce il proxy né i cookie di Electron.

```js
// main.js
const { app, net } = require('electron')

app.whenReady().then(async () => {
  const risposta = await net.fetch('https://api.example.com/contatti')
  if (!risposta.ok) throw new Error(`Errore ${risposta.status}`)
  const contatti = await risposta.json()
  console.log(contatti.length, 'contatti')
})
```

## Scaricare un file in streaming {#net-scarica-file}
sintassi: for await (const blocco of risposta.body) flusso.write(blocco)
cosa: Il corpo della risposta passa direttamente al file, a blocchi: un download grande non riempie la memoria.
cerca: scaricare file stream pipeline createWriteStream Readable.fromWeb net.fetch download grande body streaming
concetto: rete.scarica
livello: base
vedi: electron.net-fetch, electron.verifica-hash

Dopo ogni `write` che restituisce `false` si aspetta `drain`: così un file grande non si accumula in memoria. Per una percentuale leggi `content-length` e conta i byte.

```js
// main.js
const { app, net } = require('electron')
const { createWriteStream } = require('node:fs')
const { once } = require('node:events')
const path = require('node:path')
app.whenReady().then(async () => {
  const risposta = await net.fetch('https://example.com/rubrica.zip')
  const file = path.join(app.getPath('downloads'), 'rubrica.zip')
  const flusso = createWriteStream(file)
  for await (const blocco of risposta.body) {
    if (!flusso.write(blocco)) await once(flusso, 'drain')
  }
  flusso.end()
  console.log('Salvato in', file)
})
```

## Verificare l’integrità di un file {#verifica-hash}
sintassi: crypto.createHash('sha256') + stream del file
cosa: Calcola l’impronta SHA-256 di un file letto a blocchi e la confronta con quella attesa: serve per aggiornamenti e allegati scaricati.
cerca: sha256 hash checksum integrità file createHash verifica download crypto digest impronta
concetto: sicurezza.hash
livello: medio
vedi: electron.net-scarica-file

Confronta l’impronta con quella pubblicata da una fonte fidata: se il file e l’hash vengono dallo stesso posto, un attaccante cambia entrambi.

```js
// main.js
const crypto = require('node:crypto')
const fs = require('node:fs')

function impronta(file) {
  return new Promise((risolvi, rifiuta) => {
    const hash = crypto.createHash('sha256')
    fs.createReadStream(file)
      .on('data', (blocco) => hash.update(blocco))
      .on('end', () => risolvi(hash.digest('hex')))
      .on('error', rifiuta)
  })
}

impronta('rubrica.zip').then((valore) => console.log(valore))
```

## Evitare CORS con una richiesta nel main {#richiesta-via-main}
sintassi: ipcMain.handle('api:contatti', () => net.fetch(…))
cosa: Le richieste che la pagina non può fare (CORS, chiavi segrete) si fanno nel main e il risultato torna via IPC: la chiave non entra mai nella pagina.
cerca: cors richiesta api chiave segreta proxy ipc handle net.fetch aggirare sicurezza token
livello: base
vedi: electron.web-security, electron.ipc-handle

Non disattivare `webSecurity` per risolvere un errore CORS: sposta la richiesta nel processo principale.

```js
// main.js
const { app, ipcMain, net } = require('electron')

app.whenReady().then(() => {
  ipcMain.handle('api:contatti', async () => {
    const risposta = await net.fetch('https://api.example.com/contatti', {
      headers: { Authorization: `Bearer ${process.env.API_TOKEN}` },
    })
    if (!risposta.ok) throw new Error(`Errore ${risposta.status}`)
    return risposta.json()
  })
})
```

## Avviare un piccolo server locale {#server-locale}
sintassi: http.createServer(…).listen(0, '127.0.0.1')
cosa: Un server HTTP dentro l’app, in ascolto solo su `127.0.0.1` e su una porta scelta dal sistema (`0`); la pagina lo apre con `loadURL`.
cerca: http.createServer server locale porta 0 listen 127.0.0.1 localhost api interna express
concetto: rete.server
livello: medio
vedi: electron.protocol-handle-json

Ascolta mai su `0.0.0.0`: altri computer della rete potrebbero raggiungerlo. Per le pagine dell’app un protocollo personalizzato è di solito più sicuro.

```js
// main.js
const { app } = require('electron')
const http = require('node:http')

app.whenReady().then(() => {
  const server = http.createServer((richiesta, risposta) => {
    risposta.setHeader('Content-Type', 'application/json')
    risposta.end(JSON.stringify([{ nome: 'Anna Bianchi' }]))
  })
  server.listen(0, '127.0.0.1', () => {
    const indirizzo = server.address()
    if (indirizzo && typeof indirizzo === 'object') console.log(`http://127.0.0.1:${indirizzo.port}`)
  })
})
```
