---
argomento: animazione
titolo: Animazione
intro: Il ciclo di disegno, il tempo tra due fotogrammi e le animazioni dei modelli.
---

## Animare a ogni fotogramma {#loop-animazione}
sintassi: renderer.setAnimationLoop(funzione)
cosa: Il renderer chiama la tua funzione a ogni fotogramma del browser (di solito 60 volte al secondo): lì muovi gli oggetti e disegni.
cerca: setAnimationLoop requestAnimationFrame loop animazione fotogramma frame render ciclo
livello: base
vedi: threejs.timer-delta, threejs.ferma-loop, threejs.ricetta-cubo-ruota, dom.raf

Rispetto a `requestAnimationFrame` ha il vantaggio di funzionare anche con la realtà virtuale (WebXR).

```js
import { Scene, PerspectiveCamera, WebGLRenderer, Mesh, BoxGeometry, MeshNormalMaterial } from 'three'

const scena = new Scene()
const camera = new PerspectiveCamera(60, 1, 0.1, 100)
camera.position.z = 3
const renderer = new WebGLRenderer()
const cubo = new Mesh(new BoxGeometry(), new MeshNormalMaterial())
scena.add(cubo)

renderer.setAnimationLoop(() => {
  cubo.rotation.y += 0.01
  renderer.render(scena, camera)
})
```

## Misurare il tempo tra due fotogrammi {#timer-delta}
sintassi: timer.update(tempo); timer.getDelta()
cosa: `Timer` calcola il `delta`, i secondi passati dal fotogramma precedente: moltiplicalo per le velocità e l’animazione dura uguale su ogni schermo.
cerca: Timer Clock getDelta getElapsedTime delta tempo secondi frame rate indipendente
livello: base
prova: esegui
vedi: threejs.ruota-nel-tempo, threejs.loop-animazione, dom.performance-now

`setAnimationLoop` passa alla funzione il tempo in millisecondi: giralo a `timer.update`. Il vecchio `Clock` (`getDelta`, `getElapsedTime`) è deprecato.

```js
import { Timer } from 'three'

const timer = new Timer()
timer.update(0)
timer.update(500)
console.log(timer.getDelta())
```

```uscita
0.5
```

## Ruotare con una velocità costante {#ruota-nel-tempo}
sintassi: oggetto.rotation.y += velocità * delta
cosa: Moltiplicare per il `delta` rende la velocità indipendente dai fotogrammi al secondo. Qui `Math.PI / 2` è un quarto di giro al secondo.
cerca: rotazione velocità delta rotation giro al secondo girare costante frame rate
livello: base
prova: esegui
vedi: threejs.timer-delta, threejs.trasformazioni

```js
import { Mesh, BoxGeometry, MeshBasicMaterial } from 'three'

const cubo = new Mesh(new BoxGeometry(), new MeshBasicMaterial())
const velocita = Math.PI / 2
for (const delta of [0.25, 0.25, 0.5]) {
  cubo.rotation.y += velocita * delta
}
console.log(cubo.rotation.y.toFixed(3))
```

```uscita
1.571
```

## Muovere avanti e indietro {#oscilla-seno}
sintassi: oggetto.position.y = Math.sin(tempo) * ampiezza
cosa: Il seno oscilla tra −1 e 1: moltiplicato per un’ampiezza dà un movimento di andata e ritorno, come una barca sull’acqua. Passa il tempo totale trascorso.
cerca: sin seno oscillazione ondeggiare pendolo levitare su e giù ampiezza elapsed
livello: base
prova: esegui
vedi: threejs.timer-delta

Con `Math.sin(tempo * 3)` oscilla più veloce, con `Math.abs(...)` rimbalza.

```js
import { Mesh, SphereGeometry, MeshBasicMaterial } from 'three'

const sfera = new Mesh(new SphereGeometry(0.5), new MeshBasicMaterial())
function aggiorna(tempo) {
  sfera.position.y = Math.sin(tempo) * 1.5
}
aggiorna(Math.PI / 2)
console.log(sfera.position.y)
aggiorna(-Math.PI / 2)
console.log(sfera.position.y)
```

```uscita
1.5
-1.5
```

