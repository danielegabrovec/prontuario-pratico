---
argomento: python-pillow-base
titolo: Python con Pillow: le operazioni di base
intro: Aprire, ridimensionare, ritagliare, ruotare e salvare immagini con Pillow (`pip install pillow`, si importa da `PIL`).
---

## Aprire un’immagine {#py-apri}
sintassi: Image.open(percorso)
cosa: `Image.open` riconosce il formato dal contenuto, non dall’estensione, e legge i pixel solo quando servono. Usalo con `with` per chiudere il file.
cerca: pillow PIL open aprire caricare immagine jpg png leggere file Image.open context
concetto: immagine.apri
livello: base
vedi: immagini.js-apri, immagini.cs-apri, immagini.java-apri, immagini.rust-apri, immagini.go-apri

Il file resta aperto finché non lavori sui pixel o non chiami `close`: con `with` è sicuro anche su Windows.

```python
from PIL import Image

with Image.open('foto.jpg') as im:
    print(im.format, im.size, im.mode)
```

```uscita
JPEG (640, 480) RGB
```

## Leggere dimensioni, formato e modalità {#py-info}
sintassi: im.size · im.width · im.height · im.format · im.mode
cosa: `size` è la coppia (larghezza, altezza) in pixel, `format` il formato del file, `mode` il tipo di pixel (`RGB`, `RGBA`, `L` per i grigi, `P` per la tavolozza).
cerca: pillow dimensioni larghezza altezza width height mode formato info dpi metadati
livello: base
vedi: immagini.js-apri, immagini.cs-apri, immagini.java-apri, immagini.rust-apri, immagini.go-apri

`format` vale `None` per un’immagine creata in memoria. I punti per pollice, se il file li dichiara, stanno in `im.info.get('dpi')`.

```python
from PIL import Image

with Image.open('logo.png') as logo:
    print(logo.width, logo.height, logo.mode, logo.format)
```

```uscita
256 256 RGBA PNG
```

## Ridimensionare a misure esatte {#py-ridimensiona}
sintassi: im.resize((larghezza, altezza), resample=Image.Resampling.LANCZOS)
cosa: Restituisce una copia scalata alle misure indicate, deformandola se le proporzioni sono diverse. Per le fotografie `LANCZOS` e `BICUBIC` danno il risultato migliore.
cerca: pillow resize ridimensionare foto scalare ingrandire rimpicciolire pixel Resampling LANCZOS BICUBIC
concetto: immagine.ridimensiona
livello: base
vedi: immagini.py-proporzioni, immagini.js-ridimensiona, immagini.cs-ridimensiona, immagini.java-ridimensiona, immagini.rust-ridimensiona, immagini.go-ridimensiona, dom.immagine-ridimensiona

`resize` non cambia l’originale: devi tenere il risultato. Per mantenere le proporzioni vedi «Far entrare l’immagine in un riquadro».

```python
from PIL import Image

with Image.open('foto.jpg') as im:
    piccola = im.resize((320, 240), Image.Resampling.LANCZOS)
    print(im.size, '->', piccola.size)
```

```uscita
(640, 480) -> (320, 240)
```

## Far entrare l’immagine in un riquadro {#py-proporzioni}
sintassi: ImageOps.contain(im, (larghezza, altezza))
cosa: Scala l’immagine mantenendo le proporzioni, finché sta dentro il riquadro. Un lato può restare più corto del riquadro.
cerca: pillow ImageOps contain proporzioni aspect ratio adattare box massimo fit dentro letterbox
concetto: immagine.adatta
livello: base
vedi: immagini.py-riempi, immagini.js-adatta, immagini.cs-adatta, immagini.go-adatta

`contain` ingrandisce anche le immagini più piccole del riquadro. Se vuoi solo ridurre, usa `thumbnail`.

```python
from PIL import Image, ImageOps

with Image.open('foto.jpg') as im:
    dentro = ImageOps.contain(im, (200, 200))
    print(dentro.size)
```

```uscita
(200, 150)
```

## Creare una miniatura {#py-miniatura}
sintassi: im.thumbnail((larghezza, altezza))
cosa: Riduce l’immagine sul posto mantenendo le proporzioni, senza mai ingrandirla. Non restituisce niente: modifica `im`.
cerca: pillow thumbnail miniatura anteprima rimpicciolire sul posto preview icona galleria
concetto: immagine.miniatura
livello: base
vedi: immagini.js-miniatura, immagini.cs-ridimensiona, immagini.rust-miniatura, immagini.go-adatta

