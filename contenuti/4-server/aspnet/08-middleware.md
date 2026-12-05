---
argomento: middleware
titolo: Middleware
intro: La pipeline delle richieste: ogni middleware vede la richiesta, può passarla al successivo o rispondere da solo. L’ordine in cui li registri è l’ordine in cui girano.
---

## Costruire la pipeline con Use, Map e Run {#mw-pipeline}
sintassi: app.Use((ctx, avanti) => …) · app.Map("/percorso", ramo => …) · app.Run(ctx => …)
cosa: `Use` esegue codice e passa la richiesta al successivo chiamando `avanti`; `Map` apre un ramo per un prefisso; `Run` chiude la pipeline: non ha un successivo.
cerca: Use Map Run pipeline middleware inline RequestDelegate next ramo terminale HttpContext
concetto: rete.middleware
livello: base
vedi: aspnet.mw-ordine, aspnet.mw-classe, node.express-middleware, axum.mw-from-fn

`WebApplication` mette le rotte (`MapGet`) in fondo alla pipeline: un `app.Run` registrato prima le intercetta tutte, anche quelle con una rotta. Per rispondere solo alle richieste senza rotta usa `MapFallback`.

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
app.Use(async (ctx, avanti) => { ctx.Response.Headers["X-Passato"] = "si"; await avanti(); });
app.Map("/saluto", ramo => ramo.Run(ctx => ctx.Response.WriteAsync("ciao dal ramo")));
app.Run(ctx => ctx.Response.WriteAsync("fine della pipeline"));

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /saluto", "GET /altro");
```

```uscita
GET /saluto -> 200 ciao dal ramo [X-Passato: si]
GET /altro -> 200 fine della pipeline [X-Passato: si]
```

## L’ordine dei middleware e il cortocircuito {#mw-ordine}
sintassi: app.Use(async (ctx, avanti) => { if (…) { risposta; return; } await avanti(); })
cosa: Un middleware che non chiama `avanti` interrompe la pipeline: quelli dopo e il gestore non girano. Per questo autenticazione, CORS e gestione errori vanno registrati prima delle rotte.
cerca: ordine middleware cortocircuito short-circuit pipeline 401 non chiamare next UseRouting UseAuthentication sequenza
livello: medio
vedi: aspnet.mw-pipeline, aspnet.auth-richiedi

Ordine tipico: gestione errori, file statici, CORS, autenticazione, autorizzazione, poi le rotte. Con `WebApplication` non servono `UseRouting` e `UseEndpoints`: le aggiunge da sola.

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
app.Use(async (ctx, avanti) =>
{
    if (!ctx.Request.Headers.ContainsKey("X-Chiave")) { ctx.Response.StatusCode = 401; return; }
    await avanti();
});
app.MapGet("/", () => { Console.WriteLine("gestore eseguito"); return "ok"; });

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /", "+X-Chiave: abc", "GET /");
```

```uscita
GET / -> 401
gestore eseguito
GET / -> 200 ok
```

## Scrivere un middleware come classe {#mw-classe}
sintassi: class Nome(RequestDelegate avanti) { public Task InvokeAsync(HttpContext ctx) } · app.UseMiddleware<Nome>()
cosa: Quando il middleware cresce, lo si scrive come classe: riceve il successivo nel costruttore e ha un metodo `InvokeAsync`. Si registra con `UseMiddleware<T>()`.
cerca: UseMiddleware InvokeAsync RequestDelegate middleware classe personalizzato Invoke costruttore primario IMiddleware
livello: medio
vedi: aspnet.mw-pipeline, aspnet.di-iniezione-gestore

Altri servizi arrivano come parametri di `InvokeAsync`, non nel costruttore: il middleware è un singleton. Per avere servizi scoped nel costruttore implementa `IMiddleware` e registralo anche con `AddScoped`.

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
app.UseMiddleware<Versione>();
app.MapGet("/", () => "ok");

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /");

