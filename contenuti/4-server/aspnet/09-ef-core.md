---
argomento: ef-core
titolo: Database con Entity Framework Core
intro: EF Core con SQLite dentro un’app ASP.NET Core: contesto, registrazione, migrazioni e le query più usate. Gli esempi usano un file `rubrica.db` creato nella cartella dell’esempio.
---

## Definire il modello e il DbContext {#ef-modello-contesto}
sintassi: class RubricaDb : DbContext { public DbSet<Contatto> Contatti => Set<Contatto>(); }
cosa: Ogni classe esposta come `DbSet<T>` diventa una tabella; le proprietà diventano colonne. `Id` è la chiave primaria per convenzione e `OnConfiguring` sceglie il database.
cerca: DbContext DbSet entità modello tabella chiave primaria OnConfiguring UseSqlite Microsoft.EntityFrameworkCore.Sqlite
concetto: dbcodice.modello
livello: base
vedi: dbcodice.cs-ef-modello, aspnet.ef-adddbcontext

Nelle app web il contesto non si configura in `OnConfiguring` ma con `AddDbContext`: vedi la voce successiva.

```csharp
#:sdk Microsoft.NET.Sdk.Web
#:package Microsoft.EntityFrameworkCore.Sqlite@10.0.0
#:property PublishAot=false

using Microsoft.EntityFrameworkCore;

using var db = new RubricaDb();
Console.WriteLine(db.Model.FindEntityType(typeof(Contatto))!.GetTableName());

class Contatto { public int Id { get; set; } public string Nome { get; set; } = ""; public string? Citta { get; set; } }
class RubricaDb : DbContext
{
    public DbSet<Contatto> Contatti => Set<Contatto>();
    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite("Data Source=rubrica.db");
}
```

```uscita
Contatti
```

## Registrare il contesto con AddDbContext {#ef-adddbcontext}
sintassi: builder.Services.AddDbContext<RubricaDb>(o => o.UseSqlite(stringaDiConnessione))
cosa: `AddDbContext` registra il contesto con durata scoped: ogni richiesta ne riceve uno nuovo e lo libera alla fine. I gestori lo chiedono come parametro.
cerca: AddDbContext UseSqlite connection string GetConnectionString DbContextOptions Unable to resolve service
concetto: dbcodice.connetti
livello: base
vedi: aspnet.conf-iconfiguration, aspnet.di-scoped, aspnet.ef-crea-database

Il contesto non è thread-safe: non condividerlo tra richieste né tra attività parallele. Per i servizi in background usa `IDbContextFactory<T>`.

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
#:package Microsoft.EntityFrameworkCore.Sqlite@10.0.0
#:property PublishAot=false

using Microsoft.EntityFrameworkCore;
var builder = WebApplication.CreateBuilder(args);
// di solito la stringa sta in appsettings.json, sezione ConnectionStrings
builder.Configuration["ConnectionStrings:Rubrica"] = "Data Source=rubrica.db";
builder.Services.AddDbContext<RubricaDb>(o => o.UseSqlite(builder.Configuration.GetConnectionString("Rubrica")));
var app = builder.Build();
app.MapGet("/db", (RubricaDb db) => db.Database.ProviderName);

// Chiedi: aiuto del blocco «prepara», fa le richieste HTTP (in un’app vera: app.Run())
await app.Chiedi("GET /db");
class RubricaDb(DbContextOptions<RubricaDb> opzioni) : DbContext(opzioni);
```

```uscita
GET /db -> 200 Microsoft.EntityFrameworkCore.Sqlite
```

## Creare il database all’avvio {#ef-crea-database}
sintassi: db.Database.EnsureCreated()
cosa: `EnsureCreated` crea il file e le tabelle se non esistono e restituisce `true`; se il database c’è già non fa nulla. Va bene per prove e piccoli strumenti, non per schemi che cambiano.
cerca: EnsureCreated crea database tabelle SQLite Database.EnsureDeleted prova sviluppo senza migrazioni
concetto: dbcodice.crea-tabella
livello: base
vedi: aspnet.ef-migrazioni, aspnet.di-scope-manuale

`EnsureCreated` e le migrazioni non si mescolano: se vuoi le migrazioni, non usare `EnsureCreated`.

```csharp prepara
class Contatto { public int Id { get; set; } public string Nome { get; set; } = ""; public string? Citta { get; set; } }

