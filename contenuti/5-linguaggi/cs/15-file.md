---
argomento: file
titolo: File e cartelle
intro: File, Path, Directory e FileInfo di System.IO: leggere, scrivere, copiare, spostare e cercare.
---

## Leggere un file di testo {#file-leggi-tutto}
sintassi: File.ReadAllText(percorso)
cosa: Legge tutto il file e lo restituisce come un’unica stringa; la codifica predefinita è UTF-8.
cerca: ReadAllText leggere contenuto testo file System.IO utf8 stringa intera
concetto: file.leggi-tutto
livello: base
vedi: cs.file-leggi-righe, cs.file-async

I percorsi relativi partono dalla cartella da cui lanci `dotnet run`, non da quella del sorgente.

```csharp
File.WriteAllText("nota.txt", "Chiamare Anna");
string testo = File.ReadAllText("nota.txt");
Console.WriteLine(testo);
```

```uscita
Chiamare Anna
```

## Leggere un file riga per riga in un array {#file-leggi-righe}
sintassi: File.ReadAllLines(percorso)
cosa: Restituisce un array con una stringa per ogni riga, senza il carattere di fine riga.
cerca: ReadAllLines righe array leggere file linee split newline
concetto: file.leggi-righe
livello: base
vedi: cs.file-leggi-righe-pigro, cs.file-leggi-tutto

```csharp
File.WriteAllText("nomi.txt", "Anna\nMarco\nGiulia\n");
string[] righe = File.ReadAllLines("nomi.txt");
Console.WriteLine($"{righe.Length} righe, la seconda è {righe[1]}");
```

```uscita
3 righe, la seconda è Marco
```

## Leggere un file grande una riga alla volta {#file-leggi-righe-pigro}
sintassi: File.ReadLines(percorso)
cosa: `ReadLines` restituisce un `IEnumerable<string>` letto a richiesta: non carica tutto il file in memoria e si combina con LINQ.
cerca: ReadLines enumerable pigro lazy file grande memoria streaming foreach LINQ
concetto: file.leggi-righe
livello: medio
vedi: cs.file-leggi-righe, cs.file-lettore-scrittore

Non confonderlo con `ReadAllLines`: `ReadLines` tiene il file aperto finché l’enumerazione non finisce.

```csharp
File.WriteAllLines("nomi.txt", ["Anna", "Marco", "Giulia"]);
foreach (var riga in File.ReadLines("nomi.txt").Where(r => r.Length > 4))
    Console.WriteLine(riga);
```

```uscita
Marco
Giulia
```

## Scrivere un file {#file-scrivi}
sintassi: File.WriteAllText(percorso, testo)
cosa: Crea il file o lo sovrascrive del tutto; `WriteAllLines` scrive una riga per ogni elemento di una raccolta.
cerca: WriteAllText WriteAllLines scrivere salvare creare sovrascrivere file testo
concetto: file.scrivi
livello: base
vedi: cs.file-aggiungi

Se la cartella di destinazione non esiste, lancia `DirectoryNotFoundException`: creala prima con `Directory.CreateDirectory`.

```csharp
File.WriteAllText("lista.txt", "Anna\nMarco\n");
File.WriteAllText("lista.txt", "Giulia\n");
Console.WriteLine(File.ReadAllText("lista.txt").Trim());
```

```uscita
Giulia
```

## Aggiungere in fondo a un file {#file-aggiungi}
sintassi: File.AppendAllText(percorso, testo)
cosa: Scrive in coda al file senza cancellare il contenuto; se il file non esiste lo crea. `AppendAllLines` aggiunge più righe.
cerca: AppendAllText AppendAllLines append aggiungere coda log file accodare
concetto: file.aggiungi
livello: base
vedi: cs.file-scrivi

```csharp
File.WriteAllText("log.txt", "avvio\n");
File.AppendAllText("log.txt", "operazione 1\n");
File.AppendAllLines("log.txt", ["operazione 2"]);
Console.WriteLine(string.Join(" | ", File.ReadAllLines("log.txt")));
```

