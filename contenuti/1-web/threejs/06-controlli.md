---
argomento: controlli
titolo: Controlli della camera
intro: Orbitare, ingrandire e spostare la vista con il mouse o il tocco, usando OrbitControls.
---

## Orbitare con il mouse {#orbit-base}
sintassi: new OrbitControls(camera, renderer.domElement)
cosa: Trascinando ruoti la camera attorno a un punto, con la rotellina ingrandisci, con il tasto destro sposti. Funziona anche al tocco.
cerca: OrbitControls orbita mouse ruotare camera zoom pan rotellina trascinare controlli addons
livello: base
vedi: threejs.orbit-damping, threejs.orbit-limiti, threejs.ricetta-orbita

Crea i controlli dopo camera e renderer. Il controllo muove la camera: non assegnare più `camera.position` a mano.

```js
import { PerspectiveCamera, WebGLRenderer } from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

const camera = new PerspectiveCamera(60, 1, 0.1, 100)
camera.position.set(3, 3, 5)
const renderer = new WebGLRenderer()
document.body.appendChild(renderer.domElement)

const controlli = new OrbitControls(camera, renderer.domElement)
```

## Rendere il movimento morbido {#orbit-damping}
sintassi: controlli.enableDamping = true; controlli.update()
cosa: Con il damping la camera continua a scorrere un attimo dopo il rilascio, come se avesse inerzia. Devi chiamare `controlli.update()` a ogni fotogramma.
cerca: enableDamping dampingFactor inerzia morbido fluido update smorzamento OrbitControls scatta
livello: base
vedi: threejs.orbit-base, threejs.loop-animazione

Senza `update()` nel ciclo il damping non fa nulla. `dampingFactor` va da 0 a 1: più è piccolo, più scivola.

```js
import { Scene, PerspectiveCamera, WebGLRenderer } from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

const scena = new Scene()
const camera = new PerspectiveCamera(60, 1, 0.1, 100)
const renderer = new WebGLRenderer()
const controlli = new OrbitControls(camera, renderer.domElement)
controlli.enableDamping = true
controlli.dampingFactor = 0.05

renderer.setAnimationLoop(() => {
  controlli.update()
  renderer.render(scena, camera)
})
```

## Limitare zoom e angoli {#orbit-limiti}
sintassi: controlli.minDistance = 2; controlli.maxPolarAngle = Math.PI / 2
cosa: `minDistance` e `maxDistance` fissano quanto ci si avvicina; `minPolarAngle` e `maxPolarAngle` limitano l’inclinazione verticale.
cerca: minDistance maxDistance maxPolarAngle minPolarAngle limiti sotto il suolo bloccare zoom angolo
livello: medio
vedi: threejs.orbit-base

Con `maxPolarAngle = Math.PI / 2` la camera non scende sotto l’orizzonte: utile con un suolo.

```js
import { PerspectiveCamera, WebGLRenderer } from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

const camera = new PerspectiveCamera()
const renderer = new WebGLRenderer()
const controlli = new OrbitControls(camera, renderer.domElement)
controlli.minDistance = 2
controlli.maxDistance = 12
controlli.maxPolarAngle = Math.PI / 2
```

## Scegliere il punto da guardare {#orbit-target}
sintassi: controlli.target.set(x, y, z); controlli.update()
cosa: La camera ruota attorno a `target`, che parte nell’origine. Spostalo al centro dell’oggetto da mostrare e richiama `update()`.
cerca: target centro orbita punto guardato OrbitControls lookAt oggetto centrare pivot
livello: base
vedi: threejs.orbit-base

Cambiare solo `camera.lookAt` non è sufficiente: il controllo riporta la camera sul suo target.

```js
import { PerspectiveCamera, WebGLRenderer } from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

const camera = new PerspectiveCamera()
const renderer = new WebGLRenderer()
const controlli = new OrbitControls(camera, renderer.domElement)
controlli.target.set(0, 1.5, 0)
controlli.update()
```

## Far ruotare la scena da sola {#orbit-auto}
sintassi: controlli.autoRotate = true; controlli.autoRotateSpeed = 2
cosa: La camera gira lentamente attorno al target: perfetta per mostrare un prodotto. Funziona se chiami `update()` a ogni fotogramma.
cerca: autoRotate autoRotateSpeed rotazione automatica vetrina presentazione prodotto giro continuo
livello: medio
vedi: threejs.orbit-damping

La velocità predefinita è 2: un giro in circa 30 secondi.

```js
import { PerspectiveCamera, WebGLRenderer } from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

const camera = new PerspectiveCamera()
const renderer = new WebGLRenderer()
const controlli = new OrbitControls(camera, renderer.domElement)
controlli.autoRotate = true
controlli.autoRotateSpeed = 1
```

## Disattivare zoom, spostamento o rotazione {#orbit-disattiva}
sintassi: controlli.enableZoom = false
cosa: Tre interruttori: `enableZoom`, `enablePan` e `enableRotate`. Mettili a `false` per togliere un gesto, per esempio lo zoom con la rotellina.
cerca: enableZoom enablePan enableRotate disattivare bloccare rotellina scroll pagina scorrimento
livello: medio
vedi: threejs.orbit-limiti

Se la scena sta dentro una pagina che scorre, togliere lo zoom lascia alla rotellina il suo compito normale.

```js
import { PerspectiveCamera, WebGLRenderer } from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

const camera = new PerspectiveCamera()
const renderer = new WebGLRenderer()
const controlli = new OrbitControls(camera, renderer.domElement)
controlli.enableZoom = false
controlli.enablePan = false
```
