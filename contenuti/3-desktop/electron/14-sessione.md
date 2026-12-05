---
argomento: sessione
titolo: Sessione, cookie, cache e rete della pagina
intro: Separare i dati di più finestre, gestire cookie e cache, impostare il proxy e intervenire sulle richieste e sui permessi.
---

## Isolare i dati con una partition {#session-partition}
sintassi: session.fromPartition('persist:nome')
cosa: Una sessione ha i suoi cookie, cache e storage; con una partition diversa due finestre non condividono nulla. Il prefisso `persist:` li salva su disco.
cerca: session fromPartition partition persist sessione separata cookie isolati account multipli webPreferences
livello: base
vedi: electron.session-cache

Senza `persist:` la sessione vive solo in memoria e sparisce alla chiusura. Utile per più account o per pagine di cui non ti fidi.

```js
// main.js
const { app, BrowserWindow, session } = require('electron')

app.whenReady().then(() => {
  const lavoro = session.fromPartition('persist:lavoro')
  const ospite = session.fromPartition('ospite')
  console.log(lavoro.getStoragePath() !== null, ospite.getStoragePath())
  const finestra = new BrowserWindow({ webPreferences: { session: lavoro } })
  finestra.loadURL('https://example.com')
})
```

## Leggere i cookie {#cookie-leggi}
sintassi: session.cookies.get(filtro)
cosa: Restituisce in una Promise l’elenco dei cookie che corrispondono al filtro (`url`, `name`, `domain`…).
cerca: cookies get leggere cookie sessione filtro url name domain httpOnly secure elenco
concetto: rete.cookie
livello: base
vedi: electron.cookie-scrivi

Con un filtro vuoto ottieni tutti i cookie della sessione. I cookie `httpOnly` sono visibili qui, anche se la pagina non li legge.

```js
// main.js
const { app, session } = require('electron')

app.whenReady().then(async () => {
  const cookie = await session.defaultSession.cookies.get({ url: 'https://example.com' })
  for (const c of cookie) {
    console.log(c.name, c.value, c.httpOnly, c.expirationDate)
  }
})
```

## Scrivere un cookie {#cookie-scrivi}
sintassi: session.cookies.set({ url, name, value, … })
cosa: Crea o sostituisce un cookie; `url` è obbligatorio, `expirationDate` (in secondi Unix) lo rende persistente.
cerca: cookies set scrivere cookie sessione expirationDate secure httpOnly sameSite token login
concetto: rete.cookie
livello: base
vedi: electron.cookie-leggi

Senza `expirationDate` il cookie è di sessione e sparisce alla chiusura. `httpOnly: true` lo nasconde ai JavaScript della pagina.

```js
// main.js
const { app, session } = require('electron')

app.whenReady().then(async () => {
  await session.defaultSession.cookies.set({
    url: 'https://example.com',
    name: 'tema',
    value: 'scuro',
    expirationDate: Math.floor(Date.now() / 1000) + 3600 * 24 * 30,
    secure: true,
    sameSite: 'lax',
  })
})
```

## Eliminare un cookie {#cookie-elimina}
sintassi: session.cookies.remove(url, nome)
cosa: Cancella un cookie preciso; per svuotarli tutti usa `clearStorageData({ storages: ['cookies'] })`.
cerca: cookies remove eliminare cancellare cookie logout flushStore disconnettere sessione
concetto: rete.cookie
livello: base
vedi: electron.session-clear-storage

Per un logout completo togli i cookie di sessione e poi `flushStore()`, così la cancellazione arriva subito su disco.

```js
// main.js
const { app, session } = require('electron')

app.whenReady().then(async () => {
  const cookies = session.defaultSession.cookies
  await cookies.remove('https://example.com', 'sessione')
  await cookies.flushStore()
  console.log('Cookie rimosso')
})
```

## Reagire ai cambi dei cookie {#cookie-changed}
sintassi: session.cookies.on('changed', (evento, cookie, causa, rimosso) => …)
cosa: L’evento `changed` parte quando un cookie viene aggiunto, aggiornato o cancellato, anche da un sito; `causa` spiega perché.
cerca: cookies changed evento cause expired overwrite explicit evicted monitorare cookie cambiati rimosso
livello: medio

Serve per accorgersi della scadenza di un login. `rimosso` è `true` se il cookie è stato tolto.

```js
// main.js
const { app, session } = require('electron')

app.whenReady().then(() => {
  session.defaultSession.cookies.on('changed', (evento, cookie, causa, rimosso) => {
    if (cookie.name === 'sessione' && rimosso) {
      console.log('Sessione terminata, causa:', causa)
    }
  })
})
```

## Svuotare la cache {#session-cache}
sintassi: session.clearCache() / session.getCacheSize()
cosa: Svuota la cache HTTP della sessione; `getCacheSize` ne dà la dimensione in byte.
cerca: clearCache getCacheSize cache http svuotare pulire dimensione disco aggiornare risorse vecchie
livello: base
vedi: electron.session-clear-storage

Serve dopo aggiornamenti di risorse che il server non versiona. Non tocca cookie né localStorage.

```js
// main.js
const { app, session } = require('electron')

app.whenReady().then(async () => {
  const sessione = session.defaultSession
  console.log('Cache:', await sessione.getCacheSize(), 'byte')
  await sessione.clearCache()
  console.log('Dopo:', await sessione.getCacheSize(), 'byte')
})
```

