---
argomento: dipendenze
titolo: Iniezione delle dipendenze
intro: Registrare i servizi nel builder e riceverli nei gestori. La durata (singleton, scoped, transient) decide quando viene creata una nuova istanza.
---

## Un servizio condiviso con AddSingleton {#di-singleton}
sintassi: builder.Services.AddSingleton<Servizio>()
cosa: Un singleton viene creato una volta sola e condiviso da tutte le richieste. Va bene per contatori, cache e configurazioni; deve essere sicuro con più thread.
cerca: AddSingleton singleton istanza unica condiviso DI iniezione thread-safe Cannot consume scoped service
livello: base
vedi: aspnet.di-scoped, aspnet.di-transient, aspnet.di-iniezione-gestore

Un singleton non può dipendere da un servizio scoped: l’app lo rifiuta all’avvio in sviluppo.

```csharp prepara
static class Prove
{
    public static async Task Chiedi(this WebApplication app, params string[] richieste)
    {
        app.Urls.Add("http://127.0.0.1:0");
        await app.StartAsync();
        using var client = new HttpClient(new HttpClientHandler { AllowAutoRedirect = false }) { BaseAddress = new Uri(app.Urls.First()) };
        foreach (var r in richieste)
        {
            if (r.StartsWith('+')) { var h = r[1..].Split(": ", 2); client.DefaultRequestHeaders.Remove(h[0]); client.DefaultRequestHeaders.Add(h[0], h[1]); continue; }
            var p = r.Split(' ', 3);
            var messaggio = new HttpRequestMessage(new HttpMethod(p[0]), p[1]);
            if (p.Length > 2) messaggio.Content = new StringContent(p[2], System.Text.Encoding.UTF8, "{[".Contains(p[2][0]) ? "application/json" : "application/x-www-form-urlencoded");
            var risposta = await client.SendAsync(messaggio);
            var intestazioni = string.Concat(risposta.Headers.Where(h => h.Key is "Location" or "Retry-After" or "WWW-Authenticate" || h.Key.StartsWith("X-") || h.Key.StartsWith("Access-Control-")).Select(h => $" [{h.Key}: {string.Join(",", h.Value)}]"));
            var riga = $"{p[0]} {p[1]} -> {(int)risposta.StatusCode} {await risposta.Content.ReadAsStringAsync()}".TrimEnd();
            Console.WriteLine(riga + intestazioni.Replace(client.BaseAddress!.ToString().TrimEnd('/'), ""));
        }
        await app.StopAsync();
    }
}
```

```csharp
#:sdk Microsoft.NET.Sdk.Web

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<Contatore>();
var app = builder.Build();
app.MapGet("/visite", (Contatore c) => $"visita {c.Incrementa()}");

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /visite", "GET /visite", "GET /visite");

class Contatore
{
    int _n;
    public int Incrementa() => Interlocked.Increment(ref _n);
}
```

```uscita
GET /visite -> 200 visita 1
GET /visite -> 200 visita 2
GET /visite -> 200 visita 3
```

## Un’istanza per richiesta con AddScoped {#di-scoped}
sintassi: builder.Services.AddScoped<Servizio>()
cosa: Un servizio scoped vive quanto la richiesta: tutti i punti che lo chiedono durante la stessa richiesta ricevono la stessa istanza, la richiesta dopo ne riceve una nuova. È la durata dei `DbContext`.
cerca: AddScoped scoped per richiesta istanza DbContext durata servizio request scope DI
livello: base
vedi: aspnet.di-singleton, aspnet.di-transient, aspnet.ef-adddbcontext

Il test `ReferenceEquals(a, b)` dice se due parametri hanno ricevuto lo stesso oggetto.

```csharp prepara
static class Prove
{
    public static async Task Chiedi(this WebApplication app, params string[] richieste)
    {
        app.Urls.Add("http://127.0.0.1:0");
        await app.StartAsync();
        using var client = new HttpClient(new HttpClientHandler { AllowAutoRedirect = false }) { BaseAddress = new Uri(app.Urls.First()) };
        foreach (var r in richieste)
        {
            if (r.StartsWith('+')) { var h = r[1..].Split(": ", 2); client.DefaultRequestHeaders.Remove(h[0]); client.DefaultRequestHeaders.Add(h[0], h[1]); continue; }
            var p = r.Split(' ', 3);
            var messaggio = new HttpRequestMessage(new HttpMethod(p[0]), p[1]);
            if (p.Length > 2) messaggio.Content = new StringContent(p[2], System.Text.Encoding.UTF8, "{[".Contains(p[2][0]) ? "application/json" : "application/x-www-form-urlencoded");
            var risposta = await client.SendAsync(messaggio);
            var intestazioni = string.Concat(risposta.Headers.Where(h => h.Key is "Location" or "Retry-After" or "WWW-Authenticate" || h.Key.StartsWith("X-") || h.Key.StartsWith("Access-Control-")).Select(h => $" [{h.Key}: {string.Join(",", h.Value)}]"));
            var riga = $"{p[0]} {p[1]} -> {(int)risposta.StatusCode} {await risposta.Content.ReadAsStringAsync()}".TrimEnd();
            Console.WriteLine(riga + intestazioni.Replace(client.BaseAddress!.ToString().TrimEnd('/'), ""));
        }
        await app.StopAsync();
    }
}
```