Errore tipico: `piccola = im.thumbnail(...)` assegna `None`. Chiama `thumbnail` e poi usa `im`.

```python
from PIL import Image

with Image.open('foto.jpg') as im:
    im.thumbnail((100, 100))
    print(im.size)
    im.save('miniatura.jpg')
```

```uscita
(100, 75)
```

## Riempire un riquadro ritagliando {#py-riempi}
sintassi: ImageOps.fit(im, (larghezza, altezza), centering=(0.5, 0.5))
cosa: Scala l’immagine finché copre il riquadro e taglia l’eccesso attorno al centro: il risultato ha esattamente le misure richieste, senza deformazioni.
cerca: pillow ImageOps fit cover ritaglio centrale quadrato avatar crop to fill object-fit
livello: medio
vedi: immagini.py-proporzioni, immagini.js-riempi, immagini.cs-adatta, immagini.go-adatta

Con `centering=(0.5, 0)` tieni la parte alta (utile per i ritratti); con `(0, 0)` il bordo sinistro in alto.

```python
from PIL import Image, ImageOps

with Image.open('foto.jpg') as im:
    avatar = ImageOps.fit(im, (200, 200))
    print(avatar.size)
```

```uscita
(200, 200)
```

## Ritagliare una zona {#py-ritaglia}
sintassi: im.crop((sinistra, alto, destra, basso))
cosa: Restituisce la zona delimitata da quattro coordinate in pixel. Destra e basso sono esclusi: la larghezza è `destra - sinistra`.
cerca: pillow crop ritagliare tagliare regione box rettangolo estrarre porzione area
concetto: immagine.ritaglia
livello: base
vedi: immagini.js-ritaglia, immagini.cs-ritaglia, immagini.java-ritaglia, immagini.rust-ritaglia, immagini.go-ritaglia

Se il rettangolo esce dall’immagine, Pillow riempie di nero le parti fuori invece di dare errore.

```python
from PIL import Image

with Image.open('foto.jpg') as im:
    zona = im.crop((100, 50, 300, 250))
    print(zona.size)
```

```uscita
(200, 200)
```

## Ruotare di un angolo qualsiasi {#py-ruota}
sintassi: im.rotate(angolo, expand=True, fillcolor=colore)
cosa: Ruota in senso antiorario di `angolo` gradi. Con `expand=True` l’immagine cresce per contenere gli angoli; `fillcolor` colora gli spazi vuoti.
cerca: pillow rotate ruotare gradi angolo antiorario expand fillcolor inclinare raddrizzare
concetto: immagine.ruota
livello: base
vedi: immagini.py-ruota-90, immagini.js-ruota, immagini.cs-ruota, immagini.java-ruota, immagini.go-ruota

Senza `expand` l’immagine resta della stessa misura e gli angoli vengono tagliati. Per ruotare in senso orario usa un angolo negativo.

```python
from PIL import Image

with Image.open('foto.jpg') as im:
    storta = im.rotate(15, expand=True, fillcolor='white')
    print(storta.width > im.width, storta.height > im.height)
```

```uscita
True True
```

## Ruotare di 90 gradi senza perdere qualità {#py-ruota-90}
sintassi: im.transpose(Image.Transpose.ROTATE_90)
cosa: `transpose` ruota di multipli di 90 gradi (in senso antiorario) o specchia scambiando i pixel, senza ricampionare: è esatto e veloce.
cerca: pillow transpose ROTATE_90 ROTATE_180 ROTATE_270 FLIP_LEFT_RIGHT FLIP_TOP_BOTTOM ruota quarto
livello: medio
vedi: immagini.py-ruota, immagini.py-specchia

Le costanti stanno in `Image.Transpose`: gli editor le suggeriscono e il codice si legge meglio di `Image.ROTATE_90`.

```python
from PIL import Image

with Image.open('foto.jpg') as im:
    in_piedi = im.transpose(Image.Transpose.ROTATE_90)
    print(im.size, '->', in_piedi.size)
```

```uscita
(640, 480) -> (480, 640)
```

