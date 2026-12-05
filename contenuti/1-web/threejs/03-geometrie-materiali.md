---
argomento: geometrie-materiali
titolo: Geometrie, materiali e oggetti
intro: Forme, aspetto delle superfici, colori e come posizionare gli oggetti nella scena.
---

## Creare un parallelepipedo {#box-geometry}
sintassi: new BoxGeometry(larghezza, altezza, profondità)
cosa: La geometria di un cubo o di un mattone, centrata nell’origine. Da sola è solo la forma: per vederla serve una mesh con un materiale.
cerca: BoxGeometry cubo scatola box mattone forma geometria parameters
livello: base
prova: esegui
vedi: threejs.mesh, threejs.sphere-geometry

Senza argomenti crea un cubo di lato 1.

```js
import { BoxGeometry } from 'three'

const geometria = new BoxGeometry(2, 1, 1)
console.log(geometria.parameters.width, geometria.parameters.height)
console.log(geometria.attributes.position.count)
```

```uscita
2 1
24
```

## Creare una sfera {#sphere-geometry}
sintassi: new SphereGeometry(raggio, segmentiLarghezza, segmentiAltezza)
cosa: Una sfera: più segmenti la rendono più liscia ma più pesante. Con 32 e 16 il risultato è già morbido.
cerca: SphereGeometry sfera palla pianeta raggio segmenti widthSegments heightSegments
livello: base
prova: esegui
vedi: threejs.box-geometry, threejs.ricetta-pianeta

```js
import { SphereGeometry } from 'three'

const geometria = new SphereGeometry(1, 32, 16)
console.log(geometria.parameters.radius)
console.log(geometria.attributes.position.count)
```

```uscita
1
561
```

## Creare un piano {#plane-geometry}
sintassi: new PlaneGeometry(larghezza, altezza)
cosa: Un rettangolo piatto. Nasce in verticale, rivolto verso +Z: per un suolo ruotalo di −90 gradi sull’asse X.
cerca: PlaneGeometry piano suolo pavimento terreno rettangolo ruotare rotation
livello: base
prova: esegui
vedi: threejs.side-doppio, threejs.ombre-oggetti

Il piano si vede da un lato solo, finché non usi `side: DoubleSide`.

```js
import { Mesh, PlaneGeometry, MeshStandardMaterial } from 'three'

const suolo = new Mesh(new PlaneGeometry(10, 10), new MeshStandardMaterial({ color: 0x888888 }))
suolo.rotation.x = -Math.PI / 2
suolo.receiveShadow = true
console.log(suolo.rotation.x.toFixed(2), suolo.receiveShadow)
```

```uscita
-1.57 true
```

## Creare un cilindro o un cono {#cylinder-geometry}
sintassi: new CylinderGeometry(raggioSopra, raggioSotto, altezza, segmenti)
cosa: Un cilindro; con `raggioSopra` a 0 diventa un cono. Esiste anche `ConeGeometry(raggio, altezza, segmenti)`.
cerca: CylinderGeometry ConeGeometry cilindro cono tubo colonna raggio altezza
livello: medio
prova: esegui
vedi: threejs.box-geometry

```js
import { CylinderGeometry, ConeGeometry } from 'three'

const colonna = new CylinderGeometry(0.5, 0.5, 3, 24)
const cono = new CylinderGeometry(0, 1, 2, 24)
const cono2 = new ConeGeometry(1, 2, 24)
console.log(colonna.parameters.height, cono.parameters.radiusTop, cono2.parameters.radius)
```

```uscita
3 0 1
```

## Creare una geometria personalizzata {#buffer-geometry}
sintassi: geometria.setAttribute('position', new BufferAttribute(array, 3))
cosa: Una `BufferGeometry` si costruisce da zero con un array di coordinate; `computeVertexNormals` calcola le normali per la luce.
cerca: BufferGeometry BufferAttribute Float32Array vertici triangolo setAttribute position normali indici
livello: avanzato
prova: esegui
vedi: threejs.mesh

Ogni gruppo di tre numeri è un vertice, ogni gruppo di tre vertici un triangolo. Metti i vertici in senso antiorario: quello è il lato visibile.

```js
import { BufferGeometry, BufferAttribute } from 'three'

const vertici = new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0])
const geometria = new BufferGeometry()
geometria.setAttribute('position', new BufferAttribute(vertici, 3))
geometria.computeVertexNormals()
console.log(geometria.attributes.position.count, geometria.attributes.normal.getZ(0))
```

