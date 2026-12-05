---
argomento: pwa
titolo: PWA: service worker, cache e uso offline
intro: Registrare un service worker, intercettare le richieste, le strategie di cache, aggiornamenti, manifest, installazione e spazio disponibile.
---

## Registrare un service worker {#sw-registra}
sintassi: await navigator.serviceWorker.register('/sw.js')
cosa: Il service worker è uno script che il browser tiene attivo in secondo piano per intercettare le richieste della pagina. Funziona solo su HTTPS (o `localhost`).
cerca: serviceWorker register registrare sw.js scope ready offline PWA service worker registrazione
concetto: web.registra-service-worker
livello: base
vedi: dom.sw-messaggio, dom.sw-annulla

Il file va servito dalla cartella che vuoi controllare: `/sw.js` controlla tutto il sito, `/app/sw.js` solo `/app/`.

```js prepara
// file: sw.js
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (evento) => evento.waitUntil(self.clients.claim()))
```

```js
if (!('serviceWorker' in navigator)) throw new Error('Service worker non disponibili')
const registrazione = await navigator.serviceWorker.register('/sw.js')
console.log(registrazione.scope)
await navigator.serviceWorker.ready
console.log(registrazione.active !== null)
```

```uscita
https://prova.locale/
true
```

## Scambiare messaggi con il service worker {#sw-messaggio}
sintassi: registrazione.active.postMessage(dati) / evento.source.postMessage(dati)
cosa: La pagina scrive al service worker con `postMessage`; il worker risponde al mittente con `evento.source` e la pagina ascolta l’evento `message` di `navigator.serviceWorker`.
cerca: service worker postMessage messaggio pagina comunicazione message event source active controller
livello: base
vedi: dom.sw-registra, dom.worker-messaggio

```js prepara
// file: sw.js
self.addEventListener('message', (evento) => {
  evento.source.postMessage(`eco: ${evento.data}`)
})
```

```js
const registrazione = await navigator.serviceWorker.register('/sw.js')
await navigator.serviceWorker.ready
const risposta = new Promise((risolvi) => {
  navigator.serviceWorker.addEventListener('message', (evento) => risolvi(evento.data))
})
registrazione.active.postMessage('ciao')
console.log(await risposta)
```

```uscita
eco: ciao
```

## Togliere un service worker registrato {#sw-annulla}
sintassi: (await navigator.serviceWorker.getRegistrations()) → registrazione.unregister()
cosa: `getRegistrations` elenca i service worker del sito e `unregister` ne toglie uno: è il rimedio quando una vecchia versione resta incastrata.
cerca: unregister getRegistrations togliere service worker cancellare registrazione debug vecchia versione bloccato
livello: medio
vedi: dom.sw-registra

Gli strumenti sviluppatore (scheda Application) hanno lo stesso comando con un clic.

```js prepara
// file: sw.js
self.addEventListener('install', () => self.skipWaiting())
```

```js
await navigator.serviceWorker.register('/sw.js')
await navigator.serviceWorker.ready
const registrazioni = await navigator.serviceWorker.getRegistrations()
console.log(registrazioni.length)
for (const registrazione of registrazioni) console.log(await registrazione.unregister())
console.log((await navigator.serviceWorker.getRegistrations()).length)
```

```uscita
1
true
0
```

## Avvisare l’utente di una nuova versione {#sw-aggiorna}
sintassi: registrazione.addEventListener('updatefound', …) + controllerchange
cosa: Quando il file `sw.js` cambia, la nuova versione si installa e resta in attesa: avvisa l’utente, poi ricarica a `controllerchange`.
cerca: updatefound update aggiornamento service worker nuova versione installing waiting controllerchange ricarica
concetto: web.aggiornamento-app
livello: medio
prova: compila
vedi: dom.sw-registra, dom.sw-eventi-ciclo

Il nuovo worker parte subito solo se chiama `self.skipWaiting()`: altrimenti attende che tutte le schede si chiudano.

```js
const registrazione = await navigator.serviceWorker.register('/sw.js')
registrazione.addEventListener('updatefound', () => {
  const nuovo = registrazione.installing
  nuovo.addEventListener('statechange', () => {
    if (nuovo.state === 'installed' && navigator.serviceWorker.controller) {
      console.log('Nuova versione pronta: mostra un pulsante Aggiorna')
    }
  })
})
let ricaricata = false
navigator.serviceWorker.addEventListener('controllerchange', () => {
  if (!ricaricata) { ricaricata = true; location.reload() }
})
```

