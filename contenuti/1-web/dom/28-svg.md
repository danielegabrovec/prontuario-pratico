---
argomento: svg
titolo: SVG da JavaScript
intro: Creare e modificare elementi SVG dal codice, costruire grafici da dati, misurare i tracciati ed esportare il disegno come file o come immagine.
---

## Creare un elemento SVG {#svg-crea-elemento}
sintassi: document.createElementNS('http://www.w3.org/2000/svg', nome)
cosa: Gli elementi SVG hanno un namespace proprio: `createElement('circle')` crea un elemento HTML sconosciuto che non si disegna.
cerca: createElementNS svg namespace crea elemento circle rect http://www.w3.org/2000/svg disegnare codice
livello: base
vedi: dom.svg-attributi-js, dom.crea-elemento

Metti l’indirizzo del namespace in una costante e una funzione d’appoggio nel tuo codice.

```html prepara
<svg id="disegno" width="200" height="100" viewBox="0 0 200 100"></svg>
```

```js
const SVG = 'http://www.w3.org/2000/svg'
const crea = (nome, attributi) => {
  const elemento = document.createElementNS(SVG, nome)
  for (const [chiave, valore] of Object.entries(attributi)) elemento.setAttribute(chiave, valore)
  return elemento
}
const cerchio = crea('circle', { cx: 50, cy: 50, r: 20, fill: 'tomato' })
document.querySelector('#disegno').append(cerchio)
console.log(cerchio instanceof SVGCircleElement, cerchio.namespaceURI)
console.log(document.createElement('circle') instanceof SVGElement)
```

```uscita
true http://www.w3.org/2000/svg
false
```

## Leggere e cambiare gli attributi SVG {#svg-attributi-js}
sintassi: elemento.setAttribute('cx', 50) / elemento.cx.baseVal.value
cosa: Si usa `setAttribute` come in HTML, con i nomi esatti (`viewBox`, `stroke-width`); le proprietà come `cx` sono oggetti: il numero è in `baseVal.value`.
cerca: setAttribute svg attributi cx cy r baseVal viewBox stroke-width fill proprietà animVal
livello: base
vedi: dom.svg-crea-elemento, dom.attributo-imposta

Per i numeri è più comodo `setAttribute` che le proprietà `baseVal`.

```html prepara
<svg id="disegno" width="200" height="100"><circle id="punto" cx="10" cy="10" r="5"/></svg>
```

```js
const punto = document.querySelector('#punto')
punto.setAttribute('cx', 50)
punto.setAttribute('fill', 'tomato')
console.log(punto.cx.baseVal.value, punto.getAttribute('fill'))
punto.cx.baseVal.value = 80
console.log(punto.getAttribute('cx'))
```

```uscita
50 tomato
80
```

## Colorare un elemento SVG {#svg-colore}
sintassi: elemento.setAttribute('fill', colore) / elemento.style.fill / elemento.classList.add(classe)
cosa: `fill` e `stroke` si possono dare come attributo, nello `style` o con una classe: una regola CSS vince sempre sull’attributo.
cerca: fill stroke colore svg classList style css cambiare colore riempimento tratto currentColor
livello: base
vedi: dom.svg-attributi-js, dom.classlist-aggiungi

Con `fill="currentColor"` l’icona prende il colore del testo che la contiene.

```html prepara
<svg width="50" height="50"><circle id="punto" cx="25" cy="25" r="20"/></svg>
```

```css prepara
.acceso { fill: gold; }
```

```js
const punto = document.querySelector('#punto')
punto.setAttribute('fill', 'tomato')
console.log(getComputedStyle(punto).fill)
punto.classList.add('acceso')
console.log(getComputedStyle(punto).fill)
```

```uscita
rgb(255, 99, 71)
rgb(255, 215, 0)
```

## Disegnare un grafico a barre da dati {#svg-grafico-barre}
sintassi: dati.forEach((dato, i) => svg.append(crea('rect', { x, y, width, height })))
cosa: Per ogni valore crei un `rect`: la `x` dipende dalla posizione e la `y` da `altezza - valore`, perché l’asse verticale va verso il basso.
cerca: grafico barre bar chart svg rect dati altezza coordinate istogramma disegnare
livello: base
vedi: dom.svg-crea-elemento, dom.ricetta-grafico-barre

```html prepara
<svg id="grafico" width="200" height="100" viewBox="0 0 200 100"></svg>
```

