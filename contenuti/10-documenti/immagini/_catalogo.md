---
catalogo: immagini
titolo: Immagini
descrizione: Aprire, ridimensionare, ritagliare, ruotare, convertire e ritoccare immagini dal codice (EXIF, testo, filigrana, filtri) in Python, JavaScript, C#, Java, Rust e Go.
---

## Scheda

| Voce | Valore |
|---|---|
| Python | Pillow 13 (`from PIL import Image`), la scelta più comune per fotografie, PNG e GIF |
| JavaScript e TypeScript | sharp 0.35 (libvips, veloce, file e buffer); nel browser vedi il canvas del catalogo `dom` |
| C# | SixLabors.ImageSharp 4.1 e ImageSharp.Drawing 3.1, tutto in codice gestito. Licenza Six Labors: gratis (Apache 2.0) per open source e aziende sotto 1 milione di dollari l’anno, altrimenti a pagamento; la build Release chiede una chiave (`SixLaborsLicenseKey`) |
| Java | `javax.imageio.ImageIO` e `java.awt.Graphics2D` della libreria standard, senza dipendenze |
| Rust e Go | crate `image` 0.25; in Go `image` della libreria standard più `github.com/disintegration/imaging` 1.6 |
| Operazioni coperte | aprire, misure, ridimensionare (anche una cartella intera), miniatura, ritagliare, ruotare, convertire, qualità JPEG, trasparenza, EXIF e orientamento, testo, filigrana, filtri, GIF; esempi eseguiti su `foto.jpg` (640×480, orientamento EXIF 6) e `logo.png` (256×256, trasparente) |
| Sicurezza | file non fidati: limita i pixel (`Image.MAX_IMAGE_PIXELS` in Pillow, `limitInputPixels` in sharp), controlla il formato e non fidarti dell’estensione |
| Versione collaudata | Python 3.13, Node 24, .NET 10, Java 25, Rust 1.100, Go 1.27 |

## Fonti

- [Pillow](https://pillow.readthedocs.io/en/stable/)
- [Pillow: formati supportati](https://pillow.readthedocs.io/en/stable/handbook/image-file-formats.html)
- [sharp](https://sharp.pixelplumbing.com/)
- [SixLabors ImageSharp](https://docs.sixlabors.com/articles/imagesharp/index.html)
- [Six Labors: licenze e prezzi](https://sixlabors.com/pricing/)
- [Java ImageIO](https://docs.oracle.com/en/java/javase/25/docs/api/java.desktop/javax/imageio/package-summary.html)
- [Java 2D: Graphics2D](https://docs.oracle.com/en/java/javase/25/docs/api/java.desktop/java/awt/Graphics2D.html)
- [Crate image](https://docs.rs/image/)
- [Pacchetto image di Go](https://pkg.go.dev/image)
- [Pacchetto imaging](https://pkg.go.dev/github.com/disintegration/imaging)
- [Specifica EXIF (CIPA DC-008)](https://www.cipa.jp/e/std/std-sec.html)