```csharp
#:sdk Microsoft.NET.Sdk.Web

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddScoped<Richiesta>();
var app = builder.Build();
app.MapGet("/", (Richiesta a, Richiesta b) => $"stessa istanza: {ReferenceEquals(a, b)}");

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /");

class Richiesta;
```

```uscita
GET / -> 200 stessa istanza: True
```

## Una nuova istanza a ogni uso con AddTransient {#di-transient}
sintassi: builder.Services.AddTransient<Servizio>()
cosa: Un servizio transient viene creato di nuovo ogni volta che qualcuno lo chiede, anche due volte nella stessa richiesta. Per servizi leggeri e senza stato.
cerca: AddTransient transient nuova istanza ogni volta leggero senza stato durata DI
livello: base
vedi: aspnet.di-scoped, aspnet.di-singleton

Se un transient implementa `IDisposable`, il contenitore lo elimina alla fine della richiesta; evita di crearne molti.

```csharp prepara
static class Prove
{
    public static async Task Chiedi(this WebApplication app, params string[] richieste)
    {
        app.Urls.Add("http://127.0.0.1:0");
        await app.StartAsync();
        using var client = new HttpClient(new HttpClientHandler { AllowAutoRedirect = false }) { BaseAddress = new Uri(app.Urls.First()) };
        foreach (var r in richieste)
        {
            if (r.StartsWith('+')) { var h = r[1..].Split(": ", 2); client.DefaultRequestHeaders.Remove(h[0]); client.DefaultRequestHeaders.Add(h[0], h[1]); continue; }
            var p = r.Split(' ', 3);
            var messaggio = new HttpRequestMessage(new HttpMethod(p[0]), p[1]);
            if (p.Length > 2) messaggio.Content = new StringContent(p[2], System.Text.Encoding.UTF8, "{[".Contains(p[2][0]) ? "application/json" : "application/x-www-form-urlencoded");
            var risposta = await client.SendAsync(messaggio);
            var intestazioni = string.Concat(risposta.Headers.Where(h => h.Key is "Location" or "Retry-After" or "WWW-Authenticate" || h.Key.StartsWith("X-") || h.Key.StartsWith("Access-Control-")).Select(h => $" [{h.Key}: {string.Join(",", h.Value)}]"));
            var riga = $"{p[0]} {p[1]} -> {(int)risposta.StatusCode} {await risposta.Content.ReadAsStringAsync()}".TrimEnd();
            Console.WriteLine(riga + intestazioni.Replace(client.BaseAddress!.ToString().TrimEnd('/'), ""));
        }
        await app.StopAsync();
    }
}
```

```csharp
#:sdk Microsoft.NET.Sdk.Web

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddTransient<Biglietto>();
var app = builder.Build();
app.MapGet("/", (Biglietto a, Biglietto b) => $"stessa istanza: {ReferenceEquals(a, b)}");

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /");

class Biglietto;
```

```uscita
GET / -> 200 stessa istanza: False
```

## Ricevere un servizio nel gestore {#di-iniezione-gestore}
sintassi: (Servizio s) => … · ([FromServices] Servizio s) => … · ctx.RequestServices
cosa: Un parametro il cui tipo è registrato nel contenitore viene iniettato da solo. `[FromServices]` rende esplicita l’origine; `ILogger<T>` è già registrato.
cerca: FromServices gestore RequestServices GetRequiredService No service for type registered Body inferred
livello: base
vedi: aspnet.di-singleton, aspnet.rotte-gestore-metodo, aspnet.ctrl-di

Un tipo non registrato dà 500 con «No service for type … has been registered» se usi `[FromServices]` o `GetRequiredService`. Senza attributo, in una GET viene preso per un parametro del corpo e tutte le richieste falliscono con «Body was inferred but the method does not allow inferred body parameters».

