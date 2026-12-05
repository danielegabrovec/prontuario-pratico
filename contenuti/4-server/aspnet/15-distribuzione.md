---
argomento: distribuzione
titolo: Distribuzione
intro: Dal progetto al server: pubblicare i file, configurare Kestrel, metterlo dietro un reverse proxy e confezionarlo in un’immagine. Docker nel dettaglio è nel catalogo `docker`.
---

## Pubblicare l’app in una cartella {#dist-publish}
sintassi: dotnet publish -c Release -o cartella
cosa: `publish` compila in Release e raccoglie in una cartella tutto ciò che serve per eseguire l’app. Sul server servono solo il runtime ASP.NET Core e il comando `dotnet Rubrica.dll`.
cerca: dotnet publish Release cartella output framework-dependent deploy pubblicare runtime server
concetto: build.distribuisci
livello: base
prova: fermo
vedi: dotnet.publish, aspnet.dist-autonoma, aspnet.dist-docker

La cartella contiene anche `appsettings.json` e `web.config` (usato solo da IIS). I file di sviluppo come `launchSettings.json` non vengono copiati.

```bash
dotnet publish -c Release -o pubblicato
dotnet pubblicato/Rubrica.dll
```

## Pubblicare un eseguibile autonomo {#dist-autonoma}
sintassi: dotnet publish -c Release -r linux-x64 --self-contained -p:PublishSingleFile=true
cosa: Con `--self-contained` il runtime è incluso nella cartella: il server non deve avere .NET installato. `PublishSingleFile` riunisce l’app in un solo eseguibile.
cerca: self-contained PublishSingleFile runtime identifier rid linux-x64 win-x64 eseguibile autonomo senza runtime
livello: medio
prova: fermo
vedi: dotnet.publish-autonoma, dotnet.rid, dotnet.publish-file-singolo

La cartella pesa decine di megabyte. `-p:PublishTrimmed=true` la riduce, ma controller e Razor non sono compatibili con il trimming; le Minimal API possono usare Native AOT (modello `webapiaot`).

```bash
dotnet publish -c Release -r linux-x64 --self-contained -p:PublishSingleFile=true -o pubblicato
./pubblicato/Rubrica
```

## Configurare Kestrel {#dist-kestrel}
sintassi: builder.WebHost.ConfigureKestrel(o => o.Limits.… / o.ListenAnyIP(porta))
cosa: Kestrel è il server web integrato. `ConfigureKestrel` imposta limiti (dimensione del corpo, timeout), porte e certificati HTTPS. Il limite predefinito per il corpo è circa 30 MB.
cerca: Kestrel ConfigureKestrel Limits MaxRequestBodySize ListenAnyIP ListenLocalhost 413 limite corpo timeout HTTPS certificato
livello: medio
vedi: aspnet.avvio-porta, aspnet.ricetta-upload

Per accettare più dati su una sola rotta usa l’attributo `RequestSizeLimit` o `DisableRequestSizeLimit`, senza alzare il limite per tutta l’app.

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
builder.WebHost.ConfigureKestrel(o => o.Limits.MaxRequestBodySize = 1024);
var app = builder.Build();
app.MapPost("/carica", async (HttpContext ctx) => $"{(await new StreamReader(ctx.Request.Body).ReadToEndAsync()).Length} caratteri");

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("POST /carica {\"nome\":\"Anna\"}", "POST /carica [" + new string('1', 2000) + "]");
```

```uscita
POST /carica -> 200 15 caratteri
POST /carica -> 413
```

## Mettere l’app dietro un reverse proxy {#dist-proxy-intestazioni}
sintassi: builder.Services.Configure<ForwardedHeadersOptions>(…) · app.UseForwardedHeaders()
cosa: Dietro Nginx o un bilanciatore l’app vede come mittente il proxy. `UseForwardedHeaders` legge `X-Forwarded-For` e `X-Forwarded-Proto` e ripristina indirizzo e schema (http/https) del client vero.
cerca: UseForwardedHeaders ForwardedHeadersOptions X-Forwarded-For X-Forwarded-Proto reverse proxy KnownProxies indirizzo client schema https
livello: avanzato
vedi: aspnet.dist-nginx, aspnet.mw-compressione

Per sicurezza accetta le intestazioni solo dai proxy elencati in `KnownProxies` o `KnownNetworks`: per impostazione predefinita sono fidati solo gli indirizzi locali.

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

using Microsoft.AspNetCore.HttpOverrides;

var builder = WebApplication.CreateBuilder(args);
builder.Services.Configure<ForwardedHeadersOptions>(o => o.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto);
var app = builder.Build();
app.UseForwardedHeaders();
app.MapGet("/", (HttpContext ctx) => $"{ctx.Request.Scheme} da {ctx.Connection.RemoteIpAddress}");

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("+X-Forwarded-For: 203.0.113.9", "+X-Forwarded-Proto: https", "GET /");
```

