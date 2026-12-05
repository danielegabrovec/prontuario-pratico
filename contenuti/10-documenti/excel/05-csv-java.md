---
argomento: csv-java
titolo: CSV in Java (Apache Commons CSV)
intro: Commons CSV legge e scrive CSV con `CSVFormat`, `CSVParser` e `CSVPrinter`. Serve il jar `commons-csv` nel classpath (Maven: `org.apache.commons:commons-csv`).
---

## Leggere un CSV con intestazione {#java-csv-leggi}
sintassi: CSVFormat.DEFAULT.builder().setHeader().setSkipHeaderRecord(true).get().parse(lettore)
cosa: `setHeader()` senza argomenti legge i nomi delle colonne dalla prima riga e `setSkipHeaderRecord(true)` la esclude dai dati. Ogni `CSVRecord` si legge per nome con `get("colonna")`.
cerca: commons-csv CSVFormat CSVParser CSVRecord setHeader setSkipHeaderRecord leggere csv intestazione
concetto: foglio.csv-leggi-record
livello: base
vedi: excel.java-csv-excel-leggi

Il builder `build()` è deprecato nelle versioni recenti: si usa `get()`.

```java
import java.io.FileReader;
import java.nio.charset.StandardCharsets;
import org.apache.commons.csv.*;

var formato = CSVFormat.DEFAULT.builder().setHeader().setSkipHeaderRecord(true).get();
try (var lettore = new FileReader("rubrica.csv", StandardCharsets.UTF_8);
     var parser = formato.parse(lettore)) {
    var righe = parser.getRecords();
    System.out.println(righe.size() + " " + righe.get(0).get("nome") + " " + righe.get(7).get("citta"));
}
```

```uscita
8 Anna Roma
```

## Leggere un CSV di Excel italiano {#java-csv-excel-leggi}
sintassi: CSVFormat.DEFAULT.builder().setDelimiter(';') · lettore.mark(1) / reset()
cosa: `setDelimiter(';')` imposta il separatore. Il BOM resta nel primo nome di colonna: lo si salta leggendo il primo carattere e tornando indietro se non è `0xFEFF`.
cerca: commons-csv setDelimiter punto e virgola bom excel italiano utf-8 BOMInputStream primo carattere
concetto: foglio.csv-excel-leggi
livello: base
vedi: excel.trappole-bom

In alternativa `BOMInputStream` di commons-io toglie il BOM da uno stream.

```java
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import org.apache.commons.csv.*;

var formato = CSVFormat.DEFAULT.builder().setDelimiter(';').setHeader().setSkipHeaderRecord(true).get();
try (BufferedReader lettore = Files.newBufferedReader(Path.of("rubrica-excel.csv"), StandardCharsets.UTF_8)) {
    lettore.mark(1);
    if (lettore.read() != 0xFEFF) lettore.reset();
    var righe = formato.parse(lettore).getRecords();
    System.out.println(righe.size() + " " + righe.get(0).get("id") + " " + righe.get(0).get("nato"));
}
```

```uscita
8 1 12/05/1990
```

## Convertire i campi in numeri e date {#java-csv-tipi}
sintassi: Integer.parseInt(riga.get("id")) · LocalDate.parse(riga.get("nato"))
cosa: `CSVRecord` restituisce sempre `String`. Converti con `Integer.parseInt`, `LocalDate.parse` e così via, dopo aver controllato che il campo non sia vuoto.
cerca: commons-csv conversione tipi Integer.parseInt LocalDate parse campo vuoto isBlank record
concetto: foglio.csv-tipi
livello: medio

```java
import java.io.FileReader;
import java.time.LocalDate;
import org.apache.commons.csv.*;

var formato = CSVFormat.DEFAULT.builder().setHeader().setSkipHeaderRecord(true).get();
try (var parser = formato.parse(new FileReader("rubrica.csv"))) {
    for (CSVRecord riga : parser) {
        if (riga.get("nato").isBlank()) continue;
        var nato = LocalDate.parse(riga.get("nato"));
        if (Integer.parseInt(riga.get("id")) <= 2) System.out.println(riga.get("nome") + " " + nato.getYear());
    }
}
```

```uscita
Anna 1990
Marco 1985
```

## Trattare i campi vuoti come null {#java-csv-null}
sintassi: CSVFormat.DEFAULT.builder().setNullString("")
cosa: Con `setNullString("")` i campi vuoti diventano `null` invece di stringhe vuote, così distingui il dato mancante dal testo vuoto.
cerca: commons-csv setNullString null campo vuoto mancante stringa vuota dato mancante
livello: medio

Il testo di `setNullString` vale anche in scrittura: un `null` viene scritto con quel testo.

