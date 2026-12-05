---
argomento: file
titolo: File e cartelle
intro: Leggere, scrivere, copiare, cercare e cancellare file e cartelle con java.nio.file.
---

## Comporre un percorso con Path.of {#nio-percorso}
sintassi: Path.of("cartella", "file.txt")
cosa: `Path.of` costruisce un percorso unendo le parti col separatore del sistema; `resolve` ne aggiunge altre.
cerca: Path percorso unire separatore getFileName getParent resolve getNameCount
concetto: percorso.unisci
livello: base
vedi: java.nio-leggi, java.nio-esiste

Non incollare i percorsi con `+` e `/`: su Windows il separatore è `\`.

```java
import java.nio.file.Path;

Path percorso = Path.of("dati", "rubrica", "contatti.txt");
System.out.println(percorso.getFileName());
System.out.println(percorso.getParent().getFileName());
System.out.println(percorso.getNameCount());
System.out.println(Path.of("dati").resolve("nota.txt").getFileName());
```

```uscita
contatti.txt
rubrica
3
nota.txt
```

## Leggere un file di testo intero {#nio-leggi}
sintassi: Files.readString(percorso)
cosa: Legge tutto il file come `String`, in UTF-8; adatto a file piccoli perché li carica in memoria.
cerca: readString leggere file testo intero UTF-8 Files contenuto
concetto: file.leggi-tutto
livello: base
vedi: java.nio-leggi-righe, java.nio-scrivi

Se il file non esiste lancia `NoSuchFileException`, una `IOException`.

```java
import java.nio.file.Files;
import java.nio.file.Path;

Path file = Path.of("nota.txt");
Files.writeString(file, "Chiamare Anna\nScrivere a Marco\n");
String testo = Files.readString(file);
System.out.print(testo);
System.out.println(testo.length());
```

```uscita
Chiamare Anna
Scrivere a Marco
31
```

## Leggere un file come lista di righe {#nio-leggi-righe}
sintassi: Files.readAllLines(percorso)
cosa: Restituisce una `List<String>` con una riga per elemento, senza i terminatori di riga.
cerca: readAllLines righe lista leggere file riga per riga List
concetto: file.leggi-righe
livello: base
vedi: java.nio-lines, java.nio-buffered-reader

```java
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

Path file = Path.of("contatti.txt");
Files.write(file, List.of("Anna Bianchi", "Marco Conti", "Giulia Amato"));
List<String> righe = Files.readAllLines(file);
System.out.println(righe.size() + " righe, la seconda: " + righe.get(1));
```

```uscita
3 righe, la seconda: Marco Conti
```

## Elaborare un file grande con Files.lines {#nio-lines}
sintassi: try (Stream<String> righe = Files.lines(percorso)) { … }
cosa: Restituisce le righe come `Stream` lette man mano; va chiuso, quindi mettilo in un `try` con risorse.
cerca: Files.lines stream righe file grande lazy filter map try-with-resources
concetto: file.leggi-righe
livello: medio
vedi: java.nio-leggi-righe, java.stream-filter

Dimenticare il `try` lascia il file aperto.

```java
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.stream.Stream;

Path file = Path.of("nomi.txt");
Files.writeString(file, "Anna\nMarco\nGiulia\nLuca\n");
try (Stream<String> righe = Files.lines(file)) {
    righe.filter(r -> r.length() > 4).map(String::toUpperCase).forEach(System.out::println);
}
```

```uscita
MARCO
GIULIA
```

## Leggere riga per riga con BufferedReader {#nio-buffered-reader}
sintassi: Files.newBufferedReader(percorso)
cosa: `readLine()` restituisce una riga alla volta e `null` alla fine: il modo classico per leggere senza caricare tutto.
cerca: BufferedReader readLine newBufferedReader leggere riga ciclo while null
concetto: file.leggi-righe
livello: medio
vedi: java.nio-lines, java.eccezione-risorse

```java
import java.io.BufferedReader;
import java.nio.file.Files;
import java.nio.file.Path;

