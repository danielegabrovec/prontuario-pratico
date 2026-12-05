---
argomento: ricette
titolo: Ricette pronte
intro: Le cose più cercate con ASP.NET Core, ognuna completa e da copiare. Nei programmi completi le richieste partono dal programma stesso, che avvia l’app su una porta libera, la chiama con `HttpClient` e la ferma.
---

## Creare un’API CRUD di contatti con EF Core {#ricetta-crud-contatti}
tipo: ricetta
cosa: Elenca, mostra, crea, modifica ed elimina contatti con rotte REST. I dati stanno in un database SQLite gestito da EF Core, il corpo delle richieste è validato.
cerca: crud rest api contatti ef core sqlite database get post put delete
livello: medio
prova: esegui
vedi: aspnet.ef-adddbcontext, aspnet.val-attiva, aspnet.rotte-gruppi, aspnet.ricetta-crud-memoria

### 1. Definire il modello e il contesto
cosa: `Contatto` è la tabella; `RubricaDb` è la porta d’ingresso al database. Il contesto riceve le opzioni dal contenitore dei servizi.

```csharp
class Contatto { public int Id { get; set; } public string Nome { get; set; } = ""; public string Email { get; set; } = ""; }
class RubricaDb(DbContextOptions<RubricaDb> opzioni) : DbContext(opzioni)
{
    public DbSet<Contatto> Contatti => Set<Contatto>();
}
```

### 2. Registrare i servizi e creare il database
cosa: `AddDbContext` registra il contesto, `AddValidation` attiva i controlli sul corpo. `EnsureCreated` crea il file e le tabelle se mancano.

```csharp
builder.Services.AddValidation();
builder.Services.AddDbContext<RubricaDb>(o => o.UseSqlite("Data Source=rubrica.db"));
var app = builder.Build();
using (var ambito = app.Services.CreateScope())
    ambito.ServiceProvider.GetRequiredService<RubricaDb>().Database.EnsureCreated();
```

### 3. Scrivere le rotte nel gruppo
cosa: `MapGroup` dà il prefisso comune. Ogni gestore chiede il contesto come parametro e usa i metodi asincroni; l’assenza di un contatto diventa 404.

```csharp
var contatti = app.MapGroup("/contatti");
contatti.MapGet("/{id:int}", async (int id, RubricaDb db) =>
    await db.Contatti.FindAsync(id) is Contatto c ? Results.Ok(c) : Results.NotFound());
contatti.MapDelete("/{id:int}", async (int id, RubricaDb db) =>
    await db.Contatti.Where(c => c.Id == id).ExecuteDeleteAsync() > 0 ? Results.NoContent() : Results.NotFound());
```

### Completo

```csharp
#:sdk Microsoft.NET.Sdk.Web
#:package Microsoft.EntityFrameworkCore.Sqlite@10.0.0
#:property PublishAot=false

using System.ComponentModel.DataAnnotations;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddValidation();
builder.Services.AddDbContext<RubricaDb>(o => o.UseSqlite("Data Source=rubrica.db"));
var app = builder.Build();
using (var ambito = app.Services.CreateScope())
    ambito.ServiceProvider.GetRequiredService<RubricaDb>().Database.EnsureCreated();

var contatti = app.MapGroup("/contatti");
contatti.MapGet("/", async (RubricaDb db) => await db.Contatti.OrderBy(c => c.Id).ToListAsync());
contatti.MapGet("/{id:int}", async (int id, RubricaDb db) =>
    await db.Contatti.FindAsync(id) is Contatto c ? Results.Ok(c) : Results.NotFound());
contatti.MapPost("/", async (NuovoContatto nuovo, RubricaDb db) =>
{
    var c = new Contatto { Nome = nuovo.Nome, Email = nuovo.Email };
    db.Contatti.Add(c);
    await db.SaveChangesAsync();
    return Results.Created($"/contatti/{c.Id}", c);
});
contatti.MapPut("/{id:int}", async (int id, NuovoContatto dati, RubricaDb db) =>
{
    var c = await db.Contatti.FindAsync(id);
    if (c is null) return Results.NotFound();
    (c.Nome, c.Email) = (dati.Nome, dati.Email);
    await db.SaveChangesAsync();
    return Results.Ok(c);
});
contatti.MapDelete("/{id:int}", async (int id, RubricaDb db) =>
    await db.Contatti.Where(c => c.Id == id).ExecuteDeleteAsync() > 0 ? Results.NoContent() : Results.NotFound());

// da qui il programma prova l’app da solo con un HttpClient; in un’app vera si chiude con app.Run()
app.Urls.Add("http://127.0.0.1:0");
await app.StartAsync();
using var client = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
async Task Chiedi(string richiesta)
{
    var p = richiesta.Split(' ', 3);
    var messaggio = new HttpRequestMessage(new HttpMethod(p[0]), p[1]);
    if (p.Length > 2) messaggio.Content = new StringContent(p[2], System.Text.Encoding.UTF8, "application/json");
    var risposta = await client.SendAsync(messaggio);
    Console.WriteLine($"{p[0]} {p[1]} -> {(int)risposta.StatusCode} {await risposta.Content.ReadAsStringAsync()}".TrimEnd());
}
await Chiedi("""POST /contatti {"nome":"Anna Bianchi","email":"anna@example.com"}""");
await Chiedi("""POST /contatti {"nome":"","email":"x"}""");
await Chiedi("""PUT /contatti/1 {"nome":"Anna Bianchi","email":"anna.bianchi@example.com"}""");
await Chiedi("GET /contatti");
await Chiedi("DELETE /contatti/1");
await Chiedi("GET /contatti/1");
await app.StopAsync();

public record NuovoContatto(
    [Required(ErrorMessage = "Nome obbligatorio")] string Nome,
    [EmailAddress(ErrorMessage = "Email non valida")] string Email);
class Contatto { public int Id { get; set; } public string Nome { get; set; } = ""; public string Email { get; set; } = ""; }
class RubricaDb(DbContextOptions<RubricaDb> opzioni) : DbContext(opzioni)
{
    public DbSet<Contatto> Contatti => Set<Contatto>();
}
```

