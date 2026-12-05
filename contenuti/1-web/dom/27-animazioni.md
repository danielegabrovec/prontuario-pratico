---
argomento: animazioni
titolo: Animazioni da JavaScript
intro: Opzioni di element.animate, eventi delle animazioni CSS, cicli con requestAnimationFrame, View Transitions e la tecnica FLIP.
---

## Scegliere durata, ritardo e ripetizioni {#animate-opzioni}
sintassi: elemento.animate(fotogrammi, { duration, delay, iterations, direction, easing, fill })
cosa: Il secondo argomento di `animate` imposta durata, ritardo, numero di ripetizioni (`Infinity` per sempre), direzione, curva e che cosa fare prima e dopo.
cerca: animate opzioni duration delay iterations direction alternate easing fill getTiming WAAPI
livello: base
vedi: dom.element-animate, dom.animazione-controllo

`getTiming()` rilegge le opzioni; `getComputedTiming().endTime` dà la durata totale in millisecondi.

```html prepara
<div id="riquadro">Ciao</div>
```

```js
const riquadro = document.querySelector('#riquadro')
const animazione = riquadro.animate([{ opacity: 0 }, { opacity: 1 }], {
  duration: 300, delay: 100, iterations: 2, direction: 'alternate', easing: 'ease-out', fill: 'both',
})
const tempi = animazione.effect.getTiming()
console.log(tempi.duration, tempi.iterations, tempi.direction, tempi.easing)
console.log(animazione.effect.getComputedTiming().endTime)
animazione.cancel()
```

```uscita
300 2 alternate ease-out
700
```

## Descrivere i fotogrammi chiave {#animate-keyframe}
sintassi: elemento.animate([{ proprietà, offset }, …]) / elemento.animate({ proprietà: [da, a] })
cosa: I fotogrammi sono un elenco di oggetti con `offset` da 0 a 1 oppure un oggetto con un elenco di valori per ogni proprietà.
cerca: keyframes offset fotogrammi chiave composite animate transform opacity sintassi oggetto array
concetto: web.animazione-keyframes
livello: base
vedi: dom.element-animate, dom.animate-opzioni

Con l’elenco puoi dare a ogni fotogramma una sua curva (`easing`).

```html prepara
<div id="riquadro">Ciao</div>
```

```js
const riquadro = document.querySelector('#riquadro')
const pulsa = riquadro.animate([
  { transform: 'scale(1)', offset: 0 },
  { transform: 'scale(1.2)', offset: 0.3, easing: 'ease-in' },
  { transform: 'scale(1)', offset: 1 },
], 200)
console.log(pulsa.effect.getKeyframes().map((fotogramma) => fotogramma.offset))
const entra = riquadro.animate({ opacity: [0, 1], transform: ['translateY(10px)', 'none'] }, 200)
console.log(entra.effect.getKeyframes().length)
```

```uscita
[0,0.3,1]
2
```

## Far sparire un elemento e poi rimuoverlo {#animate-rimuovi}
sintassi: await elemento.animate(…).finished; elemento.remove()
cosa: Rimuovere subito un elemento taglia l’animazione di uscita: aspetta `finished` e poi chiama `remove()`.
cerca: dissolvenza uscita fade out rimuovere elemento animazione finished remove notifica
livello: base
vedi: dom.element-animate, dom.remove

```html prepara
<div id="avviso">Contatto salvato</div>
```

```js
const avviso = document.querySelector('#avviso')
const uscita = avviso.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 100, easing: 'ease-out' })
await uscita.finished
avviso.remove()
console.log(document.querySelector('#avviso'))
```

```uscita
null
```

## Animare più elementi in sequenza o insieme {#animate-sequenza}
sintassi: await a.finished; await Promise.all([b.finished, c.finished])
cosa: `finished` è una promessa: con `await` le animazioni partono una dopo l’altra, con `Promise.all` partono insieme.
cerca: sequenza animazioni await finished Promise.all stagger una dopo l’altra insieme orchestrare
livello: base
vedi: dom.animate-rimuovi

```html prepara
<p id="uno">Uno</p>
<p id="due">Due</p>
<p id="tre">Tre</p>
```

```js
const compari = (elemento) => elemento.animate([{ opacity: 0 }, { opacity: 1 }], 60).finished
const [uno, due, tre] = ['#uno', '#due', '#tre'].map((id) => document.querySelector(id))
await compari(uno)
console.log('uno finito')
await Promise.all([compari(due), compari(tre)])
console.log('due e tre finiti')
```

