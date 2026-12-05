---
argomento: avvio
titolo: Avvio e struttura del programma
intro: Creare un progetto web, il Program.cs minimo, l’app a file singolo e come provare un server senza lasciarlo acceso. Negli esempi che si eseguono, le ultime righe avviano l’app su una porta libera, fanno una richiesta e la fermano.
---

## Creare un progetto web vuoto {#avvio-nuovo-web}
sintassi: dotnet new web -n Nome
cosa: Crea un progetto ASP.NET Core con un solo endpoint. `dotnet run` lo avvia e scrive l’indirizzo su cui ascolta.
cerca: dotnet new web template progetto vuoto csproj Program.cs Kestrel localhost
concetto: build.crea-progetto
livello: base
prova: fermo
vedi: aspnet.avvio-nuovo-webapi, aspnet.avvio-program-minimo, dotnet.new-webapi

Il modello `web` è il punto di partenza più pulito: niente OpenAPI, niente controller, solo `Program.cs`.

```bash
dotnet new web -n Rubrica
cd Rubrica
dotnet run
```

## Creare un’API con il modello webapi {#avvio-nuovo-webapi}
sintassi: dotnet new webapi -n Nome [--use-controllers]
cosa: Crea un’API con OpenAPI già attiva e un endpoint d’esempio. Con `--use-controllers` usa i controller al posto delle Minimal API.
cerca: dotnet new webapi template api rest openapi controllers minimal progetto
concetto: build.crea-progetto
livello: base
prova: fermo
vedi: aspnet.avvio-nuovo-web, aspnet.ctrl-primo, aspnet.oa-abilita

Il modello `webapi` aggiunge anche un file `.http` per provare l’endpoint da Visual Studio o VS Code. Con `--use-controllers` il progetto generato chiama `AddControllers` e `MapControllers`.

```bash
dotnet new webapi -n Rubrica.Api
dotnet new webapi -n Rubrica.Controller --use-controllers
```

## Il Program.cs minimo {#avvio-program-minimo}
sintassi: WebApplication.CreateBuilder(args) → Build() → Map…() → Run()
cosa: Un’app web ha quattro passi: creare il builder, costruire l’app, dichiarare le rotte, avviare il server con `Run()`.
cerca: Program.cs minimal api WebApplication CreateBuilder Build Run hello world top-level
concetto: rete.server
livello: base
prova: compila
vedi: aspnet.avvio-builder-app, aspnet.avvio-richiesta-se-stessa, cs.rete-api-server

`Run()` blocca il programma finché non premi Ctrl+C. In un progetto con `.csproj` la riga `#:sdk` non serve: l’SDK è nel file di progetto.

```csharp
#:sdk Microsoft.NET.Sdk.Web

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

app.MapGet("/", () => "Rubrica attiva");

app.Run();
```

## Builder e app: due fasi {#avvio-builder-app}
sintassi: builder.Services.Add…() · var app = builder.Build()
cosa: Prima si registrano servizi e configurazione sul builder; dopo `Build()` l’elenco dei servizi è chiuso e si lavora su pipeline e rotte.
cerca: WebApplicationBuilder Services Build read-only registrare servizi InvalidOperationException fasi
livello: base
vedi: aspnet.di-singleton, aspnet.avvio-program-minimo

Registrare un servizio dopo `Build()` è un errore tipico: l’eccezione dice che la collezione è in sola lettura.

```csharp
#:sdk Microsoft.NET.Sdk.Web

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton(new Saluto("Ciao"));
var app = builder.Build();
Console.WriteLine(app.Services.GetRequiredService<Saluto>().Testo);

try { builder.Services.AddSingleton(new Saluto("Tardi")); }
catch (InvalidOperationException e) { Console.WriteLine(e.Message); }

record Saluto(string Testo);
```

```uscita
Ciao
The service collection cannot be modified because it is read-only.
```

## Avviare l’app, chiamarla e fermarla {#avvio-richiesta-se-stessa}
sintassi: app.Urls.Add("http://127.0.0.1:0") · await app.StartAsync() · await app.StopAsync()
cosa: `StartAsync` avvia il server senza bloccare; la porta `0` ne sceglie una libera, che si legge da `app.Urls`. Così l’app si prova con un `HttpClient` e poi si ferma.
cerca: StartAsync StopAsync porta libera Urls HttpClient prova server senza bloccare Run
livello: medio
vedi: aspnet.avvio-porta, aspnet.test-testserver, cs.rete-get-testo

È lo schema di prova usato negli esempi di questo catalogo: le righe dopo la riga vuota servono solo a provare l’app. In un’app vera chiudi con `app.Run()`, che resta in ascolto fino a Ctrl+C.

```csharp
#:sdk Microsoft.NET.Sdk.Web

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
app.MapGet("/", () => "Rubrica attiva");

app.Urls.Add("http://127.0.0.1:0");
await app.StartAsync();
using var client = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await client.GetStringAsync("/"));
await app.StopAsync();
```

```uscita
Rubrica attiva
```

