---
argomento: eventi-avanzati
titolo: Eventi avanzati: tastiera, puntatore, trascinamento e ciclo di vita
intro: Percorso degli eventi, tasti, puntatore, drag and drop, focus, scorrimento e gli eventi della pagina che si carica e si chiude.
---

## Saltare gli ascoltatori successivi {#stop-immediate}
sintassi: evento.stopImmediatePropagation()
cosa: Ferma la propagazione come `stopPropagation` e in più salta gli ascoltatori ancora in coda sullo stesso elemento.
cerca: stopImmediatePropagation ascoltatori ordine registrazione blocca altri handler propagazione
livello: base
vedi: dom.stop-propagation, dom.capture

Gli ascoltatori dello stesso elemento partono nell’ordine in cui sono stati registrati.

```html prepara
<button id="salva">Salva</button>
```

```js
const pulsante = document.querySelector('#salva')
pulsante.addEventListener('click', (evento) => {
  console.log('primo')
  evento.stopImmediatePropagation()
})
pulsante.addEventListener('click', () => console.log('secondo'))
document.body.addEventListener('click', () => console.log('body'))
pulsante.click()
```

```uscita
primo
```

## Leggere il percorso completo di un evento {#composed-path}
sintassi: evento.composedPath()
cosa: Restituisce l’elenco dei nodi attraversati, dal bersaglio fino a `window`; attraversa anche gli shadow DOM aperti.
cerca: composedPath percorso evento antenati path shadow dom nodi attraversati
livello: medio
vedi: dom.target-current-target

Leggilo dentro l’ascoltatore: a evento finito `composedPath()` restituisce un array vuoto.

```html prepara
<div id="esterno"><p id="interno"><button id="pulsante">OK</button></p></div>
```

```js
document.addEventListener('click', (evento) => {
  const nodi = evento.composedPath().slice(0, 4)
  console.log(nodi.map((nodo) => nodo.id || nodo.nodeName).join(' > '))
})
document.querySelector('#pulsante').click()
```

```uscita
pulsante > interno > esterno > BODY
```

## Creare un evento che si può annullare {#custom-event-annulla}
sintassi: elemento.dispatchEvent(new CustomEvent(nome, { cancelable: true }))
cosa: Con `cancelable: true` un ascoltatore può chiamare `preventDefault`; `dispatchEvent` restituisce `false` se è successo.
cerca: CustomEvent cancelable annullabile preventDefault dispatchEvent risultato conferma componente
livello: medio
vedi: dom.custom-event, dom.dispatch-event

È il modo in cui un componente chiede il permesso agli altri prima di agire.

```js
document.addEventListener('contatto:elimina', (evento) => {
  if (evento.detail.protetto) evento.preventDefault()
})
const via = document.dispatchEvent(new CustomEvent('contatto:elimina', {
  detail: { protetto: true },
  cancelable: true,
}))
console.log(via ? 'elimino' : 'annullato')
```

```uscita
annullato
```

## Distinguere un evento vero da uno simulato {#event-is-trusted}
sintassi: evento.isTrusted
cosa: Vale `true` solo per gli eventi generati dall’utente; quelli creati con `dispatchEvent` o `click()` valgono `false`.
cerca: isTrusted evento simulato utente vero sintetico dispatchEvent sicurezza
livello: medio
vedi: dom.dispatch-event

Alcune azioni, come aprire una finestra a schermo intero, accettano solo eventi fidati.

```js
document.addEventListener('click', (evento) => console.log(evento.isTrusted))
document.dispatchEvent(new Event('click'))
```

```uscita
false
```

## Ignorare i tasti ripetuti {#key-repeat}
sintassi: evento.repeat
cosa: Tenendo premuto un tasto `keydown` si ripete: `repeat` vale `true` dalla seconda volta, così reagisci una volta sola.
cerca: repeat keydown tasto premuto ripetizione auto-repeat tenere premuto
livello: base
vedi: dom.tastiera-keydown

```js
document.addEventListener('keydown', (evento) => {
  console.log(evento.key, evento.repeat ? 'ripetuto' : 'nuovo')
})
document.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }))
document.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', repeat: true }))
```

