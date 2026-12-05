---
argomento: form-valori
titolo: Form e valori da inviare
intro: Inviare un form, aggiungere campi e valori, scegliere i parametri, validare e caricare file.
---

## Inviare un form con hx-post {#form-hx-post}
sintassi: <form hx-post="/indirizzo" hx-target="#esito">
cosa: Su un form `hx-post` invia tutti i campi con un nome all’evento `submit`: niente `fetch` e niente `preventDefault`, la pagina non si ricarica.
cerca: form invio submit post campi name serializzare ajax modulo contatto nuovo
concetto: web.invio-form
livello: base
vedi: htmx.hx-post, htmx.ricetta-aggiungi-riga, dom.form-submit

Il corpo parte come `application/x-www-form-urlencoded`. Dai a ogni campo un `name`: i campi senza nome non vengono inviati.

```html prepara
file: POST /contatti
<p role="status">Contatto salvato</p>
```

```js prepara
document.body.addEventListener('htmx:configRequest', (e) => console.log(JSON.stringify(Object.fromEntries(e.detail.formData))))
document.body.addEventListener('htmx:afterSettle', () => console.log(document.querySelector('#esito').textContent))
document.querySelector('button').click()
```

```html
<form hx-post="/contatti" hx-target="#esito">
  <label>Nome <input name="nome" value="Anna Bianchi"></label>
  <label>Email <input type="email" name="email" value="anna@example.com"></label>
  <button>Salva</button>
</form>
<div id="esito" aria-live="polite"></div>
```

```uscita
{"nome":"Anna Bianchi","email":"anna@example.com"}
Contatto salvato
```

## Aggiungere campi di altri punti con hx-include {#hx-include}
sintassi: hx-include="selettore"
cosa: Aggiunge alla richiesta i valori di altri elementi, scelti con un selettore CSS: serve quando il pulsante non sta dentro il form o i campi sono sparsi.
cerca: include campi esterni altri elementi selettore valori fuori dal form filtri inviare
livello: medio
vedi: htmx.trigger-change, htmx.hx-vals

Un `hx-include` che punta a un form o a un contenitore prende tutti i campi che contiene. Valori e nomi sono quelli degli elementi inclusi.

```html prepara
file: /contatti
<li>Giulia Amato</li>
```

```js prepara
document.body.addEventListener('htmx:configRequest', (e) => console.log(JSON.stringify(Object.fromEntries(e.detail.formData))))
document.querySelector('button').click()
```

```html
<label>Città <input name="citta" value="Torino"></label>
<label>Gruppo
  <select name="gruppo"><option value="2" selected>Amici</option></select>
</label>
<button hx-get="/contatti" hx-include="[name='citta'], [name='gruppo']" hx-target="#elenco">Filtra</button>
<ul id="elenco" aria-live="polite"></ul>
```

```uscita
{"citta":"Torino","gruppo":"2"}
```

## Aggiungere valori fissi con hx-vals {#hx-vals}
sintassi: hx-vals='{"chiave": "valore"}'
cosa: Aggiunge coppie chiave-valore alla richiesta, scritte come oggetto JSON: per dati che non stanno in nessun campo, come l’id di una riga.
cerca: vals valori extra parametri aggiuntivi json id nascosto hidden dati fissi
livello: base
vedi: htmx.hx-vals-js, htmx.hx-include

Sostituisce i campi `hidden`. Se una chiave esiste già tra i campi, vince `hx-vals`.

```html prepara
file: POST /chiamate
<p role="status">Chiamata registrata</p>
```

```js prepara
document.body.addEventListener('htmx:configRequest', (e) => console.log(JSON.stringify(Object.fromEntries(e.detail.formData))))
document.querySelector('button').click()
```

```html
<button hx-post="/chiamate" hx-vals='{"contatto_id": 3, "minuti": 25}' hx-target="#esito">Registra</button>
<div id="esito" aria-live="polite"></div>
```

```uscita
{"contatto_id":"3","minuti":"25"}
```

## Calcolare i valori con JavaScript: js: {#hx-vals-js}
sintassi: hx-vals='js:{chiave: espressione}'
cosa: Con il prefisso `js:` il valore di `hx-vals` è un’espressione JavaScript calcolata al momento della richiesta, per esempio l’ora o il contenuto di un altro elemento.
cerca: js vals espressione dinamico calcolato valore javascript eval allowEval
livello: avanzato
vedi: htmx.hx-vals, htmx.htmx-config

Funziona solo se `htmx.config.allowEval` è `true` (predefinito). Con una Content Security Policy rigida è disattivato: usa `htmx:configRequest`.

```html prepara
file: POST /note
<p role="status">Nota salvata</p>
```

```js prepara
document.body.addEventListener('htmx:configRequest', (e) => console.log(JSON.stringify(Object.fromEntries(e.detail.formData))))
document.querySelector('button').click()
```

```html
<textarea id="testo" aria-label="Nota">Richiamare Marco</textarea>
<button hx-post="/note" hx-vals="js:{lunghezza: document.querySelector('#testo').value.length}"
  hx-target="#esito">Salva</button>
<div id="esito" aria-live="polite"></div>
```

