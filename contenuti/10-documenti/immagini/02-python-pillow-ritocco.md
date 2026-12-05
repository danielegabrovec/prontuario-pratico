---
argomento: python-pillow-ritocco
titolo: Python con Pillow: EXIF, testo, filtri e GIF
intro: Metadati EXIF e orientamento, scrivere testo, filigrana, comporre, filtri, GIF animate e i limiti di sicurezza di Pillow.
---

## Leggere i metadati EXIF {#py-exif}
sintassi: im.getexif() · ExifTags.TAGS[codice]
cosa: `getexif()` restituisce un dizionario che usa i codici numerici dei campi. `ExifTags.TAGS` li traduce in nomi leggibili (`Make`, `Model`, `DateTime`).
cerca: pillow exif metadati fotocamera make model orientation getexif ExifTags TAGS jpeg data
livello: medio
concetto: immagine.exif
vedi: immagini.py-exif-ripresa, immagini.py-exif-gps, immagini.js-exif

I campi di ripresa (ISO, tempo, diaframma) e il GPS stanno in due sotto-blocchi: vedi le voci seguenti. Un PNG o un’immagine creata da te di solito non ha EXIF: il dizionario è vuoto.

```python
from PIL import ExifTags, Image

with Image.open('foto.jpg') as im:
    exif = im.getexif()
    for codice, valore in exif.items():
        nome = ExifTags.TAGS.get(codice, codice)
        if nome in ('Make', 'Model', 'Orientation'):
            print(nome, valore)
```

```uscita
Make Prontuario
Model Fotocamera di prova
Orientation 6
```

## Leggere i dati di ripresa (ISO, tempo, diaframma) {#py-exif-ripresa}
sintassi: im.getexif().get_ifd(ExifTags.IFD.Exif)
cosa: I dati dello scatto stanno nel sotto-blocco Exif, che si ottiene con `get_ifd`. Anche qui i codici si traducono con `ExifTags.TAGS`.
cerca: pillow exif iso esposizione diaframma focale DateTimeOriginal get_ifd IFD.Exif ExposureTime FNumber
livello: medio
vedi: immagini.py-exif, immagini.js-exif

Il tempo di esposizione è una frazione di secondo: `0.008` è 1/125.

```python
from PIL import ExifTags, Image

with Image.open('foto.jpg') as im:
    ripresa = im.getexif().get_ifd(ExifTags.IFD.Exif)
    dati = {ExifTags.TAGS[k]: v for k, v in ripresa.items()}
    print(dati['DateTimeOriginal'], dati['ISOSpeedRatings'])
    print(dati['FNumber'], dati['ExposureTime'])
```

```uscita
2027:05:03 10:30:00 200
2.8 0.008
```

## Leggere le coordinate GPS {#py-exif-gps}
sintassi: im.getexif().get_ifd(ExifTags.IFD.GPSInfo)
cosa: Latitudine e longitudine sono in gradi, primi e secondi, con un riferimento (`N`/`S`, `E`/`W`). Si convertono in gradi decimali e si cambia segno per sud e ovest.
cerca: pillow exif gps latitudine longitudine coordinate posizione GPSInfo gradi decimali mappa luogo
livello: avanzato
vedi: immagini.py-exif, immagini.py-exif-rimuovi

Le coordinate sono un dato personale: toglile prima di pubblicare una foto (vedi «Togliere i metadati»).

```python
from PIL import ExifTags, Image


def decimali(dms, riferimento):
    gradi, primi, secondi = (float(n) for n in dms)
    valore = gradi + primi / 60 + secondi / 3600
    return -valore if riferimento in ('S', 'W') else valore


with Image.open('foto.jpg') as im:
    gps = im.getexif().get_ifd(ExifTags.IFD.GPSInfo)
    print(round(decimali(gps[2], gps[1]), 4), round(decimali(gps[4], gps[3]), 4))
```

```uscita
41.9028 12.4844
```

## Correggere l’orientamento della foto {#py-orientamento}
sintassi: ImageOps.exif_transpose(im)
cosa: Molte fotocamere salvano i pixel «storti» e annotano in EXIF di quanto ruotarli (`Orientation`). `exif_transpose` ruota davvero i pixel e toglie la nota.
cerca: pillow exif_transpose orientation foto ruotata di lato verticale smartphone auto orient rotazione
concetto: immagine.orientamento
livello: base
vedi: immagini.js-orientamento, immagini.cs-orientamento, immagini.go-apri

