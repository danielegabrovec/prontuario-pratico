---
argomento: rotte
titolo: Rotte
intro: Collegare percorsi e metodi HTTP ai gestori. Negli esempi `app.Chiedi("GET /percorso")` è un aiuto del blocco di preparazione della voce - avvia l’app su una porta libera, manda le richieste e stampa «richiesta -> stato corpo».
---

## Rispondere a una richiesta GET {#rotte-mapget}
sintassi: app.MapGet("/percorso", gestore)
cosa: `MapGet` collega un percorso al metodo GET: il gestore è una lambda e il valore che restituisce diventa il corpo della risposta.
cerca: MapGet minimal api route endpoint lambda gestore handler get percorso
concetto: rete.rotta
livello: base
vedi: aspnet.rotte-metodi, aspnet.rotte-parametro, node.express-rotta, axum.rotta-metodi

Un testo viene inviato come `text/plain`; un oggetto diventa JSON. Un percorso senza rotta risponde 404.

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
            var p = r.Split(' ', 3);
            var messaggio = new HttpRequestMessage(new HttpMethod(p[0]), p[1]);
            if (p.Length > 2) messaggio.Content = new StringContent(p[2], System.Text.Encoding.UTF8, "application/json");
            var risposta = await client.SendAsync(messaggio);
            Console.WriteLine($"{p[0]} {p[1]} -> {(int)risposta.StatusCode} {await risposta.Content.ReadAsStringAsync()}".TrimEnd());
        }
        await app.StopAsync();
    }
}
```

```csharp
#:sdk Microsoft.NET.Sdk.Web

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
app.MapGet("/contatti", () => "elenco dei contatti");
app.MapGet("/ping", () => "pong");

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /contatti", "GET /ping", "GET /manca");
```

```uscita
GET /contatti -> 200 elenco dei contatti
GET /ping -> 200 pong
GET /manca -> 404
```

## Rispondere a POST, PUT, PATCH e DELETE {#rotte-metodi}
sintassi: app.MapPost(…) · MapPut(…) · MapPatch(…) · MapDelete(…) · MapMethods(percorso, metodi, gestore)
cosa: Ogni verbo ha il suo `Map…`. Lo stesso percorso può avere gestori diversi per metodi diversi; un metodo non previsto riceve 405.
cerca: MapPost MapPut MapPatch MapDelete MapMethods crud verbi http 405 method not allowed
livello: base
vedi: aspnet.rotte-mapget, aspnet.ric-json-corpo, http.rest-crud

Per più metodi sullo stesso gestore usa `MapMethods("/ping", ["GET", "HEAD"], gestore)`.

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
            var p = r.Split(' ', 3);
            var messaggio = new HttpRequestMessage(new HttpMethod(p[0]), p[1]);
            if (p.Length > 2) messaggio.Content = new StringContent(p[2], System.Text.Encoding.UTF8, "application/json");
            var risposta = await client.SendAsync(messaggio);
            Console.WriteLine($"{p[0]} {p[1]} -> {(int)risposta.StatusCode} {await risposta.Content.ReadAsStringAsync()}".TrimEnd());
        }
        await app.StopAsync();
    }
}
```

```csharp
#:sdk Microsoft.NET.Sdk.Web

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
app.MapPost("/contatti", () => "creato");
app.MapPut("/contatti/{id}", (int id) => $"sostituito {id}");
app.MapPatch("/contatti/{id}", (int id) => $"modificato {id}");
app.MapDelete("/contatti/{id}", (int id) => $"eliminato {id}");

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("POST /contatti", "PUT /contatti/1", "PATCH /contatti/1", "DELETE /contatti/1", "GET /contatti");
```

```uscita
POST /contatti -> 200 creato
PUT /contatti/1 -> 200 sostituito 1
PATCH /contatti/1 -> 200 modificato 1
DELETE /contatti/1 -> 200 eliminato 1
GET /contatti -> 405
```