class RubricaDb : DbContext
{
    public DbSet<Contatto> Contatti => Set<Contatto>();
    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite("Data Source=rubrica.db");
}
```

```csharp
#:sdk Microsoft.NET.Sdk.Web
#:package Microsoft.EntityFrameworkCore.Sqlite@10.0.0
#:property PublishAot=false

using Microsoft.EntityFrameworkCore;

using var db = new RubricaDb();
Console.WriteLine(db.Database.EnsureCreated());
Console.WriteLine(db.Database.EnsureCreated());
Console.WriteLine(await db.Contatti.CountAsync());
```

```uscita
True
False
0
```

## Creare le migrazioni con dotnet ef {#ef-migrazioni}
sintassi: dotnet ef migrations add Nome · dotnet ef database update
cosa: Le migrazioni registrano le modifiche al modello come file C# versionati. `migrations add` ne genera una, `database update` la applica al database.
cerca: dotnet ef migrations add database update dotnet-ef Design tool migrazione schema script
concetto: dbcodice.migrazione
livello: medio
prova: fermo
vedi: aspnet.ef-migrate-avvio, dotnet.tool-globale

Servono il pacchetto `Microsoft.EntityFrameworkCore.Design` nel progetto e `dotnet-ef` della stessa versione maggiore di EF Core. `dotnet ef migrations script` produce lo script SQL da dare a chi gestisce il database di produzione.

```bash
dotnet tool install --global dotnet-ef
dotnet add package Microsoft.EntityFrameworkCore.Design
dotnet ef migrations add Iniziale
dotnet ef database update
```

## Applicare le migrazioni all’avvio {#ef-migrate-avvio}
sintassi: db.Database.Migrate()
cosa: `Migrate` applica le migrazioni mancanti e crea il database se serve. Si chiama all’avvio dentro un ambito, perché il contesto è scoped.
cerca: Migrate MigrateAsync migrazioni all'avvio GetPendingMigrations CreateScope applicare aggiornare schema produzione
concetto: dbcodice.migrazione
livello: medio
vedi: aspnet.ef-migrazioni, aspnet.di-scope-manuale

Con più istanze dell’app avviate insieme le migrazioni possono scontrarsi: in produzione conviene applicarle come passo a parte del rilascio.

```csharp
#:sdk Microsoft.NET.Sdk.Web
#:package Microsoft.EntityFrameworkCore.Sqlite@10.0.0
#:property PublishAot=false

using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddDbContext<RubricaDb>(o => o.UseSqlite("Data Source=rubrica.db"));
var app = builder.Build();
using var ambito = app.Services.CreateScope();
var db = ambito.ServiceProvider.GetRequiredService<RubricaDb>();
db.Database.Migrate();
Console.WriteLine(db.Database.GetPendingMigrations().Count());
class RubricaDb(DbContextOptions<RubricaDb> opzioni) : DbContext(opzioni);
```

```uscita
0
```

## Leggere righe in modo asincrono {#ef-query-async}
sintassi: await db.Contatti.Where(…).ToListAsync() · FirstOrDefaultAsync(…) · CountAsync()
cosa: I metodi `…Async` di EF Core non bloccano il thread mentre il database risponde. Nelle app web si usano sempre al posto delle versioni sincrone.
cerca: ToListAsync FirstOrDefaultAsync FirstAsync SingleAsync CountAsync AnyAsync Where OrderBy query LINQ asincrona
concetto: dbcodice.interroga
livello: base
vedi: aspnet.ef-asnotracking, aspnet.ef-pagina-filtri, dbcodice.cs-ef-tutte

Le condizioni di `Where` vengono tradotte in SQL: usa solo espressioni che EF sa tradurre, altrimenti lancia un’eccezione.

```csharp prepara
class Contatto { public int Id { get; set; } public string Nome { get; set; } = ""; public string? Citta { get; set; } }

class RubricaDb : DbContext
{
    public DbSet<Contatto> Contatti => Set<Contatto>();
    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite("Data Source=rubrica.db");

    public static RubricaDb Nuovo()
    {
        var db = new RubricaDb();
        db.Database.EnsureCreated();
        db.Contatti.AddRange(new Contatto { Nome = "Anna Bianchi", Citta = "Roma" }, new Contatto { Nome = "Marco Conti", Citta = "Milano" }, new Contatto { Nome = "Giulia Amato", Citta = "Roma" });
        db.SaveChanges();
        db.ChangeTracker.Clear();
        return db;
    }
}
```

```csharp
#:sdk Microsoft.NET.Sdk.Web
#:package Microsoft.EntityFrameworkCore.Sqlite@10.0.0
#:property PublishAot=false

