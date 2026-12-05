---
argomento: java-zip-gzip
titolo: Java: ZIP, gzip e TAR
intro: `java.util.zip` (ZIP, gzip, Deflater) è nella libreria standard. Per il formato TAR serve Apache Commons Compress (`org.apache.commons:commons-compress`).
---

## Creare un archivio ZIP {#java-zip-crea}
sintassi: new ZipOutputStream(flusso) · putNextEntry(new ZipEntry(nome)) · write(byte) · closeEntry()
cosa: Per ogni voce apri una `ZipEntry` con il nome interno, scrivi i byte e chiudila. `ZipOutputStream` comprime con deflate. Il nome usa `/` come separatore.
cerca: java ZipOutputStream ZipEntry putNextEntry closeEntry creare zip comprimere nome interno java.util.zip
concetto: archivio.zip-crea
livello: base
vedi: archivi.py-zip-crea, archivi.js-zip-crea, archivi.cs-zip-crea, archivi.rust-zip-crea, archivi.go-zip-crea

Se aggiungi due voci con lo stesso nome ottieni `ZipException: duplicate entry`. Con `setLevel(9)` cambi il livello; con `STORED` devi indicare prima misura e CRC di ogni voce.

```java
import java.io.FileOutputStream;
import java.util.zip.ZipEntry;
import java.util.zip.ZipFile;
import java.util.zip.ZipOutputStream;

try (var zip = new ZipOutputStream(new FileOutputStream("copia.zip"))) {
    for (var nome : new String[] {"dati/rubrica.csv", "leggimi.txt"}) {
        zip.putNextEntry(new ZipEntry(nome));
        zip.write(("contenuto di " + nome).getBytes());
        zip.closeEntry();
    }
}
System.out.println(new ZipFile("copia.zip").size());
```

```uscita
2
```

## Comprimere un’intera cartella {#java-zip-cartella}
sintassi: Files.walk(cartella) · base.relativize(file)
cosa: `Files.walk` scorre la cartella in modo ricorsivo. Per ogni file regolare crea una voce con il percorso relativo, scritto con `/`, e copia il contenuto con `Files.copy`.
cerca: java Files.walk relativize comprimere cartella ricorsiva zip directory intera ZipOutputStream Files.copy
concetto: archivio.zip-cartella
livello: medio
vedi: archivi.py-zip-cartella, archivi.js-zip-cartella, archivi.cs-zip-cartella, archivi.go-zip-cartella, archivi.rust-zip-cartella

Su Windows `relativize` usa `\`: converti con `.toString().replace('\\', '/')`.

```java
import java.io.FileOutputStream;
import java.nio.file.*;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

var base = Path.of("progetto");
Files.createDirectories(base.resolve("src"));
Files.writeString(base.resolve("src/Main.java"), "class Main {}");
try (var zip = new ZipOutputStream(new FileOutputStream("progetto.zip")); var file = Files.walk(base)) {
    for (var f : file.filter(Files::isRegularFile).toList()) {
        zip.putNextEntry(new ZipEntry(base.relativize(f).toString().replace('\\', '/')));
        Files.copy(f, zip);
    }
}
System.out.println(new java.util.zip.ZipFile("progetto.zip").size());
```

```uscita
1
```

## Elencare le voci con le misure {#java-zip-elenca}
sintassi: new ZipFile(nome).entries() · voce.getName() · voce.getSize() · voce.getCompressedSize()
cosa: `ZipFile` legge l’indice dell’archivio e dà un `ZipEntry` per voce con nome, misura originale e compressa, CRC e data. Con `stream()` puoi usare le operazioni sugli stream.
cerca: java ZipFile entries ZipEntry getName getSize getCompressedSize getCrc elencare contenuto zip stream
concetto: archivio.zip-elenca
livello: base
vedi: archivi.py-zip-elenca, archivi.js-zip-elenca, archivi.cs-zip-elenca, archivi.rust-zip-elenca, archivi.go-zip-elenca

Con `ZipInputStream` (lettura sequenziale) `getSize()` può valere `-1`: la misura non è ancora nota.

```java
import java.util.zip.ZipFile;

try (var zip = new ZipFile("archivio.zip")) {
    zip.stream().forEach(voce ->
        System.out.println(voce.getName() + " " + voce.getSize() + " " + voce.getCompressedSize()));
}
```

```uscita
dati/ 0 0
immagini/ 0 0
leggimi.txt 90 79
dati/rubrica.csv 623 315
dati/nota.txt 43 43
immagini/logo.png 3582 3496
```

## Leggere una voce senza estrarla {#java-zip-leggi}
sintassi: zip.getInputStream(zip.getEntry(nome))
cosa: `getEntry` restituisce la voce (o `null` se manca); `getInputStream` dà lo stream per leggerla, per esempio con `readAllBytes`.
cerca: java ZipFile getEntry getInputStream readAllBytes leggere file dentro zip senza estrarre
concetto: archivio.zip-leggi
livello: base
vedi: archivi.py-zip-leggi, archivi.js-zip-leggi, archivi.cs-zip-leggi, archivi.rust-zip-leggi, archivi.go-zip-leggi

Controlla il `null` di `getEntry`: passarlo a `getInputStream` darebbe una `NullPointerException`.

```java
import java.nio.charset.StandardCharsets;
import java.util.zip.ZipFile;