```uscita
uno finito
due e tre finiti
```

## Elencare e fermare le animazioni in corso {#get-animations}
sintassi: elemento.getAnimations() / document.getAnimations()
cosa: Restituisce gli oggetti `Animation` attivi, anche quelli nati da regole CSS (`animation`, `transition`): puoi metterli in pausa uno per uno.
cerca: getAnimations animazioni attive CSSAnimation animationName pausa tutte fermare transition
livello: medio
vedi: dom.animazione-controllo

Utile per un pulsante «riduci le animazioni» o per aspettare la fine di tutto con `Promise.all(…finished)`.

```html prepara
<div id="pallina">o</div>
```

```css prepara
@keyframes salta { to { transform: translateY(-10px); } }
#pallina { animation: salta 1s infinite alternate; }
```

```js
const animazioni = document.getAnimations()
console.log(animazioni.length, animazioni[0].animationName, animazioni[0].effect.target.id)
for (const animazione of animazioni) animazione.pause()
console.log(animazioni[0].playState)
```

```uscita
1 salta pallina
paused
```

## Sapere quando un’animazione CSS inizia e finisce {#animationend}
sintassi: elemento.addEventListener('animationend', (evento) => evento.animationName)
cosa: Le animazioni CSS lanciano `animationstart`, `animationiteration`, `animationend` e `animationcancel`; `animationName` dice quale.
cerca: animationend animationstart animationiteration animationName elapsedTime keyframes css evento fine animazione
livello: base
vedi: dom.transitionend

Gli eventi risalgono: con più animazioni sullo stesso elemento controlla `animationName`.

```html prepara
<div id="scheda">Scheda</div>
```

```css prepara
@keyframes appari { from { opacity: 0; } }
.appare { animation: appari 50ms; }
```

```js
const scheda = document.querySelector('#scheda')
scheda.addEventListener('animationstart', (evento) => console.log('inizio', evento.animationName))
scheda.addEventListener('animationend', (evento) => {
  console.log('fine', evento.animationName, evento.elapsedTime)
})
scheda.classList.add('appare')
```

```uscita
inizio appari
fine appari 0.05
```

## Sapere quando una transizione CSS è finita {#transitionend}
sintassi: elemento.addEventListener('transitionend', (evento) => evento.propertyName)
cosa: Scatta una volta per ogni proprietà che ha finito di transire; `propertyName` dice quale. Non scatta se la proprietà non cambia davvero.
cerca: transitionend transition css propertyName evento fine transizione classe opacity reflow
livello: base
vedi: dom.animationend

Per far partire una transizione su un elemento appena creato leggi uno stile (per esempio `getComputedStyle(el).opacity`) prima di cambiare la classe.

```html prepara
<div id="luce">Luce</div>
```

```css prepara
#luce { opacity: 0.2; transition: opacity 60ms; }
#luce.accesa { opacity: 1; }
```

```js
const luce = document.querySelector('#luce')
luce.addEventListener('transitionend', (evento) => {
  console.log('fine', evento.propertyName, evento.elapsedTime)
})
getComputedStyle(luce).opacity
luce.classList.add('accesa')
```

```uscita
fine opacity 0.06
```

## Riavviare un’animazione CSS {#animazione-riavvia}
sintassi: elemento.classList.remove(classe); void elemento.offsetWidth; elemento.classList.add(classe)
cosa: Aggiungere di nuovo la stessa classe non fa ripartire l’animazione: togli la classe, forza il ricalcolo leggendo `offsetWidth` e rimettila.
cerca: riavviare animazione css restart classe offsetWidth reflow ripetere lampeggio animationstart
livello: medio
vedi: dom.animationend, dom.layout-thrashing

Alternativa moderna: `elemento.getAnimations()[0].cancel()` seguito da `play()`.

```html prepara
<button id="invia">Invia</button>
```

```css prepara
@keyframes lampeggia { 50% { opacity: 0.3; } }
.lampeggia { animation: lampeggia 80ms; }
```

```js
const invia = document.querySelector('#invia')
let avvii = 0
invia.addEventListener('animationstart', () => { avvii += 1 })
function lampeggia() {
  invia.classList.remove('lampeggia')
  void invia.offsetWidth
  invia.classList.add('lampeggia')
}
lampeggia()
await new Promise((risolvi) => setTimeout(risolvi, 30))
lampeggia()
await new Promise((risolvi) => setTimeout(risolvi, 200))
console.log('avvii:', avvii)
```

