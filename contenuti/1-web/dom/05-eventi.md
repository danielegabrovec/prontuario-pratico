---
argomento: eventi
titolo: Eventi
intro: Ascoltare click, tastiera e input; controllare come l’evento viaggia nella pagina; creare eventi propri.
---

## Reagire a un evento {#add-event-listener}
sintassi: elemento.addEventListener(tipo, funzione, opzioni)
cosa: Registra una funzione che il browser chiama ogni volta che l’evento si verifica sull’elemento.
cerca: addEventListener listener ascoltatore handler evento callback onclick
livello: base
vedi: dom.remove-event-listener, dom.once
ex: pl:javascript/js-cap11-eventi#1

Puoi aggiungere più ascoltatori allo stesso evento; con `onclick = …` ne resta uno solo.

```html prepara
<button id="salva">Salva</button>
```

```js
const pulsante = document.querySelector('#salva')
pulsante.addEventListener('click', () => console.log('Salvato'))
pulsante.addEventListener('click', () => console.log('Registrato nel log'))
pulsante.click()
```

```uscita
Salvato
Registrato nel log
```

## Reagire a un click {#evento-click}
sintassi: elemento.addEventListener('click', (evento) => { … })
cosa: La funzione riceve l’oggetto evento: `type`, `target` e `button` dicono che cosa è successo e dove.
cerca: click mouse pulsante target button clientX doppio click dblclick
concetto: web.evento-click
livello: base
vedi: dom.target-current-target
ex: pl:javascript/js-cap11-eventi#3

`elemento.click()` simula un click da codice, utile nei test.

```html prepara
<button id="salva">Salva</button>
```

```js
document.querySelector('#salva').addEventListener('click', (evento) => {
  console.log(evento.type, evento.target.id, evento.button)
})
document.querySelector('#salva').click()
```

```uscita
click salva 0
```

## Reagire a ogni tasto scritto {#evento-input}
sintassi: campo.addEventListener('input', (evento) => { … })
cosa: `input` scatta a ogni modifica del valore, anche con incolla e cancella; il valore attuale è `evento.target.value`.
cerca: input digitazione scrivere campo testo live valore oninput
concetto: web.evento-input
livello: base
vedi: dom.evento-change
ex: pl:javascript/js-cap11-eventi#7

Assegnare `campo.value` da codice non fa scattare `input`: serve `dispatchEvent`.

```html prepara
<input id="nome">
```

```js
const campo = document.querySelector('#nome')
campo.addEventListener('input', (evento) => {
  console.log(`Scritto: ${evento.target.value}`)
})
campo.value = 'Anna'
campo.dispatchEvent(new Event('input'))
```

```uscita
Scritto: Anna
```

## Reagire alla conferma di un valore {#evento-change}
sintassi: campo.addEventListener('change', (evento) => { … })
cosa: `change` scatta quando la scelta è confermata: subito per select e checkbox, all’uscita dal campo per il testo.
cerca: change select checkbox conferma cambio valore onchange blur
livello: base
vedi: dom.evento-input

```html prepara
<select id="citta">
  <option>Milano</option>
  <option>Roma</option>
</select>
```

```js
const scelta = document.querySelector('#citta')
scelta.addEventListener('change', () => console.log(scelta.value))
scelta.value = 'Roma'
scelta.dispatchEvent(new Event('change'))
```

```uscita
Roma
```

## Togliere un ascoltatore {#remove-event-listener}
sintassi: elemento.removeEventListener(tipo, funzione, opzioni)
cosa: Rimuove un ascoltatore: servono lo stesso tipo, la stessa funzione e la stessa opzione `capture` usati per aggiungerlo.
cerca: removeEventListener rimuovere eliminare listener scollegare cleanup
livello: base
vedi: dom.signal-listener
ex: pl:javascript/js-dom-form-url#1

Due funzioni freccia identiche scritte a mano sono funzioni diverse: dai un nome alla funzione.

```html prepara
<button id="salva">Salva</button>
```

```js
const pulsante = document.querySelector('#salva')
function saluta() {
  console.log('Ciao')
}
pulsante.addEventListener('click', saluta)
pulsante.click()
pulsante.removeEventListener('click', saluta)
pulsante.click()
```

```uscita
Ciao
```