## Leggere un parametro dal percorso {#rotte-parametro}
sintassi: app.MapGet("/contatti/{id}", (int id) => …)
cosa: Il segnaposto `{id}` nel percorso viene assegnato al parametro della lambda con lo stesso nome e convertito nel suo tipo. Se la conversione fallisce, la risposta è 400.
cerca: route parameter segnaposto id binding percorso int string conversione 400 BadHttpRequestException
concetto: rete.rotta-parametro
livello: base
vedi: aspnet.rotte-vincoli, aspnet.rotte-facoltativo, node.express-parametri, axum.rotta-parametro

Il nome del parametro deve coincidere con quello nel percorso, ignorando maiuscole e minuscole.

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
            var p = r.Split(' ', 3);
            var messaggio = new HttpRequestMessage(new HttpMethod(p[0]), p[1]);
            if (p.Length > 2) messaggio.Content = new StringContent(p[2], System.Text.Encoding.UTF8, "application/json");
            var risposta = await client.SendAsync(messaggio);
            Console.WriteLine($"{p[0]} {p[1]} -> {(int)risposta.StatusCode} {await risposta.Content.ReadAsStringAsync()}".TrimEnd());
        }
        await app.StopAsync();
    }
}
```

```csharp
#:sdk Microsoft.NET.Sdk.Web

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
app.MapGet("/contatti/{id}", (int id) => $"contatto {id}");

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /contatti/7", "GET /contatti/abc");
```

```uscita
GET /contatti/7 -> 200 contatto 7
GET /contatti/abc -> 400
```

## Limitare un parametro con un vincolo {#rotte-vincoli}
sintassi: "/contatti/{id:int}" · {nome:alpha:minlength(3)} · {n:int:range(1,50)}
cosa: Un vincolo dopo i due punti fa corrispondere la rotta solo ai valori ammessi: gli altri ricevono 404 invece di 400.
cerca: route constraints guid alpha minlength range regex length datetime vincolo 404
livello: medio
vedi: aspnet.rotte-parametro, aspnet.rotte-priorita

Altri vincoli utili: `guid`, `bool`, `datetime`, `min(n)`, `max(n)`, `length(n)` e `regex(espressione)`. Si possono concatenare.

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
            var p = r.Split(' ', 3);
            var messaggio = new HttpRequestMessage(new HttpMethod(p[0]), p[1]);
            if (p.Length > 2) messaggio.Content = new StringContent(p[2], System.Text.Encoding.UTF8, "application/json");
            var risposta = await client.SendAsync(messaggio);
            Console.WriteLine($"{p[0]} {p[1]} -> {(int)risposta.StatusCode} {await risposta.Content.ReadAsStringAsync()}".TrimEnd());
        }
        await app.StopAsync();
    }
}
```

```csharp
#:sdk Microsoft.NET.Sdk.Web

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
app.MapGet("/contatti/{id:int}", (int id) => $"id {id}");
app.MapGet("/gruppi/{nome:alpha:minlength(3)}", (string nome) => $"gruppo {nome}");
app.MapGet("/pagine/{n:int:range(1,50)}", (int n) => $"pagina {n}");

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /contatti/7", "GET /contatti/abc", "GET /gruppi/Amici", "GET /gruppi/Al", "GET /pagine/99");
```

```uscita
GET /contatti/7 -> 200 id 7
GET /contatti/abc -> 404
GET /gruppi/Amici -> 200 gruppo Amici
GET /gruppi/Al -> 404
GET /pagine/99 -> 404
```

## Rendere un parametro facoltativo o predefinito {#rotte-facoltativo}
sintassi: "/contatti/{citta?}" · "/rubrica/{pagina:int=1}"
cosa: Un punto interrogativo rende il segmento facoltativo; `=valore` ne fissa uno predefinito. Il parametro della lambda deve essere nullable nel primo caso.
cerca: parametro facoltativo optional route default value segmento opzionale string nullable pagina
livello: medio
vedi: aspnet.rotte-parametro, aspnet.rotte-query