## Scrivere l’app in un solo file {#avvio-file-singolo}
sintassi: #:sdk Microsoft.NET.Sdk.Web · #:property PublishAot=false
cosa: Dal .NET 10 un file `.cs` con la direttiva `#:sdk` è già un’app web: niente progetto, si avvia con `dotnet run app.cs`.
cerca: file based app singolo senza csproj #:sdk #:property PublishAot reflection serialization disabled
livello: base
da: .NET 10
vedi: dotnet.direttiva-sdk, dotnet.run-file, aspnet.avvio-richiesta-se-stessa

Nelle app a file singolo `PublishAot` è attivo: senza `#:property PublishAot=false` ogni risposta JSON fallisce con «Reflection-based serialization has been disabled».

```csharp
#:sdk Microsoft.NET.Sdk.Web
#:property PublishAot=false

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
app.MapGet("/contatto", () => new { nome = "Anna Bianchi" });

app.Urls.Add("http://127.0.0.1:0");
await app.StartAsync();
using var client = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await client.GetStringAsync("/contatto"));
await app.StopAsync();
```

```uscita
{"nome":"Anna Bianchi"}
```

## Scegliere indirizzo e porta {#avvio-porta}
sintassi: builder.WebHost.UseUrls("http://localhost:5100") · dotnet run --urls …
cosa: `UseUrls` fissa gli indirizzi su cui ascolta Kestrel. Senza codice si ottiene lo stesso con `--urls` o con la variabile `ASPNETCORE_URLS`.
cerca: UseUrls urls ASPNETCORE_URLS porta indirizzo localhost 5000 5100 Kestrel listen
livello: base
vedi: aspnet.avvio-launch-settings, aspnet.dist-kestrel

Gli indirizzi nel codice hanno la precedenza sul `launchSettings.json`. Nell’esempio la porta `0` ne sceglie una libera.

```csharp
#:sdk Microsoft.NET.Sdk.Web

var builder = WebApplication.CreateBuilder(args);
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
await app.StartAsync();
Console.WriteLine(new Uri(app.Urls.First()).Host);
await app.StopAsync();
```

```uscita
127.0.0.1
```

## Impostare le porte in launchSettings.json {#avvio-launch-settings}
sintassi: Properties/launchSettings.json → profiles → applicationUrl
cosa: Il file elenca i profili di avvio usati da `dotnet run` e dall’IDE: indirizzo, ambiente e browser da aprire. Non viene pubblicato con l’app.
cerca: launchSettings profili applicationUrl ASPNETCORE_ENVIRONMENT launchBrowser https http porta sviluppo
livello: base
prova: sintassi
vedi: aspnet.avvio-porta, aspnet.conf-ambienti

Con più profili scegli quale usare con `dotnet run --launch-profile http`. `launchSettings.json` vale solo in sviluppo: in produzione gli indirizzi si impostano con `ASPNETCORE_URLS` o con la configurazione di Kestrel.

```json
{
  "profiles": {
    "http": {
      "commandName": "Project",
      "launchBrowser": false,
      "applicationUrl": "http://localhost:5100",
      "environmentVariables": {
        "ASPNETCORE_ENVIRONMENT": "Development"
      }
    }
  }
}
```

## Eseguire codice all’avvio e all’arresto {#avvio-ciclo-vita}
sintassi: app.Lifetime.ApplicationStarted.Register(azione)
cosa: `IHostApplicationLifetime` espone tre eventi: `ApplicationStarted`, `ApplicationStopping`, `ApplicationStopped`. Ctrl+C li fa scattare in ordine.
cerca: ApplicationStarted ApplicationStopping IHostApplicationLifetime arresto ordinato Ctrl+C SIGTERM chiusura
concetto: processo.segnale
livello: medio
vedi: aspnet.di-servizio-sfondo

`StopApplication()` sullo stesso oggetto ferma l’app dal codice.

```csharp
#:sdk Microsoft.NET.Sdk.Web

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
app.Lifetime.ApplicationStarted.Register(() => Console.WriteLine("avviata"));
app.Lifetime.ApplicationStopping.Register(() => Console.WriteLine("in arresto"));

app.Urls.Add("http://127.0.0.1:0");
await app.StartAsync();
await app.StopAsync();
```

```uscita
avviata
in arresto
```

## Scrivere un log con ILogger {#avvio-log}
sintassi: logger.LogInformation("Testo {Campo}", valore)
cosa: Il logger è già registrato: si crea con `ILoggerFactory` e si scrive con un metodo per livello. I segnaposto `{Campo}` restano campi strutturati.
cerca: ILogger ILoggerFactory LogInformation LogWarning LogError console log livelli categoria
concetto: debug.log-livelli
livello: base
vedi: aspnet.mw-eccezioni, aspnet.conf-appsettings

Sulla console escono le righe `info: Rubrica[0]` e `warn: Rubrica[0]`, ciascuna seguita dal messaggio. Il livello minimo si regola in `appsettings.json` alla chiave `Logging:LogLevel`; in un gestore chiedi direttamente `ILogger<Program>` come parametro.

```csharp
#:sdk Microsoft.NET.Sdk.Web

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
var log = app.Services.GetRequiredService<ILoggerFactory>().CreateLogger("Rubrica");
log.LogInformation("Contatto {Nome} creato", "Anna Bianchi");
log.LogWarning("Email mancante per {Id}", 7);
```