```uscita
a nuovo
a ripetuto
```

## Muovere un elemento con le frecce {#key-frecce}
sintassi: if (evento.key === 'ArrowLeft') { … }
cosa: I tasti freccia hanno `key` uguale a `ArrowUp`, `ArrowDown`, `ArrowLeft` e `ArrowRight`; con `preventDefault` la pagina non scorre.
cerca: frecce arrow tasti direzione muovere gioco ArrowUp ArrowDown navigazione tastiera
livello: base
vedi: dom.tastiera-keydown

```js
const posizione = { x: 0, y: 0 }
const passi = { ArrowUp: [0, -10], ArrowDown: [0, 10], ArrowLeft: [-10, 0], ArrowRight: [10, 0] }
document.addEventListener('keydown', (evento) => {
  const passo = passi[evento.key]
  if (!passo) return
  evento.preventDefault()
  posizione.x += passo[0]
  posizione.y += passo[1]
  console.log(posizione.x, posizione.y)
})
for (const key of ['ArrowRight', 'ArrowRight', 'ArrowDown']) {
  document.dispatchEvent(new KeyboardEvent('keydown', { key, cancelable: true }))
}
```

```uscita
10 0
20 0
20 10
```

## Sapere quali tasti sono premuti insieme {#key-premuti}
sintassi: premuti.add(evento.code) / premuti.delete(evento.code)
cosa: Per i giochi e le combinazioni tieni un `Set` dei codici dei tasti: aggiungi a `keydown`, togli a `keyup`.
cerca: tasti premuti insieme Set keydown keyup combinazione gioco code multipli
livello: base
vedi: dom.scorciatoia, dom.tastiera-keydown

Svuota il `Set` anche all’evento `blur` della finestra, altrimenti un tasto può restare «incastrato».

```js
const premuti = new Set()
document.addEventListener('keydown', (evento) => premuti.add(evento.code))
document.addEventListener('keyup', (evento) => premuti.delete(evento.code))
const tasto = (tipo, code) => document.dispatchEvent(new KeyboardEvent(tipo, { code }))
tasto('keydown', 'KeyW')
tasto('keydown', 'KeyD')
console.log([...premuti].join(' + '))
tasto('keyup', 'KeyW')
console.log([...premuti].join(' + '))
```

```uscita
KeyW + KeyD
KeyD
```

## Ignorare le scorciatoie mentre si scrive {#key-ignora-campi}
sintassi: evento.target.closest('input, textarea, [contenteditable]')
cosa: Una scorciatoia globale deve tacere quando il focus è in un campo di testo: controlla il bersaglio dell’evento.
cerca: scorciatoia campo testo input textarea contenteditable ignora tasti focus conflitto
livello: base
vedi: dom.scorciatoia

```html prepara
<input id="nome">
```

```js
document.addEventListener('keydown', (evento) => {
  if (evento.target.closest('input, textarea, select, [contenteditable]')) return
  console.log(`scorciatoia ${evento.key}`)
})
const premi = (nodo) => nodo.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', bubbles: true }))
premi(document.querySelector('#nome'))
premi(document.body)
```

```uscita
scorciatoia k
```

## Trascinare un elemento con i pointer {#pointer-trascina}
sintassi: pointerdown + pointermove + pointerup
cosa: Memorizza la posizione al `pointerdown`, sposta l’elemento a ogni `pointermove` e smetti al `pointerup`: vale per mouse, dito e penna.
cerca: trascinare drag spostare elemento pointermove pointerdown pointerup mouse touch muovere
livello: medio
vedi: dom.pointer-eventi, dom.pointer-capture

Metti `touch-action: none` sull’elemento, altrimenti sul telefono il trascinamento fa scorrere la pagina.

```html prepara
<div id="maniglia" style="width: 40px; height: 40px; touch-action: none">Muovi</div>
```

