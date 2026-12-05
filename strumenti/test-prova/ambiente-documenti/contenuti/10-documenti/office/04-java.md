---
argomento: 04-java
titolo: Prova 04-java
---

## POI XWPF {#v-xwpf}
cosa: Word.
cerca: xwpf

```java
import java.io.*;
import org.apache.poi.xwpf.usermodel.*;

try (XWPFDocument d = new XWPFDocument(new FileInputStream("rubrica.docx"))) {
    System.out.println(d.getParagraphs().get(0).getText() + " " + d.getTables().size());
}
```
