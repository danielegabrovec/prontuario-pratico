---
argomento: file
titolo: File e cartelle
intro: Leggere, scrivere, copiare, cercare e cancellare file e cartelle con java.nio.file.
---

## Unire le parti di un percorso {#nio-percorso}
sintassi: Path.of("cartella", "file.txt") · cartella.resolve("file.txt")
cosa: `Path.of` costruisce un percorso unendo le parti col separatore del sistema; `resolve` ne aggiunge altre a un percorso già fatto.
cerca: Path.of Paths.get percorso unire separatore resolve join concatenare cartella nome
concetto: percorso.unisci
livello: base
vedi: java.nio-percorso-scomponi, java.nio-leggi, java.nio-esiste

Non incollare i percorsi con `+` e `/`: su Windows il separatore è `\`. Se la parte aggiunta con `resolve` è un percorso assoluto, sostituisce tutto.

```java
import java.nio.file.Path;

Path percorso = Path.of("dati", "rubrica", "contatti.txt");
Path altro = Path.of("dati").resolve("2027").resolve("nota.txt");
System.out.println(percorso.toString().replace('\\', '/'));
System.out.println(altro.toString().replace('\\', '/'));
```

```uscita
dati/rubrica/contatti.txt
dati/2027/nota.txt
```

## Scomporre un percorso nelle parti {#nio-percorso-scomponi}
sintassi: p.getFileName() · p.getParent() · p.getRoot() · p.getNameCount()
cosa: I metodi di `Path` estraggono nome del file, cartella contenitrice e numero di parti, senza toccare il disco. `getParent` restituisce `null` se il percorso ha una sola parte.
cerca: getFileName getParent getRoot getNameCount subpath nome file cartella padre estensione dirname basename
concetto: percorso.scomponi
livello: base
vedi: java.nio-percorso, java.nio-estensione

Il nome senza estensione e l’estensione non hanno un metodo: si tagliano dal `getFileName()` come nella voce sull’estensione.

```java
import java.nio.file.Path;

Path percorso = Path.of("dati", "rubrica", "contatti.txt");
System.out.println(percorso.getFileName());
System.out.println(percorso.getParent().getFileName());
System.out.println(percorso.getNameCount());
System.out.println(percorso.getParent().getParent());
System.out.println(Path.of("solo.txt").getParent());
```

```uscita
contatti.txt
rubrica
3
dati
null
```

## Leggere un file intero {#nio-leggi}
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

## Leggere un file riga per riga {#nio-leggi-righe}
sintassi: Files.readAllLines(percorso)
cosa: Restituisce una `List<String>` con una riga per elemento, senza i terminatori di riga; carica tutto il file in memoria.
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

## Verificare se un percorso è una cartella {#nio-cartella-esiste}
sintassi: Files.isDirectory(percorso)
cosa: Restituisce `true` solo se il percorso esiste ed è una cartella; per un file normale o un percorso che non c’è restituisce `false`, senza lanciare errori.
cerca: isDirectory cartella esiste directory exists is_dir isRegularFile verificare tipo
concetto: cartella.esiste
livello: base
vedi: java.nio-esiste, java.nio-crea-cartella

`isRegularFile` fa il controllo opposto per i file normali. Entrambi seguono i collegamenti simbolici, a meno di passare `LinkOption.NOFOLLOW_LINKS`.

```java
import java.nio.file.Files;
import java.nio.file.Path;