Un segmento facoltativo può stare solo in fondo al percorso.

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
            var p = r.Split(' ', 3);
            var messaggio = new HttpRequestMessage(new HttpMethod(p[0]), p[1]);
            if (p.Length > 2) messaggio.Content = new StringContent(p[2], System.Text.Encoding.UTF8, "application/json");
            var risposta = await client.SendAsync(messaggio);
            Console.WriteLine($"{p[0]} {p[1]} -> {(int)risposta.StatusCode} {await risposta.Content.ReadAsStringAsync()}".TrimEnd());
        }
        await app.StopAsync();
    }
}
```

```csharp
#:sdk Microsoft.NET.Sdk.Web

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
app.MapGet("/contatti/{citta?}", (string? citta) => citta ?? "tutte le città");
app.MapGet("/rubrica/{pagina:int=1}", (int pagina) => $"pagina {pagina}");

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /contatti", "GET /contatti/Roma", "GET /rubrica", "GET /rubrica/3");
```

```uscita
GET /contatti -> 200 tutte le città
GET /contatti/Roma -> 200 Roma
GET /rubrica -> 200 pagina 1
GET /rubrica/3 -> 200 pagina 3
```

## Catturare il resto del percorso {#rotte-catch-all}
sintassi: "/file/{*percorso}"
cosa: `{*nome}` raccoglie tutto quello che segue, barre comprese, in una sola stringa. Serve per file e percorsi annidati.
cerca: catch-all wildcard asterisco resto percorso sottopercorso slash segmenti jolly splat
livello: medio
vedi: aspnet.rotte-fallback, aspnet.mw-file-statici

Il valore arriva senza la barra iniziale e con le barre interne intatte.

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
            var p = r.Split(' ', 3);
            var messaggio = new HttpRequestMessage(new HttpMethod(p[0]), p[1]);
            if (p.Length > 2) messaggio.Content = new StringContent(p[2], System.Text.Encoding.UTF8, "application/json");
            var risposta = await client.SendAsync(messaggio);
            Console.WriteLine($"{p[0]} {p[1]} -> {(int)risposta.StatusCode} {await risposta.Content.ReadAsStringAsync()}".TrimEnd());
        }
        await app.StopAsync();
    }
}
```

```csharp
#:sdk Microsoft.NET.Sdk.Web

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
app.MapGet("/file/{*percorso}", (string percorso) => $"richiesto: {percorso}");

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /file/anna.png", "GET /file/foto/2026/anna.png");
```

```uscita
GET /file/anna.png -> 200 richiesto: anna.png
GET /file/foto/2026/anna.png -> 200 richiesto: foto/2026/anna.png
```

## Leggere la query string {#rotte-query}
sintassi: app.MapGet("/contatti", (string? citta, int pagina = 1) => …)
cosa: I parametri della lambda che non compaiono nel percorso si leggono dalla query string (`?citta=Roma&pagina=2`). Un valore predefinito o un tipo nullable li rende facoltativi.
cerca: query string parametri query ?citta= binding pagina default nullable querystring
concetto: rete.query-richiesta
livello: base
vedi: aspnet.ric-query-nome, aspnet.ricetta-ricerca, node.express-parametri, axum.estr-query