```uscita
avvio | operazione 1 | operazione 2
```

## Verificare se un file esiste {#file-esiste}
sintassi: File.Exists(percorso)
cosa: Restituisce `true` se il percorso è un file esistente; per una cartella usa `Directory.Exists`.
cerca: File.Exists esistenza controllare file presente exists verifica
concetto: file.esiste
livello: base
vedi: cs.file-elimina, cs.cartella-crea

Tra il controllo e l’uso il file può sparire: per operazioni critiche gestisci anche l’eccezione.

```csharp
Console.WriteLine(File.Exists("rubrica.csv"));
File.WriteAllText("rubrica.csv", "Anna;Roma");
Console.WriteLine(File.Exists("rubrica.csv"));
Console.WriteLine(Directory.Exists("."));
```

```uscita
False
True
True
```

## Leggere e scrivere con StreamReader e StreamWriter {#file-lettore-scrittore}
sintassi: new StreamWriter(percorso) · new StreamReader(percorso)
cosa: Lo stream scrive e legge a pezzi, riga per riga; va chiuso con `using` per svuotare i buffer e rilasciare il file.
cerca: StreamReader StreamWriter ReadLine WriteLine stream flusso using buffer chiudere
livello: medio
vedi: cs.file-leggi-righe-pigro

```csharp
using (var scrittore = new StreamWriter("elenco.txt"))
{
    scrittore.WriteLine("Anna");
    scrittore.WriteLine("Marco");
}
using var lettore = new StreamReader("elenco.txt");
string? riga;
while ((riga = lettore.ReadLine()) is not null)
    Console.WriteLine(riga.ToUpper());
```

```uscita
ANNA
MARCO
```

## Leggere e scrivere file senza bloccare {#file-async}
sintassi: await File.ReadAllTextAsync(percorso)
cosa: Le versioni `…Async` non bloccano il thread durante l’I/O; accettano un `CancellationToken` per annullare l’operazione.
cerca: ReadAllTextAsync WriteAllTextAsync async await file asincrono CancellationToken I/O
livello: medio
vedi: cs.file-leggi-tutto

```csharp
await File.WriteAllTextAsync("nota.txt", "Chiamare Marco");
string testo = await File.ReadAllTextAsync("nota.txt");
Console.WriteLine(testo);
```

```uscita
Chiamare Marco
```

## Leggere e scrivere byte {#file-binario}
sintassi: File.ReadAllBytes(percorso) · File.WriteAllBytes(percorso, byte[])
cosa: Per immagini, archivi e dati non testuali si lavora con i byte: `ReadAllBytes` legge tutto il file in un array, `WriteAllBytes` lo scrive.
cerca: ReadAllBytes WriteAllBytes byte binario array file binario immagine
concetto: file.leggi-binario
livello: base
vedi: cs.file-leggi-tutto, cs.utf8-byte

Come `ReadAllText` carica tutto in memoria: per file molto grandi usa un `FileStream`.

```csharp
byte[] dati = [72, 105, 33, 0, 255];
File.WriteAllBytes("dati.bin", dati);
byte[] letti = File.ReadAllBytes("dati.bin");
Console.WriteLine(letti.Length);
Console.WriteLine(Convert.ToHexString(letti));
```

```uscita
5
48692100FF
```

## Copiare un file {#file-copia}
sintassi: File.Copy(origine, destinazione, overwrite)
cosa: Crea una copia del file; con `overwrite: true` sostituisce la destinazione, altrimenti lancia `IOException` se esiste.
cerca: File.Copy copiare duplicare file overwrite sovrascrivere destinazione
concetto: file.copia
livello: base
vedi: cs.file-sposta

```csharp
File.WriteAllText("a.txt", "Anna");
File.Copy("a.txt", "b.txt", overwrite: true);
Console.WriteLine(File.ReadAllText("b.txt"));
```