```uscita
avvii: 2
```

## Animare con il tempo reale e non con i fotogrammi {#raf-timestamp}
sintassi: requestAnimationFrame((istante) => { … istante - ultimo … })
cosa: La funzione riceve l’istante in millisecondi: sposta l’oggetto in base al tempo trascorso e la velocità resta uguale a 60, 120 o 144 Hz.
cerca: requestAnimationFrame timestamp delta time velocità pixel al secondo gioco loop frame rate
livello: medio
vedi: dom.raf

Con un incremento fisso per fotogramma l’animazione va più veloce sui monitor a 144 Hz.

```js
let x = 0
let ultimo = null
const inizio = performance.now()
await new Promise((risolvi) => {
  const passo = (istante) => {
    if (ultimo !== null) x += (100 * (istante - ultimo)) / 1000
    ultimo = istante
    if (istante - inizio < 300) requestAnimationFrame(passo)
    else risolvi()
  }
  requestAnimationFrame(passo)
})
console.log('circa 30 pixel:', x > 15 && x < 40)
```

```uscita
circa 30 pixel: true
```

## Animare un numero con una curva {#raf-easing}
sintassi: valore = da + (a - da) * curva(t)
cosa: Calcola `t` da 0 a 1 in base al tempo e applica una curva: `1 - (1 - t) ** 3` rallenta verso la fine. Restituisci una promessa per usare `await`.
cerca: animare numero contatore easing ease-out requestAnimationFrame interpolazione promessa conteggio
livello: base
vedi: dom.raf-timestamp

```js
function anima(da, a, durata, aggiorna) {
  return new Promise((risolvi) => {
    const inizio = performance.now()
    const passo = (adesso) => {
      const t = Math.min(Math.max((adesso - inizio) / durata, 0), 1)
      aggiorna(da + (a - da) * (1 - (1 - t) ** 3))
      if (t < 1) requestAnimationFrame(passo)
      else risolvi()
    }
    requestAnimationFrame(passo)
  })
}
let valore = 0
await anima(0, 100, 100, (v) => { valore = Math.round(v) })
console.log(valore)
```

```uscita
100
```

## Fermare e riavviare un ciclo di animazione {#raf-pausa-riprendi}
sintassi: id = requestAnimationFrame(ciclo); cancelAnimationFrame(id)
cosa: Tieni l’id del fotogramma richiesto: `cancelAnimationFrame` ferma il ciclo e riavviarlo è un nuovo `requestAnimationFrame`.
cerca: pausa riprendi loop requestAnimationFrame cancelAnimationFrame gioco ciclo fermare avviare
livello: medio
vedi: dom.raf-cancella, dom.visibilita-pagina

Fermalo anche a `visibilitychange` quando la scheda è nascosta, per non sprecare batteria.

```js
let id = null
let fotogrammi = 0
function ciclo() {
  fotogrammi += 1
  id = requestAnimationFrame(ciclo)
}
const avvia = () => { if (id === null) id = requestAnimationFrame(ciclo) }
const ferma = () => { cancelAnimationFrame(id); id = null }
const attendi = () => new Promise((risolvi) => setTimeout(risolvi, 100))
avvia()
await attendi()
ferma()
const fermi = fotogrammi
await attendi()
console.log(fotogrammi === fermi, fermi > 0)
```

```uscita
true true
```

## Animare il passaggio tra due stati della pagina {#view-transition}
sintassi: document.startViewTransition(() => { aggiorna il DOM })
cosa: Il browser fotografa la pagina, esegue la funzione che cambia il DOM e anima dalla vecchia alla nuova immagine con una dissolvenza.
cerca: startViewTransition view transition animare cambio pagina vista dissolvenza updateCallbackDone finished
concetto: web.transizione
livello: medio
vedi: dom.element-animate, dom.app-view-transition

Dai a un elemento `view-transition-name` per fargli seguire una traiettoria propria. Dove l’API manca chiama direttamente la funzione.

```html prepara
<h1 id="titolo">Elenco</h1>
```

```js
const titolo = document.querySelector('#titolo')
const aggiorna = () => { titolo.textContent = 'Dettaglio' }
const transizione = document.startViewTransition ? document.startViewTransition(aggiorna) : null
if (transizione) await transizione.updateCallbackDone
else aggiorna()
console.log(titolo.textContent)
```