```uscita
GET / -> 200 https da 203.0.113.9
```

## Configurare Nginx come reverse proxy {#dist-nginx}
sintassi: location / { proxy_pass http://127.0.0.1:5000; }
cosa: Nginx riceve le richieste sulla porta 80 o 443 e le inoltra a Kestrel su una porta locale. Passa le intestazioni `Host` e `X-Forwarded-*` che l’app legge con `UseForwardedHeaders`.
cerca: nginx proxy_pass reverse proxy Kestrel X-Forwarded-For proxy_set_header Linux server_name configurazione inoltra
livello: medio
prova: doc
vedi: aspnet.dist-proxy-intestazioni, aspnet.dist-docker

Per i WebSocket servono anche `proxy_http_version 1.1` e le intestazioni `Upgrade` e `Connection`. Tieni l’app attiva come servizio con systemd.

```text
server {
    listen 80;
    server_name rubrica.example.com;

    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## Confezionare l’app in un’immagine Docker {#dist-docker}
sintassi: FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build · FROM mcr.microsoft.com/dotnet/aspnet:10.0
cosa: Un Dockerfile a due fasi compila con l’immagine SDK e copia il risultato in una immagine `aspnet` più leggera, che contiene solo il runtime. Le immagini .NET ascoltano sulla porta 8080.
cerca: Dockerfile dotnet aspnet sdk multi-stage immagine contenitore 8080 ASPNETCORE_HTTP_PORTS publish docker build
livello: medio
prova: doc
vedi: docker.dockerfile-multistage, docker.dockerfile-expose, aspnet.dist-publish

Dalla versione 8 le immagini ufficiali ascoltano sulla porta 8080 (non più 80): pubblica con `docker run -p 8080:8080`. Includono un utente non amministratore, che si usa con `USER $APP_UID`.

```dockerfile
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY . .
RUN dotnet publish -c Release -o /app

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app .
EXPOSE 8080
USER $APP_UID
ENTRYPOINT ["dotnet", "Rubrica.dll"]
```

## Esporre un controllo di salute {#dist-health}
sintassi: builder.Services.AddHealthChecks() · app.MapHealthChecks("/health")
cosa: L’endpoint di salute risponde `Healthy`, `Degraded` o `Unhealthy` (con 503 se non sano). Docker, Kubernetes e i bilanciatori lo interrogano per sapere se l’app è viva.
cerca: AddHealthChecks MapHealthChecks health check liveness readiness probe Kubernetes Docker HEALTHCHECK AddCheck stato
concetto: rete.controllo-salute
livello: base
vedi: aspnet.ef-adddbcontext, docker.compose-healthcheck

Aggiungi controlli con `AddCheck`, o con pacchetti come `AspNetCore.HealthChecks.*` per database e servizi esterni.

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

using Microsoft.Extensions.Diagnostics.HealthChecks;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddHealthChecks().AddCheck("rubrica", () => HealthCheckResult.Healthy());
var app = builder.Build();
app.MapHealthChecks("/health");

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /health");
```

```uscita
GET /health -> 200 Healthy
```
