---
argomento: file
titolo: File e cartelle
intro: File, Path, Directory e FileInfo di System.IO: leggere, scrivere, copiare, spostare e cercare.
---

## Leggere un file intero {#file-leggi-tutto}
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

## Leggere un file riga per riga {#file-leggi-righe}
sintassi: File.ReadAllLines(percorso)
cosa: `ReadAllLines` restituisce un array con una stringa per ogni riga, senza il carattere di fine riga, ma carica tutto il file in memoria.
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
vedi: cs.cartella-esiste, cs.file-elimina, cs.cartella-crea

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

## Leggere e scrivere un file binario {#file-binario}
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

## Conoscere la dimensione di un file {#file-info}
sintassi: new FileInfo(percorso).Length
cosa: `FileInfo` raccoglie nome, estensione, dimensione in byte e date di un file; `Length` è la dimensione.
cerca: FileInfo Length dimensione byte size estensione data creazione LastWriteTime peso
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

## Elencare il contenuto di una cartella {#cartella-elenca}
sintassi: Directory.GetFileSystemEntries(cartella)
cosa: Restituisce i percorsi di file e sottocartelle direttamente contenuti, senza scendere oltre. `GetFiles` e `GetDirectories` danno solo i file o solo le cartelle.
cerca: GetFileSystemEntries GetFiles GetDirectories elencare cartella contenuto ls dir EnumerateFileSystemEntries
concetto: cartella.elenca
livello: base
vedi: cs.cartella-cerca-modello, cs.cartella-visita

L’ordine non è garantito: ordina con `Order()` se ti serve un risultato stabile. `EnumerateFileSystemEntries` è la versione pigra, per cartelle enormi.

```csharp
Directory.CreateDirectory("docs/vecchi");
File.WriteAllText("docs/a.txt", "1");
File.WriteAllText("docs/b.md", "2");
foreach (var voce in Directory.GetFileSystemEntries("docs").Order())
    Console.WriteLine(Path.GetFileName(voce));
```

```uscita
a.txt
b.md
vecchi
```

## Cercare file con un modello {#cartella-cerca-modello}
sintassi: Directory.GetFiles(cartella, "*.txt")
cosa: Restituisce solo i file il cui nome rispetta il modello: `*` per una sequenza qualunque, `?` per un carattere. Non entra nelle sottocartelle, a meno di `SearchOption.AllDirectories`.
cerca: GetFiles EnumerateFiles glob modello pattern wildcard asterisco estensione *.txt cercare file
concetto: cartella.cerca-modello
livello: base
vedi: cs.cartella-elenca, cs.cartella-visita

Il modello guarda solo il nome, senza espressioni regolari: per filtri più complessi scorri `EnumerateFiles` e controlla tu ogni percorso.

```csharp
Directory.CreateDirectory("note");
foreach (string nome in new[] { "a.txt", "b.md", "c.txt" })
    File.WriteAllText(Path.Combine("note", nome), "x");
foreach (string f in Directory.GetFiles("note", "*.txt").Order())
    Console.WriteLine(Path.GetFileName(f));
```

```uscita
a.txt
c.txt
```

## Verificare se un percorso è una cartella {#cartella-esiste}
sintassi: Directory.Exists(percorso)
cosa: Restituisce `true` solo se il percorso esiste ed è una cartella; per un file normale o un percorso che non c’è restituisce `false`, senza lanciare errori.
cerca: Directory.Exists cartella esiste directory exists is_dir verificare controllare
concetto: cartella.esiste
livello: base
vedi: cs.file-esiste, cs.cartella-crea

Come `File.Exists`, risponde `false` anche quando non può controllare, per esempio per mancanza di permessi.

```csharp
Directory.CreateDirectory("dati");
File.WriteAllText("nota.txt", "x");
foreach (string nome in new[] { "dati", "nota.txt", "manca" })
    Console.WriteLine($"{nome} {Directory.Exists(nome)}");
```

```uscita
dati True
nota.txt False
manca False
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

## Creare un file solo se non esiste {#file-crea-nuovo}
sintassi: File.Open(percorso, FileMode.CreateNew)
cosa: Con `FileMode.CreateNew` il file viene creato solo se non c’è già; altrimenti lancia `IOException`, così non sovrascrivi niente per errore.
cerca: CreateNew FileMode esclusivo non sovrascrivere IOException esiste già lock
concetto: file.crea-esclusivo
livello: medio
vedi: cs.file-scrivi, cs.io-filestream-modi

Controllo e creazione avvengono in un solo passo: è più sicuro di `File.Exists` seguito da `File.Create`.

```csharp
using (var file = File.Open("unico.txt", FileMode.CreateNew))
    file.Write("creato"u8);
