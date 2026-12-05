---
argomento: media-canvas
titolo: Canvas, audio e video
intro: Disegnare sul canvas 2D, leggere i pixel, esportare immagini e controllare audio e video da JavaScript.
---

## Ottenere il contesto di disegno {#canvas-contesto}
sintassi: canvas.getContext('2d')
cosa: Il canvas è un’area di pixel: tutto il disegno passa dal contesto `2d`, che ha i metodi per rettangoli, linee, testo e immagini.
cerca: canvas getContext 2d contesto disegno width height tela pixel
livello: base
vedi: dom.canvas-rettangolo
ex: pl:javascript/js-cap13-14-async-canvas#7

`width` e `height` dell’elemento sono i pixel reali; il CSS può solo ingrandire o ridurre l’immagine.

```html prepara
<canvas id="tela" width="200" height="100"></canvas>
```

```js
const tela = document.querySelector('#tela')
const ctx = tela.getContext('2d')
console.log(tela.width, tela.height, typeof ctx.fillRect)
```

```uscita
200 100 function
```

## Disegnare un rettangolo {#canvas-rettangolo}
sintassi: ctx.fillRect(x, y, larghezza, altezza)
cosa: `fillRect` riempie, `strokeRect` disegna il contorno, `clearRect` cancella un’area; `fillStyle` e `strokeStyle` scelgono il colore.
cerca: fillRect strokeRect clearRect rettangolo colore fillStyle riempire cancellare
livello: base
vedi: dom.canvas-linea, dom.canvas-pixel

L’origine è in alto a sinistra: `y` cresce verso il basso.

```html prepara
<canvas id="tela" width="200" height="100"></canvas>
```

```js
const ctx = document.querySelector('#tela').getContext('2d', { willReadFrequently: true })
ctx.fillStyle = 'tomato'
ctx.fillRect(10, 10, 50, 30)
ctx.clearRect(20, 20, 10, 10)
console.log(ctx.getImageData(15, 15, 1, 1).data.join(','))
console.log(ctx.getImageData(25, 25, 1, 1).data[3])
```

```uscita
255,99,71,255
0
```

## Disegnare linee e figure {#canvas-linea}
sintassi: ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y); ctx.fill()
cosa: Un tracciato si costruisce con `moveTo` e `lineTo` e si colora con `stroke` (contorno) o `fill` (riempimento).
cerca: path tracciato moveTo lineTo beginPath closePath stroke fill linea triangolo poligono
livello: base
vedi: dom.canvas-cerchio

Ricomincia ogni figura con `beginPath()`: senza, i tracciati precedenti si ridisegnano.

```html prepara
<canvas id="tela" width="200" height="100"></canvas>
```

```js
const ctx = document.querySelector('#tela').getContext('2d')
ctx.beginPath()
ctx.moveTo(10, 10)
ctx.lineTo(90, 10)
ctx.lineTo(50, 60)
ctx.closePath()
ctx.fillStyle = 'seagreen'
ctx.fill()
console.log(ctx.isPointInPath(50, 20), ctx.isPointInPath(5, 50))
```

```uscita
true false
```

## Disegnare un cerchio {#canvas-cerchio}
sintassi: ctx.arc(x, y, raggio, angoloIniziale, angoloFinale)
cosa: `arc` aggiunge un arco al tracciato; per un cerchio intero gli angoli vanno da `0` a `Math.PI * 2` (in radianti).
cerca: arc cerchio ellisse arco raggio radianti PI disegnare tondo
livello: base
vedi: dom.canvas-linea
ex: pl:javascript/js-cap13-14-async-canvas#8

```html prepara
<canvas id="tela" width="200" height="100"></canvas>
```

```js
const ctx = document.querySelector('#tela').getContext('2d', { willReadFrequently: true })
ctx.beginPath()
ctx.arc(50, 50, 30, 0, Math.PI * 2)
ctx.fillStyle = 'gold'
ctx.fill()
console.log(ctx.getImageData(50, 50, 1, 1).data.join(','))
console.log(ctx.getImageData(5, 5, 1, 1).data.join(','))
```

```uscita
255,215,0,255
0,0,0,0
```

