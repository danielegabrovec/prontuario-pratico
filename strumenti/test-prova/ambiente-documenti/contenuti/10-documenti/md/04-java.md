---
argomento: 04-java
titolo: Prova 04-java
---

## commonmark jsoup {#v-md}
cosa: Markdown e HTML.
cerca: commonmark

```java
import java.io.File;
import org.commonmark.parser.Parser;
import org.commonmark.renderer.html.HtmlRenderer;
import org.jsoup.Jsoup;

var doc = Parser.builder().build().parse("# Ciao");
System.out.println(HtmlRenderer.builder().build().render(doc).trim());
System.out.println(Jsoup.parse(new File("pagina.html")).select("#contatti tbody tr").size());
```