try (var zip = new ZipFile("archivio.zip")) {
    var voce = zip.getEntry("dati/nota.txt");
    var testo = new String(zip.getInputStream(voce).readAllBytes(), StandardCharsets.UTF_8);
    System.out.println(testo.strip());
    System.out.println(zip.getEntry("manca.txt"));
}
```

```uscita
Tre gruppi, otto contatti, sette chiamate.
null
```

## Estrarre uno ZIP controllando i percorsi {#java-zip-estrai}
sintassi: destinazione.resolve(nome).normalize().startsWith(destinazione)
cosa: Java non estrae da solo: scrivi tu ogni voce. Prima risolvi il percorso e controlla che, normalizzato, resti dentro la cartella di destinazione; altrimenti una voce `../x` esce (zip slip).
cerca: java zip slip estrarre decomprimere zip ZipInputStream normalize startsWith resolve path traversal
concetto: archivio.zip-estrai
livello: medio
vedi: archivi.py-zip-estrai, archivi.js-zip-estrai, archivi.cs-zip-estrai, archivi.rust-zip-estrai, archivi.go-zip-estrai

Usa sempre `normalize()` prima del confronto: senza, `fuori/../x` supera il controllo di `startsWith`.

```java
import java.io.FileInputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.zip.ZipInputStream;

var base = Path.of("fuori").toAbsolutePath().normalize();
try (var zip = new ZipInputStream(new FileInputStream("archivio.zip"))) {
    for (var voce = zip.getNextEntry(); voce != null; voce = zip.getNextEntry()) {
        var destinazione = base.resolve(voce.getName()).normalize();
        if (!destinazione.startsWith(base)) throw new SecurityException("voce non valida: " + voce.getName());
        if (voce.isDirectory()) Files.createDirectories(destinazione);
        else { Files.createDirectories(destinazione.getParent()); Files.copy(zip, destinazione); }
    }
}
System.out.println(Files.readAllLines(base.resolve("leggimi.txt")).get(0));
```

```uscita
Archivio di prova del Prontuario Pratico.
```

## Creare e leggere uno ZIP in memoria {#java-zip-memoria}
sintassi: new ZipOutputStream(new ByteArrayOutputStream()) · new ZipInputStream(new ByteArrayInputStream(byte))
cosa: Gli stream di Java si possono impilare su qualunque flusso: con `ByteArrayOutputStream` ottieni i byte dello ZIP in memoria, e con `ZipInputStream` li rileggi voce dopo voce.
cerca: java ZipOutputStream ByteArrayOutputStream ZipInputStream ByteArrayInputStream memoria in memory zip byte array risposta
concetto: archivio.zip-memoria
livello: medio
vedi: archivi.py-zip-memoria, archivi.js-zip-memoria, archivi.cs-zip-memoria, archivi.go-zip-memoria

Chiudi lo `ZipOutputStream` (con `try`) prima di leggere i byte: la chiusura scrive l’indice finale.

```java
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;
import java.util.zip.ZipOutputStream;

var memoria = new ByteArrayOutputStream();
try (var zip = new ZipOutputStream(memoria)) {
    zip.putNextEntry(new ZipEntry("nota.txt"));
    zip.write("Tre gruppi.".getBytes());
}
try (var lettura = new ZipInputStream(new ByteArrayInputStream(memoria.toByteArray()))) {
    System.out.println(lettura.getNextEntry().getName() + " " + new String(lettura.readAllBytes()));
}
```

```uscita
nota.txt Tre gruppi.
```

## Modificare uno ZIP come fosse una cartella {#java-zip-fs}
sintassi: FileSystems.newFileSystem(percorso_zip) · Files.copy(file, fs.getPath(nome))
cosa: Un ZIP si apre come file system virtuale: con `Files.copy`, `Files.writeString` e `Files.delete` aggiungi, riscrivi o togli voci con le stesse API che usi per i file normali.
cerca: java FileSystems newFileSystem zip file system Files.copy Files.delete modificare aggiungere sostituire voce
concetto: archivio.zip-aggiungi
livello: avanzato
vedi: archivi.py-zip-aggiungi, archivi.cs-zip-aggiungi, archivi.js-zip-aggiungi, archivi.rust-zip-aggiungi, archivi.go-zip-aggiungi

Le modifiche vengono scritte alla chiusura del file system: usa `try`.

```java
import java.nio.file.FileSystems;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;

