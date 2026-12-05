---
argomento: stili-dimensioni
titolo: Stili, misure e scorrimento
intro: Leggere gli stili calcolati, misurare gli elementi, scorrere la pagina e costruire fogli di stile da JavaScript.
---

## Leggere lo stile di un pseudo-elemento {#style-pseudo-elemento}
sintassi: getComputedStyle(elemento, '::before')
cosa: Il secondo argomento di `getComputedStyle` sceglie un pseudo-elemento (`::before`, `::after`, `::placeholder`): `style` non può leggerli.
cerca: pseudo-elemento before after content getComputedStyle css generato
livello: avanzato
vedi: dom.style-calcolato

I pseudo-elementi non fanno parte del DOM: da JavaScript si possono solo leggere.

```html prepara
<style>
  .titolo::before { content: "Nuovo: "; color: red; }
</style>
<h2 class="titolo">Anna</h2>
```

```js
const titolo = document.querySelector('.titolo')
const prima = getComputedStyle(titolo, '::before')
console.log(prima.content, prima.color)
```

```uscita
"Nuovo: " rgb(255, 0, 0)
```

## Leggere una variabile CSS {#variabile-css-leggi}
sintassi: getComputedStyle(elemento).getPropertyValue('--nome')
cosa: Legge il valore effettivo di una variabile CSS in quell’elemento, ereditato compreso; se non esiste dà una stringa vuota.
cerca: variabile css custom property getPropertyValue leggere --nome tema valore
livello: base
vedi: dom.style-variabile

Il valore è un testo, anche per i numeri: `parseFloat` toglie l’unità.

```html prepara
<style>
  :root { --colore-base: #2563eb; --spazio: 8px; }
</style>
```

```js
const stile = getComputedStyle(document.documentElement)
console.log(stile.getPropertyValue('--colore-base').trim())
console.log(parseFloat(stile.getPropertyValue('--spazio')))
console.log(JSON.stringify(stile.getPropertyValue('--manca')))
```

```uscita
#2563eb
8
""
```

## Cambiare un tema con una variabile {#variabile-css-tema}
sintassi: document.documentElement.style.setProperty('--nome', valore)
cosa: Se gli stili usano `var(--nome)`, cambi la variabile su `<html>` e tutta la pagina la segue.
cerca: tema variabile css cambiare colore sfondo setProperty documentElement dark mode var
livello: base
vedi: dom.style-variabile, dom.ricetta-tema-scuro

```html prepara
<style>
  :root { --sfondo: white; }
  .scheda { background: var(--sfondo); }
</style>
<div class="scheda">Scheda</div>
```

```js
const scheda = document.querySelector('.scheda')
console.log(getComputedStyle(scheda).backgroundColor)
document.documentElement.style.setProperty('--sfondo', 'black')
console.log(getComputedStyle(scheda).backgroundColor)
```

```uscita
rgb(255, 255, 255)
rgb(0, 0, 0)
```

## Passare un numero da JavaScript a CSS {#variabile-css-progresso}
sintassi: elemento.style.setProperty('--p', numero)
cosa: Un numero in una variabile CSS entra nei calcoli con `calc(var(--p) * 1%)`: il codice scrive il dato, CSS decide la forma.
cerca: variabile css numero calc progresso barra percentuale setProperty dati stile
livello: base
vedi: dom.style-variabile

Il numero resta senza unità: l’unità la aggiunge `calc()`.

```html prepara
<style>
  .contenitore { width: 200px; }
  .barra { width: calc(var(--p) * 1%); height: 10px; background: green; }
</style>
<div class="contenitore"><div class="barra" style="--p: 0"></div></div>
```

```js
const barra = document.querySelector('.barra')
barra.style.setProperty('--p', 40)
console.log(barra.getBoundingClientRect().width)
```

```uscita
80
```

## Misurare un elemento nella finestra {#bounding-rect}
sintassi: elemento.getBoundingClientRect()
cosa: Restituisce posizione e misure rispetto alla parte visibile della pagina: `x`, `y`, `width`, `height`, `top`, `right`, `bottom`, `left`.
cerca: getBoundingClientRect posizione dimensioni rettangolo misure coordinate x y width height
livello: base
concetto: web.misura-elemento
vedi: dom.coordinate-pagina, dom.offset-client-scroll

