---
argomento: ricette
titolo: Ricette pronte
intro: Le scene 3D che si cercano più spesso, complete e da copiare.
---

## Un cubo che ruota {#ricetta-cubo-ruota}
tipo: ricetta
cosa: La scena minima di Three.js: scena, camera, renderer, un cubo e un ciclo che lo fa girare a velocità costante.
cerca: hello world primo esempio cubo rotante spinning cube setAnimationLoop Timer iniziare
livello: base
vedi: threejs.scena, threejs.renderer, threejs.loop-animazione, dom.raf

### 1. Scena, camera e renderer
cosa: Tre oggetti indispensabili: la scena contiene, la camera guarda, il renderer disegna sul canvas.

```js
const scena = new Scene()
const camera = new PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100)
camera.position.z = 3
const renderer = new WebGLRenderer({ antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
document.body.appendChild(renderer.domElement)
```

### 2. Il cubo
cosa: Una mesh unisce la forma (`BoxGeometry`) e l’aspetto (`MeshNormalMaterial`, che colora ogni faccia in base alla sua direzione).

```js
const cubo = new Mesh(new BoxGeometry(1, 1, 1), new MeshNormalMaterial())
scena.add(cubo)
```

### 3. Il ciclo di animazione
cosa: A ogni fotogramma si misura il `delta`, si ruota il cubo in proporzione e si disegna.

```js
renderer.setAnimationLoop((tempo) => {
  timer.update(tempo)
  cubo.rotation.y += timer.getDelta()
  renderer.render(scena, camera)
})
```

### Completo

```js
import { Scene, PerspectiveCamera, WebGLRenderer, Mesh, BoxGeometry, MeshNormalMaterial, Timer } from 'three'

const scena = new Scene()
const camera = new PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100)
camera.position.z = 3

const renderer = new WebGLRenderer({ antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
document.body.appendChild(renderer.domElement)

const cubo = new Mesh(new BoxGeometry(1, 1, 1), new MeshNormalMaterial())
scena.add(cubo)

const timer = new Timer()
renderer.setAnimationLoop((tempo) => {
  timer.update(tempo)
  const delta = timer.getDelta()
  cubo.rotation.x += delta * 0.6
  cubo.rotation.y += delta
  renderer.render(scena, camera)
})
```

## Una scena con luce e ombra {#ricetta-luce-ombra}
tipo: ricetta
cosa: Un suolo, due oggetti, il sole e una luce di cielo: le ombre morbide si vedono per terra.
cerca: ombre shadow luce direzionale suolo castShadow receiveShadow scena illuminata sole
livello: medio
vedi: threejs.luce-direzionale, threejs.ombre-oggetti, threejs.ombre-qualita

### 1. Accendere le ombre nel renderer
cosa: Le ombre sono spente di default. Il tipo `PCFShadowMap` dà bordi morbidi.

```js
renderer.shadowMap.enabled = true
renderer.shadowMap.type = PCFShadowMap
```

### 2. Il sole che proietta
cosa: La luce direzionale proietta ombre se `castShadow` è attivo; la camera d’ombra deve coprire la zona che ti interessa.

```js
sole.castShadow = true
sole.shadow.mapSize.set(2048, 2048)
sole.shadow.camera.left = -6
sole.shadow.camera.updateProjectionMatrix()
```

### 3. Chi proietta e chi riceve
cosa: Gli oggetti fanno ombra con `castShadow`, il suolo la mostra con `receiveShadow`.

```js
cubo.castShadow = true
suolo.receiveShadow = true
```

### Completo

