---
argomento: debug
titolo: Debug e strumenti
intro: Debug.WriteLine, Debugger.Break, log con livelli, Stopwatch, direttive di compilazione e strumenti .NET.
---

## Scrivere messaggi di debug con Debug.WriteLine {#debug-writeline}
sintassi: Debug.WriteLine(messaggio)
cosa: `Debug.WriteLine` manda un messaggio ai listener di debug e sparisce da solo nella compilazione Release; per leggerlo nel terminale serve un `ConsoleTraceListener`.
cerca: Debug.WriteLine output debug finestra Output ConsoleTraceListener Trace listener Conditional DEBUG
concetto: debug.stampa-valore
livello: base
vedi: cs.debug-direttiva, cs.debug-log

Senza listener, il testo appare solo nella finestra di output dell’editor quando il debugger è collegato.

```csharp
using System.Diagnostics;

Trace.Listeners.Add(new ConsoleTraceListener());
int totale = 3 + 4;
Debug.WriteLine($"totale = {totale}");
Console.WriteLine("fatto");
```

```uscita
totale = 7
fatto
```

## Fermare il programma nel debugger {#debug-break}
sintassi: if (Debugger.IsAttached) Debugger.Break();
cosa: `Debugger.Break()` si comporta come un punto di interruzione scritto nel codice; `Debugger.IsAttached` dice se un debugger è collegato.
cerca: Debugger.Break IsAttached breakpoint punto di interruzione debugger collegato Launch
concetto: debug.breakpoint
livello: medio
vedi: cs.debug-writeline

Senza debugger collegato `Break()` non fa niente: controllare `IsAttached` rende l’intento esplicito.

```csharp
using System.Diagnostics;

Console.WriteLine(Debugger.IsAttached);
if (Debugger.IsAttached)
{
    Debugger.Break();
}
```

```uscita
False
```

## Misurare il tempo con Stopwatch {#debug-stopwatch}
sintassi: Stopwatch.StartNew() · sw.Elapsed
cosa: `Stopwatch` misura il tempo trascorso con alta precisione: si avvia, si esegue il codice e si legge `Elapsed` o `ElapsedMilliseconds`.
cerca: Stopwatch tempo esecuzione misurare prestazioni benchmark Elapsed ElapsedMilliseconds profilare
concetto: debug.profila
livello: base
vedi: cs.debug-strumenti

Per confronti seri tra due versioni di un metodo usa BenchmarkDotNet, che ripete e scalda il codice.

```csharp
using System.Diagnostics;

var sw = Stopwatch.StartNew();
Thread.Sleep(60);
sw.Stop();
Console.WriteLine(sw.ElapsedMilliseconds >= 50);
```

```uscita
True
```

## Scrivere log con livelli {#debug-log}
sintassi: logger.LogInformation(messaggio, valori)
cosa: `ILogger` scrive messaggi con un livello (`Debug`, `Information`, `Warning`, `Error`) e segnaposto con nome; i filtri decidono quali mostrare.
cerca: ILogger LoggerFactory AddConsole LogInformation LogWarning LogError livelli log Microsoft.Extensions.Logging
concetto: debug.log-livelli
livello: medio
vedi: cs.debug-writeline

Il livello minimo predefinito è `Information`: i messaggi `LogDebug` non compaiono se non lo abbassi.

```csharp
#:package Microsoft.Extensions.Logging.Console@10.0.0

using Microsoft.Extensions.Logging;

using var fabbrica = LoggerFactory.Create(b => b.AddConsole());
var logger = fabbrica.CreateLogger("Rubrica");
logger.LogInformation("Caricati {Numero} contatti", 8);
logger.LogDebug("Questo non si vede");
```

```uscita
info: Rubrica[0]
      Caricati 8 contatti
```

