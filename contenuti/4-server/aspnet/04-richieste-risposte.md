---
argomento: richieste-risposte
titolo: Richieste e risposte
intro: Leggere i dati che arrivano (corpo, query, intestazioni, form) e costruire la risposta (JSON, codici di stato, file, stream). `app.Chiedi("+Intestazione: valore", "METODO percorso corpo")` è l’aiuto del blocco di preparazione che manda le richieste e stampa «richiesta -> stato corpo [intestazioni]».
---

## Leggere il corpo JSON in un record {#ric-json-corpo}
sintassi: app.MapPost("/contatti", (Contatto c) => …)
cosa: Un parametro di un tipo complesso, senza altri attributi, viene letto dal corpo JSON della richiesta. I nomi delle proprietà non distinguono maiuscole e minuscole.
cerca: body corpo json deserializzare record binding FromBody 415 Unsupported Media Type content-type
concetto: rete.json-entrata
livello: base
vedi: aspnet.val-attiva, aspnet.ricetta-crud-memoria, node.express-json, axum.estr-json

Senza corpo o con JSON malformato la risposta è 400; con un `Content-Type` diverso da `application/json`, 415. Il tipo deve avere un costruttore o proprietà pubbliche.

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

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
app.MapPost("/contatti", (Contatto c) => $"{c.Nome} <{c.Email}>");

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("""POST /contatti {"nome":"Anna Bianchi","email":"anna@example.com"}""", "POST /contatti");

record Contatto(string Nome, string Email);
```

```uscita
POST /contatti -> 200 Anna Bianchi <anna@example.com>
POST /contatti -> 400
```

## Leggere la query con nome e liste {#ric-query-nome}
sintassi: ([FromQuery(Name = "q")] string? ricerca, [FromQuery] int[] id)
cosa: `[FromQuery]` lega esplicitamente un parametro alla query string, anche con un nome diverso. Un array raccoglie i valori ripetuti: `?id=1&id=2`.
cerca: FromQuery Name array lista valori ripetuti query string binding alias parametro Microsoft.AspNetCore.Mvc
livello: medio
vedi: aspnet.rotte-query, aspnet.ric-asparameters

L’attributo sta in `Microsoft.AspNetCore.Mvc`, che non è tra gli `using` impliciti.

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
var app = builder.Build();
app.MapGet("/contatti", ([FromQuery(Name = "q")] string? ricerca, [FromQuery] int[] id) =>
    $"ricerca={ricerca} id={string.Join(",", id)}");

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /contatti?q=Anna&id=1&id=2&id=5");
```

```uscita
GET /contatti?q=Anna&id=1&id=2&id=5 -> 200 ricerca=Anna id=1,2,5
```

## Leggere un’intestazione della richiesta {#ric-header}
sintassi: ([FromHeader(Name = "X-Chiave")] string chiave)
cosa: `[FromHeader]` lega un parametro a un’intestazione HTTP. Senza `Name` cerca l’intestazione con il nome del parametro.
cerca: FromHeader intestazione header richiesta X-Chiave api key user-agent binding Request.Headers
livello: base
vedi: aspnet.ric-contesto, aspnet.auth-api-key

Per intestazioni facoltative dichiara il parametro nullable; in alternativa leggi `ctx.Request.Headers["Nome"]` da `HttpContext`.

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
var app = builder.Build();
app.MapGet("/ping", ([FromHeader(Name = "X-Chiave")] string chiave) => $"chiave {chiave}");

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /ping", "+X-Chiave: abc123", "GET /ping");
```

```uscita
GET /ping -> 400
GET /ping -> 200 chiave abc123
```

## Raggruppare i parametri con AsParameters {#ric-asparameters}
sintassi: ([AsParameters] Ricerca r) => …
cosa: `[AsParameters]` unisce in un solo record parametri di percorso, query e servizi. Ogni proprietà si lega come se fosse un parametro a sé.
cerca: AsParameters record parametri raggruppare binding query percorso servizi lista parametri lunga
livello: medio
da: .NET 7
vedi: aspnet.rotte-query, aspnet.ric-query-nome

Utile quando i parametri sono tanti o si ripetono in più rotte.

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
var app = builder.Build();
app.MapGet("/gruppi/{id:int}/contatti", ([AsParameters] Ricerca r) => $"gruppo {r.Id}, città {r.Citta}, pagina {r.Pagina}");

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /gruppi/3/contatti?citta=Roma&pagina=2", "GET /gruppi/3/contatti");

record Ricerca(int Id, string Citta = "tutte", int Pagina = 1);
```

```uscita
GET /gruppi/3/contatti?citta=Roma&pagina=2 -> 200 gruppo 3, città Roma, pagina 2
GET /gruppi/3/contatti -> 200 gruppo 3, città tutte, pagina 1
```

