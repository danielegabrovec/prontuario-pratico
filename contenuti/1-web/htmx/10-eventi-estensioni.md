---
argomento: eventi-estensioni
titolo: Eventi, JavaScript e configurazione
intro: Gli eventi htmx, l’attributo hx-on, le API htmx.on, htmx.ajax e htmx.process, la configurazione e le estensioni.
---

## Bloccare una richiesta: htmx:beforeRequest {#evento-before-request}
sintassi: elemento.addEventListener('htmx:beforeRequest', (evento) => { … })
cosa: Scatta un attimo prima che la richiesta parta: chiamando `evento.preventDefault()` la richiesta viene annullata.
cerca: beforeRequest annullare bloccare richiesta preventDefault evento prima offline controllo
livello: medio
vedi: htmx.hx-confirm, htmx.evento-after-swap, dom.prevent-default

Gli eventi di htmx partono sull’elemento che ha fatto la richiesta e salgono fino a `body`: un solo ascoltatore su `document.body` li vede tutti.

```html prepara
file: POST /contatti
<p>Salvato</p>
```

```js prepara
document.querySelector('button').click()
setTimeout(() => console.log('esito:', JSON.stringify(document.querySelector('#esito').textContent)), 200)
```

```html
<button hx-post="/contatti" hx-target="#esito">Salva</button>
<div id="esito" aria-live="polite"></div>
<script>
  document.body.addEventListener('htmx:beforeRequest', (evento) => {
    console.log('richiesta bloccata')
    evento.preventDefault()
  })
</script>
```

```uscita
richiesta bloccata
esito: ""
```

## Reagire dopo lo scambio: htmx:afterSwap {#evento-after-swap}
sintassi: elemento.addEventListener('htmx:afterSwap', (evento) => { … })
cosa: Scatta quando il nuovo HTML è nella pagina: è il momento per spostare il focus, avviare un componente o aggiornare qualcosa che dipende dal contenuto.
cerca: afterSwap afterSettle dopo scambio focus nuovo contenuto inizializzare widget evento
livello: medio
vedi: htmx.evento-before-request, htmx.htmx-on

`htmx:afterSettle` arriva poco dopo, a transizioni finite. Spostare il focus sul primo campo del form appena apparso aiuta chi usa la tastiera.

```html prepara
file: /contatti/nuovo
<form><label>Nome <input name="nome"></label></form>
```

```js prepara
document.querySelector('button').click()
```

```html
<button hx-get="/contatti/nuovo" hx-target="#modulo">Nuovo contatto</button>
<div id="modulo"></div>
<script>
  document.body.addEventListener('htmx:afterSwap', () => {
    document.querySelector('#modulo input')?.focus()
    console.log('focus su:', document.activeElement.name)
  })
</script>
```

```uscita
focus su: nome
```

## Avvisare se la richiesta fallisce {#evento-response-error}
sintassi: elemento.addEventListener('htmx:responseError', (evento) => { … })
cosa: Scatta per le risposte con stato 4xx o 5xx; `evento.detail.xhr.status` dà il codice. Per i problemi di rete l’evento è `htmx:sendError`.
cerca: responseError sendError errore avviso messaggio utente fallita 500 stato xhr detail
concetto: errore.cattura
livello: base
atteso: errore
vedi: htmx.errori-4xx-5xx, htmx.hx-request

Il 500 di questo esempio è voluto: il browser lo segnala in console come errore. Un solo ascoltatore su `body` copre tutta l’app; scrivi il messaggio in una zona `role="alert"`.

```html prepara
file: GET /contatti
Stato: 500

<p>Errore interno</p>
```

```js prepara
console.error = () => {}  // nasconde il messaggio di errore di htmx dall’uscita
document.body.addEventListener('htmx:afterRequest', () => console.log(document.querySelector('#avviso').textContent))
document.querySelector('button').click()
```

```html
<button hx-get="/contatti" hx-target="#elenco">Carica</button>
<p id="avviso" role="alert"></p>
<ul id="elenco"></ul>
<script>
  document.body.addEventListener('htmx:responseError', (evento) => {
    document.querySelector('#avviso').textContent = `Errore ${evento.detail.xhr.status}: riprova più tardi`
  })
</script>
```

```uscita
Errore 500: riprova più tardi
```

## Ascoltare gli eventi con htmx.on {#htmx-on}
sintassi: htmx.on(evento, funzione) / htmx.on(elemento, evento, funzione)
cosa: Registra una funzione per un evento, su `document` o su un elemento. Equivale a `addEventListener` e restituisce la funzione, che puoi togliere con `htmx.off`.
cerca: htmx.on htmx.off api ascoltatore addEventListener evento registrare javascript
livello: medio
vedi: htmx.hx-on, htmx.evento-after-swap

Dà gli stessi risultati di `addEventListener`: usalo se vuoi restare nello stile dell’API di htmx.

```html prepara
file: /contatti
<li>Anna Bianchi</li>
```

```js prepara
document.querySelector('button').click()
```

```html
<button hx-get="/contatti" hx-target="#elenco">Carica</button>
<ul id="elenco"></ul>
<script>
  htmx.on('htmx:afterSwap', (evento) => {
    console.log('inserito in', evento.detail.target.id)
  })
</script>
```

```uscita
inserito in elenco
```

