---
argomento: autenticazione
titolo: Autenticazione e autorizzazione
intro: Token JWT, cookie, ruoli e policy. Negli esempi con token, `Jwt.Crea(nome, ruoli)` è un aiuto del blocco di preparazione che firma un token valido per l’app di prova. I pacchetti `Microsoft.AspNetCore.Authentication.JwtBearer` si scaricano da NuGet.
---

## Configurare l’autenticazione con token JWT {#auth-jwt-configura}
sintassi: builder.Services.AddAuthentication().AddJwtBearer(o => o.TokenValidationParameters = …)
cosa: `AddJwtBearer` legge l’intestazione `Authorization: Bearer <token>` e verifica firma, emittente, destinatario e scadenza. Senza token valido le rotte protette rispondono 401.
cerca: JwtBearer AddJwtBearer TokenValidationParameters IssuerSigningKey ValidIssuer ValidAudience Bearer token autenticazione 401
concetto: rete.verifica-token
livello: medio
vedi: aspnet.auth-jwt-emetti, aspnet.auth-richiedi, aspnet.ricetta-jwt, http.auth-jwt

La chiave HMAC ha almeno 32 byte e non va scritta nel codice (l’esempio lo fa per restare autonomo): leggila dalla configurazione o dai segreti. `UseAuthentication` e `UseAuthorization` si aggiungono da soli con i servizi; `Chiedi` è l’aiuto del blocco «prepara» che manda la richiesta.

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
#:package Microsoft.AspNetCore.Authentication.JwtBearer@10.0.0

using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddAuthentication().AddJwtBearer(o => o.TokenValidationParameters = new TokenValidationParameters
{
    ValidIssuer = "rubrica", ValidAudience = "rubrica-client",
    IssuerSigningKey = new SymmetricSecurityKey(System.Text.Encoding.UTF8.GetBytes("chiave-segreta-di-prova-da-almeno-32-caratteri")),
});
builder.Services.AddAuthorization();
var app = builder.Build();
app.MapGet("/riservato", () => "dati riservati").RequireAuthorization();
await app.Chiedi("GET /riservato");
```

```uscita
GET /riservato -> 401 [WWW-Authenticate: Bearer]
```

## Creare un token JWT al login {#auth-jwt-emetti}
sintassi: new JsonWebTokenHandler().CreateToken(new SecurityTokenDescriptor { … })
cosa: Dopo aver controllato nome e password, il server firma un token con le informazioni dell’utente (claim), emittente, destinatario e scadenza. Il client lo rimanda a ogni richiesta.
cerca: CreateToken JsonWebTokenHandler SecurityTokenDescriptor SigningCredentials HmacSha256 claim Expires login emettere firmare
livello: medio
vedi: aspnet.auth-jwt-configura, aspnet.ricetta-jwt, aspnet.auth-password-hash

Emittente, destinatario e chiave devono essere identici a quelli di `TokenValidationParameters`, altrimenti la verifica fallisce con 401. Un JWT è firmato, non cifrato: non metterci segreti.

```csharp
#:sdk Microsoft.NET.Sdk.Web
#:package Microsoft.AspNetCore.Authentication.JwtBearer@10.0.0