```uscita
POST /contatti -> 201 {"id":1,"nome":"Anna Bianchi","email":"anna@example.com"}
POST /contatti -> 400 {"title":"One or more validation errors occurred.","errors":{"Nome":["Nome obbligatorio"],"Email":["Email non valida"]}}
PUT /contatti/1 -> 200 {"id":1,"nome":"Anna Bianchi","email":"anna.bianchi@example.com"}
GET /contatti -> 200 [{"id":1,"nome":"Anna Bianchi","email":"anna.bianchi@example.com"}]
DELETE /contatti/1 -> 204
GET /contatti/1 -> 404
```

## Creare un’API CRUD in memoria {#ricetta-crud-memoria}
tipo: ricetta
cosa: La stessa API REST senza database: i contatti stanno in un servizio singleton con un dizionario thread-safe. Va bene per prototipi e per capire le rotte.
cerca: crud rest api memoria dizionario ConcurrentDictionary singleton prototipo rotte contatti
livello: base
prova: esegui
vedi: aspnet.di-singleton, aspnet.rotte-gruppi, aspnet.ric-json-corpo, aspnet.ricetta-crud-contatti

### 1. Scrivere il servizio con i dati
cosa: `Rubrica` contiene un `ConcurrentDictionary` e un contatore. Essendo un singleton, è condiviso da tutte le richieste: per questo usa tipi sicuri con più thread.

```csharp
class Rubrica
{
    readonly ConcurrentDictionary<int, Contatto> _dati = new();
    int _ultimo;
    public Contatto Aggiungi(NuovoContatto n) { var c = new Contatto(Interlocked.Increment(ref _ultimo), n.Nome, n.Citta); _dati[c.Id] = c; return c; }
    public bool Elimina(int id) => _dati.TryRemove(id, out _);
}
```

### 2. Collegare le rotte
cosa: Ogni verbo ha il suo gestore. `Results.Created` indica dove trovare il contatto nuovo; `Results.NotFound` e `Results.NoContent` coprono assenza ed eliminazione.

```csharp
contatti.MapPost("/", (NuovoContatto n, Rubrica r) => { var c = r.Aggiungi(n); return Results.Created($"/contatti/{c.Id}", c); });
contatti.MapDelete("/{id:int}", (int id, Rubrica r) => r.Elimina(id) ? Results.NoContent() : Results.NotFound());
```

### Completo

```csharp
#:sdk Microsoft.NET.Sdk.Web
#:property PublishAot=false

using System.Collections.Concurrent;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<Rubrica>();
var app = builder.Build();

var contatti = app.MapGroup("/contatti");
contatti.MapGet("/", (Rubrica r) => r.Tutti());
contatti.MapGet("/{id:int}", (int id, Rubrica r) => r.Trova(id) is { } c ? Results.Ok(c) : Results.NotFound());
contatti.MapPost("/", (NuovoContatto n, Rubrica r) => { var c = r.Aggiungi(n); return Results.Created($"/contatti/{c.Id}", c); });
contatti.MapPut("/{id:int}", (int id, NuovoContatto n, Rubrica r) => r.Modifica(id, n) is { } c ? Results.Ok(c) : Results.NotFound());
contatti.MapDelete("/{id:int}", (int id, Rubrica r) => r.Elimina(id) ? Results.NoContent() : Results.NotFound());

// da qui il programma prova l’app da solo con un HttpClient; in un’app vera si chiude con app.Run()
app.Urls.Add("http://127.0.0.1:0");
await app.StartAsync();
using var client = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
async Task Chiedi(string richiesta)
{
    var p = richiesta.Split(' ', 3);
    var messaggio = new HttpRequestMessage(new HttpMethod(p[0]), p[1]);
    if (p.Length > 2) messaggio.Content = new StringContent(p[2], System.Text.Encoding.UTF8, "application/json");
    var risposta = await client.SendAsync(messaggio);
    Console.WriteLine($"{p[0]} {p[1]} -> {(int)risposta.StatusCode} {await risposta.Content.ReadAsStringAsync()}".TrimEnd());
}
await Chiedi("""POST /contatti {"nome":"Anna Bianchi","citta":"Roma"}""");
await Chiedi("""POST /contatti {"nome":"Marco Conti","citta":"Milano"}""");
await Chiedi("""PUT /contatti/2 {"nome":"Marco Conti","citta":"Torino"}""");
await Chiedi("GET /contatti");
await Chiedi("DELETE /contatti/1");
await Chiedi("GET /contatti/1");
await app.StopAsync();

record NuovoContatto(string Nome, string Citta);
record Contatto(int Id, string Nome, string Citta);
class Rubrica
{
    readonly ConcurrentDictionary<int, Contatto> _dati = new();
    int _ultimo;
    public IEnumerable<Contatto> Tutti() => _dati.Values.OrderBy(c => c.Id);
    public Contatto? Trova(int id) => _dati.GetValueOrDefault(id);
    public Contatto Aggiungi(NuovoContatto n) { var c = new Contatto(Interlocked.Increment(ref _ultimo), n.Nome, n.Citta); _dati[c.Id] = c; return c; }
    public Contatto? Modifica(int id, NuovoContatto n) => _dati.ContainsKey(id) ? _dati[id] = new Contatto(id, n.Nome, n.Citta) : null;
    public bool Elimina(int id) => _dati.TryRemove(id, out _);
}
```

```uscita
POST /contatti -> 201 {"id":1,"nome":"Anna Bianchi","citta":"Roma"}
POST /contatti -> 201 {"id":2,"nome":"Marco Conti","citta":"Milano"}
PUT /contatti/2 -> 200 {"id":2,"nome":"Marco Conti","citta":"Torino"}
GET /contatti -> 200 [{"id":1,"nome":"Anna Bianchi","citta":"Roma"},{"id":2,"nome":"Marco Conti","citta":"Torino"}]
DELETE /contatti/1 -> 204
GET /contatti/1 -> 404
```

## Validare i dati e rispondere con 400 {#ricetta-validazione}
tipo: ricetta
cosa: Un’API che rifiuta i dati sbagliati con un 400 che elenca i campi errati, e usa `ProblemDetails` per gli altri errori. I messaggi sono scritti nel tipo, non nei gestori.
cerca: validazione 400 bad request DataAnnotations AddValidation ProblemDetails errori campi messaggi
livello: base
prova: esegui
vedi: aspnet.val-attiva, aspnet.val-attributi, aspnet.val-problemdetails

### 1. Descrivere le regole sul tipo
cosa: Gli attributi dicono che cosa è valido. `ErrorMessage` rende il messaggio leggibile dal client. Il tipo deve essere `public` per essere controllato.

