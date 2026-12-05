---
argomento: moduli
titolo: Namespace, progetti e pacchetti
intro: Namespace e using, progetti e riferimenti, pacchetti NuGet e direttive delle app a file singolo.
---

## Raggruppare i tipi in un namespace {#modulo-namespace}
sintassi: namespace Azienda.Modulo { … }
cosa: Il `namespace` dà un nome di gruppo ai tipi e evita conflitti: il nome completo è `Namespace.Tipo`, e con `using` lo si abbrevia.
cerca: namespace spazio dei nomi organizzare codice nome completo gerarchia
concetto: modulo.pacchetto
livello: base
vedi: cs.modulo-namespace-file, cs.modulo-using

Per convenzione il namespace segue il nome del progetto e le cartelle: `Rubrica.Modelli`.

```csharp
using Rubrica.Modelli;

var c = new Contatto("Anna", "Bianchi");
Console.WriteLine(c.NomeCompleto);

namespace Rubrica.Modelli
{
    public record Contatto(string Nome, string Cognome)
    {
        public string NomeCompleto => $"{Nome} {Cognome}";
    }
}
```

```uscita
Anna Bianchi
```

## Usare il namespace a livello di file {#modulo-namespace-file}
sintassi: namespace Azienda.Modulo;
cosa: Il namespace con il punto e virgola vale per tutto il file e toglie un livello di rientro: è la forma consigliata nei file di libreria.
cerca: file-scoped namespace C# 10 punto e virgola dichiarazione file intero Main
livello: medio
da: C# 10
vedi: cs.modulo-namespace

Non si può combinare con le istruzioni di primo livello: qui il programma parte da `Main`.

```csharp
namespace Rubrica.Servizi;

public static class Programma
{
    public static void Main() => Console.WriteLine(typeof(Programma).FullName);
}
```

```uscita
Rubrica.Servizi.Programma
```

## Importare un namespace con using {#modulo-using}
sintassi: using System.Globalization;
cosa: La direttiva `using` in cima al file rende visibili i tipi di un namespace senza scrivere il nome completo.
cerca: using importare direttiva namespace System import include
concetto: modulo.importa
livello: base
vedi: cs.modulo-global-using, cs.modulo-using-static

Le direttive `using` vanno prima di ogni altra dichiarazione, istruzioni comprese.

```csharp
using System.Globalization;

var italia = CultureInfo.GetCultureInfo("it-IT");
Console.WriteLine(1234.5.ToString("N1", italia));
```

```uscita
1.234,5
```

## Usare i membri statici senza il nome del tipo {#modulo-using-static}
sintassi: using static System.Math;
cosa: Con `using static` i metodi e le costanti statiche di una classe si scrivono da soli, senza prefisso: `Max(3, 9)` invece di `Math.Max(3, 9)`.
cerca: using static Math membri statici import funzioni senza prefisso Sqrt Max
concetto: modulo.importa-nome
livello: medio
vedi: cs.modulo-using

```csharp
using static System.Math;

Console.WriteLine(Max(3, 9));
Console.WriteLine(Sqrt(16));
```

```uscita
9
4
```

## Dare un altro nome a un tipo con un alias {#modulo-alias}
sintassi: using Alias = Tipo;
cosa: L’alias accorcia nomi lunghi o risolve conflitti tra due tipi omonimi; da C# 12 vale anche per tuple e tipi generici.
cerca: using alias rinominare tipo conflitto nomi tupla abbreviare typedef
concetto: modulo.alias
livello: medio
da: C# 12
vedi: cs.modulo-using

```csharp
using Elenco = System.Collections.Generic.List<string>;
using Punto = (int X, int Y);

Elenco nomi = ["Anna", "Marco"];
Punto origine = (3, 4);
Console.WriteLine($"{nomi.Count} {origine.X},{origine.Y}");
```

```uscita
2 3,4
```

