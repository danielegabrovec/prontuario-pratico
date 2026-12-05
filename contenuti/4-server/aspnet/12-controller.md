---
argomento: controller
titolo: Controller
intro: L’alternativa classica alle Minimal API: classi con azioni e attributi. Qui gli esempi usano un controller scritto nello stesso file; in un progetto vero i controller stanno nella cartella `Controllers`.
---

## Scrivere un primo controller {#ctrl-primo}
sintassi: [ApiController, Route("api/[controller]")] class NomeController : ControllerBase
cosa: Un controller è una classe che deriva da `ControllerBase`; ogni metodo con `[HttpGet]`, `[HttpPost]`… è un’azione. `AddControllers` e `MapControllers` li collegano alle rotte.
cerca: ControllerBase ApiController Route HttpGet AddControllers MapControllers controller classe azione mvc api
concetto: rete.rotta
livello: base
vedi: aspnet.ctrl-azioni, aspnet.ctrl-quando, aspnet.avvio-nuovo-webapi

`[controller]` nel percorso diventa il nome della classe senza il suffisso `Controller`.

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
using Microsoft.AspNetCore.Mvc;
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllers();
var app = builder.Build();
app.MapControllers();
// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /api/contatti");

[ApiController, Route("api/[controller]")]
public class ContattiController : ControllerBase
{
    [HttpGet] public string Elenca() => "elenco dei contatti";
}
```

```uscita
GET /api/contatti -> 200 elenco dei contatti
```

## Azioni con parametri e risultati {#ctrl-azioni}
sintassi: [HttpGet("{id:int}")] ActionResult<T> Mostra(int id) · NotFound() · CreatedAtAction(…)
cosa: Le azioni leggono i parametri come le Minimal API e restituiscono `ActionResult<T>`: o il valore, o un risultato come `NotFound`, `BadRequest`, `CreatedAtAction`.
cerca: ActionResult<T> IActionResult NotFound CreatedAtAction Ok BadRequest NoContent HttpPost HttpGet parametri azione
livello: base
vedi: aspnet.ctrl-primo, aspnet.ris-results, aspnet.ris-created

Con `NotFound()` senza argomento `[ApiController]` produce da solo un corpo `ProblemDetails`; con un argomento restituisce il valore così com’è. `Chiedi` è l’aiuto del blocco «prepara» che manda le richieste HTTP.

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
using Microsoft.AspNetCore.Mvc;
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllers();
var app = builder.Build();
app.MapControllers();
await app.Chiedi("GET /api/contatti/1", "GET /api/contatti/9", """POST /api/contatti {"nome":"Luca Ferri"}""");
[ApiController, Route("api/[controller]")]
public class ContattiController : ControllerBase
{
    [HttpGet("{id:int}")] public ActionResult<string> Mostra(int id) => id == 1 ? "Anna Bianchi" : NotFound("manca");
    [HttpPost] public IActionResult Crea(Contatto c) => CreatedAtAction(nameof(Mostra), new { id = 8 }, c);
}
public record Contatto(string Nome);
```

```uscita
GET /api/contatti/1 -> 200 Anna Bianchi
GET /api/contatti/9 -> 404 manca
POST /api/contatti -> 201 {"nome":"Luca Ferri"} [Location: /api/Contatti/8]
```

## Cosa fa [ApiController] da solo {#ctrl-apicontroller}
sintassi: [ApiController]
cosa: L’attributo attiva comportamenti pensati per le API: risposta 400 automatica se il modello non è valido, corpo letto dal JSON senza `[FromBody]`, errori nel formato ProblemDetails.
cerca: ApiController validazione automatica ModelState 400 FromBody inferenza binding ProblemDetails ModelState.IsValid
livello: medio
uscita: varia
vedi: aspnet.val-attributi, aspnet.val-problemdetails

