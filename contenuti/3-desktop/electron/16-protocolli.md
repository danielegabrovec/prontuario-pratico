---
argomento: protocolli
titolo: Protocolli, link profondi e riga di comando
intro: Aprire l’app da un link come rubrica://contatto/3, associare file, servire risposte con protocol.handle e leggere gli argomenti di avvio.
---

## Registrare un protocollo come predefinito {#protocollo-default}
sintassi: app.setAsDefaultProtocolClient(protocollo)
cosa: Dice al sistema che i link `rubrica://…` vanno aperti dalla tua app; restituisce `true` se la registrazione è riuscita.
cerca: setAsDefaultProtocolClient deep link protocollo personalizzato url scheme registrare link profondo mailto rubrica://
concetto: web.deep-link
livello: base
vedi: electron.protocollo-dev, electron.deep-link-windows, tauri.deeplink-config

Su macOS il protocollo va dichiarato anche nell’`Info.plist` e funziona solo con l’app impacchettata. In sviluppo su Windows serve il percorso di Electron, come mostra la voce seguente.

```js
// main.js
const { app } = require('electron')

app.whenReady().then(() => {
  const riuscita = app.setAsDefaultProtocolClient('rubrica')
  console.log(riuscita ? 'Protocollo registrato' : 'Registrazione non riuscita')
  console.log(app.isDefaultProtocolClient('rubrica'))
})
```

## Registrare il protocollo durante lo sviluppo {#protocollo-dev}
sintassi: app.setAsDefaultProtocolClient(protocollo, process.execPath, [percorso])
cosa: Con `electron .` il programma da avviare è `electron`, non la tua app: bisogna passare l’eseguibile e il percorso del progetto.
cerca: process.defaultApp execPath protocollo sviluppo dev deep link electron . argv registrare windows
livello: medio
vedi: electron.protocollo-default

`process.defaultApp` è `true` quando l’app parte con `electron .`. Nell’app impacchettata si usa la forma semplice.

```js
// main.js
const { app } = require('electron')
const path = require('node:path')

if (process.defaultApp && process.argv.length >= 2) {
  app.setAsDefaultProtocolClient('rubrica', process.execPath, [path.resolve(process.argv[1])])
} else {
  app.setAsDefaultProtocolClient('rubrica')
}
```

## Ricevere il link su Windows e Linux {#deep-link-windows}
sintassi: app.on('second-instance', (evento, argv) => …)
cosa: Un link `rubrica://…` apre una nuova copia dell’app con l’indirizzo tra gli argomenti; la copia già aperta lo riceve in `second-instance`.
cerca: second-instance argv deep link windows linux link profondo istanza unica url argomenti
concetto: web.deep-link
livello: base
vedi: electron.ricetta-istanza-unica, electron.deep-link-mac

Serve il blocco di istanza unica, altrimenti ogni link aprirebbe una nuova copia. All’avvio a freddo il link sta in `process.argv`.

```js
// main.js
const { app } = require('electron')

const trovaLink = (argv) => argv.find((a) => a.startsWith('rubrica://'))

if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  app.on('second-instance', (evento, argv) => {
    console.log('Link ricevuto:', trovaLink(argv))
  })
  app.whenReady().then(() => console.log('Avvio con:', trovaLink(process.argv)))
}
```

## Ricevere il link su macOS {#deep-link-mac}
sintassi: app.on('open-url', (evento, url) => …)
cosa: Su macOS il sistema non apre una nuova copia: manda all’app già in esecuzione l’evento `open-url` con l’indirizzo.
cerca: open-url macos deep link url evento darwin link profondo registrare prima ready
concetto: web.deep-link
livello: base
vedi: electron.deep-link-windows

Registra l’ascoltatore subito, prima di `whenReady`: l’evento può arrivare mentre l’app sta ancora partendo.

```js
// main.js
const { app } = require('electron')

app.on('open-url', (evento, url) => {
  evento.preventDefault()
  console.log('Aperto da', url)
})

app.whenReady().then(() => {
  app.setAsDefaultProtocolClient('rubrica')
})
```

## Controllare un link prima di fidarti {#deep-link-valida}
sintassi: new URL(testo) + controllo di protocollo, host e parametri
cosa: Un link può venire da chiunque: verifica schema e percorso e accetta solo azioni previste, mai percorsi di file o comandi.
cerca: deep link validare url sicurezza parametri allowlist searchParams input non fidato iniezione
livello: base
vedi: electron.deep-link-windows

Non aprire mai file o eseguire comandi in base al link: mostra un’azione e fai confermare l’utente.

```js
const azioni = new Set(['contatto', 'cerca'])

function leggiLink(testo) {
  let url
  try { url = new URL(testo) } catch { return null }
  if (url.protocol !== 'rubrica:' || !azioni.has(url.hostname)) return null
  return { azione: url.hostname, id: url.searchParams.get('id') }
}

console.log(leggiLink('rubrica://contatto?id=3'))
console.log(leggiLink('rubrica://formatta?id=3'))
console.log(leggiLink('https://example.com'))
```