I valori cambiano quando la pagina scorre, perché sono relativi alla finestra.

```html prepara
<style>
  body { margin: 0; }
  #riquadro { position: absolute; left: 20px; top: 30px; width: 100px; height: 50px; }
</style>
<div id="riquadro"></div>
```

```js
const rettangolo = document.querySelector('#riquadro').getBoundingClientRect()
console.log(rettangolo.x, rettangolo.y, rettangolo.width, rettangolo.height)
console.log(rettangolo.right, rettangolo.bottom)
```

```uscita
20 30 100 50
120 80
```

## Calcolare la posizione nella pagina {#coordinate-pagina}
sintassi: rettangolo.top + window.scrollY
cosa: `getBoundingClientRect` è relativo alla finestra; aggiungendo `scrollX` e `scrollY` ottieni la posizione fissa nel documento.
cerca: coordinate pagina assolute scrollY pageYOffset posizione documento offset top left
livello: base
vedi: dom.bounding-rect

```html prepara
<style>
  body { margin: 0; height: 3000px; }
  #riquadro { position: absolute; top: 1000px; left: 10px; width: 10px; height: 10px; }
</style>
<div id="riquadro"></div>
```

```js
window.scrollTo(0, 400)
const rettangolo = document.querySelector('#riquadro').getBoundingClientRect()
console.log(rettangolo.top, rettangolo.top + window.scrollY)
```

```uscita
600 1000
```

## Distinguere le misure offset, client e scroll {#offset-client-scroll}
sintassi: elemento.offsetWidth / clientWidth / scrollWidth
cosa: `offsetWidth` include bordi e barre, `clientWidth` solo contenuto e padding, `scrollWidth` l’intero contenuto, anche quello nascosto; lo stesso vale per l’altezza.
cerca: offsetWidth clientWidth scrollWidth offsetHeight clientHeight scrollHeight misure box differenza
livello: base
vedi: dom.bounding-rect

Sono numeri interi senza trasformazioni, a differenza di `getBoundingClientRect`.

```html prepara
<style>
  #scatola { width: 100px; height: 100px; border: 5px solid; overflow: hidden; }
  #interno { width: 300px; height: 300px; }
</style>
<div id="scatola"><div id="interno"></div></div>
```

```js
const scatola = document.querySelector('#scatola')
console.log(scatola.offsetWidth, scatola.clientWidth, scatola.scrollWidth)
console.log(scatola.offsetHeight, scatola.clientHeight, scatola.scrollHeight)
```

```uscita
110 100 300
110 100 300
```

## Sapere se un contenitore è scorso fino in fondo {#scroll-in-fondo}
sintassi: contenitore.scrollTop + contenitore.clientHeight >= contenitore.scrollHeight - 1
cosa: Confronta la posizione di scorrimento con l’altezza totale: serve per le chat, che scorrono da sole solo se l’utente è già in fondo.
cerca: scrollTop scrollHeight clientHeight in fondo chat log scorrere automatico fine lista
livello: medio
vedi: dom.scroll-into-view

Il `- 1` assorbe gli arrotondamenti dei valori decimali.

```html prepara
<style>
  #chat { width: 100px; height: 100px; overflow: auto; }
  #chat div { height: 40px; }
</style>
<div id="chat"><div>1</div><div>2</div><div>3</div><div>4</div><div>5</div></div>
```

```js
const chat = document.querySelector('#chat')
const inFondo = () => chat.scrollTop + chat.clientHeight >= chat.scrollHeight - 1
console.log(inFondo())
chat.scrollTop = chat.scrollHeight
console.log(inFondo(), chat.scrollTop)
```

```uscita
false
true 100
```

## Portare un elemento in vista {#scroll-into-view}
sintassi: elemento.scrollIntoView({ block, behavior })
cosa: Scorre la pagina e i contenitori finché l’elemento è visibile; `block: 'center'` lo porta al centro, `'start'` in alto.
cerca: scrollIntoView scorrere elemento vista ancora link interno anchor block center smooth
livello: base
concetto: web.scorri-elemento
vedi: dom.scroll-to-morbido