```csharp
public record NuovoContatto(
    [Required(ErrorMessage = "Il nome è obbligatorio")] string Nome,
    [EmailAddress(ErrorMessage = "Email non valida")] string Email,
    [Range(0, 120, ErrorMessage = "Età da 0 a 120")] int Eta);
```

### 2. Attivare la validazione
cosa: Con `AddValidation` il gestore parte solo se il corpo è valido: altrimenti la risposta è già un 400 con `errors`.

```csharp
builder.Services.AddValidation();
app.MapPost("/contatti", (NuovoContatto c) => Results.Created("/contatti/1", c));
```

### 3. Rispondere agli altri errori in formato standard
cosa: `Results.Problem` produce `application/problem+json` con titolo, stato e dettaglio: lo stesso formato dei 400 automatici.

```csharp
app.MapGet("/contatti/{id:int}", (int id) =>
    Results.Problem(statusCode: 404, title: "Contatto non trovato", detail: $"Nessun contatto con id {id}"));
```

### Completo

```csharp
#:sdk Microsoft.NET.Sdk.Web
#:property PublishAot=false

using System.ComponentModel.DataAnnotations;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddValidation();
var app = builder.Build();
app.MapPost("/contatti", (NuovoContatto c) => Results.Created("/contatti/1", c));
app.MapGet("/contatti/{id:int}", (int id) =>
    Results.Problem(statusCode: 404, title: "Contatto non trovato", detail: $"Nessun contatto con id {id}"));

// da qui il programma prova l’app da solo con un HttpClient; in un’app vera si chiude con app.Run()
app.Urls.Add("http://127.0.0.1:0");
await app.StartAsync();
using var client = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
async Task Chiedi(string richiesta)
{
    var p = richiesta.Split(' ', 3);
    var messaggio = new HttpRequestMessage(new HttpMethod(p[0]), p[1]);
    if (p.Length > 2) messaggio.Content = new StringContent(p[2], System.Text.Encoding.UTF8, "application/json");
    var risposta = await client.SendAsync(messaggio);
    Console.WriteLine($"{p[0]} {p[1]} -> {(int)risposta.StatusCode} {await risposta.Content.ReadAsStringAsync()}".TrimEnd());
}
await Chiedi("""POST /contatti {"nome":"","email":"x","eta":200}""");
await Chiedi("""POST /contatti {"nome":"Anna Bianchi","email":"anna@example.com","eta":34}""");
await Chiedi("GET /contatti/9");
await app.StopAsync();

public record NuovoContatto(
    [Required(ErrorMessage = "Il nome è obbligatorio")] string Nome,
    [EmailAddress(ErrorMessage = "Email non valida")] string Email,
    [Range(0, 120, ErrorMessage = "Età da 0 a 120")] int Eta);
```

```uscita
POST /contatti -> 400 {"title":"One or more validation errors occurred.","errors":{"Nome":["Il nome è obbligatorio"],"Email":["Email non valida"],"Eta":["Età da 0 a 120"]}}
POST /contatti -> 201 {"nome":"Anna Bianchi","email":"anna@example.com","eta":34}
GET /contatti/9 -> 404 {"type":"https://tools.ietf.org/html/rfc9110#section-15.5.5","title":"Contatto non trovato","status":404,"detail":"Nessun contatto con id 9"}
```

## Autenticare con JWT: login e rotta protetta {#ricetta-jwt}
tipo: ricetta
cosa: Un login che controlla la password, restituisce un token firmato, e una rotta che si apre solo con quel token nell’intestazione `Authorization`.
cerca: jwt login token bearer autenticazione JwtBearer password hash PasswordHasher rotta protetta 401
livello: medio
prova: esegui
vedi: aspnet.auth-jwt-configura, aspnet.auth-jwt-emetti, aspnet.auth-password-hash, aspnet.auth-richiedi

### 1. Configurare la verifica del token
cosa: Il server controlla firma, emittente e destinatario. `NameClaimType` dice quale claim è il nome dell’utente.

```csharp
builder.Services.AddAuthentication().AddJwtBearer(o =>
{
    o.MapInboundClaims = false;
    o.TokenValidationParameters = new TokenValidationParameters
    {
        ValidIssuer = "rubrica", ValidAudience = "rubrica-client", IssuerSigningKey = chiave, NameClaimType = "name",
    };
});
```

### 2. Controllare la password e firmare il token
cosa: `PasswordHasher` confronta con l’hash salvato; solo se va bene `JsonWebTokenHandler` crea il token con scadenza. Un login errato risponde 401 senza dire se è sbagliato il nome o la password.

```csharp
if (!utenti.TryGetValue(c.Utente, out var hash) || hasher.VerifyHashedPassword(c.Utente, hash, c.Password) == PasswordVerificationResult.Failed)
    return Results.Unauthorized();
```

### 3. Proteggere la rotta
cosa: `RequireAuthorization` chiude la rotta ai non autenticati; il gestore legge il nome dal `ClaimsPrincipal`.

```csharp
app.MapGet("/profilo", (ClaimsPrincipal utente) => $"ciao {utente.Identity?.Name}").RequireAuthorization();
```

### Completo