## Specchiare un’immagine {#py-specchia}
sintassi: ImageOps.mirror(im) · ImageOps.flip(im)
cosa: `mirror` la capovolge da sinistra a destra, `flip` dall’alto in basso. Entrambe sono esatte e restituiscono una copia.
cerca: pillow specchio mirror flip capovolgere riflettere orizzontale verticale ribaltare
livello: base
concetto: immagine.specchia
vedi: immagini.js-specchia, immagini.cs-ruota, immagini.java-ruota, immagini.go-ruota

Lo stesso risultato si ottiene con `im.transpose(Image.Transpose.FLIP_LEFT_RIGHT)`.

```python
from PIL import Image, ImageOps

with Image.open('foto.jpg') as im:
    specchiata = ImageOps.mirror(im)
    print(specchiata.getpixel((0, 0)) == im.getpixel((639, 0)))
```

```uscita
True
```

## Convertire in un altro formato {#py-converti}
sintassi: im.save(percorso, format=None)
cosa: `save` sceglie il formato dall’estensione del nome (`.png`, `.webp`, `.bmp`…). Con `format=` lo imposti a mano, per esempio quando scrivi in un flusso.
cerca: pillow save convertire png in jpg jpg in png bmp tiff convert
concetto: immagine.converti
livello: base
vedi: immagini.js-converti, immagini.cs-converti, immagini.java-converti, immagini.rust-converti, immagini.go-converti, dom.canvas-esporta

Cambiare solo l’estensione del file non converte niente: devi rileggere e salvare. Alcuni formati non accettano certe modalità (JPEG non ha la trasparenza).

```python
from PIL import Image

with Image.open('foto.jpg') as im:
    im.save('foto.png')
with Image.open('foto.png') as nuova:
    print(nuova.format, nuova.size)
```

```uscita
PNG (640, 480)
```

## Impostare la qualità di un JPEG {#py-qualita-jpeg}
sintassi: im.save('foto.jpg', quality=85, optimize=True)
cosa: `quality` va da 0 a 95 (predefinito 75): più è bassa, più il file è piccolo e peggiore l’immagine. Valori intorno a 80–85 sono un buon compromesso per il web.
cerca: pillow jpeg quality qualità compressione peso file ridurre dimensione optimize progressive
livello: base
vedi: immagini.js-qualita, immagini.cs-converti, immagini.java-converti, immagini.go-converti

Sopra 95 il file cresce molto senza vantaggi visibili. `progressive=True` crea un JPEG che si carica a passate.

```python
import io

from PIL import Image

with Image.open('foto.jpg') as im:
    alta = io.BytesIO()
    bassa = io.BytesIO()
    im.save(alta, 'JPEG', quality=95)
    im.save(bassa, 'JPEG', quality=30)
    print(len(alta.getvalue()) > len(bassa.getvalue()))
```

```uscita
True
```

## Salvare un PNG trasparente come JPEG {#py-togli-trasparenza}
sintassi: sfondo.paste(im, mask=im.getchannel('A'))
cosa: JPEG non ha il canale alfa: salvare un RGBA dà `OSError: cannot write mode RGBA as JPEG`. Appoggia l’immagine su uno sfondo pieno e salva quello.
cerca: pillow rgba jpeg cannot write mode RGBA as JPEG trasparenza sfondo bianco
concetto: immagine.sfondo
livello: base
vedi: immagini.js-sfondo, immagini.cs-sfondo, immagini.java-sfondo

In alternativa `Image.alpha_composite(sfondo_rgba, logo)` poi `convert('RGB')`, se lo sfondo è a sua volta RGBA.

```python
from PIL import Image

with Image.open('logo.png') as logo:
    sfondo = Image.new('RGB', logo.size, 'white')
    sfondo.paste(logo, mask=logo.getchannel('A'))
    sfondo.save('logo.jpg', quality=90)
    print(sfondo.mode, sfondo.getpixel((0, 0)))
```

```uscita
RGB (255, 255, 255)
```

## Convertire in scala di grigi {#py-grigi}
sintassi: im.convert('L') · ImageOps.grayscale(im)
cosa: La modalità `L` ha un solo canale (0 nero, 255 bianco). `convert` cambia modalità e restituisce una copia.
cerca: pillow grayscale scala di grigi bianco e nero convert L monocromatico desaturare
livello: base
vedi: immagini.js-grigi, immagini.cs-filtri, immagini.go-sfoca