Per un menu fisso in alto, dai all’elemento `scroll-margin-top` in CSS.

```html prepara
<style>
  body { margin: 0; }
  .spazio { height: 2000px; }
  #fine { margin: 0; }
</style>
<div class="spazio"></div>
<p id="fine">Fine</p>
<div class="spazio"></div>
```

```js
const fine = document.querySelector('#fine')
console.log(window.scrollY)
fine.scrollIntoView({ block: 'start' })
console.log(window.scrollY, Math.round(fine.getBoundingClientRect().top))
```

```uscita
0
2000 0
```

## Scorrere con un’animazione {#scroll-to-morbido}
sintassi: window.scrollTo({ top: numero, behavior: 'smooth' })
cosa: Con `behavior: 'smooth'` lo scorrimento è animato; vale anche per `scrollBy` e `scrollIntoView`, mentre in CSS lo imposta `scroll-behavior: smooth`.
cerca: smooth scroll morbido animato scrollTo behavior scrollend scorrimento fluido
livello: medio
vedi: dom.scroll-by

L’evento `scrollend` segnala la fine dello scorrimento: prima di allora `scrollY` ha un valore intermedio.

```html prepara
<style>
  body { margin: 0; height: 3000px; }
</style>
```

```js
const fine = new Promise((risolvi) => {
  window.addEventListener('scrollend', risolvi, { once: true })
})
window.scrollTo({ top: 500, behavior: 'smooth' })
await fine
console.log(window.scrollY)
```

```uscita
500
```

## Scorrere di un passo o a una posizione {#scroll-by}
sintassi: window.scrollBy(x, y) / window.scrollTo(x, y)
cosa: `scrollTo` va a una posizione assoluta, `scrollBy` si sposta rispetto a quella attuale; entrambi esistono anche sugli elementi.
cerca: scrollBy scrollTo scrollX scrollY scorrere pagina posizione relativa assoluta torna su
livello: base

Per tornare in cima: `window.scrollTo({ top: 0 })`.

```html prepara
<style>
  body { margin: 0; height: 3000px; }
</style>
```

```js
window.scrollTo(0, 100)
window.scrollBy(0, 250)
console.log(window.scrollY)
window.scrollTo({ top: 0 })
console.log(window.scrollY)
```

```uscita
350
0
```

## Scorrere un carosello in orizzontale {#scroll-orizzontale}
sintassi: elemento.scrollBy({ left: passo }) / elemento.scrollLeft
cosa: `scrollLeft` legge e scrive la posizione orizzontale; il valore massimo è `scrollWidth - clientWidth`.
cerca: scrollLeft carosello slider orizzontale overflow-x scorrere lato galleria scrollBy left
livello: base
vedi: dom.scroll-by

```html prepara
<style>
  #carosello { width: 200px; display: flex; overflow-x: auto; }
  #carosello div { flex: none; width: 100px; height: 50px; }
</style>
<div id="carosello"><div>1</div><div>2</div><div>3</div><div>4</div><div>5</div></div>
```

```js
const carosello = document.querySelector('#carosello')
carosello.scrollBy({ left: 100 })
console.log(carosello.scrollLeft)
carosello.scrollLeft = carosello.scrollWidth
console.log(carosello.scrollLeft, carosello.scrollWidth - carosello.clientWidth)
```

```uscita
100
300 300
```

## Leggere la densità dei pixel dello schermo {#device-pixel-ratio}
sintassi: window.devicePixelRatio
cosa: Dice quanti pixel fisici corrispondono a un pixel CSS: 1 su schermi normali, 2 o più su quelli ad alta densità; serve per i canvas nitidi.
cerca: devicePixelRatio dpr retina alta densità canvas nitido risoluzione pixel
livello: base
vedi: dom.canvas-contesto

Per un canvas nitido: `width` in pixel fisici, lo stile `width` in pixel CSS.

```js
const rapporto = window.devicePixelRatio
const canvas = document.createElement('canvas')
canvas.width = 100 * rapporto
canvas.style.width = '100px'
console.log(rapporto, canvas.width)
```

```uscita
1 100
```

