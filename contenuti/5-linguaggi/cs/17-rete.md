---
argomento: rete
titolo: Rete e HTTP
intro: HttpClient per le richieste, indirizzi e parametri, e un cenno al server con le minimal API di ASP.NET Core.
---

## Scaricare il testo di una pagina {#rete-get-testo}
sintassi: await client.GetStringAsync(indirizzo)
cosa: Fa una richiesta GET e restituisce il corpo della risposta come stringa; lancia `HttpRequestException` se lo stato non è 2xx.
cerca: HttpClient GetStringAsync GET scaricare pagina html richiesta http testo
concetto: rete.get
livello: base
prova: compila
vedi: cs.rete-get-json, cs.rete-stato

Crea un solo `HttpClient` e riusalo per tutta la vita del programma: crearne uno a ogni richiesta esaurisce le connessioni.

```csharp
using var client = new HttpClient();
string pagina = await client.GetStringAsync("https://example.com/");
Console.WriteLine(pagina.Length);
```

## Leggere una risposta JSON in oggetti {#rete-get-json}
sintassi: await client.GetFromJsonAsync<T>(indirizzo)
cosa: Fa la richiesta GET e deserializza il corpo JSON nel tipo indicato; l’estensione sta in `System.Net.Http.Json`.
cerca: GetFromJsonAsync JSON deserializzare API REST System.Net.Http.Json oggetti risposta record
concetto: rete.corpo-json
livello: base
prova: compila
vedi: cs.rete-post-json, cs.rete-get-testo

Nelle app a file singolo serve `#:property PublishAot=false`, altrimenti la deserializzazione fallisce a runtime.

```csharp
#:property PublishAot=false

using System.Net.Http.Json;

using var client = new HttpClient();
var contatti = await client.GetFromJsonAsync<List<Contatto>>("https://example.com/api/contatti");
foreach (var c in contatti!)
    Console.WriteLine($"{c.Nome} - {c.Email}");

record Contatto(string Nome, string Email);
```

## Inviare un oggetto come JSON con POST {#rete-post-json}
sintassi: await client.PostAsJsonAsync(indirizzo, oggetto)
cosa: Serializza l’oggetto in JSON, lo invia con una richiesta POST e imposta da solo l’intestazione `Content-Type`.
cerca: PostAsJsonAsync POST JSON inviare dati body corpo richiesta serializzare PutAsJsonAsync
concetto: rete.post
livello: base
prova: compila
vedi: cs.rete-get-json, cs.rete-stato

```csharp
#:property PublishAot=false

using System.Net.Http.Json;

using var client = new HttpClient();
var nuovo = new { Nome = "Giulia", Email = "giulia@example.com" };
using var risposta = await client.PostAsJsonAsync("https://example.com/api/contatti", nuovo);
Console.WriteLine(risposta.StatusCode);
```

## Controllare il codice di stato {#rete-stato}
sintassi: risposta.IsSuccessStatusCode · risposta.StatusCode
cosa: `GetAsync` restituisce la risposta anche con errori 404 o 500; si controlla lo stato a mano o con `EnsureSuccessStatusCode`, che lancia.
cerca: StatusCode IsSuccessStatusCode EnsureSuccessStatusCode 404 500 HttpResponseMessage codice stato
concetto: rete.stato
livello: base
prova: compila
vedi: cs.rete-timeout

```csharp
using var client = new HttpClient();
using var risposta = await client.GetAsync("https://example.com/api/contatti/99");
if (risposta.IsSuccessStatusCode)
    Console.WriteLine("ok");
else
    Console.WriteLine($"errore {(int)risposta.StatusCode} {risposta.StatusCode}");
```

## Impostare intestazioni e token {#rete-intestazioni}
sintassi: client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token)
cosa: `DefaultRequestHeaders` vale per tutte le richieste del client: serve per il token `Bearer` e per intestazioni come `Accept`.
cerca: DefaultRequestHeaders Authorization Bearer token header intestazioni Accept User-Agent API key
concetto: rete.intestazioni
livello: medio
prova: compila
vedi: cs.rete-get-json

Non scrivere il token nel codice: leggilo da una variabile d’ambiente o da un file di configurazione.

```csharp
using System.Net.Http.Headers;

using var client = new HttpClient();
client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", "TOKEN");
client.DefaultRequestHeaders.Add("Accept", "application/json");
var testo = await client.GetStringAsync("https://example.com/api/profilo");
Console.WriteLine(testo);
```

## Impostare un timeout alle richieste {#rete-timeout}
sintassi: new HttpClient { Timeout = TimeSpan.FromSeconds(5) }
cosa: Dopo il tempo indicato la richiesta viene annullata con `TaskCanceledException`; il valore predefinito è 100 secondi.
cerca: HttpClient Timeout TaskCanceledException tempo massimo richiesta lenta scadenza annullare
concetto: asincrono.timeout
livello: medio
prova: compila
vedi: cs.rete-stato, cs.task-timeout

