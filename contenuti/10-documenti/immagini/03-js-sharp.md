---
argomento: js-sharp
titolo: JavaScript con sharp
intro: sharp (`npm install sharp`) usa libvips: è veloce e lavora con file, buffer e flussi. Ogni operazione costruisce una pipeline e parte solo con `toFile`, `toBuffer` o `metadata`, tutte asincrone.
---

## Aprire un’immagine {#js-apri}
sintassi: sharp(percorso | buffer)
cosa: `sharp(...)` non legge niente subito: crea una pipeline a cui aggiungi operazioni. L’immagine viene decodificata solo quando chiedi un risultato (`toFile`, `toBuffer`, `metadata`).
cerca: sharp aprire immagine caricare file jpg png libvips import pipeline lazy sharp()
concetto: immagine.apri
livello: base
vedi: immagini.py-apri, immagini.cs-apri, immagini.java-apri, immagini.rust-apri, immagini.go-apri

Tutti i metodi che producono un risultato restituiscono una `Promise`: usa `await` in un modulo ES.

```js
import sharp from 'sharp'

const immagine = sharp('foto.jpg')
const info = await immagine.metadata()
console.log(info.format, info.width, info.height)
```

```uscita
jpeg 640 480
```

## Ridimensionare un’immagine {#js-ridimensiona}
sintassi: sharp(file).resize(larghezza, altezza, { fit })
cosa: `resize` scala l’immagine. Con entrambe le misure il comportamento predefinito è `fit: 'cover'`: riempie il riquadro ritagliando, senza deformare. Per deformare usa `fit: 'fill'`.
cerca: sharp resize ridimensionare scalare larghezza altezza fit cover fill kernel lanczos3 deformare
concetto: immagine.ridimensiona
livello: base
vedi: immagini.py-ridimensiona, immagini.cs-ridimensiona, immagini.java-ridimensiona, immagini.rust-ridimensiona, immagini.go-ridimensiona, dom.immagine-ridimensiona

Passando solo `larghezza` l’altezza segue le proporzioni. Il filtro predefinito è `lanczos3`; cambialo con `kernel`.

```js
import sharp from 'sharp'

const { info } = await sharp('foto.jpg')
  .resize(320, 240, { fit: 'fill' })
  .toBuffer({ resolveWithObject: true })
console.log(info.width, info.height)
```

```uscita
320 240
```

## Far entrare l’immagine in un riquadro {#js-adatta}
sintassi: resize({ width, height, fit: 'inside' })
cosa: Con `fit: 'inside'` l’immagine mantiene le proporzioni e sta dentro il riquadro. Con `fit: 'contain'` il risultato ha le misure del riquadro e gli spazi vuoti sono colorati con `background`.
cerca: sharp fit inside contain proporzioni aspect ratio riquadro box letterbox background
concetto: immagine.adatta
livello: base
vedi: immagini.py-proporzioni, immagini.js-miniatura, immagini.js-riempi

Gli altri valori di `fit` sono `cover` (riempie e taglia), `fill` (deforma) e `outside`.

```js
import sharp from 'sharp'

const dentro = await sharp('foto.jpg')
  .resize({ width: 200, height: 200, fit: 'inside' })
  .toBuffer({ resolveWithObject: true })
const riquadro = await sharp('foto.jpg')
  .resize({ width: 200, height: 200, fit: 'contain', background: '#ffffff' })
  .toBuffer({ resolveWithObject: true })
console.log(dentro.info.width, dentro.info.height, riquadro.info.width, riquadro.info.height)
```

```uscita
200 150 200 200
```

## Creare una miniatura {#js-miniatura}
sintassi: resize({ width, height, fit: 'inside', withoutEnlargement: true }).toFile(nome)
cosa: `withoutEnlargement` impedisce di ingrandire le immagini già piccole. `toFile` sceglie il formato dall’estensione e restituisce le informazioni del file scritto.
cerca: sharp miniatura thumbnail anteprima withoutEnlargement toFile ridurre galleria icona
concetto: immagine.miniatura
livello: base
vedi: immagini.py-miniatura, immagini.cs-ridimensiona, immagini.rust-miniatura, immagini.go-adatta

`toFile` non può scrivere sullo stesso file che sta leggendo: usa un nome diverso.

```js
import sharp from 'sharp'

const info = await sharp('foto.jpg')
  .resize({ width: 100, height: 100, fit: 'inside', withoutEnlargement: true })
  .toFile('miniatura.png')
console.log(info.format, info.width, info.height)
```

