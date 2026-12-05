---
argomento: prove
titolo: Prove di Three.js
---

## Vettore in Node {#t-vettore-ok}
cosa: Deve passare: senza DOM l’esempio gira in Node con il pacchetto three.
cerca: prova collaudo threejs vettore node
prova: esegui

```js
import * as THREE from 'three'

const v = new THREE.Vector3(3, 4, 0)
console.log(v.length())
```

```uscita
5
```

## Scena disegnata nel browser {#t-scena-ok}
cosa: Deve passare: renderer WebGL nel Chromium di prova, three dalla mappa di import, OrbitControls dagli addon.
cerca: prova collaudo threejs webgl renderer browser
prova: esegui

```js
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

const scena = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100)
camera.position.z = 3
const renderer = new THREE.WebGLRenderer()
renderer.setSize(200, 200)
document.body.append(renderer.domElement)
new OrbitControls(camera, renderer.domElement)
scena.add(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshNormalMaterial()))
renderer.render(scena, camera)
console.log(renderer.info.render.triangles)
```

```uscita
12
```

## Metodo inesistente {#t-tipi-ko}
cosa: Deve fallire: il controllo dei tipi con @types/three non trova il metodo.
cerca: prova collaudo threejs tipi errore

```js
import * as THREE from 'three'

const v = new THREE.Vector3(1, 2, 3)
console.log(v.lunghezza())
```