using System.Security.Claims;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;
// chiave di prova nel codice: in un’app vera arriva dalla configurazione o dai segreti
var chiave = new SymmetricSecurityKey(System.Text.Encoding.UTF8.GetBytes("chiave-segreta-di-prova-da-almeno-32-caratteri"));
var token = new JsonWebTokenHandler().CreateToken(new SecurityTokenDescriptor
{
    Subject = new ClaimsIdentity([new Claim("name", "Anna Bianchi"), new Claim("role", "admin")]),
    Issuer = "rubrica", Audience = "rubrica-client", Expires = DateTime.UtcNow.AddMinutes(30),
    SigningCredentials = new SigningCredentials(chiave, SecurityAlgorithms.HmacSha256),
});
Console.WriteLine(token.Split('.').Length);
```

```uscita
3
```

## Proteggere le rotte con RequireAuthorization {#auth-richiedi}
sintassi: app.MapGet(…).RequireAuthorization() · gruppo.RequireAuthorization()
cosa: `RequireAuthorization` chiede un utente autenticato: senza credenziali valide la risposta è 401. Su un `MapGroup` protegge tutte le rotte del gruppo.
cerca: RequireAuthorization Authorize protezione rotta 401 utente autenticato MapGroup Bearer riservato authorization metadata
livello: base
vedi: aspnet.auth-anonimo, aspnet.auth-policy, aspnet.rotte-gruppi

Il token si manda con l’intestazione `Authorization: Bearer <token>`, scritta nell’esempio come riga che comincia con `+`. Senza `AddAuthorization()` la richiesta dà 500: «Endpoint … contains authorization metadata, but a middleware was not found that supports authorization».

```csharp prepara
static class Jwt
{
    const string Chiave = "chiave-segreta-di-prova-da-almeno-32-caratteri";
    public static readonly Microsoft.IdentityModel.Tokens.TokenValidationParameters Parametri = new()
    {
        ValidIssuer = "rubrica", ValidAudience = "rubrica-client", NameClaimType = "name", RoleClaimType = "role",
        IssuerSigningKey = new Microsoft.IdentityModel.Tokens.SymmetricSecurityKey(System.Text.Encoding.UTF8.GetBytes(Chiave)),
    };
    public static string Crea(string nome, params string[] ruoli) => new Microsoft.IdentityModel.JsonWebTokens.JsonWebTokenHandler().CreateToken(new Microsoft.IdentityModel.Tokens.SecurityTokenDescriptor
    {
        Subject = new System.Security.Claims.ClaimsIdentity(ruoli.Select(r => new System.Security.Claims.Claim("role", r)).Append(new System.Security.Claims.Claim("name", nome))),
        Issuer = "rubrica", Audience = "rubrica-client", Expires = DateTime.UtcNow.AddMinutes(30),
        SigningCredentials = new Microsoft.IdentityModel.Tokens.SigningCredentials(Parametri.IssuerSigningKey, "HS256"),
    });
}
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
#:package Microsoft.AspNetCore.Authentication.JwtBearer@10.0.0

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddAuthentication().AddJwtBearer(o => o.TokenValidationParameters = Jwt.Parametri);
builder.Services.AddAuthorization();
var app = builder.Build();
app.MapGet("/pubblico", () => "per tutti");
app.MapGet("/riservato", () => "dati riservati").RequireAuthorization();

// Chiedi e Jwt.Crea sono aiuti del blocco «prepara»: fanno la richiesta HTTP e firmano un token di prova
await app.Chiedi("GET /pubblico", "GET /riservato", $"+Authorization: Bearer {Jwt.Crea("Anna Bianchi")}", "GET /riservato");
```

```uscita
GET /pubblico -> 200 per tutti
GET /riservato -> 401 [WWW-Authenticate: Bearer]
GET /riservato -> 200 dati riservati
```

## Leggere l’utente e i suoi claim {#auth-claims-utente}
sintassi: (ClaimsPrincipal utente) => utente.Identity?.Name · utente.FindFirst("tipo")?.Value · utente.IsInRole("ruolo")
cosa: Un parametro `ClaimsPrincipal` riceve l’utente della richiesta. I claim sono le informazioni scritte nel token: nome, ruoli, identificativo.
cerca: ClaimsPrincipal User Identity Name FindFirst IsInRole Claims utente corrente HttpContext.User sub nameidentifier
livello: base
vedi: aspnet.auth-richiedi, aspnet.auth-policy

Di norma JwtBearer rinomina i claim standard (`role` diventa un indirizzo lungo): `MapInboundClaims = false` li lascia come nel token, e `NameClaimType` e `RoleClaimType` dicono quali usare per `Identity.Name` e `IsInRole`.

```csharp prepara
static class Jwt
{
    const string Chiave = "chiave-segreta-di-prova-da-almeno-32-caratteri";
    public static readonly Microsoft.IdentityModel.Tokens.TokenValidationParameters Parametri = new()
    {
        ValidIssuer = "rubrica", ValidAudience = "rubrica-client", NameClaimType = "name", RoleClaimType = "role",
        IssuerSigningKey = new Microsoft.IdentityModel.Tokens.SymmetricSecurityKey(System.Text.Encoding.UTF8.GetBytes(Chiave)),
    };
    public static string Crea(string nome, params string[] ruoli) => new Microsoft.IdentityModel.JsonWebTokens.JsonWebTokenHandler().CreateToken(new Microsoft.IdentityModel.Tokens.SecurityTokenDescriptor
    {
        Subject = new System.Security.Claims.ClaimsIdentity(ruoli.Select(r => new System.Security.Claims.Claim("role", r)).Append(new System.Security.Claims.Claim("name", nome))),
        Issuer = "rubrica", Audience = "rubrica-client", Expires = DateTime.UtcNow.AddMinutes(30),
        SigningCredentials = new Microsoft.IdentityModel.Tokens.SigningCredentials(Parametri.IssuerSigningKey, "HS256"),
    });
}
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
#:package Microsoft.AspNetCore.Authentication.JwtBearer@10.0.0

