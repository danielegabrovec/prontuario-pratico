---
argomento: java-pptx
titolo: PowerPoint con Java (Apache POI XSLF)
intro: Creare, aprire e leggere file .pptx con XMLSlideShow di Apache POI. Le misure sono in punti tipografici.
---

## Creare una presentazione {#java-xslf-crea}
sintassi: new XMLSlideShow() · ppt.createSlide() · slide.createTextBox() · ppt.write(flusso)
cosa: Una presentazione nuova è vuota e senza layout: ogni diapositiva si riempie con forme, come la casella di testo, posizionate con un rettangolo.
cerca: XMLSlideShow XSLFSlide createSlide createTextBox setAnchor Rectangle2D nuova presentazione pptx
concetto: documento.pptx-crea
livello: base
vedi: office.py-pptx-crea, office.js-pptx-crea, office.cs-pptx-crea

La dimensione predefinita è 720 × 540 punti (4:3): per il 16:9 usa `ppt.setPageSize(new Dimension(960, 540))`.

```java
import java.awt.geom.Rectangle2D;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import org.apache.poi.xslf.usermodel.*;

try (XMLSlideShow ppt = new XMLSlideShow(); FileOutputStream out = new FileOutputStream("rubrica.pptx")) {
    XSLFTextBox casella = ppt.createSlide().createTextBox();
    casella.setAnchor(new Rectangle2D.Double(50, 50, 400, 80));
    casella.setText("Rubrica di prova");
    ppt.write(out);
}
try (FileInputStream in = new FileInputStream("rubrica.pptx"); XMLSlideShow ppt = new XMLSlideShow(in)) {
    System.out.println(ppt.getSlides().size() + " diapositiva");
}
```

```uscita
1 diapositiva
```

## Aprire una presentazione {#java-xslf-apri}
sintassi: new XMLSlideShow(new FileInputStream(percorso)) · ppt.getSlides() · slide.getSlideLayout().getName()
cosa: `getSlides` restituisce le diapositive in ordine di presentazione; ognuna conosce il suo layout e il suo numero.
cerca: XMLSlideShow getSlides getSlideLayout getSlideNumber getPageSize aprire leggere pptx diapositive
concetto: documento.pptx-apri
livello: base
vedi: office.py-pptx-apri, office.cs-pptx-apri

```java
import java.io.FileInputStream;
import org.apache.poi.xslf.usermodel.XMLSlideShow;
import org.apache.poi.xslf.usermodel.XSLFSlide;

try (FileInputStream in = new FileInputStream("presentazione.pptx"); XMLSlideShow ppt = new XMLSlideShow(in)) {
    for (XSLFSlide diapositiva : ppt.getSlides()) {
        System.out.println(diapositiva.getSlideNumber() + " " + diapositiva.getSlideLayout().getName());
    }
}
```

```uscita
1 Title Slide
2 Title and Content
3 Title Only
```

## Leggere il testo delle forme {#java-xslf-leggi}
sintassi: slide.getShapes() · shape instanceof XSLFTextShape · ((XSLFTextShape) shape).getText()
cosa: Le forme sono di tipi diversi: controlla con `instanceof` se hanno testo. `getText` riunisce i paragrafi separati da un ritorno a capo.
cerca: XSLFShape XSLFTextShape getShapes getText leggere testo diapositive forme instanceof estrarre
concetto: documento.pptx-leggi
livello: medio
vedi: office.py-pptx-leggi, office.cs-pptx-leggi

```java
import java.io.FileInputStream;
import org.apache.poi.xslf.usermodel.*;

try (FileInputStream in = new FileInputStream("presentazione.pptx"); XMLSlideShow ppt = new XMLSlideShow(in)) {
    for (XSLFShape forma : ppt.getSlides().get(1).getShapes()) {
        if (forma instanceof XSLFTextShape testo) {
            System.out.println(testo.getShapeName() + " | " + testo.getText().replace("\n", " / "));
        }
    }
}
```

```uscita
Title 1 | I gruppi
Content Placeholder 2 | Famiglia / Amici / Lavoro
```

## Inserire un’immagine {#java-xslf-immagine}
sintassi: ppt.addPicture(byte[], PictureType.PNG) · slide.createPicture(dati).setAnchor(rettangolo)
cosa: Prima registri l’immagine nella presentazione con `addPicture`, poi la metti in una diapositiva con `createPicture` e ne scegli posizione e dimensione.
cerca: addPicture createPicture PictureType XSLFPictureData immagine foto logo png inserire setAnchor
concetto: documento.pptx-immagine
livello: medio
vedi: office.py-pptx-immagine, office.js-pptx-immagine

```java
import java.awt.geom.Rectangle2D;
import java.nio.file.Files;
import java.nio.file.Path;
import org.apache.poi.sl.usermodel.PictureData.PictureType;
import org.apache.poi.xslf.usermodel.*;

try (XMLSlideShow ppt = new XMLSlideShow()) {
    XSLFPictureData dati = ppt.addPicture(Files.readAllBytes(Path.of("logo.png")), PictureType.PNG);
    XSLFPictureShape logo = ppt.createSlide().createPicture(dati);
    logo.setAnchor(new Rectangle2D.Double(50, 50, 120, 120));
    System.out.println(ppt.getPictureData().size() + " immagine");
}
```

```uscita
1 immagine
```
