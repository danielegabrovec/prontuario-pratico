---
argomento: configurazione
titolo: Configurazione
intro: Leggere impostazioni da file, variabili d’ambiente e riga di comando. Il builder le unisce in un’unica `IConfiguration`, con un ordine di precedenza preciso.
---

## Leggere appsettings.json {#conf-appsettings}
sintassi: app.Configuration["Sezione:Chiave"]
cosa: `WebApplication.CreateBuilder` carica da solo `appsettings.json` dalla cartella dell’app. Le sezioni annidate si leggono con i due punti: `Mail:Host`.
cerca: appsettings.json configurazione chiave valore sezione due punti Configuration IConfiguration file impostazioni
livello: base
vedi: aspnet.conf-iconfiguration, aspnet.conf-ambienti, aspnet.conf-ordine-fonti

In un progetto il file va tra i file dell’app: l’SDK web lo copia da solo nella cartella di uscita.

```json prepara
file: appsettings.json
{
  "Titolo": "Rubrica",
  "Mail": { "Host": "smtp.example.com", "Porta": 587 }
}
```

```csharp
#:sdk Microsoft.NET.Sdk.Web

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

Console.WriteLine(app.Configuration["Titolo"]);
Console.WriteLine(app.Configuration["Mail:Host"]);
```

```uscita
Rubrica
smtp.example.com
```

## Cambiare le impostazioni per ambiente {#conf-ambienti}
sintassi: appsettings.{Ambiente}.json · ASPNETCORE_ENVIRONMENT=Development · app.Environment.IsDevelopment()
cosa: `appsettings.Development.json` sovrascrive solo le chiavi che contiene. L’ambiente si sceglie con la variabile `ASPNETCORE_ENVIRONMENT` (predefinito `Production`) o dal `launchSettings.json`.
cerca: ASPNETCORE_ENVIRONMENT Development Production Staging IsDevelopment EnvironmentName appsettings.Development.json ambiente
livello: base
vedi: aspnet.avvio-launch-settings, aspnet.conf-ordine-fonti

Nel codice, `app.Environment.IsDevelopment()` attiva funzioni solo di sviluppo, come la pagina d’errore dettagliata.

```json prepara
file: appsettings.json
{ "Titolo": "Rubrica" }
```

```json prepara
file: appsettings.Development.json
{ "Titolo": "Rubrica (sviluppo)" }
```

```csharp
#:sdk Microsoft.NET.Sdk.Web

var builder = WebApplication.CreateBuilder(new WebApplicationOptions { Args = args, EnvironmentName = "Development" });
var app = builder.Build();

Console.WriteLine(app.Environment.IsDevelopment());
Console.WriteLine(app.Configuration["Titolo"]);
```

```uscita
True
Rubrica (sviluppo)
```

## Leggere valori tipizzati da IConfiguration {#conf-iconfiguration}
sintassi: config.GetValue<int>("Chiave", predefinito) · config.GetSection("Nome") · config.GetConnectionString("nome")
cosa: L’indicizzatore restituisce sempre testo. `GetValue<T>` converte nel tipo e accetta un valore predefinito; `GetSection` seleziona un ramo; `GetConnectionString` legge `ConnectionStrings:nome`.
cerca: IConfiguration GetValue GetSection GetChildren GetConnectionString ConnectionStrings tipizzato valore predefinito
livello: base
vedi: aspnet.conf-appsettings, aspnet.conf-bind-sezione, aspnet.ef-adddbcontext

Una chiave mancante dà `null` con l’indicizzatore e il valore predefinito con `GetValue`: non lancia errori.

```csharp
#:sdk Microsoft.NET.Sdk.Web

var builder = WebApplication.CreateBuilder(args);
var config = builder.Configuration;
config["Mail:Host"] = "smtp.example.com";
config["Mail:Porta"] = "587";
config["ConnectionStrings:Rubrica"] = "Data Source=rubrica.db";

Console.WriteLine(config.GetValue<int>("Mail:Porta") + 1);
Console.WriteLine(config.GetValue("Mail:Timeout", 30));
Console.WriteLine(config.GetSection("Mail").GetChildren().Count());
Console.WriteLine(config.GetConnectionString("Rubrica"));
```

```uscita
588
30
2
Data Source=rubrica.db
```

## Collegare una sezione a una classe {#conf-bind-sezione}
sintassi: config.GetSection("Mail").Get<ImpostazioniMail>()
cosa: `Get<T>` crea un oggetto del tipo indicato e lo riempie con i valori della sezione, convertendo i numeri. `Bind(oggetto)` riempie invece un oggetto già esistente.
cerca: Get<T> Bind GetSection classe sezione binding configurazione oggetto tipizzato POCO impostazioni
livello: base
vedi: aspnet.di-options, aspnet.conf-iconfiguration

Le proprietà devono avere `set` pubblico. Per le liste, la sezione contiene chiavi numerate `0`, `1`, `2`.

```csharp
#:sdk Microsoft.NET.Sdk.Web
#:property PublishAot=false

var builder = WebApplication.CreateBuilder(args);
builder.Configuration["Mail:Host"] = "smtp.example.com";
builder.Configuration["Mail:Porta"] = "587";
var mail = builder.Configuration.GetSection("Mail").Get<ImpostazioniMail>()!;
Console.WriteLine($"{mail.Host}:{mail.Porta}");

class ImpostazioniMail
{
    public string Host { get; set; } = "";
    public int Porta { get; set; }
}
```

```uscita
smtp.example.com:587
```

