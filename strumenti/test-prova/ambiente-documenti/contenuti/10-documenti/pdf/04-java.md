---
argomento: 04-java
titolo: Prova 04-java
---

## PDFBox {#v-pdfbox}
cosa: Legge e crea.
cerca: pdfbox

```java
import java.io.File;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.text.PDFTextStripper;

try (PDDocument d = Loader.loadPDF(new File("rubrica.pdf"))) {
    System.out.println(d.getNumberOfPages() + " " + new PDFTextStripper().getText(d).lines().findFirst().get());
}
try (PDDocument n = new PDDocument()) {
    n.addPage(new PDPage());
    n.save("n.pdf");
}
System.out.println(new File("n.pdf").length() > 100);
```
