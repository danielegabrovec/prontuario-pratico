---
argomento: rust-image
titolo: Rust con il crate image
intro: Il crate `image` (`cargo add image`) decodifica e codifica i formati più comuni e offre le operazioni di base su `DynamicImage`. Le funzioni che modificano restituiscono una nuova immagine.
---

## Aprire un’immagine e leggerne le misure {#rust-apri}
sintassi: image::open(percorso)? · image::image_dimensions(percorso)?
cosa: `image::open` decodifica il file in un `DynamicImage` riconoscendo il formato dal contenuto. `image_dimensions` legge solo larghezza e altezza, senza decodificare i pixel.
cerca: rust image crate open DynamicImage aprire immagine image_dimensions width height decodifica caricare
concetto: immagine.apri
livello: base
vedi: immagini.py-apri, immagini.py-info, immagini.js-apri, immagini.cs-apri, immagini.java-apri, immagini.go-apri

I metodi `width()` e `height()` vengono dal tratto `GenericImageView`: se `dimensions()` non compila, importalo con `use image::GenericImageView;`.

```rust
use image::GenericImageView;

let immagine = image::open("foto.jpg")?;
println!("{}x{}", immagine.width(), immagine.height());
println!("{:?}", immagine.dimensions());
println!("{:?}", image::image_dimensions("logo.png")?);
```

```uscita
640x480
(640, 480)
(256, 256)
```

## Ridimensionare un’immagine {#rust-ridimensiona}
sintassi: im.resize_exact(l, a, FilterType) · im.resize(l, a, FilterType) · im.resize_to_fill(l, a, FilterType)
cosa: `resize_exact` porta l’immagine alla misura esatta, deformandola; `resize` mantiene le proporzioni e sta dentro il riquadro; `resize_to_fill` riempie il riquadro tagliando l’eccesso.
cerca: rust image resize resize_exact resize_to_fill FilterType Lanczos3 Nearest Triangle ridimensionare scalare proporzioni
concetto: immagine.ridimensiona
livello: base
vedi: immagini.py-ridimensiona, immagini.py-proporzioni, immagini.py-riempi, immagini.js-ridimensiona, immagini.cs-ridimensiona, immagini.java-ridimensiona, immagini.go-ridimensiona

`FilterType::Nearest` è il più veloce, `Lanczos3` il più nitido: per le fotografie usa quest’ultimo.

```rust
use image::imageops::FilterType;

let immagine = image::open("foto.jpg")?;
let esatta = immagine.resize_exact(320, 240, FilterType::Lanczos3);
let dentro = immagine.resize(200, 200, FilterType::Lanczos3);
let piena = immagine.resize_to_fill(200, 200, FilterType::Lanczos3);
println!("{}x{} {}x{} {}x{}", esatta.width(), esatta.height(), dentro.width(), dentro.height(), piena.width(), piena.height());
```

```uscita
320x240 200x150 200x200
```

## Creare una miniatura {#rust-miniatura}
sintassi: im.thumbnail(larghezza_massima, altezza_massima)
cosa: `thumbnail` riduce l’immagine mantenendo le proporzioni in modo veloce, adatto alle anteprime. Come `resize`, restituisce una nuova immagine.
cerca: rust image thumbnail miniatura anteprima rimpicciolire ridurre veloce galleria icona
concetto: immagine.miniatura
livello: base
vedi: immagini.py-miniatura, immagini.js-miniatura, immagini.cs-ridimensiona, immagini.go-adatta

Per una qualità maggiore, a scapito della velocità, usa `resize` con `FilterType::Lanczos3`.

```rust
let immagine = image::open("foto.jpg")?;
let miniatura = immagine.thumbnail(100, 100);
miniatura.save("miniatura.png")?;
println!("{}x{}", miniatura.width(), miniatura.height());
```

```uscita
100x75
```

## Ritagliare una zona {#rust-ritaglia}
sintassi: im.crop_imm(x, y, larghezza, altezza)
cosa: `crop_imm` restituisce una copia del rettangolo indicato, senza modificare l’originale. `crop` invece vuole `&mut` e lavora sulla stessa immagine.
cerca: rust image crop_imm crop ritagliare regione rettangolo tagliare copia sub_image
concetto: immagine.ritaglia
livello: base
vedi: immagini.py-ritaglia, immagini.js-ritaglia, immagini.cs-ritaglia, immagini.java-ritaglia, immagini.go-ritaglia