class Versione(RequestDelegate avanti)
{
    public Task InvokeAsync(HttpContext ctx) { ctx.Response.Headers["X-Versione"] = "1"; return avanti(ctx); }
}
```

```uscita
GET / -> 200 ok [X-Versione: 1]
```

## Gestire le eccezioni non previste {#mw-eccezioni}
sintassi: app.UseExceptionHandler(ramo => ramo.Run(ctx => …))
cosa: `UseExceptionHandler` cattura le eccezioni delle rotte e risponde con una pagina o un JSON tuo, senza mostrare i dettagli al client. Va registrato per primo.
cerca: UseExceptionHandler eccezione non gestita 500 errore interno globale developer exception
concetto: errore.personalizzato
livello: base
vedi: aspnet.val-problemdetails, aspnet.ricetta-errori-globali, axum.err-apperror

In sviluppo `WebApplication` attiva da sola la pagina con lo stack (`UseDeveloperExceptionPage`); in produzione tieni solo il gestore. Il dettaglio dell’errore finisce nei log.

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
app.UseExceptionHandler(ramo => ramo.Run(ctx => ctx.Response.WriteAsync("Errore interno")));
app.MapGet("/rompi", string () => throw new InvalidOperationException("boom"));

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /rompi");
```

```uscita
GET /rompi -> 500 Errore interno
```

## Dare un corpo alle risposte di errore vuote {#mw-status-pages}
sintassi: app.UseStatusCodePages("text/plain", "Stato {0}")
cosa: Le risposte 404, 401 e simili escono senza corpo. `UseStatusCodePages` ne aggiunge uno, con il codice al posto di `{0}`.
cerca: UseStatusCodePages UseStatusCodePagesWithReExecute 404 corpo vuoto pagina errore risposta stato testo
livello: medio
vedi: aspnet.rotte-fallback, aspnet.val-problemdetails

Con `AddProblemDetails` e `UseStatusCodePages()` senza argomenti le stesse risposte escono come `application/problem+json`.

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
app.UseStatusCodePages("text/plain", "Stato {0}");
app.MapGet("/", () => "home");

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /", "GET /manca");
```

```uscita
GET / -> 200 home
GET /manca -> 404 Stato 404
```

## Consentire richieste da altri siti con CORS {#mw-cors}
sintassi: builder.Services.AddCors(o => o.AddPolicy("nome", p => p.WithOrigins("https://sito")…)) · app.UseCors("nome")
cosa: Il browser blocca le chiamate verso un altro indirizzo se la risposta non porta `Access-Control-Allow-Origin`. La politica CORS dice quali origini, metodi e intestazioni ammetti.
cerca: CORS AddCors UseCors WithOrigins Access-Control-Allow-Origin preflight cross-origin blocked by CORS policy
concetto: rete.cors
livello: base
vedi: aspnet.ricetta-cors, http.cors-origine, node.server-cors, axum.mw-cors

`UseCors` va prima di autenticazione e rotte. `AllowAnyOrigin` con `AllowCredentials` non è ammesso: ASP.NET Core lancia un errore, e comunque il browser lo rifiuterebbe.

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
builder.Services.AddCors(o => o.AddPolicy("rubrica", p => p.WithOrigins("https://rubrica.example.com").AllowAnyMethod()));
var app = builder.Build();
app.UseCors("rubrica");
app.MapGet("/contatti", () => "elenco");

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("+Origin: https://rubrica.example.com", "GET /contatti");
```

```uscita
GET /contatti -> 200 elenco [Access-Control-Allow-Origin: https://rubrica.example.com]
```

## Comprimere le risposte {#mw-compressione}
sintassi: builder.Services.AddResponseCompression() · app.UseResponseCompression()
cosa: Il middleware comprime in gzip o Brotli le risposte testuali quando il client lo chiede con `Accept-Encoding`. Riduce i dati inviati per JSON e HTML grandi.
cerca: UseResponseCompression AddResponseCompression gzip brotli Accept-Encoding Content-Encoding compressione risposta MimeTypes
concetto: rete.comprimi
livello: avanzato
vedi: aspnet.dist-proxy-intestazioni

Dietro a un reverse proxy come Nginx la compressione conviene farla là. Per le risposte HTTPS serve `EnableForHttps = true`, da usare sapendo i rischi del tipo BREACH.

