---
argomento: trigger
titolo: Quando parte la richiesta: hx-trigger
intro: Eventi, ritardi, caricamento, polling e filtri: hx-trigger decide che cosa fa partire la richiesta.
---

## Scegliere l’evento che fa partire la richiesta {#trigger-evento}
sintassi: hx-trigger="evento1 evento2"
cosa: Dice quale evento DOM avvia la richiesta. Se manca valgono le regole predefinite: `click` per la maggior parte degli elementi, `change` per i campi, `submit` per i form.
cerca: trigger evento mouseenter focus click predefinito default eventi dom piu eventi
concetto: web.evento-click
livello: base
vedi: htmx.trigger-change, htmx.trigger-filtro, dom.evento-click

Metti più eventi separati da virgola. Un aiuto che compare anche con il focus della tastiera, non solo al passaggio del mouse, resta usabile da tutti.

```html prepara
file: /aiuto
Scrivi il nome e premi Invio.
```

```js prepara
document.body.addEventListener('htmx:afterSettle', () => console.log(document.querySelector('#aiuto').textContent))
document.querySelector('button').dispatchEvent(new Event('focus'))
```

```html
<button hx-get="/aiuto" hx-trigger="mouseenter, focus" hx-target="#aiuto">Aiuto</button>
<p id="aiuto" role="status"></p>
```

```uscita
Scrivi il nome e premi Invio.
```

## Reagire alla scelta in un campo: change {#trigger-change}
sintassi: hx-trigger="change"
cosa: Su `select`, `input` e `textarea` la richiesta parte quando il valore cambia, e manda il valore con il `name` del campo.
cerca: change select menu tendina filtro cambia scelta valore campo name parametri
livello: base
vedi: htmx.hx-get, htmx.trigger-keyup-delay, htmx.hx-include

Per un `select` non serve scrivere `hx-trigger`: `change` è già il valore predefinito. In una richiesta GET il valore finisce nell’indirizzo (`/contatti?gruppo=2`).

```html prepara
file: /contatti
<li>Giulia Amato</li>
<li>Sara Bruni</li>
```

```js prepara
document.body.addEventListener('htmx:configRequest', (e) => console.log('gruppo', e.detail.parameters.gruppo))
document.body.addEventListener('htmx:afterSettle', () => console.log(document.querySelectorAll('li').length, 'contatti'))
const scelta = document.querySelector('select')
scelta.value = '2'
scelta.dispatchEvent(new Event('change', { bubbles: true }))
```

```html
<label>Gruppo
  <select name="gruppo" hx-get="/contatti" hx-target="#elenco">
    <option value="1">Famiglia</option>
    <option value="2">Amici</option>
    <option value="3">Lavoro</option>
  </select>
</label>
<ul id="elenco" aria-live="polite"></ul>
```

```uscita
gruppo 2
2 contatti
```

## Cercare mentre scrivi: keyup changed delay {#trigger-keyup-delay}
sintassi: hx-trigger="keyup changed delay:500ms"
cosa: `changed` ignora i tasti che non cambiano il valore, `delay:` aspetta che smetti di scrivere: tre lettere veloci danno una sola richiesta.
cerca: keyup input debounce delay changed ricerca live autocompletamento scrivere ritardo
concetto: web.evento-input
livello: base
vedi: htmx.ricetta-ricerca-attiva, htmx.hx-sync, dom.evento-input
ex: pl:framework-web/fw-electron-htmx#5

Per coprire anche incolla e dettatura usa `input changed delay:500ms`. Ogni nuovo evento nel ritardo fa ripartire l’attesa.

```html prepara
file: /cerca
<li>Anna Bianchi</li>
```

```js prepara
let richieste = 0, cerca = ''
document.body.addEventListener('htmx:configRequest', (e) => { richieste++; cerca = e.detail.parameters.q })
document.body.addEventListener('htmx:afterSettle', () => console.log('richieste:', richieste, '- q =', cerca))
const campo = document.querySelector('input')
for (const testo of ['a', 'an', 'ann']) {
  campo.value = testo
  campo.dispatchEvent(new KeyboardEvent('keyup', { key: testo.at(-1), bubbles: true }))
}
```

```html
<label>Cerca <input type="search" name="q" hx-get="/cerca" hx-target="#risultati"
  hx-trigger="keyup changed delay:300ms"></label>
<ul id="risultati" aria-live="polite"></ul>
```

```uscita
richieste: 1 - q = ann
```

## Caricare un blocco all’apertura della pagina: load {#trigger-load}
sintassi: hx-trigger="load"
cosa: La richiesta parte appena l’elemento compare nella pagina: la pagina arriva subito e le parti lente si riempiono dopo.
cerca: load caricamento iniziale automatico lazy pagina aperta subito senza click differito
livello: base
vedi: htmx.trigger-revealed, htmx.ricetta-schede

Funziona anche per i pezzi inseriti da un altro scambio: appena entrano nella pagina partono da soli. Metti un testo di attesa dentro l’elemento.

```html prepara
file: /ultime-chiamate
<li>Anna Bianchi, 12 minuti</li>
<li>Giulia Amato, 25 minuti</li>
```

```js prepara
document.body.addEventListener('htmx:afterSettle', () => console.log(document.querySelectorAll('li').length, 'chiamate'))
```

```html
<section aria-label="Ultime chiamate">
  <ul hx-get="/ultime-chiamate" hx-trigger="load" aria-live="polite">
    <li>Caricamento…</li>
  </ul>
</section>
```

```uscita
2 chiamate
```

