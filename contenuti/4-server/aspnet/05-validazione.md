---
argomento: validazione
titolo: Validazione e ProblemDetails
intro: Controllare i dati in ingresso e rispondere con errori in formato standard. La validazione integrata delle Minimal API è del .NET 10; per le versioni precedenti ci sono la validazione manuale e i filtri.
---

## Attivare la validazione automatica {#val-attiva}
sintassi: builder.Services.AddValidation()
cosa: Con `AddValidation` le Minimal API controllano gli attributi `DataAnnotations` dei parametri prima di chiamare il gestore. Se qualcosa non va rispondono 400 con l’elenco degli errori.
cerca: AddValidation DataAnnotations Required EmailAddress 400 validazione minimal api errori campi DisableValidation
livello: base
da: .NET 10
vedi: aspnet.val-attributi, aspnet.val-manuale, aspnet.ric-json-corpo

I tipi validati devono essere `public`: un record `internal` viene ignorato senza avvisi. `.DisableValidation()` esclude un singolo endpoint.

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

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddValidation();
var app = builder.Build();
app.MapPost("/contatti", (Contatto c) => $"salvato {c.Nome}");

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("""POST /contatti {"nome":"","email":"x"}""", """POST /contatti {"nome":"Anna","email":"anna@example.com"}""");

public record Contatto([Required] string Nome, [EmailAddress] string Email);
```

```uscita
POST /contatti -> 400 {"title":"One or more validation errors occurred.","errors":{"Nome":["The Nome field is required."],"Email":["The Email field is not a valid e-mail address."]}}
POST /contatti -> 200 salvato Anna
```

## Gli attributi di validazione più usati {#val-attributi}
sintassi: [Required] · [StringLength(max, MinimumLength = n)] · [Range(min, max)] · [RegularExpression("modello")] · [EmailAddress]
cosa: Gli attributi di `System.ComponentModel.DataAnnotations` descrivono le regole sul tipo. `ErrorMessage` sostituisce il messaggio predefinito con il tuo.
cerca: DataAnnotations Required StringLength Range RegularExpression EmailAddress Phone MinLength MaxLength ErrorMessage
livello: base
vedi: aspnet.val-attiva, aspnet.val-ivalidatable

In un record posizionale l’attributo va sul parametro del costruttore, come nell’esempio; in una classe, sulla proprietà.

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

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddValidation();
var app = builder.Build();
app.MapPost("/contatti", (Contatto c) => "ok");

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("""POST /contatti {"nome":"A","telefono":"abc","eta":200}""");
public record Contatto([StringLength(40, MinimumLength = 2, ErrorMessage = "Nome da 2 a 40 lettere")] string Nome,
    [RegularExpression(@"^\d{3} \d{3} \d{4}$", ErrorMessage = "Telefono nel formato 333 000 0101")] string Telefono,
    [Range(0, 120, ErrorMessage = "Età fuori misura")] int Eta);
```

```uscita
POST /contatti -> 400 {"title":"One or more validation errors occurred.","errors":{"Nome":["Nome da 2 a 40 lettere"],"Telefono":["Telefono nel formato 333 000 0101"],"Eta":["Età fuori misura"]}}
```

## Validare parametri di percorso e query {#val-parametri}
sintassi: ([Range(1, 50)] int pagina) => …
cosa: Gli attributi funzionano anche sui parametri semplici, non solo sui campi di un record. Un valore fuori intervallo produce lo stesso 400 con l’elenco degli errori.
cerca: Range parametro query percorso validazione pagina limite intervallo MinLength parametri semplici
livello: medio
da: .NET 10
vedi: aspnet.val-attiva, aspnet.rotte-vincoli

Per scartare la rotta senza un errore dettagliato, un vincolo come `{n:int:range(1,50)}` risponde 404.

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

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddValidation();
var app = builder.Build();
app.MapGet("/contatti", ([Range(1, 50, ErrorMessage = "Pagina da 1 a 50")] int pagina) => $"pagina {pagina}");

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /contatti?pagina=3", "GET /contatti?pagina=99");
```

```uscita
GET /contatti?pagina=3 -> 200 pagina 3
GET /contatti?pagina=99 -> 400 {"title":"One or more validation errors occurred.","errors":{"pagina":["Pagina da 1 a 50"]}}
```

## Controllare una regola su più campi {#val-ivalidatable}
sintassi: IEnumerable<ValidationResult> Validate(ValidationContext contesto)
cosa: Se la regola riguarda più campi insieme, il tipo implementa `IValidatableObject`. Ogni `ValidationResult` indica il messaggio e i campi coinvolti. `AddValidation` e `Validator` la richiamano.
cerca: IValidatableObject Validate ValidationResult ValidationContext regola più campi date inizio fine coerenza
livello: medio
vedi: aspnet.val-attributi, aspnet.val-annidati, aspnet.val-manuale

`Validate` viene chiamato solo se gli attributi dei singoli campi sono tutti soddisfatti.

```csharp
using System.ComponentModel.DataAnnotations;

var evento = new Evento(new DateOnly(2026, 3, 10), new DateOnly(2026, 3, 1));
var errori = new List<ValidationResult>();
Validator.TryValidateObject(evento, new ValidationContext(evento), errori, true);
foreach (var e in errori) Console.WriteLine($"{string.Join(",", e.MemberNames)}: {e.ErrorMessage}");