```js
const maniglia = document.querySelector('#maniglia')
let partenza = null
maniglia.addEventListener('pointerdown', (e) => { partenza = { x: e.clientX, y: e.clientY } })
maniglia.addEventListener('pointermove', (e) => {
  if (!partenza) return
  maniglia.style.transform = `translate(${e.clientX - partenza.x}px, ${e.clientY - partenza.y}px)`
})
maniglia.addEventListener('pointerup', () => { partenza = null })
for (const [tipo, x, y] of [['pointerdown', 10, 10], ['pointermove', 60, 40], ['pointerup', 60, 40]]) {
  maniglia.dispatchEvent(new PointerEvent(tipo, { clientX: x, clientY: y }))
}
console.log(maniglia.style.transform)
```

```uscita
translate(50px, 30px)
```

## Seguire il puntatore anche fuori dall’elemento {#pointer-capture}
sintassi: elemento.setPointerCapture(evento.pointerId)
cosa: Dopo la cattura l’elemento riceve tutti gli eventi del puntatore, anche se esce dai suoi bordi, fino al rilascio.
cerca: setPointerCapture releasePointerCapture lostpointercapture cattura puntatore slider trascinare fuori
livello: avanzato
prova: doc
vedi: dom.pointer-trascina

Serve un puntatore vero: con eventi simulati `setPointerCapture` solleva `NotFoundError`.

```js
const cursore = document.querySelector('#cursore')
cursore.addEventListener('pointerdown', (evento) => {
  cursore.setPointerCapture(evento.pointerId)
})
cursore.addEventListener('pointermove', (evento) => {
  if (cursore.hasPointerCapture(evento.pointerId)) console.log(evento.clientX)
})
```

## Distinguere mouse, dito e penna {#pointer-tipo}
sintassi: evento.pointerType
cosa: `pointerType` vale `mouse`, `touch` o `pen`; `pressure` va da 0 a 1 e `isPrimary` indica il puntatore principale.
cerca: pointerType touch pen mouse pressure isPrimary dito penna tipo dispositivo
livello: base
vedi: dom.pointer-eventi

```html prepara
<div id="area">Area</div>
```

```js
document.querySelector('#area').addEventListener('pointerdown', (evento) => {
  console.log(evento.pointerType, evento.isPrimary, evento.pressure)
})
document.querySelector('#area').dispatchEvent(new PointerEvent('pointerdown', {
  pointerType: 'touch',
  isPrimary: true,
  pressure: 0.5,
}))
```

```uscita
touch true 0.5
```

## Capire quale pulsante del mouse è stato premuto {#mouse-pulsanti}
sintassi: evento.button / evento.buttons
cosa: `button` è il pulsante che ha causato l’evento (0 sinistro, 1 centrale, 2 destro); `buttons` è una maschera di quelli tenuti premuti.
cerca: button buttons mouse pulsante destro sinistro centrale auxclick mousedown
livello: base
vedi: dom.evento-click

Il click con il pulsante centrale o destro non genera `click` ma `auxclick`.

```js
document.addEventListener('mousedown', (evento) => {
  const nome = ['sinistro', 'centrale', 'destro'][evento.button]
  console.log(nome, evento.buttons)
})
document.dispatchEvent(new MouseEvent('mousedown', { button: 2, buttons: 2 }))
```

```uscita
destro 2
```

## Riconoscere il doppio click {#evento-dblclick}
sintassi: elemento.addEventListener('dblclick', funzione)
cosa: `dblclick` scatta dopo due click ravvicinati; in `click`, la proprietà `detail` conta i click consecutivi.
cerca: dblclick doppio click detail contare click ravvicinati doppio tocco
livello: base
vedi: dom.evento-click

```html prepara
<button id="apri">Apri</button>
```

```js
const pulsante = document.querySelector('#apri')
pulsante.addEventListener('click', (evento) => console.log('click numero', evento.detail))
pulsante.addEventListener('dblclick', () => console.log('doppio click'))
pulsante.dispatchEvent(new MouseEvent('click', { detail: 1 }))
pulsante.dispatchEvent(new MouseEvent('click', { detail: 2 }))
pulsante.dispatchEvent(new MouseEvent('dblclick', { detail: 2 }))
```

```uscita
click numero 1
click numero 2
doppio click
```

