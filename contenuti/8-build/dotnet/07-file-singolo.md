---
argomento: file-singolo
titolo: App a file singolo (.NET 10)
intro: Eseguire un solo file .cs senza progetto, con le direttive #: per pacchetti, proprietà e SDK.
---

## Eseguire un solo file .cs {#run-file}
sintassi: dotnet run app.cs
cosa: Dal .NET 10 un file `.cs` è già sufficiente: niente `.csproj`, niente cartelle. Il file può contenere solo istruzioni di primo livello.
cerca: file based app script singolo senza csproj eseguire cs programma
concetto: avvio.eseguire
livello: base
da: .NET 10
vedi: cs.dotnet-run-file, dotnet.project-convert
prova: esegui

Su Linux e macOS, con `#!/usr/bin/env dotnet` come prima riga e `chmod +x`, il file si avvia come uno script.

```csharp
string[] contatti = ["Anna Bianchi", "Marco Conti", "Giulia Amato"];

foreach (var contatto in contatti)
    Console.WriteLine(contatto.ToUpper());
```

```uscita
ANNA BIANCHI
MARCO CONTI
GIULIA AMATO
```

## Passare argomenti a un file singolo {#run-file-args}
sintassi: dotnet run app.cs -- argomenti
cosa: Quello che scrivi dopo `--` finisce nell’array `args`, già disponibile nel file. Senza `--` le opzioni sarebbero lette da `dotnet`.
cerca: args argomenti riga di comando parametri file based app doppio trattino
livello: base
da: .NET 10
vedi: dotnet.run-file, cs.argomenti-args
prova: esegui

Il comando completo per provarlo è `dotnet run app.cs -- Anna Marco`.

```csharp
Console.WriteLine($"Argomenti: {args.Length}");

foreach (var argomento in args)
    Console.WriteLine(argomento);
```

```uscita
Argomenti: 0
```

## Usare un pacchetto NuGet con #:package {#direttiva-package}
sintassi: #:package Nome@versione
cosa: La direttiva in cima al file dichiara un pacchetto NuGet: viene scaricato alla prima esecuzione e poi riusato dalla cache.
cerca: package nuget direttiva dipendenza file based app senza csproj libreria
concetto: build.aggiungi-dipendenza
livello: medio
da: .NET 10
vedi: cs.direttiva-package, dotnet.add-package
prova: doc

Le direttive `#:` vanno prima di ogni altra istruzione del file; la prima esecuzione richiede la rete.

```csharp
#:package Newtonsoft.Json@13.0.3

using Newtonsoft.Json;

var contatto = new { Nome = "Marco", Cognome = "Conti" };
Console.WriteLine(JsonConvert.SerializeObject(contatto));
```

```uscita
{"Nome":"Marco","Cognome":"Conti"}
```

## Impostare una proprietà MSBuild con #:property {#direttiva-property}
sintassi: #:property Nome=valore
cosa: Imposta nel file una proprietà che altrimenti metteresti nel `.csproj`. Con `PublishAot=false` la serializzazione JSON con reflection torna a funzionare.
cerca: property msbuild proprietà publishaot invariantglobalization direttiva csproj file based
livello: medio
da: .NET 10
vedi: cs.direttiva-property, dotnet.publish-aot
prova: esegui

Puoi scrivere più direttive `#:property`, una per riga.

```csharp
#:property PublishAot=false
#:property InvariantGlobalization=true

using System.Text.Json;

Console.WriteLine((1234.5).ToString("N2"));
Console.WriteLine(JsonSerializer.Serialize(new { Nome = "Elena" }));
```

```uscita
1,234.50
{"Nome":"Elena"}
```

## Cambiare SDK con #:sdk {#direttiva-sdk}
sintassi: #:sdk Nome
cosa: Sceglie un SDK diverso da quello predefinito. Con `Microsoft.NET.Sdk.Web` il file singolo diventa una piccola app web, senza progetto.
cerca: sdk web aspnet minimal api direttiva server file based app Microsoft.NET.Sdk.Web
livello: avanzato
da: .NET 10
vedi: dotnet.new-webapi, dotnet.run-file
prova: fermo

Il server resta in ascolto: lo fermi con `Ctrl+C`.

```csharp
#:sdk Microsoft.NET.Sdk.Web

var app = WebApplication.CreateBuilder(args).Build();
app.MapGet("/", () => "Rubrica attiva");
app.Run();
```

## Usare un altro progetto con #:project {#direttiva-project}
sintassi: #:project percorso/Progetto.csproj
cosa: Collega al file singolo un progetto esistente, per esempio una libreria della tua soluzione. Il percorso è relativo al file.
cerca: project riferimento libreria progetto esistente direttiva file based projectreference
livello: avanzato
da: .NET 10
vedi: dotnet.add-reference, dotnet.direttiva-package
prova: doc

Il file singolo può così usare il codice di una libreria senza diventare un progetto.

```csharp
#:project ../Rubrica.Core/Rubrica.Core.csproj

using Rubrica.Core;

Console.WriteLine(new Contatto("Anna", "Bianchi"));
```

## Trasformare il file in un progetto {#project-convert}
sintassi: dotnet project convert app.cs
cosa: Crea una cartella con un `.csproj` e un `Program.cs` che equivalgono al file singolo: le direttive `#:` diventano proprietà e riferimenti. Si usa quando lo script cresce.
cerca: convert convertire file singolo progetto csproj crescere migrare script
livello: medio
da: .NET 10
vedi: dotnet.run-file, dotnet.new-console
prova: sintassi

Il file originale resta dov’è: puoi cancellarlo quando sei soddisfatto del progetto.

```bash
dotnet project convert app.cs
cd app
dotnet run
```
