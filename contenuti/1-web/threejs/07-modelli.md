---
argomento: modelli
titolo: Modelli 3D
intro: Caricare file glTF, sistemarli nella scena e gestire quelli compressi.
---

## Caricare un modello glTF {#gltf-carica}
sintassi: new GLTFLoader().load(url, alCaricamento)
cosa: glTF è il formato 3D del web (`.glb` o `.gltf`). Il risultato ha `gltf.scene`, il modello da aggiungere alla scena, e `gltf.animations`.
cerca: GLTFLoader glb gltf carica modello 3D load callback file asset CORS file://
livello: base
vedi: threejs.gltf-async, threejs.ricetta-carica-modello

Il file va servito da un server (anche locale): aprire la pagina con `file://` blocca il caricamento.

```js
import { Scene } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

const scena = new Scene()
const caricatore = new GLTFLoader()
caricatore.load('auto.glb', (gltf) => {
  scena.add(gltf.scene)
}, undefined, (errore) => {
  console.error('Modello non caricato', errore)
})
```

## Caricare un modello con await {#gltf-async}
sintassi: const gltf = await caricatore.loadAsync(url)
cosa: `loadAsync` restituisce una promessa: il codice è più lineare e gli errori si prendono con `try` e `catch`.
cerca: loadAsync await promise promessa async GLTFLoader caricare asincrono errore try catch
livello: base
vedi: threejs.gltf-carica, threejs.gltf-avanzamento, js.top-level-await

Nei moduli ES `await` si può usare anche fuori da una funzione.

```js
import { Scene } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

const scena = new Scene()
try {
  const gltf = await new GLTFLoader().loadAsync('auto.glb')
  scena.add(gltf.scene)
} catch (errore) {
  console.error('Modello non caricato', errore)
}
```

## Centrare e scalare un modello {#gltf-centra-scala}
sintassi: new Box3().setFromObject(oggetto)
cosa: I modelli arrivano con misure e origini qualsiasi. `Box3` ne dà ingombro e centro: scala fino alla misura voluta, poi riporta il centro nell’origine.
cerca: Box3 setFromObject getSize getCenter scala centrare dimensione modello troppo grande bounding box
livello: medio
prova: esegui
vedi: threejs.gltf-carica

Scala prima, centra dopo: lo scalamento sposta anche il centro.

```js
import { Box3, Vector3, Mesh, BoxGeometry, MeshBasicMaterial, Group } from 'three'

function centraEScala(oggetto, lato) {
  const misure = new Box3().setFromObject(oggetto).getSize(new Vector3())
  oggetto.scale.multiplyScalar(lato / Math.max(misure.x, misure.y, misure.z))
  const centro = new Box3().setFromObject(oggetto).getCenter(new Vector3())
  oggetto.position.sub(centro)
}

const modello = new Group().add(new Mesh(new BoxGeometry(4, 2, 2), new MeshBasicMaterial()))
modello.position.x = 10
centraEScala(modello, 2)
const scatola = new Box3().setFromObject(modello)
console.log(scatola.getSize(new Vector3()).toArray(), scatola.getCenter(new Vector3()).toArray())
```

```uscita
[ 2, 1, 1 ] [ 0, 0, 0 ]
```

## Attivare le ombre su tutto il modello {#gltf-ombre}
sintassi: gltf.scene.traverse((parte) => { … })
cosa: Un modello è fatto di molte mesh annidate. `traverse` le visita tutte: riconosci le mesh con `instanceof Mesh` e imposta `castShadow` e `receiveShadow`.
cerca: traverse castShadow receiveShadow ombre modello gltf instanceof Mesh ogni parte figli
livello: medio
prova: esegui
vedi: threejs.ombre-oggetti, threejs.gltf-carica

Il modello non proietta ombre di suo: i due flag partono da `false`.

```js
import { Group, Mesh, BoxGeometry, MeshBasicMaterial } from 'three'

const modello = new Group()
modello.add(new Mesh(new BoxGeometry(), new MeshBasicMaterial()))
modello.add(new Group().add(new Mesh(new BoxGeometry(), new MeshBasicMaterial())))

let conOmbra = 0
modello.traverse((parte) => {
  if (parte instanceof Mesh) {
    parte.castShadow = true
    parte.receiveShadow = true
    conOmbra++
  }
})
console.log(conOmbra)
```

```uscita
2
```

## Trovare una parte del modello per nome {#gltf-trova-nome}
sintassi: oggetto.getObjectByName(nome)
cosa: Ogni parte di un glTF ha il nome dato nel programma di modellazione. `getObjectByName` la trova in profondità, per muoverla o cambiarne il materiale.
cerca: getObjectByName nome parte ruota porta nodo trovare figlio cercare modello name
livello: medio
prova: esegui
vedi: threejs.gltf-carica

Restituisce `undefined` se il nome non esiste: controlla prima di usarlo.

```js
import { Group, Mesh, BoxGeometry, MeshBasicMaterial } from 'three'

const auto = new Group()
const ruota = new Mesh(new BoxGeometry(), new MeshBasicMaterial())
ruota.name = 'Ruota'
auto.add(new Group().add(ruota))

const trovata = auto.getObjectByName('Ruota')
trovata?.rotateZ(Math.PI)
console.log(trovata === ruota, ruota.rotation.z.toFixed(2), auto.getObjectByName('Porta'))
```

```uscita
true 3.14 undefined
```

## Mostrare l’avanzamento del caricamento {#gltf-avanzamento}
sintassi: const gestore = new LoadingManager(); new GLTFLoader(gestore)
cosa: Un `LoadingManager` conta tutti i file caricati dai suoi caricatori e avvisa a ogni passo con `onProgress` e alla fine con `onLoad`.
cerca: LoadingManager onProgress onLoad onError barra caricamento progress spinner avanzamento percentuale
livello: medio
vedi: threejs.gltf-async

Passa lo stesso gestore anche al `TextureLoader`: la barra conta modello e texture insieme.

```js
import { LoadingManager, TextureLoader } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

const barra = document.querySelector('progress')
const gestore = new LoadingManager()
gestore.onProgress = (url, fatti, totale) => {
  barra.value = fatti / totale
}
gestore.onLoad = () => {
  barra.hidden = true
}

const modello = new GLTFLoader(gestore)
const texture = new TextureLoader(gestore)
```

## Caricare modelli compressi con Draco {#gltf-draco}
sintassi: caricatore.setDRACOLoader(new DRACOLoader())
cosa: I glTF compressi con Draco sono molto più leggeri. Serve un `DRACOLoader` con il percorso dei decodificatori, che stanno dentro `three`.
cerca: DRACOLoader Draco compressione glb setDecoderPath decoder gltf-transform No DRACOLoader instance provided
livello: avanzato
vedi: threejs.gltf-carica

Copia la cartella `node_modules/three/examples/jsm/libs/draco/` tra i file pubblici del sito e passa quel percorso a `setDecoderPath`.

```js
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'

const draco = new DRACOLoader()
draco.setDecoderPath('/draco/')

const caricatore = new GLTFLoader()
caricatore.setDRACOLoader(draco)
const gltf = await caricatore.loadAsync('statua.glb')
console.log(gltf.scene.children.length)
```