## Mostrare un menu contestuale proprio {#evento-contextmenu}
sintassi: elemento.addEventListener('contextmenu', (evento) => evento.preventDefault())
cosa: `contextmenu` scatta con il tasto destro o la pressione lunga; blocca quello del browser e mostra il tuo in `clientX` e `clientY`.
cerca: contextmenu tasto destro menu contestuale personalizzato right click preventDefault
livello: base
vedi: dom.prevent-default

Lascia il menu normale dove non serve: molti utenti lo usano per copiare e per aprire i link.

```html prepara
<div id="scheda">Anna Bianchi</div>
```

```js
document.querySelector('#scheda').addEventListener('contextmenu', (evento) => {
  evento.preventDefault()
  console.log(`menu in ${evento.clientX}, ${evento.clientY}`)
})
document.querySelector('#scheda').dispatchEvent(new MouseEvent('contextmenu', {
  clientX: 20,
  clientY: 30,
  cancelable: true,
}))
```

```uscita
menu in 20, 30
```

## Reagire alla rotella del mouse {#evento-wheel}
sintassi: elemento.addEventListener('wheel', funzione, { passive: false })
cosa: `deltaY` è negativo se la rotella va in su; per usare `preventDefault` e bloccare lo scorrimento serve `passive: false`.
cerca: wheel rotella mouse deltaY zoom scorrimento trackpad deltaX evento
livello: base
vedi: dom.passive

```html prepara
<div id="mappa">Mappa</div>
```

```js
const mappa = document.querySelector('#mappa')
let zoom = 1
mappa.addEventListener('wheel', (evento) => {
  evento.preventDefault()
  zoom += evento.deltaY < 0 ? 0.1 : -0.1
  console.log(zoom.toFixed(1))
}, { passive: false })
mappa.dispatchEvent(new WheelEvent('wheel', { deltaY: -100, cancelable: true }))
mappa.dispatchEvent(new WheelEvent('wheel', { deltaY: 100, cancelable: true }))
```

```uscita
1.1
1.0
```

## Leggere i tocchi sullo schermo {#touch-eventi}
sintassi: elemento.addEventListener('touchstart', (evento) => evento.touches)
cosa: Gli eventi `touch*` danno la lista dei punti toccati in `touches`; per un solo dito è più semplice usare i pointer.
cerca: touchstart touchmove touchend touches touch multitouch dito schermo tattile gesto
livello: medio
vedi: dom.pointer-eventi, dom.passive

I tocchi con più dita contano più punti in `touches`: utile per il pizzico per ingrandire.

```html prepara
<div id="area">Area</div>
```

```js
const area = document.querySelector('#area')
area.addEventListener('touchstart', (evento) => {
  console.log(`dita: ${evento.touches.length}`)
}, { passive: true })
const dito = (identifier) => new Touch({ identifier, target: area, clientX: 10, clientY: 10 })
area.dispatchEvent(new TouchEvent('touchstart', { touches: [dito(1), dito(2)] }))
```

```uscita
dita: 2
```

## Scegliere tra pointerenter e pointerover {#pointer-enter-over}
sintassi: elemento.addEventListener('pointerenter', funzione)
cosa: `pointerenter` e `pointerleave` non risalgono e scattano solo sull’elemento; `pointerover` e `pointerout` risalgono e scattano anche per i figli.
cerca: pointerenter pointerleave pointerover pointerout mouseenter mouseover hover bubbling figli
livello: medio
vedi: dom.delegazione-eventi

Per un menu con voci annidate scegli `enter` e `leave`: non scattano di continuo passando sui figli.

```html prepara
<ul id="menu"><li id="voce">Voce</li></ul>
```

```js
const menu = document.querySelector('#menu')
const voce = document.querySelector('#voce')
menu.addEventListener('pointerenter', () => console.log('enter'))
menu.addEventListener('pointerover', (evento) => console.log('over', evento.target.id))
voce.dispatchEvent(new PointerEvent('pointerenter'))
voce.dispatchEvent(new PointerEvent('pointerover', { bubbles: true }))
```

```uscita
over voce
```