```uscita
png 100 75
```

## Riempire un riquadro ritagliando {#js-riempi}
sintassi: resize({ width, height, fit: 'cover', position })
cosa: `cover` scala finché l’immagine copre il riquadro e taglia l’eccesso. `position` sceglie la parte da tenere: `'top'`, `'left'`… oppure `'attention'` e `'entropy'`, che cercano la zona più viva.
cerca: sharp cover position attention entropy ritaglio intelligente avatar quadrato crop smartcrop
livello: medio
vedi: immagini.py-riempi, immagini.cs-adatta, immagini.go-adatta

`position: 'attention'` privilegia le zone con più saturazione e dettaglio, utile per le miniature di fotografie.

```js
import sharp from 'sharp'

const { info } = await sharp('foto.jpg')
  .resize({ width: 200, height: 200, fit: 'cover', position: 'attention' })
  .toBuffer({ resolveWithObject: true })
console.log(info.width, info.height)
```

```uscita
200 200
```

## Ritagliare una zona {#js-ritaglia}
sintassi: extract({ left, top, width, height })
cosa: `extract` taglia il rettangolo indicato. Se esce dall’immagine sharp dà errore invece di riempire.
cerca: sharp extract ritagliare crop regione left top width height area tagliare porzione
concetto: immagine.ritaglia
livello: base
vedi: immagini.py-ritaglia, immagini.cs-ritaglia, immagini.java-ritaglia, immagini.rust-ritaglia, immagini.go-ritaglia

L’errore tipico è «extract_area: bad extract area»: controlla che `left + width` e `top + height` non superino le misure.

```js
import sharp from 'sharp'

const { info } = await sharp('foto.jpg')
  .extract({ left: 100, top: 50, width: 200, height: 200 })
  .toBuffer({ resolveWithObject: true })
console.log(info.width, info.height)
```

```uscita
200 200
```

## Ruotare un’immagine {#js-ruota}
sintassi: rotate(angolo, { background })
cosa: `rotate(90)` ruota di multipli di 90 gradi senza perdite. Per altri angoli la tela si ingrandisce e gli angoli vuoti si colorano con `background`. Senza argomenti applica l’orientamento EXIF.
cerca: sharp rotate ruotare gradi angolo background raddrizzare inclinare 90 180 270
concetto: immagine.ruota
livello: base
vedi: immagini.py-ruota, immagini.cs-ruota, immagini.java-ruota, immagini.go-ruota, immagini.js-orientamento

L’angolo è in senso orario, al contrario di Pillow.

```js
import sharp from 'sharp'

const dritta = await sharp('foto.jpg').rotate(90).toBuffer({ resolveWithObject: true })
const storta = await sharp('foto.jpg')
  .rotate(15, { background: '#ffffff' })
  .toBuffer({ resolveWithObject: true })
console.log(dritta.info.width, dritta.info.height, storta.info.width > 640)
```

```uscita
480 640 true
```

## Specchiare un’immagine {#js-specchia}
sintassi: flop() · flip()
cosa: `flop()` specchia da sinistra a destra, `flip()` da sopra a sotto. I nomi sono facili da confondere: `flop` è l’orizzontale.
cerca: sharp flip flop specchio specchiare capovolgere ribaltare orizzontale verticale mirror
livello: base
concetto: immagine.specchia
vedi: immagini.py-specchia, immagini.cs-ruota, immagini.java-ruota, immagini.go-ruota

L’operazione è esatta, senza ricampionamento.

```js
import sharp from 'sharp'

const originale = await sharp('foto.jpg').raw().toBuffer()
const specchiata = await sharp('foto.jpg').flop().raw().toBuffer()
const ultimoPixelDellaRiga = (640 - 1) * 3
console.log(specchiata[0] === originale[ultimoPixelDellaRiga])
```

```uscita
true
```

## Convertire in un altro formato {#js-converti}
sintassi: .png() · .jpeg() · .webp() · .avif() · .toFormat(nome) · .toFile(nome)
cosa: `toFile` deduce il formato dall’estensione. Per scegliere il formato e le sue opzioni usa i metodi `png()`, `jpeg()`, `webp()`, `avif()`; per i buffer sono obbligatori.
cerca: sharp convertire png in jpg jpeg webp avif tiff toFormat toFile estensione
concetto: immagine.converti
livello: base
vedi: immagini.py-converti, immagini.py-webp, immagini.cs-converti, immagini.java-converti, immagini.rust-converti, immagini.go-converti, dom.canvas-esporta