## Importare un namespace in tutto il progetto {#modulo-global-using}
sintassi: global using System.Text;
cosa: Un `global using` vale per tutti i file del progetto: si scrive una volta sola, di solito in un file dedicato come `GlobalUsings.cs`.
cerca: global using implicit usings ImplicitUsings importazioni globali progetto C# 10
livello: medio
da: C# 10
vedi: cs.modulo-using, cs.using-impliciti, cs.modulo-csproj

Con `ImplicitUsings` attivo nel progetto, l’SDK aggiunge da solo `System`, `System.IO`, `System.Linq` e pochi altri.

```csharp
global using System.Text;

var sb = new StringBuilder();
sb.Append("Anna").Append(", ").Append("Marco");
Console.WriteLine(sb);
```

```uscita
Anna, Marco
```

## Dividere il codice in una libreria {#modulo-libreria}
sintassi: dotnet add reference percorso.csproj
cosa: Una libreria di classi (`classlib`) contiene codice riusabile; `dotnet add reference` la collega a un altro progetto, che ne vede i tipi pubblici.
cerca: classlib libreria riferimento progetto ProjectReference dependency solution sln assembly
livello: medio
prova: fermo
vedi: cs.dotnet-new-console, cs.modulo-csproj

Nella libreria i tipi devono essere `public`: quelli `internal` restano invisibili agli altri progetti.

```bash
dotnet new classlib -n Rubrica.Core
dotnet new console -n Rubrica
dotnet add Rubrica reference Rubrica.Core/Rubrica.Core.csproj
```

## Rimuovere ed elencare i pacchetti {#modulo-nuget-gestione}
sintassi: dotnet remove package Nome · dotnet list package --outdated
cosa: `remove package` toglie la dipendenza dal progetto; `list package --outdated` mostra i pacchetti per cui esiste una versione più recente.
cerca: nuget remove package list outdated aggiornare versione dipendenze obsolete
concetto: build.rimuovi-dipendenza
livello: medio
prova: fermo
vedi: cs.dotnet-add-package

```bash
dotnet list package --outdated
dotnet remove package Newtonsoft.Json
```

## Configurare un file singolo con #:property e #:sdk {#modulo-direttive}
sintassi: #:property Nome=Valore · #:sdk Nome · #:project percorso
cosa: Le direttive `#:` in cima al file sostituiscono il `.csproj`: `#:property` imposta proprietà MSBuild, `#:package` un pacchetto, `#:sdk` cambia SDK, `#:project` collega un progetto.
cerca: #:property #:sdk #:project #:package file-based app direttive MSBuild InvariantGlobalization Microsoft.NET.Sdk.Web
livello: avanzato
da: .NET 10
vedi: cs.direttiva-package, cs.direttiva-property

Puoi scrivere più righe `#:property`, una per proprietà: vanno tutte in cima, prima di ogni altra istruzione.

```csharp
#:property PublishAot=false
#:property InvariantGlobalization=true

using System.Globalization;
using System.Text.Json;

Console.WriteLine(JsonSerializer.Serialize(new { Citta = "Roma" }));
Console.WriteLine(CultureInfo.CurrentCulture.Name.Length == 0);
```

```uscita
{"Citta":"Roma"}
True
```

## Leggere il file di progetto .csproj {#modulo-csproj}
sintassi: <Project Sdk="Microsoft.NET.Sdk"> … </Project>
cosa: Il `.csproj` è un file XML con framework di destinazione, opzioni del compilatore e riferimenti a pacchetti e progetti.
cerca: csproj TargetFramework Nullable ImplicitUsings PackageReference ProjectReference MSBuild configurazione
concetto: build.configurazione
livello: medio
prova: sintassi
vedi: cs.dotnet-new-console, cs.dotnet-add-package

`Nullable` attiva i controlli sui riferimenti nulli, `ImplicitUsings` i `using` automatici.

```xml
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <PackageReference Include="Newtonsoft.Json" Version="13.0.3" />
  </ItemGroup>
</Project>
```