```csharp prepara
static class Prove
{
    public static async Task Chiedi(this WebApplication app, params string[] richieste)
    {
        app.Urls.Add("http://127.0.0.1:0");
        await app.StartAsync();
        using var client = new HttpClient(new HttpClientHandler { AllowAutoRedirect = false }) { BaseAddress = new Uri(app.Urls.First()) };
        foreach (var r in richieste)
        {
            if (r.StartsWith('+')) { var h = r[1..].Split(": ", 2); client.DefaultRequestHeaders.Remove(h[0]); client.DefaultRequestHeaders.Add(h[0], h[1]); continue; }
            var p = r.Split(' ', 3);
            var messaggio = new HttpRequestMessage(new HttpMethod(p[0]), p[1]);
            if (p.Length > 2) messaggio.Content = new StringContent(p[2], System.Text.Encoding.UTF8, "{[".Contains(p[2][0]) ? "application/json" : "application/x-www-form-urlencoded");
            var risposta = await client.SendAsync(messaggio);
            var intestazioni = string.Concat(risposta.Headers.Where(h => h.Key is "Location" or "Retry-After" or "WWW-Authenticate" || h.Key.StartsWith("X-") || h.Key.StartsWith("Access-Control-")).Select(h => $" [{h.Key}: {string.Join(",", h.Value)}]"));
            var riga = $"{p[0]} {p[1]} -> {(int)risposta.StatusCode} {await risposta.Content.ReadAsStringAsync()}".TrimEnd();
            Console.WriteLine(riga + intestazioni.Replace(client.BaseAddress!.ToString().TrimEnd('/'), ""));
        }
        await app.StopAsync();
    }
}
```

```csharp
#:sdk Microsoft.NET.Sdk.Web

using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton(new Saluto("Ciao"));
var app = builder.Build();
app.MapGet("/a", (Saluto s) => s.Testo);
app.MapGet("/b", ([FromServices] Saluto s) => s.Testo);
app.MapGet("/c", (HttpContext ctx) => ctx.RequestServices.GetRequiredService<Saluto>().Testo);

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /a", "GET /b", "GET /c");

record Saluto(string Testo);
```

```uscita
GET /a -> 200 Ciao
GET /b -> 200 Ciao
GET /c -> 200 Ciao
```

## Registrare un’interfaccia e la sua implementazione {#di-interfaccia}
sintassi: builder.Services.AddSingleton<IRubrica, RubricaInMemoria>()
cosa: Il gestore dipende dall’interfaccia; il contenitore decide quale classe consegnare. Cambiare implementazione, per esempio nei test, non tocca il gestore.
cerca: interfaccia implementazione AddSingleton inversione dipendenze DI sostituire repository Unable to resolve service
concetto: test.finto
livello: base
vedi: aspnet.di-iniezione-gestore, aspnet.test-servizio-finto

Registrare due volte la stessa interfaccia aggiunge una seconda voce: chi chiede un solo servizio riceve l’ultima, `IEnumerable<T>` le riceve tutte. Per sostituirla davvero usa `Replace` o `RemoveAll`.

```csharp prepara
static class Prove
{
    public static async Task Chiedi(this WebApplication app, params string[] richieste)
    {
        app.Urls.Add("http://127.0.0.1:0");
        await app.StartAsync();
        using var client = new HttpClient(new HttpClientHandler { AllowAutoRedirect = false }) { BaseAddress = new Uri(app.Urls.First()) };
        foreach (var r in richieste)
        {
            if (r.StartsWith('+')) { var h = r[1..].Split(": ", 2); client.DefaultRequestHeaders.Remove(h[0]); client.DefaultRequestHeaders.Add(h[0], h[1]); continue; }
            var p = r.Split(' ', 3);
            var messaggio = new HttpRequestMessage(new HttpMethod(p[0]), p[1]);
            if (p.Length > 2) messaggio.Content = new StringContent(p[2], System.Text.Encoding.UTF8, "{[".Contains(p[2][0]) ? "application/json" : "application/x-www-form-urlencoded");
            var risposta = await client.SendAsync(messaggio);
            var intestazioni = string.Concat(risposta.Headers.Where(h => h.Key is "Location" or "Retry-After" or "WWW-Authenticate" || h.Key.StartsWith("X-") || h.Key.StartsWith("Access-Control-")).Select(h => $" [{h.Key}: {string.Join(",", h.Value)}]"));
            var riga = $"{p[0]} {p[1]} -> {(int)risposta.StatusCode} {await risposta.Content.ReadAsStringAsync()}".TrimEnd();
            Console.WriteLine(riga + intestazioni.Replace(client.BaseAddress!.ToString().TrimEnd('/'), ""));
        }
        await app.StopAsync();
    }
}
```

