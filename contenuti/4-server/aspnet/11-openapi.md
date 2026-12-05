---
argomento: openapi
titolo: OpenAPI
intro: Generare il documento OpenAPI dell’API (la descrizione leggibile da macchina di rotte, parametri e risposte) e arricchirlo. Serve il pacchetto `Microsoft.AspNetCore.OpenApi`, già incluso nel modello `webapi`.
---

## Generare il documento OpenAPI {#oa-abilita}
sintassi: builder.Services.AddOpenApi() · app.MapOpenApi()
cosa: `AddOpenApi` raccoglie le rotte e `MapOpenApi` pubblica il documento JSON su `/openapi/v1.json`. Strumenti come Postman o i generatori di client lo leggono da lì.
cerca: AddOpenApi MapOpenApi openapi.json swagger documento descrizione API Microsoft.AspNetCore.OpenApi specifica
livello: base
da: .NET 9
vedi: aspnet.oa-metadati, aspnet.oa-interfaccia, aspnet.avvio-nuovo-webapi

Da .NET 9 il generatore è ufficiale (`Microsoft.AspNetCore.OpenApi`) e il modello `webapi` non include più Swashbuckle. Di solito il documento si pubblica solo in sviluppo: `if (app.Environment.IsDevelopment()) app.MapOpenApi();`.

```csharp
#:sdk Microsoft.NET.Sdk.Web
#:package Microsoft.AspNetCore.OpenApi@10.0.0
#:property PublishAot=false

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddOpenApi();
var app = builder.Build();
app.MapOpenApi();
app.MapGet("/contatti", () => "elenco");

await app.StartAsync();
using var client = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var documento = await client.GetFromJsonAsync<System.Text.Json.JsonElement>("/openapi/v1.json");
Console.WriteLine(documento.GetProperty("paths").EnumerateObject().First().Name);
await app.StopAsync();
```

```uscita
/contatti
```

## Descrivere un endpoint con titolo e tag {#oa-metadati}
sintassi: .WithSummary("…") · .WithDescription("…") · .WithTags("…") · .WithName("…")
cosa: Questi metodi arricchiscono la descrizione dell’endpoint nel documento OpenAPI: titolo breve, spiegazione, gruppo di appartenenza e identificatore dell’operazione.
cerca: WithSummary WithDescription WithTags WithName operationId tag summary documentazione endpoint openapi descrizione
livello: base
vedi: aspnet.oa-abilita, aspnet.oa-risposte, aspnet.rotte-nome-link

I tag raggruppano gli endpoint nelle interfacce come Swagger UI; su un `MapGroup` puoi darli a tutte le rotte insieme. `Doc.Leggi(app)` è un aiuto del blocco «prepara»: avvia l’app, scarica `/openapi/v1.json` e la ferma.

```csharp prepara
static class Doc
{
    public static async Task<System.Text.Json.JsonElement> Leggi(WebApplication app)
    {
        await app.StartAsync();
        using var client = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
        var documento = await client.GetFromJsonAsync<System.Text.Json.JsonElement>("/openapi/v1.json");
        await app.StopAsync();
        return documento;
    }
}
```

```csharp
#:sdk Microsoft.NET.Sdk.Web
#:package Microsoft.AspNetCore.OpenApi@10.0.0
#:property PublishAot=false

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddOpenApi();
var app = builder.Build();
app.MapOpenApi();
app.MapGet("/contatti", () => "elenco").WithSummary("Elenca i contatti").WithTags("Contatti").WithName("elencaContatti");

var documento = await Doc.Leggi(app);
var operazione = documento.GetProperty("paths").GetProperty("/contatti").GetProperty("get");
Console.WriteLine($"{operazione.GetProperty("summary")} · {operazione.GetProperty("operationId")}");
```

```uscita
Elenca i contatti · elencaContatti
```

## Dichiarare le risposte possibili {#oa-risposte}
sintassi: .Produces<T>(200) · .ProducesProblem(404) · .Accepts<T>("application/json")
cosa: `Produces` dice quali codici di stato l’endpoint può restituire e con quale corpo. Se il gestore restituisce `Results.…` il generatore non può indovinarlo da solo.
cerca: Produces ProducesProblem ProducesValidationProblem Accepts risposte documentate codici di stato openapi schema
livello: medio
vedi: aspnet.ris-typedresults, aspnet.oa-metadati