Fallo prima di ridimensionare o ritagliare: dopo `resize` l’EXIF si perde e la foto apparirebbe di lato. La foto campione è 640×480 con `Orientation = 6`.

```python
from PIL import Image, ImageOps

with Image.open('foto.jpg') as im:
    dritta = ImageOps.exif_transpose(im)
    print(im.size, '->', dritta.size)
    print(dritta.getexif().get(0x0112))
```

```uscita
(640, 480) -> (480, 640)
None
```

## Scrivere un campo EXIF {#py-exif-scrivi}
sintassi: exif[codice] = valore · im.save(file, exif=exif)
cosa: Modifica il dizionario `getexif()` e passalo a `save(..., exif=)`. Per i JPEG è il modo di mantenere o cambiare i metadati nel file nuovo.
cerca: pillow exif scrivere modificare ImageDescription Artist Copyright salvare metadati autore
livello: avanzato
vedi: immagini.py-exif-rimuovi

`0x010E` è `ImageDescription`, `0x013B` `Artist`, `0x8298` `Copyright`. Salvando senza `exif=` Pillow non conserva i metadati.

```python
from PIL import Image

with Image.open('foto.jpg') as im:
    exif = im.getexif()
    exif[0x010E] = 'Gita sul lago'
    exif[0x013B] = 'Anna Bianchi'
    im.save('foto-nota.jpg', exif=exif)
with Image.open('foto-nota.jpg') as nuova:
    print(nuova.getexif()[0x010E], '|', nuova.getexif()[0x013B])
```

```uscita
Gita sul lago | Anna Bianchi
```

## Togliere i metadati {#py-exif-rimuovi}
sintassi: im.save(file) · ImageOps.exif_transpose(im)
cosa: Pillow non copia l’EXIF nel file nuovo se non glielo passi: un `save` senza `exif=` produce un JPEG senza EXIF, quindi senza GPS. Raddrizza prima la foto, altrimenti perdi l’orientamento.
cerca: pillow rimuovere exif privacy gps metadati strip pulire anonimizzare foto pubblicare
livello: medio
vedi: immagini.py-orientamento, immagini.py-exif-gps, immagini.js-exif

Anche sharp toglie i metadati di default (si conservano con `keepMetadata()`); ImageSharp invece li tiene finché non li cancelli.

```python
from PIL import Image, ImageOps

with Image.open('foto.jpg') as im:
    print('prima', len(im.getexif()))
    pulita = ImageOps.exif_transpose(im)
    pulita.save('pubblica.jpg', quality=90)
with Image.open('pubblica.jpg') as dopo:
    print('dopo', len(dopo.getexif()), dopo.size)
```

```uscita
prima 7
dopo 0 (480, 640)
```

## Scrivere un testo sull’immagine {#py-testo}
sintassi: ImageDraw.Draw(im).text((x, y), testo, font=font, fill=colore)
cosa: Prepara un oggetto `Draw` sull’immagine e scrivi con `text`. `ImageFont.load_default(size=...)` dà un font incluso in Pillow, a una misura a scelta.
cerca: pillow ImageDraw text scrivere testo didascalia ImageFont load_default font ttf scritta sopra
concetto: immagine.testo
livello: base
vedi: immagini.py-testo-centro, immagini.py-filigrana-testo, immagini.js-testo, immagini.cs-testo, immagini.java-testo, dom.canvas-testo

Per un font tuo usa `ImageFont.truetype('percorso/font.ttf', 32)`: il percorso dipende dal sistema. `textlength` misura la larghezza del testo.

```python
from PIL import Image, ImageDraw, ImageFont

font = ImageFont.load_default(size=32)
im = Image.new('RGB', (300, 80), 'white')
disegno = ImageDraw.Draw(im)
disegno.text((10, 20), 'Ciao Anna', font=font, fill='black')
print(im.size, disegno.textlength('Ciao Anna', font=font) > 100)
im.save('scritta.png')
```

```uscita
(300, 80) True
```