Files.createDirectory(Path.of("dati"));
Files.writeString(Path.of("nota.txt"), "x");
for (String nome : new String[] {"dati", "nota.txt", "manca"}) {
    System.out.println(nome + " " + Files.isDirectory(Path.of(nome)));
}
```

```uscita
dati true
nota.txt false
manca false
```

## Conoscere la dimensione di un file {#nio-dimensione}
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

## Visitare anche le sottocartelle {#nio-visita}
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
cosa: Restituisce solo le voci il cui nome rispetta il modello glob, come `*.txt` o `foto-??.jpg`; non scende nelle sottocartelle.
cerca: glob DirectoryStream newDirectoryStream filtro estensione pattern *.txt cercare file PathMatcher
concetto: cartella.cerca-modello
livello: medio
vedi: java.nio-elenca, java.nio-find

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

Se la destinazione esiste già serve `REPLACE_EXISTING`, altrimenti lancia `FileAlreadyExistsException`. Rinominare e spostare sono la stessa operazione.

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

## Leggere e scrivere un file binario {#nio-binario}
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

## Creare un file solo se non esiste {#nio-crea-nuovo}
sintassi: Files.writeString(percorso, testo, StandardOpenOption.CREATE_NEW)
cosa: Con `CREATE_NEW` il file viene creato solo se non c’è già; altrimenti lancia `FileAlreadyExistsException`, così non sovrascrivi niente per errore.
cerca: CREATE_NEW createFile esclusivo non sovrascrivere FileAlreadyExistsException esiste già lock
concetto: file.crea-esclusivo
livello: medio
vedi: java.nio-scrivi, java.nio-esiste

Controllo e creazione sono un’unica operazione: è più sicuro di `Files.exists` seguito da `Files.createFile`.

```java
import java.nio.file.FileAlreadyExistsException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;

Path file = Path.of("unico.txt");
Files.writeString(file, "creato", StandardOpenOption.CREATE_NEW);
try {
    Files.writeString(file, "di nuovo", StandardOpenOption.CREATE_NEW);
} catch (FileAlreadyExistsException e) {
    System.out.println("esiste già: " + e.getMessage());
}
```

```uscita
esiste già: unico.txt
```

## Leggere e cambiare la data di modifica {#nio-data-modifica}
sintassi: Files.getLastModifiedTime(percorso) · Files.setLastModifiedTime(percorso, FileTime)
cosa: Legge l’istante dell’ultima modifica come `FileTime` (che si converte in `Instant`) e permette di cambiarlo.
cerca: getLastModifiedTime setLastModifiedTime FileTime Instant data modifica ultima modifica timestamp mtime
concetto: file.data-modifica
livello: base
vedi: java.nio-dimensione

Per ordinare i file dal più recente usa `Comparator.comparing` sul `FileTime`.

```java
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.attribute.FileTime;
import java.time.Instant;

Path file = Path.of("nota.txt");
Files.writeString(file, "x");
Files.setLastModifiedTime(file, FileTime.from(Instant.parse("2027-01-15T10:30:00Z")));
System.out.println(Files.getLastModifiedTime(file).toInstant());
```

```uscita
2027-01-15T10:30:00Z
```

## Rendere un file di sola lettura {#nio-sola-lettura}
sintassi: percorso.toFile().setReadOnly() · Files.isWritable(percorso)
cosa: Togliere il permesso di scrittura fa fallire ogni modifica con `AccessDeniedException`; per riscrivere il file restituisci il permesso con `setWritable(true)`.
cerca: setReadOnly setWritable isWritable AccessDeniedException sola lettura permessi proteggere readonly
concetto: file.sola-lettura
livello: base
vedi: java.nio-scrivi

Su sistemi Unix puoi anche usare `Files.setPosixFilePermissions`; `setReadOnly` funziona ovunque.

```java
import java.nio.file.AccessDeniedException;
import java.nio.file.Files;
import java.nio.file.Path;

