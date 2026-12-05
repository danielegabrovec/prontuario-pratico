---
argomento: interazione
titolo: Interazione con la scena
intro: Capire che cosa c’è sotto il puntatore con il Raycaster e tenere la scena adattata alla finestra.
---

## Convertire il puntatore in coordinate normalizzate {#pointer-coordinate}
sintassi: x = (clientX − left) / width * 2 − 1; y = −(clientY − top) / height * 2 + 1
cosa: Il Raycaster vuole coordinate da −1 a 1: il centro del canvas è (0, 0), l’alto è `y = 1`. Il browser dà pixel dall’angolo in alto a sinistra: serve la conversione.
cerca: normalizzate NDC coordinate mouse pointer clientX clientY getBoundingClientRect Vector2 conversione
livello: base
prova: esegui
vedi: threejs.raycaster-mouse, dom.pointer-eventi

Misura sempre il rettangolo del canvas, non la finestra: funziona anche se il canvas non occupa tutta la pagina.

```js
import { Vector2 } from 'three'

function normalizza(x, y, rettangolo) {
  return new Vector2(
    ((x - rettangolo.left) / rettangolo.width) * 2 - 1,
    -((y - rettangolo.top) / rettangolo.height) * 2 + 1
  )
}
const canvas = { left: 0, top: 0, width: 800, height: 600 }
console.log(normalizza(400, 150, canvas).toArray())
```

```uscita
[ 0, 0.5 ]
```

## Trovare l’oggetto sotto il puntatore {#raycaster-mouse}
sintassi: raggio.setFromCamera(puntatore, camera); raggio.intersectObjects(oggetti)
cosa: Il Raycaster lancia un raggio dalla camera attraverso il punto toccato e restituisce gli oggetti colpiti, dal più vicino al più lontano.
cerca: Raycaster intersectObjects setFromCamera picking click selezionare oggetto mouse puntatore
livello: base
vedi: threejs.pointer-coordinate, threejs.ricetta-clic-oggetto, threejs.hit-dettagli

Il primo elemento di `colpiti` è l’oggetto che l’utente vede per primo.

```js
import { Scene, PerspectiveCamera, WebGLRenderer, Raycaster, Vector2 } from 'three'
const scena = new Scene()
const camera = new PerspectiveCamera(60, 1, 0.1, 100)
const renderer = new WebGLRenderer()
const raggio = new Raycaster()
const puntatore = new Vector2()
renderer.domElement.addEventListener('pointerdown', (evento) => {
  const r = renderer.domElement.getBoundingClientRect()
  puntatore.x = ((evento.clientX - r.left) / r.width) * 2 - 1
  puntatore.y = -((evento.clientY - r.top) / r.height) * 2 + 1
  raggio.setFromCamera(puntatore, camera)
  const colpiti = raggio.intersectObjects(scena.children)
  console.log(colpiti.length ? colpiti[0].object.name : 'nessuno')
})
```

## Lanciare un raggio nello spazio {#raycaster-raggio}
sintassi: new Raycaster(origine, direzione)
cosa: Un raggio si può lanciare anche senza mouse: da un punto in una direzione. Serve per sensori, collisioni semplici e per capire che cosa sta davanti.
cerca: Raycaster origin direction raggio collisione sensore distanza intersectObjects ordinati vicino
livello: medio
prova: esegui
vedi: threejs.hit-dettagli

Fuori dal ciclo di disegno chiama `scena.updateMatrixWorld()`: aggiorna le posizioni che il raggio usa.

```js
import { Scene, Raycaster, Vector3, Mesh, PlaneGeometry, MeshBasicMaterial } from 'three'

const scena = new Scene()
const vicino = new Mesh(new PlaneGeometry(2, 2), new MeshBasicMaterial())
const lontano = new Mesh(new PlaneGeometry(2, 2), new MeshBasicMaterial())
vicino.name = 'vicino'
lontano.name = 'lontano'
lontano.position.z = -3
scena.add(lontano, vicino)
scena.updateMatrixWorld()

const raggio = new Raycaster(new Vector3(0.5, 0.2, 5), new Vector3(0, 0, -1))
const colpiti = raggio.intersectObjects(scena.children)
console.log(colpiti.map((c) => c.object.name), colpiti[0].distance)
```

```uscita
[ 'vicino', 'lontano' ] 5
```