```csharp
#:sdk Microsoft.NET.Sdk.Web
#:package Microsoft.AspNetCore.Authentication.JwtBearer@10.0.0
#:property PublishAot=false

using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Identity;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

// chiave di prova nel codice: in un’app vera arriva dalla configurazione o dai segreti
var chiave = new SymmetricSecurityKey(Encoding.UTF8.GetBytes("chiave-segreta-di-prova-da-almeno-32-caratteri"));
var hasher = new PasswordHasher<string>();
var utenti = new Dictionary<string, string> { ["anna"] = hasher.HashPassword("anna", "segreta123") };

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddAuthentication().AddJwtBearer(o =>
{
    o.MapInboundClaims = false;
    o.TokenValidationParameters = new TokenValidationParameters
    {
        ValidIssuer = "rubrica", ValidAudience = "rubrica-client", IssuerSigningKey = chiave, NameClaimType = "name",
    };
});
builder.Services.AddAuthorization();
var app = builder.Build();

app.MapPost("/login", (Credenziali c) =>
{
    if (!utenti.TryGetValue(c.Utente, out var hash) || hasher.VerifyHashedPassword(c.Utente, hash, c.Password) == PasswordVerificationResult.Failed)
        return Results.Unauthorized();
    var token = new JsonWebTokenHandler().CreateToken(new SecurityTokenDescriptor
    {
        Subject = new ClaimsIdentity([new Claim("name", c.Utente)]),
        Issuer = "rubrica", Audience = "rubrica-client", Expires = DateTime.UtcNow.AddMinutes(30),
        SigningCredentials = new SigningCredentials(chiave, SecurityAlgorithms.HmacSha256),
    });
    return Results.Ok(new { token });
});
app.MapGet("/profilo", (ClaimsPrincipal utente) => $"ciao {utente.Identity?.Name}").RequireAuthorization();

// da qui il programma prova l’app da solo con un HttpClient; in un’app vera si chiude con app.Run()
app.Urls.Add("http://127.0.0.1:0");
await app.StartAsync();
using var client = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var errato = await client.PostAsJsonAsync("/login", new Credenziali("anna", "sbagliata"));
Console.WriteLine($"login con password errata -> {(int)errato.StatusCode}");
var giusto = await client.PostAsJsonAsync("/login", new Credenziali("anna", "segreta123"));
var token = (await giusto.Content.ReadFromJsonAsync<Dictionary<string, string>>())!["token"];
Console.WriteLine($"profilo senza token -> {(int)(await client.GetAsync("/profilo")).StatusCode}");
client.DefaultRequestHeaders.Authorization = new("Bearer", token);
Console.WriteLine($"profilo con token -> {await client.GetStringAsync("/profilo")}");
await app.StopAsync();

record Credenziali(string Utente, string Password);
```

```uscita
login con password errata -> 401
profilo senza token -> 401
profilo con token -> ciao anna
```

## Caricare un file sul server {#ricetta-upload}
tipo: ricetta
cosa: Una rotta che riceve un file da un modulo `multipart/form-data`, lo salva in una cartella con un nome sicuro e risponde con nome e dimensione.
cerca: upload file IFormFile multipart form-data caricare salvare cartella CopyToAsync DisableAntiforgery allegato
concetto: rete.carica-file
livello: medio
prova: esegui
vedi: aspnet.ric-form, aspnet.dist-kestrel, aspnet.ris-file

### 1. Ricevere il file
cosa: Un parametro `IFormFile` riceve il file del campo con lo stesso nome. Per le API chiamate da codice si disattiva il controllo antiforgery.

```csharp
app.MapPost("/carica", async (IFormFile file) => { /* … */ }).DisableAntiforgery();
```

### 2. Salvarlo con un nome sicuro
cosa: Il nome inviato dal client non è affidabile: `Path.GetFileName` toglie eventuali cartelle (`../../x`). Il file si copia in uno stream, senza caricarlo tutto in memoria.

```csharp
var nome = Path.GetFileName(file.FileName);
await using var uscita = File.Create(Path.Combine(cartella, nome));
await file.CopyToAsync(uscita);
```

### Completo

```csharp
#:sdk Microsoft.NET.Sdk.Web
#:property PublishAot=false

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
var cartella = Directory.CreateTempSubdirectory("caricati").FullName;

app.MapPost("/carica", async (IFormFile file) =>
{
    if (file.Length == 0) return Results.Text("File vuoto", statusCode: 400);
    var nome = Path.GetFileName(file.FileName);
    await using var uscita = File.Create(Path.Combine(cartella, nome));
    await file.CopyToAsync(uscita);
    return Results.Text($"salvato {nome} ({file.Length} byte)");
}).DisableAntiforgery();

// da qui il programma prova l’app da solo con un HttpClient; in un’app vera si chiude con app.Run()
app.Urls.Add("http://127.0.0.1:0");
await app.StartAsync();
using var client = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var csv = "nome,email\nAnna,anna@example.com"u8.ToArray();
var modulo = new MultipartFormDataContent { { new ByteArrayContent(csv), "file", "../contatti.csv" } };
var risposta = await client.PostAsync("/carica", modulo);
Console.WriteLine(await risposta.Content.ReadAsStringAsync());
Console.WriteLine(File.Exists(Path.Combine(cartella, "contatti.csv")));
await app.StopAsync();
Directory.Delete(cartella, true);
```

```uscita
salvato contatti.csv (32 byte)
True
```

## Dividere un elenco in pagine {#ricetta-paginazione}
tipo: ricetta
cosa: Un elenco con `?pagina=2&perPagina=3`: i valori si limitano a un intervallo ragionevole e la risposta porta nelle intestazioni il totale dei contatti e delle pagine.
cerca: paginazione pagina perPagina Skip Take X-Totale intestazioni elenco lunghe limite Clamp
livello: base
prova: esegui
vedi: aspnet.ef-pagina-filtri, aspnet.ris-intestazioni, aspnet.rotte-query, http.rest-paginazione

### 1. Limitare i parametri
cosa: Un client può chiedere `perPagina=1000000`: `Math.Clamp` impone un massimo. Anche la pagina minima è 1.

```csharp
perPagina = Math.Clamp(perPagina, 1, 50);
pagina = Math.Max(pagina, 1);
```

### 2. Mettere i totali nelle intestazioni
cosa: Il corpo resta un array semplice; il numero di contatti e di pagine viaggia in `X-Totale` e `X-Pagine`, così il client sa quando fermarsi.

```csharp
ctx.Response.Headers["X-Totale"] = nomi.Count.ToString();
ctx.Response.Headers["X-Pagine"] = ((nomi.Count + perPagina - 1) / perPagina).ToString();
return nomi.Skip((pagina - 1) * perPagina).Take(perPagina);
```

### Completo

