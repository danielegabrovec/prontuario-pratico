---
argomento: risposte-server
titolo: Il server risponde a htmx
intro: Intestazioni di richiesta e di risposta, aggiornamenti fuori dal bersaglio, stati speciali e gestione degli errori.
---

## Riconoscere una richiesta htmx sul server {#intestazione-hx-request}
sintassi: HX-Request: true
cosa: htmx aggiunge a ogni richiesta intestazioni come `HX-Request`, `HX-Target`, `HX-Trigger` e `HX-Current-URL`: il server le legge per scegliere tra frammento e pagina intera.
cerca: HX-Request HX-Target HX-Trigger HX-Current-URL intestazioni richiesta server frammento pagina intera
livello: base
vedi: htmx.risposta-parziale, htmx.hx-headers

Sul server: se `HX-Request` vale `true` rispondi con il frammento, altrimenti con la pagina completa. Se la stessa rotta serve entrambi, aggiungi `Vary: HX-Request` per non confondere le cache.

```html prepara
file: /contatti
<li>Anna Bianchi</li>
```

```js prepara
document.body.addEventListener('htmx:configRequest', (e) => {
  const h = e.detail.headers
  console.log(h['HX-Request'], h['HX-Target'], h['HX-Trigger'])
})
document.querySelector('button').click()
```

```html
<button id="carica" hx-get="/contatti" hx-target="#elenco">Carica</button>
<ul id="elenco"></ul>
```

```uscita
true elenco carica
```

## Far scattare un evento dal server {#hx-trigger-risposta}
sintassi: HX-Trigger: nomeEvento
cosa: Se la risposta contiene l’intestazione `HX-Trigger`, htmx lancia un evento con quel nome sull’elemento della richiesta: il resto della pagina può reagire senza altro codice.
cerca: HX-Trigger evento server risposta intestazione custom event notifica aggiorna altro dopo
livello: medio
vedi: htmx.trigger-from, htmx.ricetta-badge-oob

Per passare dati usa un oggetto JSON: `HX-Trigger: {"contattoSalvato": {"nome": "Anna"}}`, che arriva in `evento.detail`. Altre varianti: `HX-Trigger-After-Swap` e `HX-Trigger-After-Settle`.

```html prepara
file: POST /contatti
HX-Trigger: contattoSalvato

<p>Salvato</p>
```

```js prepara
document.body.addEventListener('contattoSalvato', () => console.log('evento: contattoSalvato'))
document.querySelector('button').click()
```

```html
<button hx-post="/contatti" hx-target="#esito">Salva</button>
<div id="esito" aria-live="polite"></div>
```

```uscita
evento: contattoSalvato
```

## Cambiare pagina dal server: HX-Redirect {#hx-redirect}
sintassi: HX-Redirect: /indirizzo
cosa: Con questa intestazione il browser carica una pagina nuova, come un redirect vero: serve dopo un login o un invio andato a buon fine.
cerca: HX-Redirect HX-Location redirect reindirizza login dopo salvataggio pagina nuova 302
concetto: web.reindirizza
livello: medio
vedi: htmx.hx-push-url-risposta, htmx.hx-boost

Un normale `302` non funziona bene: il browser lo segue da solo dentro la richiesta e htmx inserisce la pagina intera nel bersaglio. Con `HX-Location` la navigazione resta di htmx, senza ricaricare la pagina.

```html prepara
file: POST /accesso
HX-Redirect: /rubrica
```

```js prepara
htmx.location = {}  // oggetto finto: la prova non deve lasciare davvero la pagina
document.querySelector('button').click()
setTimeout(() => console.log(htmx.location.href), 200)
```

```html
<form hx-post="/accesso">
  <label>Email <input type="email" name="email" value="anna@example.com"></label>
  <button>Entra</button>
</form>
```

```uscita
/rubrica
```

## Cambiare bersaglio e modo dal server {#hx-retarget-reswap}
sintassi: HX-Retarget: #selettore / HX-Reswap: innerHTML
cosa: Il server può ridirigere la risposta in un altro elemento (`HX-Retarget`) o cambiare il modo di inserirla (`HX-Reswap`): comodo per mandare gli errori in un’area a parte.
cerca: HX-Retarget HX-Reswap server cambia bersaglio errori messaggi altro elemento risposta
livello: medio
vedi: htmx.hx-target, htmx.errore-422-swap

La decisione sta dove si sa se è andata bene o male: il server. Il pulsante dichiara solo il caso normale.

```html prepara
file: POST /contatti
HX-Retarget: #errori
HX-Reswap: innerHTML

<p>Il nome è obbligatorio</p>
```

```js prepara
document.querySelector('button').click()
setTimeout(() => {
  console.log('errori:', document.querySelector('#errori').textContent.trim())
  console.log('elenco:', document.querySelector('#elenco').children.length)
}, 300)
```

```html
<button hx-post="/contatti" hx-target="#elenco" hx-swap="beforeend">Aggiungi</button>
<div id="errori" role="alert"></div>
<ul id="elenco"></ul>
```

```uscita
errori: Il nome è obbligatorio
elenco: 0
```

## Aggiornare più punti con hx-swap-oob {#hx-swap-oob}
sintassi: <span id="conteggio" hx-swap-oob="true">3</span>
cosa: Un elemento della risposta con `hx-swap-oob` e lo stesso `id` di uno già nella pagina sostituisce quello, fuori dal bersaglio normale: una sola risposta aggiorna più zone.
cerca: oob out-of-band piu zone contatore badge aggiornare altro elemento
livello: medio
vedi: htmx.swap-none, htmx.ricetta-badge-oob