try
{
    File.Open("unico.txt", FileMode.CreateNew);
}
catch (IOException)
{
    Console.WriteLine("esiste già");
}
```

```uscita
esiste già
```

## Leggere e cambiare la data di modifica {#file-data-modifica}
sintassi: File.GetLastWriteTime(percorso) · File.SetLastWriteTime(percorso, data)
cosa: Legge la data dell’ultima modifica di un file e permette di cambiarla; esistono anche `GetCreationTime` e `GetLastAccessTime`.
cerca: GetLastWriteTime SetLastWriteTime data modifica ultima modifica mtime timestamp Utc
concetto: file.data-modifica
livello: base
vedi: cs.file-info

Le versioni `…Utc` restituiscono l’ora universale: usale per confrontare file tra computer in fusi diversi.

```csharp
File.WriteAllText("nota.txt", "x");
File.SetLastWriteTime("nota.txt", new DateTime(2027, 1, 15, 10, 30, 0));
DateTime modifica = File.GetLastWriteTime("nota.txt");
Console.WriteLine(modifica.ToString("yyyy-MM-dd HH:mm"));
```

```uscita
2027-01-15 10:30
```

## Rendere un file di sola lettura {#file-sola-lettura}
sintassi: File.SetAttributes(percorso, FileAttributes.ReadOnly)
cosa: Con l’attributo `ReadOnly` ogni scrittura lancia `UnauthorizedAccessException`; per modificare il file di nuovo rimetti `FileAttributes.Normal`.
cerca: ReadOnly FileAttributes SetAttributes IsReadOnly UnauthorizedAccessException proteggere permessi
concetto: file.sola-lettura
livello: base
vedi: cs.file-info

Su Linux e macOS l’attributo toglie il permesso di scrittura al proprietario. `new FileInfo(percorso).IsReadOnly = true` fa lo stesso.

```csharp
File.WriteAllText("fisso.txt", "originale");
File.SetAttributes("fisso.txt", FileAttributes.ReadOnly);
try
{
    File.WriteAllText("fisso.txt", "modificato");
}
catch (UnauthorizedAccessException)
{
    Console.WriteLine("sola lettura");
}
File.SetAttributes("fisso.txt", FileAttributes.Normal);
Console.WriteLine(File.ReadAllText("fisso.txt"));
```

```uscita
sola lettura
originale
```

## Creare un file temporaneo {#file-temporaneo}
sintassi: Path.GetTempFileName() · Path.GetRandomFileName()
cosa: `GetTempFileName` crea un file vuoto con nome unico nella cartella temporanea e ne restituisce il percorso; `GetRandomFileName` inventa solo un nome, senza creare niente.
cerca: GetTempFileName GetRandomFileName temporaneo tmp file provvisorio nome casuale
concetto: file.temporaneo
livello: base
vedi: cs.cartella-temporanea, cs.file-percorso-temp

Il file non si cancella da solo: eliminalo tu, ad esempio in un blocco `finally`.

```csharp
string temp = Path.GetTempFileName();
File.WriteAllText(temp, "provvisorio");
Console.WriteLine(File.ReadAllText(temp));
Console.WriteLine(Path.GetExtension(temp));
File.Delete(temp);
Console.WriteLine(File.Exists(temp));
```

```uscita
provvisorio
.tmp
False
```

## Scrivere un file in modo atomico {#file-scrittura-atomica}
sintassi: File.Move(temporaneo, destinazione, overwrite: true)
cosa: Scrivi in un file temporaneo accanto alla destinazione e poi spostalo con `overwrite`: chi legge vede sempre il file vecchio o quello nuovo, mai uno a metà.
cerca: scrittura atomica File.Move overwrite File.Replace crash salvataggio sicuro corrotto
concetto: file.scrittura-atomica
livello: avanzato
vedi: cs.file-sposta, cs.file-temporaneo

`File.Replace` fa lo stesso e può anche tenere una copia di backup. Il file temporaneo deve stare sullo stesso disco della destinazione.

```csharp
Salva("config.txt", "versione 1\n");
Salva("config.txt", "versione 2\n");
Console.Write(File.ReadAllText("config.txt"));
Console.WriteLine(File.Exists("config.txt.tmp"));