```csharp
#:sdk Microsoft.NET.Sdk.Web
#:property PublishAot=false

var nomi = new List<string> { "Anna Bianchi", "Marco Conti", "Giulia Amato", "Luca Ferri", "Sara Bruni", "Paolo Galli", "Elena Costa", "Davide Marini" };

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
app.MapGet("/contatti", (HttpContext ctx, int pagina = 1, int perPagina = 3) =>
{
    perPagina = Math.Clamp(perPagina, 1, 50);
    pagina = Math.Max(pagina, 1);
    ctx.Response.Headers["X-Totale"] = nomi.Count.ToString();
    ctx.Response.Headers["X-Pagine"] = ((nomi.Count + perPagina - 1) / perPagina).ToString();
    return nomi.Skip((pagina - 1) * perPagina).Take(perPagina);
});

// da qui il programma prova l’app da solo con un HttpClient; in un’app vera si chiude con app.Run()
app.Urls.Add("http://127.0.0.1:0");
await app.StartAsync();
using var client = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
async Task Chiedi(string percorso)
{
    var risposta = await client.GetAsync(percorso);
    var intestazioni = string.Concat(risposta.Headers.Where(h => h.Key.StartsWith("X-")).Select(h => $" [{h.Key}: {string.Join(",", h.Value)}]"));
    Console.WriteLine($"GET {percorso} -> {(int)risposta.StatusCode} {await risposta.Content.ReadAsStringAsync()}{intestazioni}");
}
await Chiedi("/contatti");
await Chiedi("/contatti?pagina=3&perPagina=3");
await Chiedi("/contatti?pagina=9&perPagina=3");
await app.StopAsync();
```

```uscita
GET /contatti -> 200 ["Anna Bianchi","Marco Conti","Giulia Amato"] [X-Totale: 8] [X-Pagine: 3]
GET /contatti?pagina=3&perPagina=3 -> 200 ["Elena Costa","Davide Marini"] [X-Totale: 8] [X-Pagine: 3]
GET /contatti?pagina=9&perPagina=3 -> 200 [] [X-Totale: 8] [X-Pagine: 3]
```

## Abilitare CORS per un front-end {#ricetta-cors}
tipo: ricetta
cosa: Un’API che accetta chiamate dal browser solo da un sito noto, con metodi e intestazioni elencati. Il programma prova anche la richiesta preliminare (preflight) che il browser manda da solo.
cerca: CORS front-end preflight OPTIONS Access-Control-Allow-Origin browser cross-origin WithOrigins blocked by CORS policy
livello: medio
prova: esegui
vedi: aspnet.mw-cors, http.cors-preflight, http.cors-origine

### 1. Definire la politica
cosa: `WithOrigins` elenca i siti ammessi, `WithMethods` e `WithHeaders` i metodi e le intestazioni. Meno si concede, meglio è.

```csharp
builder.Services.AddCors(o => o.AddPolicy("front", p => p
    .WithOrigins("https://rubrica.example.com")
    .WithMethods("GET", "POST")
    .WithHeaders("Content-Type")));
```

### 2. Applicarla prima delle rotte
cosa: `UseCors` risponde da solo alla richiesta preliminare e aggiunge le intestazioni alle risposte vere.

```csharp
app.UseCors("front");
```

### Completo

```csharp
#:sdk Microsoft.NET.Sdk.Web

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddCors(o => o.AddPolicy("front", p => p
    .WithOrigins("https://rubrica.example.com")
    .WithMethods("GET", "POST")
    .WithHeaders("Content-Type")));
var app = builder.Build();
app.UseCors("front");
app.MapGet("/contatti", () => "elenco");

// da qui il programma prova l’app da solo con un HttpClient; in un’app vera si chiude con app.Run()
app.Urls.Add("http://127.0.0.1:0");
await app.StartAsync();
using var client = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
async Task Prova(HttpMethod metodo, string origine, params (string, string)[] altre)
{
    var richiesta = new HttpRequestMessage(metodo, "/contatti");
    richiesta.Headers.Add("Origin", origine);
    foreach (var (nome, valore) in altre) richiesta.Headers.Add(nome, valore);
    var risposta = await client.SendAsync(richiesta);
    var cors = risposta.Headers.Where(h => h.Key.StartsWith("Access-Control-")).OrderBy(h => h.Key);
    Console.WriteLine($"{metodo} da {origine} -> {(int)risposta.StatusCode}");
    foreach (var h in cors) Console.WriteLine($"  {h.Key}: {string.Join(",", h.Value)}");
}
await Prova(HttpMethod.Get, "https://rubrica.example.com");
await Prova(HttpMethod.Get, "https://altro.example.com");
await Prova(HttpMethod.Options, "https://rubrica.example.com", ("Access-Control-Request-Method", "POST"), ("Access-Control-Request-Headers", "content-type"));
await app.StopAsync();
```

```uscita
GET da https://rubrica.example.com -> 200
  Access-Control-Allow-Origin: https://rubrica.example.com
GET da https://altro.example.com -> 200
OPTIONS da https://rubrica.example.com -> 204
  Access-Control-Allow-Headers: Content-Type
  Access-Control-Allow-Methods: GET,POST
  Access-Control-Allow-Origin: https://rubrica.example.com
```

## Gestire gli errori in un punto solo {#ricetta-errori-globali}
tipo: ricetta
cosa: Le eccezioni delle rotte finiscono in un gestore unico che le trasforma in risposte JSON uniformi: 404 per un’assenza prevista, 500 senza dettagli interni per tutto il resto.
cerca: IExceptionHandler UseExceptionHandler AddExceptionHandler eccezione globale errori 404 500 ProblemDetails gestore centrale
concetto: errore.personalizzato
livello: medio
da: .NET 8
prova: esegui
vedi: aspnet.mw-eccezioni, aspnet.val-problemdetails, aspnet.avvio-log

### 1. Definire un’eccezione per il caso previsto
cosa: Un tipo dedicato distingue l’errore del dominio (contatto assente) da un guasto vero. Il messaggio può essere mostrato al client.

```csharp
class ContattoNonTrovato(int id) : Exception($"Nessun contatto con id {id}");
```

### 2. Scrivere il gestore
cosa: `IExceptionHandler` riceve l’eccezione e scrive la risposta. Restituendo `true` dice che l’ha gestita. Il dettaglio interno non esce mai verso il client.

```csharp
class GestoreErrori : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(HttpContext ctx, Exception e, CancellationToken ct) { /* … */ return true; }
}
```

### 3. Registrarlo
cosa: `AddExceptionHandler` lo aggiunge al contenitore e `UseExceptionHandler()` senza argomenti lo attiva. Va messo prima delle rotte.

```csharp
builder.Services.AddExceptionHandler<GestoreErrori>();
app.UseExceptionHandler();
```

### Completo