## Scrivere testo sul canvas {#canvas-testo}
sintassi: ctx.fillText(testo, x, y)
cosa: Scrive il testo con il font di `ctx.font`; `y` è la linea di base; `measureText` dà la larghezza per centrare o andare a capo.
cerca: fillText strokeText font testo measureText scrivere lettere tipografia
livello: base
vedi: dom.canvas-rettangolo

Il canvas non fa andare a capo il testo da solo: misura le parole e spezzale tu.

```html prepara
<canvas id="tela" width="200" height="100"></canvas>
```

```js
const ctx = document.querySelector('#tela').getContext('2d')
ctx.font = '20px sans-serif'
ctx.fillText('Anna', 10, 40)
const misura = ctx.measureText('Anna')
console.log(misura.width > 0, ctx.font)
```

```uscita
true 20px sans-serif
```

## Disegnare un’immagine {#canvas-immagine}
sintassi: ctx.drawImage(immagine, x, y)
cosa: Disegna un’immagine già caricata; aspetta `decode()` o l’evento `load` prima di usarla.
cerca: drawImage immagine img Image decode load disegnare foto sprite ridimensionare
livello: base
vedi: dom.canvas-esporta

Un’immagine presa da un altro sito senza CORS «sporca» il canvas: poi non puoi più leggerne i pixel.

```html prepara
<canvas id="tela" width="200" height="100"></canvas>
```

```js
const ctx = document.querySelector('#tela').getContext('2d')
const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"><rect width="20" height="20" fill="red"/></svg>'
const immagine = new Image()
immagine.src = 'data:image/svg+xml,' + encodeURIComponent(svg)
await immagine.decode()
ctx.drawImage(immagine, 10, 10)
console.log(ctx.getImageData(15, 15, 1, 1).data.join(','))
```

```uscita
255,0,0,255
```

## Leggere e cambiare i pixel {#canvas-pixel}
sintassi: ctx.getImageData(x, y, larghezza, altezza)
cosa: Restituisce i pixel come array `data` di quattro valori per pixel (rosso, verde, blu, alfa); `putImageData` li riscrive.
cerca: getImageData putImageData pixel rgba filtro negativo immagine elaborare data
livello: avanzato
vedi: dom.canvas-rettangolo

Su immagini grandi l’elaborazione blocca la pagina: spostala in un Web Worker. Con molte letture passa `willReadFrequently: true` a `getContext`.

```html prepara
<canvas id="tela" width="200" height="100"></canvas>
```

```js
const ctx = document.querySelector('#tela').getContext('2d', { willReadFrequently: true })
ctx.fillStyle = 'rgb(255, 0, 0)'
ctx.fillRect(0, 0, 10, 10)
const immagine = ctx.getImageData(0, 0, 10, 10)
for (let i = 0; i < immagine.data.length; i += 4) {
  immagine.data[i] = 255 - immagine.data[i]
  immagine.data[i + 2] = 255 - immagine.data[i + 2]
}
ctx.putImageData(immagine, 0, 0)
console.log(ctx.getImageData(5, 5, 1, 1).data.join(','))
```

```uscita
0,0,255,255
```

## Salvare il canvas come immagine {#canvas-esporta}
sintassi: canvas.toDataURL(tipo) / canvas.toBlob(funzione, tipo)
cosa: `toBlob` produce un file PNG o JPEG da scaricare o inviare; `toDataURL` dà la stessa immagine come testo.
cerca: toDataURL toBlob esportare salvare png jpeg immagine canvas download screenshot
livello: base
vedi: dom.scarica-testo, dom.object-url

`toBlob` è asincrono e non blocca la pagina: preferiscilo a `toDataURL` per immagini grandi.

```html prepara
<canvas id="tela" width="200" height="100"></canvas>
```

```js
const tela = document.querySelector('#tela')
tela.getContext('2d').fillRect(0, 0, 10, 10)
console.log(tela.toDataURL('image/png').startsWith('data:image/png;base64,'))
const blob = await new Promise((risolvi) => tela.toBlob(risolvi, 'image/png'))
console.log(blob.type, blob.size > 0)
```

```uscita
true
image/png true
```