using System.Security.Claims;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddAuthentication().AddJwtBearer(o => { o.MapInboundClaims = false; o.TokenValidationParameters = Jwt.Parametri; });
builder.Services.AddAuthorization();
var app = builder.Build();
app.MapGet("/io", (ClaimsPrincipal utente) => $"{utente.Identity?.Name}, admin={utente.IsInRole("admin")}").RequireAuthorization();

// Chiedi e Jwt.Crea sono aiuti del blocco «prepara»: fanno la richiesta HTTP e firmano un token di prova
await app.Chiedi($"+Authorization: Bearer {Jwt.Crea("Anna Bianchi", "admin")}", "GET /io");
```

```uscita
GET /io -> 200 Anna Bianchi, admin=True
```

## Limitare l’accesso con una policy o un ruolo {#auth-policy}
sintassi: builder.Services.AddAuthorizationBuilder().AddPolicy("nome", p => p.RequireRole("admin")) · .RequireAuthorization("nome")
cosa: Una policy è una regola con nome: ruolo, claim o una condizione tua. Chi è autenticato ma non la soddisfa riceve 403; chi non è autenticato riceve 401.
cerca: AddAuthorizationBuilder AddPolicy RequireRole RequireClaim RequireAssertion policy ruoli 403 forbidden autorizzazione Authorize Roles
livello: medio
da: .NET 8
vedi: aspnet.auth-richiedi, aspnet.auth-claims-utente

Per un controllo veloce `RequireAuthorization(p => p.RequireRole("admin"))` crea la policy sul posto. 401 significa «non so chi sei», 403 «so chi sei ma non puoi».

```csharp prepara
static class Jwt
{
    const string Chiave = "chiave-segreta-di-prova-da-almeno-32-caratteri";
    public static readonly Microsoft.IdentityModel.Tokens.TokenValidationParameters Parametri = new()
    {
        ValidIssuer = "rubrica", ValidAudience = "rubrica-client", NameClaimType = "name", RoleClaimType = "role",
        IssuerSigningKey = new Microsoft.IdentityModel.Tokens.SymmetricSecurityKey(System.Text.Encoding.UTF8.GetBytes(Chiave)),
    };
    public static string Crea(string nome, params string[] ruoli) => new Microsoft.IdentityModel.JsonWebTokens.JsonWebTokenHandler().CreateToken(new Microsoft.IdentityModel.Tokens.SecurityTokenDescriptor
    {
        Subject = new System.Security.Claims.ClaimsIdentity(ruoli.Select(r => new System.Security.Claims.Claim("role", r)).Append(new System.Security.Claims.Claim("name", nome))),
        Issuer = "rubrica", Audience = "rubrica-client", Expires = DateTime.UtcNow.AddMinutes(30),
        SigningCredentials = new Microsoft.IdentityModel.Tokens.SigningCredentials(Parametri.IssuerSigningKey, "HS256"),
    });
}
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
#:package Microsoft.AspNetCore.Authentication.JwtBearer@10.0.0

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddAuthentication().AddJwtBearer(o => { o.MapInboundClaims = false; o.TokenValidationParameters = Jwt.Parametri; });
builder.Services.AddAuthorizationBuilder().AddPolicy("soloAdmin", p => p.RequireRole("admin"));
var app = builder.Build();
app.MapDelete("/contatti/{id}", (int id) => $"eliminato {id}").RequireAuthorization("soloAdmin");