Il valore `true` equivale a `outerHTML`; puoi scrivere anche `hx-swap-oob="beforeend:#elenco"` per accodare a un elemento scelto con un selettore.

```html prepara
file: POST /contatti
<li>Elena Costa</li>
<span id="conteggio" hx-swap-oob="true">2</span>
```

```js prepara
document.querySelector('button').click()
setTimeout(() => console.log(document.querySelector('#conteggio').textContent, 'contatti'), 200)
```

```html
<p>Contatti: <span id="conteggio">1</span></p>
<ul id="elenco"><li>Anna Bianchi</li></ul>
<button hx-post="/contatti" hx-target="#elenco" hx-swap="beforeend">Aggiungi</button>
```

```uscita
2 contatti
```

## Fermare il polling con 286 {#stato-204-286}
sintassi: HTTP 286 (fermo) · HTTP 204 (nessun contenuto)
cosa: Lo stato `286` dice a htmx di scambiare la risposta e di fermare un `every`; lo stato `204` non cambia niente nella pagina.
cerca: 286 204 stop polling fermare every no-content nessuno scambio stato
concetto: rete.stato
livello: medio
vedi: htmx.trigger-every, htmx.errori-4xx-5xx

`286` è una convenzione di htmx, non uno stato standard. Dopo un `204` la vista resta com’è: va bene per azioni che non hanno niente da mostrare.

```html prepara
file: /importazione
Stato: 286

<p>Importazione terminata</p>
```

```js prepara
let richieste = 0
document.body.addEventListener('htmx:beforeRequest', () => richieste++)
setTimeout(() => console.log('richieste:', richieste), 1200)
```

```html
<div hx-get="/importazione" hx-trigger="every 400ms" hx-swap="innerHTML">In corso…</div>
```

```uscita
richieste: 1
```

## Capire perché non vedi gli errori 4xx e 5xx {#errori-4xx-5xx}
sintassi: htmx:responseError
cosa: Con uno stato 4xx o 5xx htmx non inserisce la risposta nella pagina e lancia `htmx:responseError`: ascoltalo per avvisare chi sta usando la pagina.
cerca: errore 404 500 responseError non mostra risposta errore server stato fallita sendError
concetto: errore.cattura
livello: base
atteso: errore
vedi: htmx.errore-422-swap, htmx.evento-response-error

Il 404 di questo esempio è voluto: il browser lo segnala in console come errore. Se una risposta non compare apri la scheda Rete; per il server spento l’evento è `htmx:sendError`.

```html prepara
file: GET /contatti/99
Stato: 404

<p>Contatto inesistente</p>
```

```js prepara
console.error = () => {}  // nasconde il messaggio di errore di htmx dall’uscita
document.body.addEventListener('htmx:responseError', (e) => console.log('errore', e.detail.xhr.status))
document.body.addEventListener('htmx:afterRequest', () => console.log('scheda:', JSON.stringify(document.querySelector('#scheda').textContent)))
document.querySelector('button').click()
```

```html
<button hx-get="/contatti/99" hx-target="#scheda">Apri il contatto 99</button>
<div id="scheda" aria-live="polite"></div>
```

```uscita
errore 404
scheda: ""
```

## Mostrare gli errori di validazione con il 422 {#errore-422-swap}
sintassi: evento.detail.shouldSwap = true
cosa: Per far inserire una risposta 422 (dati non validi) nel form, nell’evento `htmx:beforeSwap` imposti `shouldSwap` a `true` e `isError` a `false`.
cerca: 422 validazione server errore form beforeSwap shouldSwap isError messaggi campo
livello: medio
atteso: errore
vedi: htmx.errori-4xx-5xx, htmx.ricetta-modulo-validazione

Il 422 di questo esempio è voluto: il browser lo segnala in console come errore anche se htmx lo inserisce. In un’app vera è una normale risposta di validazione, con il form già pieno dei messaggi.

```html prepara
file: POST /contatti
Stato: 422

<p id="errore" role="alert">L’email non è valida</p>
```

```js prepara
document.body.addEventListener('htmx:afterSettle', () => console.log(document.querySelector('#errore').textContent))
document.querySelector('button').click()
```

```html
<form hx-post="/contatti" hx-target="#esito">
  <label>Email <input name="email" value="anna"></label>
  <button>Salva</button>
</form>
<div id="esito" aria-live="polite"></div>
<script>
  document.body.addEventListener('htmx:beforeSwap', (e) => {
    if (e.detail.xhr.status === 422) { e.detail.shouldSwap = true; e.detail.isError = false }
  })
</script>
```

```uscita
L’email non è valida
```

## Aggiornare l’indirizzo dal server {#hx-push-url-risposta}
sintassi: HX-Push-Url: /indirizzo / HX-Replace-Url: /indirizzo
cosa: Il server può decidere quale indirizzo mettere nella barra del browser dopo lo scambio: `HX-Push-Url` aggiunge una voce alla cronologia, `HX-Replace-Url` sostituisce quella corrente.
cerca: HX-Push-Url HX-Replace-Url server indirizzo cronologia history barra url risposta intestazione
livello: medio
vedi: htmx.hx-push-url, htmx.hx-replace-url

Il valore `false` impedisce l’aggiornamento dell’indirizzo anche se l’elemento ha `hx-push-url`.

```html prepara
file: POST /contatti
Stato: 201
HX-Push-Url: /contatti/9

<p>Contatto 9 creato</p>
```

```js prepara
document.body.addEventListener('htmx:afterSettle', () => console.log(location.pathname))
document.querySelector('button').click()
```

```html
<button hx-post="/contatti" hx-target="#esito">Crea contatto</button>
<div id="esito" aria-live="polite"></div>
```

```uscita
/contatti/9
```
