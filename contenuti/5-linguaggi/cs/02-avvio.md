---
argomento: avvio
titolo: Avvio, struttura del programma ed esecuzione
intro: Il programma minimo, le istruzioni di primo livello, i comandi di dotnet e le app a file singolo.
---

## Scrivere il programma minimo {#primo-livello}
sintassi: Console.WriteLine("testo");
cosa: Dal C# 9 un file può contenere solo istruzioni, senza classe e senza `Main`: il compilatore crea il punto di ingresso.
cerca: top-level statements istruzioni di primo livello hello world main programma vuoto
concetto: avvio.punto-ingresso
livello: base
da: C# 9
vedi: cs.main-classico, cs.tipi-dopo-istruzioni

Nel progetto può esserci un solo file con istruzioni di primo livello.

```csharp
Console.WriteLine("Programma avviato");
```

```uscita
Programma avviato
```

## Usare il Main classico {#main-classico}
sintassi: static void Main(string[] args) { … }
cosa: La forma tradizionale: una classe con un metodo statico `Main`. Serve quando vuoi più controllo sul punto di ingresso.
cerca: static void main class programma entry point args classe
concetto: avvio.punto-ingresso
livello: base
vedi: cs.primo-livello

```csharp
class Programma
{
    static void Main(string[] args)
    {
        Console.WriteLine($"Argomenti: {args.Length}");
    }
}
```

```uscita
Argomenti: 0
```

## Mettere i tipi dopo le istruzioni {#tipi-dopo-istruzioni}
sintassi: istruzioni; poi class, record, struct, enum
cosa: In un file con istruzioni di primo livello le dichiarazioni di tipi vanno **dopo** le istruzioni, non in mezzo.
cerca: record class struct enum errore CS8803 ordine dichiarazioni file singolo
livello: base
vedi: cs.primo-livello

Se metti una `class` prima di una istruzione, il compilatore segnala l’errore CS8803.

```csharp
var contatto = new Contatto("Anna", "Bianchi");
Console.WriteLine(contatto.NomeCompleto());

record Contatto(string Nome, string Cognome)
{
    public string NomeCompleto() => $"{Nome} {Cognome}";
}
```

```uscita
Anna Bianchi
```

## Stampare un messaggio {#console-writeline}
sintassi: Console.WriteLine(valore)
cosa: Scrive il valore sullo standard output e va a capo. Accetta testi, numeri e qualsiasi oggetto: usa il suo `ToString()`.
cerca: stampare output console print scrivere a video stdout interpolazione
concetto: avvio.ciao-mondo
livello: base
vedi: cs.console-write, cs.interpolazione

```csharp
string nome = "Anna";
int eta = 34;
Console.WriteLine($"{nome} ha {eta} anni");
Console.WriteLine();
Console.WriteLine(eta + 1);
```

```uscita
Anna ha 34 anni

35
```

## Stampare senza andare a capo {#console-write}
sintassi: Console.Write(valore)
cosa: Scrive il valore e lascia il cursore sulla stessa riga. Utile per un invito prima di leggere dalla tastiera.
cerca: print senza newline stessa riga prompt
livello: base
vedi: cs.console-writeline

```csharp
Console.Write("Caricamento");
Console.Write("...");
Console.WriteLine(" fatto");
```

```uscita
Caricamento... fatto
```

## Leggere una riga dalla tastiera {#console-readline}
sintassi: string? riga = Console.ReadLine();
cosa: Legge una riga dallo standard input e restituisce `null` se l’input è finito: per questo il tipo è `string?`.
cerca: input tastiera stdin readline leggere utente prompt
concetto: avvio.leggi-input
livello: base
uscita: varia
vedi: cs.tryparse-int

```csharp
Console.Write("Nome: ");
string? nome = Console.ReadLine();
Console.WriteLine($"Ciao, {nome ?? "sconosciuto"}");
```

## Leggere gli argomenti del programma {#argomenti-args}
sintassi: args (array di string)
cosa: Nelle istruzioni di primo livello la variabile `args` contiene gli argomenti passati da riga di comando.
cerca: argv command line parametri avvio args length dotnet run --
concetto: avvio.argomenti
livello: base

Con `dotnet run app.cs -- uno due` gli argomenti arrivano dopo il doppio trattino.