```uscita
{ azione: 'contatto', id: '3' }
null
null
```

## Aprire i file associati all’app {#open-file}
sintassi: app.on('open-file', (evento, percorso) => …)
cosa: Quando l’utente apre un file con l’estensione dell’app, macOS manda `open-file`; su Windows e Linux il percorso sta negli argomenti.
cerca: open-file file association estensione apri con doppio clic argv associazione macos windows
livello: base
vedi: electron.riga-comando

L’associazione dell’estensione si dichiara nella configurazione del pacchetto (`fileAssociations` in electron-builder). Registra `open-file` prima di `ready`.

```js
// main.js
const { app } = require('electron')

app.on('open-file', (evento, percorso) => {
  evento.preventDefault()
  console.log('File da aprire (macOS):', percorso)
})

app.whenReady().then(() => {
  const file = process.argv.slice(1).find((a) => a.endsWith('.rubrica'))
  if (file) console.log('File da aprire (Windows/Linux):', file)
})
```

## Leggere gli argomenti e gli switch di avvio {#riga-comando}
sintassi: process.argv / app.commandLine.hasSwitch(nome)
cosa: `process.argv` elenca gli argomenti della riga di comando; `app.commandLine` legge e imposta gli switch di Chromium come `--lang` o `--disable-gpu`.
cerca: commandLine appendSwitch hasSwitch getSwitchValue argv argomenti avvio disable-gpu opzioni chromium flag
concetto: processo.argomenti-analizza
livello: base
vedi: electron.protocollo-dev

`appendSwitch` va chiamato prima di `ready`. In sviluppo, gli argomenti dell’app stanno dopo il percorso del progetto.

```js
// main.js
const { app } = require('electron')

app.commandLine.appendSwitch('lang', 'it')
const verboso = app.commandLine.hasSwitch('verbose')
const profilo = app.commandLine.getSwitchValue('profilo')

app.whenReady().then(() => {
  console.log('Verboso:', verboso, '- profilo:', profilo || 'predefinito')
})
```

## Dichiarare lo schema come privilegiato {#schema-privilegi}
sintassi: protocol.registerSchemesAsPrivileged([{ scheme, privileges }])
cosa: Prima di `ready` si dice a Chromium come trattare lo schema: come `https` (`standard`, `secure`), con `fetch`, streaming, CORS.
cerca: registerSchemesAsPrivileged standard secure supportFetchAPI corsEnabled stream bypassCSP schema privilegi
livello: avanzato
vedi: electron.protocollo-app, electron.protocol-handle-json

Va chiamato una sola volta e prima di `app.ready`. Senza `standard: true` gli indirizzi relativi e `localStorage` non funzionano.

```js
// main.js
const { protocol } = require('electron')

protocol.registerSchemesAsPrivileged([
  {
    scheme: 'app',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      stream: true,
    },
  },
])
```

## Rispondere con dati generati dal codice {#protocol-handle-json}
sintassi: protocol.handle(schema, (richiesta) => new Response(…))
cosa: Il gestore di un protocollo può restituire qualunque `Response`: JSON, testo, immagini generate, senza passare dalla rete.
cerca: protocol.handle Response json api locale protocollo risposta generata fetch app:// dati mock
livello: avanzato
vedi: electron.schema-privilegi

La pagina li legge con `fetch('app://contatti')`, come una vera API. Lo schema deve essere dichiarato con `supportFetchAPI`.

```js
// main.js
const { app, protocol } = require('electron')

app.whenReady().then(() => {
  protocol.handle('app', (richiesta) => {
    const { hostname } = new URL(richiesta.url)
    if (hostname === 'contatti') {
      return Response.json([{ nome: 'Anna Bianchi', gruppo: 'Famiglia' }])
    }
    return new Response('Non trovato', { status: 404 })
  })
})
```

## Inoltrare le richieste a un server {#protocol-proxy}
sintassi: protocol.handle(schema, (richiesta) => net.fetch(urlVero, richiesta))
cosa: Il gestore riscrive l’indirizzo e passa la richiesta a `net.fetch`: la pagina usa `api://…` e non conosce il server vero.
cerca: protocol handle net.fetch proxy inoltrare api server cors bypassCustomProtocolHandlers riscrivere url
livello: avanzato
vedi: electron.protocol-handle-json

Se inoltri a uno schema che hai gestito tu, aggiungi `bypassCustomProtocolHandlers: true`, altrimenti rientri nello stesso gestore.

```js
// main.js
const { app, protocol, net } = require('electron')

app.whenReady().then(() => {
  protocol.handle('api', (richiesta) => {
    const { pathname, search } = new URL(richiesta.url)
    return net.fetch(`https://api.example.com${pathname}${search}`, {
      method: richiesta.method,
      headers: richiesta.headers,
      bypassCustomProtocolHandlers: true,
    })
  })
})
```
