---
argomento: luci-ombre
titolo: Luci e ombre
intro: I cinque tipi di luce più usati e i tre passi per far comparire le ombre.
---

## Luce diffusa uniforme {#luce-ambiente}
sintassi: new AmbientLight(colore, intensità)
cosa: Illumina tutto allo stesso modo, senza direzione e senza ombre. Serve a schiarire le zone altrimenti nere.
cerca: AmbientLight ambiente luce ambientale uniforme base riempimento intensity
livello: base
prova: esegui
vedi: threejs.luce-direzionale, threejs.luce-emisferica

Da sola dà un aspetto piatto: abbinala a una luce direzionale.

```js
import { Scene, AmbientLight } from 'three'

const scena = new Scene()
const ambiente = new AmbientLight(0xffffff, 0.4)
scena.add(ambiente)
console.log(ambiente.type, ambiente.intensity)
```

```uscita
AmbientLight 0.4
```

## Luce come il sole {#luce-direzionale}
sintassi: new DirectionalLight(colore, intensità)
cosa: I raggi sono paralleli, come quelli del sole: contano la posizione (da dove arriva) e il `target` (dove guarda), non la distanza.
cerca: DirectionalLight sole direzionale target position raggi paralleli ombre luce principale
livello: base
prova: esegui
vedi: threejs.ombre-oggetti, threejs.luce-ambiente

Per spostare il `target` devi aggiungerlo alla scena con `scena.add(sole.target)`.

```js
import { Scene, DirectionalLight } from 'three'

const scena = new Scene()
const sole = new DirectionalLight(0xffffff, 2)
sole.position.set(5, 10, 7)
sole.target.position.set(0, 1, 0)
scena.add(sole, sole.target)
console.log(sole.position.toArray(), sole.target.position.toArray())
```

```uscita
[ 5, 10, 7 ] [ 0, 1, 0 ]
```

## Luce da una lampadina {#luce-puntiforme}
sintassi: new PointLight(colore, intensità, distanza, decadimento)
cosa: Irradia in tutte le direzioni da un punto, come una lampadina. L’intensità cala con la distanza (`decay` predefinito 2).
cerca: PointLight lampadina punto candela decay distance lampada luce puntiforme
livello: base
prova: esegui
vedi: threejs.luce-spot, threejs.ombre-oggetti

Le intensità sono fisiche (candele): con scene da pochi metri servono valori come 20–100, non 1.

```js
import { PointLight } from 'three'

const lampada = new PointLight(0xffe0b0, 60, 0, 2)
lampada.position.set(0, 3, 0)
console.log(lampada.intensity, lampada.decay, lampada.position.y)
```

```uscita
60 2 3
```

## Luce a cono {#luce-spot}
sintassi: new SpotLight(colore, intensità, distanza, angolo, penombra, decadimento)
cosa: Un faro: un cono di luce che parte da un punto e guarda il `target`. `angle` è l’apertura in radianti, `penumbra` ammorbidisce il bordo.
cerca: SpotLight faro cono spot angle penumbra proiettore target luce a cono
livello: medio
prova: esegui
vedi: threejs.luce-puntiforme, threejs.ombre-qualita

`angle` massimo: `Math.PI / 2`.

```js
import { SpotLight } from 'three'

const faro = new SpotLight(0xffffff, 150, 30, Math.PI / 6, 0.3, 2)
faro.position.set(0, 8, 0)
faro.target.position.set(0, 0, 0)
console.log(faro.angle.toFixed(3), faro.penumbra)
```

```uscita
0.524 0.3
```

## Luce dal cielo e dal suolo {#luce-emisferica}
sintassi: new HemisphereLight(coloreCielo, coloreSuolo, intensità)
cosa: Due colori sfumati dall’alto verso il basso: ideale per un ambiente aperto, dove il cielo schiarisce e il terreno riflette.
cerca: HemisphereLight emisferica cielo suolo esterno sky ground luce ambiente naturale
livello: medio
prova: esegui
vedi: threejs.luce-ambiente

Non proietta ombre: affiancala a una luce direzionale.

```js
import { HemisphereLight } from 'three'

const cielo = new HemisphereLight(0x99ccff, 0x554433, 1)
console.log(cielo.color.getHexString(), cielo.groundColor.getHexString())
```