## Ascoltare una volta sola {#once}
sintassi: elemento.addEventListener(tipo, funzione, { once: true })
cosa: Con `once` il browser toglie da solo l’ascoltatore dopo la prima chiamata.
cerca: once una volta sola singolo evento rimuove automatico opzioni
livello: base
vedi: dom.add-event-listener
ex: pl:web-integrazione/web-rif-dom-ed-eventi#10

```html prepara
<button id="inizia">Inizia</button>
```

```js
const pulsante = document.querySelector('#inizia')
pulsante.addEventListener('click', () => console.log('Primo click'), { once: true })
pulsante.click()
pulsante.click()
```

```uscita
Primo click
```

## Annullare gli ascoltatori con un segnale {#signal-listener}
sintassi: elemento.addEventListener(tipo, funzione, { signal })
cosa: Passa il `signal` di un `AbortController`: con `abort()` tutti gli ascoltatori registrati con quel segnale vengono tolti insieme.
cerca: AbortController signal abort rimuovere tanti listener cleanup componente
livello: medio
vedi: dom.remove-event-listener, dom.fetch-abort
ex: pl:web-integrazione/web-rif-dom-ed-eventi#10

È il modo più comodo per ripulire molti ascoltatori senza tenerne i riferimenti.

```html prepara
<button id="salva">Salva</button>
```

```js
const pulsante = document.querySelector('#salva')
const controllo = new AbortController()
pulsante.addEventListener('click', () => console.log('click A'), { signal: controllo.signal })
pulsante.addEventListener('mouseover', () => console.log('sopra'), { signal: controllo.signal })
pulsante.click()
controllo.abort()
pulsante.click()
```

```uscita
click A
```

## Rendere passivo un ascoltatore {#passive}
sintassi: elemento.addEventListener(tipo, funzione, { passive: true })
cosa: Promette al browser che la funzione non chiamerà `preventDefault`, così lo scorrimento non aspetta il codice.
cerca: passive scroll touch wheel prestazioni preventDefault ignorato
livello: avanzato
vedi: dom.prevent-default

Per `touchstart`, `touchmove` e `wheel` sul documento il browser li rende già passivi.

```html prepara
<div id="area">Area</div>
```

```js
const area = document.querySelector('#area')
area.addEventListener('wheel', (evento) => {
  console.log(typeof evento.deltaY, evento.cancelable)
}, { passive: true })
area.dispatchEvent(new WheelEvent('wheel', { deltaY: 40, cancelable: true }))
```

```uscita
number true
```

## Gestire molti elementi con un solo ascoltatore {#delegazione-eventi}
sintassi: contenitore.addEventListener('click', (evento) => evento.target.closest(selettore))
cosa: Ascolti il contenitore e scopri quale figlio è stato premuto: funziona anche per gli elementi aggiunti dopo.
cerca: event delegation delegazione bubbling lista dinamica target closest
livello: base
vedi: dom.closest, dom.target-current-target
ex: rp:js/15#7

Controlla con `closest` e `contains` che l’elemento trovato sia davvero dentro il contenitore.

```html prepara
<ul id="rubrica">
  <li><button data-id="1">Anna</button></li>
  <li><button data-id="2">Marco</button></li>
</ul>
```

```js
const lista = document.querySelector('#rubrica')
lista.addEventListener('click', (evento) => {
  const pulsante = evento.target.closest('button')
  if (!pulsante || !lista.contains(pulsante)) return
  console.log(`Aperto ${pulsante.dataset.id}`)
})
lista.querySelector('[data-id="2"]').click()
lista.insertAdjacentHTML('beforeend', '<li><button data-id="3">Giulia</button></li>')
lista.querySelector('[data-id="3"]').click()
```

```uscita
Aperto 2
Aperto 3
```

## Bloccare il comportamento predefinito {#prevent-default}
sintassi: evento.preventDefault()
cosa: Impedisce l’azione normale del browser: seguire un link, inviare un form, aprire il menu contestuale.
cerca: preventDefault link submit blocca annulla default defaultPrevented
livello: base
vedi: dom.form-submit
ex: pl:javascript/js-cap11-eventi#5

Non ferma la propagazione dell’evento: sono due cose diverse.

```html prepara
<a href="/altra-pagina">Altra pagina</a>
```

```js
const link = document.querySelector('a')
link.addEventListener('click', (evento) => {
  evento.preventDefault()
  console.log(`Navigazione annullata: ${evento.defaultPrevented}`)
})
link.click()
```

```uscita
Navigazione annullata: true
```