## Misurare la larghezza senza barra di scorrimento {#larghezza-senza-barra}
sintassi: document.documentElement.clientWidth
cosa: `innerWidth` include la barra di scorrimento verticale, `documentElement.clientWidth` no: è la larghezza che il layout può usare.
cerca: innerWidth clientWidth barra scorrimento scrollbar larghezza viewport 100vw
livello: avanzato
vedi: dom.dimensioni-finestra

È anche il motivo per cui `100vw` fa comparire una barra orizzontale quando c’è quella verticale.

```html prepara
<style>
  html { overflow-y: scroll; }
</style>
```

```js
const barra = window.innerWidth - document.documentElement.clientWidth
console.log(barra >= 0)
console.log(document.documentElement.clientWidth <= window.innerWidth)
```

```uscita
true
true
```

## Controllare se un elemento è nella finestra {#visibile-nella-finestra}
sintassi: rettangolo.top >= 0 && rettangolo.bottom <= window.innerHeight
cosa: Confronta il rettangolo dell’elemento con le dimensioni della finestra; per reagire ai cambiamenti è meglio un `IntersectionObserver`.
cerca: visibile viewport in vista finestra controllo getBoundingClientRect innerHeight dentro schermo
livello: medio
vedi: dom.intersection-observer, dom.bounding-rect

```html prepara
<style>
  body { margin: 0; height: 3000px; }
  #giu { position: absolute; top: 2000px; width: 50px; height: 50px; }
</style>
<div id="giu"></div>
```

```js
const visibile = (el) => {
  const r = el.getBoundingClientRect()
  return r.top >= 0 && r.left >= 0 && r.bottom <= window.innerHeight && r.right <= window.innerWidth
}
const giu = document.querySelector('#giu')
console.log(visibile(giu))
giu.scrollIntoView()
console.log(visibile(giu))
```

```uscita
false
true
```

## Evitare il layout thrashing {#layout-thrashing}
sintassi: prima leggi tutte le misure, poi scrivi tutti gli stili
cosa: Alternare letture (`offsetHeight`) e scritture (`style.height`) costringe il browser a ricalcolare il layout a ogni giro: raggruppa le letture, poi le scritture.
cerca: layout thrashing reflow forzato prestazioni offsetHeight letture scritture lento ricalcolo
livello: avanzato
vedi: dom.raf

Il ricalcolo forzato è il motivo più comune di una pagina lenta durante un ciclo sugli elementi.

```html prepara
<div class="riga" style="height: 20px"></div>
<div class="riga" style="height: 30px"></div>
<div class="riga" style="height: 40px"></div>
```

```js
const righe = [...document.querySelectorAll('.riga')]
const altezze = righe.map((riga) => riga.offsetHeight)
righe.forEach((riga, i) => {
  riga.style.height = altezze[i] * 2 + 'px'
})
console.log(altezze.join(','))
console.log(righe.map((riga) => riga.style.height).join(','))
```

```uscita
20,30,40
40px,60px,80px
```

## Costruire un foglio di stile in JavaScript {#css-style-sheet-nuovo}
sintassi: const foglio = new CSSStyleSheet(); foglio.replaceSync(css)
cosa: Crea un foglio di stile senza tag `<style>`: `replaceSync` ne scrive le regole e `cssRules` le elenca.
cerca: CSSStyleSheet replaceSync replace constructable stylesheet cssRules foglio costruibile
livello: avanzato
vedi: dom.adopted-style-sheets

`replace()` fa lo stesso ma restituisce una promessa e accetta `@import`.

```js
const foglio = new CSSStyleSheet()
foglio.replaceSync('.nota { color: red } .nota b { font-weight: 900 }')
console.log(foglio.cssRules.length, foglio.cssRules[0].selectorText)
console.log(foglio.cssRules[0].cssText)
```

```uscita
2 .nota
.nota { color: red; }
```

## Applicare un foglio costruito alla pagina {#adopted-style-sheets}
sintassi: document.adoptedStyleSheets = [foglio]
cosa: Applica un foglio creato in JavaScript al documento o a uno shadow root; lo stesso foglio può essere condiviso da molti componenti.
cerca: adoptedStyleSheets foglio condiviso costruibile shadow root document componenti stile
livello: avanzato
vedi: dom.css-style-sheet-nuovo, dom.ombra-fogli-adottati

