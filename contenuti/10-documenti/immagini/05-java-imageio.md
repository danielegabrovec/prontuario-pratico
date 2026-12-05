---
argomento: java-imageio
titolo: Java con ImageIO e Graphics2D
intro: La libreria standard legge e scrive PNG, JPEG, GIF, BMP e WBMP con `javax.imageio.ImageIO`; si disegna e si trasforma con `java.awt.Graphics2D` e `AffineTransformOp`. Nessuna dipendenza esterna.
---

## Aprire un’immagine e leggerne le misure {#java-apri}
sintassi: ImageIO.read(new File(percorso))
cosa: `ImageIO.read` decodifica il file in un `BufferedImage`. Se il formato non è riconosciuto restituisce `null`; se il file manca lancia `IIOException`.
cerca: java ImageIO read BufferedImage aprire immagine caricare getWidth getHeight dimensioni formato null
concetto: immagine.apri
livello: base
vedi: immagini.py-apri, immagini.py-info, immagini.js-apri, immagini.cs-apri, immagini.rust-apri, immagini.go-apri

Controlla sempre il risultato: un file di testo con estensione `.jpg` dà `null`, non un errore.

```java
import java.io.File;
import java.nio.file.Files;
import java.nio.file.Path;
import javax.imageio.ImageIO;

var immagine = ImageIO.read(new File("foto.jpg"));
System.out.println(immagine.getWidth() + "x" + immagine.getHeight());
Files.writeString(Path.of("finto.jpg"), "non sono un’immagine");
System.out.println(ImageIO.read(new File("finto.jpg")));
```

```uscita
640x480
null
```

## Ridimensionare un’immagine {#java-ridimensiona}
sintassi: Graphics2D.drawImage(immagine, 0, 0, larghezza, altezza, null)
cosa: Crea un `BufferedImage` della misura voluta e disegnaci sopra l’originale scalato. Con `KEY_INTERPOLATION` scegli la qualità (`BICUBIC` per le fotografie).
cerca: java ridimensionare resize scalare Graphics2D drawImage BufferedImage RenderingHints interpolation bicubic getScaledInstance
concetto: immagine.ridimensiona
livello: base
vedi: immagini.py-ridimensiona, immagini.js-ridimensiona, immagini.cs-ridimensiona, immagini.rust-ridimensiona, immagini.go-ridimensiona

Evita `getScaledInstance`: è lento e restituisce un `Image` da ricopiare in un `BufferedImage`.

```java
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.io.File;
import javax.imageio.ImageIO;

var originale = ImageIO.read(new File("foto.jpg"));
var piccola = new BufferedImage(320, 240, BufferedImage.TYPE_INT_RGB);
var g = piccola.createGraphics();
g.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BICUBIC);
g.drawImage(originale, 0, 0, 320, 240, null);
g.dispose();
System.out.println(piccola.getWidth() + "x" + piccola.getHeight());
```

```uscita
320x240
```

## Ritagliare una zona {#java-ritaglia}
sintassi: immagine.getSubimage(x, y, larghezza, altezza)
cosa: `getSubimage` restituisce una vista sul rettangolo indicato. Non copia i pixel: se modifichi la vista cambi anche l’originale.
cerca: java getSubimage ritagliare crop BufferedImage regione tagliare rettangolo RasterFormatException
concetto: immagine.ritaglia
livello: base
vedi: immagini.py-ritaglia, immagini.js-ritaglia, immagini.cs-ritaglia, immagini.rust-ritaglia, immagini.go-ritaglia

Se il rettangolo esce dall’immagine lancia `RasterFormatException`. Per una copia indipendente ridisegna la vista su un nuovo `BufferedImage`.

```java
import java.io.File;
import javax.imageio.ImageIO;

var immagine = ImageIO.read(new File("foto.jpg"));
var zona = immagine.getSubimage(100, 50, 200, 200);
System.out.println(zona.getWidth() + "x" + zona.getHeight());
```

```uscita
200x200
```

## Ruotare e specchiare {#java-ruota}
sintassi: new AffineTransformOp(trasformazione, tipo).filter(immagine, null)
cosa: Una `AffineTransform` descrive rotazioni, scale e spostamenti; `AffineTransformOp` la applica a un `BufferedImage`. Per ruotare di 90 gradi prima sposti l’origine, poi ruoti.
cerca: java AffineTransform AffineTransformOp rotate ruotare specchiare flip scale mirror trasformazione gradi radianti
concetto: immagine.ruota
livello: avanzato
vedi: immagini.py-ruota, immagini.py-specchia, immagini.js-ruota, immagini.cs-ruota, immagini.go-ruota