Per annullare una singola richiesta passa invece un `CancellationToken` al metodo.

```csharp
using var client = new HttpClient { Timeout = TimeSpan.FromSeconds(5) };
try
{
    await client.GetStringAsync("https://example.com/lento");
}
catch (TaskCanceledException)
{
    Console.WriteLine("troppo lento");
}
```

## Scaricare un file su disco {#rete-scarica}
sintassi: await client.GetStreamAsync(indirizzo)
cosa: `GetStreamAsync` restituisce il flusso della risposta, che si copia su un file con `CopyToAsync` senza caricare tutto in memoria.
cerca: GetStreamAsync CopyToAsync download scaricare file stream disco grande
concetto: rete.scarica
livello: medio
prova: compila
vedi: cs.rete-get-testo

```csharp
using var client = new HttpClient();
await using var flusso = await client.GetStreamAsync("https://example.com/rubrica.csv");
await using var file = File.Create("rubrica.csv");
await flusso.CopyToAsync(file);
Console.WriteLine(new FileInfo("rubrica.csv").Length);
```

## Scomporre un indirizzo URL {#rete-url}
sintassi: new Uri(testo)
cosa: La classe `Uri` separa schema, host, porta, percorso, parametri e frammento di un indirizzo, e ne verifica la forma.
cerca: Uri URL indirizzo parse host porta percorso query fragment scomporre analizzare
concetto: rete.url
livello: base
vedi: cs.rete-parametri

```csharp
var uri = new Uri("https://example.com:8080/api/contatti?citta=Roma#top");
Console.WriteLine(uri.Host);
Console.WriteLine(uri.Port);
Console.WriteLine(uri.AbsolutePath);
Console.WriteLine(uri.Query);
Console.WriteLine(uri.Fragment);
```

```uscita
example.com
8080
/api/contatti
?citta=Roma
#top
```

## Costruire i parametri dell’indirizzo {#rete-parametri}
sintassi: HttpUtility.ParseQueryString(string.Empty)
cosa: La collezione di `System.Web.HttpUtility` codifica da sola spazi e caratteri speciali quando la converti in testo.
cerca: query string parametri URL HttpUtility ParseQueryString codifica encoding spazi escape
concetto: rete.parametri-query
livello: medio
vedi: cs.rete-url

Per codificare un solo valore usa `Uri.EscapeDataString`, che scrive lo spazio come `%20`.

```csharp
using System.Web;

var query = HttpUtility.ParseQueryString(string.Empty);
query["citta"] = "Roma";
query["nome"] = "Anna Bianchi";
string url = "https://example.com/api/contatti?" + query;
Console.WriteLine(url);
```

```uscita
https://example.com/api/contatti?citta=Roma&nome=Anna+Bianchi
```

## Avviare un server con una minimal API {#rete-api-server}
sintassi: app.MapGet(percorso, gestore)
cosa: Con l’SDK web poche righe formano un server HTTP: `MapGet` collega un percorso a una funzione e `app.Run()` mette il server in ascolto.
cerca: ASP.NET Core minimal API MapGet WebApplication server HTTP Microsoft.NET.Sdk.Web rotta
concetto: rete.server
livello: medio
prova: compila
vedi: cs.rete-api-rotta, aspnet.avvio-program-minimo

L’app resta in ascolto finché non premi Ctrl+C: l’indirizzo e la porta compaiono nell’uscita di `dotnet run`.

```csharp
#:sdk Microsoft.NET.Sdk.Web

var app = WebApplication.CreateBuilder(args).Build();
app.MapGet("/", () => "Rubrica attiva");
app.Run();
```

## Rispondere con JSON a una rotta con parametro {#rete-api-rotta}
sintassi: app.MapGet("/contatti/{id:int}", (int id) => …)
cosa: Il segnaposto `{id:int}` nel percorso diventa il parametro della funzione; l’oggetto restituito viene convertito in JSON.
cerca: MapGet parametro rotta route id JSON Results.Ok minimal API risposta json segnaposto
concetto: rete.rotta-parametro
livello: medio
prova: compila
vedi: cs.rete-api-server, aspnet.rotte-parametro

Il vincolo `:int` rifiuta con 404 un percorso come `/contatti/abc`.

```csharp
#:sdk Microsoft.NET.Sdk.Web
#:property PublishAot=false

var app = WebApplication.CreateBuilder(args).Build();
app.MapGet("/contatti/{id:int}", (int id) => Results.Ok(new { id, nome = "Anna" }));
app.Run();
```