`webp({ quality: 80 })` e `avif({ quality: 50 })` comprimono meglio di JPEG; AVIF è lento da codificare.

```js
import sharp from 'sharp'

const png = await sharp('foto.jpg').toFile('foto.png')
const webp = await sharp('foto.jpg').webp({ quality: 80 }).toFile('foto.webp')
console.log(png.format, webp.format, webp.width)
```

```uscita
png webp 640
```

## Impostare la qualità di un JPEG {#js-qualita}
sintassi: jpeg({ quality, mozjpeg, progressive })
cosa: `quality` va da 1 a 100 (predefinito 80). Con `mozjpeg: true` sharp usa l’encoder di Mozilla, che a parità di qualità produce file più piccoli.
cerca: sharp jpeg quality qualità mozjpeg progressive compressione peso file ridurre dimensione
livello: base
vedi: immagini.py-qualita-jpeg, immagini.cs-converti, immagini.java-converti, immagini.go-converti

Anche `png({ compressionLevel: 9 })` e `webp({ lossless: true })` regolano il peso, ognuno con le sue opzioni.

```js
import sharp from 'sharp'

const alta = await sharp('foto.jpg').jpeg({ quality: 95 }).toBuffer()
const bassa = await sharp('foto.jpg').jpeg({ quality: 30, mozjpeg: true }).toBuffer()
console.log(alta.length > bassa.length)
```

```uscita
true
```

## Appiattire la trasparenza su uno sfondo {#js-sfondo}
sintassi: flatten({ background })
cosa: `flatten` toglie il canale alfa appoggiando l’immagine su un colore pieno: serve prima di salvare in JPEG un PNG trasparente.
cerca: sharp flatten trasparenza alfa sfondo bianco png jpeg rimuovere alpha background
concetto: immagine.sfondo
livello: base
vedi: immagini.py-togli-trasparenza, immagini.cs-sfondo, immagini.java-sfondo

Senza `flatten` sharp scarta il canale alfa e i pixel trasparenti diventano, di solito, neri.

```js
import sharp from 'sharp'

const { info } = await sharp('logo.png')
  .flatten({ background: '#ffffff' })
  .jpeg({ quality: 90 })
  .toBuffer({ resolveWithObject: true })
console.log(info.format, info.channels)
```

```uscita
jpeg 3
```

## Convertire in scala di grigi e regolare i colori {#js-grigi}
sintassi: grayscale() · negate() · threshold(valore) · modulate({ brightness, saturation, hue })
cosa: `grayscale()` fa i grigi, `negate()` il negativo, `threshold(128)` bianco e nero puri; `modulate` regola luminosità, saturazione e tonalità con fattori (1 = invariato).
cerca: sharp grayscale grigi bianco e nero negate threshold modulate luminosità saturazione tonalità
livello: medio
vedi: immagini.py-grigi, immagini.py-regola, immagini.py-soglia, immagini.cs-filtri, immagini.go-sfoca

I filtri si concatenano nella stessa pipeline, nell’ordine in cui li scrivi.

```js
import sharp from 'sharp'

const { info } = await sharp('foto.jpg')
  .modulate({ brightness: 1.2, saturation: 1.3 })
  .grayscale()
  .toBuffer({ resolveWithObject: true })
console.log(info.channels, info.width)
```

```uscita
3 640
```

## Sfocare e rendere più nitida {#js-sfoca}
sintassi: blur(sigma) · sharpen()
cosa: `blur(sigma)` sfoca in modo gaussiano (sigma da 0,3 a 1000); `sharpen()` aumenta la nitidezza, di solito dopo un ridimensionamento.
cerca: sharp blur sfocare sfocatura gaussiana sharpen nitidezza sigma filtro
concetto: immagine.sfoca
livello: base
vedi: immagini.py-sfoca, immagini.py-nitidezza, immagini.cs-filtri, immagini.rust-sfoca, immagini.go-sfoca

`blur()` senza argomenti fa una sfocatura leggera e veloce.

```js
import sharp from 'sharp'

const { info } = await sharp('foto.jpg')
  .resize(320)
  .sharpen()
  .blur(2)
  .toBuffer({ resolveWithObject: true })
console.log(info.width, info.height)
```

```uscita
320 240
```

## Leggere i pixel {#js-pixel}
sintassi: raw().toBuffer({ resolveWithObject: true })
cosa: `raw()` restituisce i pixel grezzi in un buffer: un byte per canale, riga per riga. Il pixel `(x, y)` comincia all’indice `(y * larghezza + x) * canali`.
cerca: sharp raw pixel buffer rgb leggere colore coordinate x y canali byte
concetto: immagine.pixel
livello: medio
vedi: immagini.py-pixel, immagini.cs-pixel, immagini.java-pixel, immagini.rust-pixel, immagini.go-pixel