```js
import {
  Scene, PerspectiveCamera, WebGLRenderer, Mesh, BoxGeometry, SphereGeometry, PlaneGeometry,
  MeshStandardMaterial, DirectionalLight, HemisphereLight, PCFShadowMap, Color,
} from 'three'

const scena = new Scene()
scena.background = new Color('#1b2230')

const camera = new PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100)
camera.position.set(4, 4, 7)
camera.lookAt(0, 0.5, 0)

const renderer = new WebGLRenderer({ antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.shadowMap.enabled = true
renderer.shadowMap.type = PCFShadowMap
document.body.appendChild(renderer.domElement)

const suolo = new Mesh(new PlaneGeometry(20, 20), new MeshStandardMaterial({ color: 0x889988 }))
suolo.rotation.x = -Math.PI / 2
suolo.receiveShadow = true

const cubo = new Mesh(new BoxGeometry(), new MeshStandardMaterial({ color: 'tomato' }))
cubo.position.set(-1.2, 0.5, 0)
cubo.castShadow = true

const sfera = new Mesh(new SphereGeometry(0.6, 32, 16), new MeshStandardMaterial({ color: 'gold', roughness: 0.3 }))
sfera.position.set(1.2, 0.6, 0)
sfera.castShadow = true

const sole = new DirectionalLight(0xffffff, 3)
sole.position.set(5, 8, 4)
sole.castShadow = true
sole.shadow.mapSize.set(2048, 2048)
sole.shadow.camera.left = -6
sole.shadow.camera.right = 6
sole.shadow.camera.top = 6
sole.shadow.camera.bottom = -6
sole.shadow.camera.updateProjectionMatrix()

scena.add(suolo, cubo, sfera, sole, new HemisphereLight(0xbfd8ff, 0x445544, 0.6))
renderer.render(scena, camera)
```

## Visualizzare un modello glTF con i controlli {#ricetta-carica-modello}
tipo: ricetta
cosa: Carica un file `.glb`, lo porta a una misura comoda, lo mette al centro e lo fa girare con il mouse.
cerca: glb gltf modello 3D caricare GLTFLoader OrbitControls centrare visualizzatore viewer
livello: medio
vedi: threejs.gltf-async, threejs.gltf-centra-scala, threejs.orbit-damping

### 1. Luci per il materiale
cosa: I materiali dei glTF sono fisici: senza luci il modello appare nero.

```js
scena.add(new HemisphereLight(0xffffff, 0x445566, 1.2))
scena.add(sole)
```

### 2. Caricare e sistemare
cosa: `loadAsync` aspetta il file. Poi il modello si scala e si centra, e va aggiunto alla scena.

```js
const gltf = await new GLTFLoader().loadAsync('modello.glb')
centraEScala(gltf.scene, 2)
scena.add(gltf.scene)
```

### 3. Girare attorno al modello
cosa: `OrbitControls` con il damping: serve `update()` a ogni fotogramma.

```js
const controlli = new OrbitControls(camera, renderer.domElement)
controlli.enableDamping = true
```

### Completo

```js
import {
  Scene, PerspectiveCamera, WebGLRenderer, DirectionalLight, HemisphereLight, Box3, Vector3, Color,
} from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

const scena = new Scene()
scena.background = new Color('#d8dee9')

const camera = new PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100)
camera.position.set(2, 1.5, 4)

const renderer = new WebGLRenderer({ antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
document.body.appendChild(renderer.domElement)

const controlli = new OrbitControls(camera, renderer.domElement)
controlli.enableDamping = true

const sole = new DirectionalLight(0xffffff, 2.5)
sole.position.set(3, 6, 4)
scena.add(new HemisphereLight(0xffffff, 0x445566, 1.2), sole)

function centraEScala(oggetto, lato) {
  const misure = new Box3().setFromObject(oggetto).getSize(new Vector3())
  oggetto.scale.multiplyScalar(lato / Math.max(misure.x, misure.y, misure.z))
  const centro = new Box3().setFromObject(oggetto).getCenter(new Vector3())
  oggetto.position.sub(centro)
}

try {
  const gltf = await new GLTFLoader().loadAsync('modello.glb')
  centraEScala(gltf.scene, 2)
  scena.add(gltf.scene)
} catch (errore) {
  console.error('Modello non caricato', errore)
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})

renderer.setAnimationLoop(() => {
  controlli.update()
  renderer.render(scena, camera)
})
```