```csharp
#:sdk Microsoft.NET.Sdk.Web
#:property PublishAot=false

using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<GestoreErrori>();
var app = builder.Build();
app.UseExceptionHandler();
app.MapGet("/contatti/{id:int}", (int id) => id == 1 ? "Anna Bianchi" : throw new ContattoNonTrovato(id));
app.MapGet("/rompi", string () => throw new InvalidOperationException("dettaglio interno"));

// da qui il programma prova l’app da solo con un HttpClient; in un’app vera si chiude con app.Run()
app.Urls.Add("http://127.0.0.1:0");
await app.StartAsync();
using var client = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
foreach (var percorso in new[] { "/contatti/1", "/contatti/9", "/rompi" })
{
    var risposta = await client.GetAsync(percorso);
    Console.WriteLine($"GET {percorso} -> {(int)risposta.StatusCode} {await risposta.Content.ReadAsStringAsync()}");
}
await app.StopAsync();

class ContattoNonTrovato(int id) : Exception($"Nessun contatto con id {id}");
class GestoreErrori : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(HttpContext ctx, Exception e, CancellationToken ct)
    {
        var previsto = e is ContattoNonTrovato;
        ctx.Response.StatusCode = previsto ? 404 : 500;
        await ctx.Response.WriteAsJsonAsync(new ProblemDetails
        {
            Status = ctx.Response.StatusCode,
            Title = previsto ? "Contatto non trovato" : "Errore interno",
            Detail = previsto ? e.Message : null,
        }, ct);
        return true;
    }
}
```

```uscita
GET /contatti/1 -> 200 Anna Bianchi
GET /contatti/9 -> 404 {"title":"Contatto non trovato","status":404,"detail":"Nessun contatto con id 9"}
GET /rompi -> 500 {"title":"Errore interno","status":500}
```

## Cercare e ordinare con la query string {#ricetta-ricerca}
tipo: ricetta
cosa: Un elenco filtrabile per testo e città e ordinabile per nome o città, con direzione crescente o decrescente. I filtri si accumulano solo se presenti.
cerca: ricerca filtro ordinamento query string Contains OrderBy OrderByDescending ordina LINQ elenco
livello: base
prova: esegui
vedi: aspnet.rotte-query, aspnet.ef-pagina-filtri, aspnet.ricetta-paginazione

### 1. Partire da tutto e restringere
cosa: La query parte da tutti i contatti; ogni filtro la restringe solo se il parametro è presente. Con EF Core parti da `db.Contatti`, non da `AsEnumerable()`: la catena diventa una sola `SELECT … WHERE`.

```csharp
var elenco = contatti.AsEnumerable();
if (!string.IsNullOrWhiteSpace(q)) elenco = elenco.Where(c => c.Nome.Contains(q, StringComparison.OrdinalIgnoreCase));
if (citta is not null) elenco = elenco.Where(c => c.Citta == citta);
```

### 2. Ordinare per il campo scelto
cosa: Una funzione sceglie la chiave di ordinamento; un valore sconosciuto ricade sul nome, senza errori. `decrescente` inverte l’ordine.

```csharp
Func<Contatto, string> chiave = ordina == "citta" ? c => c.Citta : c => c.Nome;
elenco = decrescente ? elenco.OrderByDescending(chiave) : elenco.OrderBy(chiave);
```

### Completo

```csharp
#:sdk Microsoft.NET.Sdk.Web
#:property PublishAot=false

var contatti = new List<Contatto>
{
    new("Anna Bianchi", "Roma"), new("Marco Conti", "Milano"), new("Giulia Amato", "Roma"), new("Luca Ferri", "Torino"),
    new("Sara Bruni", "Milano"), new("Paolo Galli", "Roma"), new("Elena Costa", "Torino"), new("Davide Marini", "Milano"),
};

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
app.MapGet("/contatti", (string? q, string? citta, string ordina = "nome", bool decrescente = false) =>
{
    var elenco = contatti.AsEnumerable();
    if (!string.IsNullOrWhiteSpace(q)) elenco = elenco.Where(c => c.Nome.Contains(q, StringComparison.OrdinalIgnoreCase));
    if (citta is not null) elenco = elenco.Where(c => c.Citta == citta);
    Func<Contatto, string> chiave = ordina == "citta" ? c => c.Citta : c => c.Nome;
    elenco = decrescente ? elenco.OrderByDescending(chiave) : elenco.OrderBy(chiave);
    return elenco.Select(c => c.Nome);
});

// da qui il programma prova l’app da solo con un HttpClient; in un’app vera si chiude con app.Run()
app.Urls.Add("http://127.0.0.1:0");
await app.StartAsync();
using var client = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
foreach (var percorso in new[] { "/contatti?citta=Roma", "/contatti?q=ar&decrescente=true", "/contatti?citta=Torino&ordina=citta" })
    Console.WriteLine($"{percorso} -> {await client.GetStringAsync(percorso)}");
await app.StopAsync();

record Contatto(string Nome, string Citta);
```

```uscita
/contatti?citta=Roma -> ["Anna Bianchi","Giulia Amato","Paolo Galli"]
/contatti?q=ar&decrescente=true -> ["Sara Bruni","Marco Conti","Davide Marini"]
/contatti?citta=Torino&ordina=citta -> ["Luca Ferri","Elena Costa"]
```

## Versionare l’API con i gruppi {#ricetta-versioni}
tipo: ricetta
cosa: Due versioni della stessa risorsa convivono sotto `/api/v1` e `/api/v2`. La vecchia risponde con un’intestazione che avvisa i client di passare alla nuova.
cerca: versioni API versioning v1 v2 MapGroup deprecata prefisso compatibilità intestazione filtro
livello: medio
prova: esegui
vedi: aspnet.rotte-gruppi, aspnet.ris-intestazioni, http.rest-versioni

### 1. Un gruppo per versione
cosa: Ogni versione ha il suo `MapGroup` con rotte e forma dei dati propri. I gestori comuni si condividono come metodi.

```csharp
var v1 = app.MapGroup("/api/v1");
var v2 = app.MapGroup("/api/v2");
```

### 2. Segnalare la versione vecchia
cosa: Un filtro sul gruppo `v1` aggiunge `X-Deprecata` a ogni risposta, senza toccare i singoli gestori.

```csharp
v1.AddEndpointFilter(async (ctx, avanti) =>
{
    ctx.HttpContext.Response.Headers["X-Deprecata"] = "usa /api/v2";
    return await avanti(ctx);
});
```

### Completo

