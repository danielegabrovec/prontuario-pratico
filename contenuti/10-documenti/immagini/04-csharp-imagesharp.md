---
argomento: csharp-imagesharp
titolo: C# con ImageSharp
intro: SixLabors.ImageSharp lavora solo con codice gestito, su Windows, Linux e macOS. Le operazioni stanno in `Mutate` (sul posto) e `Clone` (su una copia). Il testo e le forme vengono dal pacchetto `SixLabors.ImageSharp.Drawing`. Licenza Six Labors: gratuita (Apache 2.0) per progetti open source, enti non profit e aziende sotto 1 milione di dollari l’anno, altrimenti a pagamento. Dalla versione 4 una build Release chiede una chiave di licenza (`SixLaborsLicenseKey` o un file `sixlabors.lic`); in Debug si compila con un avviso.
---

## Aprire un’immagine e leggerne le misure {#cs-apri}
sintassi: Image.Load(percorso) · Image.Identify(percorso)
cosa: `Image.Load` decodifica l’immagine in memoria; `Image.Identify` legge solo l’intestazione e dà misure e formato senza decodificare i pixel. L’immagine è `IDisposable`: usa `using`.
cerca: imagesharp Image.Load Identify aprire caricare immagine dimensioni larghezza altezza formato using dispose
concetto: immagine.apri
livello: base
vedi: immagini.py-apri, immagini.py-info, immagini.js-apri, immagini.java-apri, immagini.rust-apri, immagini.go-apri

`Image.Load<Rgb24>(...)` fissa il tipo di pixel e permette di leggerli con l’indice `[x, y]`. Una build Release senza chiave di licenza non compila («No Six Labors license found»).

```csharp
#:package SixLabors.ImageSharp@4.1.4

using SixLabors.ImageSharp;

var info = Image.Identify("foto.jpg");
Console.WriteLine($"{info.Width}x{info.Height}");

using var immagine = Image.Load("foto.jpg");
Console.WriteLine($"{immagine.Width}x{immagine.Height} {immagine.Metadata.DecodedImageFormat?.Name}");
```


## Ridimensionare un’immagine {#cs-ridimensiona}
sintassi: immagine.Mutate(x => x.Resize(larghezza, altezza))
cosa: `Resize` scala alle misure indicate. Con `0` su un lato calcola quello da solo, mantenendo le proporzioni. `Mutate` modifica l’immagine; `Clone(x => …)` lavora su una copia.
cerca: imagesharp Resize Mutate Clone ridimensionare scalare larghezza altezza proporzioni zero
concetto: immagine.ridimensiona
livello: base
vedi: immagini.py-ridimensiona, immagini.js-ridimensiona, immagini.java-ridimensiona, immagini.rust-ridimensiona, immagini.go-ridimensiona

Il filtro si cambia con `Resize(l, a, KnownResamplers.Lanczos3)`. Serve `using SixLabors.ImageSharp.Processing;`.

```csharp
#:package SixLabors.ImageSharp@4.1.4

using SixLabors.ImageSharp;
using SixLabors.ImageSharp.Processing;

using var immagine = Image.Load("foto.jpg");
using var meta = immagine.Clone(x => x.Resize(320, 240));
using var proporzionata = immagine.Clone(x => x.Resize(200, 0));
Console.WriteLine($"{meta.Width}x{meta.Height} {proporzionata.Width}x{proporzionata.Height}");
```


## Far entrare o riempire un riquadro {#cs-adatta}
sintassi: Resize(new ResizeOptions { Size = …, Mode = ResizeMode.Max })
cosa: `ResizeMode.Max` sta dentro il riquadro mantenendo le proporzioni, `Crop` lo riempie ritagliando, `Pad` aggiunge bordi colorati (`PadColor`) fino alla misura esatta.
cerca: imagesharp ResizeOptions ResizeMode Max Crop Pad BoxPad Stretch riquadro proporzioni cover contain
concetto: immagine.adatta
livello: medio
vedi: immagini.py-proporzioni, immagini.py-riempi, immagini.js-adatta, immagini.js-riempi, immagini.go-adatta

Gli altri modi sono `Stretch` (deforma) e `Min`. `ResizeOptions` sta in `SixLabors.ImageSharp.Processing`.

```csharp
#:package SixLabors.ImageSharp@4.1.4

using SixLabors.ImageSharp;
using SixLabors.ImageSharp.Processing;

using var immagine = Image.Load("foto.jpg");
var misura = new Size(200, 200);
foreach (var modo in new[] { ResizeMode.Max, ResizeMode.Crop, ResizeMode.Pad })
{
    using var copia = immagine.Clone(x => x.Resize(new ResizeOptions { Size = misura, Mode = modo }));
    Console.WriteLine($"{modo} {copia.Width}x{copia.Height}");
}
```


