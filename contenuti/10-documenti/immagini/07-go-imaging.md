---
argomento: go-imaging
titolo: Go con image e imaging
intro: La libreria standard (`image`, `image/jpeg`, `image/png`, `image/draw`) decodifica e disegna ma non ridimensiona. Il modulo `github.com/disintegration/imaging` aggiunge ridimensionamento, rotazioni, filtri e orientamento EXIF.
---

## Aprire un’immagine e leggerne le misure {#go-apri}
sintassi: imaging.Open(percorso, imaging.AutoOrientation(true)) · image.DecodeConfig(lettore)
cosa: `imaging.Open` decodifica il file in un `image.Image`; con `AutoOrientation(true)` applica anche l’orientamento EXIF. `image.DecodeConfig` legge le sole misure senza decodificare i pixel.
cerca: go imaging Open AutoOrientation image.DecodeConfig aprire immagine bounds Dx Dy dimensioni exif
concetto: immagine.apri
livello: base
vedi: immagini.py-apri, immagini.py-info, immagini.py-orientamento, immagini.js-apri, immagini.cs-apri, immagini.java-apri, immagini.rust-apri

Le misure si leggono da `Bounds()`: `Dx()` è la larghezza e `Dy()` l’altezza. Per decodificare con la sola libreria standard importa `_ "image/jpeg"` e `_ "image/png"` per registrare i formati.

```go
import (
	"fmt"

	"github.com/disintegration/imaging"
)

im, err := imaging.Open("foto.jpg")
if err != nil {
	panic(err)
}
fmt.Println(im.Bounds().Dx(), im.Bounds().Dy())
dritta, _ := imaging.Open("foto.jpg", imaging.AutoOrientation(true))
fmt.Println(dritta.Bounds().Dx(), dritta.Bounds().Dy())
```

```uscita
640 480
480 640
```

## Ridimensionare un’immagine {#go-ridimensiona}
sintassi: imaging.Resize(im, larghezza, altezza, imaging.Lanczos)
cosa: `Resize` scala alla misura indicata. Con `0` su un lato calcola quello da solo mantenendo le proporzioni. I filtri vanno da `NearestNeighbor` (veloce) a `Lanczos` (nitido).
cerca: go imaging Resize ridimensionare scalare Lanczos NearestNeighbor larghezza altezza proporzioni zero filtro
concetto: immagine.ridimensiona
livello: base
vedi: immagini.py-ridimensiona, immagini.js-ridimensiona, immagini.cs-ridimensiona, immagini.java-ridimensiona, immagini.rust-ridimensiona

Il risultato è un `*image.NRGBA`: l’originale non cambia.

```go
import (
	"fmt"

	"github.com/disintegration/imaging"
)

im, _ := imaging.Open("foto.jpg")
esatta := imaging.Resize(im, 320, 240, imaging.Lanczos)
proporzionata := imaging.Resize(im, 200, 0, imaging.Lanczos)
fmt.Println(esatta.Bounds().Size(), proporzionata.Bounds().Size())
```

```uscita
(320,240) (200,150)
```

## Far entrare o riempire un riquadro, e miniature {#go-adatta}
sintassi: imaging.Fit(im, l, a, filtro) · imaging.Fill(im, l, a, ancora, filtro) · imaging.Thumbnail(…)
cosa: `Fit` sta dentro il riquadro mantenendo le proporzioni; `Fill` e `Thumbnail` lo riempiono ritagliando, e `Fill` permette di scegliere la parte da tenere (`imaging.Center`, `imaging.Top`…).
cerca: go imaging Fit Fill Thumbnail Center anchor riquadro proporzioni miniatura cover contain
concetto: immagine.adatta
livello: medio
vedi: immagini.py-proporzioni, immagini.py-riempi, immagini.py-miniatura, immagini.js-adatta, immagini.cs-adatta

`Thumbnail` è `Fill` con ancora al centro: perfetto per le miniature quadrate.