Un parametro obbligatorio non nullable e senza valore, se manca, produce 400.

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
            var p = r.Split(' ', 3);
            var messaggio = new HttpRequestMessage(new HttpMethod(p[0]), p[1]);
            if (p.Length > 2) messaggio.Content = new StringContent(p[2], System.Text.Encoding.UTF8, "application/json");
            var risposta = await client.SendAsync(messaggio);
            Console.WriteLine($"{p[0]} {p[1]} -> {(int)risposta.StatusCode} {await risposta.Content.ReadAsStringAsync()}".TrimEnd());
        }
        await app.StopAsync();
    }
}
```

```csharp
#:sdk Microsoft.NET.Sdk.Web

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
app.MapGet("/contatti", (string? citta, int pagina = 1) => $"città={citta ?? "-"} pagina={pagina}");

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /contatti", "GET /contatti?citta=Roma&pagina=2", "GET /contatti?pagina=x");
```

```uscita
GET /contatti -> 200 città=- pagina=1
GET /contatti?citta=Roma&pagina=2 -> 200 città=Roma pagina=2
GET /contatti?pagina=x -> 400
```

## Raggruppare le rotte sotto un prefisso {#rotte-gruppi}
sintassi: var gruppo = app.MapGroup("/api/contatti"); gruppo.MapGet("/", …)
cosa: `MapGroup` crea un prefisso comune per più rotte. Sul gruppo si impostano anche tag, autorizzazione e filtri una volta sola.
cerca: MapGroup prefisso gruppo api versione RouteGroupBuilder raggruppare rotte tags
livello: base
da: .NET 7
vedi: aspnet.ricetta-versioni, aspnet.auth-richiedi, node.express-router, axum.rotte-nest

I gruppi si annidano: `gruppo.MapGroup("/{id:int}")` aggiunge un livello.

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
            var p = r.Split(' ', 3);
            var messaggio = new HttpRequestMessage(new HttpMethod(p[0]), p[1]);
            if (p.Length > 2) messaggio.Content = new StringContent(p[2], System.Text.Encoding.UTF8, "application/json");
            var risposta = await client.SendAsync(messaggio);
            Console.WriteLine($"{p[0]} {p[1]} -> {(int)risposta.StatusCode} {await risposta.Content.ReadAsStringAsync()}".TrimEnd());
        }
        await app.StopAsync();
    }
}
```

```csharp
#:sdk Microsoft.NET.Sdk.Web

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
var contatti = app.MapGroup("/api/contatti");
contatti.MapGet("/", () => "elenco");
contatti.MapGet("/{id:int}", (int id) => $"contatto {id}");
contatti.MapPost("/", () => "creato");

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /api/contatti", "GET /api/contatti/4", "POST /api/contatti");
```

```uscita
GET /api/contatti -> 200 elenco
GET /api/contatti/4 -> 200 contatto 4
POST /api/contatti -> 200 creato
```

## Dare un nome a una rotta e costruirne il link {#rotte-nome-link}
sintassi: .WithName("nome") · linkGenerator.GetPathByName("nome", new { id })
cosa: `WithName` assegna un nome all’endpoint; `LinkGenerator` ricostruisce il percorso da nome e valori, così non scrivi gli indirizzi a mano.
cerca: WithName LinkGenerator GetPathByName GetUriByName nome rotta link generare url endpoint name
livello: medio
vedi: aspnet.ris-created, aspnet.oa-metadati

Il nome deve essere unico nell’app. Lo stesso nome serve a `Results.CreatedAtRoute` e compare come `operationId` in OpenAPI.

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
            var p = r.Split(' ', 3);
            var messaggio = new HttpRequestMessage(new HttpMethod(p[0]), p[1]);
            if (p.Length > 2) messaggio.Content = new StringContent(p[2], System.Text.Encoding.UTF8, "application/json");
            var risposta = await client.SendAsync(messaggio);
            Console.WriteLine($"{p[0]} {p[1]} -> {(int)risposta.StatusCode} {await risposta.Content.ReadAsStringAsync()}".TrimEnd());
        }
        await app.StopAsync();
    }
}
```

```csharp
#:sdk Microsoft.NET.Sdk.Web

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
app.MapGet("/contatti/{id:int}", (int id) => $"contatto {id}").WithName("contatto");
app.MapGet("/link", (LinkGenerator link) => link.GetPathByName("contatto", new { id = 3 }));

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /link");
```

```uscita
GET /link -> 200 /contatti/3
```

## Rotte letterali e rotte con parametro {#rotte-priorita}
sintassi: "/contatti/preferiti" prima di "/contatti/{id}"
cosa: Quando più rotte combaciano vince la più specifica: un segmento letterale batte un parametro. Due rotte ugualmente specifiche danno un errore 500 di ambiguità.
cerca: priorità rotte ambiguous match literal parametro specifica AmbiguousMatchException matched multiple endpoints
livello: avanzato
vedi: aspnet.rotte-vincoli

L’ordine in cui scrivi le rotte non conta: conta la specificità.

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
            var p = r.Split(' ', 3);
            var messaggio = new HttpRequestMessage(new HttpMethod(p[0]), p[1]);
            if (p.Length > 2) messaggio.Content = new StringContent(p[2], System.Text.Encoding.UTF8, "application/json");
            var risposta = await client.SendAsync(messaggio);
            Console.WriteLine($"{p[0]} {p[1]} -> {(int)risposta.StatusCode} {await risposta.Content.ReadAsStringAsync()}".TrimEnd());
        }
        await app.StopAsync();
    }
}
```