Con `ensureAlpha()` ottieni sempre quattro canali (RGBA): comodo per trattare ogni immagine allo stesso modo.

```js
import sharp from 'sharp'

const { data, info } = await sharp('foto.jpg').raw().toBuffer({ resolveWithObject: true })
const x = 0
const y = 0
const inizio = (y * info.width + x) * info.channels
console.log([...data.subarray(inizio, inizio + 3)], data.length)
```

```uscita
[ 40, 91, 200 ] 921600
```

## Aprire un’immagine da un buffer {#js-byte}
sintassi: sharp(buffer)
cosa: `sharp` accetta direttamente un `Buffer` (un upload, la risposta di una richiesta HTTP). Il formato viene riconosciuto dal contenuto.
cerca: sharp buffer memoria upload fetch arrayBuffer leggere da byte stream http risposta
livello: medio
concetto: immagine.da-byte
vedi: immagini.py-da-byte

Da un `ArrayBuffer` o `Uint8Array` usa `Buffer.from(dati)`.

```js
import { readFile } from 'node:fs/promises'
import sharp from 'sharp'

const dati = await readFile('foto.jpg')
const info = await sharp(dati).metadata()
console.log(Buffer.isBuffer(dati), info.format, info.width)
```

```uscita
true jpeg 640
```

## Ottenere i byte o il testo base64 {#js-in-byte}
sintassi: await sharp(...).png().toBuffer()
cosa: `toBuffer()` restituisce i byte del file codificato, senza scrivere su disco. Con `toString('base64')` ottieni il testo per un `data:` URL.
cerca: sharp toBuffer base64 data url byte memoria buffer risposta http inviare immagine
livello: medio
concetto: immagine.in-byte
vedi: immagini.py-in-byte

Per un `data:` URL il testo completo è `data:image/png;base64,` seguito dal base64.

```js
import sharp from 'sharp'

const png = await sharp('logo.png').resize(64).png().toBuffer()
console.log(png.length > 0, png.toString('base64').slice(0, 11))
```

```uscita
true iVBORw0KGgo
```

## Correggere l’orientamento della foto {#js-orientamento}
sintassi: autoOrient() · rotate()
cosa: `autoOrient()` legge l’orientamento EXIF e ruota i pixel di conseguenza, poi toglie il tag. `rotate()` senza argomenti fa lo stesso.
cerca: sharp autoOrient rotate exif orientamento auto orient foto ruotata di lato smartphone
concetto: immagine.orientamento
livello: base
vedi: immagini.py-orientamento, immagini.cs-orientamento, immagini.go-apri

Sharp raddrizza sempre prima di tutto il resto, anche se scrivi `resize` prima. La foto campione ha orientamento 6: nel file è 640×480 ma va mostrata in piedi, cioè 480×640.

```js
import sharp from 'sharp'

const { info } = await sharp('foto.jpg')
  .resize(100)
  .autoOrient()
  .toBuffer({ resolveWithObject: true })
console.log(info.width, info.height)
```

```uscita
100 133
```

## Leggere, tenere o togliere i metadati {#js-exif}
sintassi: metadata().exif · keepMetadata()
cosa: `metadata()` dà l’EXIF come `Buffer` (per interpretarlo serve `exif-reader`) e l’orientamento già in chiaro. Sharp non copia i metadati nel file nuovo: `keepMetadata()` li conserva.
cerca: sharp exif metadati keepMetadata withMetadata privacy gps rimuovere conservare orientation icc
livello: avanzato
concetto: immagine.exif
vedi: immagini.py-exif, immagini.py-exif-rimuovi

Togliere l’EXIF è il comportamento predefinito: perfetto per pubblicare foto senza GPS.

```js
import sharp from 'sharp'

const info = await sharp('foto.jpg').metadata()
console.log(info.orientation, info.exif.subarray(0, 4).toString())

const senza = await sharp(await sharp('foto.jpg').toBuffer()).metadata()
const con = await sharp(await sharp('foto.jpg').keepMetadata().toBuffer()).metadata()
console.log(senza.orientation, con.orientation)
```

```uscita
6 Exif
undefined 6
```