## Leggere punto e faccia colpiti {#hit-dettagli}
sintassi: colpo.point; colpo.face.normal; colpo.uv; colpo.object
cosa: Ogni intersezione dice che cosa è stato colpito (`object`), dove (`point`), a che distanza, con quale normale e in quale punto della texture (`uv`).
cerca: intersection point distance face normal uv faceIndex punto colpito impatto decalcomania
livello: medio
prova: esegui
vedi: threejs.raycaster-raggio

Con `point` puoi posare un segno nel punto cliccato; con `face.normal` orientarlo.

```js
import { Raycaster, Vector3, Mesh, PlaneGeometry, MeshBasicMaterial } from 'three'

const pannello = new Mesh(new PlaneGeometry(2, 2), new MeshBasicMaterial())
pannello.updateMatrixWorld()
const raggio = new Raycaster(new Vector3(0.5, 0.5, 4), new Vector3(0, 0, -1))
const [colpo] = raggio.intersectObject(pannello)
console.log(colpo.point.toArray(), colpo.face.normal.toArray())
console.log(colpo.uv.toArray(), colpo.distance)
```

```uscita
[ 0.5, 0.5, 0 ] [ 0, 0, 1 ]
[ 0.75, 0.75 ] 4
```

## Evidenziare l’oggetto sotto il puntatore {#hover-evidenzia}
sintassi: materiale.emissive.set(colore)
cosa: A ogni movimento del puntatore lancia il raggio: se colpisce l’oggetto lo illumina con `emissive`, altrimenti lo spegne.
cerca: hover evidenziare emissive pointermove cursore mouse over sopra highlight illuminare
livello: medio
vedi: threejs.raycaster-mouse, threejs.ricetta-hover

`emissive` esiste sui materiali standard e fisici, non su `MeshBasicMaterial`: lì cambia `color`. Con più oggetti ricorda quale era illuminato e spegnilo.

```js
import { PerspectiveCamera, Mesh, BoxGeometry, MeshStandardMaterial, Raycaster, Vector2 } from 'three'
const camera = new PerspectiveCamera()
const cubo = new Mesh(new BoxGeometry(), new MeshStandardMaterial())
const raggio = new Raycaster()
const puntatore = new Vector2()

window.addEventListener('pointermove', (evento) => {
  puntatore.set((evento.clientX / innerWidth) * 2 - 1, -(evento.clientY / innerHeight) * 2 + 1)
  raggio.setFromCamera(puntatore, camera)
  const sopra = raggio.intersectObject(cubo).length > 0
  cubo.material.emissive.set(sopra ? 0x3355ff : 0x000000)
})
```

## Adattare la scena alla finestra {#resize-finestra}
sintassi: camera.aspect = larghezza / altezza; camera.updateProjectionMatrix()
cosa: Quando la finestra cambia, aggiorna il rapporto della camera e la dimensione del renderer. Senza questi passi la scena si deforma.
cerca: resize ridimensionare finestra aspect updateProjectionMatrix setSize innerWidth responsive schermo deformata
livello: base
vedi: threejs.camera-prospettica, threejs.ricetta-scena-adattiva, dom.dimensioni-finestra

`updateProjectionMatrix` è obbligatoria dopo ogni cambio di `aspect` o `fov`.

```js
import { PerspectiveCamera, WebGLRenderer } from 'three'

const camera = new PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100)
const renderer = new WebGLRenderer()
renderer.setSize(window.innerWidth, window.innerHeight)

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})
```

## Rendere cliccabili solo alcuni oggetti {#raycaster-layer}
sintassi: oggetto.layers.enable(1); raggio.layers.set(1)
cosa: I layer sono 32 «canali»: il raggio vede solo gli oggetti che condividono almeno un canale con lui. Così lo sfondo non intercetta i clic.
cerca: layers layer enable set test cliccabile ignorare sfondo decorazioni filtro raycaster canale
livello: avanzato
prova: esegui
vedi: threejs.raycaster-mouse

Gli oggetti restano sul canale 0, quello che la camera disegna: `enable(1)` aggiunge, `set(1)` sostituisce.

```js
import { Raycaster, Vector3, Mesh, PlaneGeometry, MeshBasicMaterial } from 'three'

const bottone = new Mesh(new PlaneGeometry(2, 2), new MeshBasicMaterial())
const sfondo = new Mesh(new PlaneGeometry(2, 2), new MeshBasicMaterial())
bottone.layers.enable(1)
bottone.updateMatrixWorld()
sfondo.updateMatrixWorld()

const raggio = new Raycaster(new Vector3(0.5, 0.2, 5), new Vector3(0, 0, -1))
raggio.layers.set(1)
console.log(raggio.intersectObject(bottone).length, raggio.intersectObject(sfondo).length)
```

```uscita
1 0
```