Gli argomenti sono `(x, y, larghezza, altezza)`. Se il rettangolo esce dall’immagine, `crop_imm` lo accorcia invece di dare errore.

```rust
let immagine = image::open("foto.jpg")?;
let zona = immagine.crop_imm(100, 50, 200, 200);
println!("{}x{}", zona.width(), zona.height());
```

```uscita
200x200
```

## Ruotare e specchiare {#rust-ruota}
sintassi: im.rotate90() · im.rotate180() · im.rotate270() · im.fliph() · im.flipv()
cosa: Il crate ruota solo di multipli di 90 gradi, in senso orario, senza ricampionare. `fliph` specchia da sinistra a destra, `flipv` dall’alto in basso.
cerca: rust image rotate90 rotate180 rotate270 fliph flipv ruotare specchiare capovolgere imageproc angolo
concetto: immagine.ruota
livello: base
vedi: immagini.py-ruota-90, immagini.py-specchia, immagini.js-ruota, immagini.cs-ruota, immagini.java-ruota, immagini.go-ruota

Per angoli qualsiasi serve il crate `imageproc` (`rotate_about_center`).

```rust
let immagine = image::open("foto.jpg")?;
let in_piedi = immagine.rotate90();
let specchiata = immagine.fliph();
println!("{}x{} {}x{}", in_piedi.width(), in_piedi.height(), specchiata.width(), specchiata.height());
```

```uscita
480x640 640x480
```

## Salvare in un altro formato e impostare la qualità {#rust-converti}
sintassi: im.save(percorso)? · im.write_with_encoder(JpegEncoder::new_with_quality(file, qualità))?
cosa: `save` sceglie il formato dall’estensione. Per la qualità JPEG (da 1 a 100) crea un `JpegEncoder` con `new_with_quality` e passalo a `write_with_encoder`.
cerca: rust image save salvare convertire formato png jpg JpegEncoder new_with_quality write_with_encoder qualità
concetto: immagine.converti
livello: base
vedi: immagini.py-converti, immagini.py-qualita-jpeg, immagini.js-converti, immagini.cs-converti, immagini.java-converti, immagini.go-converti

Il JPEG non ha il canale alfa: `save` lo scarta e i pixel trasparenti diventano neri. I formati disponibili dipendono dalle feature del crate.

```rust
use image::codecs::jpeg::JpegEncoder;
use std::fs::File;

let immagine = image::open("foto.jpg")?;
immagine.save("foto.png")?;
immagine.write_with_encoder(JpegEncoder::new_with_quality(File::create("bassa.jpg")?, 30))?;
println!("{:?}", image::ImageFormat::from_path("foto.png"));
println!("{}", std::fs::metadata("bassa.jpg")?.len() < std::fs::metadata("foto.jpg")?.len());
```

```uscita
Ok(Png)
true
```

## Leggere e scrivere un pixel {#rust-pixel}
sintassi: im.to_rgb8().get_pixel(x, y) · put_pixel(x, y, Rgb([r, g, b]))
cosa: `to_rgb8()` converte in un `ImageBuffer` con 3 byte per pixel. `get_pixel` legge, `put_pixel` scrive (serve `mut`). Le coordinate sono `(x, y)` con origine in alto a sinistra.
cerca: rust image get_pixel put_pixel Rgb Rgba ImageBuffer RgbImage pixel colore to_rgb8 to_rgba8
concetto: immagine.pixel
livello: medio
vedi: immagini.py-pixel, immagini.js-pixel, immagini.cs-pixel, immagini.java-pixel, immagini.go-pixel

Per creare un’immagine vuota: `RgbImage::from_pixel(200, 100, Rgb([255, 200, 0]))`.

```rust
use image::{Rgb, RgbImage};

let foto = image::open("foto.jpg")?.to_rgb8();
println!("{}", foto.width() * foto.height());
let mut tela = RgbImage::from_pixel(4, 2, Rgb([255, 200, 0]));
tela.put_pixel(0, 0, Rgb([255, 0, 0]));
println!("{:?} {:?}", tela.get_pixel(0, 0).0, tela.get_pixel(1, 0).0);
```