Con `convert('1')` ottieni solo bianco e nero puro, con retinatura (dithering) per simulare i grigi.

```python
from PIL import Image

with Image.open('foto.jpg') as im:
    grigia = im.convert('L')
    print(grigia.mode, grigia.size)
    print(type(grigia.getpixel((0, 0))).__name__)
```

```uscita
L (640, 480)
int
```

## Salvare in WebP {#py-webp}
sintassi: im.save('foto.webp', quality=80, lossless=False)
cosa: WebP comprime meglio di JPEG e PNG e supporta la trasparenza. `quality` regola la compressione con perdita, `lossless=True` la disattiva.
cerca: pillow webp salvare lossless quality moderno web leggero formato google
livello: medio
vedi: immagini.js-converti, immagini.rust-converti

Un WebP con perdita si apre con `Image.open` come gli altri. Il formato AVIF segue lo stesso schema ma dipende dalla versione di Pillow.

```python
from PIL import Image

with Image.open('foto.jpg') as im:
    im.save('foto.webp', quality=80)
with Image.open('foto.webp') as w:
    print(w.format, w.size)
```

```uscita
WEBP (640, 480)
```

## Creare un’immagine vuota {#py-nuova}
sintassi: Image.new(modalità, (larghezza, altezza), colore)
cosa: Crea un’immagine nuova piena di un colore. Il colore può essere un nome (`'white'`), una tupla RGB o un testo esadecimale (`'#ffcc00'`).
cerca: pillow Image.new creare immagine vuota tela canvas sfondo colore pieno rettangolo
livello: base
vedi: immagini.py-pixel, immagini.cs-pixel, immagini.rust-pixel, immagini.java-ridimensiona

Con la modalità `RGBA` e il colore `(0, 0, 0, 0)` ottieni una tela trasparente.

```python
from PIL import Image

tela = Image.new('RGB', (200, 100), (255, 200, 0))
print(tela.size, tela.getpixel((10, 10)))
tela.save('arancio.png')
```

```uscita
(200, 100) (255, 200, 0)
```

## Leggere e scrivere un pixel {#py-pixel}
sintassi: im.getpixel((x, y)) · im.putpixel((x, y), colore)
cosa: `getpixel` restituisce il colore di un punto (x è la colonna, y la riga, origine in alto a sinistra), `putpixel` lo cambia. Per molti pixel è lento: vedi `load()` o NumPy.
cerca: pillow getpixel putpixel pixel colore coordinate x y rgb leggere punto
concetto: immagine.pixel
livello: base
vedi: immagini.js-pixel, immagini.cs-pixel, immagini.java-pixel, immagini.rust-pixel, immagini.go-pixel, dom.canvas-pixel

Il tipo restituito dipende dalla modalità: una tupla per `RGB` e `RGBA`, un intero per `L`.

```python
from PIL import Image

with Image.open('logo.png') as logo:
    print(logo.getpixel((0, 0)))
    logo.putpixel((0, 0), (255, 0, 0, 255))
    print(logo.getpixel((0, 0)))
```

```uscita
(0, 0, 0, 0)
(255, 0, 0, 255)
```

## Aprire un’immagine da byte in memoria {#py-da-byte}
sintassi: Image.open(io.BytesIO(dati))
cosa: `Image.open` accetta qualunque oggetto simile a un file: avvolgi i byte (da un database, da una richiesta di rete) in `io.BytesIO`.
cerca: pillow BytesIO bytes memoria stream decodificare allegato upload risposta http leggere senza
livello: medio
concetto: immagine.da-byte
vedi: immagini.py-in-byte, immagini.js-byte

Pillow legge i pixel in modo «pigro»: tieni vivo il `BytesIO` finché lavori sull’immagine, oppure chiama `im.load()`.

```python
import io
from pathlib import Path

from PIL import Image

dati = Path('foto.jpg').read_bytes()
with Image.open(io.BytesIO(dati)) as im:
    print(im.format, im.size)
```

```uscita
JPEG (640, 480)
```

