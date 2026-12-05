---
argomento: test
titolo: Test di integrazione
intro: Provare l’app in memoria, senza aprire porte. Con `WebApplicationFactory` in un progetto xUnit si fa nei progetti veri; con `TestServer` si fa anche in un file singolo.
---

## Creare il progetto di test {#test-progetto}
sintassi: dotnet new xunit · dotnet add package Microsoft.AspNetCore.Mvc.Testing · dotnet add reference
cosa: Il progetto di test è un progetto xUnit separato che fa riferimento a quello dell’app e aggiunge `Microsoft.AspNetCore.Mvc.Testing`, il pacchetto di `WebApplicationFactory`.
cerca: dotnet new xunit Mvc.Testing WebApplicationFactory progetto di test dotnet add reference integration
concetto: test.esegui
livello: base
prova: fermo
vedi: dotnet.new-xunit, dotnet.test, aspnet.test-factory

Poi `dotnet test` dalla cartella della soluzione esegue tutti i test.

```bash
dotnet new xunit -n Rubrica.Test
dotnet add Rubrica.Test package Microsoft.AspNetCore.Mvc.Testing
dotnet add Rubrica.Test reference Rubrica.Api
dotnet test
```

## Rendere visibile Program ai test {#test-program-partial}
sintassi: public partial class Program;
cosa: Le istruzioni di primo livello generano una classe `Program` interna. Dichiararla `public partial` la rende usabile come tipo di `WebApplicationFactory<Program>` da un altro progetto.
cerca: public partial class Program InternalsVisibleTo WebApplicationFactory<Program> top-level statements accessibilità test
livello: medio
prova: compila
vedi: aspnet.test-factory, aspnet.avvio-program-minimo

In alternativa aggiungi `InternalsVisibleTo` nel progetto dell’app. Senza una delle due, il compilatore dice che `Program` è inaccessibile.

```csharp
#:sdk Microsoft.NET.Sdk.Web

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
app.MapGet("/contatti", () => "elenco");
app.Run();

public partial class Program;
```

## Provare l’app con WebApplicationFactory {#test-factory}
sintassi: class Test(WebApplicationFactory<Program> fabbrica) : IClassFixture<WebApplicationFactory<Program>>
cosa: La fabbrica avvia l’app vera in memoria e `CreateClient()` restituisce un `HttpClient` che parla con lei, senza rete. Ogni test chiama una rotta e controlla stato e corpo.
cerca: WebApplicationFactory CreateClient IClassFixture xUnit Fact Assert test integrazione HttpClient in memoria
concetto: test.crea
livello: medio
prova: fermo
vedi: aspnet.test-program-partial, aspnet.test-testserver, axum.test-oneshot

Il test vive in un progetto separato (vedi la voce sul progetto di test): da solo, questo file non si avvia.

```csharp
using Microsoft.AspNetCore.Mvc.Testing;
using Xunit;

public class ContattiTest(WebApplicationFactory<Program> fabbrica) : IClassFixture<WebApplicationFactory<Program>>
{
    [Fact]
    public async Task Elenco_risponde_200()
    {
        var client = fabbrica.CreateClient();
        var risposta = await client.GetAsync("/contatti");
        Assert.Equal(System.Net.HttpStatusCode.OK, risposta.StatusCode);
        Assert.Equal("elenco", await risposta.Content.ReadAsStringAsync());
    }
}
```

## Sostituire un servizio nei test {#test-servizio-finto}
sintassi: fabbrica.WithWebHostBuilder(b => b.ConfigureTestServices(s => s.AddSingleton<I>(finto)))
cosa: `ConfigureTestServices` gira dopo la registrazione dell’app e sostituisce i servizi: un orologio fisso al posto dell’ora vera, un invio di email finto, un repository in memoria.
cerca: ConfigureTestServices WithWebHostBuilder finto mock fake sostituire servizio test dipendenza orologio TimeProvider
concetto: test.finto
livello: medio
prova: fermo
vedi: aspnet.di-interfaccia, aspnet.test-factory

Per il tempo c’è già `TimeProvider`: registra `FakeTimeProvider` (pacchetto `Microsoft.Extensions.TimeProvider.Testing`) per scegliere l’ora del test.

```csharp
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;

var fabbrica = new WebApplicationFactory<Program>().WithWebHostBuilder(b =>
    b.ConfigureTestServices(s => s.AddSingleton<IRubrica>(new RubricaFinta())));
var client = fabbrica.CreateClient();
Console.WriteLine(await client.GetStringAsync("/contatti/1"));

interface IRubrica { string Nome(int id); }
class RubricaFinta : IRubrica { public string Nome(int id) => "Anna Bianchi"; }
```

## Provare un’app in memoria con TestServer {#test-testserver}
sintassi: builder.WebHost.UseTestServer() · app.GetTestClient()
cosa: `TestServer` sostituisce Kestrel con un server in memoria: le richieste non passano da porte né da rete. `GetTestClient()` dà un `HttpClient` collegato direttamente all’app.
cerca: TestServer UseTestServer GetTestClient Microsoft.AspNetCore.TestHost in memoria senza porte test integrazione file singolo
livello: medio
vedi: aspnet.test-factory, aspnet.avvio-richiesta-se-stessa

È il metodo più semplice per provare un’app a file singolo: nessuna porta aperta, nessun conflitto tra prove in parallelo.

```csharp
#:sdk Microsoft.NET.Sdk.Web
#:package Microsoft.AspNetCore.TestHost@10.0.0

using Microsoft.AspNetCore.TestHost;

var builder = WebApplication.CreateBuilder(args);
builder.WebHost.UseTestServer();
var app = builder.Build();
app.MapGet("/contatti/{id:int}", (int id) => $"contatto {id}");
await app.StartAsync();

var client = app.GetTestClient();
Console.WriteLine(await client.GetStringAsync("/contatti/7"));
await app.StopAsync();
```

```uscita
contatto 7
```

## Controllare stato e JSON di una risposta {#test-risposta-json}
sintassi: await risposta.Content.ReadFromJsonAsync<T>() · risposta.StatusCode
cosa: Un test legge lo stato e deserializza il corpo nello stesso tipo dell’app, poi confronta. I record si confrontano per valore, quindi un solo `Assert.Equal` è sufficiente.
cerca: ReadFromJsonAsync GetFromJsonAsync Assert.Equal record confronto valore StatusCode risposta JSON
concetto: test.uguale
livello: medio
vedi: aspnet.test-testserver, aspnet.ris-oggetto-json

Qui il confronto è scritto con `==` e una stampa; in xUnit usa `Assert.Equal(atteso, effettivo)`.

```csharp
#:sdk Microsoft.NET.Sdk.Web
#:package Microsoft.AspNetCore.TestHost@10.0.0
#:property PublishAot=false
using Microsoft.AspNetCore.TestHost;
var builder = WebApplication.CreateBuilder(args);
builder.WebHost.UseTestServer();
var app = builder.Build();
app.MapGet("/contatti/1", () => new Contatto(1, "Anna Bianchi"));
await app.StartAsync();
var risposta = await app.GetTestClient().GetAsync("/contatti/1");
Console.WriteLine(risposta.StatusCode);
Console.WriteLine(await risposta.Content.ReadFromJsonAsync<Contatto>() == new Contatto(1, "Anna Bianchi"));
await app.StopAsync();
record Contatto(int Id, string Nome);
```

```uscita
OK
True
```
