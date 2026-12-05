---
argomento: csharp-zip-tar
titolo: C#: ZIP, gzip e TAR con System.IO.Compression
intro: Nel .NET 10 non servono pacchetti: `ZipFile`, `ZipArchive` e `GZipStream` stanno in `System.IO.Compression`, `TarFile` e `TarReader` in `System.Formats.Tar`.
---

## Creare un archivio ZIP {#cs-zip-crea}
sintassi: ZipFile.Open(nome, ZipArchiveMode.Create) · archivio.CreateEntryFromFile(file, nome_interno)
cosa: `ZipFile.Open` in modo `Create` apre un nuovo ZIP. `CreateEntryFromFile` aggiunge un file da disco; `CreateEntry` crea una voce vuota da riempire scrivendo sullo `Stream` che restituisce `Open()`.
cerca: ZipFile ZipArchive CreateEntry CreateEntryFromFile ZipArchiveMode creare zip comprimere nome interno stream
concetto: archivio.zip-crea
livello: base
vedi: archivi.py-zip-crea, archivi.js-zip-crea, archivi.java-zip-crea, archivi.rust-zip-crea, archivi.go-zip-crea

Il nome interno usa `/` come separatore. La voce non esiste finché non chiudi l’archivio (`using`).

```csharp
using System.IO.Compression;

File.WriteAllText("rubrica.csv", "id,nome\n1,Anna\n");
using (var zip = ZipFile.Open("copia.zip", ZipArchiveMode.Create))
{
    zip.CreateEntryFromFile("rubrica.csv", "dati/rubrica.csv");
    using var scrittore = new StreamWriter(zip.CreateEntry("leggimi.txt").Open());
    scrittore.Write("Una copia della rubrica.");
}
using var lettura = ZipFile.OpenRead("copia.zip");
Console.WriteLine(string.Join(", ", lettura.Entries.Select(e => e.FullName)));
```

```uscita
dati/rubrica.csv, leggimi.txt
```

## Comprimere un’intera cartella {#cs-zip-cartella}
sintassi: ZipFile.CreateFromDirectory(cartella, zip, livello, includeBaseDirectory)
cosa: Comprime una cartella in una riga. Con `includeBaseDirectory: false` le voci partono dal contenuto della cartella, con `true` includono anche il nome della cartella.
cerca: ZipFile CreateFromDirectory cartella intera comprimere directory includeBaseDirectory CompressionLevel una riga
concetto: archivio.zip-cartella
livello: base
vedi: archivi.py-zip-cartella, archivi.js-zip-cartella, archivi.java-zip-cartella, archivi.go-zip-cartella, archivi.rust-zip-cartella

Se il file ZIP esiste già lancia `IOException`: eliminalo prima con `File.Delete`.

```csharp
using System.IO.Compression;

Directory.CreateDirectory("progetto/src");
File.WriteAllText("progetto/leggimi.txt", "ciao");
File.WriteAllText("progetto/src/main.cs", "Console.WriteLine(1);");
ZipFile.CreateFromDirectory("progetto", "progetto.zip", CompressionLevel.SmallestSize, includeBaseDirectory: false);
using var zip = ZipFile.OpenRead("progetto.zip");
Console.WriteLine(string.Join(", ", zip.Entries.Select(e => e.FullName).Order()));
```

```uscita
leggimi.txt, src/main.cs
```

## Elencare le voci con le misure {#cs-zip-elenca}
sintassi: ZipFile.OpenRead(nome).Entries · voce.FullName · voce.Length · voce.CompressedLength
cosa: `Entries` dà una `ZipArchiveEntry` per voce: `FullName` è il percorso interno, `Name` solo il nome del file (vuoto per le cartelle), `Length` la misura originale, `CompressedLength` quella compressa.
cerca: ZipArchive Entries ZipArchiveEntry FullName Length CompressedLength LastWriteTime elencare contenuto zip OpenRead
concetto: archivio.zip-elenca
livello: base
vedi: archivi.py-zip-elenca, archivi.js-zip-elenca, archivi.java-zip-elenca, archivi.rust-zip-elenca, archivi.go-zip-elenca

Una voce con `Name` vuoto è una cartella. `LastWriteTime` è un `DateTimeOffset`.

