---
argomento: richieste
titolo: Richieste HTTP con gli attributi hx-*
intro: hx-get, hx-post, hx-put, hx-patch e hx-delete su qualsiasi elemento, più conferma, intestazioni, sincronizzazione e tempo massimo.
---

## Caricare un pezzo di pagina con hx-get {#hx-get}
sintassi: hx-get="/indirizzo"
cosa: Un click sull’elemento fa una richiesta GET all’indirizzo e inserisce l’HTML ricevuto nel bersaglio indicato da `hx-target`.
cerca: get richiesta caricare ajax click fetch pulsante htmx attributo frammento
concetto: rete.get
livello: base
vedi: htmx.hx-target, htmx.trigger-evento, dom.fetch-get-json
ex: pl:framework-web/fw-electron-htmx#4

Senza `hx-target` l’HTML sostituisce il contenuto dell’elemento stesso, cioè il pulsante. Il bersaglio può essere ovunque nella pagina.

```html prepara
file: /contatti/2
<p>Marco Conti · 333 000 0102</p>
```

```js prepara
document.body.addEventListener('htmx:afterSettle', () => console.log(document.querySelector('#dettaglio').innerHTML))
document.querySelector('button').click()
```

```html
<button hx-get="/contatti/2" hx-target="#dettaglio">Mostra Marco</button>
<div id="dettaglio" aria-live="polite"></div>
```

```uscita
<p>Marco Conti · 333 000 0102</p>
```

## Mandare un’azione con hx-post {#hx-post}
sintassi: hx-post="/indirizzo"
cosa: Fa una richiesta POST: serve per le azioni che cambiano dati sul server, come creare qualcosa o segnare un contatto come preferito.
cerca: post inviare azione creare modifica server preferito stella toggle pulsante
concetto: rete.post
livello: base
vedi: htmx.form-hx-post, htmx.hx-delete

Il server risponde con il pulsante già aggiornato: `outerHTML` lo sostituisce, così lo stato mostrato è sempre quello vero. `aria-pressed` dice agli screen reader se è attivo.

```html prepara
file: POST /contatti/1/preferito
<button aria-pressed="true" hx-delete="/contatti/1/preferito" hx-swap="outerHTML">Preferito</button>
```

```js prepara
document.body.addEventListener('htmx:afterSettle', () => console.log(document.querySelector('#azioni').innerHTML.trim()))
document.querySelector('button').click()
```

```html
<div id="azioni">
  <button aria-pressed="false" hx-post="/contatti/1/preferito" hx-swap="outerHTML">Preferito</button>
</div>
```

```uscita
<button aria-pressed="true" hx-delete="/contatti/1/preferito" hx-swap="outerHTML">Preferito</button>
```

## Sostituire un dato con hx-put {#hx-put}
sintassi: hx-put="/indirizzo"
cosa: Fa una richiesta PUT con i campi del form che contiene l’elemento: si usa per sostituire un contatto con la nuova versione.
cerca: put aggiornare sostituire modifica contatto form invio rest update
livello: base
vedi: htmx.hx-patch, htmx.form-hx-post

Il corpo parte come `application/x-www-form-urlencoded`, non come JSON: il server deve leggerlo come un normale form.

```html prepara
file: PUT /contatti/3
<p>Giulia Amato aggiornata</p>
```

```js prepara
document.body.addEventListener('htmx:afterSettle', () => console.log(document.querySelector('#esito').innerHTML))
document.querySelector('button').click()
```

```html
<form hx-put="/contatti/3" hx-target="#esito">
  <label>Nome <input name="nome" value="Giulia Amato"></label>
  <button>Salva</button>
</form>
<p id="esito" aria-live="polite"></p>
```

```uscita
<p>Giulia Amato aggiornata</p>
```

## Cambiare un solo campo con hx-patch {#hx-patch}
sintassi: hx-patch="/indirizzo"
cosa: Fa una richiesta PATCH: manda solo il valore del campo che ha l’attributo, utile per salvare una modifica per volta.
cerca: patch modifica parziale singolo campo salva automatico change input
livello: medio
vedi: htmx.hx-put, htmx.trigger-change

Un `input` parte da solo quando il valore cambia (evento `change`): non serve `hx-trigger`. Il nome del campo (`name`) è la chiave nel corpo.

```html prepara
file: PATCH /contatti/4
Telefono salvato
```

```js prepara
document.body.addEventListener('htmx:afterSettle', () => console.log(document.querySelector('#esito').textContent))
const campo = document.querySelector('input')
campo.value = '333 000 0199'
campo.dispatchEvent(new Event('change', { bubbles: true }))
```

```html
<label>Telefono di Luca
  <input name="telefono" value="333 000 0104" hx-patch="/contatti/4" hx-target="#esito">
</label>
<span id="esito" aria-live="polite"></span>
```

```uscita
Telefono salvato
```

## Eliminare con hx-delete {#hx-delete}
sintassi: hx-delete="/indirizzo"
cosa: Fa una richiesta DELETE. Con `hx-target="closest li"` e `hx-swap="outerHTML"` una risposta vuota toglie la riga dalla pagina.
cerca: delete eliminare rimuovere riga cancellare elemento lista pulsante
livello: base
vedi: htmx.hx-confirm, htmx.target-closest, htmx.ricetta-elimina-riga