## Leggere un modulo HTML {#ric-form}
sintassi: ([FromForm] string nome, [FromForm] string email)
cosa: `[FromForm]` legge i campi di un modulo inviato come `application/x-www-form-urlencoded` o `multipart/form-data`. Le Minimal API richiedono la protezione antiforgery oppure `DisableAntiforgery()`.
cerca: FromForm form urlencoded modulo html campi antiforgery DisableAntiforgery multipart IFormCollection
livello: medio
da: .NET 8
vedi: aspnet.ricetta-upload

Per un modulo vero tieni attivo antiforgery (`builder.Services.AddAntiforgery()` e `app.UseAntiforgery()`) e invia il token; `DisableAntiforgery()` va bene solo per API chiamate da codice.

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
var app = builder.Build();
app.MapPost("/iscrizione", ([FromForm] string nome, [FromForm] string email) => $"{nome} <{email}>")
   .DisableAntiforgery();

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("POST /iscrizione nome=Anna&email=anna%40example.com");
```

```uscita
POST /iscrizione -> 200 Anna <anna@example.com>
```

## Usare HttpContext, HttpRequest e CancellationToken {#ric-contesto}
sintassi: (HttpContext ctx) => … · (HttpRequest richiesta) => … · (CancellationToken ct) => …
cosa: Alcuni tipi si possono chiedere come parametri senza attributi: `HttpContext` dà accesso a richiesta, risposta e utente; `CancellationToken` scatta se il client chiude la connessione.
cerca: HttpContext HttpRequest HttpResponse CancellationToken RequestAborted Request.Method Path Query ClaimsPrincipal parametri speciali
livello: base
vedi: aspnet.ric-header, aspnet.ris-intestazioni

Passa il `CancellationToken` ai metodi asincroni lunghi (database, `Task.Delay`) per interromperli quando il client se ne va.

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
var app = builder.Build();
app.MapGet("/info", (HttpContext ctx, CancellationToken ct) =>
    $"{ctx.Request.Method} {ctx.Request.Path}{ctx.Request.QueryString} {ctx.Request.Scheme} annullata={ct.IsCancellationRequested}");

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /info?x=1");
```

```uscita
GET /info?x=1 -> 200 GET /info?x=1 http annullata=False
```

## Rispondere con JSON {#ris-oggetto-json}
sintassi: app.MapGet("/contatti", () => oggetto)
cosa: Un oggetto, un record o una lista restituiti dal gestore vengono scritti come JSON con `Content-Type: application/json`. Le proprietà escono in camelCase.
cerca: risposta json restituire oggetto record lista serializzare camelCase application/json Results.Ok
concetto: rete.risposta-json
livello: base
vedi: aspnet.ris-json-opzioni, aspnet.ris-results, node.express-risposta, axum.risp-json

Un `string` viene inviato come testo semplice, non come JSON.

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

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
app.MapGet("/contatti", () => new[] { new Contatto("Anna Bianchi", "Roma"), new Contatto("Marco Conti", "Milano") });

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /contatti");

record Contatto(string NomeCompleto, string Citta);
```

```uscita
GET /contatti -> 200 [{"nomeCompleto":"Anna Bianchi","citta":"Roma"},{"nomeCompleto":"Marco Conti","citta":"Milano"}]
```

## Configurare il JSON delle risposte {#ris-json-opzioni}
sintassi: builder.Services.ConfigureHttpJsonOptions(o => o.SerializerOptions.…)
cosa: `ConfigureHttpJsonOptions` cambia come le Minimal API leggono e scrivono JSON: stile dei nomi, valori nulli, enum come testo. Vale per tutte le rotte.
cerca: ConfigureHttpJsonOptions JsonSerializerOptions PropertyNamingPolicy camelCase snake_case enum stringa ignora null
livello: medio
vedi: aspnet.ris-oggetto-json, json.csharp-serialize

Vale per le Minimal API; i controller usano `AddJsonOptions`. `PropertyNamingPolicy = null` lascia i nomi come nel codice, `SnakeCaseLower` (.NET 8) produce `nome_completo`; gli enum come testo vogliono `JsonStringEnumConverter` in `Converters`.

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

using System.Text.Json;

var builder = WebApplication.CreateBuilder(args);
builder.Services.ConfigureHttpJsonOptions(o => o.SerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.SnakeCaseLower);
var app = builder.Build();
app.MapGet("/contatto", () => new Contatto("Anna Bianchi", "Roma"));

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /contatto");

record Contatto(string NomeCompleto, string Citta);
```