```csharp
using System.IO.Compression;

using var zip = ZipFile.OpenRead("archivio.zip");
foreach (var voce in zip.Entries)
{
    var tipo = voce.Name == "" ? "cartella" : "file";
    Console.WriteLine($"{voce.FullName} {voce.Length} {voce.CompressedLength} {tipo}");
}
```

```uscita
dati/ 0 0 cartella
immagini/ 0 0 cartella
leggimi.txt 90 79 file
dati/rubrica.csv 623 315 file
dati/nota.txt 43 43 file
immagini/logo.png 3582 3496 file
```

## Leggere una voce senza estrarla {#cs-zip-leggi}
sintassi: zip.GetEntry(nome) · voce.Open()
cosa: `GetEntry` restituisce la voce oppure `null` se non esiste; `Open()` dà uno `Stream` da leggere, per esempio con uno `StreamReader`.
cerca: ZipArchive GetEntry Open StreamReader leggere file dentro zip senza estrarre null stream
concetto: archivio.zip-leggi
livello: base
vedi: archivi.py-zip-leggi, archivi.js-zip-leggi, archivi.java-zip-leggi, archivi.rust-zip-leggi, archivi.go-zip-leggi

`GetEntry` distingue maiuscole e minuscole sui nomi. Un nome con cartelle usa sempre `/`.

```csharp
using System.IO.Compression;

using var zip = ZipFile.OpenRead("archivio.zip");
var voce = zip.GetEntry("leggimi.txt");
using var lettore = new StreamReader(voce!.Open());
Console.WriteLine(lettore.ReadLine());
Console.WriteLine(zip.GetEntry("manca.txt") is null);
```

```uscita
Archivio di prova del Prontuario Pratico.
True
```

## Estrarre tutto in una cartella {#cs-zip-estrai}
sintassi: ZipFile.ExtractToDirectory(zip, cartella, overwriteFiles: true)
cosa: Scompatta ogni voce nella cartella, creandola se serve. Senza `overwriteFiles: true` un file già presente fa lanciare `IOException`. Le voci con `..` che uscirebbero dalla cartella vengono rifiutate.
cerca: ZipFile ExtractToDirectory estrarre decomprimere tutto scompattare zip overwriteFiles IOException zip slip cartella
concetto: archivio.zip-estrai
livello: base
vedi: archivi.py-zip-estrai, archivi.js-zip-estrai, archivi.java-zip-estrai, archivi.rust-zip-estrai, archivi.go-zip-estrai

La protezione contro la zip slip c’è, ma non contro le bombe di decompressione: controlla la somma delle misure.

```csharp
using System.IO.Compression;

ZipFile.ExtractToDirectory("archivio.zip", "fuori", overwriteFiles: true);
var file = Directory.GetFiles("fuori", "*", SearchOption.AllDirectories)
    .Select(f => Path.GetRelativePath("fuori", f).Replace('\\', '/'))
    .Order();
Console.WriteLine(string.Join(", ", file));
```

```uscita
dati/nota.txt, dati/rubrica.csv, immagini/logo.png, leggimi.txt
```

## Aggiungere, sostituire e togliere voci {#cs-zip-aggiungi}
sintassi: ZipFile.Open(nome, ZipArchiveMode.Update) · voce.Delete()
cosa: Il modo `Update` permette di aggiungere (`CreateEntry`), togliere (`Delete`) e riscrivere voci di uno ZIP esistente. Le modifiche vengono scritte quando chiudi l’archivio.
cerca: ZipArchiveMode Update CreateEntry Delete aggiungere file zip esistente modificare sostituire rimuovere voce
concetto: archivio.zip-aggiungi
livello: medio
vedi: archivi.py-zip-aggiungi, archivi.js-zip-aggiungi, archivi.java-zip-fs, archivi.rust-zip-aggiungi, archivi.go-zip-aggiungi

In modo `Update` l’archivio è tenuto in memoria: per archivi molto grandi conviene rigenerarlo in streaming.

```csharp
using System.IO.Compression;

File.Copy("archivio.zip", "copia.zip", overwrite: true);
using (var zip = ZipFile.Open("copia.zip", ZipArchiveMode.Update))
{
    using (var scrittore = new StreamWriter(zip.CreateEntry("dati/nuovo.txt").Open()))
        scrittore.Write("aggiunto dopo");
    zip.GetEntry("leggimi.txt")?.Delete();
}
using var lettura = ZipFile.OpenRead("copia.zip");
Console.WriteLine(lettura.Entries.Count);
```