```csharp
#:sdk Microsoft.NET.Sdk.Web

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<IRubrica, RubricaInMemoria>();
var app = builder.Build();
app.MapGet("/contatti/{id:int}", (int id, IRubrica rubrica) => rubrica.Nome(id));

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /contatti/1", "GET /contatti/2");

interface IRubrica { string Nome(int id); }
class RubricaInMemoria : IRubrica
{
    public string Nome(int id) => id == 1 ? "Anna Bianchi" : "Marco Conti";
}
```

```uscita
GET /contatti/1 -> 200 Anna Bianchi
GET /contatti/2 -> 200 Marco Conti
```

## Leggere le impostazioni con IOptions {#di-options}
sintassi: builder.Services.Configure<Opzioni>(sezione) · (IOptions<Opzioni> o) => o.Value
cosa: `Configure<T>` collega una sezione di configurazione a una classe; `IOptions<T>` la consegna ai gestori già riempita. Tiene le impostazioni fuori dal codice.
cerca: IOptions Configure IOptionsSnapshot IOptionsMonitor sezione configurazione classe opzioni pattern options bind
livello: medio
vedi: aspnet.conf-bind-sezione, aspnet.conf-options-validazione

`IOptionsSnapshot<T>` rilegge i valori a ogni richiesta, `IOptionsMonitor<T>` li segue anche nei singleton quando il file cambia. L’esempio scrive il valore nel codice per restare autonomo: di solito arriva da `appsettings.json`.

```csharp prepara
static class Prove
{
    public static async Task Chiedi(this WebApplication app, params string[] richieste)
    {
        app.Urls.Add("http://127.0.0.1:0");
        await app.StartAsync();
        using var client = new HttpClient(new HttpClientHandler { AllowAutoRedirect = false }) { BaseAddress = new Uri(app.Urls.First()) };
        foreach (var r in richieste)
        {
            if (r.StartsWith('+')) { var h = r[1..].Split(": ", 2); client.DefaultRequestHeaders.Remove(h[0]); client.DefaultRequestHeaders.Add(h[0], h[1]); continue; }
            var p = r.Split(' ', 3);
            var messaggio = new HttpRequestMessage(new HttpMethod(p[0]), p[1]);
            if (p.Length > 2) messaggio.Content = new StringContent(p[2], System.Text.Encoding.UTF8, "{[".Contains(p[2][0]) ? "application/json" : "application/x-www-form-urlencoded");
            var risposta = await client.SendAsync(messaggio);
            var intestazioni = string.Concat(risposta.Headers.Where(h => h.Key is "Location" or "Retry-After" or "WWW-Authenticate" || h.Key.StartsWith("X-") || h.Key.StartsWith("Access-Control-")).Select(h => $" [{h.Key}: {string.Join(",", h.Value)}]"));
            var riga = $"{p[0]} {p[1]} -> {(int)risposta.StatusCode} {await risposta.Content.ReadAsStringAsync()}".TrimEnd();
            Console.WriteLine(riga + intestazioni.Replace(client.BaseAddress!.ToString().TrimEnd('/'), ""));
        }
        await app.StopAsync();
    }
}
```

```csharp
#:sdk Microsoft.NET.Sdk.Web
#:property PublishAot=false

using Microsoft.Extensions.Options;

var builder = WebApplication.CreateBuilder(args);
builder.Configuration["Mail:Host"] = "smtp.example.com";
builder.Services.Configure<ImpostazioniMail>(builder.Configuration.GetSection("Mail"));
var app = builder.Build();
app.MapGet("/", (IOptions<ImpostazioniMail> opzioni) => opzioni.Value.Host);

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /");

class ImpostazioniMail { public string Host { get; set; } = ""; }
```

```uscita
GET / -> 200 smtp.example.com
```

## Scegliere un servizio per chiave {#di-keyed}
sintassi: AddKeyedSingleton<I, T>("chiave") · [FromKeyedServices("chiave")] I s
cosa: I servizi con chiave permettono più implementazioni della stessa interfaccia: ognuna ha un nome e il gestore sceglie quella che gli serve.
cerca: AddKeyedSingleton FromKeyedServices keyed services chiave più implementazioni stessa interfaccia GetRequiredKeyedService
livello: avanzato
da: .NET 8
vedi: aspnet.di-interfaccia

Una richiesta senza chiave non vede i servizi con chiave: se non c’è anche una registrazione normale, `GetRequiredService<INotifica>()` dà «No service for type … has been registered».