```uscita
3 1
```

## Materiale senza luci {#mesh-basic}
sintassi: new MeshBasicMaterial({ color })
cosa: Il materiale più semplice: tinta unita che ignora luci e ombre. Utile per sfondi, linee guida e per provare una scena al buio.
cerca: MeshBasicMaterial colore piatto unlit senza luce tinta unita color
livello: base
prova: esegui
vedi: threejs.mesh-standard

```js
import { MeshBasicMaterial } from 'three'

const materiale = new MeshBasicMaterial({ color: 0xff6600 })
console.log(materiale.type, materiale.color.getHexString())
```

```uscita
MeshBasicMaterial ff6600
```

## Materiale realistico {#mesh-standard}
sintassi: new MeshStandardMaterial({ color, roughness, metalness })
cosa: Il materiale fisico di tutti i giorni: reagisce alle luci. `roughness` va da 0 (specchio) a 1 (opaco), `metalness` da 0 a 1.
cerca: MeshStandardMaterial PBR roughness metalness rugosità metallo realistico luci
livello: base
prova: esegui
vedi: threejs.mesh-physical, threejs.luce-direzionale

Senza luci nella scena un `MeshStandardMaterial` appare nero.

```js
import { MeshStandardMaterial } from 'three'

const metallo = new MeshStandardMaterial({ color: '#b0b8c0', roughness: 0.3, metalness: 1 })
console.log(metallo.roughness, metallo.metalness)
```

```uscita
0.3 1
```

## Vernice, vetro e altri effetti avanzati {#mesh-physical}
sintassi: new MeshPhysicalMaterial({ clearcoat, transmission, ior })
cosa: Estende il materiale standard con strato di vernice (`clearcoat`), trasparenza fisica (`transmission`) e indice di rifrazione (`ior`).
cerca: MeshPhysicalMaterial clearcoat transmission vetro vernice auto rifrazione ior sheen
livello: avanzato
prova: esegui
vedi: threejs.mesh-standard

È più costoso da disegnare: usalo solo sugli oggetti che ne hanno bisogno.

```js
import { MeshPhysicalMaterial } from 'three'

const vetro = new MeshPhysicalMaterial({ transmission: 1, roughness: 0.05, ior: 1.5, thickness: 0.5 })
const vernice = new MeshPhysicalMaterial({ color: 'crimson', clearcoat: 1 })
console.log(vetro.transmission, vernice.clearcoat)
```

```uscita
1 1
```

## Lavorare con i colori {#colore}
sintassi: new Color('tomato'); colore.setHSL(tinta, saturazione, luminosità)
cosa: `Color` accetta nomi CSS, stringhe esadecimali e numeri. Ha metodi per cambiare tinta, mescolare due colori e leggere l’esadecimale.
cerca: Color colore hex HSL lerp mescolare tinta rgb nome css getHexString set
livello: base
prova: esegui
vedi: threejs.mesh-basic, threejs.texture-colorspace

Tinta, saturazione e luminosità vanno da 0 a 1. `lerp` mescola in spazio lineare: per questo il viola esce `bc00bc` e non `800080`.

```js
import { Color } from 'three'

const colore = new Color('tomato')
console.log(colore.getHexString())
colore.setHSL(0, 1, 0.5)
console.log(colore.getHexString())
const viola = new Color(0xff0000).lerp(new Color(0x0000ff), 0.5)
console.log(viola.getHexString())
```

```uscita
ff6347
ff0000
bc00bc
```

## Rendere un materiale trasparente {#trasparenza}
sintassi: new MeshStandardMaterial({ transparent: true, opacity: 0.5 })
cosa: Con `transparent: true` il valore `opacity` (da 0 a 1) viene applicato. Senza quel flag `opacity` non ha effetto.
cerca: opacity transparent trasparenza alpha vetro fantasma semitrasparente depthWrite
livello: medio
prova: esegui
vedi: threejs.side-doppio

Gli oggetti trasparenti si ordinano in base alla distanza: se si sovrappongono male prova `depthWrite: false`.

```js
import { MeshStandardMaterial } from 'three'

const fantasma = new MeshStandardMaterial({ color: 'white', transparent: true, opacity: 0.4 })
console.log(fantasma.transparent, fantasma.opacity)
```