```js
const SVG = 'http://www.w3.org/2000/svg'
const grafico = document.querySelector('#grafico')
const dati = [{ nome: 'Anna', valore: 40 }, { nome: 'Marco', valore: 70 }, { nome: 'Giulia', valore: 55 }]
dati.forEach((dato, i) => {
  const barra = document.createElementNS(SVG, 'rect')
  barra.setAttribute('x', i * 60 + 10)
  barra.setAttribute('y', 100 - dato.valore)
  barra.setAttribute('width', 40)
  barra.setAttribute('height', dato.valore)
  grafico.append(barra)
})
console.log(grafico.children.length, grafico.lastElementChild.getAttribute('y'))
```

```uscita
3 45
```

## Disegnare un grafico a linee {#svg-grafico-linee}
sintassi: crea('polyline', { points: 'x,y x,y …', fill: 'none', stroke })
cosa: `polyline` unisce una serie di punti con segmenti; `points` è un testo di coppie `x,y` separate da spazi.
cerca: grafico linee line chart polyline points svg serie dati andamento tracciato
livello: base
vedi: dom.svg-grafico-barre, dom.svg-path-area

Ricorda `fill="none"`, altrimenti la figura viene riempita.

```html prepara
<svg id="grafico" width="200" height="100" viewBox="0 0 200 100"></svg>
```

```js
const SVG = 'http://www.w3.org/2000/svg'
const valori = [10, 40, 25, 60, 45]
const punti = valori.map((valore, i) => `${i * 40 + 10},${100 - valore}`).join(' ')
const linea = document.createElementNS(SVG, 'polyline')
linea.setAttribute('points', punti)
linea.setAttribute('fill', 'none')
linea.setAttribute('stroke', 'steelblue')
document.querySelector('#grafico').append(linea)
console.log(punti)
```

```uscita
10,90 50,60 90,75 130,40 170,55
```

## Costruire un path da un elenco di punti {#svg-path-area}
sintassi: 'M x y L x y L x y Z'
cosa: Un `path` si descrive con comandi: `M` sposta la penna, `L` traccia una linea, `Z` chiude la figura. Per un’area chiudi verso il bordo inferiore.
cerca: path d M L Z area grafico tracciato comandi svg punti riempimento
livello: base
vedi: dom.svg-grafico-linee

```js
const punti = [[10, 90], [50, 60], [90, 75], [130, 40]]
const linea = punti.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x} ${y}`).join(' ')
const area = `${linea} L130 100 L10 100 Z`
console.log(linea)
console.log(area)
```

```uscita
M10 90 L50 60 L90 75 L130 40
M10 90 L50 60 L90 75 L130 40 L130 100 L10 100 Z
```

## Disegnare un grafico a torta {#svg-torta}
sintassi: 'M cx cy L x1 y1 A r r 0 grande 1 x2 y2 Z'
cosa: Ogni fetta è un `path` con un arco `A`: calcoli i due punti con seno e coseno e il flag `grande` vale 1 se la fetta supera metà cerchio.
cerca: grafico torta pie chart arco path svg seno coseno fette percentuali
livello: avanzato
vedi: dom.svg-path-area

Parti da `-π/2` per far cominciare la prima fetta in alto.

```js
const fette = [60, 30, 10]
let angolo = -Math.PI / 2
const punto = (a) => [50 + 40 * Math.cos(a), 50 + 40 * Math.sin(a)].map((n) => n.toFixed(1)).join(' ')
const percorsi = fette.map((valore) => {
  const fine = angolo + (valore / 100) * 2 * Math.PI
  const grande = valore > 50 ? 1 : 0
  const d = `M50 50 L${punto(angolo)} A40 40 0 ${grande} 1 ${punto(fine)} Z`
  angolo = fine
  return d
})
console.log(percorsi[0])
console.log(percorsi.length)
```

```uscita
M50 50 L50.0 10.0 A40 40 0 1 1 26.5 82.4 Z
3
```

## Misurare un tracciato {#svg-lunghezza-path}
sintassi: path.getTotalLength() / path.getPointAtLength(distanza)
cosa: `getTotalLength` dà la lunghezza del tracciato e `getPointAtLength` le coordinate del punto a quella distanza: serve per muovere un oggetto lungo la curva.
cerca: getTotalLength getPointAtLength lunghezza path tracciato punto lungo curva percorso svg
livello: medio
vedi: dom.svg-disegna-tratto

```html prepara
<svg width="200" height="100"><path id="linea" d="M0 50 H100" fill="none" stroke="black"/></svg>
```

```js
const linea = document.querySelector('#linea')
console.log(linea.getTotalLength())
const punto = linea.getPointAtLength(25)
console.log(punto.x, punto.y)
```

```uscita
100
25 50
```

## Misurare lo spazio occupato da un elemento SVG {#svg-getbbox}
sintassi: elemento.getBBox()
cosa: Restituisce il rettangolo che contiene l’elemento (o il gruppo) nelle sue coordinate: `x`, `y`, `width` e `height`.
cerca: getBBox bounding box dimensioni gruppo svg rettangolo contenitore misura testo centro
livello: medio
vedi: dom.bounding-rect

`getBBox` ignora le trasformazioni dell’elemento: per la posizione nella pagina usa `getBoundingClientRect`.

```html prepara
<svg width="200" height="100">
  <g id="gruppo"><rect x="10" y="20" width="30" height="40"/><circle cx="80" cy="30" r="10"/></g>