## Gestire installazione e attivazione {#sw-eventi-ciclo}
sintassi: self.addEventListener('install', …) / self.addEventListener('activate', …)
cosa: `install` scatta una volta per versione ed è il momento di preparare la cache; `activate` quando il worker prende il controllo. `waitUntil` tiene il worker vivo fino al termine del lavoro.
cerca: install activate waitUntil skipWaiting clients.claim ciclo di vita service worker eventi self
livello: medio
prova: compila
vedi: dom.sw-precache, dom.sw-pulisci-cache

Questo è il codice di `sw.js`: qui è solo controllato nella sintassi, perché gira nel contesto del worker.

```js
self.addEventListener('install', (evento) => {
  console.log('installato')
  self.skipWaiting()
})
self.addEventListener('activate', (evento) => {
  evento.waitUntil(self.clients.claim())
})
```

## Salvare in anticipo i file dell’app {#sw-precache}
sintassi: evento.waitUntil(caches.open(nome).then((cache) => cache.addAll(elenco)))
cosa: Nell’evento `install` scarica e salva i file essenziali: pagina, stili, script. Se uno solo non si scarica l’installazione fallisce e riprova.
cerca: precache addAll install cache offline file essenziali app shell caches.open elenco risorse
livello: medio
prova: compila
vedi: dom.cache-aggiungi, dom.sw-cache-prima

Cambia il nome della cache a ogni versione (`app-v2`) per forzare un nuovo salvataggio.

```js
const VERSIONE = 'app-v1'
const FILE = ['/', '/stile.css', '/app.js', '/offline.html']
self.addEventListener('install', (evento) => {
  evento.waitUntil(caches.open(VERSIONE).then((cache) => cache.addAll(FILE)))
})
```

## Rispondere a una richiesta dal service worker {#sw-intercetta}
sintassi: self.addEventListener('fetch', (evento) => evento.respondWith(risposta))
cosa: L’evento `fetch` scatta per ogni richiesta della pagina: con `respondWith` decidi tu la risposta, anche costruita a mano con `new Response`.
cerca: fetch event respondWith service worker intercettare richieste proxy risposta finta mock
livello: medio
prova: compila
vedi: dom.sw-cache-prima, dom.response-crea

Se non chiami `respondWith` la richiesta prosegue in rete come al solito.

```js
self.addEventListener('fetch', (evento) => {
  const url = new URL(evento.request.url)
  if (url.pathname === '/api/saluto') {
    evento.respondWith(new Response('Ciao dal service worker', { headers: { 'Content-Type': 'text/plain' } }))
  }
})
```

## Usare la cache prima della rete {#sw-cache-prima}
sintassi: caches.match(evento.request).then((salvata) => salvata || fetch(evento.request))
cosa: Cerca la risposta nella cache e va in rete solo se manca: l’app si apre subito e funziona offline. Adatta a file che non cambiano, come stili e immagini.
cerca: cache first cache-first strategia offline caches.match fetch immagini statici veloce risposta salvata
livello: base
prova: compila
vedi: dom.sw-rete-prima, dom.sw-swr

```js
self.addEventListener('fetch', (evento) => {
  if (evento.request.method !== 'GET') return
  evento.respondWith(
    caches.match(evento.request).then((salvata) => salvata || fetch(evento.request)),
  )
})
```

## Usare la rete prima della cache {#sw-rete-prima}
sintassi: fetch(richiesta).then(salva e restituisci).catch(() => caches.match(richiesta))
cosa: Prova la rete per avere dati freschi, ne salva una copia e, se la rete non c’è, risponde con l’ultima copia. Adatta a dati che cambiano spesso.
cerca: network first network-first strategia cache fallback offline dati api ultima copia
livello: medio
prova: compila
vedi: dom.sw-cache-prima, dom.sw-swr

Ricorda `risposta.clone()`: il corpo si legge una volta sola, e ne servono due copie.

```js
self.addEventListener('fetch', (evento) => {
  if (evento.request.method !== 'GET') return
  evento.respondWith(
    fetch(evento.request)
      .then((risposta) => {
        const copia = risposta.clone()
        caches.open('dati-v1').then((cache) => cache.put(evento.request, copia))
        return risposta
      })
      .catch(() => caches.match(evento.request)),
  )
})
```

