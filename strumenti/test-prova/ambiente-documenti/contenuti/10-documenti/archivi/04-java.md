---
argomento: 04-java
titolo: Prova 04-java
---

## java.util.zip {#v-zip}
cosa: Zip.
cerca: zip

```java
import java.util.zip.ZipFile;

try (var z = new ZipFile("archivio.zip")) {
    System.out.println(z.size());
}
```