In htmx 2 i valori di una richiesta DELETE vanno nell’indirizzo, come per GET, e non più nel corpo: il server li legge come parametri di query.

```html prepara
file: DELETE /contatti/6
```

```js prepara
document.querySelector('button').click()
setTimeout(() => console.log(document.querySelectorAll('li').length), 200)
```

```html
<ul>
  <li>Elena Costa</li>
  <li>Paolo Galli
    <button hx-delete="/contatti/6" hx-target="closest li" hx-swap="outerHTML">Elimina</button>
  </li>
</ul>
```

```uscita
1
```

## Chiedere conferma con hx-confirm {#hx-confirm}
sintassi: hx-confirm="domanda"
cosa: Prima di inviare la richiesta mostra la finestra di conferma del browser: se scegli «Annulla» la richiesta non parte.
cerca: confirm conferma sicuro dialogo annulla eliminazione domanda avviso
livello: base
vedi: htmx.hx-delete, htmx.ricetta-elimina-riga

`hx-confirm` sta bene su un pulsante che elimina qualcosa. Per una finestra con il tuo stile intercetta l’evento `htmx:confirm`.

```html prepara
file: DELETE /contatti/5
```

```js prepara
document.querySelector('button').click()
setTimeout(() => console.log('righe:', document.querySelectorAll('li').length), 200)
```

```html
<ul>
  <li>Sara Bruni
    <button hx-delete="/contatti/5" hx-confirm="Eliminare Sara Bruni?"
            hx-target="closest li" hx-swap="outerHTML">Elimina</button>
  </li>
</ul>
```

```uscita
confirm: Eliminare Sara Bruni?
righe: 0
```

## Aggiungere intestazioni con hx-headers {#hx-headers}
sintassi: hx-headers='{"Nome": "valore"}'
cosa: Aggiunge intestazioni HTTP alla richiesta: il valore è un oggetto JSON. Valgono anche per gli elementi dentro quello che ha l’attributo.
cerca: headers intestazioni http custom token csrf api chiave json attributo
concetto: rete.intestazioni
livello: medio
vedi: htmx.intestazione-hx-request, dom.fetch-intestazioni

L’attributo si eredita: mettilo su `body` per aggiungere un token CSRF a ogni richiesta della pagina. Non metterci segreti veri, perché li vede chiunque apra la pagina.

```html prepara
file: /contatti
<li>Anna Bianchi</li>
```

```js prepara
document.body.addEventListener('htmx:configRequest', (e) => console.log(e.detail.headers['X-Versione']))
document.querySelector('button').click()
```

```html
<button hx-get="/contatti" hx-target="#elenco" hx-headers='{"X-Versione": "2"}'>Carica</button>
<ul id="elenco"></ul>
```

```uscita
2
```

## Evitare richieste sovrapposte con hx-sync {#hx-sync}
sintassi: hx-sync="this:drop"
cosa: Decide che cosa fare se parte una nuova richiesta mentre un’altra è in corso: `drop` ignora la nuova, `replace` annulla la vecchia, `queue` le mette in coda.
cerca: sync richieste sovrapposte race condition doppio click abort replace queue drop
concetto: asincrono.annulla
livello: medio
vedi: htmx.trigger-keyup-delay

Con `hx-sync="this:replace"` su un campo di ricerca conta solo l’ultima risposta. Senza, i risultati possono arrivare in disordine.

```html prepara
file: POST /ordine
<p>Ordine inviato</p>
```

```js prepara
let partite = 0
document.body.addEventListener('htmx:beforeRequest', () => partite++)
const pulsante = document.querySelector('button')
pulsante.click()
pulsante.click()
setTimeout(() => console.log('richieste partite:', partite), 200)
```

```html
<button hx-post="/ordine" hx-sync="this:drop" hx-target="#esito">Invia ordine</button>
<div id="esito" aria-live="polite"></div>
```

```uscita
richieste partite: 1
```

## Dare un tempo massimo con hx-request {#hx-request}
sintassi: hx-request='{"timeout": 3000}'
cosa: Imposta opzioni della richiesta: `timeout` in millisecondi (poi scatta `htmx:timeout`), `credentials` e `noHeaders`.
cerca: timeout tempo massimo scadenza lenta credentials noHeaders opzioni richiesta
concetto: rete.timeout
livello: avanzato
vedi: htmx.evento-response-error, dom.fetch-timeout

Il valore è un oggetto JSON. Con `timeout` scaduto la richiesta si ferma e nella pagina non cambia niente: ascolta `htmx:timeout` per avvisare chi legge.

```html prepara
file: /contatti
<li>Anna Bianchi</li>
```

```js prepara
document.body.addEventListener('htmx:configRequest', (e) => console.log(e.detail.timeout))
document.querySelector('button').click()
```

```html
<button hx-get="/contatti" hx-target="#elenco" hx-request='{"timeout": 3000}'>Carica</button>
<ul id="elenco"></ul>
```

```uscita
3000
```