## Centrare un testo {#py-testo-centro}
sintassi: disegno.text((x, y), testo, anchor='mm')
cosa: Con `anchor='mm'` il punto indicato diventa il centro del testo, sia in orizzontale sia in verticale. Metti `(larghezza / 2, altezza / 2)` per centrarlo nell’immagine.
cerca: pillow text anchor mm centrare testo allineare posizione ancora textbbox centro
livello: medio
vedi: immagini.py-testo

La prima lettera dell’ancora è l’orizzontale (`l` sinistra, `m` centro, `r` destra), la seconda la verticale (`a` alto, `m` centro, `d` base).

```python
from PIL import Image, ImageDraw, ImageFont

font = ImageFont.load_default(size=28)
im = Image.new('RGB', (300, 100), (30, 60, 120))
disegno = ImageDraw.Draw(im)
disegno.text((im.width / 2, im.height / 2), 'Prontuario', font=font, anchor='mm', fill='white')
sinistra, alto, destra, basso = disegno.textbbox((150, 50), 'Prontuario', font=font, anchor='mm')
print(sinistra < 150 < destra, alto < 50 < basso)
```

```uscita
True True
```

## Disegnare forme {#py-disegna}
sintassi: disegno.rectangle(box, fill, outline, width) · .ellipse(box) · .line(punti)
cosa: `ImageDraw` disegna rettangoli, ellissi, linee e poligoni. Il rettangolo che li contiene si dà come `(sinistra, alto, destra, basso)`.
cerca: pillow ImageDraw rectangle ellipse line polygon disegnare forme cerchio riquadro bordo colore
livello: medio
vedi: dom.canvas-rettangolo

Per un cerchio perfetto il rettangolo deve essere un quadrato. `width` è lo spessore del contorno.

```python
from PIL import Image, ImageDraw

im = Image.new('RGB', (200, 120), 'white')
disegno = ImageDraw.Draw(im)
disegno.rectangle((10, 10, 90, 60), fill='gold', outline='black', width=3)
disegno.ellipse((110, 10, 190, 90), outline='red', width=4)
disegno.line((10, 100, 190, 100), fill='blue', width=2)
print(im.getpixel((50, 30)), im.getpixel((150, 50)))
```

```uscita
(255, 215, 0) (255, 255, 255)
```

## Sovrapporre un’immagine a un’altra {#py-componi}
sintassi: sfondo.paste(sopra, (x, y), mask)
cosa: `paste` incolla `sopra` nella posizione indicata. Senza `mask` copia anche i pixel trasparenti; passando come maschera l’immagine stessa (o il suo canale `A`) rispetta la trasparenza.
cerca: pillow paste comporre sovrapporre incollare logo trasparenza mask alpha_composite layer
livello: medio
vedi: immagini.py-filigrana-logo, immagini.js-filigrana, immagini.cs-componi, dom.canvas-immagine

`paste` modifica lo sfondo sul posto. Per due immagini RGBA con trasparenza parziale usa invece `Image.alpha_composite`.

```python
from PIL import Image

with Image.open('foto.jpg') as foto, Image.open('logo.png') as logo:
    piccolo = logo.resize((64, 64))
    foto.paste(piccolo, (10, 10), piccolo)
    print(foto.size, foto.getpixel((12, 12)) != (0, 0, 0))
```

```uscita
(640, 480) True
```

## Applicare una filigrana di testo {#py-filigrana-testo}
sintassi: Image.alpha_composite(base.convert('RGBA'), strato)
cosa: Disegna il testo su un livello trasparente a parte, con un colore con alfa, e fondilo con la foto. Così il testo resta semitrasparente.
cerca: pillow filigrana watermark testo semitrasparente alpha_composite copyright proteggere foto overlay
livello: medio
vedi: immagini.py-filigrana-logo, immagini.js-filigrana, immagini.cs-componi

Per salvare in JPEG converti il risultato in `RGB`: il JPEG non ammette il canale alfa.

```python
from PIL import Image, ImageDraw, ImageFont

with Image.open('foto.jpg') as foto:
    strato = Image.new('RGBA', foto.size, (0, 0, 0, 0))
    font = ImageFont.load_default(size=40)
    ImageDraw.Draw(strato).text((20, 420), '© Prontuario', font=font, fill=(255, 255, 255, 140))
    risultato = Image.alpha_composite(foto.convert('RGBA'), strato).convert('RGB')
    risultato.save('foto-filigrana.jpg', quality=90)
    print(risultato.mode, risultato.size)
```

