---
catalogo: dotnet
titolo: dotnet
descrizione: La riga di comando di .NET: crea, compila, esegue, collauda e pubblica progetti C#, gestisce pacchetti NuGet e soluzioni.
---

## Scheda

| Voce | Valore |
|---|---|
| Che cos’è | l’interfaccia a riga di comando dell’SDK .NET (comando `dotnet`) |
| File principali | `.csproj` (progetto), `.sln` o `.slnx` (soluzione), `global.json`, `Directory.Packages.props` |
| Creare un progetto | `dotnet new console -n Nome` |
| Compilare ed eseguire | `dotnet build` · `dotnet run` |
| Gestore dei pacchetti | NuGet (`dotnet add package`), registro `nuget.org` |
| Versione collaudata | .NET 10 (C# 14) |
| App a file singolo | `dotnet run app.cs` con le direttive `#:` (da .NET 10) |
| Prova degli esempi | comandi solo controllati nella sintassi; `.csproj`, `global.json` e app a file singolo controllati o eseguiti |

## Fonti

- [Documentazione di .NET](https://learn.microsoft.com/dotnet/)
- [Riferimento della CLI dotnet](https://learn.microsoft.com/dotnet/core/tools/)
- [Modelli di progetto (dotnet new)](https://learn.microsoft.com/dotnet/core/tools/dotnet-new)
- [Pubblicare le app .NET](https://learn.microsoft.com/dotnet/core/deploying/)
- [Gestione centralizzata dei pacchetti](https://learn.microsoft.com/nuget/consume-packages/central-package-management)
- [App C# a file singolo](https://learn.microsoft.com/dotnet/csharp/fundamentals/tutorials/file-based-programs)