// Chiedi e Jwt.Crea sono aiuti del blocco «prepara»: fanno la richiesta HTTP e firmano un token di prova
await app.Chiedi("DELETE /contatti/1", $"+Authorization: Bearer {Jwt.Crea("Marco Conti", "lettore")}", "DELETE /contatti/1",
    $"+Authorization: Bearer {Jwt.Crea("Anna Bianchi", "admin")}", "DELETE /contatti/1");
```

```uscita
DELETE /contatti/1 -> 401 [WWW-Authenticate: Bearer]
DELETE /contatti/1 -> 403
DELETE /contatti/1 -> 200 eliminato 1
```

## Proteggere tutto tranne alcune rotte {#auth-anonimo}
sintassi: AddAuthorizationBuilder().SetFallbackPolicy(policy) · .AllowAnonymous()
cosa: La policy di riserva si applica a ogni rotta senza regole proprie: richiedendo un utente autenticato, tutto il sito è protetto di base. `AllowAnonymous` apre solo le rotte pubbliche, come il login.
cerca: SetFallbackPolicy FallbackPolicy AllowAnonymous RequireAuthenticatedUser proteggere tutto rotte pubbliche login eccezioni
livello: medio
da: .NET 8
vedi: aspnet.auth-richiedi, aspnet.auth-policy

Protegge anche rotte aggiunte in futuro e dimenticate: è il modo più sicuro di partire.

```csharp prepara
static class Jwt
{
    const string Chiave = "chiave-segreta-di-prova-da-almeno-32-caratteri";
    public static readonly Microsoft.IdentityModel.Tokens.TokenValidationParameters Parametri = new()
    {
        ValidIssuer = "rubrica", ValidAudience = "rubrica-client", NameClaimType = "name", RoleClaimType = "role",
        IssuerSigningKey = new Microsoft.IdentityModel.Tokens.SymmetricSecurityKey(System.Text.Encoding.UTF8.GetBytes(Chiave)),
    };
    public static string Crea(string nome, params string[] ruoli) => new Microsoft.IdentityModel.JsonWebTokens.JsonWebTokenHandler().CreateToken(new Microsoft.IdentityModel.Tokens.SecurityTokenDescriptor
    {
        Subject = new System.Security.Claims.ClaimsIdentity(ruoli.Select(r => new System.Security.Claims.Claim("role", r)).Append(new System.Security.Claims.Claim("name", nome))),
        Issuer = "rubrica", Audience = "rubrica-client", Expires = DateTime.UtcNow.AddMinutes(30),
        SigningCredentials = new Microsoft.IdentityModel.Tokens.SigningCredentials(Parametri.IssuerSigningKey, "HS256"),
    });
}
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
#:package Microsoft.AspNetCore.Authentication.JwtBearer@10.0.0

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddAuthentication().AddJwtBearer(o => o.TokenValidationParameters = Jwt.Parametri);
builder.Services.AddAuthorizationBuilder().SetFallbackPolicy(new Microsoft.AspNetCore.Authorization.AuthorizationPolicyBuilder().RequireAuthenticatedUser().Build());
var app = builder.Build();
app.MapGet("/login", () => "form di accesso").AllowAnonymous();
app.MapGet("/contatti", () => "elenco");

