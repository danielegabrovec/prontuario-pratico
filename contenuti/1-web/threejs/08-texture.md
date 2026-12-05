---
argomento: texture
titolo: Texture e ambiente
intro: Immagini sulle superfici, mappe di rilievo, sfondi e illuminazione da un’immagine panoramica.
---

## Applicare una texture a un oggetto {#texture-carica}
sintassi: new TextureLoader().load(url)
cosa: `TextureLoader` carica un’immagine e restituisce subito la texture, che si riempie quando il file arriva. Si assegna al materiale con `map`.
cerca: TextureLoader map texture immagine superficie rivestire foto mattoni legno load
livello: base
vedi: threejs.texture-colorspace, threejs.texture-ripeti, threejs.ricetta-pianeta

Il percorso dell’immagine è relativo alla pagina. Per aspettare il caricamento usa `await caricatore.loadAsync(url)`.

```js
import { Mesh, BoxGeometry, MeshStandardMaterial, TextureLoader } from 'three'

const caricatore = new TextureLoader()
const mattoni = caricatore.load('mattoni.jpg')
const muro = new Mesh(
  new BoxGeometry(4, 2, 0.2),
  new MeshStandardMaterial({ map: mattoni })
)
```

## Colori corretti con colorSpace {#texture-colorspace}
sintassi: texture.colorSpace = SRGBColorSpace
cosa: Le texture di colore (foto, disegni) vanno dichiarate sRGB, altrimenti appaiono slavate. Quelle di dati (normali, rugosità) restano come sono.
cerca: colorSpace SRGBColorSpace sRGB encoding colori slavati chiari lavati NoColorSpace gamma
livello: base
prova: esegui
vedi: threejs.texture-carica, threejs.texture-normal

Il vecchio `texture.encoding` non esiste più. Il renderer scrive già in sRGB (`outputColorSpace`).

```js
import { Texture, SRGBColorSpace } from 'three'

const foto = new Texture()
console.log(JSON.stringify(foto.colorSpace))
foto.colorSpace = SRGBColorSpace
console.log(foto.colorSpace)
```

```uscita
""
srgb
```

## Ripetere una texture {#texture-ripeti}
sintassi: texture.wrapS = texture.wrapT = RepeatWrapping; texture.repeat.set(x, y)
cosa: Per coprire una grande superficie ripeti una piccola immagine: imposta `RepeatWrapping` su entrambi gli assi e il numero di ripetizioni.
cerca: repeat RepeatWrapping wrapS wrapT piastrelle mattonelle ripetizione tiling suolo pavimento offset
livello: base
prova: esegui
vedi: threejs.texture-carica, threejs.plane-geometry

Senza `RepeatWrapping` l’ultimo pixel viene allungato.

```js
import { Texture, RepeatWrapping } from 'three'

const piastrella = new Texture()
piastrella.wrapS = piastrella.wrapT = RepeatWrapping
piastrella.repeat.set(8, 8)
console.log(piastrella.wrapS === RepeatWrapping, piastrella.repeat.toArray())
```

```uscita
true [ 8, 8 ]
```

## Dare rilievo con una normal map {#texture-normal}
sintassi: new MeshStandardMaterial({ normalMap: texture })
cosa: Una normal map finge dettagli (fughe, rughe, graffi) senza aggiungere triangoli: cambia come la luce rimbalza. `normalScale` ne regola la forza.
cerca: normalMap normalScale rilievo bump dettagli normali mappa rilievo displacement
livello: medio
vedi: threejs.texture-colorspace, threejs.texture-roughness

Non impostare `colorSpace` sRGB sulla normal map: sono dati, non colori.

```js
import { MeshStandardMaterial, TextureLoader } from 'three'

const caricatore = new TextureLoader()
const muro = new MeshStandardMaterial({
  map: caricatore.load('mattoni.jpg'),
  normalMap: caricatore.load('mattoni-normale.jpg'),
})
muro.normalScale.set(0.8, 0.8)
```

## Rugosità e metallo da una mappa {#texture-roughness}
sintassi: new MeshStandardMaterial({ roughnessMap, metalnessMap })
cosa: `roughnessMap` e `metalnessMap` variano il materiale da punto a punto (un metallo graffiato, legno lucido a chiazze). Three.js legge la rugosità dal canale verde e il metallo dal blu.
cerca: roughnessMap metalnessMap aoMap ORM PBR mappa rugosità metallo canale verde blu
livello: avanzato
vedi: threejs.mesh-standard, threejs.texture-normal