using Microsoft.EntityFrameworkCore;

using var db = RubricaDb.Nuovo();
var romani = await db.Contatti.Where(c => c.Citta == "Roma").OrderBy(c => c.Nome).ToListAsync();
var marco = await db.Contatti.FirstOrDefaultAsync(c => c.Nome.StartsWith("Marco"));
Console.WriteLine(string.Join(", ", romani.Select(c => c.Nome)));
Console.WriteLine(marco?.Citta);
Console.WriteLine(await db.Contatti.CountAsync());
```

```uscita
Anna Bianchi, Giulia Amato
Milano
3
```

## Leggere senza tracciamento con AsNoTracking {#ef-asnotracking}
sintassi: db.Contatti.AsNoTracking().ToListAsync()
cosa: Di norma EF Core tiene traccia delle entità lette per poterle salvare dopo una modifica. Per le sole letture `AsNoTracking` evita questo lavoro ed è più veloce.
cerca: AsNoTracking ChangeTracker tracciamento sola lettura prestazioni query ChangeTracker.Entries AsNoTrackingWithIdentityResolution
livello: medio
vedi: aspnet.ef-query-async, aspnet.ef-modifica

Con `AsNoTracking` le modifiche agli oggetti letti non vengono salvate da `SaveChanges`.

```csharp prepara
class Contatto { public int Id { get; set; } public string Nome { get; set; } = ""; public string? Citta { get; set; } }

class RubricaDb : DbContext
{
    public DbSet<Contatto> Contatti => Set<Contatto>();
    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite("Data Source=rubrica.db");

    public static RubricaDb Nuovo()
    {
        var db = new RubricaDb();
        db.Database.EnsureCreated();
        db.Contatti.AddRange(new Contatto { Nome = "Anna Bianchi", Citta = "Roma" }, new Contatto { Nome = "Marco Conti", Citta = "Milano" }, new Contatto { Nome = "Giulia Amato", Citta = "Roma" });
        db.SaveChanges();
        db.ChangeTracker.Clear();
        return db;
    }
}
```

```csharp
#:sdk Microsoft.NET.Sdk.Web
#:package Microsoft.EntityFrameworkCore.Sqlite@10.0.0
#:property PublishAot=false

using Microsoft.EntityFrameworkCore;

using var db = RubricaDb.Nuovo();
await db.Contatti.AsNoTracking().ToListAsync();
Console.WriteLine(db.ChangeTracker.Entries().Count());
await db.Contatti.ToListAsync();
Console.WriteLine(db.ChangeTracker.Entries().Count());
```

```uscita
0
3
```

## Inserire una riga e leggere l’id {#ef-inserisci}
sintassi: db.Contatti.Add(oggetto); await db.SaveChangesAsync()
cosa: `Add` segna l’oggetto da inserire; `SaveChangesAsync` scrive tutto in una transazione e riempie l’`Id` generato dal database.
cerca: Add AddRange SaveChangesAsync inserire riga id generato autoincrement DbContext salvare modifiche
concetto: dbcodice.inserisci
livello: base
vedi: aspnet.ef-modifica, dbcodice.cs-ef-inserisci

`SaveChanges` salva insieme tutte le modifiche pendenti del contesto: più `Add` prima di una sola chiamata formano un’unica transazione.

```csharp prepara
class Contatto { public int Id { get; set; } public string Nome { get; set; } = ""; public string? Citta { get; set; } }

class RubricaDb : DbContext
{
    public DbSet<Contatto> Contatti => Set<Contatto>();
    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite("Data Source=rubrica.db");

    public static RubricaDb Nuovo()
    {
        var db = new RubricaDb();
        db.Database.EnsureCreated();
        db.Contatti.AddRange(new Contatto { Nome = "Anna Bianchi", Citta = "Roma" }, new Contatto { Nome = "Marco Conti", Citta = "Milano" }, new Contatto { Nome = "Giulia Amato", Citta = "Roma" });
        db.SaveChanges();
        db.ChangeTracker.Clear();
        return db;
    }
}
```

```csharp
#:sdk Microsoft.NET.Sdk.Web
#:package Microsoft.EntityFrameworkCore.Sqlite@10.0.0
#:property PublishAot=false