Gli angoli sono in radianti: `Math.toRadians(gradi)`. Le trasformazioni si compongono in ordine inverso rispetto a come le scrivi.

```java
import java.awt.geom.AffineTransform;
import java.awt.image.AffineTransformOp;
import java.io.File;
import javax.imageio.ImageIO;

var immagine = ImageIO.read(new File("foto.jpg"));
var giro = new AffineTransform();
giro.translate(immagine.getHeight(), 0);
giro.rotate(Math.PI / 2);
var inPiedi = new AffineTransformOp(giro, AffineTransformOp.TYPE_BILINEAR).filter(immagine, null);
System.out.println(inPiedi.getWidth() + "x" + inPiedi.getHeight());
```

```uscita
480x640
```

## Salvare in un altro formato e con una qualità {#java-converti}
sintassi: ImageIO.write(immagine, "png", file) · ImageWriteParam.setCompressionQuality(0.8f)
cosa: `ImageIO.write` salva nel formato indicato (`"png"`, `"jpg"`, `"gif"`, `"bmp"`) e restituisce `false` se non esiste un encoder. Per la qualità JPEG serve un `ImageWriter` con `ImageWriteParam`.
cerca: java ImageIO write salvare png jpg formato ImageWriter ImageWriteParam compressionQuality qualità jpeg
concetto: immagine.converti
livello: medio
vedi: immagini.py-converti, immagini.py-qualita-jpeg, immagini.js-converti, immagini.cs-converti, immagini.rust-converti, immagini.go-converti

Il formato `"webp"` non è nella libreria standard: serve un plugin (come quello di `imageio-webp`).

```java
import java.io.File;
import javax.imageio.IIOImage;
import javax.imageio.ImageIO;
import javax.imageio.ImageWriteParam;
import javax.imageio.stream.FileImageOutputStream;

var immagine = ImageIO.read(new File("foto.jpg"));
var scrittore = ImageIO.getImageWritersByFormatName("jpg").next();
var parametri = scrittore.getDefaultWriteParam();
parametri.setCompressionMode(ImageWriteParam.MODE_EXPLICIT);
parametri.setCompressionQuality(0.3f);
scrittore.setOutput(new FileImageOutputStream(new File("bassa.jpg")));
scrittore.write(null, new IIOImage(immagine, null, null), parametri);
scrittore.dispose();
System.out.println(ImageIO.write(immagine, "png", new File("foto.png")) && new File("bassa.jpg").length() > 0);
```

```uscita
true
```

## Salvare un PNG trasparente come JPEG {#java-sfondo}
sintassi: ImageIO.write(…, "jpg", file) restituisce false con ARGB
cosa: Un `BufferedImage` con canale alfa non si scrive in JPEG: `ImageIO.write` restituisce `false` senza errore e il file non nasce. Disegna l’immagine su una tela `TYPE_INT_RGB` bianca e salva quella.
cerca: java ImageIO jpg false alpha ARGB trasparenza sfondo bianco TYPE_INT_RGB png in
concetto: immagine.sfondo
livello: medio
vedi: immagini.py-togli-trasparenza, immagini.js-sfondo, immagini.cs-sfondo

È l’errore più subdolo di ImageIO: controlla sempre il valore restituito da `write`.

```java
import java.awt.Color;
import java.awt.image.BufferedImage;
import java.io.File;
import javax.imageio.ImageIO;

var logo = ImageIO.read(new File("logo.png"));
System.out.println(logo.getColorModel().hasAlpha() + " " + ImageIO.write(logo, "jpg", new File("logo.jpg")));
var tela = new BufferedImage(logo.getWidth(), logo.getHeight(), BufferedImage.TYPE_INT_RGB);
var g = tela.createGraphics();
g.setColor(Color.WHITE);
g.fillRect(0, 0, tela.getWidth(), tela.getHeight());
g.drawImage(logo, 0, 0, null);
g.dispose();
System.out.println(ImageIO.write(tela, "jpg", new File("logo.jpg")));
```

```uscita
true false
true
```