```go
import (
	"fmt"

	"github.com/disintegration/imaging"
)

im, _ := imaging.Open("foto.jpg")
dentro := imaging.Fit(im, 200, 200, imaging.Lanczos)
piena := imaging.Fill(im, 200, 200, imaging.Center, imaging.Lanczos)
mini := imaging.Thumbnail(im, 100, 100, imaging.Lanczos)
fmt.Println(dentro.Bounds().Size(), piena.Bounds().Size(), mini.Bounds().Size())
```

```uscita
(200,150) (200,200) (100,100)
```

## Ritagliare una zona {#go-ritaglia}
sintassi: imaging.Crop(im, image.Rect(x0, y0, x1, y1))
cosa: `Crop` restituisce la zona delimitata da un `image.Rectangle`. `image.Rect` prende i due angoli opposti: sinistra, alto, destra, basso.
cerca: go imaging Crop image.Rect ritagliare Rectangle regione tagliare porzione CropCenter CropAnchor
concetto: immagine.ritaglia
livello: base
vedi: immagini.py-ritaglia, immagini.js-ritaglia, immagini.cs-ritaglia, immagini.java-ritaglia, immagini.rust-ritaglia

`imaging.CropCenter(im, l, a)` ritaglia al centro senza calcolare i punti.

```go
import (
	"fmt"
	"image"

	"github.com/disintegration/imaging"
)

im, _ := imaging.Open("foto.jpg")
zona := imaging.Crop(im, image.Rect(100, 50, 300, 250))
fmt.Println(zona.Bounds().Dx(), zona.Bounds().Dy())
```

```uscita
200 200
```

## Ruotare e specchiare {#go-ruota}
sintassi: imaging.Rotate90(im) · imaging.Rotate(im, gradi, sfondo) · imaging.FlipH(im)
cosa: `Rotate90`, `Rotate180` e `Rotate270` ruotano in senso antiorario senza perdite. `Rotate` accetta un angolo qualsiasi e un colore di sfondo; `FlipH` specchia a destra e sinistra, `FlipV` in verticale.
cerca: go imaging Rotate Rotate90 Rotate180 Rotate270 FlipH FlipV ruotare specchiare capovolgere angolo
concetto: immagine.ruota
livello: base
vedi: immagini.py-ruota, immagini.py-specchia, immagini.js-ruota, immagini.cs-ruota, immagini.java-ruota, immagini.rust-ruota

Il verso è antiorario, come in Pillow, e `Rotate` ingrandisce la tela per contenere gli angoli. Per lo sfondo usa un colore (`color.White`, `color.Transparent`).

```go
import (
	"fmt"
	"image/color"

	"github.com/disintegration/imaging"
)

im, _ := imaging.Open("foto.jpg")
inPiedi := imaging.Rotate90(im)
storta := imaging.Rotate(im, 15, color.White)
specchiata := imaging.FlipH(im)
fmt.Println(inPiedi.Bounds().Size(), storta.Bounds().Dx() > 640, specchiata.Bounds().Size())
```

```uscita
(480,640) true (640,480)
```

## Salvare in un altro formato e con una qualità {#go-converti}
sintassi: imaging.Save(im, nome, imaging.JPEGQuality(q))
cosa: `Save` sceglie il formato dall’estensione (`.png`, `.jpg`, `.gif`, `.bmp`, `.tif`). `JPEGQuality(1..100)` imposta la qualità; `PNGCompressionLevel` regola la compressione dei PNG.
cerca: go imaging Save JPEGQuality PNGCompressionLevel salvare convertire formato png jpg qualità jpeg
concetto: immagine.converti
livello: base
vedi: immagini.py-converti, immagini.py-qualita-jpeg, immagini.js-converti, immagini.cs-converti, immagini.java-converti, immagini.rust-converti

Con la sola libreria standard: `jpeg.Encode(file, im, &jpeg.Options{Quality: 80})` e `png.Encode(file, im)`.

```go
import (
	"fmt"
	"os"

	"github.com/disintegration/imaging"
)

im, _ := imaging.Open("foto.jpg")
imaging.Save(im, "foto.png")
imaging.Save(im, "alta.jpg", imaging.JPEGQuality(95))
imaging.Save(im, "bassa.jpg", imaging.JPEGQuality(30))
alta, _ := os.Stat("alta.jpg")
bassa, _ := os.Stat("bassa.jpg")
fmt.Println(alta.Size() > bassa.Size())
```