## Avvicinarsi a un obiettivo in modo morbido {#avvicina-lerp}
sintassi: posizione.lerp(obiettivo, 1 - Math.exp(-velocità * delta))
cosa: A ogni fotogramma sposta l’oggetto di una frazione della distanza che resta: parte veloce e rallenta arrivando, senza dipendere dai fotogrammi.
cerca: lerp interpolazione smorzamento damping inseguire seguire camera morbido easing exp
livello: medio
prova: esegui
vedi: threejs.orbit-damping

```js
import { Vector3 } from 'three'

const posizione = new Vector3(0, 0, 0)
const obiettivo = new Vector3(10, 0, 0)
const delta = 0.1
for (let i = 0; i < 2; i++) {
  posizione.lerp(obiettivo, 1 - Math.exp(-5 * delta))
  console.log(posizione.x.toFixed(2))
}
```

```uscita
3.93
6.32
```

## Animare un modello con AnimationMixer {#mixer-modello}
sintassi: new AnimationMixer(oggetto); mixer.clipAction(clip).play()
cosa: Le animazioni di un glTF arrivano in `gltf.animations`. Il mixer le applica al modello: chiama `mixer.update(delta)` a ogni fotogramma.
cerca: AnimationMixer clipAction AnimationClip glTF personaggio camminata skeleton play update
livello: medio
vedi: threejs.gltf-carica, threejs.clip-personalizzata, threejs.timer-delta

Se il file ha più clip, cercale per nome con `AnimationClip.findByName(gltf.animations, 'Walk')`.

```js
import { Scene, AnimationMixer, Timer } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

const scena = new Scene()
const gltf = await new GLTFLoader().loadAsync('personaggio.glb')
scena.add(gltf.scene)

const mixer = new AnimationMixer(gltf.scene)
mixer.clipAction(gltf.animations[0]).play()

const timer = new Timer()
function animazione(tempo) {
  timer.update(tempo)
  mixer.update(timer.getDelta())
}
```

## Creare un’animazione a mano {#clip-personalizzata}
sintassi: new AnimationClip(nome, durata, [tracce])
cosa: Una clip è un elenco di tracce: ogni traccia ha i tempi e i valori di una proprietà. Qui un salto: la `y` sale a 2 in un secondo e torna a 0.
cerca: AnimationClip VectorKeyframeTrack keyframe fotogrammi chiave clip traccia salto proprietà
livello: avanzato
prova: esegui
vedi: threejs.mixer-modello

Il nome della traccia è il percorso della proprietà: `.position`, `.rotation`, `.scale`. I valori sono tutti in fila: x, y, z per ogni tempo.

```js
import { Mesh, BoxGeometry, MeshBasicMaterial, AnimationMixer, AnimationClip, VectorKeyframeTrack } from 'three'

const cubo = new Mesh(new BoxGeometry(), new MeshBasicMaterial())
const traccia = new VectorKeyframeTrack('.position', [0, 1, 2], [0, 0, 0, 0, 2, 0, 0, 0, 0])
const salto = new AnimationClip('salto', 2, [traccia])
const mixer = new AnimationMixer(cubo)
mixer.clipAction(salto).play()
mixer.update(1)
console.log(cubo.position.y)
```

```uscita
2
```

## Fermare l’animazione {#ferma-loop}
sintassi: renderer.setAnimationLoop(null)
cosa: Passando `null` il ciclo si ferma. Passando di nuovo la funzione riparte. Utile quando la scena esce dallo schermo o la scheda è nascosta.
cerca: stop fermare pausa setAnimationLoop null visibilitychange risparmiare batteria sospendere
livello: medio
vedi: threejs.loop-animazione, threejs.dispose, dom.visibilita-pagina

Fermare il ciclo non libera la memoria della scena: per quello vedi `dispose`.

```js
import { Scene, PerspectiveCamera, WebGLRenderer } from 'three'

const scena = new Scene()
const camera = new PerspectiveCamera()
const renderer = new WebGLRenderer()
function animazione() {
  renderer.render(scena, camera)
}

document.addEventListener('visibilitychange', () => {
  renderer.setAnimationLoop(document.hidden ? null : animazione)
})
```