## Ritagliare una zona {#cs-ritaglia}
sintassi: Crop(new Rectangle(x, y, larghezza, altezza))
cosa: `Crop` tiene solo il rettangolo indicato. Se il rettangolo esce dall’immagine lancia `ArgumentException`: controlla le misure.
cerca: imagesharp Crop ritagliare Rectangle regione area tagliare porzione rettangolo
concetto: immagine.ritaglia
livello: base
vedi: immagini.py-ritaglia, immagini.js-ritaglia, immagini.java-ritaglia, immagini.rust-ritaglia, immagini.go-ritaglia

Il rettangolo è `(x, y, larghezza, altezza)`, a differenza di Pillow che usa `(sinistra, alto, destra, basso)`.

```csharp
#:package SixLabors.ImageSharp@4.1.4

using SixLabors.ImageSharp;
using SixLabors.ImageSharp.Processing;

using var immagine = Image.Load("foto.jpg");
immagine.Mutate(x => x.Crop(new Rectangle(100, 50, 200, 200)));
Console.WriteLine($"{immagine.Width}x{immagine.Height}");
```


## Ruotare e specchiare {#cs-ruota}
sintassi: Rotate(gradi) · Rotate(RotateMode.Rotate90) · Flip(FlipMode.Horizontal)
cosa: `Rotate(gradi)` ruota in senso orario di un angolo qualsiasi e ingrandisce la tela; con `RotateMode` i multipli di 90 gradi sono esatti. `Flip` specchia in orizzontale o in verticale.
cerca: imagesharp Rotate RotateMode Flip FlipMode ruotare specchiare capovolgere gradi angolo orizzontale
concetto: immagine.ruota
livello: base
vedi: immagini.py-ruota, immagini.py-specchia, immagini.js-ruota, immagini.java-ruota, immagini.go-ruota

Le parti vuote lasciate da una rotazione obliqua sono trasparenti o nere secondo il formato di uscita.

```csharp
#:package SixLabors.ImageSharp@4.1.4

using SixLabors.ImageSharp;
using SixLabors.ImageSharp.Processing;

using var immagine = Image.Load("foto.jpg");
using var inPiedi = immagine.Clone(x => x.Rotate(RotateMode.Rotate90));
using var specchiata = immagine.Clone(x => x.Flip(FlipMode.Horizontal));
using var storta = immagine.Clone(x => x.Rotate(15));
Console.WriteLine($"{inPiedi.Width}x{inPiedi.Height} {specchiata.Width}x{specchiata.Height} {storta.Width > 640}");
```


## Correggere l’orientamento della foto {#cs-orientamento}
sintassi: AutoOrient() · immagine.Metadata.ExifProfile
cosa: `AutoOrient` legge il tag EXIF `Orientation` e ruota davvero i pixel. Il profilo EXIF si legge con `ExifProfile.TryGetValue(ExifTag.Orientation, out valore)`.
cerca: imagesharp AutoOrient exif orientamento ExifProfile ExifTag Orientation foto ruotata smartphone
concetto: immagine.orientamento
livello: base
vedi: immagini.py-orientamento, immagini.js-orientamento, immagini.go-apri

Esegui `AutoOrient` prima di ridimensionare. ImageSharp non raddrizza da solo: devi chiederlo.

```csharp
#:package SixLabors.ImageSharp@4.1.4

using SixLabors.ImageSharp;
using SixLabors.ImageSharp.Metadata.Profiles.Exif;
using SixLabors.ImageSharp.Processing;

using var immagine = Image.Load("foto.jpg");
if (immagine.Metadata.ExifProfile!.TryGetValue(ExifTag.Orientation, out var orientamento))
    Console.WriteLine(orientamento.Value);
immagine.Mutate(x => x.AutoOrient());
Console.WriteLine($"{immagine.Width}x{immagine.Height}");
```


## Salvare in un altro formato e impostare la qualità {#cs-converti}
sintassi: immagine.Save(percorso) · immagine.SaveAsJpeg(percorso, new JpegEncoder { Quality = 80 })
cosa: `Save` sceglie l’encoder dall’estensione. Per passare opzioni, come la qualità JPEG da 1 a 100, usa `SaveAsJpeg` con un `JpegEncoder`; per il PNG `SaveAsPng`, per il WebP `SaveAsWebp`.
cerca: imagesharp Save SaveAsJpeg SaveAsPng SaveAsWebp JpegEncoder Quality convertire png in jpg qualità
concetto: immagine.converti
livello: base
vedi: immagini.py-converti, immagini.py-qualita-jpeg, immagini.js-converti, immagini.js-qualita, immagini.java-converti, immagini.rust-converti, immagini.go-converti

Con un’estensione sconosciuta `Save` lancia `UnknownImageFormatException`: passa l’encoder esplicito.