## Leggere e scrivere un pixel {#java-pixel}
sintassi: immagine.getRGB(x, y) · immagine.setRGB(x, y, argb)
cosa: `getRGB` restituisce un `int` ARGB a 32 bit (alfa nei byte alti): si scompone con `>>` e `& 255`. Il sistema di coordinate parte in alto a sinistra, con x orizzontale.
cerca: java getRGB setRGB pixel colore argb BufferedImage bit shift canali rosso verde
concetto: immagine.pixel
livello: medio
vedi: immagini.py-pixel, immagini.js-pixel, immagini.cs-pixel, immagini.rust-pixel, immagini.go-pixel

Per un colore con `new Color(argb, true).getRed()` il lavoro di scomposizione lo fa la classe.

```java
import java.awt.Color;
import java.io.File;
import javax.imageio.ImageIO;

var immagine = ImageIO.read(new File("foto.jpg"));
var colore = new Color(immagine.getRGB(0, 0));
System.out.println(colore.getRed() + "," + colore.getGreen() + "," + colore.getBlue());
immagine.setRGB(0, 0, Color.RED.getRGB());
System.out.println(Integer.toHexString(immagine.getRGB(0, 0)));
```

```uscita
40,91,200
ffff0000
```

## Scrivere un testo sull’immagine {#java-testo}
sintassi: g.setFont(new Font(nome, stile, misura)) · g.drawString(testo, x, y)
cosa: Con il `Graphics2D` dell’immagine imposta colore e font, poi `drawString`. La coordinata `y` è la linea di base del testo, non il bordo superiore.
cerca: java Graphics2D drawString Font testo scrivere didascalia FontMetrics stringWidth antialiasing scritta
concetto: immagine.testo
livello: medio
vedi: immagini.py-testo, immagini.js-testo, immagini.cs-testo

Abilita l’antialiasing con `KEY_TEXT_ANTIALIASING`, o i caratteri risulteranno seghettati. `FontMetrics.stringWidth` serve per centrare.

```java
import java.awt.Color;
import java.awt.Font;
import java.awt.RenderingHints;
import java.io.File;
import javax.imageio.ImageIO;

var immagine = ImageIO.read(new File("foto.jpg"));
var g = immagine.createGraphics();
g.setRenderingHint(RenderingHints.KEY_TEXT_ANTIALIASING, RenderingHints.VALUE_TEXT_ANTIALIAS_ON);
g.setFont(new Font("SansSerif", Font.BOLD, 36));
g.setColor(Color.WHITE);
var x = (immagine.getWidth() - g.getFontMetrics().stringWidth("Roma")) / 2;
g.drawString("Roma", x, 450);
g.dispose();
System.out.println(x > 0 && x < 640);
```

```uscita
true
```

## Ridimensionare tutte le immagini di una cartella {#java-cartella}
sintassi: new File(cartella).listFiles() · ImageIO.read(file) · ImageIO.write(…)
cosa: Scorri i file con `listFiles`, leggi ognuno con `ImageIO.read`, ridisegnalo più piccolo su un nuovo `BufferedImage` e salvalo in un’altra cartella: gli originali restano intatti.
cerca: java batch lotto cartella listFiles ridimensionare tutte le foto immagini ImageIO BufferedImage
concetto: immagine.cartella
livello: medio
vedi: immagini.py-cartella, immagini.js-lotto, immagini.cs-cartella, immagini.rust-cartella, immagini.go-cartella

`ImageIO.read` restituisce `null` per un file che non è un’immagine: controllalo, o il lotto si ferma con una `NullPointerException`. `listFiles()` può dare `null` se la cartella non esiste.

```bash prepara
mkdir foto mini
for n in 0 1 2; do cp foto.jpg "foto/vacanza$n.jpg"; done
```

```java
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.io.File;
import javax.imageio.ImageIO;

for (var file : new File("foto").listFiles()) {
    var originale = ImageIO.read(file);
    var piccola = new BufferedImage(100, originale.getHeight() * 100 / originale.getWidth(), BufferedImage.TYPE_INT_RGB);
    var g = piccola.createGraphics();
    g.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BICUBIC);
    g.drawImage(originale, 0, 0, 100, piccola.getHeight(), null);
    g.dispose();
    ImageIO.write(piccola, "jpg", new File("mini", file.getName()));
}
System.out.println(new File("mini").list().length);
```

```uscita
3
```