```uscita
307200
[255, 0, 0] [255, 200, 0]
```

## Sfocare, convertire in grigi e regolare {#rust-sfoca}
sintassi: im.blur(sigma) · im.grayscale() · im.brighten(n) · im.adjust_contrast(c)
cosa: `DynamicImage` ha i filtri di base: `blur` (sfocatura gaussiana), `grayscale`, `brighten` (somma un valore ai canali), `adjust_contrast` e `huerotate`. Tutti restituiscono una nuova immagine.
cerca: rust image blur grayscale brighten adjust_contrast huerotate invert filtri sfocare grigi luminosità
concetto: immagine.sfoca
livello: base
vedi: immagini.py-sfoca, immagini.py-grigi, immagini.js-sfoca, immagini.cs-filtri, immagini.go-sfoca

`invert()` invece modifica l’immagine sul posto e vuole `let mut`.

```rust
let immagine = image::open("foto.jpg")?;
let morbida = immagine.blur(3.0).brighten(20).adjust_contrast(10.0);
let grigia = immagine.grayscale();
println!("{:?} {:?}", morbida.color(), grigia.color());
```

```uscita
Rgb8 L8
```

## Ridimensionare tutte le immagini di una cartella {#rust-cartella}
sintassi: fs::read_dir(cartella)? · image::open(percorso)?.resize(l, a, filtro) · save(percorso)?
cosa: Scorri la cartella con `fs::read_dir`, apri ogni file con `image::open`, ridimensiona e salva in un’altra cartella: gli originali restano intatti.
cerca: rust image batch lotto cartella read_dir ridimensionare foto resize save
concetto: immagine.cartella
livello: medio
vedi: immagini.py-cartella, immagini.js-lotto, immagini.cs-cartella, immagini.java-cartella, immagini.go-cartella

`resize(100, 100, …)` tiene le proporzioni e sta dentro il riquadro. Per non fermare il lotto sul primo file rotto, al posto di `?` gestisci l’errore di `image::open` con un `match` o un `if let Ok(…)`.

```bash prepara
mkdir foto mini
for n in 0 1 2; do cp foto.jpg "foto/vacanza$n.jpg"; done
```

```rust
use image::imageops::FilterType;
use std::{fs, path::Path};

for voce in fs::read_dir("foto")? {
    let percorso = voce?.path();
    let piccola = image::open(&percorso)?.resize(100, 100, FilterType::Lanczos3);
    piccola.save(Path::new("mini").join(percorso.file_name().unwrap()))?;
}
println!("{}", fs::read_dir("mini")?.count());
```

```uscita
3
```

## Correggere l’orientamento della foto {#rust-orientamento}
sintassi: ImageReader::open(file)?.into_decoder()? · decoder.orientation()? · immagine.apply_orientation(o)
cosa: `image::open` non raddrizza. Apri il file con `ImageReader`, chiedi al decoder l’orientamento EXIF (`orientation`), crea l’immagine con `DynamicImage::from_decoder` e ruotala con `apply_orientation`.
cerca: rust image orientation exif apply_orientation ImageReader into_decoder foto ruotata smartphone
concetto: immagine.orientamento
livello: medio
vedi: immagini.py-orientamento, immagini.js-orientamento, immagini.cs-orientamento, immagini.go-apri

Leggi l’orientamento prima di consumare il decoder con `from_decoder`. La foto campione ha orientamento 6: nel file è 640×480 e dopo la correzione 480×640.

```rust
use image::{DynamicImage, ImageDecoder, ImageReader};

let mut decoder = ImageReader::open("foto.jpg")?.into_decoder()?;
let orientamento = decoder.orientation()?;
let mut immagine = DynamicImage::from_decoder(decoder)?;
println!("{:?} {}x{}", orientamento, immagine.width(), immagine.height());
immagine.apply_orientation(orientamento);
println!("{}x{}", immagine.width(), immagine.height());
```

```uscita
Rotate90 640x480
480x640
```