```uscita
Anna
```

## Spostare o rinominare un file {#file-sposta}
sintassi: File.Move(origine, destinazione, overwrite)
cosa: Sposta il file in un’altra posizione; con lo stesso percorso e un altro nome lo rinomina.
cerca: File.Move spostare rinominare rename cambiare nome file
concetto: file.sposta
livello: base
vedi: cs.file-copia

```csharp
File.WriteAllText("bozza.txt", "Anna");
File.Move("bozza.txt", "definitivo.txt", overwrite: true);
Console.WriteLine($"{File.Exists("bozza.txt")} {File.Exists("definitivo.txt")}");
```

```uscita
False True
```

## Eliminare un file {#file-elimina}
sintassi: File.Delete(percorso)
cosa: Cancella il file in modo definitivo; se il file non esiste non lancia errori.
cerca: File.Delete cancellare eliminare rimuovere file delete
concetto: file.elimina
livello: base
vedi: cs.file-esiste

Il file non finisce nel cestino: l’eliminazione non si annulla.

```csharp
File.WriteAllText("temp.txt", "x");
File.Delete("temp.txt");
Console.WriteLine(File.Exists("temp.txt"));
File.Delete("inesistente.txt");
```

```uscita
False
```

## Conoscere dimensione ed estensione con FileInfo {#file-info}
sintassi: new FileInfo(percorso)
cosa: `FileInfo` raccoglie nome, estensione, dimensione in byte e date di un file; `Length` è la dimensione.
cerca: FileInfo Length dimensione byte size estensione data creazione LastWriteTime
concetto: file.dimensione
livello: base
vedi: cs.file-percorso-parti

```csharp
File.WriteAllText("nota.txt", "Chiamare Anna");
var info = new FileInfo("nota.txt");
Console.WriteLine($"{info.Name} {info.Length} byte {info.Extension}");
```

```uscita
nota.txt 13 byte .txt
```

## Salvare e leggere un file JSON {#file-json}
sintassi: JsonSerializer.Serialize(valore) · JsonSerializer.Deserialize<T>(testo)
cosa: `Serialize` trasforma oggetti in testo JSON da scrivere con `File.WriteAllText`; `Deserialize<T>` fa l’operazione inversa.
cerca: JSON JsonSerializer Serialize Deserialize salvare oggetti file System.Text.Json PublishAot
concetto: file.leggi-json
livello: medio
vedi: cs.file-scrivi, cs.file-leggi-tutto

Nelle app a file singolo serve `#:property PublishAot=false`, altrimenti `JsonSerializer` non può usare la reflection.

```csharp
#:property PublishAot=false

using System.Text.Json;

var contatti = new[] { new Contatto("Anna", "Roma"), new Contatto("Marco", "Milano") };
File.WriteAllText("rubrica.json", JsonSerializer.Serialize(contatti));
var letti = JsonSerializer.Deserialize<Contatto[]>(File.ReadAllText("rubrica.json"))!;
Console.WriteLine(letti[1].Citta);

record Contatto(string Nome, string Citta);
```

```uscita
Milano
```