## Ispezionare un oggetto {#debug-ispeziona}
sintassi: Console.WriteLine(oggetto) · JsonSerializer.Serialize(oggetto, opzioni)
cosa: Un `record` si stampa da solo con i valori delle proprietà; per strutture annidate il JSON indentato è il modo più leggibile di vedere tutto.
cerca: dump stampare oggetto ispezionare ToString record JSON indentato WriteIndented proprietà
concetto: debug.ispeziona
livello: base
vedi: cs.debug-argomento

Il JSON indentato richiede `#:property PublishAot=false` nelle app a file singolo.

```csharp
#:property PublishAot=false

using System.Text.Json;

var anna = new Contatto("Anna", ["Famiglia", "Amici"]);
Console.WriteLine(JsonSerializer.Serialize(anna, new JsonSerializerOptions { WriteIndented = true }));

record Contatto(string Nome, string[] Gruppi);
```

```uscita
{
  "Nome": "Anna",
  "Gruppi": [
    "Famiglia",
    "Amici"
  ]
}
```

## Stampare il testo dell’espressione controllata {#debug-argomento}
sintassi: [CallerArgumentExpression(nameof(parametro))] string? testo = null
cosa: Il compilatore passa al metodo il testo esatto scritto dal chiamante: utile per messaggi di errore e di debug senza ripetere l’espressione.
cerca: CallerArgumentExpression CallerMemberName CallerLineNumber attributi chiamante testo espressione log
livello: avanzato
da: C# 10
vedi: cs.debug-ispeziona

```csharp
using System.Runtime.CompilerServices;

int totale = 7;
Verifica(totale > 10);

static void Verifica(bool condizione, [CallerArgumentExpression(nameof(condizione))] string? testo = null)
{
    Console.WriteLine($"{testo} -> {condizione}");
}
```

```uscita
totale > 10 -> False
```

## Compilare codice solo in debug con #if DEBUG {#debug-direttiva}
sintassi: #if DEBUG … #endif
cosa: Il blocco tra `#if DEBUG` e `#endif` entra nel programma solo in configurazione Debug, che è quella usata da `dotnet run`.
cerca: #if DEBUG direttiva preprocessore Conditional Release configurazione compilazione condizionale
livello: medio
vedi: cs.debug-writeline

Per un metodo intero si può usare l’attributo `[Conditional("DEBUG")]`: le chiamate spariscono in Release.

```csharp
#if DEBUG
Console.WriteLine("modalità debug");
#else
Console.WriteLine("modalità release");
#endif
```

```uscita
modalità debug
```

## Attivare gli avvisi del compilatore {#debug-avvisi}
sintassi: dotnet build -warnaserror
cosa: Con `-warnaserror` ogni avviso diventa un errore; nel progetto lo stesso effetto si ottiene con `TreatWarningsAsErrors` e `Nullable`.
cerca: warnaserror TreatWarningsAsErrors Nullable avvisi compilatore warning analizzatori AnalysisLevel
concetto: debug.avvisi
livello: medio
prova: fermo
vedi: cs.debug-direttiva

Imposta `<Nullable>enable</Nullable>` fin dall’inizio: segnala i possibili `NullReferenceException` prima che accadano.

```bash
dotnet build -warnaserror
dotnet build -p:Nullable=enable -p:TreatWarningsAsErrors=true
```

## Osservare un processo con dotnet-counters {#debug-strumenti}
sintassi: dotnet-counters monitor --process-id PID · dotnet-trace collect --process-id PID
cosa: Sono strumenti globali che si agganciano a un programma in esecuzione: `counters` mostra CPU, memoria e GC dal vivo, `trace` registra un file `.nettrace` da analizzare.
cerca: dotnet-counters dotnet-trace dotnet-dump profilazione processo memoria GC nettrace strumenti diagnostici
livello: avanzato
prova: fermo
vedi: cs.debug-stopwatch

Si installano una volta con `dotnet tool install --global`; il PID si ricava con `dotnet-counters ps`.

```bash
dotnet tool install --global dotnet-counters
dotnet-counters ps
dotnet-counters monitor --process-id 12345
```
