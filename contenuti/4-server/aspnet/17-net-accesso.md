---
argomento: net-accesso
titolo: Magazzino · Autenticazione e permessi
intro: Segui le righe del progetto scaricabile e confronta i risultati sul campione comune di tre prodotti.
---

## Limitare il servizio a loopback {#net-kestrel}
sintassi: ConfigureKestrel
cosa: Configura una porta locale e un limite di 64 KiB.
cerca: aspnet core magazzino kestrel ConfigureKestrel accesso
livello: medio
prova: compila

La porta zero fa scegliere una porta libera al sistema.

```csharp
var builder = WebApplication.CreateBuilder(args);
builder.WebHost.UseStaticWebAssets();
var config = builder.Configuration;
builder.WebHost.ConfigureKestrel(k =>
{
    k.Listen(IPAddress.Loopback, config.GetValue("Porta", 5188));
    k.Limits.MaxRequestBodySize = 65536;
});
```

## Richiedere un JSON rigoroso {#net-json}
sintassi: ConfigureHttpJsonOptions
cosa: Rifiuta campi sconosciuti e numeri fra virgolette.
cerca: aspnet core magazzino json ConfigureHttpJsonOptions accesso
livello: medio
prova: compila

Verifica prima il formato del trasporto e poi le regole del prodotto.

```csharp
builder.Services.ConfigureHttpJsonOptions(o =>
{
    o.SerializerOptions.UnmappedMemberHandling = JsonUnmappedMemberHandling.Disallow;
    o.SerializerOptions.RespectRequiredConstructorParameters = true;
    o.SerializerOptions.NumberHandling = JsonNumberHandling.Strict;
});
```

## Registrare la politica di scrittura {#net-schema}
sintassi: AddAuthorizationBuilder
cosa: Assegna il nome modifica alla regola.
cerca: aspnet core magazzino schema AddAuthorizationBuilder accesso
livello: medio
prova: compila

Solo una identità con il ruolo gestore soddisfa la politica.

```csharp
builder.Services.AddAuthentication("laboratorio")
    .AddScheme<AuthenticationSchemeOptions, Accesso>("laboratorio", _ => { });
builder.Services.AddAuthorizationBuilder()
    .AddPolicy("modifica", policy => policy.RequireRole("gestore"));
```

## Distinguere chiave assente ed errata {#net-identita}
sintassi: AuthenticationHandler
cosa: Leggi la chiave dalla richiesta del laboratorio.
cerca: aspnet core magazzino autenticazione identita AuthenticationHandler accesso
livello: medio
prova: compila

Una chiave mancante non autentica il chiamante e una non riconosciuta viene rifiutata.

```csharp
protected override Task<AuthenticateResult> HandleAuthenticateAsync()
{
    var ricevuta = Request.Headers["X-Laboratorio"].ToString();
    if (ricevuta.Length == 0) return Task.FromResult(AuthenticateResult.NoResult());
    foreach (var ruolo in new[] { "lettore", "gestore" })
    {
        var attesa = config["Chiavi:" + ruolo];
        if (attesa is not { Length: >= 32 }) continue;
        if (!CryptographicOperations.FixedTimeEquals(Encoding.UTF8.GetBytes(ricevuta),
                                                     Encoding.UTF8.GetBytes(attesa))) continue;
```

## Aggiungere il ruolo al ticket {#net-ruolo}
sintassi: ClaimsIdentity
cosa: Crea una identità con lo schema corrente.
cerca: aspnet core magazzino ruolo ClaimsIdentity accesso
livello: medio
prova: compila

Il ruolo arriva dalla configurazione del server.

```csharp
        var id = new ClaimsIdentity([new Claim(ClaimTypes.Role, ruolo)], Scheme.Name);
        var ticket = new AuthenticationTicket(new ClaimsPrincipal(id), Scheme.Name);
        return Task.FromResult(AuthenticateResult.Success(ticket));
    }
    return Task.FromResult(AuthenticateResult.Fail("Chiave non valida"));
}
```

## Verificare le risposte 401 e 403 {#net-permessi}
sintassi: 403 Forbidden
cosa: Prova una richiesta anonima, una chiave errata e una di sola lettura.
cerca: aspnet core magazzino permessi 403 Forbidden accesso
livello: medio
prova: compila

Rileggi tutti i prodotti per escludere scritture.

```js
if(protetto){
  await invia('POST','/prodotti',401,p,null)
  await invia('POST','/prodotti',401,p,'errata')
  await invia('POST','/prodotti',403,p,lettore)
  assert.deepEqual(await get('/prodotti'),iniziale)
}
```

## Ordinare le fasi della richiesta {#net-pipeline}
sintassi: UseAuthorization
cosa: Esegui autenticazione e autorizzazione prima dei gestori.
cerca: aspnet core magazzino pipeline UseAuthorization accesso
livello: medio
prova: compila

Le pagine e il controller convivono con le Minimal API.

```csharp
app.MapStaticAssets();
app.UseAuthentication();
app.UseAuthorization();
app.UseAntiforgery();
app.MapControllers();
app.MapRazorPages();
app.MapRazorComponents<Magazzino.Pannello>().AddInteractiveServerRenderMode();
Risposte.Mappa(app);
app.Run();
```

## Validare prima del salvataggio {#net-vincoli}
sintassi: Normalizza
cosa: Conta i caratteri Unicode dopo Trim.
cerca: aspnet core magazzino vincoli Normalizza accesso
livello: medio
prova: compila

Il prezzo e le quantità hanno limiti dichiarati nel dominio.

```csharp
public Prodotto Normalizza()
{
    var nome = Nome?.Trim() ?? "";
    if (Id <= 0) throw new ErroreProdotto("Codice non valido");
    if (nome.EnumerateRunes().Count() is < 1 or > 48 || nome.Any(char.IsControl))
        throw new ErroreProdotto("Nome non valido");
    if (Pezzi is < 0 or > 1_000_000) throw new ErroreProdotto("Quantità non valida");
    if (Centesimi is < 0 or > 100_000_000) throw new ErroreProdotto("Prezzo non valido");
    return this with { Nome = nome };
}
```