## Spostare e ruotare il disegno {#canvas-trasforma}
sintassi: ctx.translate(x, y) / ctx.rotate(radianti) / ctx.save() / ctx.restore()
cosa: Le trasformazioni cambiano il sistema di coordinate per tutto ciò che disegni dopo; `save` e `restore` lo riportano com’era.
cerca: translate rotate scale save restore trasformazione ruotare spostare coordinate matrice
livello: avanzato
vedi: dom.canvas-rettangolo

L’angolo di `rotate` è in radianti e gira in senso orario.

```html prepara
<canvas id="tela" width="200" height="100"></canvas>
```

```js
const ctx = document.querySelector('#tela').getContext('2d')
ctx.save()
ctx.translate(50, 50)
ctx.rotate(Math.PI / 2)
ctx.fillStyle = 'blue'
ctx.fillRect(0, 0, 20, 10)
ctx.restore()
console.log(ctx.getImageData(45, 60, 1, 1).data.join(','))
console.log(ctx.getTransform().isIdentity)
```

```uscita
0,0,255,255
true
```

## Disegnare a ogni fotogramma {#canvas-animazione}
sintassi: requestAnimationFrame(disegna)
cosa: Un’animazione sul canvas cancella la tela, ridisegna la scena con le posizioni nuove e richiede il fotogramma seguente.
cerca: animazione canvas requestAnimationFrame loop gioco clearRect movimento fotogramma
livello: medio
vedi: dom.raf

Per velocità indipendenti dal dispositivo calcola lo spostamento dal tempo trascorso tra due fotogrammi.

```html prepara
<canvas id="tela" width="200" height="100"></canvas>
```

```js
const tela = document.querySelector('#tela')
const ctx = tela.getContext('2d')
let x = 0

function disegna() {
  ctx.clearRect(0, 0, tela.width, tela.height)
  ctx.fillRect(x, 20, 10, 10)
  x += 5
  if (x < 15) requestAnimationFrame(disegna)
  else console.log(`posizione finale ${x}`)
}

disegna()
```

```uscita
posizione finale 15
```

## Creare un lettore audio dal codice {#audio-crea}
sintassi: new Audio(indirizzo)
cosa: Un oggetto `Audio` è un `<audio>` senza markup: ha `volume`, `loop`, `currentTime`, `paused` e i metodi `play` e `pause`.
cerca: Audio new Audio elemento audio volume loop suono creare lettore musica
livello: base
vedi: dom.audio-riproduci

Nell’esempio il caricamento è spento con `preload = 'none'`, quindi non serve un file vero.

```js
const audio = new Audio()
audio.preload = 'none'
audio.src = '/suoni/campanello.mp3'
audio.volume = 0.5
console.log(audio.paused, audio.volume, audio.loop)
```

```uscita
true 0.5 false
```

## Riprodurre un suono {#audio-riproduci}
sintassi: await audio.play()
cosa: `play` restituisce una promessa che fallisce se il browser blocca la riproduzione automatica: avviala da un click.
cerca: play pause audio riprodurre suono autoplay NotAllowedError click gesto utente
livello: medio
prova: fermo
vedi: dom.audio-crea

Su un video con l’attributo `muted` la riproduzione automatica di solito è consentita.

```js
const audio = new Audio('/suoni/campanello.mp3')
document.querySelector('#suona').addEventListener('click', async () => {
  try {
    await audio.play()
  } catch (errore) {
    console.log(errore.name)
  }
})
```

## Controllare un elemento video {#video-controllo}
sintassi: video.playbackRate / video.currentTime / video.muted
cosa: Un `<video>` si governa da codice: velocità, posizione, volume, ciclo; `readyState` dice quanto è caricato.
cerca: video elemento playbackRate currentTime muted loop pause play controllare riproduzione
livello: medio
vedi: dom.audio-crea

`currentTime` è in secondi e si può assegnare per saltare in un punto.

```html prepara
<video id="video" muted></video>
```

```js
const video = document.querySelector('#video')
video.playbackRate = 1.5
video.loop = true
console.log(video.playbackRate, video.muted, video.paused)
console.log(video.readyState, video.duration)
```

```uscita
1.5 true true
0 NaN
```
