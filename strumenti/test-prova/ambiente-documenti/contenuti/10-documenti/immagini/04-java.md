---
argomento: 04-java
titolo: Prova 04-java
---

## ImageIO {#v-imageio}
cosa: Immagini.
cerca: imageio

```java
import java.io.File;
import javax.imageio.ImageIO;

var im = ImageIO.read(new File("foto.jpg"));
System.out.println(im.getWidth() + "x" + im.getHeight());
ImageIO.write(im, "png", new File("f.png"));
System.out.println(ImageIO.read(new File("logo.png")).getColorModel().hasAlpha());
```