Le modifiche al foglio (`insertRule`) si riflettono subito ovunque sia adottato.

```html prepara
<p class="nota">Nota</p>
```

```js
const foglio = new CSSStyleSheet()
foglio.replaceSync('.nota { color: green }')
document.adoptedStyleSheets = [...document.adoptedStyleSheets, foglio]
const nota = document.querySelector('.nota')
console.log(getComputedStyle(nota).color)
foglio.insertRule('.nota { font-size: 20px }')
console.log(getComputedStyle(nota).fontSize)
```

```uscita
rgb(0, 128, 0)
20px
```

## Aggiungere e togliere regole a un foglio {#insert-rule}
sintassi: foglio.insertRule(regola, posizione) / foglio.deleteRule(posizione)
cosa: Aggiunge o toglie una regola di un foglio esistente: la modifica vale per tutti gli elementi coinvolti, senza toccarli.
cerca: insertRule deleteRule sheet cssRules regola aggiungere css dinamico foglio stile style
livello: medio
vedi: dom.fogli-di-stile-regole

Il foglio di un `<style>` è in `stile.sheet`.

```html prepara
<style id="stili">.nota { color: blue }</style>
<p class="nota">Nota</p>
```

```js
const foglio = document.querySelector('#stili').sheet
const nota = document.querySelector('.nota')
foglio.insertRule('.nota { color: red }', foglio.cssRules.length)
console.log(foglio.cssRules.length, getComputedStyle(nota).color)
foglio.deleteRule(1)
console.log(getComputedStyle(nota).color)
```

```uscita
2 rgb(255, 0, 0)
rgb(0, 0, 255)
```

## Elencare le regole dei fogli di stile {#fogli-di-stile-regole}
sintassi: document.styleSheets[0].cssRules
cosa: `styleSheets` elenca i fogli della pagina; ogni regola ha `selectorText` e `style`, le regole `@media` contengono altre regole.
cerca: styleSheets cssRules selectorText CSSStyleRule regole leggere css foglio SecurityError origine
livello: medio
vedi: dom.insert-rule

I fogli caricati da un’altra origine non si possono leggere: `cssRules` lancia `SecurityError`.

```html prepara
<style>
  h1 { color: red }
  .nota { margin: 0 }
  @media (min-width: 600px) { .nota { color: blue } }
</style>
```

```js
const foglio = document.styleSheets[0]
for (const regola of foglio.cssRules) {
  console.log(regola.constructor.name, regola.selectorText ?? regola.conditionText)
}
```

```uscita
CSSStyleRule h1
CSSStyleRule .nota
CSSMediaRule (min-width: 600px)
```

## Aggiungere CSS con un tag style creato da codice {#crea-style}
sintassi: document.head.append(stile)
cosa: Un `<style>` creato con `createElement` aggiunge regole alla pagina; il foglio generato è in `stile.sheet`.
cerca: createElement style css dinamico inserire stile head aggiungere foglio tag
livello: base
vedi: dom.insert-rule

Con `textContent` il CSS non viene interpretato come HTML: nessun problema con `<` e `>`.

```js
const stile = document.createElement('style')
stile.textContent = 'body { background: #eef; }'
document.head.append(stile)
console.log(getComputedStyle(document.body).backgroundColor)
console.log(stile.sheet.cssRules.length)
```

```uscita
rgb(238, 238, 255)
1
```

## Sapere se un elemento è davvero visibile {#check-visibility}
sintassi: elemento.checkVisibility(opzioni)
cosa: Restituisce `false` se l’elemento o un antenato ha `display: none`; con `visibilityProperty` controlla anche `visibility: hidden`.
cerca: checkVisibility visibile display none visibility hidden opacity nascosto controllo elemento
livello: medio
vedi: dom.visibile-nella-finestra

È diverso da «visibile nella finestra»: qui conta solo se l’elemento è disegnato.

```html prepara
<div style="display: none"><p id="dentro">x</p></div>
<p id="nascosto" style="visibility: hidden">y</p>
<p id="normale">z</p>
```