using Microsoft.EntityFrameworkCore;

using var db = RubricaDb.Nuovo();
var nuovo = new Contatto { Nome = "Luca Ferri", Citta = "Torino" };
db.Contatti.Add(nuovo);
await db.SaveChangesAsync();
Console.WriteLine(nuovo.Id);
```

```uscita
4
```

## Modificare una riga già letta {#ef-modifica}
sintassi: oggetto.Proprieta = valore; await db.SaveChangesAsync()
cosa: Le entità lette con il tracciamento attivo sono osservate: cambi una proprietà e `SaveChangesAsync` genera da solo l’`UPDATE`, solo per le colonne cambiate.
cerca: SaveChangesAsync update modifica entità tracciata FindAsync change tracking aggiornare riga proprietà
concetto: dbcodice.aggiorna
livello: base
vedi: aspnet.ef-massivo, aspnet.ef-asnotracking, dbcodice.cs-ef-aggiorna

`SaveChangesAsync` restituisce il numero di righe scritte: zero significa che non è cambiato niente.

```csharp prepara
class Contatto { public int Id { get; set; } public string Nome { get; set; } = ""; public string? Citta { get; set; } }

class RubricaDb : DbContext
{
    public DbSet<Contatto> Contatti => Set<Contatto>();
    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite("Data Source=rubrica.db");

    public static RubricaDb Nuovo()
    {
        var db = new RubricaDb();
        db.Database.EnsureCreated();
        db.Contatti.AddRange(new Contatto { Nome = "Anna Bianchi", Citta = "Roma" }, new Contatto { Nome = "Marco Conti", Citta = "Milano" }, new Contatto { Nome = "Giulia Amato", Citta = "Roma" });
        db.SaveChanges();
        db.ChangeTracker.Clear();
        return db;
    }
}
```

```csharp
#:sdk Microsoft.NET.Sdk.Web
#:package Microsoft.EntityFrameworkCore.Sqlite@10.0.0
#:property PublishAot=false

using Microsoft.EntityFrameworkCore;

using var db = RubricaDb.Nuovo();
var anna = await db.Contatti.FirstAsync(c => c.Nome.StartsWith("Anna"));
anna.Citta = "Torino";
Console.WriteLine(await db.SaveChangesAsync());
Console.WriteLine((await db.Contatti.FindAsync(anna.Id))!.Citta);
```

```uscita
1
Torino
```

## Aggiornare o eliminare molte righe con una query {#ef-massivo}
sintassi: query.ExecuteUpdateAsync(s => s.SetProperty(…)) · query.ExecuteDeleteAsync()
cosa: `ExecuteUpdateAsync` e `ExecuteDeleteAsync` eseguono un solo `UPDATE` o `DELETE` sul database, senza caricare le righe. Restituiscono quante ne hanno toccate.
cerca: ExecuteUpdateAsync ExecuteDeleteAsync SetProperty bulk aggiornamento massivo eliminare molte righe senza caricare
concetto: dbcodice.elimina
livello: avanzato
da: EF Core 7
vedi: aspnet.ef-modifica, dbcodice.cs-ef-elimina

Queste istruzioni vanno subito al database e ignorano il tracciamento: le entità già caricate nel contesto non si aggiornano.

```csharp prepara
class Contatto { public int Id { get; set; } public string Nome { get; set; } = ""; public string? Citta { get; set; } }

class RubricaDb : DbContext
{
    public DbSet<Contatto> Contatti => Set<Contatto>();
    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite("Data Source=rubrica.db");

    public static RubricaDb Nuovo()
    {
        var db = new RubricaDb();
        db.Database.EnsureCreated();
        db.Contatti.AddRange(new Contatto { Nome = "Anna Bianchi", Citta = "Roma" }, new Contatto { Nome = "Marco Conti", Citta = "Milano" }, new Contatto { Nome = "Giulia Amato", Citta = "Roma" });
        db.SaveChanges();
        db.ChangeTracker.Clear();
        return db;
    }
}
```

```csharp
#:sdk Microsoft.NET.Sdk.Web
#:package Microsoft.EntityFrameworkCore.Sqlite@10.0.0
#:property PublishAot=false

using Microsoft.EntityFrameworkCore;

