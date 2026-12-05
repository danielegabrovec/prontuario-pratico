---
argomento: indicatori
titolo: Indicatori di caricamento
intro: Mostrare che una richiesta è in corso: indicatori, classe htmx-request, pulsanti disabilitati e screen reader.
---

## Mostrare un indicatore di caricamento {#hx-indicator}
sintassi: hx-indicator="#selettore"
cosa: Durante la richiesta htmx aggiunge la classe `htmx-request` all’elemento indicato; se ha la classe `htmx-indicator` passa da invisibile a visibile da solo.
cerca: indicator spinner caricamento attesa loading caricamento in corso htmx-indicator
concetto: web.caricamento
livello: base
vedi: htmx.classe-htmx-request, htmx.aria-busy

L’indicatore sta nascosto con `opacity: 0` (non `display: none`), così non sposta il resto della pagina. Dagli un testo e `role="status"`.

```html prepara
file: /contatti
<li>Anna Bianchi</li>
```

```js prepara
const attesa = () => document.querySelector('#attesa').classList.contains('htmx-request')
document.body.addEventListener('htmx:beforeSend', () => console.log('durante:', attesa()))
document.body.addEventListener('htmx:afterSettle', () => console.log('dopo:', attesa()))
document.querySelector('button').click()
```

```html
<button hx-get="/contatti" hx-target="#elenco" hx-indicator="#attesa">Carica</button>
<span id="attesa" class="htmx-indicator" role="status">Caricamento…</span>
<ul id="elenco"></ul>
```

```uscita
durante: true
dopo: false
```

## Dare stile all’elemento che sta caricando {#classe-htmx-request}
sintassi: .htmx-request { … }
cosa: Senza `hx-indicator` la classe `htmx-request` va sull’elemento che ha fatto partire la richiesta: con un po’ di CSS lo rendi più chiaro finché non arriva la risposta.
cerca: htmx-request classe css stile pulsante sfocato opacity attesa elemento richiesta
livello: base
vedi: htmx.hx-indicator, htmx.hx-disabled-elt

Altre classi di servizio: `htmx-swapping`, `htmx-settling` e `htmx-added`, utili per le animazioni di ingresso e uscita.

```html prepara
file: /contatti
<li>Marco Conti</li>
```

```css prepara
button.htmx-request { opacity: 0.5; cursor: progress; }
```

```js prepara
document.body.addEventListener('htmx:beforeSend', () => console.log(getComputedStyle(document.querySelector('button')).opacity))
document.querySelector('button').click()
```

```html
<button hx-get="/contatti" hx-target="#elenco">Carica</button>
<ul id="elenco"></ul>
```

```uscita
0.5
```

## Disabilitare il pulsante durante la richiesta {#hx-disabled-elt}
sintassi: hx-disabled-elt="this"
cosa: Mette l’attributo `disabled` agli elementi indicati finché la richiesta è in corso: evita il doppio click e l’invio ripetuto di un form.
cerca: disabled disabilita pulsante doppio invio submit durante attesa elt bottone bloccare
livello: base
vedi: htmx.hx-sync, htmx.hx-indicator

Il valore è un selettore: `this`, `find button` o `closest button`. Per più elementi separali con la virgola: `hx-disabled-elt="find input, find button"`.

```html prepara
file: POST /contatti
<p role="status">Salvato</p>
```

```js prepara
const pulsante = document.querySelector('button')
document.body.addEventListener('htmx:beforeSend', () => console.log('durante:', pulsante.disabled))
document.body.addEventListener('htmx:afterSettle', () => console.log('dopo:', pulsante.disabled))
pulsante.click()
```

```html
<form hx-post="/contatti" hx-target="#esito" hx-disabled-elt="find button">
  <label>Nome <input name="nome" value="Luca Ferri"></label>
  <button>Salva</button>
</form>
<div id="esito" aria-live="polite"></div>
```

```uscita
durante: true
dopo: false
```

## Segnalare l’attesa agli screen reader {#aria-busy}
sintassi: hx-on::before-request="…" hx-on::after-request="…"
cosa: htmx non imposta `aria-busy`: lo fai tu con gli attributi `hx-on`, così chi usa uno screen reader sa che l’area si sta aggiornando.
cerca: aria-busy accessibilità screen reader lettore schermo hx-on aggiornamento annuncio a11y
livello: medio
vedi: htmx.hx-on, htmx.hx-indicator

Insieme a `aria-live="polite"` sul bersaglio, il nuovo contenuto viene letto una volta sola, a risposta arrivata.

```html prepara
file: /contatti
<li>Elena Costa</li>
```

```js prepara
const elenco = document.querySelector('#elenco')
document.body.addEventListener('htmx:beforeSend', () => console.log('durante:', elenco.getAttribute('aria-busy')))
document.body.addEventListener('htmx:afterSettle', () => console.log('dopo:', elenco.getAttribute('aria-busy')))
document.querySelector('button').click()
```

```html
<button hx-get="/contatti" hx-target="#elenco"
  hx-on::before-request="document.querySelector('#elenco').setAttribute('aria-busy', 'true')"
  hx-on::after-request="document.querySelector('#elenco').setAttribute('aria-busy', 'false')">Carica</button>
<ul id="elenco" aria-live="polite" aria-busy="false"></ul>
```

```uscita
durante: true
dopo: false
```