## Orbitare attorno a una scena con il mouse {#ricetta-orbita}
tipo: ricetta
cosa: Una scena che si esplora trascinando: ruota, zoom con la rotellina, limiti per non finire sotto il suolo.
cerca: OrbitControls orbitare ruotare esplorare camera mouse zoom griglia GridHelper limiti
livello: base
vedi: threejs.orbit-base, threejs.orbit-damping, threejs.orbit-limiti

### 1. I controlli
cosa: Si creano con la camera e il canvas del renderer.

```js
const controlli = new OrbitControls(camera, renderer.domElement)
```

### 2. Movimento morbido e limiti
cosa: Il damping dà inerzia; i limiti impediscono di avvicinarsi troppo o di scendere sotto l’orizzonte.

```js
controlli.enableDamping = true
controlli.minDistance = 3
controlli.maxDistance = 15
controlli.maxPolarAngle = Math.PI / 2 - 0.05
```

### 3. Aggiornare a ogni fotogramma
cosa: Con il damping `update()` va chiamato nel ciclo.

```js
renderer.setAnimationLoop(() => {
  controlli.update()
  renderer.render(scena, camera)
})
```

### Completo

```js
import {
  Scene, PerspectiveCamera, WebGLRenderer, Mesh, TorusKnotGeometry, MeshStandardMaterial,
  DirectionalLight, AmbientLight, GridHelper,
} from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

const scena = new Scene()

const camera = new PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100)
camera.position.set(4, 3, 6)

const renderer = new WebGLRenderer({ antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
document.body.appendChild(renderer.domElement)

const nodo = new Mesh(
  new TorusKnotGeometry(0.8, 0.28, 128, 16),
  new MeshStandardMaterial({ color: 0x4da3ff, roughness: 0.35, metalness: 0.4 })
)
nodo.position.y = 1.5
scena.add(nodo, new GridHelper(20, 20, 0x888888, 0x444444))

const sole = new DirectionalLight(0xffffff, 3)
sole.position.set(4, 6, 3)
scena.add(sole, new AmbientLight(0xffffff, 0.5))

const controlli = new OrbitControls(camera, renderer.domElement)
controlli.target.set(0, 1.5, 0)
controlli.enableDamping = true
controlli.minDistance = 3
controlli.maxDistance = 15
controlli.maxPolarAngle = Math.PI / 2 - 0.05

renderer.setAnimationLoop(() => {
  controlli.update()
  renderer.render(scena, camera)
})
```

## Cliccare un oggetto della scena {#ricetta-clic-oggetto}
tipo: ricetta
cosa: Tre cubi: il clic ne seleziona uno, che si ingrandisce. Si usa il Raycaster con le coordinate del puntatore sul canvas.
cerca: click clic selezionare oggetto Raycaster picking intersectObjects mouse selezione 3D
livello: medio
vedi: threejs.raycaster-mouse, threejs.pointer-coordinate, threejs.hit-dettagli

### 1. Coordinate del clic
cosa: Il clic arriva in pixel; il Raycaster vuole coordinate da −1 a 1 rispetto al canvas.

```js
const r = renderer.domElement.getBoundingClientRect()
puntatore.x = ((evento.clientX - r.left) / r.width) * 2 - 1
puntatore.y = -((evento.clientY - r.top) / r.height) * 2 + 1
```

### 2. Lanciare il raggio
cosa: Il raggio parte dalla camera e attraversa il punto cliccato; `intersectObjects` elenca ciò che incontra, dal più vicino.

```js
raggio.setFromCamera(puntatore, camera)
const [colpo] = raggio.intersectObjects(cubi)
```

### 3. Reagire
cosa: Se c’è un colpo, quello è l’oggetto scelto; altrimenti il clic era su uno spazio vuoto.

```js
seleziona(colpo ? colpo.object : null)
```

### Completo