```csharp
#:sdk Microsoft.NET.Sdk.Web
#:property PublishAot=false

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

var v1 = app.MapGroup("/api/v1");
v1.MapGet("/contatti", () => new[] { "Anna Bianchi", "Marco Conti" });
v1.AddEndpointFilter(async (ctx, avanti) =>
{
    ctx.HttpContext.Response.Headers["X-Deprecata"] = "usa /api/v2";
    return await avanti(ctx);
});

var v2 = app.MapGroup("/api/v2");
v2.MapGet("/contatti", () => new[] { new Contatto("Anna Bianchi", "Roma"), new Contatto("Marco Conti", "Milano") });

// da qui il programma prova l’app da solo con un HttpClient; in un’app vera si chiude con app.Run()
app.Urls.Add("http://127.0.0.1:0");
await app.StartAsync();
using var client = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
foreach (var percorso in new[] { "/api/v1/contatti", "/api/v2/contatti" })
{
    var risposta = await client.GetAsync(percorso);
    var avviso = risposta.Headers.TryGetValues("X-Deprecata", out var valori) ? $" [X-Deprecata: {valori.First()}]" : "";
    Console.WriteLine($"GET {percorso} -> {await risposta.Content.ReadAsStringAsync()}{avviso}");
}
await app.StopAsync();

record Contatto(string Nome, string Citta);
```

```uscita
GET /api/v1/contatti -> ["Anna Bianchi","Marco Conti"] [X-Deprecata: usa /api/v2]
GET /api/v2/contatti -> [{"nome":"Anna Bianchi","citta":"Roma"},{"nome":"Marco Conti","citta":"Milano"}]
```

## Eseguire un’attività periodica in background {#ricetta-background}
tipo: ricetta
cosa: Un servizio parte con l’app, esegue un lavoro a intervalli regolari con `PeriodicTimer` e si ferma da solo all’arresto. Una rotta mostra che il lavoro gira.
cerca: BackgroundService PeriodicTimer AddHostedService attività periodica timer worker sfondo intervalli pulizia
concetto: asincrono.ripeti
livello: medio
prova: esegui
vedi: aspnet.di-servizio-sfondo, aspnet.avvio-ciclo-vita, aspnet.di-singleton

### 1. Condividere lo stato con un singleton
cosa: Il servizio e le rotte vivono in contesti diversi: parlano attraverso un oggetto singleton registrato nel contenitore. Il contatore usa `Interlocked`, sicuro con più thread.

```csharp
class Statistiche { int _n; public int Esecuzioni => _n; public void Registra() => Interlocked.Increment(ref _n); }
```

### 2. Scrivere il ciclo del servizio
cosa: `WaitForNextTickAsync` aspetta il prossimo intervallo e termina con un’eccezione quando il token viene annullato: così il ciclo finisce con l’arresto dell’app.

```csharp
using var timer = new PeriodicTimer(TimeSpan.FromMilliseconds(100));
while (await timer.WaitForNextTickAsync(ct)) statistiche.Registra();
```

### Completo

```csharp
#:sdk Microsoft.NET.Sdk.Web

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<Statistiche>();
builder.Services.AddHostedService<Controllo>();
var app = builder.Build();
app.MapGet("/controlli", (Statistiche s) => s.Esecuzioni >= 2 ? "il servizio gira" : "troppo presto");

// da qui il programma prova l’app da solo con un HttpClient; in un’app vera si chiude con app.Run()
app.Urls.Add("http://127.0.0.1:0");
await app.StartAsync();
await Task.Delay(500);
using var client = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await client.GetStringAsync("/controlli"));
await app.StopAsync();

class Statistiche
{
    int _n;
    public int Esecuzioni => _n;
    public void Registra() => Interlocked.Increment(ref _n);
}
class Controllo(Statistiche statistiche) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        using var timer = new PeriodicTimer(TimeSpan.FromMilliseconds(100));
        while (await timer.WaitForNextTickAsync(ct)) statistiche.Registra();
    }
}
```

```uscita
il servizio gira
```

## Mettere in cache le risposte {#ricetta-cache}
tipo: ricetta
cosa: L’output caching salva la risposta di una rotta per un tempo stabilito: le richieste successive non rieseguono il gestore. Una scrittura svuota la cache con un tag.
cerca: AddOutputCache UseOutputCache CacheOutput cache risposta Expire Tag EvictByTagAsync IOutputCacheStore prestazioni
livello: avanzato
da: .NET 7
prova: esegui
vedi: aspnet.mw-pipeline, aspnet.ris-intestazioni

### 1. Attivare la cache
cosa: `AddOutputCache` registra il servizio e `UseOutputCache` il middleware. La rotta sceglie di usarlo con `CacheOutput`, indicando scadenza e tag.

```csharp
builder.Services.AddOutputCache();
app.UseOutputCache();
app.MapGet("/contatti", () => $"elenco, generato la volta {++generazioni}")
   .CacheOutput(p => p.Expire(TimeSpan.FromSeconds(30)).Tag("contatti"));
```

### 2. Svuotare la cache quando i dati cambiano
cosa: Chi modifica i dati chiede allo store di eliminare tutte le risposte con quel tag: la lettura dopo la scrittura ricalcola e non mostra dati vecchi.

```csharp
app.MapPost("/contatti", async (IOutputCacheStore cache, CancellationToken ct) =>
{
    await cache.EvictByTagAsync("contatti", ct);
    return Results.NoContent();
});
```

### Completo

```csharp
#:sdk Microsoft.NET.Sdk.Web

using Microsoft.AspNetCore.OutputCaching;

var generazioni = 0;
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddOutputCache();
var app = builder.Build();
app.UseOutputCache();
app.MapGet("/contatti", () => $"elenco, generato la volta {++generazioni}")
   .CacheOutput(p => p.Expire(TimeSpan.FromSeconds(30)).Tag("contatti"));
app.MapPost("/contatti", async (IOutputCacheStore cache, CancellationToken ct) =>
{
    await cache.EvictByTagAsync("contatti", ct);
    return Results.NoContent();
});

// da qui il programma prova l’app da solo con un HttpClient; in un’app vera si chiude con app.Run()
app.Urls.Add("http://127.0.0.1:0");
await app.StartAsync();
using var client = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await client.GetStringAsync("/contatti"));
Console.WriteLine(await client.GetStringAsync("/contatti"));
await client.PostAsync("/contatti", null);
Console.WriteLine(await client.GetStringAsync("/contatti"));
await app.StopAsync();
```

```uscita
elenco, generato la volta 1
elenco, generato la volta 1
elenco, generato la volta 2
```