## Caricare quando l’elemento compare: revealed {#trigger-revealed}
sintassi: hx-trigger="revealed"
cosa: La richiesta parte quando l’elemento entra nell’area visibile scorrendo la pagina: è la base dello scroll infinito e dei contenuti caricati a richiesta.
cerca: revealed scroll visibile viewport lazy load comparire intersect scorrimento infinito
concetto: web.carica-pigro
livello: medio
vedi: htmx.ricetta-scroll-infinito, htmx.trigger-load

Per una soglia diversa usa `intersect once threshold:0.5`. Il modificatore `once` evita che la richiesta riparta a ogni passaggio.

```html prepara
file: /commenti
<p>Bella serata, grazie!</p>
```

```js prepara
document.body.addEventListener('htmx:afterSettle', () => console.log(document.querySelector('#sezione').textContent))
addEventListener('load', () => window.scrollTo(0, document.body.scrollHeight))
```

```html
<div style="height: 1500px">Contenuto lungo</div>
<div id="sezione" hx-get="/commenti" hx-trigger="revealed">Carico i commenti…</div>
```

```uscita
Bella serata, grazie!
```

## Aggiornare a intervalli: every {#trigger-every}
sintassi: hx-trigger="every 2s"
cosa: Ripete la richiesta a intervalli regolari (polling). Il ciclo si ferma quando l’elemento viene sostituito o il server risponde con lo stato 286.
cerca: every polling intervallo ripetere periodico aggiorna secondi timer refresh stato
concetto: asincrono.ripeti
livello: medio
vedi: htmx.ricetta-aggiornamento-periodico, htmx.stato-204-286

Il polling continua anche con la scheda in secondo piano. Se la risposta sostituisce l’elemento con una versione senza `every`, il controllo si ferma da solo.

```html prepara
file: /importazione
<p id="stato" role="status">Importazione terminata</p>
```

```js prepara
document.body.addEventListener('htmx:afterSettle', () => console.log(document.querySelector('#stato').textContent))
```

```html
<div id="stato" hx-get="/importazione" hx-trigger="every 1s" hx-swap="outerHTML">
  Importazione in corso…
</div>
```

```uscita
Importazione terminata
```

## Ascoltare un altro elemento: from {#trigger-from}
sintassi: hx-trigger="click from:#pulsante"
cosa: Con `from:` l’evento viene ascoltato su un altro elemento, indicato con un selettore: un pulsante può aggiornare un elenco che sta altrove.
cerca: from altro elemento selettore document window body ascoltare esterno evento globale
livello: medio
vedi: htmx.trigger-evento, htmx.hx-trigger-risposta

Si combina con `load`: `hx-trigger="load, click from:#aggiorna"` carica subito e ricarica a ogni click. `from:document` e `from:window` ascoltano gli eventi globali.

```html prepara
file: /contatti
<li>Anna Bianchi</li>
```

```js prepara
let n = 0
document.body.addEventListener('htmx:afterSettle', () => console.log(++n))
setTimeout(() => document.querySelector('#aggiorna').click(), 150)
```

```html
<button id="aggiorna">Aggiorna</button>
<ul id="elenco" hx-get="/contatti" hx-trigger="load, click from:#aggiorna" aria-live="polite"></ul>
```

```uscita
1
2
```

## Reagire solo a una condizione {#trigger-filtro}
sintassi: hx-trigger="keyup[key=='Enter']"
cosa: Tra parentesi quadre scrivi un’espressione JavaScript sull’evento: la richiesta parte solo se è vera, per esempio solo con il tasto Invio o con Ctrl premuto.
cerca: filtro condizione enter tasto key ctrlKey espressione javascript parentesi quadre evento
concetto: web.evento-tastiera
livello: medio
vedi: htmx.trigger-keyup-delay, dom.tastiera-keydown

Dentro le parentesi puoi usare le proprietà dell’evento, come `key`, `shiftKey` o `ctrlKey`. Un `click[ctrlKey]` ignora i click normali.

```html prepara
file: /cerca
<li>Marco Conti</li>
```

```js prepara
let richieste = 0
document.body.addEventListener('htmx:beforeRequest', () => richieste++)
document.body.addEventListener('htmx:afterSettle', () => console.log('richieste:', richieste))
const campo = document.querySelector('input')
for (const tasto of ['m', 'a', 'Enter']) campo.dispatchEvent(new KeyboardEvent('keyup', { key: tasto, bubbles: true }))
```

```html
<label>Cerca <input name="q" hx-get="/cerca" hx-target="#risultati"
  hx-trigger="keyup[key=='Enter']"></label>
<ul id="risultati" aria-live="polite"></ul>
```

```uscita
richieste: 1
```

## Una volta sola o a ritmo limitato {#trigger-once-throttle}
sintassi: hx-trigger="click once" / hx-trigger="click throttle:2s"
cosa: `once` fa partire la richiesta una volta sola; `throttle:` ne lascia passare una ogni intervallo e scarta le altre.
cerca: once throttle limitare una volta sola frequenza doppio click spam rate limit
livello: medio
vedi: htmx.hx-sync, htmx.trigger-keyup-delay

`throttle` lascia partire subito la prima richiesta; `delay` invece aspetta che gli eventi finiscano. Per scegliere che cosa fare con la richiesta già in corso vedi `hx-sync`.

```html prepara
file: POST /iscrizione
<p>Iscritto</p>
```

```js prepara
let richieste = 0
document.body.addEventListener('htmx:beforeRequest', () => richieste++)
const pulsante = document.querySelector('button')
pulsante.click()
setTimeout(() => pulsante.click(), 100)
setTimeout(() => console.log('richieste:', richieste), 300)
```

```html
<button hx-post="/iscrizione" hx-trigger="click once" hx-target="#esito">Iscriviti</button>
<div id="esito" aria-live="polite"></div>
```

```uscita
richieste: 1
```