## Unire le parti di un percorso {#file-percorso-unisci}
sintassi: Path.Combine(parte1, parte2, …)
cosa: Costruisce un percorso con il separatore giusto per il sistema operativo (`\` su Windows, `/` altrove).
cerca: Path.Combine unire percorso separatore slash backslash join path
concetto: percorso.unisci
livello: base
vedi: cs.file-percorso-parti

```csharp
string percorso = Path.Combine("dati", "2027", "rubrica.csv");
Console.WriteLine(percorso.Replace('\\', '/'));
```

```uscita
dati/2027/rubrica.csv
```

## Scomporre un percorso nelle parti {#file-percorso-parti}
sintassi: Path.GetFileName · GetExtension · GetDirectoryName
cosa: I metodi di `Path` estraggono nome del file, nome senza estensione, estensione e cartella da un percorso, senza toccare il disco.
cerca: Path.GetFileName GetExtension GetDirectoryName GetFileNameWithoutExtension estensione nome file cartella
concetto: percorso.scomponi
livello: base
vedi: cs.file-percorso-unisci, cs.file-info

```csharp
string p = Path.Combine("dati", "rubrica.csv");
Console.WriteLine(Path.GetFileName(p));
Console.WriteLine(Path.GetFileNameWithoutExtension(p));
Console.WriteLine(Path.GetExtension(p));
Console.WriteLine(Path.GetDirectoryName(p));
```

```uscita
rubrica.csv
rubrica
.csv
dati
```

## Creare cartelle annidate {#cartella-crea}
sintassi: Directory.CreateDirectory(percorso)
cosa: Crea la cartella e tutte quelle intermedie mancanti; se esiste già non fa niente e non dà errore.
cerca: Directory.CreateDirectory creare cartella mkdir annidate sottocartelle ricorsivo
concetto: cartella.crea-annidata
livello: base
vedi: cs.cartella-elenca

```csharp
Directory.CreateDirectory(Path.Combine("archivio", "2027", "luglio"));
Console.WriteLine(Directory.Exists(Path.Combine("archivio", "2027")));
```

```uscita
True
```

## Elencare i file di una cartella {#cartella-elenca}
sintassi: Directory.GetFiles(cartella, modello)
cosa: Restituisce i percorsi dei file di una cartella che corrispondono al modello (`*.txt`); non entra nelle sottocartelle.
cerca: Directory.GetFiles elencare file cartella glob modello ls dir pattern
concetto: cartella.elenca
livello: base
vedi: cs.cartella-visita

```csharp
Directory.CreateDirectory("docs");
File.WriteAllText("docs/a.txt", "1");
File.WriteAllText("docs/b.md", "2");
foreach (var f in Directory.GetFiles("docs", "*.txt"))
    Console.WriteLine(Path.GetFileName(f));
```

```uscita
a.txt
```

## Visitare anche le sottocartelle {#cartella-visita}
sintassi: Directory.EnumerateFiles(cartella, modello, SearchOption.AllDirectories)
cosa: `EnumerateFiles` percorre le cartelle in modo pigro, a richiesta; `AllDirectories` include tutte le sottocartelle.
cerca: EnumerateFiles SearchOption AllDirectories ricorsivo visita sottocartelle trovare file
concetto: cartella.visita
livello: medio
vedi: cs.cartella-elenca

```csharp
Directory.CreateDirectory("docs/vecchi");
File.WriteAllText("docs/a.txt", "1");
File.WriteAllText("docs/vecchi/b.txt", "2");
var nomi = Directory.EnumerateFiles("docs", "*.txt", SearchOption.AllDirectories)
    .Select(f => Path.GetFileName(f)).Order();
Console.WriteLine(string.Join(", ", nomi));
```

```uscita
a.txt, b.txt
```

## Eliminare una cartella con il contenuto {#cartella-elimina}
sintassi: Directory.Delete(percorso, true)
cosa: Senza il secondo argomento `Directory.Delete` rifiuta una cartella non vuota e lancia `IOException`. Con `true` cancella la cartella e tutto quello che contiene.
cerca: Directory.Delete recursive cancellare cartella ricorsivo rm -rf eliminare contenuto IOException
concetto: cartella.elimina
livello: medio
vedi: cs.file-elimina, cs.cartella-crea

L’eliminazione è definitiva: controlla bene il percorso prima di passare `true`.

```csharp
Directory.CreateDirectory("temp/sotto");
File.WriteAllText("temp/sotto/a.txt", "1");
try { Directory.Delete("temp"); }
catch (IOException) { Console.WriteLine("cartella non vuota"); }
Directory.Delete("temp", true);
Console.WriteLine(Directory.Exists("temp"));
```

```uscita
cartella non vuota
False
```