## Servire un front-end statico con l’API {#ricetta-spa}
tipo: ricetta
cosa: Una sola app serve la pagina del front-end da `wwwroot` e le rotte `/api`. Ogni indirizzo sconosciuto riceve `index.html`, così il router del front-end funziona; sotto `/api` resta il 404.
cerca: SPA front-end statico wwwroot index.html MapFallbackToFile UseStaticFiles UseDefaultFiles react routing fallback
livello: medio
prova: esegui
vedi: aspnet.mw-file-statici, aspnet.rotte-fallback, aspnet.rotte-gruppi

### 1. Servire la cartella wwwroot
cosa: `UseDefaultFiles` fa rispondere `/` con `index.html`; `UseStaticFiles` serve gli altri file (script, stili, immagini).

```csharp
app.UseDefaultFiles();
app.UseStaticFiles();
```

### 2. Rotte API e fallback
cosa: Il gruppo `/api` ha un suo fallback che risponde 404: così un errore di battitura in un indirizzo API non restituisce la pagina HTML. Tutto il resto cade nel fallback sul file.

```csharp
var api = app.MapGroup("/api");
api.MapGet("/contatti", () => new[] { "Anna Bianchi", "Marco Conti" });
api.MapFallback(() => Results.NotFound());
app.MapFallbackToFile("index.html");
```

### Completo

```html prepara
<!-- file: wwwroot/index.html -->
<!doctype html><title>Rubrica</title><div id="app">Rubrica</div>
```

```csharp
#:sdk Microsoft.NET.Sdk.Web
#:property PublishAot=false

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
app.UseDefaultFiles();
app.UseStaticFiles();
var api = app.MapGroup("/api");
api.MapGet("/contatti", () => new[] { "Anna Bianchi", "Marco Conti" });
api.MapFallback(() => Results.NotFound());
app.MapFallbackToFile("index.html");

// da qui il programma prova l’app da solo con un HttpClient; in un’app vera si chiude con app.Run()
app.Urls.Add("http://127.0.0.1:0");
await app.StartAsync();
using var client = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
foreach (var percorso in new[] { "/", "/contatti/7", "/api/contatti", "/api/manca" })
{
    var risposta = await client.GetAsync(percorso);
    Console.WriteLine($"GET {percorso} -> {(int)risposta.StatusCode} {await risposta.Content.ReadAsStringAsync()}".TrimEnd());
}
await app.StopAsync();
```

```uscita
GET / -> 200 <!doctype html><title>Rubrica</title><div id="app">Rubrica</div>
GET /contatti/7 -> 200 <!doctype html><title>Rubrica</title><div id="app">Rubrica</div>
GET /api/contatti -> 200 ["Anna Bianchi","Marco Conti"]
GET /api/manca -> 404
```

## Scambiare messaggi con WebSocket {#ricetta-websocket}
tipo: ricetta
cosa: Un server «eco» che rimanda ogni messaggio ricevuto, e un client che lo prova. Serve per chat, notifiche e dati in tempo reale: la connessione resta aperta in entrambe le direzioni.
cerca: WebSocket UseWebSockets AcceptWebSocketAsync ClientWebSocket eco tempo reale ReceiveAsync SendAsync chat connessione
concetto: rete.websocket
livello: avanzato
prova: esegui
vedi: aspnet.avvio-richiesta-se-stessa, node.server-crea, axum.ws-eco

### 1. Attivare i WebSocket e accettare la connessione
cosa: `UseWebSockets` abilita il protocollo. Nella rotta si controlla che la richiesta sia un upgrade e si accetta con `AcceptWebSocketAsync`.

```csharp
app.UseWebSockets();
app.Map("/eco", async (HttpContext ctx) =>
{
    if (!ctx.WebSockets.IsWebSocketRequest) { ctx.Response.StatusCode = 400; return; }
    using var socket = await ctx.WebSockets.AcceptWebSocketAsync();
    // ciclo di lettura
});
```

### 2. Leggere e rimandare i messaggi
cosa: Il ciclo legge un messaggio alla volta; finché non arriva la richiesta di chiusura, rimanda gli stessi byte. Alla chiusura risponde con lo stesso stato.

```csharp
var buffer = new byte[1024];
var r = await socket.ReceiveAsync(buffer, ctx.RequestAborted);
await socket.SendAsync(buffer.AsMemory(0, r.Count), WebSocketMessageType.Text, true, ctx.RequestAborted);
```

### Completo

```csharp
#:sdk Microsoft.NET.Sdk.Web

using System.Net.WebSockets;
using System.Text;

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
app.UseWebSockets();
app.Map("/eco", async (HttpContext ctx) =>
{
    if (!ctx.WebSockets.IsWebSocketRequest) { ctx.Response.StatusCode = 400; return; }
    using var socket = await ctx.WebSockets.AcceptWebSocketAsync();
    var buffer = new byte[1024];
    while (true)
    {
        var r = await socket.ReceiveAsync(buffer, ctx.RequestAborted);
        if (r.MessageType == WebSocketMessageType.Close)
        {
            await socket.CloseAsync(WebSocketCloseStatus.NormalClosure, "ciao", ctx.RequestAborted);
            break;
        }
        await socket.SendAsync(buffer.AsMemory(0, r.Count), WebSocketMessageType.Text, true, ctx.RequestAborted);
    }
});

// da qui il programma prova l’app da solo con un HttpClient; in un’app vera si chiude con app.Run()
app.Urls.Add("http://127.0.0.1:0");
await app.StartAsync();
using var client = new ClientWebSocket();
await client.ConnectAsync(new Uri(app.Urls.First().Replace("http", "ws") + "/eco"), CancellationToken.None);
foreach (var testo in new[] { "Anna Bianchi", "Marco Conti" })
{
    await client.SendAsync(Encoding.UTF8.GetBytes(testo), WebSocketMessageType.Text, true, CancellationToken.None);
    var risposta = new byte[1024];
    var r = await client.ReceiveAsync(risposta, CancellationToken.None);
    Console.WriteLine($"eco: {Encoding.UTF8.GetString(risposta, 0, r.Count)}");
}
await client.CloseAsync(WebSocketCloseStatus.NormalClosure, "fine", CancellationToken.None);
Console.WriteLine(client.State);
await app.StopAsync();
```

```uscita
eco: Anna Bianchi
eco: Marco Conti
Closed
```