```uscita
6
```

## Scegliere il livello di compressione {#cs-zip-livello}
sintassi: CompressionLevel.Optimal | Fastest | NoCompression | SmallestSize
cosa: `NoCompression` memorizza senza comprimere, `Fastest` privilegia la velocità, `Optimal` è il compromesso, `SmallestSize` dà il file più piccolo. Si passa a `CreateEntry` o `CreateFromDirectory`.
cerca: CompressionLevel Optimal Fastest NoCompression SmallestSize livello compressione velocità dimensione zip gzip
concetto: archivio.zip-livello
livello: medio
vedi: archivi.py-zip-livello, archivi.js-zip-livello

Per file già compressi (JPEG, MP4) usa `NoCompression`.

```csharp
using System.IO.Compression;

var testo = string.Concat(Enumerable.Repeat("riga di log ripetuta\n", 500));
long Misura(CompressionLevel livello)
{
    using var memoria = new MemoryStream();
    using (var zip = new ZipArchive(memoria, ZipArchiveMode.Create, leaveOpen: true))
    using (var scrittore = new StreamWriter(zip.CreateEntry("log.txt", livello).Open()))
        scrittore.Write(testo);
    return memoria.Length;
}
Console.WriteLine(Misura(CompressionLevel.NoCompression) > Misura(CompressionLevel.SmallestSize));
```

```uscita
True
```

## Creare e leggere uno ZIP in memoria {#cs-zip-memoria}
sintassi: new ZipArchive(memoria, ZipArchiveMode.Create, leaveOpen: true)
cosa: `ZipArchive` lavora su qualunque `Stream`: con un `MemoryStream` non tocchi il disco. Con `leaveOpen: true` lo stream resta aperto dopo `Dispose` e puoi leggerne i byte con `ToArray()`.
cerca: ZipArchive MemoryStream memoria in memory zip byte array leaveOpen risposta http allegato
concetto: archivio.zip-memoria
livello: medio
vedi: archivi.py-zip-memoria, archivi.js-zip-memoria, archivi.java-zip-memoria, archivi.go-zip-memoria

Senza `leaveOpen: true` il `using` chiude anche il `MemoryStream` e `ToArray()` fallisce.

```csharp
using System.IO.Compression;

using var memoria = new MemoryStream();
using (var zip = new ZipArchive(memoria, ZipArchiveMode.Create, leaveOpen: true))
using (var scrittore = new StreamWriter(zip.CreateEntry("nota.txt").Open()))
    scrittore.Write("Tre gruppi, otto contatti.");
var dati = memoria.ToArray();
Console.WriteLine($"{(char)dati[0]}{(char)dati[1]}");
using var lettura = new ZipArchive(new MemoryStream(dati));
using var lettore = new StreamReader(lettura.GetEntry("nota.txt")!.Open());
Console.WriteLine(lettore.ReadToEnd());
```

```uscita
PK
Tre gruppi, otto contatti.
```

## Comprimere e decomprimere con gzip {#cs-gzip}
sintassi: new GZipStream(destinazione, CompressionLevel) · sorgente.CopyTo(gzip)
cosa: `GZipStream` avvolge un altro stream: scrivendo sul `GZipStream` comprimi, leggendo da uno in modo `Decompress` decomprimi. `CopyTo` sposta i dati a blocchi, senza caricare il file.
cerca: GZipStream gzip comprimere decomprimere file CopyTo stream CompressionMode Decompress BrotliStream DeflateStream
concetto: file.comprimi
livello: base
vedi: archivi.py-gzip-flusso, archivi.js-gzip-flusso, archivi.java-gzip, archivi.go-gzip, archivi.rust-gzip, archivi.py-gzip-memoria

`BrotliStream` e `DeflateStream` hanno la stessa interfaccia. `GZipStream` va chiuso prima di leggere il file di destinazione.

```csharp
using System.IO.Compression;

File.WriteAllText("registro.log", string.Concat(Enumerable.Repeat("evento\n", 10000)));
using (var sorgente = File.OpenRead("registro.log"))
using (var destinazione = File.Create("registro.log.gz"))
using (var gzip = new GZipStream(destinazione, CompressionLevel.Optimal))
    sorgente.CopyTo(gzip);
using (var compresso = File.OpenRead("registro.log.gz"))
using (var gzip = new GZipStream(compresso, CompressionMode.Decompress))
using (var copia = File.Create("copia.log"))
    gzip.CopyTo(copia);
Console.WriteLine($"{new FileInfo("copia.log").Length} {new FileInfo("registro.log.gz").Length < 1000}");
```