Path file = Path.of("elenco.txt");
Files.writeString(file, "uno\ndue\ntre\n");
try (BufferedReader lettore = Files.newBufferedReader(file)) {
    String riga;
    int numero = 1;
    while ((riga = lettore.readLine()) != null) {
        System.out.println(numero++ + ": " + riga);
    }
}
```

```uscita
1: uno
2: due
3: tre
```

## Scrivere un file di testo {#nio-scrivi}
sintassi: Files.writeString(percorso, testo)
cosa: Crea il file, o lo sovrascrive del tutto, con il testo in UTF-8.
cerca: writeString scrivere salvare file sovrascrivere creare Files.write
concetto: file.scrivi
livello: base
vedi: java.nio-aggiungi, java.nio-leggi

Se la cartella di destinazione non esiste lancia `NoSuchFileException`: creala prima.

```java
import java.nio.file.Files;
import java.nio.file.Path;

Path file = Path.of("saluto.txt");
Files.writeString(file, "Ciao");
Files.writeString(file, "Buongiorno");
System.out.println(Files.readString(file));
```

```uscita
Buongiorno
```

## Aggiungere in fondo a un file {#nio-aggiungi}
sintassi: Files.writeString(percorso, testo, CREATE, APPEND)
cosa: Con `StandardOpenOption.APPEND` il testo va in coda invece di sostituire il contenuto; `CREATE` crea il file se manca.
cerca: append aggiungere in coda StandardOpenOption CREATE log diario scrivere
concetto: file.aggiungi
livello: base
vedi: java.nio-scrivi

Senza `CREATE` insieme ad `APPEND`, su un file che non esiste ottieni `NoSuchFileException`.

```java
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;

Path file = Path.of("diario.txt");
Files.writeString(file, "lunedì\n");
Files.writeString(file, "martedì\n", StandardOpenOption.CREATE, StandardOpenOption.APPEND);
System.out.print(Files.readString(file));
```

```uscita
lunedì
martedì
```

## Verificare se un file esiste {#nio-esiste}
sintassi: Files.exists(percorso)
cosa: `exists` risponde se il percorso esiste; `isRegularFile` e `isDirectory` dicono che cosa è.
cerca: exists notExists isRegularFile isDirectory controllare esistenza file cartella
concetto: file.esiste
livello: base
vedi: java.nio-elimina

Tra il controllo e l’uso un altro programma può cambiare le cose: per operazioni critiche gestisci l’eccezione.

```java
import java.nio.file.Files;
import java.nio.file.Path;

Path file = Path.of("manca.txt");
System.out.println(Files.exists(file));
Files.createFile(file);
System.out.println(Files.exists(file) + " " + Files.isRegularFile(file) + " " + Files.isDirectory(file));
```

```uscita
false
true true false
```

## Leggere la dimensione di un file {#nio-dimensione}
sintassi: Files.size(percorso)
cosa: Restituisce la dimensione in byte come `long`.
cerca: size dimensione byte lunghezza file peso
concetto: file.dimensione
livello: base

Per un testo con accenti i byte sono più dei caratteri: in UTF-8 una `è` pesa due byte.

```java
import java.nio.file.Files;
import java.nio.file.Path;

Path file = Path.of("nome.txt");
Files.writeString(file, "Anna Bianchi");
System.out.println(Files.size(file) + " byte");
```

```uscita
12 byte
```

## Creare una cartella {#nio-crea-cartella}
sintassi: Files.createDirectory(percorso)
cosa: Crea una cartella; il padre deve esistere e la cartella no, altrimenti lancia un’eccezione.
cerca: createDirectory mkdir creare cartella directory FileAlreadyExistsException
concetto: cartella.crea
livello: base
vedi: java.nio-crea-annidata

```java
import java.nio.file.FileAlreadyExistsException;
import java.nio.file.Files;
import java.nio.file.Path;

Path cartella = Path.of("archivio");
Files.createDirectory(cartella);
try {
    Files.createDirectory(cartella);
} catch (FileAlreadyExistsException e) {
    System.out.println("esiste già: " + e.getMessage());
}
```

```uscita
esiste già: archivio
```

## Creare cartelle annidate {#nio-crea-annidata}
sintassi: Files.createDirectories(percorso)
cosa: Crea anche le cartelle intermedie mancanti e non lancia errori se esistono già.
cerca: createDirectories mkdir -p cartelle annidate intermedie percorso completo
concetto: cartella.crea-annidata
livello: base
vedi: java.nio-crea-cartella

```java
import java.nio.file.Files;
import java.nio.file.Path;