```csharp prepara
static class Prove
{
    public static async Task Chiedi(this WebApplication app, params string[] richieste)
    {
        app.Urls.Add("http://127.0.0.1:0");
        await app.StartAsync();
        using var client = new HttpClient(new HttpClientHandler { AllowAutoRedirect = false }) { BaseAddress = new Uri(app.Urls.First()) };
        foreach (var r in richieste)
        {
            if (r.StartsWith('+')) { var h = r[1..].Split(": ", 2); client.DefaultRequestHeaders.Remove(h[0]); client.DefaultRequestHeaders.Add(h[0], h[1]); continue; }
            var p = r.Split(' ', 3);
            var messaggio = new HttpRequestMessage(new HttpMethod(p[0]), p[1]);
            if (p.Length > 2) messaggio.Content = new StringContent(p[2], System.Text.Encoding.UTF8, "{[".Contains(p[2][0]) ? "application/json" : "application/x-www-form-urlencoded");
            var risposta = await client.SendAsync(messaggio);
            var intestazioni = string.Concat(risposta.Headers.Where(h => h.Key is "Location" or "Retry-After" or "WWW-Authenticate" || h.Key.StartsWith("X-") || h.Key.StartsWith("Access-Control-")).Select(h => $" [{h.Key}: {string.Join(",", h.Value)}]"));
            var riga = $"{p[0]} {p[1]} -> {(int)risposta.StatusCode} {await risposta.Content.ReadAsStringAsync()}".TrimEnd();
            Console.WriteLine(riga + intestazioni.Replace(client.BaseAddress!.ToString().TrimEnd('/'), ""));
        }
        await app.StopAsync();
    }
}
```

```csharp
#:sdk Microsoft.NET.Sdk.Web

using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddKeyedSingleton<INotifica, Email>("email");
builder.Services.AddKeyedSingleton<INotifica, Sms>("sms");
var app = builder.Build();
app.MapGet("/avvisa", ([FromKeyedServices("sms")] INotifica n) => n.Invia("Ciao"));

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /avvisa");
interface INotifica { string Invia(string testo); }
class Email : INotifica { public string Invia(string testo) => $"email: {testo}"; }
class Sms : INotifica { public string Invia(string testo) => $"sms: {testo}"; }
```

```uscita
GET /avvisa -> 200 sms: Ciao
```

## Usare un servizio scoped fuori da una richiesta {#di-scope-manuale}
sintassi: using var ambito = app.Services.CreateScope(); ambito.ServiceProvider.GetRequiredService<T>()
cosa: Fuori da una richiesta (avvio, servizi in background) un servizio scoped si ottiene creando un ambito a mano con `CreateScope()`.
cerca: CreateScope scoped root provider ValidateScopes migrazioni DbContext background Cannot resolve scoped service
livello: avanzato
vedi: aspnet.di-scoped, aspnet.ef-migrate-avvio, aspnet.di-servizio-sfondo

Dal contenitore radice, in sviluppo, lo scoped dà l’errore «Cannot resolve scoped service … from root provider»; in produzione resterebbe in vita per sempre. `CreateAsyncScope` con `await using` libera anche gli `IAsyncDisposable`.

```csharp
#:sdk Microsoft.NET.Sdk.Web

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddScoped<Sessione>();
var app = builder.Build();

using (var ambito = app.Services.CreateScope())
{
    var sessione = ambito.ServiceProvider.GetRequiredService<Sessione>();
    Console.WriteLine($"sessione {sessione.Nome}");
}

class Sessione { public string Nome => "aperta"; }
```

```uscita
sessione aperta
```

## Eseguire un’attività in background {#di-servizio-sfondo}
sintassi: class Lavoro : BackgroundService { protected override Task ExecuteAsync(CancellationToken ct) } · AddHostedService<Lavoro>()
cosa: `BackgroundService` esegue un ciclo per tutta la vita dell’app: parte con il server e si ferma con il `CancellationToken` all’arresto. Serve per pulizie, code, invii periodici.
cerca: BackgroundService AddHostedService IHostedService ExecuteAsync PeriodicTimer attività sfondo periodica worker
livello: medio
prova: compila
vedi: aspnet.ricetta-background, aspnet.avvio-ciclo-vita

`ExecuteAsync` non deve terminare con un’eccezione non gestita: dal .NET 6 un errore fermerebbe l’intera app.

```csharp
#:sdk Microsoft.NET.Sdk.Web

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddHostedService<Pulizia>();
var app = builder.Build();
app.Run();

class Pulizia : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        while (!ct.IsCancellationRequested)
            await Task.Delay(TimeSpan.FromMinutes(1), ct);
    }
}
```
