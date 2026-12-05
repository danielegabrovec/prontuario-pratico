---
argomento: cronologia
titolo: Indirizzo, cronologia e hx-boost
intro: Aggiornare l’indirizzo e il tasto indietro quando cambia solo un pezzo di pagina, e trasformare link e form normali in richieste htmx.
---

## Aggiornare l’indirizzo con hx-push-url {#hx-push-url}
sintassi: hx-push-url="true"
cosa: Dopo lo scambio mette nella cronologia l’indirizzo della richiesta: il tasto indietro torna alla vista di prima e il link si può copiare e condividere.
cerca: push url cronologia history indietro back indirizzo barra link condividere pushState
concetto: web.routing
livello: medio
vedi: htmx.hx-replace-url, htmx.hx-boost, dom.history-push-state

Il server deve saper rispondere con la pagina intera a quell’indirizzo, perché chi lo apre da zero o ricarica non passa da htmx. Puoi scrivere anche un indirizzo tuo: `hx-push-url="/gruppi/amici"`.

```html prepara
file: /gruppi/2
<ul><li>Giulia Amato</li><li>Sara Bruni</li></ul>
```

```js prepara
document.body.addEventListener('htmx:afterSettle', () => console.log(location.pathname))
document.querySelector('a').click()
```

```html
<a href="/gruppi/2" hx-get="/gruppi/2" hx-target="#membri" hx-push-url="true">Amici</a>
<div id="membri" aria-live="polite"></div>
```

```uscita
/gruppi/2
```

## Cambiare l’indirizzo con hx-replace-url {#hx-replace-url}
sintassi: hx-replace-url="true"
cosa: Aggiorna l’indirizzo sostituendo la voce corrente della cronologia: il tasto indietro non passa per ogni filtro provato.
cerca: replace url cronologia history sostituire filtro query string replaceState indirizzo
livello: medio
vedi: htmx.hx-push-url, dom.history-replace-state

Va bene per i filtri e le ricerche: chi preme indietro esce dalla pagina invece di rifare tutte le ricerche una per una.

```html prepara
file: /contatti
<ul><li>Anna Bianchi</li><li>Davide Marini</li></ul>
```

```js prepara
const prima = history.length
document.body.addEventListener('htmx:afterSettle', () => {
  console.log(location.pathname + location.search)
  console.log('nuove voci:', history.length - prima)
})
document.querySelector('button').click()
```

```html
<button hx-get="/contatti?citta=Roma" hx-target="#elenco" hx-replace-url="true">Solo Roma</button>
<div id="elenco" aria-live="polite"></div>
```

```uscita
/contatti?citta=Roma
nuove voci: 0
```

## Trasformare i link in richieste: hx-boost {#hx-boost}
sintassi: hx-boost="true"
cosa: Sui link e sui form dentro l’elemento fa una richiesta htmx al posto della navigazione: sostituisce il `body`, aggiorna titolo e indirizzo, senza ricaricare script e stili.
cerca: boost link navigazione veloce spa ajax progressive enhancement menu nav ricaricare pagina
concetto: web.link
livello: base
vedi: htmx.hx-boost-form, htmx.hx-push-url, htmx.hx-select

I link restano normali `<a href>`: con JavaScript spento funzionano come sempre. Metti `hx-boost` su `body` o su `nav` per boostare tutto in un colpo.

```html prepara
file: /gruppi
<!doctype html>
<html lang="it"><head><title>Gruppi</title></head>
<body><h1>Gruppi</h1><p>Famiglia, Amici, Lavoro</p></body></html>
```

```js prepara
document.body.addEventListener('htmx:afterSettle', () => console.log(document.title, location.pathname))
document.querySelector('a').click()
```

```html
<nav hx-boost="true">
  <a href="/gruppi">Gruppi</a>
</nav>
<h1>Rubrica</h1>
```

```uscita
Gruppi /gruppi
```

## Boost di un form che funziona senza JavaScript {#hx-boost-form}
sintassi: <form action="/cerca" method="get" hx-boost="true">
cosa: Un form normale con `action` e `method` diventa una richiesta htmx: per l’utente la pagina si aggiorna senza ricaricare, per un browser senza script resta un form che funziona.
cerca: boost form action method get progressive enhancement senza javascript fallback ricerca
livello: medio
vedi: htmx.hx-boost, htmx.form-hx-post

Con `method="get"` i campi finiscono nell’indirizzo (`/cerca?q=Anna`), che si può salvare nei preferiti.

```html prepara
file: /cerca
<!doctype html>
<html lang="it"><head><title>Risultati</title></head>
<body><h1>Risultati</h1><ul><li>Anna Bianchi</li></ul></body></html>
```

```js prepara
document.body.addEventListener('htmx:afterSettle', () => console.log(location.pathname + location.search))
document.querySelector('button').click()
```

```html
<form action="/cerca" method="get" hx-boost="true">
  <label>Cerca <input name="q" value="Anna"></label>
  <button>Vai</button>
</form>
```

```uscita
/cerca?q=Anna
```

## Non salvare la pagina nella cronologia: hx-history {#hx-history}
sintassi: hx-history="false"
cosa: htmx conserva una copia della pagina nel `localStorage` del browser per il tasto indietro. Se la pagina mostra dati riservati metti `hx-history="false"` su un elemento: la copia non viene salvata.
cerca: history cronologia cache snapshot sicurezza dati sensibili privacy indietro localStorage hx-history-elt
livello: avanzato
vedi: htmx.hx-push-url, htmx.evento-before-request

`hx-history-elt` sceglie invece quale parte della pagina salvare e ripristinare, al posto dell’intero `body`.

```html prepara
file: /riservata
<p>Estratto conto</p>
```

```js prepara
let salvataggi = 0
document.body.addEventListener('htmx:beforeHistorySave', () => salvataggi++)
document.body.addEventListener('htmx:afterSettle', () => console.log('copie salvate:', salvataggi))
document.querySelector('a').click()
```

```html
<main hx-history="false">
  <a href="/riservata" hx-get="/riservata" hx-target="#pagina" hx-push-url="true">Apri</a>
  <div id="pagina"></div>
</main>
```

```uscita
copie salvate: 0
```