## Scrivere il codice dentro l’attributo: hx-on {#hx-on}
sintassi: hx-on:evento="codice" / hx-on::evento-htmx="codice"
cosa: Un gestore di evento scritto nell’HTML. Per gli eventi di htmx si scrive `::` e il nome in minuscolo con trattini: `hx-on::after-request` vale `htmx:afterRequest`.
cerca: hx-on handler evento inline attributo codice after-request before-request on click javascript
livello: medio
vedi: htmx.aria-busy, htmx.htmx-on

In htmx 2 la forma a più righe `hx-on="click: …"` della versione 1 non esiste più: usa un attributo per evento. Dentro il codice `this` è l’elemento e `event` l’evento.

```html prepara
file: POST /contatti
<p>Salvato</p>
```

```js prepara
document.querySelector('button').click()
```

```html
<button hx-post="/contatti" hx-target="#esito"
  hx-on::after-request="console.log('fatto:', event.detail.xhr.status)">Salva</button>
<div id="esito" aria-live="polite"></div>
```

```uscita
fatto: 200
```

## Fare una richiesta da JavaScript: htmx.ajax {#htmx-ajax}
sintassi: htmx.ajax('GET', '/indirizzo', '#bersaglio')
cosa: Esegue una richiesta htmx dal codice, senza elemento di partenza, e inserisce la risposta nel bersaglio come farebbero gli attributi. Restituisce una promessa.
cerca: htmx.ajax javascript richiesta da codice programmatica promessa bersaglio swap api chiamare
livello: medio
vedi: htmx.hx-get, dom.fetch-get-json

Il terzo parametro può essere anche un oggetto: `{ target: '#elenco', swap: 'beforeend', values: { citta: 'Roma' } }`.

```html prepara
file: /contatti
<li>Anna Bianchi</li>
<li>Marco Conti</li>
```

```html
<ul id="elenco"></ul>
<script>
  addEventListener('load', async () => {
    await htmx.ajax('GET', '/contatti', '#elenco')
    console.log(document.querySelectorAll('#elenco li').length, 'contatti')
  })
</script>
```

```uscita
2 contatti
```

## Attivare l’HTML aggiunto con htmx.process {#htmx-process}
sintassi: htmx.process(elemento)
cosa: htmx legge gli attributi `hx-*` all’avvio e sui contenuti che inserisce lui. Se aggiungi HTML con `innerHTML` o `append`, chiama `htmx.process` per attivarlo.
cerca: htmx.process innerHTML dinamico non funziona attributo ignorato aggiunto javascript init
livello: medio
vedi: htmx.htmx-ajax, htmx.htmx-config

È la causa tipica di «ho aggiunto un pulsante con hx-get ma non fa niente».

```html prepara
file: /contatti/1
<p>Anna Bianchi</p>
```

```html
<div id="contenitore"></div>
<div id="scheda"></div>
<script>
  addEventListener('load', () => {
    const contenitore = document.querySelector('#contenitore')
    contenitore.innerHTML = '<button hx-get="/contatti/1" hx-target="#scheda">Apri</button>'
    htmx.process(contenitore)
    document.body.addEventListener('htmx:afterSettle', () => console.log(document.querySelector('#scheda').textContent))
    contenitore.querySelector('button').click()
  })
</script>
```

```uscita
Anna Bianchi
```

## Cambiare le impostazioni con htmx.config {#htmx-config}
sintassi: htmx.config.proprieta = valore
cosa: L’oggetto `htmx.config` contiene le impostazioni globali, come `defaultSwapStyle`, `timeout`, `historyCacheSize` e `allowEval`. Si cambiano da JavaScript oppure con un tag `meta`.
cerca: config configurazione impostazioni globali defaultSwapStyle timeout allowEval meta htmx-config predefinito
livello: avanzato
vedi: htmx.swap-beforeend, htmx.hx-vals-js

Via HTML: `<meta name="htmx-config" content='{"defaultSwapStyle": "beforeend"}'>` nel `head`, prima del tag che carica htmx.

```html prepara
file: /contatti/prossimo
<li>Elena Costa</li>
```

```js prepara
document.body.addEventListener('htmx:afterSettle', () => console.log(document.querySelectorAll('li').length, 'contatti'))
document.querySelector('button').click()
```

```html
<script>htmx.config.defaultSwapStyle = 'beforeend'</script>
<button hx-get="/contatti/prossimo" hx-target="#elenco">Aggiungi</button>
<ul id="elenco"><li>Anna Bianchi</li></ul>
```

```uscita
2 contatti
```

## Aggiungere funzioni con le estensioni {#hx-ext}
sintassi: hx-ext="nome"
cosa: Le estensioni sono piccoli script che aggiungono funzioni a htmx (SSE, WebSocket, stati di errore, anteprime). Si includono dopo htmx e si attivano con `hx-ext` su un elemento.
cerca: estensione extension hx-ext response-targets sse websocket plugin script npm htmx-ext
livello: avanzato
prova: fermo
vedi: htmx.errore-422-swap, htmx.includi-cdn

In htmx 2 ogni estensione è un pacchetto a parte (`htmx-ext-…`) e non è più dentro `htmx.min.js`. `response-targets` permette di scrivere `hx-target-422="#errori"`, un bersaglio per ogni stato.

```html
<script src="https://unpkg.com/htmx-ext-response-targets@2.0.2/response-targets.js"></script>
<body hx-ext="response-targets">
  <form hx-post="/contatti" hx-target="#esito" hx-target-422="#errori">
    <label>Email <input type="email" name="email"></label>
    <button>Salva</button>
  </form>
  <div id="esito"></div>
  <div id="errori" role="alert"></div>
</body>
```