</svg>
```

```js
const riquadro = document.querySelector('#gruppo').getBBox()
console.log(riquadro.x, riquadro.y, riquadro.width, riquadro.height)
```

```uscita
10 20 80 40
```

## Convertire le coordinate del mouse per un SVG {#svg-coordinate-mouse}
sintassi: new DOMPoint(clientX, clientY).matrixTransform(svg.getScreenCTM().inverse())
cosa: Con un `viewBox` le coordinate dello schermo non coincidono con quelle del disegno: la matrice inversa di `getScreenCTM` le converte.
cerca: getScreenCTM coordinate mouse svg viewBox DOMPoint matrixTransform clientX conversione click disegno
livello: avanzato
vedi: dom.svg-eventi

```html prepara
<svg id="disegno" width="200" height="100" viewBox="0 0 100 50" style="display: block"></svg>
```

```js
const disegno = document.querySelector('#disegno')
disegno.addEventListener('click', (evento) => {
  const matrice = disegno.getScreenCTM().inverse()
  const punto = new DOMPoint(evento.clientX, evento.clientY).matrixTransform(matrice)
  console.log(Math.round(punto.x), Math.round(punto.y))
})
const area = disegno.getBoundingClientRect()
disegno.dispatchEvent(new MouseEvent('click', { clientX: area.left + 100, clientY: area.top + 50 }))
```

```uscita
50 25
```

## Reagire al click su una figura SVG {#svg-eventi}
sintassi: svg.addEventListener('click', (evento) => evento.target.closest('[data-id]'))
cosa: Le figure SVG ricevono gli eventi come gli elementi HTML e anche `dataset` funziona: con un solo ascoltatore sull’`svg` gestisci tutte le figure.
cerca: svg click evento figura delegazione dataset mappa cerchio pointer-events interattivo
livello: base
vedi: dom.delegazione-eventi

Nel CSS `pointer-events: none` rende una figura trasparente ai click.

```html prepara
<svg id="mappa" width="200" height="100">
  <circle data-citta="Milano" cx="30" cy="30" r="10"/>
  <circle data-citta="Roma" cx="80" cy="70" r="10"/>