## Scrivere un testo sull’immagine {#js-testo}
sintassi: composite([{ input: Buffer.from('<svg>…</svg>') }])
cosa: sharp non ha un comando per il testo: si disegna un SVG con `<text>` e lo si sovrappone con `composite`. L’SVG deve avere `width` e `height` e il font dipende da quelli installati.
cerca: sharp testo scrivere svg composite didascalia scritta text overlay font sovrapporre
concetto: immagine.testo
livello: medio
vedi: immagini.py-testo, immagini.cs-testo, immagini.java-testo, dom.canvas-testo

Per un font preciso ti serve un font installato nel sistema o definito con `fontfile` quando usi `sharp({ text: … })`.

```js
import sharp from 'sharp'

const svg = Buffer.from(
  '<svg width="640" height="60"><text x="20" y="45" font-size="40" fill="white">Roma</text></svg>',
)
const { info } = await sharp('foto.jpg')
  .composite([{ input: svg, gravity: 'south' }])
  .toBuffer({ resolveWithObject: true })
console.log(info.width, info.height)
```

```uscita
640 480
```

## Applicare una filigrana con un logo {#js-filigrana}
sintassi: composite([{ input, gravity | top + left }])
cosa: `composite` sovrappone un’immagine all’altra; `gravity` la mette in un angolo (`'southeast'` è in basso a destra). Per renderla semitrasparente moltiplica il canale alfa con `linear`.
cerca: sharp composite filigrana watermark logo gravity southeast opacità linear sovrapporre componi
livello: medio
concetto: immagine.filigrana
vedi: immagini.py-filigrana-logo, immagini.py-componi, immagini.cs-componi, dom.canvas-immagine

Con `top` e `left` al posto di `gravity` scegli la posizione esatta in pixel. Il livello sovrapposto non può essere più grande della base.

```js
import sharp from 'sharp'

const logo = await sharp('logo.png')
  .resize(96)
  .linear([1, 1, 1, 0.4], [0, 0, 0, 0])
  .png()
  .toBuffer()
const { info } = await sharp('foto.jpg')
  .composite([{ input: logo, gravity: 'southeast' }])
  .toBuffer({ resolveWithObject: true })
console.log(info.width, info.height)
```

```uscita
640 480
```

## Ridimensionare tutte le immagini di una cartella {#js-lotto}
sintassi: await Promise.all(file.map(…))
cosa: Leggi i nomi con `readdir`, crea una promessa per file e aspetta tutte con `Promise.all`: sharp lavora in parallelo sui thread di libvips.
cerca: sharp batch lotto cartella readdir Promise.all ridimensionare tutte automatizzare in blocco
concetto: immagine.cartella
livello: medio
vedi: immagini.py-cartella, immagini.cs-cartella, immagini.java-cartella, immagini.rust-cartella, immagini.go-cartella

Con migliaia di file limita la concorrenza (a gruppi) per non saturare la memoria.

```js
import { copyFile, mkdir, readdir } from 'node:fs/promises'
import sharp from 'sharp'

await mkdir('foto')
await mkdir('mini')
for (let n = 0; n < 3; n++) await copyFile('foto.jpg', `foto/vacanza${n}.jpg`)
const nomi = (await readdir('foto')).filter((nome) => nome.endsWith('.jpg'))
await Promise.all(
  nomi.map((nome) => sharp(`foto/${nome}`).resize(100).toFile(`mini/${nome}`)),
)
console.log((await readdir('mini')).sort())
```

```uscita
[ 'vacanza0.jpg', 'vacanza1.jpg', 'vacanza2.jpg' ]
```

## Rifiutare file non validi o troppo grandi {#js-verifica}
sintassi: sharp(file, { limitInputPixels }) · catch (errore)
cosa: Un file che non è un’immagine fa lanciare un errore da `metadata()`. `limitInputPixels` (predefinito circa 268 milioni) rifiuta le immagini con troppi pixel, contro le bombe di decompressione.
cerca: sharp errore file non valido unsupported image format limitInputPixels bomba decompressione sicurezza
livello: avanzato
concetto: immagine.verifica
vedi: immagini.py-verifica, immagini.py-limite-pixel

Con `failOn: 'error'` sharp si ferma anche su file leggermente danneggiati, che di norma tollera.

```js
import sharp from 'sharp'

try {
  await sharp(Buffer.from('questo non è un’immagine')).metadata()
} catch (errore) {
  console.log(errore.message)
}
try {
  await sharp('foto.jpg', { limitInputPixels: 1000 }).metadata()
} catch (errore) {
  console.log(errore.message)
}
```

```uscita
Input buffer contains unsupported image format
Input image exceeds pixel limit
```