```csharp
Console.WriteLine($"Ricevuti {args.Length} argomenti");
foreach (string argomento in args)
{
    Console.WriteLine(argomento);
}
```

```uscita
Ricevuti 0 argomenti
```

## Stampare sull’errore standard {#console-error}
sintassi: Console.Error.WriteLine(testo)
cosa: Scrive i messaggi di errore su un flusso separato dall’output normale, così non finiscono in un file o in una pipe.
cerca: stderr errore flusso diagnostica redirect
concetto: avvio.stampa-errore
livello: base

```csharp
Console.Error.WriteLine("Attenzione: file non trovato");
Console.WriteLine("Fine");
```

```uscita
Fine
```

## Terminare il programma con un codice di uscita {#esci-programma}
sintassi: Environment.Exit(codice) · return codice;
cosa: `Environment.Exit` ferma subito il programma. Il codice è 0 se tutto è andato bene, un numero diverso da zero se c’è stato un errore: lo leggono gli script e gli altri programmi.
cerca: exit codice di uscita exit code terminare uscire fermare programma errorlevel Environment.Exit
concetto: processo.esci
livello: base
atteso: errore
vedi: cs.console-error

Nelle istruzioni di primo livello puoi anche scrivere `return 2;`: il numero diventa il codice di uscita.

```csharp
Console.WriteLine("Controllo i dati");
int righe = 0;
if (righe == 0)
{
    Console.Error.WriteLine("Nessun dato da elaborare");
    Environment.Exit(2);
}
Console.WriteLine("Elaborazione");
```

```uscita
Controllo i dati
Nessun dato da elaborare
```

## Scrivere un commento {#commenti}
sintassi: // riga · /* blocco */
cosa: `//` commenta fino a fine riga; `/* … */` può occupare più righe. Il compilatore li ignora.
cerca: commento note annotazione disattivare codice
concetto: avvio.commento
livello: base

```csharp
// commento su una riga
int totale = 3 + 4; // commento a fine riga
/* commento
   su più righe */
Console.WriteLine(totale);
```

```uscita
7
```

## Documentare con i commenti XML {#commenti-xml}
sintassi: /// <summary>descrizione</summary>
cosa: I commenti con tre barre usano tag XML. L’editor li mostra nei suggerimenti quando passi il mouse su un metodo.
cerca: summary param returns documentazione intellisense triple slash doc
concetto: avvio.doc-commento
livello: medio

```csharp
Console.WriteLine(Area(3, 4));

/// <summary>Calcola l’area di un rettangolo.</summary>
/// <param name="larghezza">Larghezza in metri.</param>
/// <param name="altezza">Altezza in metri.</param>
/// <returns>L’area in metri quadrati.</returns>
static double Area(double larghezza, double altezza) => larghezza * altezza;
```

```uscita
12
```

## Usare List e LINQ senza using {#using-impliciti}
sintassi: <ImplicitUsings>enable</ImplicitUsings>
cosa: Nei progetti nuovi e nelle app a file singolo sono già importati `System`, `System.IO`, `System.Linq`, `System.Collections.Generic`, `System.Net.Http`, `System.Threading` e `System.Threading.Tasks`.
cerca: implicit usings namespace importati automaticamente csproj CS0246 namespace not found List
livello: base
da: .NET 6
vedi: cs.modulo-global-using

```csharp
var numeri = new List<int> { 4, 8, 15 };
Console.WriteLine(numeri.Sum());
```

```uscita
27
```

## Creare un progetto console {#dotnet-new-console}
sintassi: dotnet new console -o cartella
cosa: Crea una cartella con un file `.csproj` e un `Program.cs` già pronto, nella versione di .NET installata.
cerca: nuovo progetto template csproj scaffolding dotnet new crea cartella
concetto: build.crea-progetto
livello: base
prova: sintassi
vedi: cs.dotnet-run, cs.modulo-libreria

Con `-n Nome` scegli il nome del progetto; senza `-n` prende il nome della cartella.

```bash
dotnet new console -o rubrica
cd rubrica
```

## Eseguire un progetto {#dotnet-run}
sintassi: dotnet run -- argomenti
cosa: Compila ed esegue il progetto della cartella corrente. Quello che scrivi dopo `--` va al programma, non a `dotnet`.
cerca: avviare lanciare eseguire compilare run progetto
concetto: build.esegui
livello: base
prova: sintassi

