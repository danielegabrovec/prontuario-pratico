---
argomento: prove
titolo: Prove dell’adattatore HTMX
---

## Caricare un elenco con un clic {#t-carica-ok}
cosa: Deve passare: hx-get verso il server finto, scambio e stampa dopo htmx:afterSettle.
cerca: prova collaudo htmx hx-get

```html prepara
<!-- file: /contatti -->
<li>Anna</li><li>Marco</li>
```

```js prepara
document.body.addEventListener('htmx:afterSettle', () => {
  console.log(document.querySelector('#elenco').innerHTML)
})
htmx.trigger('#carica', 'click')
```

```html
<script src="https://unpkg.com/htmx.org@2.0.11"></script>
<button id="carica" hx-get="/contatti" hx-target="#elenco">Carica</button>
<ul id="elenco"></ul>
```

```uscita
<li>Anna</li><li>Marco</li>
```

## Inviare un modulo con POST e HX-Trigger {#t-post-ok}
cosa: Deve passare: solo POST risponde, l’intestazione HX-Trigger genera un evento.
cerca: prova collaudo htmx post intestazioni

```html prepara
<!-- file: POST /contatti -->
HX-Trigger: contattoSalvato
<p>Salvato: Sara Bruni</p>
```

```js prepara
document.body.addEventListener('contattoSalvato', () => console.log('evento contattoSalvato'))
document.body.addEventListener('htmx:afterSettle', () => console.log(document.querySelector('#esito').textContent))
htmx.trigger('form', 'submit')
```

```html
<form hx-post="/contatti" hx-target="#esito">
  <input name="nome" value="Sara Bruni">
</form>
<div id="esito"></div>
```

```uscita
evento contattoSalvato
Salvato: Sara Bruni
```

## htmx.ajax da JavaScript {#t-ajax-ok}
cosa: Deve passare: l’esempio js gira dopo che htmx ha preparato la pagina.
cerca: prova collaudo htmx ajax js

```html prepara
<div id="saluto"></div>
```

```text prepara
file: GET /saluto
Ciao, Luca
```

```js
await htmx.ajax('GET', '/saluto', '#saluto')
console.log(document.querySelector('#saluto').textContent)
```

```uscita
Ciao, Luca
```

## Percorso senza risposta {#t-percorso-ko}
cosa: Deve fallire: nessun blocco risponde a /contatto, htmx segnala il 404.
cerca: prova collaudo htmx 404

```html prepara
<!-- file: /contatti -->
<li>Anna</li>
```

```html
<div hx-get="/contatto" hx-trigger="load"></div>
```