</svg>
```

```js
const mappa = document.querySelector('#mappa')
mappa.addEventListener('click', (evento) => {
  const punto = evento.target.closest('[data-citta]')
  if (punto) console.log(punto.dataset.citta)
})
mappa.lastElementChild.dispatchEvent(new MouseEvent('click', { bubbles: true }))
```

```uscita
Roma
```

## Riusare una figura con use {#svg-use}
sintassi: crea('use', { href: '#id', x, y })
cosa: `use` ripete una figura definita una volta in `defs`; `href` punta al suo id e `x` e `y` la spostano.
cerca: use href defs riuso simbolo figura ripetere clona svg sprite icona createElementNS
livello: medio
vedi: dom.svg-crea-elemento, html.svg-sprite

Nei browser attuali si scrive solo `href`: l’attributo `xlink:href` è obsoleto.

```html prepara
<svg id="disegno" width="100" height="50"><defs><circle id="punto" r="5"/></defs></svg>
```

```js
const SVG = 'http://www.w3.org/2000/svg'
const riuso = document.createElementNS(SVG, 'use')
riuso.setAttribute('href', '#punto')
riuso.setAttribute('x', 20)
document.querySelector('#disegno').append(riuso)
console.log(riuso.href.baseVal, riuso.x.baseVal.value)
```

```uscita
#punto 20
```

## Disegnare un tratto che si completa {#svg-disegna-tratto}
sintassi: stroke-dasharray = lunghezza + animazione di stroke-dashoffset
cosa: Imposta `stroke-dasharray` alla lunghezza del tracciato e anima `stroke-dashoffset` da quella lunghezza a 0: la linea sembra disegnata a mano.
cerca: stroke-dashoffset stroke-dasharray animazione tratto disegno linea firma getTotalLength animate
livello: medio
vedi: dom.svg-lunghezza-path, dom.element-animate

```html prepara
<svg width="200" height="100"><path id="linea" d="M0 50 H100" fill="none" stroke="black"/></svg>
```

```js
const linea = document.querySelector('#linea')
const lunghezza = linea.getTotalLength()
linea.style.strokeDasharray = lunghezza
const disegno = linea.animate(
  [{ strokeDashoffset: lunghezza }, { strokeDashoffset: 0 }],
  { duration: 100, fill: 'forwards' },
)
await disegno.finished
console.log(lunghezza, getComputedStyle(linea).strokeDashoffset)
```

```uscita
100 0px
```

## Esportare un SVG come testo o come file {#svg-esporta}
sintassi: new XMLSerializer().serializeToString(svg)
cosa: Trasforma l’elemento in un testo `<svg …>` completo di namespace: salvalo in un `Blob` per scaricarlo o copialo negli appunti.
cerca: XMLSerializer serializeToString esportare svg file download salvare blob testo markup
livello: medio
vedi: dom.scarica-testo, dom.svg-in-png

```html prepara
<svg id="disegno" width="40" height="40"><circle cx="20" cy="20" r="10"/></svg>
```

```js
const disegno = document.querySelector('#disegno')
const testo = new XMLSerializer().serializeToString(disegno)
console.log(testo.startsWith('<svg xmlns="http://www.w3.org/2000/svg"'))
const file = new Blob([testo], { type: 'image/svg+xml' })
console.log(file.type, file.size > 0)
```

```uscita
true
image/svg+xml true
```

## Trasformare un SVG in un’immagine PNG {#svg-in-png}
sintassi: ctx.drawImage(immagine, 0, 0) con immagine.src = blob:svg
cosa: Carica l’SVG esportato in un `Image`, disegnalo su un canvas della stessa misura e leggi il PNG con `toDataURL` o `toBlob`.
cerca: svg png canvas convertire immagine drawImage toDataURL toBlob rasterizzare esportare
livello: medio
vedi: dom.svg-esporta, dom.canvas-esporta

Dai all’SVG `width` e `height`: senza misure alcuni browser non lo disegnano.

```html prepara
<svg id="disegno" width="40" height="40"><circle cx="20" cy="20" r="10"/></svg>
```

```js
const testo = new XMLSerializer().serializeToString(document.querySelector('#disegno'))
const immagine = new Image()
immagine.src = URL.createObjectURL(new Blob([testo], { type: 'image/svg+xml' }))
await immagine.decode()
const canvas = document.createElement('canvas')
canvas.width = 40
canvas.height = 40
canvas.getContext('2d').drawImage(immagine, 0, 0)
URL.revokeObjectURL(immagine.src)
console.log(canvas.toDataURL('image/png').slice(0, 22))
```

```uscita
data:image/png;base64,
```

## Inserire un file SVG nella pagina {#svg-carica-inline}
sintassi: new DOMParser().parseFromString(testo, 'image/svg+xml').documentElement
cosa: Scarica il file con `fetch`, leggilo come testo, trasformalo in un elemento con `DOMParser` e aggiungilo alla pagina: ora lo stili con il CSS.
cerca: DOMParser image/svg+xml fetch svg inline icona caricare inserire documentElement stile css
livello: medio
vedi: dom.fetch-text

Un SVG caricato con `img` non si può stilare né animare dal CSS della pagina: inserito in linea sì.

```xml prepara
<!-- file: icona.svg -->
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><circle cx="5" cy="5" r="4"/></svg>
```

```html prepara
<div id="icone"></div>
```

```js
const risposta = await fetch('/icona.svg')
const svg = new DOMParser().parseFromString(await risposta.text(), 'image/svg+xml').documentElement
document.querySelector('#icone').append(svg)
console.log(svg.tagName, svg.viewBox.baseVal.width)
```

```uscita
svg 10
```