```uscita
RGB (640, 480)
```

## Applicare una filigrana con un logo {#py-filigrana-logo}
sintassi: logo.putalpha(canale) · base.paste(logo, posizione, logo)
cosa: Riduci il logo, scala la sua trasparenza con un fattore (qui 40%) e incollalo in un angolo calcolando la posizione dalle misure dell’immagine.
cerca: pillow filigrana logo watermark angolo opacità putalpha paste posizione in basso a
livello: medio
concetto: immagine.filigrana
vedi: immagini.py-filigrana-testo, immagini.py-componi

Il margine dall’angolo conviene calcolarlo in proporzione alla larghezza, non fisso.

```python
from PIL import Image

with Image.open('foto.jpg') as foto, Image.open('logo.png') as logo:
    logo = logo.resize((96, 96))
    logo.putalpha(logo.getchannel('A').point(lambda a: int(a * 0.4)))
    margine = 16
    posizione = (foto.width - logo.width - margine, foto.height - logo.height - margine)
    foto.paste(logo, posizione, logo)
    print(posizione)
```

```uscita
(528, 368)
```

## Sfocare un’immagine {#py-sfoca}
sintassi: im.filter(ImageFilter.GaussianBlur(raggio))
cosa: `GaussianBlur` sfoca in modo naturale: più alto è il raggio, più sfuocato è il risultato. `BoxBlur` è più veloce e meno morbido.
cerca: pillow blur sfocatura GaussianBlur BoxBlur sfocare filtro ImageFilter privacy sfondo
concetto: immagine.sfoca
livello: medio
vedi: immagini.js-sfoca, immagini.cs-filtri, immagini.rust-sfoca, immagini.go-sfoca

Per sfocare solo una parte, ritaglia la zona, sfocala e incollala di nuovo con `paste`.

```python
from PIL import Image, ImageFilter

with Image.open('foto.jpg') as im:
    sfocata = im.filter(ImageFilter.GaussianBlur(4))
    print(sfocata.size, sfocata.mode)
```

```uscita
(640, 480) RGB
```

## Aumentare la nitidezza {#py-nitidezza}
sintassi: im.filter(ImageFilter.UnsharpMask(radius, percent, threshold))
cosa: `UnsharpMask` accentua i contorni dopo un ridimensionamento. `ImageFilter.SHARPEN` è la versione senza parametri.
cerca: pillow sharpen nitidezza UnsharpMask accentuare contorni dettagli ImageFilter dopo ridimensionare
livello: medio
vedi: immagini.js-sfoca, immagini.rust-sfoca

Non esagerare con `percent`: oltre 200 compaiono aloni chiari attorno ai bordi.

```python
from PIL import Image, ImageFilter

with Image.open('foto.jpg') as im:
    piccola = im.resize((320, 240), Image.Resampling.LANCZOS)
    nitida = piccola.filter(ImageFilter.UnsharpMask(radius=2, percent=120, threshold=3))
    print(nitida.size)
```

```uscita
(320, 240)
```

## Regolare luminosità, contrasto e saturazione {#py-regola}
sintassi: ImageEnhance.Brightness(im).enhance(fattore)
cosa: `ImageEnhance` ha `Brightness`, `Contrast`, `Color` (saturazione) e `Sharpness`. Il fattore 1 lascia invariato, sotto 1 riduce, sopra 1 aumenta; con `Color` lo 0 dà il bianco e nero.
cerca: pillow ImageEnhance brightness contrast color saturazione luminosità contrasto regolare fattore
livello: medio
vedi: immagini.js-grigi, immagini.cs-filtri, immagini.go-sfoca

Gli effetti si combinano, uno dopo l’altro: ogni `enhance` restituisce una copia nuova.

```python
from PIL import Image, ImageEnhance

with Image.open('foto.jpg') as im:
    chiara = ImageEnhance.Brightness(im).enhance(1.3)
    vivace = ImageEnhance.Color(chiara).enhance(1.5)
    print(vivace.size, chiara.getpixel((0, 0)) >= im.getpixel((0, 0)))
```

```uscita
(640, 480) True
```

## Ottenere bianco e nero puri con una soglia {#py-soglia}
sintassi: im.convert('L').point(lambda v: 255 if v > soglia else 0)
cosa: `point` applica una funzione a ogni valore di un canale. Con una soglia sui grigi ogni pixel diventa bianco o nero: utile per preparare scansioni e testi.
cerca: pillow soglia threshold binarizzare bianco nero point lambda scansione ocr contrasto
livello: medio
vedi: immagini.js-grigi