```uscita
Dettaglio
```

## Animare lo spostamento di un elemento con FLIP {#flip}
sintassi: primo = rect; cambia il DOM; ultimo = rect; animate da (primo - ultimo) a none
cosa: Misura la posizione prima e dopo il cambio, poi anima con `transform` dalla differenza a zero: lo spostamento sembra continuo anche se il DOM è cambiato di colpo.
cerca: FLIP First Last Invert Play spostamento riordino lista animazione getBoundingClientRect transform
livello: avanzato
vedi: dom.animate-sequenza, dom.append

```html prepara
<ul id="elenco" style="margin: 0; padding: 0; list-style: none">
  <li style="height: 30px">Anna</li>
  <li style="height: 30px">Marco</li>
  <li style="height: 30px">Giulia</li>
</ul>
```

```js
const elenco = document.querySelector('#elenco')
const anna = elenco.firstElementChild
const prima = anna.getBoundingClientRect().top
elenco.append(anna)
const dopo = anna.getBoundingClientRect().top
const spostamento = anna.animate([{ transform: `translateY(${prima - dopo}px)` }, { transform: 'none' }], 150)
console.log(prima - dopo)
await spostamento.finished
```

```uscita
-60
```

## Legare un’animazione allo scorrimento {#scroll-timeline}
sintassi: elemento.animate(fotogrammi, { timeline: new ScrollTimeline({ source }) })
cosa: Invece del tempo, l’avanzamento dell’animazione segue la posizione di scorrimento di un contenitore: per barre di avanzamento e effetti parallasse.
cerca: ScrollTimeline scroll driven animation scorrimento barra avanzamento parallasse timeline animate
livello: avanzato
vedi: dom.evento-scroll

Con il CSS puoi ottenere lo stesso con `animation-timeline: scroll()`. `ScrollTimeline` non c’è in tutti i browser: controlla `'ScrollTimeline' in window`.

```html prepara
<div id="pagina" style="height: 100px; overflow: auto"><div style="height: 600px">Lungo</div></div>
<div id="barra" style="height: 4px; background: blue; transform-origin: left"></div>
```

```js
const pagina = document.querySelector('#pagina')
const barra = document.querySelector('#barra')
const animazione = barra.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], {
  timeline: new ScrollTimeline({ source: pagina }),
  fill: 'both',
})
console.log(animazione.timeline instanceof ScrollTimeline, animazione.timeline.axis)
```

```uscita
true block
```

## Fissare lo stato finale di un’animazione {#animate-commit}
sintassi: animazione.commitStyles(); animazione.cancel()
cosa: `fill: 'forwards'` lascia l’animazione attiva per sempre; `commitStyles` copia lo stato finale nell’attributo `style` e poi puoi annullarla.
cerca: commitStyles fill forwards stato finale animazione cancel stile inline persistere WAAPI
livello: medio
vedi: dom.element-animate

```html prepara
<div id="riquadro">Ciao</div>
```

```js
const riquadro = document.querySelector('#riquadro')
const animazione = riquadro.animate([{ opacity: 0.2 }, { opacity: 0.8 }], { duration: 50, fill: 'forwards' })
await animazione.finished
animazione.commitStyles()
animazione.cancel()
console.log(riquadro.style.opacity)
```

```uscita
0.8
```

## Aprire un blocco animando l’altezza {#animate-altezza}
sintassi: blocco.animate([{ height: '0px' }, { height: `${blocco.scrollHeight}px` }], durata)
cosa: L’altezza da `0` ad `auto` non si anima in CSS: misura `scrollHeight` e usa quel valore come fotogramma finale.
cerca: altezza auto animare height scrollHeight accordion apri chiudi collasso espandi
livello: medio
vedi: dom.animate-opzioni, dom.details-apri-tutti

Con `overflow: hidden` sul blocco il contenuto non esce durante l’animazione.

```html prepara
<div id="blocco" style="overflow: hidden"><div style="height: 60px">Dettagli</div></div>
```

```js
const blocco = document.querySelector('#blocco')
const apri = blocco.animate([{ height: '0px' }, { height: `${blocco.scrollHeight}px` }], { duration: 100 })
console.log(apri.effect.getKeyframes()[1].height)
await apri.finished
```

```uscita
60px
```