```uscita
true
```

## Leggere un pixel {#go-pixel}
sintassi: image.NRGBA.NRGBAAt(x, y) · im.At(x, y).RGBA()
cosa: Su un `*image.NRGBA` (il tipo di `imaging`) `NRGBAAt` dà un `color.NRGBA` a 8 bit. `At(x, y).RGBA()` dà valori a 16 bit (0–65535) premoltiplicati: dividili per 257 per tornare a 8 bit.
cerca: go image NRGBA NRGBAAt At RGBA pixel colore leggere coordinate color.NRGBA 16
concetto: immagine.pixel
livello: medio
vedi: immagini.py-pixel, immagini.js-pixel, immagini.cs-pixel, immagini.java-pixel, immagini.rust-pixel

L’errore tipico è confrontare i valori di `RGBA()` con numeri a 8 bit: il bianco vale 65535, non 255.

```go
import (
	"fmt"

	"github.com/disintegration/imaging"
)

logo, _ := imaging.Open("logo.png")
nrgba := imaging.Clone(logo)
fmt.Println(nrgba.NRGBAAt(0, 0))
r, _, _, a := nrgba.At(128, 128).RGBA()
fmt.Println(r/257 <= 255, a/257 <= 255)
```

```uscita
{0 0 0 0}
true true
```

## Sfocare, convertire in grigi e regolare {#go-sfoca}
sintassi: imaging.Blur(im, sigma) · imaging.Grayscale(im) · imaging.AdjustBrightness(im, perc)
cosa: `imaging` ha `Blur`, `Sharpen`, `Grayscale`, `Invert`, `AdjustBrightness` e `AdjustContrast` (percentuali da -100 a 100), `AdjustSaturation` e `AdjustGamma`. Ognuna restituisce una nuova immagine.
cerca: go imaging Blur Sharpen Grayscale Invert AdjustBrightness AdjustContrast AdjustSaturation sfocare grigi filtri
concetto: immagine.sfoca
livello: base
vedi: immagini.py-sfoca, immagini.py-grigi, immagini.py-regola, immagini.js-sfoca, immagini.cs-filtri, immagini.rust-sfoca

I filtri si possono concatenare passando il risultato di uno al successivo.

```go
import (
	"fmt"

	"github.com/disintegration/imaging"
)

im, _ := imaging.Open("foto.jpg")
morbida := imaging.Blur(im, 3)
chiara := imaging.AdjustBrightness(imaging.AdjustContrast(morbida, 10), 20)
grigia := imaging.Grayscale(chiara)
fmt.Println(grigia.Bounds().Size())
```

```uscita
(640,480)
```

## Ridimensionare tutte le immagini di una cartella {#go-cartella}
sintassi: filepath.Glob("cartella/*.jpg") · imaging.Open(file) · imaging.Save(im, file)
cosa: Prendi l’elenco dei file con `filepath.Glob`, apri ognuno con `imaging.Open`, ridimensiona e salva in un’altra cartella: gli originali restano intatti.
cerca: go imaging batch lotto cartella Glob ridimensionare foto Resize Save
concetto: immagine.cartella
livello: medio
vedi: immagini.py-cartella, immagini.js-lotto, immagini.cs-cartella, immagini.java-cartella, immagini.rust-cartella

`imaging.Open` restituisce un errore per un file rotto: nel programma vero controllalo (`if err != nil { continue }`) invece di scartarlo con `_`.

```bash prepara
mkdir foto mini
for n in 0 1 2; do cp foto.jpg "foto/vacanza$n.jpg"; done
```

```go
import (
	"fmt"
	"path/filepath"

	"github.com/disintegration/imaging"
)

nomi, _ := filepath.Glob("foto/*.jpg")
for _, nome := range nomi {
	im, _ := imaging.Open(nome)
	piccola := imaging.Resize(im, 100, 0, imaging.Lanczos)
	imaging.Save(piccola, filepath.Join("mini", filepath.Base(nome)))
}
fatti, _ := filepath.Glob("mini/*.jpg")
fmt.Println(len(fatti))
```

```uscita
3
```