```js
import {
  Scene, PerspectiveCamera, WebGLRenderer, Mesh, BoxGeometry, MeshStandardMaterial,
  DirectionalLight, AmbientLight, Raycaster, Vector2,
} from 'three'

const scena = new Scene()
const camera = new PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100)
camera.position.set(0, 1.5, 6)
camera.lookAt(0, 0, 0)

const renderer = new WebGLRenderer({ antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
document.body.appendChild(renderer.domElement)

const cubi = ['tomato', 'seagreen', 'royalblue'].map((colore, i) => {
  const cubo = new Mesh(new BoxGeometry(), new MeshStandardMaterial({ color: colore }))
  cubo.position.x = (i - 1) * 1.8
  cubo.name = `Cubo ${i + 1}`
  scena.add(cubo)
  return cubo
})

const sole = new DirectionalLight(0xffffff, 3)
sole.position.set(3, 5, 4)
scena.add(sole, new AmbientLight(0xffffff, 0.6))

const raggio = new Raycaster()
const puntatore = new Vector2()
let scelto = null

function seleziona(cubo) {
  if (scelto) scelto.scale.setScalar(1)
  scelto = cubo
  if (scelto) scelto.scale.setScalar(1.3)
  console.log(scelto ? `Scelto: ${scelto.name}` : 'Nessuno')
}

renderer.domElement.addEventListener('click', (evento) => {
  const r = renderer.domElement.getBoundingClientRect()
  puntatore.x = ((evento.clientX - r.left) / r.width) * 2 - 1
  puntatore.y = -((evento.clientY - r.top) / r.height) * 2 + 1
  raggio.setFromCamera(puntatore, camera)
  const [colpo] = raggio.intersectObjects(cubi)
  seleziona(colpo ? colpo.object : null)
})

renderer.setAnimationLoop(() => renderer.render(scena, camera))
```

## Un pianeta con la texture {#ricetta-pianeta}
tipo: ricetta
cosa: Una sfera con la mappa dei colori e un rilievo, inclinata come un vero pianeta e in rotazione su sé stessa, illuminata da un sole laterale.
cerca: pianeta terra sfera texture mappa bumpMap rotazione spazio SRGBColorSpace TextureLoader
livello: medio
vedi: threejs.texture-carica, threejs.texture-colorspace, threejs.sphere-geometry

### 1. Caricare le texture
cosa: Due immagini caricate insieme. Solo quella dei colori va dichiarata sRGB.

```js
const [colori, rilievo] = await Promise.all([
  caricatore.loadAsync('terra.jpg'),
  caricatore.loadAsync('terra-rilievo.jpg'),
])
colori.colorSpace = SRGBColorSpace
```

### 2. La sfera
cosa: Il materiale usa `map` per i colori e `bumpMap` per le asperità.

```js
const pianeta = new Mesh(
  new SphereGeometry(1.5, 64, 32),
  new MeshStandardMaterial({ map: colori, bumpMap: rilievo, bumpScale: 0.05 })
)
```

### 3. Inclinazione e rotazione
cosa: L’asse si inclina ruotando un gruppo; la rotazione quotidiana è sulla mesh dentro il gruppo.

```js
inclinazione.rotation.z = MathUtils.degToRad(23.4)
pianeta.rotation.y += delta * 0.3
```

### Completo

```js
import {
  Scene, PerspectiveCamera, WebGLRenderer, Mesh, Group, SphereGeometry, MeshStandardMaterial,
  DirectionalLight, TextureLoader, SRGBColorSpace, MathUtils, Color, Timer,
} from 'three'

const scena = new Scene()
scena.background = new Color(0x02030a)

const camera = new PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100)
camera.position.set(0, 0, 6)

const renderer = new WebGLRenderer({ antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
document.body.appendChild(renderer.domElement)

const caricatore = new TextureLoader()
const [colori, rilievo] = await Promise.all([
  caricatore.loadAsync('terra.jpg'),
  caricatore.loadAsync('terra-rilievo.jpg'),
])
colori.colorSpace = SRGBColorSpace
colori.anisotropy = renderer.capabilities.getMaxAnisotropy()

const pianeta = new Mesh(
  new SphereGeometry(1.5, 64, 32),
  new MeshStandardMaterial({ map: colori, bumpMap: rilievo, bumpScale: 0.05 })
)
const inclinazione = new Group()
inclinazione.rotation.z = MathUtils.degToRad(23.4)
inclinazione.add(pianeta)
scena.add(inclinazione)

const sole = new DirectionalLight(0xffffff, 4)
sole.position.set(5, 2, 4)
scena.add(sole)

const timer = new Timer()
renderer.setAnimationLoop((tempo) => {
  timer.update(tempo)
  pianeta.rotation.y += timer.getDelta() * 0.3
  renderer.render(scena, camera)
})
```