Path file = Path.of("fisso.txt");
Files.writeString(file, "originale");
file.toFile().setReadOnly();
System.out.println(Files.isWritable(file));
try {
    Files.writeString(file, "modificato");
} catch (AccessDeniedException e) {
    System.out.println("sola lettura");
}
file.toFile().setWritable(true);
System.out.println(Files.readString(file));
```

```uscita
false
sola lettura
originale
```

## Scrivere un file in modo atomico {#nio-scrittura-atomica}
sintassi: Files.move(temporaneo, destinazione, StandardCopyOption.ATOMIC_MOVE)
cosa: Scrivi in un file temporaneo accanto alla destinazione e poi spostalo con `ATOMIC_MOVE`: chi legge vede sempre il file vecchio o quello nuovo, mai uno a metà.
cerca: ATOMIC_MOVE atomico scrittura sicura crash file corrotto sostituire temporaneo move
concetto: file.scrittura-atomica
livello: avanzato
vedi: java.nio-sposta, java.nio-temporaneo

Con `ATOMIC_MOVE` le altre opzioni sono ignorate; se il sistema non può farlo in modo atomico lancia `AtomicMoveNotSupportedException`. Origine e destinazione devono stare sullo stesso disco.

```java
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.List;

Path file = Path.of("config.txt");
Path temp = Path.of("config.txt.tmp");
for (String versione : List.of("versione 1", "versione 2")) {
    Files.writeString(temp, versione + "\n");
    Files.move(temp, file, StandardCopyOption.ATOMIC_MOVE);
}
System.out.print(Files.readString(file));
System.out.println(Files.exists(temp));
```

```uscita
versione 2
false
```

## Ottenere un percorso assoluto e pulito {#nio-assoluto}
sintassi: percorso.normalize() · percorso.toAbsolutePath() · percorso.toRealPath()
cosa: `normalize` elimina `.` e `..` senza toccare il disco, `toAbsolutePath` aggiunge la cartella corrente e `toRealPath` segue anche i collegamenti simbolici (il file deve esistere).
cerca: normalize toAbsolutePath toRealPath assoluto .. canonico percorso pulito isAbsolute symlink
concetto: percorso.normalizza
livello: base
vedi: java.nio-relativo, java.nio-corrente

```java
import java.nio.file.Path;

Path p = Path.of("a", "b", "..", "c.txt");
System.out.println(p.normalize().toString().replace('\\', '/'));
Path assoluto = p.normalize().toAbsolutePath();
System.out.println(assoluto.isAbsolute() + " " + p.isAbsolute());
System.out.println(assoluto.endsWith(Path.of("a", "c.txt")));
```

```uscita
a/c.txt
true false
true
```

## Calcolare un percorso relativo {#nio-relativo}
sintassi: base.relativize(percorso)
cosa: `relativize` restituisce il percorso per arrivare a un file partendo da una cartella; se serve risale con i `..`.
cerca: relativize relativo base percorso relativo tra due cartelle risalire
concetto: percorso.relativo
livello: medio
vedi: java.nio-assoluto

Entrambi i percorsi devono essere assoluti o entrambi relativi. Su Windows il risultato usa `\`: sostituiscili con `/` per stamparlo uguale ovunque.

```java
import java.nio.file.Path;

Path file = Path.of("progetto").relativize(Path.of("progetto", "src", "App.java"));
Path docs = Path.of("progetto", "src").relativize(Path.of("progetto", "docs"));
System.out.println(file.toString().replace('\\', '/'));
System.out.println(docs.toString().replace('\\', '/'));
```

```uscita
src/App.java
../docs
```

## Cambiare l’estensione di un file {#nio-estensione}
sintassi: nome.substring(0, nome.lastIndexOf('.')) + ".nuova"
cosa: Java non ha un metodo per l’estensione: si cerca l’ultimo punto del nome con `lastIndexOf` e si taglia o si sostituisce quello che segue.
cerca: estensione extension lastIndexOf cambiare rinominare togliere suffisso nome senza estensione csv txt
concetto: percorso.cambia-estensione
livello: base
vedi: java.nio-percorso, java.nio-sposta

Se il nome non ha punto `lastIndexOf` restituisce -1: controllalo prima di tagliare.

```java
import java.nio.file.Path;