## Rispondere subito e aggiornare in secondo piano {#sw-swr}
sintassi: stale-while-revalidate: restituisci la copia salvata e scarica la nuova
cosa: Mostra subito la risposta salvata (se c’è) e intanto scarica quella nuova per la visita successiva: veloce come la cache, quasi sempre aggiornata.
cerca: stale-while-revalidate strategia cache aggiorna secondo piano swr veloce avatar immagini api
livello: avanzato
prova: compila
vedi: dom.sw-cache-prima, dom.sw-rete-prima

```js
self.addEventListener('fetch', (evento) => {
  if (evento.request.method !== 'GET') return
  evento.respondWith(caches.open('swr-v1').then(async (cache) => {
    const salvata = await cache.match(evento.request)
    const nuova = fetch(evento.request).then((risposta) => {
      cache.put(evento.request, risposta.clone())
      return risposta
    })
    return salvata || nuova
  }))
})
```

## Mostrare una pagina offline {#sw-offline-pagina}
sintassi: if (evento.request.mode === 'navigate') … caches.match('/offline.html')
cosa: Per le navigazioni prova la rete e, se fallisce, restituisci una pagina `offline.html` salvata in anticipo durante l’installazione.
cerca: pagina offline fallback navigate navigazione service worker senza connessione offline.html errore rete
livello: medio
prova: compila
vedi: dom.sw-precache

```js
self.addEventListener('fetch', (evento) => {
  if (evento.request.mode !== 'navigate') return
  evento.respondWith(
    fetch(evento.request).catch(() => caches.match('/offline.html')),
  )
})
```

## Eliminare le cache vecchie {#sw-pulisci-cache}
sintassi: caches.keys().then((nomi) => Promise.all(nomi.filter(…).map((nome) => caches.delete(nome))))
cosa: Nell’evento `activate` cancella le cache che non appartengono alla versione corrente: altrimenti lo spazio occupato cresce a ogni aggiornamento.
cerca: caches delete keys activate pulire cache vecchie versione spazio aggiornamento service worker
livello: medio
prova: compila
vedi: dom.sw-eventi-ciclo, dom.cache-elenca-elimina

```js
const VERSIONE = 'app-v2'
self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches.keys().then((nomi) => Promise.all(
      nomi.filter((nome) => nome !== VERSIONE).map((nome) => caches.delete(nome)),
    )),
  )
})
```

## Salvare e leggere risposte nella Cache API {#cache-api}
sintassi: const cache = await caches.open(nome); cache.put(richiesta, risposta); cache.match(richiesta)
cosa: La Cache API associa una richiesta (di solito un URL) a una `Response`. Funziona anche dalla pagina, senza service worker.
cerca: Cache API caches open put match risposta salvata richiesta Response storage offline
concetto: web.cache-risposte
livello: base
vedi: dom.cache-aggiungi, dom.response-crea

`match` restituisce `undefined` se la risposta non c’è: controllalo prima di leggere il corpo.

```js
const cache = await caches.open('rubrica-v1')
const risposta = new Response(JSON.stringify({ nome: 'Anna' }), {
  headers: { 'Content-Type': 'application/json' },
})
await cache.put('/api/contatti/1', risposta)
console.log(await (await cache.match('/api/contatti/1')).json())
console.log(await cache.match('/api/contatti/2'))
```

```uscita
{"nome":"Anna"}
undefined
```

## Scaricare e salvare più file con add e addAll {#cache-aggiungi}
sintassi: await cache.addAll([url, url]) / await cache.add(url)
cosa: Scarica gli indirizzi e salva le risposte in un colpo solo: se una richiesta fallisce o risponde con un errore (404, 500…), non viene salvato niente. `keys()` elenca le richieste salvate.
cerca: cache add addAll keys precaricare file salvare scaricare elenco richieste
livello: base
vedi: dom.cache-api, dom.sw-precache

```css prepara
/* file: stile.css */
body { margin: 0; }
```

```js
const cache = await caches.open('statici-v1')
await cache.addAll(['/stile.css', '/app.js'])
const richieste = await cache.keys()
console.log(richieste.map((richiesta) => new URL(richiesta.url).pathname))
await cache.delete('/stile.css')
console.log((await cache.keys()).length)
```