## Fermare la propagazione {#stop-propagation}
sintassi: evento.stopPropagation()
cosa: L’evento non risale più agli antenati: le funzioni dei contenitori non vengono chiamate.
cerca: stopPropagation bubbling propagazione risalita bolla antenati stopImmediatePropagation
livello: base
vedi: dom.capture, dom.delegazione-eventi
ex: pl:javascript/js-cap11-eventi#6

Usalo con parsimonia: rompe la delegazione e gli ascoltatori globali (per esempio chiudere un menu con un click fuori).

```html prepara
<div id="esterno"><button id="interno">OK</button></div>
```

```js
document.querySelector('#esterno').addEventListener('click', () => console.log('esterno'))
document.querySelector('#interno').addEventListener('click', (evento) => {
  evento.stopPropagation()
  console.log('interno')
})
document.querySelector('#interno').click()
```

```uscita
interno
```

## Capire target e currentTarget {#target-current-target}
sintassi: evento.target / evento.currentTarget
cosa: `target` è l’elemento dove l’evento è nato; `currentTarget` è quello a cui è collegato l’ascoltatore in esecuzione.
cerca: target currentTarget this origine evento elemento cliccato
livello: medio
vedi: dom.delegazione-eventi
ex: pl:javascript/js-cap11-eventi#4

Con una funzione freccia `this` non è l’elemento: usa `currentTarget`.

```html prepara
<div id="esterno"><button id="interno">OK</button></div>
```

```js
document.querySelector('#esterno').addEventListener('click', (evento) => {
  console.log(evento.target.id, evento.currentTarget.id)
})
document.querySelector('#interno').click()
```

```uscita
interno esterno
```

## Leggere i tasti premuti {#tastiera-keydown}
sintassi: elemento.addEventListener('keydown', (evento) => evento.key)
cosa: `key` è il carattere prodotto (`a`, `Enter`, `Escape`); `code` è la posizione fisica del tasto (`KeyA`).
cerca: keydown keyup tastiera tasto key code evento premuto Enter Escape
concetto: web.evento-tastiera
livello: base
vedi: dom.scorciatoia
ex: pl:javascript/js-cap11-eventi#8

Per le scorciatoie di tastiera usa `key`; per i giochi con WASD usa `code`.

```js
document.addEventListener('keydown', (evento) => {
  console.log(evento.key, evento.code)
})
document.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', code: 'KeyA' }))
```

```uscita
a KeyA
```

## Creare una scorciatoia da tastiera {#scorciatoia}
sintassi: if (evento.ctrlKey && evento.key === 's') { … }
cosa: Controlla i modificatori `ctrlKey`, `metaKey`, `shiftKey` e `altKey` insieme al tasto, e blocca l’azione del browser.
cerca: scorciatoia shortcut ctrl cmd meta salvataggio combinazione tasti hotkey
livello: medio
vedi: dom.tastiera-keydown, dom.prevent-default

Su Mac il tasto comando è `metaKey`: controlla entrambi.

```js
document.addEventListener('keydown', (evento) => {
  if ((evento.ctrlKey || evento.metaKey) && evento.key === 's') {
    evento.preventDefault()
    console.log('Salvo')
  }
})
document.dispatchEvent(new KeyboardEvent('keydown', { key: 's', ctrlKey: true, cancelable: true }))
```

```uscita
Salvo
```

## Creare un evento personalizzato {#custom-event}
sintassi: elemento.dispatchEvent(new CustomEvent(nome, { detail, bubbles: true }))
cosa: Un evento con un nome tuo e dei dati in `detail`: i componenti si parlano senza conoscersi.
cerca: CustomEvent evento personalizzato detail dispatchEvent componente messaggio
livello: medio
vedi: dom.dispatch-event

Con `bubbles: true` l’evento risale e puoi ascoltarlo anche su un antenato.

```html prepara
<ul id="rubrica"></ul>
```

```js
const rubrica = document.querySelector('#rubrica')
rubrica.addEventListener('contatto:aggiunto', (evento) => {
  console.log(`Nuovo: ${evento.detail.nome}`)
})
rubrica.dispatchEvent(new CustomEvent('contatto:aggiunto', {
  detail: { nome: 'Anna' },
  bubbles: true,
}))
```

```uscita
Nuovo: Anna
```