```uscita
GET /contatto -> 200 {"nome_completo":"Anna Bianchi","citta":"Roma"}
```

## Scegliere il codice di stato con Results {#ris-results}
sintassi: Results.Ok() · NotFound() · NoContent() · BadRequest() · Conflict() · StatusCode(codice)
cosa: La classe `Results` ha un metodo per ogni risposta comune. Con un oggetto come argomento lo scrive nel corpo, in JSON.
cerca: Results Ok NotFound NoContent BadRequest Conflict StatusCode IResult codici stato 404
concetto: rete.risposta-stato
livello: base
vedi: aspnet.ris-typedresults, aspnet.ris-created, http.stato-404

Il gestore può restituire risposte diverse a seconda del ramo: il tipo di ritorno è `IResult`.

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
var app = builder.Build();
app.MapGet("/contatti/{id:int}", (int id) => id == 1 ? Results.Text("Anna Bianchi") : Results.NotFound());
app.MapDelete("/contatti/{id:int}", (int id) => Results.NoContent());
app.MapPost("/contatti", () => Results.Conflict());
app.MapGet("/teiera", () => Results.StatusCode(418));

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /contatti/1", "GET /contatti/9", "DELETE /contatti/1", "POST /contatti", "GET /teiera");
```

```uscita
GET /contatti/1 -> 200 Anna Bianchi
GET /contatti/9 -> 404
DELETE /contatti/1 -> 204
POST /contatti -> 409
GET /teiera -> 418
```

## Dichiarare i tipi di risposta con TypedResults {#ris-typedresults}
sintassi: Results<Ok<T>, NotFound> gestore(…) => TypedResults.Ok(valore)
cosa: `TypedResults` restituisce tipi concreti invece di `IResult`. Con `Results<A, B>` il compilatore conosce tutte le risposte possibili: OpenAPI le documenta da sole e i test controllano il tipo.
cerca: TypedResults Results<Ok NotFound> HttpResults tipi di ritorno unione risposte openapi test tipizzato
livello: medio
da: .NET 7
vedi: aspnet.ris-results, aspnet.oa-risposte, aspnet.test-testserver

Restituire `TypedResults.Ok(x)` da un gestore con ritorno `Results<Ok<T>, NotFound>` evita casting: il tipo guida anche gli unit test.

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

using Microsoft.AspNetCore.Http.HttpResults;

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
app.MapGet("/contatti/{id:int}", Results<Ok<string>, NotFound> (int id) =>
    id == 1 ? TypedResults.Ok("Anna Bianchi") : TypedResults.NotFound());

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /contatti/1", "GET /contatti/9");
```

```uscita
GET /contatti/1 -> 200 "Anna Bianchi"
GET /contatti/9 -> 404
```

## Rispondere 201 Created con Location {#ris-created}
sintassi: Results.Created(indirizzo, oggetto) · Results.CreatedAtRoute("nome", valori, oggetto)
cosa: Dopo una POST riuscita si risponde 201 con l’intestazione `Location` che indica dove trovare la risorsa nuova. `CreatedAtRoute` costruisce l’indirizzo da un nome di rotta.
cerca: Created CreatedAtRoute 201 Location intestazione risorsa creata post indirizzo WithName
livello: base
vedi: aspnet.rotte-nome-link, aspnet.ricetta-crud-memoria, http.rest-crea-201

Il corpo è facoltativo: molte API restituiscono l’oggetto creato, con l’id assegnato.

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

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
app.MapGet("/contatti/{id:int}", (int id) => new Contatto(id, "Anna Bianchi")).WithName("contatto");
app.MapPost("/contatti", () => Results.CreatedAtRoute("contatto", new { id = 8 }, new Contatto(8, "Anna Bianchi")));

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("POST /contatti");

record Contatto(int Id, string Nome);
```

```uscita
POST /contatti -> 201 {"id":8,"nome":"Anna Bianchi"} [Location: /contatti/8]
```

## Rispondere con testo o HTML {#ris-testo-html}
sintassi: Results.Text(testo, tipo) · Results.Content(testo, tipo)
cosa: `Results.Text` e `Results.Content` scrivono una stringa con il `Content-Type` che scegli: `text/plain`, `text/html`, `text/csv`. Serve per pagine, CSV e testi non JSON.
cerca: Results.Text Results.Content html text/html text/plain csv content-type stringa pagina risposta testo
livello: base
vedi: aspnet.ris-file, aspnet.ris-oggetto-json, axum.risp-html

Aggiungi `; charset=utf-8` al tipo se il testo contiene lettere accentate.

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
var app = builder.Build();
app.MapGet("/", () => Results.Content("<h1>Rubrica</h1>", "text/html; charset=utf-8"));
app.MapGet("/csv", () => Results.Text("nome,città\nAnna,Roma", "text/csv; charset=utf-8"));

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /", "GET /csv");
```