Non serve controllare `ModelState.IsValid` a mano; il `traceId` nel corpo cambia a ogni richiesta, per questo l’uscita non è fissa. `Chiedi` è l’aiuto del blocco «prepara» che manda le richieste HTTP.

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
using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllers();
var app = builder.Build();
app.MapControllers();
await app.Chiedi("""POST /api/contatti {"nome":""}""", """POST /api/contatti {"nome":"Anna"}""");
[ApiController, Route("api/[controller]")]
public class ContattiController : ControllerBase
{
    [HttpPost] public string Crea(Contatto c) => $"creato {c.Nome}";
}
public record Contatto([Required] string Nome);
```

## Ricevere i servizi nel costruttore {#ctrl-di}
sintassi: class NomeController(IServizio servizio) : ControllerBase
cosa: I controller ricevono le dipendenze dal costruttore. Con i costruttori primari di C# 12 si elencano accanto al nome della classe.
cerca: controller costruttore dependency injection costruttore primario servizio iniezione ILogger
livello: base
vedi: aspnet.di-interfaccia, aspnet.di-iniezione-gestore

Il controller è creato a ogni richiesta, dentro il suo ambito: può dipendere anche da servizi scoped come il `DbContext`. `Chiedi` è l’aiuto del blocco «prepara» che manda le richieste HTTP.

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
using Microsoft.AspNetCore.Mvc;
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllers();
builder.Services.AddSingleton<Rubrica>();
var app = builder.Build();
app.MapControllers();
await app.Chiedi("GET /api/contatti/2");
public class Rubrica { public string Nome(int id) => id == 2 ? "Marco Conti" : "sconosciuto"; }
[ApiController, Route("api/[controller]")]
public class ContattiController(Rubrica rubrica) : ControllerBase
{
    [HttpGet("{id:int}")] public string Mostra(int id) => rubrica.Nome(id);
}
```

```uscita
GET /api/contatti/2 -> 200 Marco Conti
```

## Costruire i percorsi con [Route] {#ctrl-percorsi}
sintassi: [Route("api/[controller]")] · [HttpGet("sotto")] · [HttpGet("~/assoluto")]
cosa: `[Route]` sul controller fissa il prefisso; l’argomento dell’azione si accoda. Una tilde seguita da barra (`~/`) all’inizio ignora il prefisso e usa un percorso assoluto.
cerca: Route HttpGet tilde percorso assoluto prefisso token [controller] [action] attribute routing
livello: medio
vedi: aspnet.ctrl-primo, aspnet.rotte-gruppi

Evita `[action]` nelle API REST: il metodo HTTP e il percorso della risorsa bastano a identificare l’azione. `Chiedi` è l’aiuto del blocco «prepara» che manda le richieste HTTP.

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
using Microsoft.AspNetCore.Mvc;
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllers();
var app = builder.Build();
app.MapControllers();
await app.Chiedi("GET /api/contatti/preferiti", "GET /ping");

[ApiController, Route("api/[controller]")]
public class ContattiController : ControllerBase
{
    [HttpGet("preferiti")] public string Preferiti() => "i preferiti";
    [HttpGet("~/ping")] public string Ping() => "pong";
}
```

```uscita
GET /api/contatti/preferiti -> 200 i preferiti
GET /ping -> 200 pong
```

## Scegliere tra Minimal API e controller {#ctrl-quando}
sintassi: app.MapGet(…) · app.MapControllers()
cosa: Le due forme convivono nella stessa app. Le Minimal API sono più brevi da scrivere; i controller offrono filtri, binding e convenzioni per grandi API con molte azioni.
cerca: minimal api o controller differenze scegliere confronto mvc filtri binding grandi
livello: medio
vedi: aspnet.ctrl-primo, aspnet.rotte-gruppi, aspnet.rotte-gestore-metodo

Per partire e per API piccole usa le Minimal API con `MapGroup`; passa ai controller se ti servono filtri d’azione, modelli di binding personalizzati o il codice esistente. `Chiedi` è l’aiuto del blocco «prepara» che manda le richieste HTTP.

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
using Microsoft.AspNetCore.Mvc;
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllers();
var app = builder.Build();
app.MapControllers();
app.MapGet("/minimal/{id:int}", (int id) => $"contatto {id}");
await app.Chiedi("GET /minimal/5", "GET /controller/5");

[ApiController, Route("controller")]
public class ContattoController : ControllerBase
{
    [HttpGet("{id:int}")] public string Mostra(int id) => $"contatto {id}";
}
```

```uscita
GET /minimal/5 -> 200 contatto 5
GET /controller/5 -> 200 contatto 5
```