## Una scena che riempie un contenitore {#ricetta-scena-adattiva}
tipo: ricetta
cosa: Il canvas riempie un contenitore e segue ogni suo cambio di dimensione, senza deformare la scena e senza sprecare pixel.
cerca: responsive resize ridimensionare ResizeObserver contenitore aspect pixel ratio adattare finestra
livello: medio
vedi: threejs.resize-finestra, threejs.pixel-ratio, threejs.renderer-canvas, dom.resize-observer

### 1. Il contenitore
cosa: Un elemento con dimensioni date dal CSS: il renderer si adatta a lui.

```html
<div id="vista" style="width: 100%; height: 60vh"></div>
```

### 2. Una funzione che adatta tutto
cosa: Legge la dimensione del contenitore, aggiorna camera e renderer e ridisegna.

```js
function adatta() {
  const { clientWidth: larghezza, clientHeight: altezza } = contenitore
  camera.aspect = larghezza / altezza
  camera.updateProjectionMatrix()
  renderer.setSize(larghezza, altezza)
}
```

### 3. Osservare il contenitore
cosa: `ResizeObserver` avvisa a ogni cambio, anche se non è la finestra a cambiare (un pannello che si apre, per esempio).

```js
new ResizeObserver(adatta).observe(contenitore)
```

### Completo

```html prepara
<div id="vista" style="width: 100%; height: 60vh"></div>
```

```js
import { Scene, PerspectiveCamera, WebGLRenderer, Mesh, TorusGeometry, MeshNormalMaterial } from 'three'

const contenitore = document.querySelector('#vista')

const scena = new Scene()
const camera = new PerspectiveCamera(60, 1, 0.1, 100)
camera.position.z = 4

const renderer = new WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
contenitore.appendChild(renderer.domElement)

const anello = new Mesh(new TorusGeometry(1, 0.35, 24, 64), new MeshNormalMaterial())
scena.add(anello)

function adatta() {
  const { clientWidth: larghezza, clientHeight: altezza } = contenitore
  camera.aspect = larghezza / altezza
  camera.updateProjectionMatrix()
  renderer.setSize(larghezza, altezza)
}

new ResizeObserver(adatta).observe(contenitore)
adatta()

renderer.setAnimationLoop(() => {
  anello.rotation.x += 0.01
  anello.rotation.y += 0.015
  renderer.render(scena, camera)
})
```

## 400 cubi con una sola chiamata di disegno {#ricetta-molti-cubi}
tipo: ricetta
cosa: Una griglia di 400 cubi colorati che ondeggia, disegnata con un solo `InstancedMesh`: ogni cubo ha posizione e colore propri.
cerca: InstancedMesh molti oggetti griglia onda setMatrixAt setColorAt draw call istanze animazione
livello: avanzato
vedi: threejs.instanced-mesh, threejs.riusa-risorse, threejs.renderer-info

### 1. L’oggetto istanziato
cosa: Una geometria, un materiale e il numero di copie. Il colore di ogni copia si imposta con `setColorAt`.

```js
const cubi = new InstancedMesh(new BoxGeometry(0.8, 0.8, 0.8), new MeshStandardMaterial(), totale)
cubi.setColorAt(i, colore.setHSL(i / totale, 0.7, 0.55))
```

### 2. Posizionare una copia
cosa: Si usa un `Object3D` d’appoggio: imposti posizione e rotazione, `updateMatrix`, poi copi la matrice nell’istanza.

```js
finto.position.set(x - 10, altezza, z - 10)
finto.updateMatrix()
cubi.setMatrixAt(i, finto.matrix)
```

### 3. Avvisare la scheda video
cosa: Dopo aver cambiato le matrici va dichiarato con `needsUpdate`.

```js
cubi.instanceMatrix.needsUpdate = true
```