using var db = RubricaDb.Nuovo();
var aggiornate = await db.Contatti.Where(c => c.Citta == "Roma").ExecuteUpdateAsync(s => s.SetProperty(c => c.Citta, "Napoli"));
var eliminate = await db.Contatti.Where(c => c.Citta == "Milano").ExecuteDeleteAsync();
Console.WriteLine($"{aggiornate} aggiornate, {eliminate} eliminata");
```

```uscita
2 aggiornate, 1 eliminata
```

## Filtrare, ordinare e dividere in pagine {#ef-pagina-filtri}
sintassi: query.OrderBy(…).Skip((pagina - 1) * perPagina).Take(perPagina)
cosa: `Skip` e `Take` diventano `OFFSET` e `LIMIT` nell’SQL. Metti sempre un `OrderBy` prima: senza, l’ordine delle righe non è garantito e le pagine si sovrappongono.
cerca: Skip Take OrderBy paginazione pagina offset limit Select proiezione elenco contatti
concetto: lista.pagina
livello: base
vedi: aspnet.ricetta-paginazione, aspnet.ef-query-async

`Select` prima di `ToListAsync` legge solo le colonne che servono, non l’intera riga.

```csharp prepara
class Contatto { public int Id { get; set; } public string Nome { get; set; } = ""; public string? Citta { get; set; } }

class RubricaDb : DbContext
{
    public DbSet<Contatto> Contatti => Set<Contatto>();
    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite("Data Source=rubrica.db");

    public static RubricaDb Nuovo()
    {
        var db = new RubricaDb();
        db.Database.EnsureCreated();
        db.Contatti.AddRange(new Contatto { Nome = "Anna Bianchi", Citta = "Roma" }, new Contatto { Nome = "Marco Conti", Citta = "Milano" }, new Contatto { Nome = "Giulia Amato", Citta = "Roma" });
        db.SaveChanges();
        db.ChangeTracker.Clear();
        return db;
    }
}
```

```csharp
#:sdk Microsoft.NET.Sdk.Web
#:package Microsoft.EntityFrameworkCore.Sqlite@10.0.0
#:property PublishAot=false

using Microsoft.EntityFrameworkCore;

using var db = RubricaDb.Nuovo();
int pagina = 2, perPagina = 2;
var nomi = await db.Contatti.OrderBy(c => c.Nome)
    .Skip((pagina - 1) * perPagina).Take(perPagina)
    .Select(c => c.Nome).ToListAsync();
Console.WriteLine(string.Join(", ", nomi));
```

```uscita
Marco Conti
```

## Caricare le entità collegate con Include {#ef-relazioni}
sintassi: db.Gruppi.Include(g => g.Contatti)
cosa: Una proprietà di lista tra due classi crea una relazione uno-a-molti. EF non carica le entità collegate da sola: `Include` aggiunge il `JOIN` e le legge insieme.
cerca: Include ThenInclude relazione uno a molti chiave esterna navigazione join lazy loading
livello: medio
vedi: aspnet.ef-query-async, aspnet.ef-modello-contesto

Senza `Include` la lista collegata resta vuota: non è un errore, è la causa più comune di «mancano i dati».

```csharp prepara
class Db : DbContext
{
    public DbSet<Gruppo> Gruppi => Set<Gruppo>();
    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite("Data Source=rubrica.db");
}
```

```csharp
#:sdk Microsoft.NET.Sdk.Web
#:package Microsoft.EntityFrameworkCore.Sqlite@10.0.0
#:property PublishAot=false

using Microsoft.EntityFrameworkCore;

using var db = new Db();
db.Database.EnsureCreated();
db.Gruppi.Add(new Gruppo { Nome = "Amici", Contatti = [new() { Nome = "Marco Conti" }, new() { Nome = "Luca Ferri" }] });
await db.SaveChangesAsync();
var amici = await db.Gruppi.Include(g => g.Contatti).AsNoTracking().FirstAsync();
Console.WriteLine($"{amici.Nome}: {string.Join(", ", amici.Contatti.Select(c => c.Nome))}");
class Gruppo { public int Id { get; set; } public string Nome { get; set; } = ""; public List<Persona> Contatti { get; set; } = []; }
class Persona { public int Id { get; set; } public string Nome { get; set; } = ""; public int GruppoId { get; set; } }
```

```uscita
Amici: Marco Conti, Luca Ferri
```