## Cancellare i dati dei siti {#session-clear-storage}
sintassi: session.clearStorageData({ storages, origin })
cosa: Cancella localStorage, IndexedDB, cookie e altri dati salvati, per tutta la sessione o solo per un’origine.
cerca: clearStorageData localStorage indexeddb cookies serviceworkers cancellare dati sito reset logout
livello: base
vedi: electron.cookie-elimina

Senza opzioni cancella tutto. Con `storages` scegli: `cookies`, `localstorage`, `indexdb`, `cachestorage`, `serviceworkers`…

```js
// main.js
const { app, session } = require('electron')

app.whenReady().then(async () => {
  await session.defaultSession.clearStorageData({
    origin: 'https://example.com',
    storages: ['cookies', 'localstorage', 'indexdb'],
  })
  console.log('Dati del sito cancellati')
})
```

## Usare un proxy {#session-proxy}
sintassi: session.setProxy({ mode, proxyRules })
cosa: Fa passare il traffico di una sessione da un proxy fisso, da un file PAC o dal proxy di sistema.
cerca: proxy setProxy proxyRules pacScript fixed_servers system direct bypass rete aziendale socks
livello: medio

`proxyBypassRules` elenca gli indirizzi da raggiungere senza proxy, per esempio `<local>`. Vale per quella sessione, non per l’app intera.

```js
// main.js
const { app, session } = require('electron')

app.whenReady().then(async () => {
  await session.defaultSession.setProxy({
    mode: 'fixed_servers',
    proxyRules: 'http://proxy.example.com:8080',
    proxyBypassRules: '<local>',
  })
  console.log(await session.defaultSession.resolveProxy('https://example.com'))
})
```

## Modificare gli header delle richieste {#webrequest-header}
sintassi: session.webRequest.onBeforeSendHeaders(filtro, funzione)
cosa: Prima che una richiesta parta puoi aggiungere o cambiare gli header, per esempio per mandare un token o un `User-Agent`.
cerca: webRequest onBeforeSendHeaders requestHeaders Authorization token header filtro urls callback modificare
livello: medio

Il filtro `urls` evita di intercettare tutto. Chiama sempre `callback` con `requestHeaders`, altrimenti la richiesta si blocca.

```js
// main.js
const { app, session } = require('electron')

app.whenReady().then(() => {
  const filtro = { urls: ['https://api.example.com/*'] }
  session.defaultSession.webRequest.onBeforeSendHeaders(filtro, (dettagli, callback) => {
    dettagli.requestHeaders['Authorization'] = 'Bearer TOKEN_DI_PROVA'
    callback({ requestHeaders: dettagli.requestHeaders })
  })
})
```

## Bloccare le richieste a certi indirizzi {#webrequest-blocca}
sintassi: session.webRequest.onBeforeRequest(filtro, funzione)
cosa: Annulla le richieste che corrispondono al filtro: tracker, pubblicità, o qualunque risorsa esterna che non vuoi caricare.
cerca: webRequest onBeforeRequest cancel bloccare richieste tracker ads filtro urls pubblicità annullare
livello: medio
vedi: electron.webrequest-header

Passando `{ cancel: true }` la richiesta fallisce con un errore di rete; con `{}` prosegue.

```js
// main.js
const { app, session } = require('electron')

app.whenReady().then(() => {
  const filtro = { urls: ['*://*.tracker.example/*', '*://ads.example.com/*'] }
  session.defaultSession.webRequest.onBeforeRequest(filtro, (dettagli, callback) => {
    console.log('Bloccata', dettagli.url)
    callback({ cancel: true })
  })
})
```

## Controllare i permessi prima della richiesta {#permission-check}
sintassi: session.setPermissionCheckHandler(funzione)
cosa: Risponde alle domande «ho già il permesso?» che la pagina fa senza chiedere (per esempio `navigator.permissions.query`); va affiancato al gestore delle richieste.
cerca: setPermissionCheckHandler permission check permessi sessione requestingOrigin media notifications controllo
livello: medio
vedi: electron.permessi

`setPermissionRequestHandler` copre le richieste vere; questo copre le verifiche. Per coerenza usa la stessa lista di permessi ammessi.

```js
// main.js
const { app, session } = require('electron')

const ammessi = ['notifications']

app.whenReady().then(() => {
  session.defaultSession.setPermissionCheckHandler((contenuti, permesso, origine) => {
    return origine.startsWith('file://') && ammessi.includes(permesso)
  })
})
```

## Condividere lo schermo o l’audio di sistema {#display-media}
sintassi: session.setDisplayMediaRequestHandler(funzione)
cosa: Decide quale schermo o finestra la pagina ottiene quando chiama `getDisplayMedia`, senza il selettore del sistema.
cerca: setDisplayMediaRequestHandler getDisplayMedia desktopCapturer schermo condivisione registrazione audio loopback
livello: avanzato

Senza questo gestore `getDisplayMedia` fallisce. `audio: 'loopback'` cattura l’audio di sistema (Windows).

```js
// main.js
const { app, session, desktopCapturer } = require('electron')

app.whenReady().then(() => {
  session.defaultSession.setDisplayMediaRequestHandler(async (richiesta, callback) => {
    const sorgenti = await desktopCapturer.getSources({ types: ['screen'] })
    callback({ video: sorgenti[0], audio: 'loopback' })
  })
})
```