## Riconoscere la pressione lunga {#pressione-lunga}
sintassi: setTimeout(azione, 500) dopo pointerdown
cosa: Avvia un timer al `pointerdown` e annullalo a `pointerup`, `pointerleave` o `pointercancel`: se scade, la pressione è lunga.
cerca: long press pressione lunga tenere premuto timer pointerdown tocco prolungato
livello: medio
vedi: dom.pointer-eventi, dom.timeout-cancella

```html prepara
<button id="elimina">Elimina</button>
```

```js
const pulsante = document.querySelector('#elimina')
let timer
pulsante.addEventListener('pointerdown', () => {
  timer = setTimeout(() => console.log('pressione lunga'), 400)
})
for (const tipo of ['pointerup', 'pointerleave', 'pointercancel']) {
  pulsante.addEventListener(tipo, () => clearTimeout(timer))
}
pulsante.dispatchEvent(new PointerEvent('pointerdown'))
await new Promise((risolvi) => setTimeout(risolvi, 450))
```

```uscita
pressione lunga
```

## Trascinare un elemento con il drag and drop {#drag-html5}
sintassi: elemento.draggable = true; evento.dataTransfer.setData(tipo, valore)
cosa: Con l’attributo `draggable` l’elemento genera `dragstart`; la zona di arrivo deve bloccare `dragover` per accettare il `drop`.
cerca: drag and drop draggable dragstart dragover drop dataTransfer trascinare rilasciare html5
concetto: web.trascina-elemento
livello: base
vedi: dom.file-trascina, dom.drag-riordina

`dataTransfer.setData` accetta solo testo: per un oggetto usa `JSON.stringify`.

```html prepara
<li id="voce" draggable="true">Anna</li>
<ul id="cestino">Cestino</ul>
```

```js
const voce = document.querySelector('#voce')
const cestino = document.querySelector('#cestino')
voce.addEventListener('dragstart', (evento) => evento.dataTransfer.setData('text/plain', 'anna'))
cestino.addEventListener('dragover', (evento) => evento.preventDefault())
cestino.addEventListener('drop', (evento) => {
  evento.preventDefault()
  console.log('rilasciato', evento.dataTransfer.getData('text/plain'))
})
const dati = new DataTransfer()
voce.dispatchEvent(new DragEvent('dragstart', { dataTransfer: dati, bubbles: true }))
cestino.dispatchEvent(new DragEvent('drop', { dataTransfer: dati, bubbles: true, cancelable: true }))
```

```uscita
rilasciato anna
```

## Riordinare una lista trascinando {#drag-riordina}
sintassi: lista.insertBefore(trascinato, destinazione)
cosa: Memorizza l’elemento al `dragstart` e al `drop` spostalo prima di quello su cui è stato rilasciato.
cerca: riordinare lista trascinare sortable insertBefore drag drop ordine elementi
livello: medio
vedi: dom.drag-html5

```html prepara
<ul id="rubrica">
  <li draggable="true">Anna</li>
  <li draggable="true">Marco</li>
  <li draggable="true">Giulia</li>
</ul>
```

```js
const lista = document.querySelector('#rubrica')
let trascinato = null
lista.addEventListener('dragstart', (evento) => { trascinato = evento.target })
lista.addEventListener('dragover', (evento) => evento.preventDefault())
lista.addEventListener('drop', (evento) => {
  evento.preventDefault()
  const sopra = evento.target.closest('li')
  if (sopra && sopra !== trascinato) lista.insertBefore(trascinato, sopra)
  console.log([...lista.children].map((li) => li.textContent).join(', '))
})
const [anna, , giulia] = lista.children
anna.dispatchEvent(new DragEvent('dragstart', { bubbles: true }))
giulia.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true }))
```

```uscita
Marco, Anna, Giulia
```

## Sapere quando un campo prende o perde il focus {#evento-focus-blur}
sintassi: campo.addEventListener('focus', funzione) / 'blur'
cosa: `focus` e `blur` scattano solo sull’elemento e non risalgono; `blur` è il momento giusto per validare un campo.
cerca: focus blur perdita focus uscita campo validazione onfocus onblur attivo
livello: base
vedi: dom.form-focus, dom.evento-focusin

```html prepara
<input id="nome">
```