Path profonda = Path.of("archivio", "2026", "marzo");
Files.createDirectories(profonda);
Files.createDirectories(profonda);
System.out.println(Files.isDirectory(profonda));
```

```uscita
true
```

## Elencare il contenuto di una cartella {#nio-elenca}
sintassi: try (Stream<Path> voci = Files.list(cartella)) { … }
cosa: Restituisce i file e le sottocartelle direttamente contenuti, senza scendere oltre; va chiuso come uno stream di file.
cerca: Files.list elencare directory ls contenuto cartella stream Path
concetto: cartella.elenca
livello: base
vedi: java.nio-visita

L’ordine non è garantito: ordina con `sorted()` se ti serve.

```java
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.stream.Stream;

Files.createDirectory(Path.of("foto"));
Files.createFile(Path.of("foto", "a.jpg"));
Files.createFile(Path.of("foto", "b.png"));
try (Stream<Path> voci = Files.list(Path.of("foto"))) {
    voci.map(p -> p.getFileName().toString()).sorted().forEach(System.out::println);
}
```

```uscita
a.jpg
b.png
```

## Visitare tutte le sottocartelle {#nio-visita}
sintassi: try (Stream<Path> tutti = Files.walk(radice)) { … }
cosa: `Files.walk` scende ricorsivamente e restituisce ogni file e cartella, compresa la radice.
cerca: Files.walk ricorsivo sottocartelle visita albero find tutti i file
concetto: cartella.visita
livello: medio
vedi: java.nio-elenca, java.nio-elimina-cartella

Come `list`, va chiuso: usa il `try` con risorse.

```java
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.stream.Stream;

Files.createDirectories(Path.of("progetto", "src"));
Files.writeString(Path.of("progetto", "leggimi.txt"), "x");
Files.writeString(Path.of("progetto", "src", "main.txt"), "y");
try (Stream<Path> tutti = Files.walk(Path.of("progetto"))) {
    tutti.filter(Files::isRegularFile).map(p -> p.getFileName().toString())
        .sorted().forEach(System.out::println);
}
```

```uscita
leggimi.txt
main.txt
```

## Cercare file con un modello glob {#nio-glob}
sintassi: Files.newDirectoryStream(cartella, "*.txt")
cosa: Restituisce solo i file il cui nome rispetta il modello glob, come `*.txt` o `foto-??.jpg`.
cerca: glob DirectoryStream newDirectoryStream filtro estensione pattern *.txt cercare file
concetto: cartella.cerca-modello
livello: medio
vedi: java.nio-elenca

```java
import java.nio.file.*;
import java.util.*;

Path cartella = Path.of("doc");
Files.createDirectory(cartella);
for (String nome : List.of("a.txt", "b.md", "c.txt")) Files.createFile(cartella.resolve(nome));
List<String> nomi = new ArrayList<>();
try (DirectoryStream<Path> trovati = Files.newDirectoryStream(cartella, "*.txt")) {
    for (Path p : trovati) nomi.add(p.getFileName().toString());
}
Collections.sort(nomi);
System.out.println(nomi);
```

```uscita
[a.txt, c.txt]
```

## Copiare un file {#nio-copia}
sintassi: Files.copy(origine, destinazione, REPLACE_EXISTING)
cosa: Copia il file; se la destinazione esiste lancia un errore, a meno che indichi `StandardCopyOption.REPLACE_EXISTING`.
cerca: Files.copy copiare file REPLACE_EXISTING duplicare StandardCopyOption
concetto: file.copia
livello: base
vedi: java.nio-sposta

`copy` su una cartella crea solo la cartella vuota, non il contenuto.

```java
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;