```uscita
70000 True
```

## Creare un archivio tar.gz {#cs-tar-crea}
sintassi: TarFile.CreateFromDirectory(cartella, stream, includeBaseDirectory)
cosa: `TarFile` scrive un tar da una cartella su qualunque `Stream`. Per ottenere un `.tar.gz` il flusso di destinazione è un `GZipStream`.
cerca: TarFile CreateFromDirectory tar gz creare archivio tgz GZipStream System.Formats.Tar cartella comprimere
concetto: archivio.tar-crea
livello: base
vedi: archivi.py-tar-crea, archivi.java-tar-crea, archivi.rust-tar-crea, archivi.go-tar-crea

Il formato predefinito è `Pax`; con `TarEntryFormat.Gnu` o `Ustar` ottieni quelli più vecchi.

```csharp
using System.Formats.Tar;
using System.IO.Compression;

Directory.CreateDirectory("progetto/src");
File.WriteAllText("progetto/leggimi.txt", "ciao");
File.WriteAllText("progetto/src/main.cs", "Console.WriteLine(1);");
using (var file = File.Create("progetto.tar.gz"))
using (var gzip = new GZipStream(file, CompressionLevel.Optimal))
    TarFile.CreateFromDirectory("progetto", gzip, includeBaseDirectory: false);
Console.WriteLine(new FileInfo("progetto.tar.gz").Length > 0);
```

```uscita
True
```

## Elencare il contenuto di un tar.gz {#cs-tar-elenca}
sintassi: new TarReader(stream).GetNextEntry() · voce.Name · voce.EntryType · voce.Length
cosa: `TarReader` legge le voci una dopo l’altra: `GetNextEntry()` restituisce `null` alla fine. Ogni voce ha nome, tipo (`RegularFile`, `Directory`, `SymbolicLink`…) e misura.
cerca: TarReader GetNextEntry TarEntry elencare contenuto tar gz EntryType Name Length leggere voci
concetto: archivio.tar-elenca
livello: medio
vedi: archivi.py-tar-elenca, archivi.rust-tar-elenca, archivi.go-tar-elenca

Il flusso di un tar compresso si può leggere solo in avanti: una voce va letta (o saltata) prima di passare alla successiva.

```csharp
using System.Formats.Tar;
using System.IO.Compression;

using var file = File.OpenRead("archivio.tar.gz");
using var gzip = new GZipStream(file, CompressionMode.Decompress);
using var lettore = new TarReader(gzip);
TarEntry? voce;
while ((voce = lettore.GetNextEntry()) != null)
    Console.WriteLine($"{voce.Name} {voce.EntryType} {voce.Length}");
```

```uscita
dati/ Directory 0
immagini/ Directory 0
leggimi.txt RegularFile 90
dati/rubrica.csv RegularFile 623
dati/nota.txt RegularFile 43
immagini/logo.png RegularFile 3582
```

## Estrarre un tar.gz {#cs-tar-estrai}
sintassi: TarFile.ExtractToDirectory(stream, cartella, overwriteFiles)
cosa: Scompatta il tar dentro la cartella, che deve già esistere. Come `ZipFile`, rifiuta le voci che uscirebbero dalla cartella.
cerca: TarFile ExtractToDirectory estrarre decomprimere tar gz scompattare cartella overwriteFiles GZipStream tgz
concetto: archivio.tar-estrai
livello: base
vedi: archivi.py-tar-estrai, archivi.rust-tar-estrai, archivi.go-tar-leggi

Se la cartella non esiste ottieni `DirectoryNotFoundException`: creala con `Directory.CreateDirectory`.

```csharp
using System.Formats.Tar;
using System.IO.Compression;

Directory.CreateDirectory("daTar");
using var file = File.OpenRead("archivio.tar.gz");
using var gzip = new GZipStream(file, CompressionMode.Decompress);
TarFile.ExtractToDirectory(gzip, "daTar", overwriteFiles: true);
Console.WriteLine(Directory.GetFiles("daTar", "*", SearchOption.AllDirectories).Length);
```

```uscita
4
```