```uscita
true 0.4
```

## Vedere la struttura a fili {#wireframe}
sintassi: materiale.wireframe = true
cosa: Disegna solo i bordi dei triangoli. Serve per controllare la densità di una geometria o per un effetto tecnico.
cerca: wireframe fili reticolo maglia bordi triangoli struttura mesh debug
livello: base
prova: esegui
vedi: threejs.box-geometry

```js
import { MeshBasicMaterial } from 'three'

const materiale = new MeshBasicMaterial({ color: 0x00ffcc, wireframe: true })
console.log(materiale.wireframe)
materiale.wireframe = false
console.log(materiale.wireframe)
```

```uscita
true
false
```

## Creare una mesh {#mesh}
sintassi: new Mesh(geometria, materiale)
cosa: La mesh unisce una forma e un aspetto: è l’oggetto visibile. Si aggiunge alla scena con `scena.add(mesh)`.
cerca: Mesh oggetto geometria materiale add scena aggiungere cubo visibile
livello: base
prova: esegui
vedi: threejs.trasformazioni, threejs.group

Più mesh possono condividere la stessa geometria o lo stesso materiale.

```js
import { Scene, Mesh, BoxGeometry, MeshStandardMaterial } from 'three'

const scena = new Scene()
const cubo = new Mesh(new BoxGeometry(), new MeshStandardMaterial({ color: 'orange' }))
scena.add(cubo)
console.log(cubo.type, scena.children.length, cubo.parent === scena)
```

```uscita
Mesh 1 true
```

## Raggruppare più oggetti {#group}
sintassi: new Group(); gruppo.add(oggetto)
cosa: Un `Group` è un contenitore senza forma: muovendo o ruotando il gruppo si muovono tutti i figli insieme.
cerca: Group gruppo figli parent add raggruppare gerarchia getWorldPosition
livello: base
prova: esegui
vedi: threejs.trasformazioni

La posizione di un figlio è relativa al gruppo; `getWorldPosition` dà quella assoluta.

```js
import { Group, Mesh, SphereGeometry, MeshBasicMaterial, Vector3 } from 'three'

const gruppo = new Group()
const ruota = new Mesh(new SphereGeometry(0.5), new MeshBasicMaterial())
ruota.position.x = 2
gruppo.add(ruota)
gruppo.position.y = 1
console.log(ruota.getWorldPosition(new Vector3()).toArray())
```

```uscita
[ 2, 1, 0 ]
```

## Posizionare, ruotare e scalare {#trasformazioni}
sintassi: oggetto.position.set(x, y, z); oggetto.rotation.y; oggetto.scale.set(x, y, z)
cosa: Ogni oggetto ha `position`, `rotation` (in radianti) e `scale`. Per i gradi usa `MathUtils.degToRad`.
cerca: position rotation scale radianti gradi degToRad muovere ruotare ingrandire setScalar Euler
livello: base
prova: esegui
vedi: threejs.mesh, threejs.ruota-nel-tempo

```js
import { Mesh, BoxGeometry, MeshBasicMaterial, MathUtils } from 'three'

const cubo = new Mesh(new BoxGeometry(), new MeshBasicMaterial())
cubo.position.set(1, 2, 3)
cubo.rotation.y = MathUtils.degToRad(90)
cubo.scale.setScalar(2)
console.log(cubo.position.toArray(), cubo.rotation.y.toFixed(3), cubo.scale.x)
```

```uscita
[ 1, 2, 3 ] 1.571 2
```

## Vedere entrambi i lati di una superficie {#side-doppio}
sintassi: new MeshStandardMaterial({ side: DoubleSide })
cosa: Di solito si disegna solo il lato frontale dei triangoli. `DoubleSide` mostra anche il retro: serve per piani, foglie, bandiere.
cerca: side DoubleSide BackSide FrontSide retro faccia invisibile culling piano scompare
livello: medio
prova: esegui
vedi: threejs.plane-geometry

`BackSide` mostra solo l’interno: utile per una stanza o un cielo.

```js
import { MeshStandardMaterial, DoubleSide } from 'three'

const bandiera = new MeshStandardMaterial({ color: 'red', side: DoubleSide })
console.log(bandiera.side === DoubleSide, bandiera.side)
```

```uscita
true 2
```