```uscita
{"lunghezza":"16"}
```

## Scegliere quali parametri inviare: hx-params {#hx-params}
sintassi: hx-params="*" | "none" | "nome1,nome2" | "not nome"
cosa: Filtra i parametri della richiesta: `*` li manda tutti, `none` nessuno, una lista solo quelli nominati, `not` tutti tranne quelli indicati.
cerca: params parametri filtrare escludere solo alcuni campi none not lista password
livello: medio
vedi: htmx.form-hx-post, htmx.hx-vals

Utile per non mandare al server campi che servono solo alla pagina, come «ripeti la password».

```html prepara
file: POST /registrazione
<p role="status">Registrato</p>
```

```js prepara
document.body.addEventListener('htmx:configRequest', (e) => console.log(JSON.stringify(Object.fromEntries(e.detail.formData))))
document.querySelector('button').click()
```

```html
<form hx-post="/registrazione" hx-params="not ripeti" hx-target="#esito">
  <label>Email <input type="email" name="email" value="sara@example.com"></label>
  <label>Password <input type="password" name="password" value="segreta12"></label>
  <label>Ripeti <input type="password" name="ripeti" value="segreta12"></label>
  <button>Registrati</button>
</form>
<div id="esito" aria-live="polite"></div>
```

```uscita
{"email":"sara@example.com","password":"segreta12"}
```

## Validare con gli attributi HTML5 {#validazione-html5}
sintassi: <input type="email" required>
cosa: Con un form valgono i vincoli del browser (`required`, `type`, `pattern`): se un campo non è valido l’invio si ferma, compare il messaggio e la richiesta htmx non parte.
cerca: validazione required pattern email checkValidity browser vincoli novalidate non parte invalido
livello: base
vedi: htmx.hx-validate, htmx.ricetta-modulo-validazione, dom.form-check-validity

La validazione del browser non è sufficiente: il server deve controllare di nuovo, perché chiunque può mandare una richiesta senza passare dal form.

```js prepara
let richieste = 0
document.body.addEventListener('htmx:beforeRequest', () => richieste++)
document.querySelector('button').click()
setTimeout(() => console.log('richieste:', richieste), 200)
```

```html
<form hx-post="/contatti" hx-target="#esito">
  <label>Email <input type="email" name="email" required></label>
  <button>Salva</button>
</form>
<div id="esito" aria-live="polite"></div>
```

```uscita
richieste: 0
```

## Validare un campo fuori da un form: hx-validate {#hx-validate}
sintassi: hx-validate="true"
cosa: Un singolo elemento che non sta in un form non viene validato da solo: con `hx-validate="true"` htmx controlla i suoi vincoli HTML5 prima di inviare.
cerca: hx-validate campo singolo fuori form validazione input richiesta required email
livello: medio
vedi: htmx.validazione-html5, htmx.hx-patch

I form fanno la validazione per conto loro; `hx-validate` serve solo per elementi singoli. Se un campo non passa, htmx lancia l’evento `htmx:validation:failed`.

```js prepara
let richieste = 0
document.body.addEventListener('htmx:beforeRequest', () => richieste++)
document.body.addEventListener('htmx:validation:failed', (e) => console.log('non valido:', e.target.name))
const campo = document.querySelector('input')
campo.value = 'non-una-email'
campo.dispatchEvent(new Event('change', { bubbles: true }))
setTimeout(() => console.log('richieste:', richieste), 200)
```

```html
<label>Email
  <input type="email" name="email" required hx-post="/iscrizione" hx-validate="true" hx-target="#esito">
</label>
<div id="esito" aria-live="polite"></div>
```

```uscita
non valido: email
richieste: 0
```

## Inviare file con hx-encoding {#hx-encoding}
sintassi: hx-encoding="multipart/form-data"
cosa: Per caricare un file il form va codificato come `multipart/form-data`: lo ottieni con `hx-encoding` (o con l’attributo `enctype` del form).
cerca: file upload caricare multipart enctype input file allegato foto encoding
livello: medio
vedi: dom.fetch-form-data, htmx.form-hx-post

Senza questa codifica il server riceve solo il nome del file, non il contenuto. Per l’avanzamento ascolta `htmx:xhr:progress`.

```html prepara
file: POST /foto
<p role="status">Foto ricevuta</p>
```

```js prepara
const invia = XMLHttpRequest.prototype.send
XMLHttpRequest.prototype.send = function (corpo) { console.log('multipart:', corpo instanceof FormData); return invia.call(this, corpo) }
const trasferimento = new DataTransfer()
trasferimento.items.add(new File(['abc'], 'anna.txt', { type: 'text/plain' }))
document.querySelector('input').files = trasferimento.files
document.querySelector('button').click()
```

```html
<form hx-post="/foto" hx-encoding="multipart/form-data" hx-target="#esito">
  <label>Foto <input type="file" name="foto"></label>
  <button>Carica</button>
</form>
<div id="esito" aria-live="polite"></div>
```

```uscita
multipart: true
```