Path origine = Path.of("origine.txt");
Path copia = Path.of("copia.txt");
Files.writeString(origine, "dati");
Files.copy(origine, copia, StandardCopyOption.REPLACE_EXISTING);
System.out.println(Files.readString(copia) + " " + Files.exists(origine));
```

```uscita
dati true
```

## Spostare o rinominare un file {#nio-sposta}
sintassi: Files.move(origine, destinazione)
cosa: Sposta il file in un’altra cartella o lo rinomina; l’originale sparisce.
cerca: Files.move rinominare spostare rename mv file
concetto: file.sposta
livello: base
vedi: java.nio-copia

Rinominare e spostare sono la stessa operazione: cambia solo il percorso di destinazione.

```java
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;

Path vecchio = Path.of("vecchio.txt");
Path nuovo = Path.of("nuovo.txt");
Files.writeString(vecchio, "dati");
Files.move(vecchio, nuovo, StandardCopyOption.REPLACE_EXISTING);
System.out.println(Files.exists(vecchio) + " " + Files.exists(nuovo));
```

```uscita
false true
```

## Eliminare un file {#nio-elimina}
sintassi: Files.deleteIfExists(percorso)
cosa: `delete` cancella il file e lancia un errore se manca; `deleteIfExists` restituisce `false` invece di lanciare.
cerca: Files.delete deleteIfExists cancellare rimuovere file NoSuchFileException
concetto: file.elimina
livello: base
vedi: java.nio-elimina-cartella

La cancellazione è definitiva: non passa dal cestino.

```java
import java.nio.file.Files;
import java.nio.file.Path;

Path file = Path.of("bozza.txt");
Files.writeString(file, "x");
Files.delete(file);
System.out.println(Files.exists(file));
System.out.println(Files.deleteIfExists(file));
```

```uscita
false
false
```

## Eliminare una cartella con il contenuto {#nio-elimina-cartella}
sintassi: Files.walk(radice).sorted(Comparator.reverseOrder())
cosa: `Files.delete` rifiuta le cartelle piene: visita l’albero e cancella i figli prima dei padri, con ordine inverso.
cerca: cancellare cartella ricorsivo rm -rf albero walk reverseOrder delete directory
concetto: cartella.elimina
livello: medio
vedi: java.nio-visita, java.nio-elimina

Controlla bene la radice prima di lanciarlo: non c’è modo di tornare indietro.

```java
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Comparator;
import java.util.stream.Stream;

Files.createDirectories(Path.of("tmp", "sotto"));
Files.writeString(Path.of("tmp", "sotto", "f.txt"), "x");
try (Stream<Path> tutti = Files.walk(Path.of("tmp"))) {
    for (Path p : tutti.sorted(Comparator.reverseOrder()).toList()) Files.delete(p);
}
System.out.println(Files.exists(Path.of("tmp")));
```

```uscita
false
```

## Creare un file temporaneo {#nio-temporaneo}
sintassi: Files.createTempFile(prefisso, suffisso)
cosa: Crea un file con nome unico nella cartella temporanea del sistema e restituisce il suo percorso.
cerca: createTempFile createTempDirectory temporaneo tmp file provvisorio
concetto: file.temporaneo
livello: medio
vedi: java.nio-elimina

Il file non si cancella da solo: eliminalo tu, oppure chiama `toFile().deleteOnExit()`.

```java
import java.nio.file.Files;
import java.nio.file.Path;

Path temp = Files.createTempFile("rubrica", ".txt");
Files.writeString(temp, "provvisorio");
System.out.println(Files.readString(temp));
System.out.println(temp.getFileName().toString().endsWith(".txt"));
Files.delete(temp);
```

```uscita
provvisorio
true
```

## Leggere e scrivere byte {#nio-binario}
sintassi: Files.readAllBytes(percorso)
cosa: `Files.write` scrive un array di byte e `Files.readAllBytes` lo rilegge: per immagini, archivi e dati non testuali.
cerca: readAllBytes write byte binario array file binario immagine
concetto: file.leggi-binario
livello: medio
vedi: java.nio-leggi

```java
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;

Path file = Path.of("dato.bin");
Files.write(file, new byte[] {72, 105, 33});
byte[] letti = Files.readAllBytes(file);
System.out.println(letti.length + " " + new String(letti, StandardCharsets.UTF_8));
```

```uscita
3 Hi!
```