Con un’unica immagine «ORM» (occlusione, rugosità, metallo) passi la stessa texture a entrambe le mappe.

```js
import { MeshStandardMaterial, TextureLoader } from 'three'

const caricatore = new TextureLoader()
const rm = caricatore.load('metallo-rm.jpg')
const metallo = new MeshStandardMaterial({
  roughnessMap: rm,
  metalnessMap: rm,
  roughness: 1,
  metalness: 1,
})
```

## Mettere uno sfondo con una panoramica {#sfondo-scena}
sintassi: scena.background = texture
cosa: `background` accetta un colore o una texture. Una foto panoramica a 360° (equirettangolare) richiede `EquirectangularReflectionMapping`.
cerca: background sfondo skybox panorama 360 equirettangolare cielo EquirectangularReflectionMapping CubeTexture
livello: medio
vedi: threejs.ambiente-hdr

`scena.backgroundBlurriness` (da 0 a 1) sfoca lo sfondo senza toccare le riflessioni.

```js
import { Scene, TextureLoader, EquirectangularReflectionMapping, SRGBColorSpace } from 'three'

const scena = new Scene()
const cielo = await new TextureLoader().loadAsync('cielo.jpg')
cielo.mapping = EquirectangularReflectionMapping
cielo.colorSpace = SRGBColorSpace
scena.background = cielo
scena.backgroundBlurriness = 0.1
```

## Illuminare con un’immagine HDR {#ambiente-hdr}
sintassi: scena.environment = texture
cosa: `environment` è la luce e il riflesso che tutti i materiali fisici prendono da un’immagine HDR panoramica: dà subito un aspetto realistico ai metalli.
cerca: environment HDR HDRI HDRLoader RGBELoader riflessi illuminazione ambientale IBL environmentIntensity
livello: medio
vedi: threejs.sfondo-scena, threejs.mesh-standard

Senza `environment` un metallo (`metalness: 1`) riflette il nulla e appare scuro. `RGBELoader` è deprecato dalla r180: al suo posto c’è `HDRLoader`.

```js
import { Scene, EquirectangularReflectionMapping } from 'three'
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'

const scena = new Scene()
const hdr = await new HDRLoader().loadAsync('studio.hdr')
hdr.mapping = EquirectangularReflectionMapping
scena.environment = hdr
scena.environmentIntensity = 1.2
```

## Disegnare una texture con il canvas 2D {#texture-canvas}
sintassi: new CanvasTexture(canvas)
cosa: Una texture può nascere da un `<canvas>` 2D: scrivi testo, grafici o etichette e usali come immagine sulla superficie 3D.
cerca: CanvasTexture canvas 2D testo etichetta scritta needsUpdate disegnare texture dinamica
livello: medio
vedi: threejs.texture-colorspace, dom.canvas-contesto

Se ridisegni il canvas dopo la creazione, imposta `texture.needsUpdate = true`.

```js
import { CanvasTexture, SRGBColorSpace, Mesh, PlaneGeometry, MeshBasicMaterial } from 'three'

const canvas = document.createElement('canvas')
canvas.width = canvas.height = 256
const ctx = canvas.getContext('2d')
ctx.fillStyle = 'gold'
ctx.fillRect(0, 0, 256, 256)
ctx.fillStyle = '#222'
ctx.font = '64px sans-serif'
ctx.fillText('Anna', 40, 140)

const texture = new CanvasTexture(canvas)
texture.colorSpace = SRGBColorSpace
const targa = new Mesh(new PlaneGeometry(2, 2), new MeshBasicMaterial({ map: texture }))
```

## Mantenere nitida una texture inclinata {#texture-anisotropia}
sintassi: texture.anisotropy = renderer.capabilities.getMaxAnisotropy()
cosa: Su suoli e pareti viste di striscio la texture si sfoca. Il filtro anisotropico la mantiene nitida a poco costo; il massimo dipende dalla scheda.
cerca: anisotropy anisotropia filtro nitidezza sfocata suolo obliquo mipmap capabilities getMaxAnisotropy
livello: avanzato
vedi: threejs.texture-ripeti

Valori tipici: 4, 8 o 16.

```js
import { WebGLRenderer, TextureLoader } from 'three'

const renderer = new WebGLRenderer()
const asfalto = new TextureLoader().load('asfalto.jpg')
asfalto.anisotropy = renderer.capabilities.getMaxAnisotropy()
console.log(asfalto.anisotropy)
```
