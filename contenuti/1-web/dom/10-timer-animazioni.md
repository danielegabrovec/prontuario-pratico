---
argomento: timer-animazioni
titolo: Timer e animazioni
intro: Eseguire codice dopo un’attesa, ripetere, animare con i fotogrammi e con la Web Animations API.
---

## Eseguire dopo un ritardo nella pagina {#timeout-imposta}
sintassi: setTimeout(funzione, millisecondi)
cosa: Chiama la funzione una volta sola dopo il tempo indicato; il codice che segue continua subito, senza aspettare.
cerca: setTimeout ritardo attesa timer dopo delay millisecondi differito
concetto: asincrono.ritardo
livello: base
vedi: dom.timeout-cancella, dom.attesa-promessa

Il tempo è un minimo, non una promessa: se la pagina è occupata la funzione parte più tardi.

```js
setTimeout(() => console.log('dopo'), 20)
console.log('prima')
```

```uscita
prima
dopo
```

## Annullare un timer della pagina {#timeout-cancella}
sintassi: clearTimeout(idTimer)
cosa: `setTimeout` restituisce un numero: passalo a `clearTimeout` per impedire che la funzione parta.
cerca: clearTimeout annullare cancellare fermare timer id debounce
livello: base
vedi: dom.timeout-imposta, dom.ricetta-debounce

```js
const timer = setTimeout(() => console.log('non arriva mai'), 20)
clearTimeout(timer)
await new Promise((risolvi) => setTimeout(risolvi, 50))
console.log('timer annullato')
```

```uscita
timer annullato
```

## Ripetere a intervalli regolari {#interval-imposta}
sintassi: setInterval(funzione, millisecondi)
cosa: Chiama la funzione ogni intervallo, finché non la fermi con `clearInterval`.
cerca: setInterval clearInterval ripetere periodico orologio polling intervallo fermare
concetto: asincrono.ripeti
livello: base
vedi: dom.timeout-imposta, dom.raf

Se la funzione impiega più dell’intervallo le chiamate si accavallano: per i controlli lenti usa un `setTimeout` che si riprogramma da solo.

```js
let giri = 0
const timer = setInterval(() => {
  giri += 1
  console.log(`giro ${giri}`)
  if (giri === 3) clearInterval(timer)
}, 10)
```

```uscita
giro 1
giro 2
giro 3
```

## Aspettare con await {#attesa-promessa}
sintassi: await new Promise((risolvi) => setTimeout(risolvi, millisecondi))
cosa: Avvolgi `setTimeout` in una promessa per fermare una funzione `async` per un po’, senza bloccare la pagina.
cerca: sleep attendi pausa delay promise await attesa async
livello: base
vedi: dom.timeout-imposta

```js
const attendi = (millisecondi) => new Promise((risolvi) => setTimeout(risolvi, millisecondi))

console.log('inizio')
await attendi(30)
console.log('dopo 30 ms')
```

```uscita
inizio
dopo 30 ms
```

## Capire l’ordine tra timer e promesse {#timeout-zero}
sintassi: setTimeout(funzione, 0) / queueMicrotask(funzione)
cosa: Prima il codice in corso, poi le promesse (microtask), infine i timer, anche con attesa zero.
cerca: event loop microtask coda ordine setTimeout 0 promise queueMicrotask esecuzione
livello: avanzato
vedi: dom.timeout-imposta

`setTimeout(…, 0)` cede il controllo al browser: serve per lasciare ridisegnare la pagina.

```js
setTimeout(() => console.log('timer'), 0)
Promise.resolve().then(() => console.log('promessa'))
queueMicrotask(() => console.log('microtask'))
console.log('codice')
```

```uscita
codice
promessa
microtask
timer
```

## Animare con requestAnimationFrame {#raf}
sintassi: requestAnimationFrame((istante) => { … })
cosa: Chiama la funzione prima del prossimo ridisegno, di solito 60 volte al secondo: per animazioni e disegno continuo.
cerca: requestAnimationFrame raf fotogramma animazione loop frame 60 fps game
livello: base
vedi: dom.raf-cancella, dom.element-animate

Per proseguire l’animazione richiama `requestAnimationFrame` dentro la funzione. A pagina nascosta il browser sospende i fotogrammi.

```js
let fotogrammi = 0

function passo(istante) {
  fotogrammi += 1
  if (fotogrammi < 3) requestAnimationFrame(passo)
  else console.log(`fotogrammi: ${fotogrammi}`)
}

requestAnimationFrame(passo)
```

```uscita
fotogrammi: 3
```

## Fermare un’animazione {#raf-cancella}
sintassi: cancelAnimationFrame(idFotogramma)
cosa: `requestAnimationFrame` restituisce un id: con `cancelAnimationFrame` il fotogramma richiesto non viene eseguito.
cerca: cancelAnimationFrame fermare annullare animazione frame stop loop
livello: medio
vedi: dom.raf

```js
const id = requestAnimationFrame(() => console.log('non arriva'))
cancelAnimationFrame(id)
await new Promise((risolvi) => setTimeout(risolvi, 50))
console.log('animazione fermata')
```

```uscita
animazione fermata
```

## Misurare il tempo trascorso {#performance-now}
sintassi: performance.now()
cosa: Restituisce i millisecondi, con decimali, da quando la pagina è partita: più preciso di `Date.now()` e non cambia se l’orologio di sistema viene corretto, quindi va bene per misurare durate.
cerca: performance now misurare tempo durata benchmark cronometro millisecondi
livello: medio
vedi: dom.raf

La durata varia a ogni esecuzione: nell’esempio si stampa solo che è un numero valido.

```js
const inizio = performance.now()
let somma = 0
for (let i = 0; i < 1000000; i++) somma += i
const durata = performance.now() - inizio
console.log(somma, durata >= 0)
```

```uscita
499999500000 true
```

## Animare un elemento con la Web Animations API {#element-animate}
sintassi: elemento.animate(fotogrammiChiave, opzioni)
cosa: Avvia un’animazione senza scrivere CSS: restituisce un oggetto `Animation`, con la promessa `finished` per sapere quando termina.
cerca: animate Web Animations API keyframes animazione WAAPI duration fill finished
livello: medio
vedi: dom.animazione-controllo, dom.raf

Con `fill: 'forwards'` l’elemento resta nello stato finale.

```html prepara
<div id="riquadro">Ciao</div>
```

```js
const riquadro = document.querySelector('#riquadro')
const animazione = riquadro.animate(
  [{ opacity: 0 }, { opacity: 1 }],
  { duration: 50, fill: 'forwards' },
)
await animazione.finished
console.log(animazione.playState, getComputedStyle(riquadro).opacity)
```

```uscita
finished 1
```

## Mettere in pausa o annullare un’animazione {#animazione-controllo}
sintassi: animazione.pause() / play() / reverse() / cancel()
cosa: L’oggetto `Animation` si controlla come un lettore: pausa, ripresa, inversione, velocità (`playbackRate`) e posizione (`currentTime`).
cerca: pause play reverse cancel playbackRate currentTime playState controllare animazione
livello: avanzato
vedi: dom.element-animate

```html prepara
<div id="riquadro">Ciao</div>
```

```js
const riquadro = document.querySelector('#riquadro')
const animazione = riquadro.animate(
  [{ transform: 'translateX(0)' }, { transform: 'translateX(100px)' }],
  { duration: 1000 },
)
animazione.pause()
animazione.currentTime = 500
console.log(animazione.playState, animazione.currentTime)
animazione.cancel()
console.log(animazione.playState)
```

```uscita
paused 500
idle
```