```csharp
#:sdk Microsoft.NET.Sdk.Web

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddResponseCompression();
var app = builder.Build();
app.UseResponseCompression();
app.MapGet("/testo", () => new string('a', 2000));
app.Urls.Add("http://127.0.0.1:0");
await app.StartAsync();
using var client = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
client.DefaultRequestHeaders.AcceptEncoding.ParseAdd("gzip");
var risposta = await client.GetAsync("/testo");
Console.WriteLine(risposta.Content.Headers.ContentEncoding.Single());
await app.StopAsync();
```

```uscita
gzip
```

## Limitare le richieste per client {#mw-rate-limit}
sintassi: builder.Services.AddRateLimiter(…) · app.UseRateLimiter() · .RequireRateLimiting("nome")
cosa: Il rate limiter conta le richieste in una finestra di tempo e, superato il limite, risponde con il codice scelto, di solito 429. Protegge login e API pubbliche da abusi.
cerca: AddRateLimiter UseRateLimiter AddFixedWindowLimiter PermitLimit 429 too many requests RequireRateLimiting limite richieste abuso
concetto: rete.limita-richieste
livello: medio
da: .NET 7
vedi: aspnet.auth-jwt-emetti, http.stato-429

Il predefinito è 503: imposta `RejectionStatusCode = 429`. Per limitare per indirizzo IP usa `AddPolicy` con `RateLimitPartition.GetFixedWindowLimiter`.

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

using Microsoft.AspNetCore.RateLimiting;
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddRateLimiter(o =>
{
    o.RejectionStatusCode = 429;
    o.AddFixedWindowLimiter("api", l => { l.PermitLimit = 2; l.Window = TimeSpan.FromMinutes(1); });
});
var app = builder.Build();
app.UseRateLimiter();
app.MapGet("/", () => "ok").RequireRateLimiting("api");

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /", "GET /", "GET /");
```

```uscita
GET / -> 200 ok
GET / -> 200 ok
GET / -> 429
```

## Servire file statici dalla cartella wwwroot {#mw-file-statici}
sintassi: app.UseStaticFiles()
cosa: `UseStaticFiles` serve i file della cartella `wwwroot` con il percorso del file: `wwwroot/ciao.txt` risponde su `/ciao.txt`. Le rotte non vengono toccate.
cerca: UseStaticFiles wwwroot file statici css js immagini UseDefaultFiles MapStaticAssets index.html cartella pubblica
concetto: rete.file-statici
livello: base
vedi: aspnet.ricetta-spa, node.server-statici, axum.stat-servedir

I file con estensione sconosciuta non vengono serviti: aggiungi il tipo con `FileExtensionContentTypeProvider`. Dal .NET 9 esiste `MapStaticAssets()`, usato dai modelli con pagine: comprime i file e prepara la cache già in fase di build.

```text prepara
file: wwwroot/ciao.txt
Ciao dalla rubrica
```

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
app.UseStaticFiles();
app.MapGet("/", () => "api");

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /ciao.txt", "GET /");
```

```uscita
GET /ciao.txt -> 200 Ciao dalla rubrica
GET / -> 200 api
```

## Interrompere le richieste troppo lente {#mw-timeout}
sintassi: builder.Services.AddRequestTimeouts() · app.UseRequestTimeouts() · .WithRequestTimeout(TimeSpan)
cosa: Il middleware annulla il `CancellationToken` della richiesta dopo il tempo indicato e, se il gestore lo rispetta, risponde 504. Evita che un gestore lento occupi il server.
cerca: AddRequestTimeouts UseRequestTimeouts WithRequestTimeout timeout richiesta 504 CancellationToken RequestAborted lento
concetto: asincrono.timeout
livello: avanzato
da: .NET 8
vedi: aspnet.ric-contesto, axum.mw-timeout

Il gestore deve passare il token ai metodi asincroni (`Task.Delay(…, ct)`, database, `HttpClient`): senza, l’annullamento non ha effetto.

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
builder.Services.AddRequestTimeouts();
var app = builder.Build();
app.UseRequestTimeouts();
app.MapGet("/lento", async (CancellationToken ct) =>
{
    await Task.Delay(TimeSpan.FromSeconds(10), ct);
    return "finito";
}).WithRequestTimeout(TimeSpan.FromMilliseconds(200));

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /lento");
```

```uscita
GET /lento -> 504
```
