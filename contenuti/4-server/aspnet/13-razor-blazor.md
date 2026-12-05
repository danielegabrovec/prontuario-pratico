---
argomento: razor-blazor
titolo: Razor Pages e Blazor (cenni)
intro: Cenni alle due strade di ASP.NET Core per le pagine HTML generate dal server: Razor Pages (una pagina per file) e Blazor (componenti, anche interattivi). Questo catalogo si concentra sulle API: qui trovi solo il punto di partenza.
---

## Servire una pagina con Razor Pages {#razor-pages-minimo}
sintassi: builder.Services.AddRazorPages() · app.MapRazorPages() · Pages/Nome.cshtml con @page
cosa: Ogni file `.cshtml` nella cartella `Pages` con la direttiva `@page` diventa una rotta: `Pages/Index.cshtml` risponde su `/`. Il file mescola HTML e codice C#.
cerca: Razor Pages AddRazorPages MapRazorPages cshtml @page Pages Index pagina HTML server rendering
livello: base
vedi: aspnet.razor-sintassi, aspnet.razor-gestori, aspnet.blazor-cenno

Razor Pages non supporta la compilazione nativa (AOT): per un’API pura non serve, per un sito a pagine è il modo più semplice.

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

```html prepara
<!-- file: Pages/Index.cshtml -->
@page
@{ var nomi = new[] { "Anna Bianchi", "Marco Conti" }; }
<p>@string.Join(", ", nomi)</p>
```

```csharp
#:sdk Microsoft.NET.Sdk.Web

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddRazorPages();
var app = builder.Build();
app.MapRazorPages();

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /");
```

```uscita
GET / -> 200 <p>Anna Bianchi, Marco Conti</p>
```

## La sintassi Razor {#razor-sintassi}
sintassi: @espressione · @{ blocco } · @if / @foreach · @Model.Proprieta
cosa: Il carattere `@` passa da HTML a C#. Le espressioni sono scritte nell’HTML già codificate, quindi `<` e `&` diventano testo sicuro; `Html.Raw` disattiva la codifica.
cerca: Razor sintassi @ foreach if blocco codice espressione Html.Raw encoding cshtml @model
livello: base
prova: doc
vedi: aspnet.razor-pages-minimo, aspnet.blazor-componente

La codifica automatica protegge dagli attacchi XSS: usa `Html.Raw` solo con HTML che hai scritto tu.

```html
@page
@model ContattiModel
@if (Model.Nomi.Count == 0)
{
    <p>Nessun contatto.</p>
}
else
{
    <ul>
    @foreach (var nome in Model.Nomi)
    {
        <li>@nome</li>
    }
    </ul>
}
```

## Gestire GET e POST con OnGet e OnPost {#razor-gestori}
sintassi: class NomeModel : PageModel { void OnGet() · void OnPost(string campo) }
cosa: La classe `PageModel` della pagina contiene i gestori: `OnGet` risponde alle GET, `OnPost` ai moduli inviati. Le proprietà pubbliche sono lette dal file `.cshtml` con `@Model`.
cerca: PageModel OnGet OnPost OnPostAsync BindProperty IActionResult RedirectToPage handler modulo Razor Pages cshtml.cs
livello: medio
vedi: aspnet.razor-pages-minimo, aspnet.ric-form

Razor Pages controlla il token antiforgery su ogni POST; nell’esempio l’attributo `IgnoreAntiforgeryToken` lo disattiva solo per provarlo con un client senza pagina. `Chiedi` è l’aiuto del blocco «prepara» che manda le richieste HTTP.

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

```html prepara
<!-- file: Pages/Contatti.cshtml -->
@page
@model ContattiModel
<p>@Model.Messaggio</p>
```

```csharp
#:sdk Microsoft.NET.Sdk.Web
#:property PublishAot=false
using Microsoft.AspNetCore.Mvc.RazorPages;
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddRazorPages();
var app = builder.Build();
app.MapRazorPages();
await app.Chiedi("GET /contatti", "POST /contatti nome=Luca");
[Microsoft.AspNetCore.Mvc.IgnoreAntiforgeryToken]
public class ContattiModel : PageModel
{
    public string Messaggio { get; set; } = "";
    public void OnGet() => Messaggio = "elenco";
    public void OnPost(string nome) => Messaggio = $"aggiunto {nome}";
}
```

```uscita
GET /contatti -> 200 <p>elenco</p>
POST /contatti -> 200 <p>aggiunto Luca</p>
```

## Creare un’app con Blazor {#blazor-cenno}
sintassi: dotnet new blazor -n Nome --interactivity Server|WebAssembly|Auto|None
cosa: Blazor costruisce l’interfaccia con componenti C# invece che con JavaScript. Il modello `blazor` crea un’app in cui i componenti possono essere statici o interattivi, in tre modi di esecuzione.
cerca: Blazor dotnet new blazor interactivity Server WebAssembly Auto render mode componenti SPA
livello: medio
da: .NET 8
prova: fermo
vedi: aspnet.blazor-componente, aspnet.avvio-nuovo-web

`Server` esegue i componenti sul server e li aggiorna via connessione continua; `WebAssembly` li scarica ed esegue nel browser; `Auto` parte come Server e passa a WebAssembly.

```bash
dotnet new blazor -n Rubrica.Web --interactivity Server
cd Rubrica.Web
dotnet run
```

## Scrivere un componente Blazor {#blazor-componente}
sintassi: Componente.razor con markup + @code { … } · @onclick="Metodo"
cosa: Un componente è un file `.razor`: HTML con espressioni `@`, più un blocco `@code` con campi e metodi C#. Gli eventi si collegano con `@onclick` e simili, e l’interfaccia si aggiorna da sola.
cerca: Blazor componente .razor @code @onclick parametro Parameter evento stato interattivo render mode
livello: medio
da: .NET 8
prova: doc
vedi: aspnet.blazor-cenno, aspnet.razor-sintassi

Il componente è interattivo solo con un modo di rendering attivo (per esempio `@rendermode InteractiveServer`): senza, il pulsante non risponde.

```html
@rendermode InteractiveServer

<h3>Contatti</h3>
<ul>
    @foreach (var nome in nomi)
    {
        <li>@nome</li>
    }
</ul>
<button @onclick="Aggiungi">Aggiungi</button>

@code {
    private List<string> nomi = ["Anna Bianchi"];
    private void Aggiungi() => nomi.Add("Marco Conti");
}
```