```js
const campo = document.querySelector('#nome')
campo.addEventListener('focus', () => console.log('focus'))
campo.addEventListener('blur', () => console.log('blur'))
campo.focus()
campo.blur()
```

```uscita
focus
blur
```

## Seguire il focus di un intero contenitore {#evento-focusin}
sintassi: contenitore.addEventListener('focusin', funzione) / 'focusout'
cosa: `focusin` e `focusout` risalgono: un solo ascoltatore sul form vede ogni campo; `relatedTarget` dice dove va il focus.
cerca: focusin focusout focus-within relatedTarget contenitore form menu chiudere uscita focus
livello: medio
vedi: dom.evento-focus-blur

`focusout` con `relatedTarget` fuori dal contenitore significa che il focus è uscito davvero.

```html prepara
<form id="scheda"><input id="nome"><input id="email"></form>
```

```js
const scheda = document.querySelector('#scheda')
scheda.addEventListener('focusin', (evento) => console.log('dentro:', evento.target.id))
scheda.addEventListener('focusout', (evento) => {
  if (!scheda.contains(evento.relatedTarget)) console.log('uscito dal form')
})
scheda.querySelector('#nome').focus()
scheda.querySelector('#email').focus()
scheda.querySelector('#email').blur()
```

```uscita
dentro: nome
dentro: email
uscito dal form
```

## Controllare un testo prima che entri nel campo {#evento-beforeinput}
sintassi: campo.addEventListener('beforeinput', (evento) => evento.preventDefault())
cosa: `beforeinput` scatta prima della modifica ed è annullabile: `inputType` e `data` dicono che cosa sta per entrare.
cerca: beforeinput inputType data filtro cifre solo numeri blocca carattere campo
livello: medio
vedi: dom.evento-input

Controlla anche `insertFromPaste`: l’utente può incollare un testo non valido.

```html prepara
<input id="eta">
```

```js
const campo = document.querySelector('#eta')
campo.addEventListener('beforeinput', (evento) => {
  if (evento.inputType === 'insertText' && !/^\d+$/.test(evento.data)) {
    evento.preventDefault()
    console.log('rifiutato', evento.data)
  }
})
const prova = (data) => campo.dispatchEvent(new InputEvent('beforeinput', { inputType: 'insertText', data, cancelable: true }))
prova('7')
prova('a')
```

```uscita
rifiutato a
```

## Distinguere Invio da una composizione IME {#key-composizione}
sintassi: if (evento.isComposing) return
cosa: Per cinese, giapponese e coreano l’utente compone i caratteri con Invio: durante la composizione `isComposing` è `true`.
cerca: isComposing composition compositionstart compositionend IME Invio cinese giapponese coreano tastiera
livello: avanzato
vedi: dom.tastiera-keydown

Senza questo controllo un campo di ricerca invia il testo a metà composizione.

```html prepara
<input id="ricerca">
```

```js
const campo = document.querySelector('#ricerca')
campo.addEventListener('keydown', (evento) => {
  if (evento.isComposing) return console.log('composizione in corso')
  if (evento.key === 'Enter') console.log('cerco')
})
campo.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', isComposing: true }))
campo.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }))
```

```uscita
composizione in corso
cerco
```

## Reagire al ridimensionamento con un ritardo {#resize-ritardo}
sintassi: window.addEventListener('resize', funzione)
cosa: `resize` scatta decine di volte durante un trascinamento: lavora solo quando l’utente si ferma per qualche istante.
cerca: resize debounce ridimensionamento finestra ritardo clearTimeout prestazioni layout
livello: base
vedi: dom.dimensioni-finestra, dom.ricetta-debounce

Per misurare un elemento solo `ResizeObserver` è più preciso della finestra.

```js
let timer
window.addEventListener('resize', () => {
  clearTimeout(timer)
  timer = setTimeout(() => console.log('ridimensionata'), 100)
})
for (let i = 0; i < 3; i++) window.dispatchEvent(new Event('resize'))
```

```uscita
ridimensionata
```

