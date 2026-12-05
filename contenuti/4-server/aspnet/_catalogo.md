---
catalogo: aspnet
titolo: ASP.NET Core
descrizione: Framework web di .NET per API e siti: Minimal API, middleware, iniezione delle dipendenze, EF Core, autenticazione e OpenAPI.
---

## Scheda

| Voce | Valore |
|---|---|
| Linguaggio | C# (il linguaggio è nel catalogo `cs`), C# 14 |
| Base | Kestrel come server, Minimal API per le rotte, middleware e iniezione delle dipendenze integrati |
| Creare un progetto | `dotnet new web -n Rubrica` (vuoto) · `dotnet new webapi -n Rubrica` (con OpenAPI) |
| Eseguire il server | `dotnet run` (con `dotnet watch` si ricarica a ogni modifica) |
| App a file singolo | `#:sdk Microsoft.NET.Sdk.Web` in cima a un file `.cs`, poi `dotnet run app.cs` |
| Gestore dei pacchetti | NuGet: `dotnet add package nome` · `#:package nome@versione` nei file singoli |
| Versione collaudata | .NET 10 (ASP.NET Core 10) |

## Fonti

- [Documentazione di ASP.NET Core](https://learn.microsoft.com/aspnet/core/)
- [Minimal API](https://learn.microsoft.com/aspnet/core/fundamentals/minimal-apis)
- [Middleware](https://learn.microsoft.com/aspnet/core/fundamentals/middleware/)
- [Entity Framework Core](https://learn.microsoft.com/ef/core/)
- [Autenticazione e autorizzazione](https://learn.microsoft.com/aspnet/core/security/)
- [OpenAPI in ASP.NET Core](https://learn.microsoft.com/aspnet/core/fundamentals/openapi/overview)
- [Test di integrazione](https://learn.microsoft.com/aspnet/core/test/integration-tests)
- [Pubblicazione e hosting](https://learn.microsoft.com/aspnet/core/host-and-deploy/)