Con `TypedResults` e `Results<Ok<T>, NotFound>` come tipo di ritorno le risposte si ricavano da sole, senza `Produces`. `Doc.Leggi(app)` è un aiuto del blocco «prepara»: avvia l’app, scarica `/openapi/v1.json` e la ferma.

```csharp prepara
static class Doc
{
    public static async Task<System.Text.Json.JsonElement> Leggi(WebApplication app)
    {
        await app.StartAsync();
        using var client = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
        var documento = await client.GetFromJsonAsync<System.Text.Json.JsonElement>("/openapi/v1.json");
        await app.StopAsync();
        return documento;
    }
}
```

```csharp
#:sdk Microsoft.NET.Sdk.Web
#:package Microsoft.AspNetCore.OpenApi@10.0.0
#:property PublishAot=false

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddOpenApi();
var app = builder.Build();
app.MapOpenApi();
app.MapGet("/contatti/{id:int}", (int id) => Results.Ok(new Contatto(id, "Anna Bianchi"))).Produces<Contatto>(200).ProducesProblem(404);

var documento = await Doc.Leggi(app);
var risposte = documento.GetProperty("paths").GetProperty("/contatti/{id}").GetProperty("get").GetProperty("responses");
Console.WriteLine(string.Join(", ", risposte.EnumerateObject().Select(r => r.Name)));

record Contatto(int Id, string Nome);
```

```uscita
200, 404
```

## Cambiare titolo e versione del documento {#oa-trasformatore}
sintassi: AddOpenApi(o => o.AddDocumentTransformer((documento, contesto, ct) => …))
cosa: Un trasformatore modifica il documento prima che venga servito: titolo, versione, server, schemi di sicurezza. Gira una volta per documento.
cerca: AddDocumentTransformer OpenApiInfo Title Version documento trasformatore info server sicurezza OperationTransformer
livello: avanzato
da: .NET 9
vedi: aspnet.oa-abilita

Esistono anche trasformatori per singola operazione (`AddOperationTransformer`) e per schema (`AddSchemaTransformer`). `Doc.Leggi(app)` è un aiuto del blocco «prepara»: avvia l’app, scarica il documento e la ferma.

```csharp prepara
static class Doc
{
    public static async Task<System.Text.Json.JsonElement> Leggi(WebApplication app)
    {
        await app.StartAsync();
        using var client = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
        var documento = await client.GetFromJsonAsync<System.Text.Json.JsonElement>("/openapi/v1.json");
        await app.StopAsync();
        return documento;
    }
}
```

```csharp
#:sdk Microsoft.NET.Sdk.Web
#:package Microsoft.AspNetCore.OpenApi@10.0.0
#:property PublishAot=false

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddOpenApi(o => o.AddDocumentTransformer((documento, contesto, ct) =>
{
    documento.Info.Title = "Rubrica API";
    return Task.CompletedTask;
}));
var app = builder.Build();
app.MapOpenApi();

var documento = await Doc.Leggi(app);
Console.WriteLine(documento.GetProperty("info").GetProperty("title"));
```

```uscita
Rubrica API
```

## Provare l’API da una pagina con Swagger UI {#oa-interfaccia}
sintassi: app.UseSwaggerUI(o => o.SwaggerEndpoint("/openapi/v1.json", "Nome"))
cosa: Il documento OpenAPI non ha un’interfaccia: Swagger UI (pacchetto `Swashbuckle.AspNetCore.SwaggerUI`) la aggiunge. Si apre su `/swagger` e permette di provare le rotte dal browser.
cerca: Swagger UI UseSwaggerUI SwaggerEndpoint Scalar interfaccia provare API browser Swashbuckle documentazione interattiva
livello: medio
prova: compila
vedi: aspnet.oa-abilita

In alternativa c’è Scalar (`Scalar.AspNetCore`, `app.MapScalarApiReference()`). Esponi l’interfaccia solo in sviluppo.

```csharp
#:sdk Microsoft.NET.Sdk.Web
#:package Microsoft.AspNetCore.OpenApi@10.0.0
#:package Swashbuckle.AspNetCore.SwaggerUI@*

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddOpenApi();
var app = builder.Build();
app.MapOpenApi();
app.UseSwaggerUI(o => o.SwaggerEndpoint("/openapi/v1.json", "Rubrica v1"));
app.Run();
```