## Salvare un’immagine in byte o in base64 {#py-in-byte}
sintassi: im.save(buffer, format='PNG') · buffer.getvalue()
cosa: Scrivendo su un `BytesIO` ottieni i byte del file senza toccare il disco. Con `base64` li trasformi in testo, per esempio per un `data:` URL.
cerca: pillow BytesIO base64 data url salvare in memoria byte json api inviare
livello: medio
concetto: immagine.in-byte
vedi: immagini.py-da-byte, immagini.js-in-byte

Con `format` obbligatorio: senza nome di file Pillow non può dedurre il formato dall’estensione.

```python
import base64
import io

from PIL import Image

with Image.open('logo.png') as logo:
    buffer = io.BytesIO()
    logo.save(buffer, format='PNG')
testo = base64.b64encode(buffer.getvalue()).decode('ascii')
print(buffer.getvalue()[:4], testo[:11])
```

```uscita
b'\x89PNG' iVBORw0KGgo
```

## Controllare che un file sia un’immagine {#py-verifica}
sintassi: Image.open(percorso).verify() · except UnidentifiedImageError
cosa: Se il file non è un’immagine nota, `Image.open` solleva `UnidentifiedImageError`. `verify()` controlla l’integrità senza decodificare tutti i pixel.
cerca: pillow UnidentifiedImageError verify file corrotto validare upload estensione falsa non immagine
livello: medio
concetto: immagine.verifica
vedi: immagini.py-limite-pixel, immagini.js-verifica

Dopo `verify()` l’oggetto non è più utilizzabile: riapri il file per lavorarci. L’estensione del nome non conta: Pillow guarda i primi byte.

```python
from pathlib import Path

from PIL import Image, UnidentifiedImageError

Path('finto.jpg').write_text('non sono un’immagine', encoding='utf-8')
for nome in ('foto.jpg', 'finto.jpg'):
    try:
        with Image.open(nome) as im:
            im.verify()
        print(nome, 'valida')
    except UnidentifiedImageError:
        print(nome, 'non è un’immagine')
```

```uscita
foto.jpg valida
finto.jpg non è un’immagine
```

## Ridimensionare tutte le immagini di una cartella {#py-cartella}
sintassi: Path('cartella').glob('*.jpg')
cosa: Scorri i file con `pathlib`, apri ognuno, applica l’operazione e salva in un’altra cartella, così gli originali restano intatti.
cerca: pillow batch lotto cartella ridimensionare tutte le foto immagini glob pathlib
concetto: immagine.cartella
livello: medio
vedi: immagini.js-lotto, immagini.cs-cartella, immagini.java-cartella, immagini.rust-cartella, immagini.go-cartella

Estrai il lavoro in una funzione e gestisci gli errori per file: una sola immagine rotta non deve fermare tutto il lotto.

```python
from pathlib import Path
from shutil import copy

from PIL import Image

Path('foto').mkdir()
for n in range(3):
    copy('foto.jpg', f'foto/vacanza{n}.jpg')
Path('mini').mkdir()
for file in sorted(Path('foto').glob('*.jpg')):
    with Image.open(file) as im:
        im.thumbnail((100, 100))
        im.save(Path('mini') / file.name)
print([p.name for p in sorted(Path('mini').iterdir())])
```

```uscita
['vacanza0.jpg', 'vacanza1.jpg', 'vacanza2.jpg']
```

## Scegliere il filtro di ricampionamento {#py-ricampionamento}
sintassi: im.resize(misure, resample=Image.Resampling.NEAREST)
cosa: `NEAREST` copia i pixel più vicini (pixel art, nessun colore nuovo), `BILINEAR` e `BICUBIC` interpolano, `LANCZOS` è il più nitido per le riduzioni di fotografie.
cerca: pillow resample nearest bilinear bicubic lanczos box hamming pixel art interpolazione qualità
livello: avanzato
vedi: immagini.py-ridimensiona

Per ingrandire una pixel art usa sempre `NEAREST`, altrimenti i bordi diventano sfocati.

```python
from PIL import Image

due_colori = Image.new('RGB', (2, 1), 'black')
due_colori.putpixel((1, 0), (255, 255, 255))
netto = due_colori.resize((20, 10), Image.Resampling.NEAREST)
morbido = due_colori.resize((20, 10), Image.Resampling.BILINEAR)
print(len(netto.getcolors()), len(morbido.getcolors()) > 2)
```

```uscita
2 True
```