## Leggere le variabili d’ambiente {#conf-variabili-ambiente}
sintassi: Mail__Host=valore → config["Mail:Host"]
cosa: Le variabili d’ambiente fanno parte della configurazione. Il doppio trattino basso `__` sostituisce i due punti, che molte shell non accettano nei nomi.
cerca: variabili ambiente environment variable doppio underscore __ Docker segreti produzione configurazione sovrascrivere
concetto: processo.variabile-ambiente
livello: base
vedi: aspnet.conf-ordine-fonti, aspnet.dist-docker

Su Windows i nomi non distinguono maiuscole e minuscole. Le variabili con prefisso `ASPNETCORE_` e `DOTNET_` configurano l’host.

```csharp
#:sdk Microsoft.NET.Sdk.Web

// di solito la variabile arriva da fuori (shell, Docker, servizio): qui la imposta il programma
Environment.SetEnvironmentVariable("Mail__Host", "smtp.example.com");

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

Console.WriteLine(app.Configuration["Mail:Host"]);
```

```uscita
smtp.example.com
```

## Tenere i segreti di sviluppo con user-secrets {#conf-user-secrets}
sintassi: dotnet user-secrets init · dotnet user-secrets set "Chiave" "valore"
cosa: Salva chiavi e password di sviluppo in un file del tuo profilo, fuori dal progetto e da Git. In ambiente `Development` il builder le carica da solo.
cerca: user-secrets UserSecretsId segreti password chiavi api sviluppo AddUserSecrets secrets.json non committare
livello: medio
prova: fermo
vedi: dotnet.user-secrets, aspnet.conf-ordine-fonti

I segreti utente non sono cifrati e valgono solo per lo sviluppo. In produzione passa i segreti con variabili d’ambiente o un servizio dedicato.

```bash
dotnet user-secrets init
dotnet user-secrets set "Mail:Password" "prova123"
dotnet user-secrets list
```

## Passare valori dalla riga di comando {#conf-riga-comando}
sintassi: dotnet run -- --Mail:Host=valore
cosa: Gli argomenti `--Chiave=valore` o `--Chiave valore` passati a `CreateBuilder(args)` entrano nella configurazione e hanno la precedenza su tutte le altre fonti.
cerca: command line argomenti args --chiave valore dotnet run sovrascrivere configurazione CreateBuilder AddCommandLine
livello: medio
vedi: aspnet.conf-ordine-fonti, aspnet.avvio-porta

Per cambiare la porta senza toccare il codice usa `dotnet run --urls http://localhost:5100`: `urls` è una chiave come le altre.

```csharp
#:sdk Microsoft.NET.Sdk.Web

var builder = WebApplication.CreateBuilder(["--Mail:Host=cli.example.com", "--Mail:Porta", "2525"]);
var app = builder.Build();

Console.WriteLine(app.Configuration["Mail:Host"]);
Console.WriteLine(app.Configuration["Mail:Porta"]);
```

```uscita
cli.example.com
2525
```

## Sapere quale fonte vince {#conf-ordine-fonti}
sintassi: appsettings.json < appsettings.{Ambiente}.json < user-secrets < variabili d’ambiente < riga di comando
cosa: Le fonti si leggono nell’ordine dell’elenco e quella che viene dopo sovrascrive la precedente. Così un file ha i valori di base e l’ambiente li cambia senza modificare il file.
cerca: precedenza ordine fonti configurazione sovrascrive override appsettings variabili ambiente command line provider
livello: medio
vedi: aspnet.conf-variabili-ambiente, aspnet.conf-riga-comando

I segreti utente contano solo in `Development`. Con `builder.Configuration.Sources` vedi i provider registrati; ne aggiungi altri con `AddJsonFile` o `AddInMemoryCollection`.

```json prepara
file: appsettings.json
{ "Mail": { "Host": "json.example.com" } }
```

```csharp
#:sdk Microsoft.NET.Sdk.Web

Console.WriteLine(WebApplication.CreateBuilder([]).Configuration["Mail:Host"]);

// la variabile qui è impostata dal programma, di solito arriva dall’ambiente
Environment.SetEnvironmentVariable("Mail__Host", "env.example.com");
Console.WriteLine(WebApplication.CreateBuilder([]).Configuration["Mail:Host"]);

var cli = WebApplication.CreateBuilder(["--Mail:Host=cli.example.com"]);
Console.WriteLine(cli.Configuration["Mail:Host"]);
```

```uscita
json.example.com
env.example.com
cli.example.com
```

## Controllare le opzioni all’avvio {#conf-options-validazione}
sintassi: AddOptions<T>().BindConfiguration("Sezione").ValidateDataAnnotations().ValidateOnStart()
cosa: Le opzioni vengono validate solo quando qualcuno le usa. `ValidateOnStart` anticipa il controllo all’avvio: un valore mancante ferma l’app subito, non alla prima richiesta.
cerca: ValidateOnStart ValidateDataAnnotations OptionsValidationException AddOptions BindConfiguration opzioni obbligatorie avvio
livello: avanzato
da: .NET 6
vedi: aspnet.di-options, aspnet.val-attributi

Senza `ValidateOnStart` l’errore compare solo alla prima lettura di `IOptions<T>.Value`, magari in produzione.

```csharp
#:sdk Microsoft.NET.Sdk.Web

using System.ComponentModel.DataAnnotations;
using Microsoft.Extensions.Options;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddOptions<ImpostazioniMail>().BindConfiguration("Mail").ValidateDataAnnotations().ValidateOnStart();
var app = builder.Build();
app.Urls.Add("http://127.0.0.1:0");

try { await app.StartAsync(); }
catch (OptionsValidationException e) { Console.WriteLine(e.Failures.Count()); }

class ImpostazioniMail { [Required] public string? Host { get; set; } }
```

```uscita
1
```