```bash
dotnet run
dotnet run -- Anna
```

## Eseguire un file .cs singolo {#dotnet-run-file}
sintassi: dotnet run file.cs
cosa: Dalla versione 10 di .NET un solo file `.cs` è sufficiente: niente progetto, niente cartelle. Il file può usare le istruzioni di primo livello.
cerca: file based app script singolo senza csproj eseguire cs
concetto: avvio.eseguire
livello: base
da: .NET 10
prova: sintassi
vedi: cs.direttiva-package, cs.direttiva-property

```bash
dotnet run app.cs
dotnet run app.cs -- uno due
```

## Compilare il progetto {#dotnet-build}
sintassi: dotnet build
cosa: Compila il progetto e segnala errori e avvisi senza eseguirlo. I file prodotti finiscono in `bin/`.
cerca: build compilazione errori avvisi bin obj
concetto: build.compila
livello: base
prova: sintassi

```bash
dotnet build
```

## Compilare in modalità release {#dotnet-build-release}
sintassi: dotnet build -c Release · dotnet publish -c Release
cosa: La configurazione `Release` attiva le ottimizzazioni. `publish` prepara anche la cartella da distribuire.
cerca: release debug configurazione ottimizzazioni publish distribuire
concetto: build.compila-release
livello: medio
prova: sintassi

```bash
dotnet build -c Release
dotnet publish -c Release -o uscita
```

## Aggiungere un pacchetto NuGet {#dotnet-add-package}
sintassi: dotnet add package Nome --version versione
cosa: Scarica il pacchetto da NuGet e scrive un `PackageReference` nel `.csproj`; senza `--version` prende l’ultima versione stabile. Con `dotnet restore` si scaricano di nuovo tutti i pacchetti.
cerca: nuget dipendenza libreria installare package restore csproj PackageReference aggiungere pacchetto
concetto: build.aggiungi-dipendenza
livello: base
prova: fermo
vedi: cs.modulo-nuget-gestione, cs.direttiva-package

```bash
dotnet add package Newtonsoft.Json
dotnet restore
```

## Usare un pacchetto in un file singolo {#direttiva-package}
sintassi: #:package Nome@versione
cosa: In un’app a file singolo la direttiva `#:package` in cima al file sostituisce il file di progetto: il pacchetto viene scaricato alla prima esecuzione e poi resta in cache.
cerca: nuget direttiva file based app dipendenza senza csproj #:package file singolo Newtonsoft
concetto: build.aggiungi-dipendenza
livello: medio
da: .NET 10
vedi: cs.dotnet-add-package, cs.modulo-direttive

```csharp
#:package Newtonsoft.Json@13.0.3

using Newtonsoft.Json;

var testo = JsonConvert.SerializeObject(new { Nome = "Anna", Eta = 34 });
Console.WriteLine(testo);
```

```uscita
{"Nome":"Anna","Eta":34}
```

## Impostare le proprietà in un file singolo {#direttiva-property}
sintassi: #:property Nome=valore
cosa: La direttiva `#:property` imposta una proprietà MSBuild senza `.csproj`. La più usata è `PublishAot=false`, che fa funzionare la serializzazione JSON con reflection.
cerca: msbuild publishaot aot file based direttiva proprietà langversion #:property JsonSerializer errore reflection
livello: avanzato
da: .NET 10
vedi: cs.dotnet-run-file, cs.modulo-direttive

Senza questa riga `JsonSerializer` su un tipo anonimo fallisce nelle app a file singolo.

```csharp
#:property PublishAot=false
using System.Text.Json;

Console.WriteLine(JsonSerializer.Serialize(new { Nome = "Anna", Eta = 34 }));
```

```uscita
{"Nome":"Anna","Eta":34}
```

## Stampare più valori con l’interpolazione {#interpolazione}
sintassi: $"testo {espressione}"
cosa: Il prefisso `$` permette di mettere espressioni tra graffe dentro il testo: sono calcolate e inserite al loro posto.
cerca: string interpolation dollaro segnaposto format concatenare
concetto: testo.interpola
livello: base
vedi: cs.interpolazione-formati

```csharp
string nome = "Marco";
int a = 4, b = 5;
Console.WriteLine($"{nome}: {a} + {b} = {a + b}");
```

```uscita
Marco: 4 + 5 = 9
```
