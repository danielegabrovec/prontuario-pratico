---
argomento: prestazioni
titolo: Prestazioni e memoria
intro: Liberare le risorse della scheda video, disegnare molte copie con una sola chiamata e misurare il carico.
---

## Liberare geometrie, materiali e texture {#dispose}
sintassi: geometria.dispose(); materiale.dispose(); texture.dispose()
cosa: Le risorse caricate sulla scheda video non si liberano da sole: togliere l’oggetto dalla scena non è sufficiente. `dispose()` le rilascia.
cerca: dispose memoria GPU leak perdita liberare risorse geometry texture WebGL Context Lost
livello: medio
prova: esegui
vedi: threejs.rimuovi-risorse

Ogni geometria, materiale e texture ha il suo `dispose`. Una risorsa liberata si ricarica da sola se la riusi.

```js
import { BoxGeometry } from 'three'

const geometria = new BoxGeometry()
geometria.addEventListener('dispose', () => console.log('liberata'))
geometria.dispose()
```

```uscita
liberata
```

## Rimuovere un oggetto con tutte le sue risorse {#rimuovi-risorse}
sintassi: scena.remove(oggetto); oggetto.traverse(…)
cosa: Togli l’oggetto dalla scena e visita tutte le sue mesh per liberare geometria e materiali. Un materiale può essere anche un elenco.
cerca: remove traverse dispose pulizia rimuovere oggetto scena memoria cambio livello smontare
livello: medio
prova: esegui
vedi: threejs.dispose

Non liberare risorse condivise con altri oggetti ancora in scena.

```js
import { Scene, Group, Mesh, BoxGeometry, MeshStandardMaterial } from 'three'

function rimuovi(scena, oggetto) {
  scena.remove(oggetto)
  oggetto.traverse((parte) => {
    if (!(parte instanceof Mesh)) return
    parte.geometry.dispose()
    for (const materiale of [parte.material].flat()) materiale.dispose()
  })
}
const scena = new Scene()
const gruppo = new Group().add(new Mesh(new BoxGeometry(), new MeshStandardMaterial()))
scena.add(gruppo)
rimuovi(scena, gruppo)
console.log(scena.children.length)
```

```uscita
0
```

## Disegnare molte copie con InstancedMesh {#instanced-mesh}
sintassi: new InstancedMesh(geometria, materiale, quante)
cosa: Mille alberi o mattoni uguali si disegnano con una sola chiamata alla scheda video. Ogni copia ha la sua matrice (posizione, rotazione, scala).
cerca: InstancedMesh istanze setMatrixAt setColorAt migliaia copie alberi foresta particelle draw call
livello: avanzato
prova: esegui
vedi: threejs.riusa-risorse, threejs.renderer-info

Dopo aver cambiato le matrici imposta `instanceMatrix.needsUpdate = true`.

```js
import { InstancedMesh, BoxGeometry, MeshStandardMaterial, Object3D, Matrix4, Vector3 } from 'three'

const copie = new InstancedMesh(new BoxGeometry(), new MeshStandardMaterial(), 100)
const finto = new Object3D()
for (let i = 0; i < copie.count; i++) {
  finto.position.set(i * 2, 0, 0)
  finto.updateMatrix()
  copie.setMatrixAt(i, finto.matrix)
}
copie.instanceMatrix.needsUpdate = true
const matrice = new Matrix4()
copie.getMatrixAt(3, matrice)
console.log(copie.count, new Vector3().setFromMatrixPosition(matrice).x)
```

```uscita
100 6
```

## Riusare geometrie e materiali {#riusa-risorse}
sintassi: new Mesh(geometriaComune, materialeComune)
cosa: Cento mesh con la stessa geometria e lo stesso materiale occupano la memoria di una. Crea la risorsa una volta e passala a tutte.
cerca: riuso condividere geometria materiale clone memoria cache copie risparmiare share
livello: base
prova: esegui
vedi: threejs.instanced-mesh, threejs.dispose

Se due oggetti devono avere colori diversi serve un materiale per ciascuno: con `materiale.clone()` ne crei uno nuovo.

```js
import { Mesh, BoxGeometry, MeshStandardMaterial } from 'three'

const geometria = new BoxGeometry()
const rosso = new MeshStandardMaterial({ color: 'red' })
const a = new Mesh(geometria, rosso)
const b = new Mesh(geometria, rosso)
const verde = rosso.clone()
verde.color.set('green')
console.log(a.geometry === b.geometry, a.material === b.material, rosso.color.getHexString())
```

```uscita
true true ff0000
```

## Limitare il pixel ratio {#pixel-ratio}
sintassi: renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
cosa: Sugli schermi ad alta densità il numero di pixel cresce molto. Limitare il rapporto a 2 mantiene la qualità e alleggerisce la scheda video.
cerca: setPixelRatio devicePixelRatio retina hidpi pixel densità fps lento nitidezza scheda video
livello: base
vedi: threejs.renderer

Chiama `setPixelRatio` prima di `setSize`, oppure richiama entrambi in ordine al ridimensionamento.

```js
import { WebGLRenderer } from 'three'

const renderer = new WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.setSize(window.innerWidth, window.innerHeight)
document.body.appendChild(renderer.domElement)
```

## Misurare chiamate, triangoli e memoria {#renderer-info}
sintassi: renderer.info.render.calls
cosa: `renderer.info` conta le chiamate di disegno, i triangoli e le risorse in memoria. Se i numeri salgono a ogni fotogramma stai creando risorse senza liberarle.
cerca: renderer.info calls triangles geometries textures memory profilare debug statistiche draw call fps
livello: medio
vedi: threejs.dispose, threejs.instanced-mesh

I valori di `render` si azzerano a ogni fotogramma; quelli di `memory` restano.

```js
import { Scene, PerspectiveCamera, WebGLRenderer } from 'three'

const scena = new Scene()
const camera = new PerspectiveCamera()
const renderer = new WebGLRenderer()
renderer.render(scena, camera)
const { render, memory } = renderer.info
console.log(render.calls, render.triangles, memory.geometries, memory.textures)
```