static void Salva(string percorso, string testo)
{
    File.WriteAllText(percorso + ".tmp", testo);
    File.Move(percorso + ".tmp", percorso, overwrite: true);
}
```

```uscita
versione 2
False
```

## Cambiare l’estensione di un file {#file-percorso-estensione}
sintassi: Path.ChangeExtension(percorso, ".nuova") · Path.HasExtension(percorso)
cosa: `ChangeExtension` sostituisce l’estensione nel nome; con `null` la toglie. Non rinomina niente sul disco: restituisce solo il nuovo percorso.
cerca: ChangeExtension HasExtension estensione cambiare rinominare togliere suffisso csv txt
concetto: percorso.cambia-estensione
livello: base
vedi: cs.file-percorso-parti, cs.file-sposta

Per rinominare davvero il file passa il risultato a `File.Move`.

```csharp
string p = "dati/report.csv";
Console.WriteLine(Path.ChangeExtension(p, ".txt"));
Console.WriteLine(Path.ChangeExtension(p, null));
Console.WriteLine(Path.HasExtension("dati/report"));
```

```uscita
dati/report.txt
dati/report
False
```

## Ottenere un percorso assoluto e pulito {#file-percorso-assoluto}
sintassi: Path.GetFullPath(percorso)
cosa: Trasforma un percorso relativo in assoluto partendo dalla cartella corrente ed elimina `.` e `..`; il file non deve per forza esistere.
cerca: GetFullPath assoluto normalizzare .. IsPathRooted percorso pulito canonico
concetto: percorso.normalizza
livello: base
vedi: cs.file-percorso-relativo, cs.cartella-corrente

`Path.IsPathRooted` dice solo se il testo comincia come un percorso assoluto, senza controllare il disco.

```csharp
string pulito = Path.GetFullPath("a/b/../c.txt");
Console.WriteLine(Path.IsPathRooted(pulito));
Console.WriteLine(Path.IsPathRooted("a/c.txt"));
Console.WriteLine(pulito == Path.Combine(Directory.GetCurrentDirectory(), "a", "c.txt"));
```

```uscita
True
False
True
```

## Calcolare un percorso relativo {#file-percorso-relativo}
sintassi: Path.GetRelativePath(base, percorso)
cosa: Restituisce il percorso per arrivare a un file partendo da una cartella; se serve risale con i `..`.
cerca: GetRelativePath relativo base percorso relativo tra due cartelle risalire
concetto: percorso.relativo
livello: medio
vedi: cs.file-percorso-assoluto

Su Windows i separatori del risultato sono `\`: per confrontarli o stamparli uguali ovunque sostituiscili con `/`.

```csharp
string file = Path.GetRelativePath("progetto", "progetto/src/app.cs");
string docs = Path.GetRelativePath("progetto/src", "progetto/docs");
Console.WriteLine(file.Replace('\\', '/'));
Console.WriteLine(docs.Replace('\\', '/'));
```

```uscita
src/app.cs
../docs
```

## Trovare la cartella temporanea del sistema {#file-percorso-temp}
sintassi: Path.GetTempPath()
cosa: Restituisce la cartella dove il sistema tiene i file temporanei (`%TEMP%` su Windows, `/tmp` su Linux), con il separatore finale.
cerca: GetTempPath temp tmp TEMP TMPDIR cartella temporanea sistema
concetto: percorso.cartella-temporanea
livello: base
vedi: cs.file-temporaneo, cs.cartella-temporanea

```csharp
string temp = Path.GetTempPath();
Console.WriteLine(Directory.Exists(temp));
Console.WriteLine(Path.IsPathRooted(temp));
Console.WriteLine(Path.EndsInDirectorySeparator(temp));
```

```uscita
True
True
True
```

## Trovare la cartella personale dell’utente {#file-percorso-utente}
sintassi: Environment.GetFolderPath(Environment.SpecialFolder.UserProfile)
cosa: `GetFolderPath` restituisce le cartelle speciali del sistema: profilo utente, Documenti, dati dell’applicazione, Desktop.
cerca: SpecialFolder UserProfile MyDocuments ApplicationData LocalApplicationData home documenti Desktop
concetto: percorso.cartella-utente
livello: base
vedi: cs.file-percorso-temp

Per i dati dell’app usa `ApplicationData` (spostabile con l’utente) o `LocalApplicationData` (solo questo computer).

```csharp
string casa = Environment.GetFolderPath(Environment.SpecialFolder.UserProfile);
Console.WriteLine(Directory.Exists(casa));
string dati = Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData);
Console.WriteLine(dati.Length > 0);
```

```uscita
True
True
```

## Conoscere e cambiare la cartella corrente {#cartella-corrente}
sintassi: Directory.GetCurrentDirectory() · Directory.SetCurrentDirectory(percorso)
cosa: La cartella corrente è quella da cui partono i percorsi relativi; `SetCurrentDirectory` la cambia per tutto il programma.
cerca: GetCurrentDirectory SetCurrentDirectory cwd pwd cd cartella di lavoro CurrentDirectory
concetto: cartella.corrente
livello: base
vedi: cs.file-percorso-assoluto

`Environment.CurrentDirectory` è la stessa cosa. La cartella dell’eseguibile, che è un’altra, la dà `AppContext.BaseDirectory`.

```csharp
Directory.CreateDirectory("sotto");
Directory.SetCurrentDirectory("sotto");
Console.WriteLine(Path.GetFileName(Directory.GetCurrentDirectory()));
Console.WriteLine(Environment.CurrentDirectory == Directory.GetCurrentDirectory());
```

```uscita
sotto
True
```

## Calcolare la dimensione di una cartella {#cartella-dimensione}
sintassi: new DirectoryInfo(cartella).EnumerateFiles("*", SearchOption.AllDirectories).Sum(f => f.Length)
cosa: .NET non ha una funzione per la dimensione di una cartella: si sommano le dimensioni di tutti i file dell’albero.
cerca: dimensione cartella totale byte DirectoryInfo EnumerateFiles Sum peso du spazio occupato
concetto: cartella.dimensione
livello: base
vedi: cs.file-info, cs.cartella-visita

```csharp
Directory.CreateDirectory("dati/sotto");
File.WriteAllBytes("dati/a.bin", new byte[100]);
File.WriteAllBytes("dati/sotto/b.bin", new byte[50]);
var cartella = new DirectoryInfo("dati");
long totale = cartella.EnumerateFiles("*", SearchOption.AllDirectories).Sum(f => f.Length);
Console.WriteLine($"{totale} byte");
```

```uscita
150 byte
```

## Copiare una cartella con il contenuto {#cartella-copia}
sintassi: foreach (File.Copy …) con una funzione che richiama se stessa per le sottocartelle
cosa: .NET non ha una copia di cartelle: si copiano i file uno per uno e si ripete lo stesso lavoro per ogni sottocartella.
cerca: copiare cartella ricorsivo copy directory xcopy cp -r sottocartelle albero
concetto: cartella.copia
livello: medio
vedi: cs.file-copia, cs.cartella-visita

`File.Copy` non crea le cartelle intermedie: la funzione chiama `CreateDirectory` prima di copiare.

```bash prepara
mkdir -p origine/sotto
echo 1 > origine/a.txt
echo 2 > origine/sotto/b.txt
```

```csharp
CopiaCartella("origine", "copia");
foreach (string f in Directory.EnumerateFiles("copia", "*", SearchOption.AllDirectories).Order())
    Console.WriteLine(Path.GetRelativePath("copia", f).Replace('\\', '/'));

