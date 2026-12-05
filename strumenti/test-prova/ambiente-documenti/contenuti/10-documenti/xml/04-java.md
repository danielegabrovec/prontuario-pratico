---
argomento: 04-java
titolo: Prova 04-java
---

## DOM XPath Jackson {#v-xml}
cosa: XML.
cerca: xml

```java
import java.io.File;
import javax.xml.parsers.DocumentBuilderFactory;
import javax.xml.xpath.XPathFactory;
import com.fasterxml.jackson.dataformat.xml.XmlMapper;

var doc = DocumentBuilderFactory.newInstance().newDocumentBuilder().parse(new File("rubrica.xml"));
System.out.println(XPathFactory.newInstance().newXPath().evaluate("count(//contatto)", doc));
System.out.println(new XmlMapper().readTree(new File("rubrica.xml")).get("gruppi").get("gruppo").size());
```