### Completo

```js
import {
  Scene, PerspectiveCamera, WebGLRenderer, InstancedMesh, BoxGeometry, MeshStandardMaterial,
  DirectionalLight, AmbientLight, Object3D, Color,
} from 'three'

const lato = 20
const totale = lato * lato

const scena = new Scene()
const camera = new PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100)
camera.position.set(0, 14, 18)
camera.lookAt(0, 0, 0)

const renderer = new WebGLRenderer({ antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
document.body.appendChild(renderer.domElement)

const cubi = new InstancedMesh(new BoxGeometry(0.8, 0.8, 0.8), new MeshStandardMaterial(), totale)
const colore = new Color()
for (let i = 0; i < totale; i++) {
  cubi.setColorAt(i, colore.setHSL(i / totale, 0.7, 0.55))
}
cubi.instanceColor.needsUpdate = true
scena.add(cubi)

const sole = new DirectionalLight(0xffffff, 3)
sole.position.set(5, 10, 5)
scena.add(sole, new AmbientLight(0xffffff, 0.7))

const finto = new Object3D()
function disponi(secondi) {
  for (let i = 0; i < totale; i++) {
    const x = i % lato
    const z = Math.floor(i / lato)
    finto.position.set(x - lato / 2, Math.sin(secondi * 2 + x * 0.4 + z * 0.4), z - lato / 2)
    finto.updateMatrix()
    cubi.setMatrixAt(i, finto.matrix)
  }
  cubi.instanceMatrix.needsUpdate = true
}

renderer.setAnimationLoop((tempo) => {
  disponi(tempo / 1000)
  renderer.render(scena, camera)
})
```

## Un personaggio che cambia animazione coi tasti {#ricetta-anima-modello}
tipo: ricetta
cosa: Un personaggio glTF con più animazioni: parte la prima e con i tasti 1, 2, 3 passi a un’altra con una dissolvenza.
cerca: AnimationMixer clipAction crossFadeTo personaggio walk idle animazioni glTF cambiare animazione dissolvenza
livello: avanzato
vedi: threejs.mixer-modello, threejs.timer-delta, threejs.gltf-async

### 1. Mixer e azioni
cosa: Il mixer riproduce le animazioni sul modello; per ogni clip crei un’azione.

```js
const mixer = new AnimationMixer(gltf.scene)
const azioni = gltf.animations.map((clip) => mixer.clipAction(clip))
```

### 2. Passare da un’azione all’altra
cosa: `crossFadeTo` sfuma quella attuale nella nuova in una frazione di secondo.

```js
prossima.reset().play()
attuale.crossFadeTo(prossima, 0.4, false)
```

### 3. Aggiornare il mixer
cosa: A ogni fotogramma il mixer avanza del `delta`.

```js
mixer.update(timer.getDelta())
```

### Completo

```js
import {
  Scene, PerspectiveCamera, WebGLRenderer, DirectionalLight, HemisphereLight, AnimationMixer, Timer, Color,
} from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

const scena = new Scene()
scena.background = new Color('#cfd8e3')

const camera = new PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100)
camera.position.set(0, 1.5, 5)

const renderer = new WebGLRenderer({ antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
document.body.appendChild(renderer.domElement)

const sole = new DirectionalLight(0xffffff, 2.5)
sole.position.set(2, 5, 4)
scena.add(sole, new HemisphereLight(0xffffff, 0x445566, 1.2))

const gltf = await new GLTFLoader().loadAsync('personaggio.glb')
scena.add(gltf.scene)

const mixer = new AnimationMixer(gltf.scene)
const azioni = gltf.animations.map((clip) => mixer.clipAction(clip))
let attuale = azioni[0]
attuale.play()

function passaA(indice) {
  const prossima = azioni[indice]
  if (!prossima || prossima === attuale) return
  prossima.reset().play()
  attuale.crossFadeTo(prossima, 0.4, false)
  attuale = prossima
}

window.addEventListener('keydown', (evento) => passaA(Number(evento.key) - 1))

const timer = new Timer()
renderer.setAnimationLoop((tempo) => {
  timer.update(tempo)
  mixer.update(timer.getDelta())
  renderer.render(scena, camera)
})
```

