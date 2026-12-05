---
argomento: 04-java
titolo: Prova 04-java
---

## POI e commons-csv {#v-poi}
cosa: Excel e CSV.
cerca: poi

```java
import java.io.*;
import org.apache.commons.csv.*;
import org.apache.poi.ss.usermodel.*;

try (Workbook wb = WorkbookFactory.create(new File("rubrica.xlsx"))) {
    System.out.println(wb.getNumberOfSheets() + " " + wb.getSheet("Contatti").getRow(1).getCell(1).getStringCellValue());
}
try (Reader r = new FileReader("rubrica.csv")) {
    int n = 0;
    for (CSVRecord rec : CSVFormat.DEFAULT.builder().setHeader().setSkipHeaderRecord(true).get().parse(r)) n++;
    System.out.println(n);
}
```
