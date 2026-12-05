---
argomento: prove
titolo: Prove di ASP.NET Core
---

## App che chiama se stessa {#t-richiesta-ok}
cosa: Deve passare: porta libera, richiesta con HttpClient, JSON, log su stderr, StopAsync.
cerca: prova collaudo aspnet minimal api httpclient

```csharp
#:sdk Microsoft.NET.Sdk.Web
#:property PublishAot=false
var app = WebApplication.Create();
app.MapGet("/contatti/{id}", (int id) => new { Id = id, Nome = "Anna" });
app.Logger.LogInformation("Avvio della rubrica");
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/contatti/1"));
await app.StopAsync();
```

```uscita
{"id":1,"nome":"Anna"}
```

## Percorso inesistente {#t-404-ko}
cosa: Deve fallire: la richiesta riceve 404 e GetStringAsync solleva un’eccezione.
cerca: prova collaudo aspnet 404

```csharp
#:sdk Microsoft.NET.Sdk.Web
var app = WebApplication.Create();
app.MapGet("/ciao", () => "Ciao");
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/salve"));
await app.StopAsync();
```