Per non dipendere da una soglia fissa, applica prima `ImageOps.autocontrast`.

```python
from PIL import Image

with Image.open('foto.jpg') as im:
    puro = im.convert('L').point(lambda v: 255 if v > 128 else 0)
    print(sorted(colore for _, colore in puro.getcolors()))
```

```uscita
[0, 255]
```

## Aggiungere un bordo {#py-bordo}
sintassi: ImageOps.expand(im, border=spessore, fill=colore)
cosa: Aggiunge un bordo colorato su tutti i lati: la nuova immagine è più grande di `2 × border` in larghezza e in altezza. Con una tupla di quattro valori scegli i lati.
cerca: pillow ImageOps expand bordo cornice padding margine aggiungere contorno
livello: medio

Per ottenere un’immagine di misura fissa con sfondo (letterbox) crea una tela con `Image.new` e incolla l’originale al centro.

```python
from PIL import Image, ImageOps

with Image.open('foto.jpg') as im:
    incorniciata = ImageOps.expand(im, border=10, fill='white')
    print(im.size, '->', incorniciata.size)
```

```uscita
(640, 480) -> (660, 500)
```

## Ritagliare in un cerchio (avatar tondo) {#py-cerchio}
sintassi: maschera = Image.new('L', misura, 0) · disegno.ellipse(…, fill=255) · im.putalpha(maschera)
cosa: Disegna un cerchio bianco su una maschera nera, poi usala come canale alfa: fuori dal cerchio l’immagine diventa trasparente. Salva in PNG o WebP.
cerca: pillow avatar tondo cerchio maschera ellisse putalpha ritaglio rotondo foto profilo angoli
livello: avanzato
vedi: immagini.py-riempi

Per angoli arrotondati al posto del cerchio usa `disegno.rounded_rectangle(box, radius=20, fill=255)`.

```python
from PIL import Image, ImageDraw, ImageOps

with Image.open('foto.jpg') as foto:
    avatar = ImageOps.fit(foto, (200, 200)).convert('RGBA')
    maschera = Image.new('L', avatar.size, 0)
    ImageDraw.Draw(maschera).ellipse((0, 0, 199, 199), fill=255)
    avatar.putalpha(maschera)
    avatar.save('avatar.png')
    print(avatar.getpixel((0, 0))[3], avatar.getpixel((100, 100))[3])
```

```uscita
0 255
```

## Ritagliare i margini trasparenti {#py-ritaglia-margini}
sintassi: im.getchannel('A').getbbox()
cosa: `getbbox` dà il rettangolo che contiene i pixel diversi da zero: applicato al canale alfa trova i margini trasparenti, da ritagliare con `crop`.
cerca: pillow getbbox trim ritaglio automatico margini trasparenti bordi vuoti canale alfa bounding
livello: avanzato
vedi: immagini.py-ritaglia

Per i margini di un colore pieno (non trasparenti) confronta con `ImageChops.difference(im, Image.new(im.mode, im.size, colore))` e chiama `getbbox` sul risultato.

```python
from PIL import Image

with Image.open('logo.png') as logo:
    riquadro = logo.getchannel('A').getbbox()
    print(riquadro)
    stretto = logo.crop(riquadro)
    print(stretto.size)
```

```uscita
(16, 16, 241, 241)
(225, 225)
```

## Trovare il colore medio {#py-colore-medio}
sintassi: im.resize((1, 1), Image.Resampling.BOX).getpixel((0, 0))
cosa: Ridurre l’immagine a un solo pixel con il filtro `BOX` fa la media di tutti i colori. Serve per scegliere uno sfondo che si intoni all’immagine.
cerca: pillow colore medio dominante average color 1x1 sfondo intonato tinta predominante
livello: avanzato
vedi: immagini.py-quantizza

Per più colori dominanti vedi `quantize`. Il risultato dipende dal file: qui, quello campione.

```python
from PIL import Image

with Image.open('foto.jpg') as im:
    medio = im.resize((1, 1), Image.Resampling.BOX).getpixel((0, 0))
    print(len(medio), all(0 <= canale <= 255 for canale in medio))
```