```uscita
["/stile.css","/app.js"]
1
```

## Elencare ed eliminare le cache {#cache-elenca-elimina}
sintassi: caches.keys() / caches.has(nome) / caches.delete(nome)
cosa: `caches` gestisce le cache del sito per nome: `keys` le elenca, `has` controlla se esiste, `delete` ne cancella una con tutto il contenuto.
cerca: caches keys has delete elencare cancellare cache nomi svuotare storage versione
livello: base
vedi: dom.cache-api, dom.sw-pulisci-cache

```js
await caches.open('v1')
await caches.open('v2')
console.log(await caches.keys())
await caches.delete('v1')
console.log(await caches.has('v1'), await caches.has('v2'))
```

```uscita
["v1","v2"]
false true
```

## Descrivere l’app con il web app manifest {#manifest-pwa}
sintassi: <link rel="manifest" href="/manifest.webmanifest">
cosa: Il manifest è un file JSON con nome, icone, colori e modalità di visualizzazione: serve al browser per installare il sito come app.
cerca: manifest webmanifest web app manifest installare app icone display standalone theme_color start_url
concetto: web.manifest-app
livello: base
prova: sintassi
vedi: dom.install-prompt

Servono almeno un’icona da 192 e una da 512 pixel; `display: standalone` nasconde la barra del browser.

```json
{
  "name": "Rubrica di Anna",
  "short_name": "Rubrica",
  "start_url": "/?origine=pwa",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#1d4ed8",
  "icons": [
    { "src": "/icone/192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icone/512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ]
}
```

## Proporre l’installazione dell’app {#install-prompt}
sintassi: window.addEventListener('beforeinstallprompt', (evento) => evento.prompt())
cosa: Il browser lancia `beforeinstallprompt` quando il sito è installabile: blocca il banner automatico, conserva l’evento e chiamane `prompt()` da un tuo pulsante.
cerca: beforeinstallprompt installare app pulsante installa prompt userChoice appinstalled PWA banner
livello: avanzato
prova: compila
vedi: dom.manifest-pwa

Solo i browser basati su Chromium lo offrono: su Safari l’utente usa «Aggiungi a Home».

```html prepara
<button id="installa" hidden>Installa l’app</button>
```

```js
const pulsante = document.querySelector('#installa')
let invito = null
window.addEventListener('beforeinstallprompt', (evento) => {
  evento.preventDefault()
  invito = evento
  pulsante.hidden = false
})
pulsante.addEventListener('click', async () => {
  invito.prompt()
  const { outcome } = await invito.userChoice
  console.log(outcome)
  pulsante.hidden = true
})
```

## Sapere quanto spazio resta e proteggere i dati {#storage-estimate}
sintassi: await navigator.storage.estimate() / navigator.storage.persist()
cosa: `estimate` restituisce `usage` e `quota` in byte; `persist` chiede al browser di non cancellare i dati del sito se lo spazio scarseggia.
cerca: storage estimate quota usage persist persisted spazio disponibile indexeddb cache eviction
livello: medio
vedi: dom.idb-apri, dom.cache-api

Senza `persist` il browser può eliminare i dati del sito quando serve spazio: chiedilo per le app che salvano lavoro dell’utente.

```js
const { usage, quota } = await navigator.storage.estimate()
console.log(typeof usage, typeof quota, quota > usage)
console.log(typeof (await navigator.storage.persisted()))
```

```uscita
number number true
boolean
```

## Iscriversi alle notifiche push {#push-iscrizione}
sintassi: registrazione.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey })
cosa: Crea l’iscrizione push del browser: l’oggetto va inviato al tuo server, che lo userà per spedire notifiche anche a pagina chiusa. Serve il permesso `Notification`.
cerca: push notifiche pushManager subscribe VAPID applicationServerKey iscrizione web push server service worker
livello: avanzato
prova: doc
vedi: dom.notifica, dom.sw-registra

La chiave pubblica VAPID la generi sul server; l’utente deve prima concedere il permesso delle notifiche.

```js
const registrazione = await navigator.serviceWorker.ready
const iscrizione = await registrazione.pushManager.subscribe({
  userVisibleOnly: true,
  applicationServerKey: CHIAVE_PUBBLICA_VAPID,
})
await fetch('/api/push/iscrivi', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(iscrizione),
})
```