String nome = Path.of("dati", "report.csv").getFileName().toString();
int punto = nome.lastIndexOf('.');
String radice = punto < 0 ? nome : nome.substring(0, punto);
String estensione = punto < 0 ? "" : nome.substring(punto + 1);
System.out.println(radice + " | " + estensione);
System.out.println(radice + ".txt");
```

```uscita
report | csv
report.txt
```

## Conoscere la cartella corrente {#nio-corrente}
sintassi: Path.of("").toAbsolutePath() · System.getProperty("user.dir")
cosa: La cartella corrente è quella da cui parte il programma e da cui partono i percorsi relativi; in Java non si può cambiare: si costruiscono percorsi con `resolve`.
cerca: user.dir cartella corrente working directory cwd pwd toAbsolutePath cartella di lavoro
concetto: cartella.corrente
livello: base
vedi: java.nio-assoluto, java.nio-percorso

Non esiste un `chdir`: per lavorare in un’altra cartella usa `corrente.resolve("sotto")`.

```java
import java.nio.file.Files;
import java.nio.file.Path;

Path corrente = Path.of("").toAbsolutePath();
System.out.println(corrente.equals(Path.of(System.getProperty("user.dir"))));
Files.createDirectory(Path.of("sotto"));
System.out.println(corrente.relativize(corrente.resolve("sotto")));
```

```uscita
true
sotto
```

## Trovare la cartella personale dell’utente {#nio-cartella-utente}
sintassi: System.getProperty("user.home")
cosa: La proprietà `user.home` contiene la cartella personale dell’utente; `user.name` il suo nome.
cerca: user.home home cartella utente profilo documenti user.name getProperty tilde
concetto: percorso.cartella-utente
livello: base
vedi: java.nio-temp-sistema, java.nio-corrente

Java non conosce Documenti o Desktop: costruiscili tu a partire dalla cartella personale.

```java
import java.nio.file.Files;
import java.nio.file.Path;

Path casa = Path.of(System.getProperty("user.home"));
System.out.println(Files.isDirectory(casa));
System.out.println(casa.isAbsolute());
System.out.println(!System.getProperty("user.name").isEmpty());
```

```uscita
true
true
true
```

## Trovare la cartella temporanea del sistema {#nio-temp-sistema}
sintassi: System.getProperty("java.io.tmpdir")
cosa: La proprietà `java.io.tmpdir` è la cartella dei file temporanei del sistema (`%TEMP%`, `/tmp`): usala come base per nomi che scegli tu.
cerca: java.io.tmpdir tmp temp cartella temporanea sistema TEMP TMPDIR percorso
concetto: percorso.cartella-temporanea
livello: base
vedi: java.nio-temporaneo, java.nio-cartella-utente

Per creare subito un file o una cartella con nome unico usa `Files.createTempFile` e `Files.createTempDirectory`.

```java
import java.nio.file.Files;
import java.nio.file.Path;

Path temp = Path.of(System.getProperty("java.io.tmpdir"));
System.out.println(Files.isDirectory(temp));
Path lavoro = Files.createTempDirectory(temp, "rubrica-");
System.out.println(lavoro.getFileName().toString().startsWith("rubrica-"));
Files.delete(lavoro);
```

```uscita
true
true
```

## Calcolare la dimensione di una cartella {#nio-dimensione-cartella}
sintassi: Files.walk(cartella).filter(Files::isRegularFile).mapToLong(…).sum()
cosa: Java non ha una funzione per la dimensione di una cartella: si visita l’albero e si sommano le dimensioni di tutti i file.
cerca: dimensione cartella totale byte walk mapToLong sum peso du spazio occupato
concetto: cartella.dimensione
livello: base
vedi: java.nio-dimensione, java.nio-visita

```java
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.stream.Stream;

