---
argomento: avvio
titolo: Avvio e scena minima
intro: Installare Three.js, importare le classi e mettere insieme scena, camera e renderer.
---

## Installare Three.js {#installa}
sintassi: npm install three
cosa: Aggiunge la libreria al progetto; con un bundler come Vite si importa poi da `'three'`.
cerca: npm pacchetto installazione package.json vite bundler dipendenza yarn pnpm
livello: base
prova: fermo
vedi: threejs.importa-three, threejs.import-map

Per TypeScript aggiungi anche i tipi con `npm install -D @types/three`: tieni le due versioni allineate.

```bash
npm install three
```

## Usare Three.js senza npm {#import-map}
sintassi: <script type="importmap">{ "imports": { "three": url } }</script>
cosa: Una import map dice al browser dove trovare `'three'` e `'three/addons/'`: niente bundler, serve solo una pagina HTML.
cerca: cdn importmap jsdelivr senza build modulo browser Failed to resolve module specifier
livello: base
prova: doc
vedi: threejs.installa, threejs.importa-addons

L’import map deve stare prima di ogni `<script type="module">` che usa quei nomi.

```html
<script type="importmap">
{
  "imports": {
    "three": "https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js",
    "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/"
  }
}
</script>
<script type="module">
  import { Scene } from 'three'
  console.log(new Scene().type)
</script>
```

## Importare le classi {#importa-three}
sintassi: import { Scene, Mesh } from 'three'
cosa: Importa solo le classi che usi, oppure tutto in un unico oggetto con `import * as THREE from 'three'`.
cerca: import named namespace THREE REVISION versione modulo es Multiple instances of Three.js
livello: base
prova: esegui
vedi: threejs.importa-addons, js.import-namespace

Con i nomi singoli il bundler elimina il codice che non usi.

```js
import * as THREE from 'three'
import { Scene, Mesh } from 'three'

console.log(THREE.REVISION, typeof Scene, typeof Mesh)
```

```uscita
187 function function
```

## Importare gli addons {#importa-addons}
sintassi: import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
cosa: Controlli, caricatori e utilità extra stanno in `three/addons/…`; l’estensione `.js` nel percorso è obbligatoria.
cerca: addons examples jsm OrbitControls GLTFLoader import percorso estensione
livello: base
prova: esegui
vedi: threejs.import-map, threejs.orbit-base, threejs.gltf-carica

Il vecchio percorso `three/examples/jsm/…` funziona ancora, ma `three/addons/…` è quello da usare.

```js
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

console.log(typeof OrbitControls, typeof GLTFLoader)
```

```uscita
function function
```

## Creare la scena {#scena}
sintassi: new Scene()
cosa: La scena è il contenitore di tutto ciò che si disegna: mesh, luci, gruppi. `background` ne imposta lo sfondo.
cerca: Scene background sfondo colore contenitore add children radice grafo
livello: base
prova: esegui
vedi: threejs.camera-prospettica, threejs.renderer

```js
import { Scene, Color } from 'three'

const scena = new Scene()
scena.background = new Color('#202030')
console.log(scena.type, scena.children.length)
console.log(scena.background.getHexString())
```

```uscita
Scene 0
202030
```

## Creare la camera prospettica {#camera-prospettica}
sintassi: new PerspectiveCamera(campo, rapporto, vicino, lontano)
cosa: La camera con la prospettiva dell’occhio: angolo di campo in gradi, rapporto larghezza/altezza e i piani di taglio vicino e lontano.
cerca: PerspectiveCamera fov aspect near far lookAt punto di vista inquadratura
livello: base
prova: esegui
vedi: threejs.camera-ortografica, threejs.resize-finestra

Ciò che sta oltre `lontano` o prima di `vicino` non viene disegnato. Se cambi `aspect` o `fov` dopo la creazione chiama `camera.updateProjectionMatrix()`.

```js
import { PerspectiveCamera } from 'three'

const camera = new PerspectiveCamera(60, 16 / 9, 0.1, 100)
camera.position.set(0, 2, 5)
camera.lookAt(0, 0, 0)
console.log(camera.fov, camera.aspect.toFixed(2), camera.position.z)
```

```uscita
60 1.78 5
```

## Creare la camera ortografica {#camera-ortografica}
sintassi: new OrthographicCamera(sinistra, destra, alto, basso, vicino, lontano)
cosa: Una camera senza prospettiva: gli oggetti hanno la stessa dimensione a qualsiasi distanza. Serve per giochi 2D, mappe e disegni tecnici.
cerca: OrthographicCamera isometrica 2D senza prospettiva left right top bottom
livello: medio
prova: esegui
vedi: threejs.camera-prospettica

```js
import { OrthographicCamera } from 'three'

const camera = new OrthographicCamera(-4, 4, 3, -3, 0.1, 100)
camera.position.z = 10
console.log(camera.left, camera.right, camera.top, camera.bottom)
```

```uscita
-4 4 3 -3
```

## Creare il renderer {#renderer}
sintassi: new WebGLRenderer({ antialias: true })
cosa: Il renderer disegna la scena su un canvas. Imposta la dimensione e la densità di pixel e aggiungi `renderer.domElement` alla pagina.
cerca: WebGLRenderer setSize setPixelRatio appendChild domElement canvas antialias devicePixelRatio
livello: base
vedi: threejs.renderer-canvas, threejs.render, threejs.pixel-ratio

`setSize` imposta anche lo stile del canvas; passa `false` come terzo argomento se la dimensione la decide il CSS.

```js
import { WebGLRenderer } from 'three'

const renderer = new WebGLRenderer({ antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.setPixelRatio(window.devicePixelRatio)
document.body.appendChild(renderer.domElement)
```

## Disegnare su un canvas già nella pagina {#renderer-canvas}
sintassi: new WebGLRenderer({ canvas })
cosa: Passa un `<canvas>` esistente al renderer: così la posizione e la dimensione le decidono l’HTML e il CSS.
cerca: canvas esistente querySelector contenitore parametro canvas incorporare
livello: medio
vedi: threejs.renderer

Il renderer non crea un secondo canvas: usa quello che gli dai.

```html prepara
<canvas id="scena"></canvas>
```

```js
import { WebGLRenderer } from 'three'

const canvas = document.querySelector('canvas')
const renderer = new WebGLRenderer({ canvas, antialias: true })
renderer.setSize(canvas.clientWidth, canvas.clientHeight, false)
```

## Disegnare la scena {#render}
sintassi: renderer.render(scena, camera)
cosa: Produce un fotogramma: il renderer guarda la scena con la camera e dipinge il risultato sul canvas.
cerca: render fotogramma frame disegnare scena camera una volta immagine statica
livello: base
vedi: threejs.loop-animazione, threejs.renderer

Per una scena che non si muove lo chiami una volta, e di nuovo solo quando qualcosa cambia.

```js
import { Scene, PerspectiveCamera, WebGLRenderer, Mesh, BoxGeometry, MeshNormalMaterial } from 'three'

const scena = new Scene()
const camera = new PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100)
camera.position.z = 3
const renderer = new WebGLRenderer()
renderer.setSize(window.innerWidth, window.innerHeight)
document.body.appendChild(renderer.domElement)
scena.add(new Mesh(new BoxGeometry(), new MeshNormalMaterial()))
renderer.render(scena, camera)
```