## Reagire allo scorrimento di un elemento {#evento-scroll}
sintassi: elemento.addEventListener('scroll', funzione)
cosa: `scroll` scatta a ogni spostamento; `scrollTop` e `scrollLeft` dicono la posizione. Non risale: ascoltalo sull’elemento che scorre.
cerca: scroll scrollTop scrollLeft scorrimento posizione evento overflow barra
livello: base
vedi: dom.evento-scrollend, dom.passive

Per l’intera pagina ascolta `window` e leggi `scrollY`.

```html prepara
<div id="lista" style="height: 100px; overflow: auto"><div style="height: 500px">Lungo</div></div>
```

```js
const lista = document.querySelector('#lista')
lista.addEventListener('scroll', () => console.log('scrollTop', lista.scrollTop))
lista.scrollTop = 120
```

```uscita
scrollTop 120
```

## Sapere quando lo scorrimento è finito {#evento-scrollend}
sintassi: elemento.addEventListener('scrollend', funzione)
cosa: `scrollend` scatta una volta sola quando lo scorrimento si ferma, anche dopo uno `scrollTo` animato.
cerca: scrollend fine scorrimento smooth scrollTo animato posizione finale
livello: medio
vedi: dom.evento-scroll

Per i browser che non lo hanno controlla `'onscrollend' in window` e usa `scroll` con un timer.

```html prepara
<div id="lista" style="height: 100px; overflow: auto"><div style="height: 800px">Lungo</div></div>
```

```js
const lista = document.querySelector('#lista')
const fine = new Promise((risolvi) => lista.addEventListener('scrollend', risolvi, { once: true }))
lista.scrollTo({ top: 200, behavior: 'smooth' })
await fine
console.log('fermo a', lista.scrollTop)
```

```uscita
fermo a 200
```

## Avvisare prima di lasciare la pagina {#evento-beforeunload}
sintassi: window.addEventListener('beforeunload', (evento) => evento.preventDefault())
cosa: Se ci sono modifiche non salvate, chiama `preventDefault`: il browser mostra la sua conferma (il testo non è personalizzabile).
cerca: beforeunload lasciare pagina modifiche non salvate conferma chiusura scheda returnValue
livello: base
vedi: dom.pageshow-bfcache

Aggiungi l’ascoltatore solo quando serve: uno sempre attivo disabilita la cache avanti e indietro.

```js
let modificato = true
window.addEventListener('beforeunload', (evento) => {
  if (!modificato) return
  evento.preventDefault()
})
const evento = new Event('beforeunload', { cancelable: true })
window.dispatchEvent(evento)
console.log(evento.defaultPrevented)
```

```uscita
true
```

## Capire quando la pagina torna dalla cache {#pageshow-bfcache}
sintassi: window.addEventListener('pageshow', (evento) => evento.persisted)
cosa: Tornando indietro il browser può ripristinare la pagina intera dalla cache: `pageshow` con `persisted` vale `true` e `pagehide` è il momento di salvare.
cerca: pageshow pagehide persisted bfcache back forward cache indietro ripristino unload
livello: avanzato
vedi: dom.evento-beforeunload, dom.visibilita-pagina

`pageshow` scatta anche al primo caricamento, con `persisted` falso: per questo l’esempio stampa due righe. Evita `unload`, che esclude la pagina dalla cache.

```js
window.addEventListener('pageshow', (evento) => {
  console.log(evento.persisted ? 'dalla cache' : 'caricata da zero')
})
window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }))
```

```uscita
dalla cache
caricata da zero
```

## Aspettare che la pagina sia caricata del tutto {#evento-load}
sintassi: window.addEventListener('load', funzione)
cosa: `load` scatta dopo `DOMContentLoaded`, quando anche immagini, fogli di stile e script sono arrivati; `readyState` passa da `loading` a `interactive` e `complete`.
cerca: load readyState complete caricamento immagini risorse window onload interactive
livello: base
vedi: dom.dom-content-loaded

Per sapere quando il DOM è pronto usa `DOMContentLoaded`; `load` serve per le dimensioni delle immagini.

```js
console.log(document.readyState)
window.addEventListener('load', () => console.log('load', document.readyState))
```

```uscita
interactive
load complete
```