## Etichetta e luce al passaggio del mouse {#ricetta-hover}
tipo: ricetta
cosa: Passando il mouse su uno di tre solidi questo si illumina, il cursore diventa una mano e compare un’etichetta con il nome.
cerca: hover evidenziare mouse over tooltip etichetta emissive pointermove cursore Raycaster passaggio
livello: medio
vedi: threejs.hover-evidenzia, threejs.raycaster-mouse, threejs.pointer-coordinate, dom.pointer-eventi

### 1. Cercare l’oggetto a ogni movimento
cosa: A ogni `pointermove` il raggio dice quale oggetto è sotto il puntatore, oppure nessuno.

```js
raggio.setFromCamera(puntatore, camera)
const nuovo = raggio.intersectObjects(oggetti)[0]?.object ?? null
```

### 2. Illuminare solo se cambia
cosa: Se l’oggetto è lo stesso di prima non si fa nulla; altrimenti si spegne il vecchio e si accende il nuovo.

```js
if (nuovo === sotto) return
illumina(sotto, 0x000000)
illumina(nuovo, 0x3355ff)
sotto = nuovo
```

### Completo

```js
import {
  Scene, PerspectiveCamera, WebGLRenderer, Mesh, BoxGeometry, SphereGeometry, TorusKnotGeometry,
  MeshStandardMaterial, DirectionalLight, AmbientLight, Raycaster, Vector2,
} from 'three'

const scena = new Scene()
const camera = new PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100)
camera.position.set(0, 1, 6)

const renderer = new WebGLRenderer({ antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
document.body.appendChild(renderer.domElement)

const forme = [
  { nome: 'Cubo', geometria: new BoxGeometry(1.2, 1.2, 1.2), colore: 'tomato' },
  { nome: 'Sfera', geometria: new SphereGeometry(0.8, 32, 16), colore: 'seagreen' },
  { nome: 'Nodo', geometria: new TorusKnotGeometry(0.5, 0.18, 96, 12), colore: 'royalblue' },
]
const oggetti = forme.map(({ nome, geometria, colore }, i) => {
  const mesh = new Mesh(geometria, new MeshStandardMaterial({ color: colore }))
  mesh.name = nome
  mesh.position.x = (i - 1) * 2.4
  scena.add(mesh)
  return mesh
})

const sole = new DirectionalLight(0xffffff, 3)
sole.position.set(3, 5, 4)
scena.add(sole, new AmbientLight(0xffffff, 0.6))

const etichetta = document.createElement('div')
Object.assign(etichetta.style, { position: 'fixed', padding: '2px 8px', background: '#222', color: 'white', display: 'none' })
document.body.appendChild(etichetta)

const raggio = new Raycaster()
const puntatore = new Vector2()
let sotto = null

function illumina(oggetto, colore) {
  if (oggetto instanceof Mesh && oggetto.material instanceof MeshStandardMaterial) {
    oggetto.material.emissive.set(colore)
  }
}

renderer.domElement.addEventListener('pointermove', (evento) => {
  const r = renderer.domElement.getBoundingClientRect()
  puntatore.x = ((evento.clientX - r.left) / r.width) * 2 - 1
  puntatore.y = -((evento.clientY - r.top) / r.height) * 2 + 1
  raggio.setFromCamera(puntatore, camera)
  const nuovo = raggio.intersectObjects(oggetti)[0]?.object ?? null
  etichetta.style.left = `${evento.clientX + 14}px`
  etichetta.style.top = `${evento.clientY + 14}px`
  if (nuovo === sotto) return
  illumina(sotto, 0x000000)
  illumina(nuovo, 0x3355ff)
  etichetta.textContent = nuovo ? nuovo.name : ''
  etichetta.style.display = nuovo ? 'block' : 'none'
  renderer.domElement.style.cursor = nuovo ? 'pointer' : 'default'
  sotto = nuovo
})

renderer.setAnimationLoop(() => renderer.render(scena, camera))
```