```java
import java.io.FileReader;
import org.apache.commons.csv.*;

var formato = CSVFormat.DEFAULT.builder().setHeader().setSkipHeaderRecord(true).setNullString("").get();
try (var parser = formato.parse(new FileReader("rubrica.csv"))) {
    for (CSVRecord riga : parser)
        if (riga.get("email") == null) System.out.println(riga.get("nome") + " non ha email");
}
```

```uscita
Davide non ha email
```

## Filtrare le righe con uno stream {#java-csv-stream}
sintassi: parser.stream().filter(…).map(…)
cosa: `CSVParser.stream()` restituisce uno `Stream<CSVRecord>`: filtri, trasformi e raccogli le righe come con qualsiasi altro stream. Chiudi il parser alla fine.
cerca: commons-csv stream filter map collect Stream CSVRecord filtrare righe lambda
concetto: foglio.csv-leggi-record
livello: medio

```java
import java.io.FileReader;
import java.util.stream.Collectors;
import org.apache.commons.csv.*;

var formato = CSVFormat.DEFAULT.builder().setHeader().setSkipHeaderRecord(true).get();
try (var parser = formato.parse(new FileReader("rubrica.csv"))) {
    var nomi = parser.stream()
        .filter(r -> r.get("preferito").equals("vero"))
        .map(r -> r.get("nome"))
        .collect(Collectors.toList());
    System.out.println(nomi);
}
```

```uscita
[Anna, Giulia, Paolo]
```

## Scrivere un CSV con CSVPrinter {#java-csv-scrivi}
sintassi: new CSVPrinter(scrittore, formato).printRecord(valori…)
cosa: `printRecord` scrive una riga mettendo le virgolette dove servono. Con `setHeader("a", "b")` il printer scrive l’intestazione alla creazione. Il separatore di riga predefinito è CRLF.
cerca: commons-csv CSVPrinter printRecord printRecords scrivere csv setHeader setRecordSeparator
concetto: foglio.csv-scrivi
livello: base
vedi: excel.java-csv-excel-scrivi

```java
import java.io.FileWriter;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import org.apache.commons.csv.*;

var formato = CSVFormat.DEFAULT.builder().setHeader("nome", "nota").setRecordSeparator("\n").get();
try (var csv = new CSVPrinter(new FileWriter("note.csv", StandardCharsets.UTF_8), formato)) {
    csv.printRecord("Anna", "dice \"ciao\", poi esce");
    csv.printRecord("Marco", "ok");
}
System.out.print(Files.readString(Path.of("note.csv")));
```

```uscita
nome,nota
Anna,"dice ""ciao"", poi esce"
Marco,ok
```

## Scrivere un CSV per Excel italiano {#java-csv-excel-scrivi}
sintassi: scrittore.write(0xFEFF) · CSVFormat.DEFAULT.builder().setDelimiter(';')
cosa: Il BOM si scrive come primo carattere, `0xFEFF`, prima di creare il `CSVPrinter`; il punto e virgola è il separatore che Excel italiano si aspetta.
cerca: commons-csv bom excel italiano scrivere write 0xFEFF setDelimiter punto e virgola FileWriter
concetto: foglio.csv-excel-scrivi
livello: base
vedi: excel.trappole-bom

```java
import java.io.FileWriter;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.HexFormat;
import org.apache.commons.csv.*;

try (var scrittore = new FileWriter("prezzi.csv", StandardCharsets.UTF_8)) {
    scrittore.write(0xFEFF);
    try (var csv = new CSVPrinter(scrittore, CSVFormat.DEFAULT.builder().setDelimiter(';').get())) {
        csv.printRecord("Caffè", "1,20");
    }
}
System.out.println(HexFormat.of().formatHex(Files.readAllBytes(Path.of("prezzi.csv")), 0, 3));
```

```uscita
efbbbf
```

## Leggere un CSV semplice senza librerie {#java-csv-a-mano}
sintassi: Files.readAllLines(percorso).stream().skip(1).map(r -> r.split(","))
cosa: Per file senza virgolette né a capo nei campi puoi usare `readAllLines` e `split`. Con campi tra virgolette `split` sbaglia: usa Commons CSV.
cerca: csv a mano split readAllLines Files senza libreria stream righe semplice
concetto: foglio.csv-leggi
livello: base

```java
import java.nio.file.*;

var righe = Files.readAllLines(Path.of("rubrica.csv")).stream().skip(1).map(r -> r.split(",")).toList();
System.out.println(righe.size() + " " + righe.get(0)[1] + " " + righe.get(0)[5]);
```

```uscita
8 Anna Roma
```