```csharp
#:package SixLabors.ImageSharp@4.1.4

using SixLabors.ImageSharp;
using SixLabors.ImageSharp.Formats.Jpeg;

using var immagine = Image.Load("foto.jpg");
immagine.Save("foto.png");
immagine.SaveAsJpeg("alta.jpg", new JpegEncoder { Quality = 95 });
immagine.SaveAsJpeg("bassa.jpg", new JpegEncoder { Quality = 30 });
Console.WriteLine(Image.Identify("foto.png").Metadata.DecodedImageFormat?.Name);
Console.WriteLine(new FileInfo("alta.jpg").Length > new FileInfo("bassa.jpg").Length);
```


## Salvare un PNG trasparente come JPEG {#cs-sfondo}
sintassi: BackgroundColor(Color.White) · CloneAs<Rgb24>()
cosa: `BackgroundColor` riempie di un colore i pixel trasparenti. Poi `CloneAs<Rgb24>()` toglie il canale alfa, così il JPEG ha sfondo pieno.
cerca: imagesharp BackgroundColor trasparenza alfa sfondo bianco png jpeg CloneAs Rgba32 Rgb24 rimuovere
concetto: immagine.sfondo
livello: base
vedi: immagini.py-togli-trasparenza, immagini.js-sfondo, immagini.java-sfondo

Il tipo di pixel (`Rgba32`, `Rgb24`) è un parametro generico: `Image.Load<Rgba32>` lo fissa in fase di caricamento.

```csharp
#:package SixLabors.ImageSharp@4.1.4

using SixLabors.ImageSharp;
using SixLabors.ImageSharp.PixelFormats;
using SixLabors.ImageSharp.Processing;

using var logo = Image.Load<Rgba32>("logo.png");
Console.WriteLine(logo[0, 0]);
logo.Mutate(x => x.BackgroundColor(Color.White));
using var senzaAlfa = logo.CloneAs<Rgb24>();
Console.WriteLine(senzaAlfa[0, 0]);
senzaAlfa.SaveAsJpeg("logo.jpg");
```


## Leggere e scrivere un pixel {#cs-pixel}
sintassi: Image<Rgb24>[x, y] · ProcessPixelRows(accesso => …)
cosa: Con un `Image<TPixel>` tipizzato leggi e scrivi un pixel con l’indice `[x, y]`. Per scorrere molti pixel `ProcessPixelRows` dà una riga alla volta come `Span`, molto più veloce.
cerca: imagesharp pixel Rgb24 Rgba32 indice ProcessPixelRows GetRowSpan leggere colore x y span
concetto: immagine.pixel
livello: medio
vedi: immagini.py-pixel, immagini.js-pixel, immagini.java-pixel, immagini.rust-pixel, immagini.go-pixel

L’indice `[x, y]` mette prima la colonna: l’inverso di una matrice.

```csharp
#:package SixLabors.ImageSharp@4.1.4

using SixLabors.ImageSharp;
using SixLabors.ImageSharp.PixelFormats;

using var immagine = new Image<Rgb24>(4, 2, new Rgb24(255, 200, 0));
immagine[0, 0] = new Rgb24(255, 0, 0);
Console.WriteLine($"{immagine[0, 0]} {immagine[1, 0]}");
var rossi = 0;
immagine.ProcessPixelRows(accesso =>
{
    for (var y = 0; y < accesso.Height; y++)
        rossi += accesso.GetRowSpan(y).ToArray().Count(p => p.G == 0);
});
Console.WriteLine(rossi);
```


## Sfocare, convertire in grigi e regolare {#cs-filtri}
sintassi: GaussianBlur(sigma) · Grayscale() · Brightness(f) · Contrast(f) · Invert()
cosa: I filtri sono metodi di `Mutate` e si concatenano. Luminosità e contrasto usano fattori (1 = invariato); `GaussianBlur` prende lo sigma; `BinaryThreshold(0.5f)` dà bianco e nero puri.
cerca: imagesharp GaussianBlur Grayscale Brightness Contrast Invert BinaryThreshold Sharpen filtri sfocare grigi
concetto: immagine.sfoca
livello: base
vedi: immagini.py-sfoca, immagini.py-grigi, immagini.js-sfoca, immagini.js-grigi, immagini.rust-sfoca, immagini.go-sfoca

Per limitare il filtro a una zona passa un `Rectangle` come ultimo argomento (per esempio `GaussianBlur(3f, new Rectangle(0, 0, 100, 100))`).

```csharp
#:package SixLabors.ImageSharp@4.1.4

using SixLabors.ImageSharp;
using SixLabors.ImageSharp.Processing;

using var immagine = Image.Load("foto.jpg");
immagine.Mutate(x => x.Grayscale().GaussianBlur(3f).Brightness(1.2f).Contrast(1.1f));
Console.WriteLine($"{immagine.Width}x{immagine.Height}");
```