```uscita
3 True
```

## Ridurre i colori {#py-quantizza}
sintassi: im.quantize(colors=n)
cosa: `quantize` riduce l’immagine a una tavolozza di `n` colori (modalità `P`). Con `getpalette` leggi i colori: i primi sono i più usati.
cerca: pillow quantize palette tavolozza ridurre colori dominanti png 8 bit gif posterizzare
livello: avanzato
vedi: immagini.py-colore-medio

Salvare un PNG quantizzato a 64 o 256 colori lo rende molto più leggero, con una perdita visibile solo nelle sfumature.

```python
from PIL import Image

with Image.open('foto.jpg') as im:
    ridotta = im.quantize(colors=8)
    palette = ridotta.getpalette()[:3 * 8]
    print(ridotta.mode, len(palette) // 3)
```

```uscita
P 8
```

## Contare i colori con l’istogramma {#py-istogramma}
sintassi: im.histogram()
cosa: Restituisce una lista con la frequenza di ogni valore di ogni canale: 256 valori per canale (768 per `RGB`). Serve per capire se un’immagine è troppo scura o troppo chiara.
cerca: pillow histogram istogramma frequenza valori canali luminosità distribuzione esposizione
livello: avanzato
vedi: immagini.py-colore-medio

I primi 256 numeri sono il rosso, i successivi il verde, gli ultimi il blu.

```python
from PIL import Image

with Image.open('foto.jpg') as im:
    istogramma = im.histogram()
    rossi = istogramma[:256]
    print(len(istogramma), sum(rossi) == im.width * im.height)
```

```uscita
768 True
```

## Confrontare due immagini {#py-confronta}
sintassi: ImageChops.difference(a, b).getbbox()
cosa: `difference` crea un’immagine con la differenza pixel per pixel; `getbbox` vale `None` se tutto è nero, cioè se le due immagini sono identiche.
cerca: pillow ImageChops difference confrontare uguali diverse test regressione visiva getbbox diff
livello: avanzato
vedi: immagini.py-pixel

Le due immagini devono avere stessa modalità e stessa misura. Un JPEG ri-salvato non è mai identico all’originale.

```python
from PIL import Image, ImageChops

with Image.open('foto.jpg') as a, Image.open('foto.jpg') as b:
    print(ImageChops.difference(a, b).getbbox())
    b.putpixel((5, 5), (0, 0, 0))
    print(ImageChops.difference(a, b).getbbox())
```

```uscita
None
(5, 5, 6, 6)
```

## Impaginare più immagini in una griglia {#py-collage}
sintassi: tela.paste(im, (colonna * larghezza, riga * altezza))
cosa: Crea una tela grande abbastanza e incolla le miniature una accanto all’altra, calcolando la posizione dalla colonna e dalla riga.
cerca: pillow collage griglia mosaico contact sheet più immagini affiancare montaggio paste
livello: medio
vedi: immagini.py-miniatura

Per un numero qualsiasi di immagini usa `riga, colonna = divmod(indice, colonne)`.

```python
from PIL import Image

with Image.open('foto.jpg') as foto:
    cella = foto.resize((160, 120))
    tela = Image.new('RGB', (160 * 3, 120 * 2), 'white')
    for indice in range(6):
        riga, colonna = divmod(indice, 3)
        tela.paste(cella, (colonna * 160, riga * 120))
    print(tela.size)
```

```uscita
(480, 240)
```

## Creare una GIF animata {#py-gif-crea}
sintassi: primo.save('a.gif', save_all=True, append_images=altri, duration=ms, loop=0)
cosa: Salva il primo fotogramma con `save_all=True` e passa gli altri in `append_images`. `duration` è in millisecondi per fotogramma, `loop=0` ripete all’infinito.
cerca: pillow gif animata animation save_all append_images duration loop fotogrammi frame creare
livello: medio
vedi: immagini.py-gif-leggi

La GIF ha al massimo 256 colori per fotogramma: per le animazioni di qualità meglio WebP (stessa sintassi, estensione `.webp`).

```python
from PIL import Image

fotogrammi = [Image.new('RGB', (60, 60), (i * 50, 40, 160)) for i in range(5)]
fotogrammi[0].save('onda.gif', save_all=True, append_images=fotogrammi[1:], duration=120, loop=0)
with Image.open('onda.gif') as gif:
    print(gif.n_frames, gif.is_animated)
```