```js
const nascosto = document.querySelector('#nascosto')
console.log(document.querySelector('#dentro').checkVisibility())
console.log(nascosto.checkVisibility(), nascosto.checkVisibility({ visibilityProperty: true }))
console.log(document.querySelector('#normale').checkVisibility())
```

```uscita
false
true false
true
```

## Misurare un testo che va a capo {#client-rects}
sintassi: elemento.getClientRects()
cosa: Per un elemento in linea spezzato su più righe restituisce un rettangolo per ogni riga; `getBoundingClientRect` ne dà uno solo che le racchiude tutte.
cerca: getClientRects righe testo a capo inline rettangoli multipli span righe misurare
livello: avanzato
vedi: dom.bounding-rect

```html prepara
<div style="width: 100px; font: 16px monospace">
  <span id="testo">uno due tre quattro cinque sei sette</span>
</div>
```

```js
const testo = document.querySelector('#testo')
const righe = testo.getClientRects()
console.log(righe.length > 1)
console.log(testo.getBoundingClientRect().height > righe[0].height)
```

```uscita
true
true
```

## Far crescere una textarea mentre scrivi {#textarea-auto-altezza}
sintassi: campo.style.height = campo.scrollHeight + 'px'
cosa: Azzera l’altezza e poi impostala a `scrollHeight`: il campo si adatta al testo a ogni modifica.
cerca: textarea auto altezza crescere scrollHeight adattare input autosize campo testo
livello: medio
vedi: dom.evento-input

Il passaggio `'auto'` serve anche a far restringere il campo quando si cancella testo.

```html prepara
<textarea id="nota" rows="1" style="overflow: hidden; resize: none; padding: 0; border: 0; font: 16px monospace"></textarea>
```

```js
const nota = document.querySelector('#nota')
const adatta = () => {
  nota.style.height = 'auto'
  nota.style.height = nota.scrollHeight + 'px'
}
nota.addEventListener('input', adatta)
adatta()
const prima = nota.offsetHeight
nota.value = 'riga 1\nriga 2\nriga 3'
nota.dispatchEvent(new Event('input'))
console.log(nota.offsetHeight > prima)
```

```uscita
true
```

## Aspettare che i caratteri siano caricati {#fonts-ready}
sintassi: await document.fonts.ready
cosa: Si risolve quando i font della pagina sono pronti: aspettala prima di misurare un testo o di scriverlo su un canvas.
cerca: document.fonts ready FontFace font caricati misurare testo canvas attendere caratteri
livello: medio
vedi: dom.canvas-testo

`document.fonts.load('16px Nome')` forza il caricamento di un font specifico.

```js
await document.fonts.ready
console.log(document.fonts.status)
```

```uscita
loaded
```

## Sapere se il browser capisce un CSS {#css-supports}
sintassi: CSS.supports(proprietà, valore)
cosa: Chiede al browser se capisce una proprietà, un valore o un selettore, per scegliere un’alternativa da JavaScript.
cerca: CSS.supports supporto feature detection proprietà valore selettore browser compatibilità
livello: base

Nello stesso modo funziona la regola CSS `@supports`.

```js
console.log(CSS.supports('display', 'grid'))
console.log(CSS.supports('display', 'inventato'))
console.log(CSS.supports('(container-type: inline-size)'))
console.log(CSS.supports('selector(:has(a))'))
```

```uscita
true
false
true
true
```

## Leggere un colore come numeri {#colore-calcolato}
sintassi: getComputedStyle(elemento).color
cosa: I colori calcolati sono sempre `rgb()` o `rgba()`, comunque tu li abbia scritti (nome, esadecimale, `hsl`): si estraggono i numeri con una regex.
cerca: colore calcolato rgb rgba hex conversione getComputedStyle estrarre canali rosso verde blu
livello: base
vedi: dom.style-calcolato

```html prepara
<p id="nota" style="color: tomato">Nota</p>
```

```js
const colore = getComputedStyle(document.querySelector('#nota')).color
console.log(colore)
const [r, g, b] = colore.match(/\d+/g).map(Number)
console.log(r, g, b)
```

```uscita
rgb(255, 99, 71)
255 99 71
```