## Scrivere un testo sull’immagine {#cs-testo}
sintassi: Mutate(x => x.Paint(c => c.DrawText(opzioni, testo, pennello, null)))
cosa: Serve il pacchetto `SixLabors.ImageSharp.Drawing`. Il testo si disegna dentro `Paint`, con un `RichTextOptions` (font, posizione, allineamento) e un pennello pieno.
cerca: imagesharp drawing DrawText Paint RichTextOptions SystemFonts font scrivere testo didascalia Brushes
concetto: immagine.testo
livello: avanzato
vedi: immagini.py-testo, immagini.js-testo, immagini.java-testo

`SystemFonts.Get("Arial")` funziona solo se il font è installato: per un file `.ttf` tuo usa `new FontCollection().Add("percorso.ttf")`. Con Drawing 3.1 e ImageSharp 4 si disegna con `Paint`; gli esempi che usano `x.DrawText(...)` direttamente sono per le versioni precedenti.

```csharp
#:package SixLabors.ImageSharp@4.1.4
#:package SixLabors.ImageSharp.Drawing@3.1.3

using SixLabors.Fonts;
using SixLabors.ImageSharp;
using SixLabors.ImageSharp.Drawing.Processing;
using SixLabors.ImageSharp.Processing;

using var immagine = Image.Load("foto.jpg");
var font = SystemFonts.Get("Arial").CreateFont(36);
var opzioni = new RichTextOptions(font) { Origin = new PointF(320, 400), HorizontalAlignment = HorizontalAlignment.Center };
immagine.Mutate(x => x.Paint(c => c.DrawText(opzioni, "Roma", Brushes.Solid(Color.White), null)));
var misura = TextMeasurer.MeasureBounds("Roma", new TextOptions(font));
Console.WriteLine($"{immagine.Width} {misura.Width > 50}");
```


## Sovrapporre un’immagine, anche come filigrana {#cs-componi}
sintassi: DrawImage(sopra, new Point(x, y), opacità)
cosa: `DrawImage` incolla un’altra immagine nella posizione indicata. Il terzo argomento è l’opacità da 0 a 1: con 0,4 il logo diventa una filigrana semitrasparente.
cerca: imagesharp DrawImage sovrapporre filigrana watermark logo opacità comporre incollare Point trasparenza
livello: medio
concetto: immagine.filigrana
vedi: immagini.py-componi, immagini.py-filigrana-testo, immagini.py-filigrana-logo, immagini.js-filigrana

Per un angolo calcola il punto: `new Point(base.Width - logo.Width - 16, base.Height - logo.Height - 16)`.

```csharp
#:package SixLabors.ImageSharp@4.1.4

using SixLabors.ImageSharp;
using SixLabors.ImageSharp.Processing;

using var foto = Image.Load("foto.jpg");
using var logo = Image.Load("logo.png");
logo.Mutate(x => x.Resize(96, 96));
var punto = new Point(foto.Width - logo.Width - 16, foto.Height - logo.Height - 16);
foto.Mutate(x => x.DrawImage(logo, punto, 0.4f));
Console.WriteLine($"{punto.X},{punto.Y} {foto.Width}x{foto.Height}");
```

## Ridimensionare tutte le immagini di una cartella {#cs-cartella}
sintassi: Directory.GetFiles(cartella, "*.jpg") · Image.Load · Mutate · Save
cosa: Scorri i file con `Directory.GetFiles`, apri ognuno con `Image.Load`, ridimensiona con `Mutate` e salva in un’altra cartella: gli originali restano intatti.
cerca: imagesharp batch lotto cartella ridimensionare tutte le foto immagini GetFiles foreach
concetto: immagine.cartella
livello: medio
vedi: immagini.py-cartella, immagini.js-lotto, immagini.java-cartella, immagini.rust-cartella, immagini.go-cartella

In un programma vero metti il caricamento in un `try`: un file rotto lancia un’eccezione e non deve fermare il lotto. `Resize(100, 0)` calcola l’altezza da sola.

```bash prepara
mkdir foto mini
for n in 0 1 2; do cp foto.jpg "foto/vacanza$n.jpg"; done
```

```csharp
#:package SixLabors.ImageSharp@4.1.4

using SixLabors.ImageSharp;
using SixLabors.ImageSharp.Processing;

foreach (var file in Directory.GetFiles("foto", "*.jpg"))
{
    using var immagine = Image.Load(file);
    immagine.Mutate(x => x.Resize(100, 0));
    immagine.Save(Path.Combine("mini", Path.GetFileName(file)));
}
var fatti = Directory.GetFiles("mini").Select(f => Path.GetFileName(f)).Order();
Console.WriteLine(string.Join(", ", fatti));
```

```uscita
vacanza0.jpg, vacanza1.jpg, vacanza2.jpg
```