```uscita
5 True
```

## Leggere i fotogrammi di una GIF {#py-gif-leggi}
sintassi: ImageSequence.Iterator(im) · im.seek(n)
cosa: `ImageSequence.Iterator` scorre i fotogrammi uno per uno; `n_frames` ne dà il numero e `info['duration']` la durata di quello corrente in millisecondi.
cerca: pillow gif ImageSequence fotogrammi frame seek n_frames estrarre animazione dividere durata
livello: medio
vedi: immagini.py-gif-crea

Copia ogni fotogramma con `frame.copy()` se lo vuoi tenere: l’iteratore riusa lo stesso oggetto.

```python
from PIL import Image, ImageSequence

base = [Image.new('RGB', (40, 40), (i * 60, 0, 0)) for i in range(4)]
base[0].save('a.gif', save_all=True, append_images=base[1:], duration=80, loop=0)
with Image.open('a.gif') as gif:
    copie = [fotogramma.copy() for fotogramma in ImageSequence.Iterator(gif)]
    print(len(copie), gif.n_frames, copie[0].size)
```

```uscita
4 4 (40, 40)
```

## Tenere sotto controllo la memoria: limite ai pixel {#py-limite-pixel}
sintassi: Image.MAX_IMAGE_PIXELS = n · except Image.DecompressionBombError
cosa: Un file piccolo può dichiarare miliardi di pixel e riempire la memoria («bomba di decompressione»). Pillow avvisa oltre `MAX_IMAGE_PIXELS` e dà `DecompressionBombError` oltre il doppio.
cerca: pillow DecompressionBombError MAX_IMAGE_PIXELS bomba decompressione limite memoria upload sicurezza dos
livello: avanzato
vedi: immagini.py-verifica, archivi.py-bomba-zip

Per gli upload degli utenti abbassa il limite (per esempio a 50 milioni di pixel) e controlla `im.size` prima di decodificare. Mai impostarlo a `None` su file non fidati.

```python
from PIL import Image

Image.MAX_IMAGE_PIXELS = 1000
try:
    Image.open('foto.jpg')
except Image.DecompressionBombError as errore:
    print('rifiutata:', errore)
```

```uscita
rifiutata: Image size (307200 pixels) exceeds limit of 2000 pixels, could be decompression bomb DOS attack.
```

## Passare da Pillow a NumPy {#py-numpy}
sintassi: np.asarray(im) · Image.fromarray(matrice)
cosa: `np.asarray(im)` dà una matrice (altezza, larghezza, canali) di interi a 8 bit; `Image.fromarray` fa il percorso inverso. Così fai calcoli sui pixel senza cicli.
cerca: pillow numpy array matrice pixel asarray fromarray convertire calcoli vettoriali shape dtype
livello: avanzato
vedi: immagini.py-pixel

L’ordine è (riga, colonna): la forma di una foto 640×480 è `(480, 640, 3)`. Ricorda `dtype=uint8` quando crei la matrice a mano.

```python
import numpy as np
from PIL import Image

with Image.open('foto.jpg') as im:
    matrice = np.asarray(im)
    print(matrice.shape, matrice.dtype)
    scura = (matrice * 0.5).astype(np.uint8)
    print(Image.fromarray(scura).size)
```

```uscita
(480, 640, 3) uint8
(640, 480)
```

## Salvare con la risoluzione (DPI) {#py-dpi}
sintassi: im.save(file, dpi=(300, 300))
cosa: `dpi` scrive i punti per pollice nel file: non cambia i pixel, ma dice ai programmi di stampa e impaginazione quanto è grande l’immagine in centimetri.
cerca: pillow dpi risoluzione stampa punti per pollice 300 dpi metadati dimensione fisica
livello: avanzato
vedi: immagini.py-info

Una foto 1800×1200 pixel a 300 dpi stampa circa 15×10 cm. Nel PNG il valore letto è un decimale approssimato (299.9994).

```python
from PIL import Image

with Image.open('foto.jpg') as im:
    im.save('stampa.jpg', dpi=(300, 300))
with Image.open('stampa.jpg') as stampa:
    print(stampa.info['dpi'], round(stampa.width / 300 * 2.54, 1), 'cm')
```

```uscita
(300, 300) 5.4 cm
```