```csharp
#:sdk Microsoft.NET.Sdk.Web

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
app.MapGet("/contatti/{id}", (string id) => $"contatto {id}");
app.MapGet("/contatti/preferiti", () => "i preferiti");

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /contatti/preferiti", "GET /contatti/7");
```

```uscita
GET /contatti/preferiti -> 200 i preferiti
GET /contatti/7 -> 200 contatto 7
```

## Rispondere alle rotte sconosciute {#rotte-fallback}
sintassi: app.MapFallback(gestore)
cosa: `MapFallback` registra il gestore chiamato quando nessun’altra rotta corrisponde, per qualunque metodo. Di solito restituisce un 404 con un messaggio tuo.
cerca: MapFallback 404 not found rotta sconosciuta pagina non trovata default MapFallbackToFile
livello: medio
vedi: aspnet.rotte-catch-all, aspnet.mw-status-pages, aspnet.ricetta-spa

Per un’app a pagina singola usa `MapFallbackToFile("index.html")`: ogni percorso sconosciuto riceve la pagina.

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
            var p = r.Split(' ', 3);
            var messaggio = new HttpRequestMessage(new HttpMethod(p[0]), p[1]);
            if (p.Length > 2) messaggio.Content = new StringContent(p[2], System.Text.Encoding.UTF8, "application/json");
            var risposta = await client.SendAsync(messaggio);
            Console.WriteLine($"{p[0]} {p[1]} -> {(int)risposta.StatusCode} {await risposta.Content.ReadAsStringAsync()}".TrimEnd());
        }
        await app.StopAsync();
    }
}
```

```csharp
#:sdk Microsoft.NET.Sdk.Web

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
app.MapGet("/", () => "home");
app.MapFallback(() => Results.Text("Pagina non trovata", statusCode: 404));

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /", "GET /manca", "POST /altro");
```

```uscita
GET / -> 200 home
GET /manca -> 404 Pagina non trovata
POST /altro -> 404 Pagina non trovata
```

## Usare un metodo come gestore {#rotte-gestore-metodo}
sintassi: app.MapGet("/contatti", Gestori.Elenca)
cosa: Il gestore può essere un metodo statico o una funzione locale invece di una lambda: le rotte restano leggibili e i gestori si provano da soli.
cerca: gestore metodo statico method group funzione locale handler classe organizzare endpoint
livello: medio
vedi: aspnet.rotte-gruppi, aspnet.di-iniezione-gestore

I parametri del metodo si legano come quelli di una lambda. In un’app grande si raggruppano i gestori in una classe per risorsa.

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
            var p = r.Split(' ', 3);
            var messaggio = new HttpRequestMessage(new HttpMethod(p[0]), p[1]);
            if (p.Length > 2) messaggio.Content = new StringContent(p[2], System.Text.Encoding.UTF8, "application/json");
            var risposta = await client.SendAsync(messaggio);
            Console.WriteLine($"{p[0]} {p[1]} -> {(int)risposta.StatusCode} {await risposta.Content.ReadAsStringAsync()}".TrimEnd());
        }
        await app.StopAsync();
    }
}
```

```csharp
#:sdk Microsoft.NET.Sdk.Web

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
app.MapGet("/contatti", Gestori.Elenca);
app.MapGet("/contatti/{id:int}", Gestori.Mostra);

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /contatti", "GET /contatti/2");

static class Gestori
{
    public static string Elenca() => "elenco";
    public static string Mostra(int id) => $"contatto {id}";
}
```

```uscita
GET /contatti -> 200 elenco
GET /contatti/2 -> 200 contatto 2
```