// Chiedi e Jwt.Crea sono aiuti del blocco «prepara»: fanno la richiesta HTTP e firmano un token di prova
await app.Chiedi("GET /login", "GET /contatti", $"+Authorization: Bearer {Jwt.Crea("Anna Bianchi")}", "GET /contatti");
```

```uscita
GET /login -> 200 form di accesso
GET /contatti -> 401 [WWW-Authenticate: Bearer]
GET /contatti -> 200 elenco
```

## Accedere con un cookie di sessione {#auth-cookie}
sintassi: builder.Services.AddAuthentication("Cookies").AddCookie() · ctx.SignInAsync("Cookies", utente)
cosa: Per i siti con pagine, `SignInAsync` crea un cookie cifrato con l’identità dell’utente: il browser lo rimanda da solo a ogni richiesta, senza gestire token a mano.
cerca: AddCookie SignInAsync SignOutAsync cookie autenticazione sessione CookieAuthenticationDefaults login ClaimsPrincipal
concetto: rete.cookie
livello: medio
vedi: aspnet.auth-jwt-configura, http.auth-sessione

Per un sito a pagine un utente non autenticato viene reindirizzato (302) a `/Account/Login`; per un’API conviene rispondere 401, configurando `Events.OnRedirectToLogin`. In produzione usa HTTPS e proteggi con antiforgery le richieste che modificano dati.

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

using System.Security.Claims;
using Microsoft.AspNetCore.Authentication;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddAuthentication("Cookies").AddCookie();
builder.Services.AddAuthorization();
var app = builder.Build();
app.MapPost("/login", (HttpContext ctx) => ctx.SignInAsync("Cookies", new ClaimsPrincipal(new ClaimsIdentity([new Claim(ClaimTypes.Name, "Anna Bianchi")], "Cookies"))));
app.MapGet("/profilo", (ClaimsPrincipal utente) => utente.Identity!.Name).RequireAuthorization();

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("POST /login", "GET /profilo");
```

```uscita
POST /login -> 200
GET /profilo -> 200 Anna Bianchi
```

## Salvare la password con un hash {#auth-password-hash}
sintassi: new PasswordHasher<T>().HashPassword(utente, password) · VerifyHashedPassword(utente, hash, password)
cosa: `PasswordHasher` di ASP.NET Core produce un hash con sale casuale (PBKDF2) e lo verifica. Nel database salvi solo l’hash, mai la password.
cerca: PasswordHasher HashPassword VerifyHashedPassword PBKDF2 hash password sale salt Identity registrazione login
concetto: sicurezza.hash-password
livello: medio
vedi: aspnet.auth-jwt-emetti, aspnet.ricetta-jwt

Ogni chiamata a `HashPassword` dà un testo diverso, perché il sale cambia: si confronta sempre con `VerifyHashedPassword`, non con `==`.

```csharp
#:sdk Microsoft.NET.Sdk.Web

using Microsoft.AspNetCore.Identity;

var hasher = new PasswordHasher<string>();
string hash = hasher.HashPassword("anna", "segreta123");

Console.WriteLine(hasher.VerifyHashedPassword("anna", hash, "segreta123"));
Console.WriteLine(hasher.VerifyHashedPassword("anna", hash, "sbagliata"));
```

```uscita
Success
Failed
```

## Proteggere un gruppo con una chiave API {#auth-api-key}
sintassi: gruppo.AddEndpointFilter(async (ctx, avanti) => … Results.Unauthorized() …)
cosa: Per servizi chiamati da altri programmi una chiave in un’intestazione è spesso sufficiente. Un filtro sul gruppo la controlla prima di ogni gestore.
cerca: api key chiave API intestazione X-Api-Key AddEndpointFilter Unauthorized server filtro gruppo
livello: medio
vedi: aspnet.ric-header, aspnet.rotte-gruppi, aspnet.val-filtro

L’esempio tiene la chiave nel codice e la confronta con `==` solo per semplicità. In un’app vera leggila dalla configurazione e confrontala a tempo costante (`CryptographicOperations.FixedTimeEquals`), per non rivelare quanti caratteri sono giusti.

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
var api = app.MapGroup("/api").AddEndpointFilter(async (ctx, avanti) =>
    ctx.HttpContext.Request.Headers["X-Api-Key"] == "chiave-di-prova" ? await avanti(ctx) : Results.Unauthorized());
api.MapGet("/contatti", () => "elenco");

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /api/contatti", "+X-Api-Key: chiave-di-prova", "GET /api/contatti");
```

```uscita
GET /api/contatti -> 401
GET /api/contatti -> 200 elenco
```