```uscita
99ccff 554433
```

## Attivare le ombre nel renderer {#ombre-renderer}
sintassi: renderer.shadowMap.enabled = true
cosa: Le ombre sono spente di default. Il primo passo è accenderle sul renderer; poi vanno attivate sulla luce e sugli oggetti.
cerca: shadowMap enabled PCFShadowMap VSMShadowMap tipo ombra morbida attivare renderer
livello: base
vedi: threejs.ombre-oggetti, threejs.ombre-qualita

`PCFShadowMap` dà bordi morbidi; `VSMShadowMap` più sfumati ma può avere artefatti. `PCFSoftShadowMap` è deprecato.

```js
import { WebGLRenderer, PCFShadowMap } from 'three'

const renderer = new WebGLRenderer({ antialias: true })
renderer.shadowMap.enabled = true
renderer.shadowMap.type = PCFShadowMap
document.body.appendChild(renderer.domElement)
```

## Far proiettare e ricevere le ombre {#ombre-oggetti}
sintassi: luce.castShadow = true; mesh.castShadow = true; suolo.receiveShadow = true
cosa: Tre interruttori: la luce deve proiettare, l’oggetto deve far ombra (`castShadow`) e la superficie deve riceverla (`receiveShadow`).
cerca: castShadow receiveShadow ombra proiettare ricevere luce oggetto suolo ombre non compaiono
livello: base
prova: esegui
vedi: threejs.ombre-renderer, threejs.ombre-qualita

Se manca uno solo dei tre passi, l’ombra non compare. Ricorda anche `renderer.shadowMap.enabled`.

```js
import { DirectionalLight, Mesh, BoxGeometry, PlaneGeometry, MeshStandardMaterial } from 'three'

const sole = new DirectionalLight(0xffffff, 2)
sole.castShadow = true
const materiale = new MeshStandardMaterial()
const cubo = new Mesh(new BoxGeometry(), materiale)
cubo.castShadow = true
const suolo = new Mesh(new PlaneGeometry(10, 10), materiale)
suolo.receiveShadow = true
console.log(sole.castShadow, cubo.castShadow, suolo.receiveShadow)
```

```uscita
true true true
```

## Regolare qualità e area dell’ombra {#ombre-qualita}
sintassi: luce.shadow.mapSize.set(2048, 2048); luce.shadow.camera.right = 10
cosa: `mapSize` è la risoluzione dell’ombra. La camera d’ombra decide quanta scena copre: più è stretta, più l’ombra è nitida.
cerca: shadow mapSize bias normalBias camera frustum ombra sgranata acne
livello: medio
prova: esegui
vedi: threejs.ombre-oggetti, threejs.helper-luce

Dopo aver cambiato la camera d’ombra chiama `updateProjectionMatrix()`. Se l’ombra ha righe o macchie, prova `luce.shadow.bias = -0.0005`.

```js
import { DirectionalLight } from 'three'

const sole = new DirectionalLight(0xffffff, 2)
sole.castShadow = true
sole.shadow.mapSize.set(2048, 2048)
const area = sole.shadow.camera
area.left = -10
area.right = 10
area.top = 10
area.bottom = -10
area.updateProjectionMatrix()
sole.shadow.bias = -0.0005
console.log(sole.shadow.mapSize.width, area.right, sole.shadow.bias)
```

```uscita
2048 10 -0.0005
```

## Vedere dove punta una luce {#helper-luce}
sintassi: new DirectionalLightHelper(luce, dimensione)
cosa: Gli helper disegnano una guida: la direzione della luce, o con `CameraHelper` l’area coperta dall’ombra. Si tolgono a lavoro finito.
cerca: DirectionalLightHelper SpotLightHelper PointLightHelper CameraHelper debug guida visualizzare
livello: medio
prova: esegui
vedi: threejs.ombre-qualita

```js
import { Scene, DirectionalLight, DirectionalLightHelper, CameraHelper } from 'three'

const scena = new Scene()
const sole = new DirectionalLight(0xffffff, 2)
sole.position.set(4, 8, 4)
scena.add(sole, new DirectionalLightHelper(sole, 1))
scena.add(new CameraHelper(sole.shadow.camera))
console.log(scena.children.length)
```

```uscita
3
```