Files.copy(Path.of("archivio.zip"), Path.of("copia.zip"), StandardCopyOption.REPLACE_EXISTING);
try (var fs = FileSystems.newFileSystem(Path.of("copia.zip"))) {
    Files.writeString(fs.getPath("dati/nuovo.txt"), "aggiunto dopo");
    Files.delete(fs.getPath("leggimi.txt"));
}
try (var fs = FileSystems.newFileSystem(Path.of("copia.zip")); var file = Files.walk(fs.getPath("/"))) {
    System.out.println(file.filter(Files::isRegularFile).count());
}
```

```uscita
4
```

## Comprimere e decomprimere con gzip {#java-gzip}
sintassi: new GZIPOutputStream(flusso) · new GZIPInputStream(flusso) · transferTo(destinazione)
cosa: `GZIPOutputStream` e `GZIPInputStream` avvolgono un altro flusso. Con `transferTo` il file passa a blocchi, senza caricarlo tutto in memoria.
cerca: java GZIPOutputStream GZIPInputStream gzip comprimere decomprimere file transferTo stream java.util.zip gz
concetto: file.comprimi
livello: base
vedi: archivi.py-gzip-flusso, archivi.js-gzip-flusso, archivi.cs-gzip, archivi.go-gzip, archivi.rust-gzip

Con lo stesso schema, `DeflaterOutputStream` produce il deflate puro e `Deflater` lavora sui byte.

```java
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.zip.GZIPInputStream;
import java.util.zip.GZIPOutputStream;

Files.writeString(Path.of("registro.log"), "evento\n".repeat(10000));
try (var in = new FileInputStream("registro.log"); var out = new GZIPOutputStream(new FileOutputStream("registro.log.gz"))) {
    in.transferTo(out);
}
try (var in = new GZIPInputStream(new FileInputStream("registro.log.gz"))) {
    System.out.println(in.readAllBytes().length);
}
```

```uscita
70000
```

## Creare un archivio tar.gz {#java-tar-crea}
sintassi: new TarArchiveOutputStream(new GzipCompressorOutputStream(flusso)) · putArchiveEntry · closeArchiveEntry
cosa: Commons Compress scrive i TAR: per ogni file crei una `TarArchiveEntry` con nome e misura, scrivi i byte e chiudi la voce. Avvolgi il flusso in `GzipCompressorOutputStream` per ottenere un `.tar.gz`.
cerca: java commons-compress TarArchiveOutputStream TarArchiveEntry GzipCompressorOutputStream tar gz creare archivio tgz
concetto: archivio.tar-crea
livello: medio
vedi: archivi.py-tar-crea, archivi.cs-tar-crea, archivi.rust-tar-crea, archivi.go-tar-crea, archivi.java-tar-elenca

La misura va indicata prima di scrivere: `new TarArchiveEntry(nome)` con `setSize(byte.length)`.

```java
import java.io.FileOutputStream;
import org.apache.commons.compress.archivers.tar.TarArchiveEntry;
import org.apache.commons.compress.archivers.tar.TarArchiveOutputStream;
import org.apache.commons.compress.compressors.gzip.GzipCompressorOutputStream;

var dati = "Tre gruppi.".getBytes();
try (var tar = new TarArchiveOutputStream(new GzipCompressorOutputStream(new FileOutputStream("nota.tar.gz")))) {
    var voce = new TarArchiveEntry("note/gruppi.txt");
    voce.setSize(dati.length);
    tar.putArchiveEntry(voce);
    tar.write(dati);
    tar.closeArchiveEntry();
}
System.out.println(new java.io.File("nota.tar.gz").length() > 0);
```

```uscita
true
```

## Elencare ed estrarre un tar.gz {#java-tar-elenca}
sintassi: new TarArchiveInputStream(new GzipCompressorInputStream(flusso)) · getNextEntry()
cosa: `getNextEntry()` passa alla voce successiva e dà `null` alla fine; dopo averla ottenuta leggi i byte dallo stesso flusso. Prima di scrivere su disco controlla il nome come per lo ZIP.
cerca: java commons-compress TarArchiveInputStream getNextEntry GzipCompressorInputStream elencare estrarre tar gz voci
concetto: archivio.tar-elenca
livello: medio
vedi: archivi.py-tar-elenca, archivi.cs-tar-elenca, archivi.rust-tar-elenca, archivi.go-tar-elenca, archivi.java-zip-estrai

Le voci di tipo `isDirectory()` non hanno contenuto; con `isSymbolicLink()` rifiuta i collegamenti prima di estrarre.

```java
import java.io.FileInputStream;
import org.apache.commons.compress.archivers.tar.TarArchiveInputStream;
import org.apache.commons.compress.compressors.gzip.GzipCompressorInputStream;

try (var tar = new TarArchiveInputStream(new GzipCompressorInputStream(new FileInputStream("archivio.tar.gz")))) {
    for (var voce = tar.getNextEntry(); voce != null; voce = tar.getNextEntry()) {
        System.out.println(voce.getName() + " " + voce.getSize() + " " + voce.isDirectory());
    }
}
```

```uscita
dati/ 0 true
immagini/ 0 true
leggimi.txt 90 false
dati/rubrica.csv 623 false
dati/nota.txt 43 false
immagini/logo.png 3582 false
```