static void CopiaCartella(string origine, string destinazione)
{
    Directory.CreateDirectory(destinazione);
    foreach (string file in Directory.GetFiles(origine))
        File.Copy(file, Path.Combine(destinazione, Path.GetFileName(file)), overwrite: true);
    foreach (string sotto in Directory.GetDirectories(origine))
        CopiaCartella(sotto, Path.Combine(destinazione, Path.GetFileName(sotto)));
}
```

```uscita
a.txt
sotto/b.txt
```

## Creare una cartella temporanea {#cartella-temporanea}
sintassi: Directory.CreateTempSubdirectory(prefisso)
cosa: Crea una cartella con nome unico dentro la cartella temporanea del sistema e restituisce un `DirectoryInfo`: comoda per file di lavoro da buttare.
cerca: CreateTempSubdirectory cartella temporanea tmp directory lavoro unica prefisso
livello: medio
vedi: cs.file-temporaneo, cs.cartella-elimina

Chiama `Delete(true)` alla fine: la cartella non sparisce da sola.

```csharp
DirectoryInfo temp = Directory.CreateTempSubdirectory("rubrica-");
File.WriteAllText(Path.Combine(temp.FullName, "dati.txt"), "x");
Console.WriteLine(temp.Name.StartsWith("rubrica-"));
Console.WriteLine(temp.GetFiles().Length);
temp.Delete(true);
temp.Refresh();
Console.WriteLine(temp.Exists);
```

```uscita
True
1
False
```