## Lanciare un evento dal codice {#dispatch-event}
sintassi: elemento.dispatchEvent(new Event(tipo, { bubbles: true }))
cosa: Fa partire un evento come se l’avesse generato l’utente; senza `bubbles` non risale agli antenati.
cerca: dispatchEvent simulare evento Event bubbles test lanciare trigger
livello: medio
vedi: dom.custom-event

```html prepara
<input id="nome">
```

```js
const campo = document.querySelector('#nome')
document.addEventListener('input', (evento) => console.log(`Da ${evento.target.id}`))
campo.dispatchEvent(new Event('input'))
campo.dispatchEvent(new Event('input', { bubbles: true }))
```

```uscita
Da nome
```

## Eseguire il codice a pagina pronta {#dom-content-loaded}
sintassi: document.addEventListener('DOMContentLoaded', funzione)
cosa: Scatta quando il DOM è costruito, prima delle immagini; controlla `document.readyState` per non arrivare in ritardo.
cerca: DOMContentLoaded load readyState pagina pronta caricamento avvio ready
livello: base
vedi: dom.add-event-listener
ex: pl:javascript/js-cap11-eventi#2

Con `<script type="module">` o `defer` il DOM è già pronto: non serve ascoltare l’evento.

```js
function avvia() {
  console.log('Pagina pronta')
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', avvia)
} else {
  avvia()
}
```

```uscita
Pagina pronta
```

## Intercettare l’evento in discesa {#capture}
sintassi: elemento.addEventListener(tipo, funzione, { capture: true })
cosa: L’evento prima scende dall’alto (cattura), poi risale (bolla): con `capture` la funzione parte nella discesa.
cerca: capture cattura fase bubbling ordine propagazione discesa risalita
livello: avanzato
vedi: dom.stop-propagation

```html prepara
<div id="esterno"><button id="interno">OK</button></div>
```

```js
const esterno = document.querySelector('#esterno')
esterno.addEventListener('click', () => console.log('esterno: cattura'), { capture: true })
esterno.addEventListener('click', () => console.log('esterno: risalita'))
document.querySelector('#interno').addEventListener('click', () => console.log('interno'))
document.querySelector('#interno').click()
```

```uscita
esterno: cattura
interno
esterno: risalita
```

## Seguire il puntatore {#pointer-eventi}
sintassi: elemento.addEventListener('pointerdown', (evento) => { … })
cosa: Gli eventi `pointer` valgono per mouse, dito e penna; `clientX` e `clientY` danno la posizione nella finestra.
cerca: pointerdown pointermove pointerup mouse touch penna trascinare posizione clientX
livello: medio
vedi: dom.evento-click

```html prepara
<div id="area" style="width: 200px; height: 100px">Area</div>
```

```js
const area = document.querySelector('#area')
area.addEventListener('pointerdown', (evento) => {
  console.log(evento.clientX, evento.clientY, evento.pointerType)
})
area.dispatchEvent(new PointerEvent('pointerdown', { clientX: 30, clientY: 40, pointerType: 'mouse' }))
```

```uscita
30 40 mouse
```

## Chiudere un menu con un clic fuori {#menu-clic-fuori}
sintassi: document.addEventListener('click', (evento) => { if (!menu.contains(evento.target)) … })
cosa: Un ascoltatore sul documento controlla se il click è avvenuto dentro il menu con `contains`: se è fuori, chiude. Il pulsante che apre il menu sta dentro lo stesso contenitore.
cerca: dropdown menu chiudere click esterno outside click contains tendina fuori
livello: base
vedi: dom.contiene, dom.stop-propagation, dom.popover-toggle-evento

Aggiungi anche un ascoltatore su `keydown` per `Escape`. Per i riquadri veri conviene l’attributo `popover`, che si chiude da solo con un clic fuori.

```html prepara
<div id="menu"><button id="apri">Menu</button><ul id="voci" hidden><li>Famiglia</li><li>Amici</li></ul></div>
<p id="fuori">Altrove nella pagina</p>
```

```js
const menu = document.querySelector('#menu')
const voci = document.querySelector('#voci')
menu.querySelector('#apri').addEventListener('click', () => { voci.hidden = !voci.hidden })
document.addEventListener('click', (evento) => {
  if (!menu.contains(evento.target)) voci.hidden = true
})
menu.querySelector('#apri').click()
console.log(voci.hidden)
document.querySelector('#fuori').click()
console.log(voci.hidden)
```

```uscita
false
true
```