Files.createDirectories(Path.of("dati", "sotto"));
Files.write(Path.of("dati", "a.bin"), new byte[100]);
Files.write(Path.of("dati", "sotto", "b.bin"), new byte[50]);
try (Stream<Path> tutti = Files.walk(Path.of("dati"))) {
    long totale = tutti.filter(Files::isRegularFile).mapToLong(p -> p.toFile().length()).sum();
    System.out.println(totale + " byte");
}
```

```uscita
150 byte
```

## Copiare una cartella con il contenuto {#nio-copia-cartella}
sintassi: Files.walk(origine) + Files.copy(p, destinazione.resolve(origine.relativize(p)))
cosa: `Files.copy` su una cartella crea solo la cartella vuota: per copiare l’albero si visita l’origine e si copia ogni voce nel punto corrispondente della destinazione.
cerca: copiare cartella ricorsivo copy directory cp -r walk relativize resolve albero
concetto: cartella.copia
livello: medio
vedi: java.nio-copia, java.nio-visita

`walk` visita le cartelle prima del loro contenuto, quindi ogni cartella esiste già quando si copiano i file.

```bash prepara
mkdir -p origine/sotto
echo 1 > origine/a.txt
echo 2 > origine/sotto/b.txt
```

```java
import java.nio.file.*;
import java.util.stream.Stream;

Path origine = Path.of("origine");
Path copia = Path.of("copia");
try (Stream<Path> tutti = Files.walk(origine)) {
    for (Path p : tutti.toList()) {
        Files.copy(p, copia.resolve(origine.relativize(p)), StandardCopyOption.REPLACE_EXISTING);
    }
}
try (Stream<Path> copiati = Files.walk(copia)) {
    copiati.filter(Files::isRegularFile).map(p -> copia.relativize(p).toString().replace('\\', '/'))
        .sorted().forEach(System.out::println);
}
```

```uscita
a.txt
sotto/b.txt
```

## Cercare file per dimensione o data con Files.find {#nio-find}
sintassi: Files.find(radice, profondità, (percorso, attributi) -> condizione)
cosa: `Files.find` visita l’albero e passa alla condizione anche gli attributi (tipo, dimensione, date): filtri senza riaprire ogni file.
cerca: Files.find BiPredicate BasicFileAttributes cercare file dimensione data profondità ricorsivo filtro
livello: medio
vedi: java.nio-visita, java.nio-glob

La profondità è il numero massimo di livelli da scendere: `Integer.MAX_VALUE` per tutto l’albero.

```bash prepara
mkdir -p progetto/src
head -c 10 /dev/zero > progetto/piccolo.bin
head -c 500 /dev/zero > progetto/src/grande.bin
```

```java
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.stream.Stream;

try (Stream<Path> trovati = Files.find(Path.of("progetto"), Integer.MAX_VALUE,
        (percorso, attributi) -> attributi.isRegularFile() && attributi.size() > 100)) {
    trovati.map(p -> p.getFileName().toString()).forEach(System.out::println);
}
```

```uscita
grande.bin
```

## Visitare un albero saltando alcune cartelle {#nio-walk-file-tree}
sintassi: Files.walkFileTree(radice, new SimpleFileVisitor<Path>() { … })
cosa: Con un `FileVisitor` decidi cartella per cartella: restituendo `SKIP_SUBTREE` da `preVisitDirectory` non scendi in quella cartella (per esempio `.git`).
cerca: walkFileTree SimpleFileVisitor preVisitDirectory visitFile SKIP_SUBTREE escludere cartelle .git node_modules
livello: avanzato
vedi: java.nio-visita, java.nio-find

Restituisci sempre un `FileVisitResult`: `CONTINUE` per proseguire, `TERMINATE` per fermare tutto.

```bash prepara
mkdir -p progetto/.git progetto/src
touch progetto/.git/config progetto/src/b.txt
```

```java
import java.nio.file.*;
import java.nio.file.attribute.BasicFileAttributes;

Files.walkFileTree(Path.of("progetto"), new SimpleFileVisitor<Path>() {
    @Override
    public FileVisitResult preVisitDirectory(Path cartella, BasicFileAttributes a) {
        return cartella.endsWith(".git") ? FileVisitResult.SKIP_SUBTREE : FileVisitResult.CONTINUE;
    }
    @Override
    public FileVisitResult visitFile(Path file, BasicFileAttributes a) {
        System.out.println(file.getFileName());
        return FileVisitResult.CONTINUE;
    }
});
```

```uscita
b.txt
```