record Evento(DateOnly Inizio, DateOnly Fine) : IValidatableObject
{
    public IEnumerable<ValidationResult> Validate(ValidationContext contesto)
    {
        if (Fine < Inizio) yield return new("La fine precede l’inizio", [nameof(Fine)]);
    }
}
```

```uscita
Fine: La fine precede l’inizio
```

## Validare oggetti e liste annidati {#val-annidati}
sintassi: record Gruppo(string Nome, List<Membro> Membri)
cosa: La validazione scende nelle proprietà che sono oggetti o liste. Il nome del campo errato indica il percorso, per esempio `Membri[0].Nome`.
cerca: validazione annidata nested lista oggetti figli Membri[0] ValidatableType percorso campo errori
livello: medio
da: .NET 10
vedi: aspnet.val-attributi

Anche i tipi annidati devono essere `public`, altrimenti i loro attributi non vengono controllati.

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

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddValidation();
var app = builder.Build();
app.MapPost("/gruppi", (Gruppo g) => "ok");

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("""POST /gruppi {"nome":"Amici","membri":[{"nome":"Anna"},{"nome":""}]}""");

public record Membro([Required(ErrorMessage = "Nome obbligatorio")] string Nome);
public record Gruppo(string Nome, List<Membro> Membri);
```

```uscita
POST /gruppi -> 400 {"title":"One or more validation errors occurred.","errors":{"Membri[1].Nome":["Nome obbligatorio"]}}
```

## Validare a mano con Validator {#val-manuale}
sintassi: Validator.TryValidateObject(oggetto, new ValidationContext(oggetto), errori, true)
cosa: `Validator` applica gli attributi `DataAnnotations` in qualsiasi punto del codice, anche prima del .NET 10. Restituisce `false` e riempie la lista degli errori.
cerca: Validator TryValidateObject ValidationContext ValidationResult validazione manuale prima di .NET 10 attributi
livello: medio
vedi: aspnet.val-filtro, aspnet.val-attiva, cs.record-valida

Il quarto argomento `true` valida tutte le proprietà; con `false` controlla solo `Required`.

```csharp
using System.ComponentModel.DataAnnotations;

var contatto = new Contatto("", "x");
var errori = new List<ValidationResult>();
bool valido = Validator.TryValidateObject(contatto, new ValidationContext(contatto), errori, true);

Console.WriteLine(valido);
foreach (var e in errori) Console.WriteLine(e.ErrorMessage);

record Contatto(
    [property: Required(ErrorMessage = "Nome obbligatorio")] string Nome,
    [property: EmailAddress(ErrorMessage = "Email non valida")] string Email);
```

```uscita
False
Nome obbligatorio
Email non valida
```

## Rispondere con un errore standard ProblemDetails {#val-problemdetails}
sintassi: builder.Services.AddProblemDetails() · Results.Problem(…) · Results.ValidationProblem(errori)
cosa: ProblemDetails è il formato standard (RFC 9457) per gli errori delle API: `type`, `title`, `status`, `detail`. `AddProblemDetails` lo usa anche per le risposte di errore senza corpo.
cerca: ProblemDetails Results.Problem ValidationProblem RFC 9457 7807 application/problem+json errore standard AddProblemDetails
concetto: errore.personalizzato
livello: medio
vedi: aspnet.mw-eccezioni, aspnet.ricetta-errori-globali, http.rest-errori-problem

`Results.ValidationProblem` accetta un dizionario campo → messaggi. Con `AddProblemDetails` il corpo contiene anche `traceId`, utile per ritrovare la richiesta nei log; l’esempio non lo registra e non lo mostra.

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
app.MapPost("/contatti", () => Results.Problem("Esiste già un contatto con questa email", statusCode: 409, title: "Duplicato"));
app.MapPut("/contatti/1", () => Results.ValidationProblem(new Dictionary<string, string[]> { ["email"] = ["Email non valida"] }));

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("POST /contatti", "PUT /contatti/1");
```

```uscita
POST /contatti -> 409 {"type":"https://tools.ietf.org/html/rfc9110#section-15.5.10","title":"Duplicato","status":409,"detail":"Esiste già un contatto con questa email"}
PUT /contatti/1 -> 400 {"type":"https://tools.ietf.org/html/rfc9110#section-15.5.1","title":"One or more validation errors occurred.","status":400,"errors":{"email":["Email non valida"]}}
```

## Validare con un filtro sull’endpoint {#val-filtro}
sintassi: .AddEndpointFilter(async (contesto, successivo) => …)
cosa: Un filtro gira prima del gestore e può interrompere la richiesta. È il modo di validare nelle versioni precedenti al .NET 10 e serve per regole personali.
cerca: AddEndpointFilter IEndpointFilter EndpointFilterInvocationContext GetArgument filtro endpoint validazione next
livello: avanzato
da: .NET 7
vedi: aspnet.val-manuale, aspnet.val-problemdetails

Il filtro legge i parametri con `contesto.GetArgument<T>(indice)`. Per riusarlo su più rotte mettilo su un `MapGroup`.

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
app.MapPost("/contatti", (Contatto c) => $"salvato {c.Nome}")
   .AddEndpointFilter(async (ctx, avanti) => ctx.GetArgument<Contatto>(0).Nome.Length < 2
       ? Results.ValidationProblem(new Dictionary<string, string[]> { ["nome"] = ["Almeno 2 lettere"] })
       : await avanti(ctx));

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("""POST /contatti {"nome":"A"}""", """POST /contatti {"nome":"Anna"}""");

record Contatto(string Nome);
```

```uscita
POST /contatti -> 400 {"type":"https://tools.ietf.org/html/rfc9110#section-15.5.1","title":"One or more validation errors occurred.","status":400,"errors":{"nome":["Almeno 2 lettere"]}}
POST /contatti -> 200 salvato Anna
```