```uscita
GET / -> 200 <h1>Rubrica</h1>
GET /csv -> 200 nome,città
Anna,Roma
```

## Far scaricare un file {#ris-file}
sintassi: Results.File(byte[] | Stream | percorso, tipo, nomeFile)
cosa: `Results.File` invia un file e, se indichi un nome, aggiunge `Content-Disposition: attachment` così il browser lo scarica invece di mostrarlo.
cerca: Results.File Results.Bytes Results.Stream download scaricare file Content-Disposition attachment nome file csv pdf
concetto: rete.risposta-file
livello: medio
vedi: aspnet.ris-stream, aspnet.ricetta-upload, http.content-disposition

Per file grandi passa uno `Stream` o un percorso: ASP.NET lo invia a pezzi senza caricarlo in memoria.

```csharp
#:sdk Microsoft.NET.Sdk.Web

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
app.MapGet("/contatti.csv", () => Results.File("nome,email\nAnna,anna@example.com"u8.ToArray(), "text/csv", "contatti.csv"));

app.Urls.Add("http://127.0.0.1:0");
await app.StartAsync();
using var client = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var risposta = await client.GetAsync("/contatti.csv");
Console.WriteLine(risposta.Content.Headers.ContentType);
Console.WriteLine(risposta.Content.Headers.ContentDisposition?.FileName);
await app.StopAsync();
```

```uscita
text/csv
contatti.csv
```

## Inviare una risposta a pezzi {#ris-stream}
sintassi: async IAsyncEnumerable<T> Gestore() { … yield return x; }
cosa: Un gestore che restituisce `IAsyncEnumerable<T>` invia gli elementi man mano che li produce, come array JSON, senza costruire prima l’intera lista.
cerca: IAsyncEnumerable yield return streaming risposta a pezzi flusso json lista grande
livello: avanzato
vedi: aspnet.ris-file, cs.flusso-asincrono, axum.risp-stream

Il client può leggere il flusso con `GetFromJsonAsAsyncEnumerable`. Se un errore avviene a metà, la risposta è già partita: lo stato 200 non si può più cambiare.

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

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
app.MapGet("/nomi", Nomi);
// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /nomi");

async IAsyncEnumerable<string> Nomi()
{
    yield return "Anna";
    await Task.Delay(10);
    yield return "Marco";
}
```

```uscita
GET /nomi -> 200 ["Anna","Marco"]
```

## Aggiungere intestazioni alla risposta {#ris-intestazioni}
sintassi: ctx.Response.Headers["X-Nome"] = "valore"
cosa: Dal `HttpContext` si scrivono le intestazioni della risposta prima del corpo. Servono per totali, versioni, cache e cookie.
cerca: Response.Headers intestazione risposta X-Total-Count header aggiungere HttpResponse Cache-Control
livello: base
vedi: aspnet.ric-contesto, aspnet.ricetta-paginazione, axum.risp-intestazioni

Le intestazioni vanno impostate prima che il corpo venga scritto: dopo, la risposta è già in viaggio.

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
var app = builder.Build();
app.MapGet("/contatti", (HttpContext ctx) =>
{
    ctx.Response.Headers["X-Totale"] = "8";
    return "primi 3 contatti";
});

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /contatti");
```

```uscita
GET /contatti -> 200 primi 3 contatti [X-Totale: 8]
```

## Reindirizzare a un altro indirizzo {#ris-redirect}
sintassi: Results.Redirect(indirizzo, permanent: false) · Results.LocalRedirect(percorso)
cosa: `Redirect` risponde 302 (301 se `permanent: true`) con `Location`. `LocalRedirect` accetta solo percorsi dello stesso sito, per evitare redirect aperti.
cerca: Results.Redirect LocalRedirect 301 302 Location reindirizzare open redirect supplied URL not local
concetto: rete.redirect
livello: base
vedi: aspnet.ris-created, http.stato-302, axum.risp-redirect

Se l’indirizzo arriva dall’utente (`?ritorno=…`) usa `LocalRedirect`: `Redirect` lo seguirebbe anche verso un sito esterno, mentre `LocalRedirect` lancia un’eccezione (500) con un indirizzo non locale.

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
var app = builder.Build();
app.MapGet("/vecchia-rubrica", () => Results.Redirect("/contatti", permanent: true));
app.MapGet("/accedi", () => Results.LocalRedirect("/contatti"));

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /vecchia-rubrica", "GET /accedi");
```

```uscita
GET /vecchia-rubrica -> 301 [Location: /contatti]
GET /accedi -> 302 [Location: /contatti]
```
