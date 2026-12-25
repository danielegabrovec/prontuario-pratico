---
argomento: net-contesto
titolo: Magazzino · Contesto e provider
intro: Segui le righe del progetto scaricabile e confronta i risultati sul campione comune di tre prodotti.
---

## Dichiarare il contesto EF Core {#net-modello}
sintassi: DbContext
cosa: Ricevi le opzioni dal contenitore di servizi.
cerca: efcore entity framework magazzino modello DbContext contesto
livello: medio
prova: compila

Il DbSet rappresenta la raccolta persistente dei prodotti.

```csharp
public sealed class Archivio(DbContextOptions<Archivio> options) : DbContext(options)
{
    public DbSet<Prodotto> Prodotti => Set<Prodotto>();
```

## Configurare chiave e nome univoco {#net-chiave}
sintassi: HasIndex
cosa: Definisci il codice assegnato dal chiamante.
cerca: efcore entity framework magazzino chiave HasIndex contesto
livello: medio
prova: compila

Il vincolo univoco sul nome è applicato dal database anche fra richieste concorrenti.

```csharp
protected override void OnModelCreating(ModelBuilder builder)
{
    var p = builder.Entity<Prodotto>();
    p.ToTable("prodotti_net");
    p.HasKey(x => x.Id);
    p.Property(x => x.Id).ValueGeneratedNever();
    p.Property(x => x.Nome).IsRequired().HasMaxLength(96);
    p.HasIndex(x => x.Nome).IsUnique();
}
```

## Leggere la stringa di connessione {#net-config}
sintassi: GetConnectionString
cosa: Seleziona il motore da configurazione.
cerca: efcore entity framework magazzino config GetConnectionString contesto
livello: medio
prova: compila

Il laboratorio interrompe l’avvio se un server esterno manca della connessione richiesta.

```csharp
public static void Configura(DbContextOptionsBuilder opzioni, IConfiguration config)
{
    var motore = config["Motore"] ?? "sqlite";
    var connessione = config.GetConnectionString("Magazzino");
    if (motore != "sqlite" && string.IsNullOrWhiteSpace(connessione))
        throw new InvalidOperationException("Indicare un archivio di laboratorio");
```

## Usare EF Core con SQLite {#net-sqlite}
sintassi: UseSqlite
cosa: Lascia la configurazione predefinita per usare il file locale.
cerca: efcore entity framework magazzino sqlite UseSqlite contesto
livello: medio
prova: compila

Un database già esistente viene riaperto senza reinserire il campione.

```csharp
switch (motore)
{
    case "sqlite": opzioni.UseSqlite(connessione ?? "Data Source=magazzino-net.sqlite"); break;
    case "postgres": opzioni.UseNpgsql(connessione); break;
    case "sqlserver": opzioni.UseSqlServer(connessione); break;
    case "mysql": opzioni.UseMySQL(connessione!); break;
    default: throw new InvalidOperationException("Motore sconosciuto");
}
```

## Collegare PostgreSQL con Npgsql {#net-postgres}
sintassi: UseNpgsql
cosa: Imposta Motore su postgres e fornisci una connessione a un database vuoto.
cerca: efcore entity framework magazzino postgres UseNpgsql contesto
livello: medio
prova: compila

Il provider usa le opzioni del contesto comune.

```csharp
case "sqlite": opzioni.UseSqlite(connessione ?? "Data Source=magazzino-net.sqlite"); break;
case "postgres": opzioni.UseNpgsql(connessione); break;
case "sqlserver": opzioni.UseSqlServer(connessione); break;
case "mysql": opzioni.UseMySQL(connessione!); break;
default: throw new InvalidOperationException("Motore sconosciuto");
```

## Usare il provider MySQL {#net-mysql}
sintassi: UseMySQL
cosa: Seleziona mysql per usare MySql.EntityFrameworkCore.
cerca: efcore entity framework magazzino mysql UseMySQL contesto
livello: medio
prova: compila

La grafia del metodo è quella del provider Oracle usato in questo progetto.

```csharp
case "sqlite": opzioni.UseSqlite(connessione ?? "Data Source=magazzino-net.sqlite"); break;
case "postgres": opzioni.UseNpgsql(connessione); break;
case "sqlserver": opzioni.UseSqlServer(connessione); break;
case "mysql": opzioni.UseMySQL(connessione!); break;
default: throw new InvalidOperationException("Motore sconosciuto");
```

## Scegliere SQL Server LocalDB {#net-sqlserver}
sintassi: UseSqlServer
cosa: Imposta sqlserver e il nome della nuova istanza isolata.
cerca: efcore entity framework magazzino sqlserver UseSqlServer contesto
livello: medio
prova: compila

La connessione usa autenticazione integrata nel collaudo Windows.

```csharp
case "sqlite": opzioni.UseSqlite(connessione ?? "Data Source=magazzino-net.sqlite"); break;
case "postgres": opzioni.UseNpgsql(connessione); break;
case "sqlserver": opzioni.UseSqlServer(connessione); break;
case "mysql": opzioni.UseMySQL(connessione!); break;
default: throw new InvalidOperationException("Motore sconosciuto");
```

## Registrare una fabbrica di contesti {#net-factory}
sintassi: AddDbContextFactory
cosa: Registra la creazione dei contesti nel contenitore.
cerca: efcore entity framework magazzino factory AddDbContextFactory contesto
livello: medio
prova: compila

Per Blazor usa un’istanza per operazione e rilasciala subito.

```csharp
builder.Services.AddDbContextFactory<Archivio>(o => Archivio.Configura(o, config));
```

## Aprire un ambito all’avvio {#net-scope}
sintassi: CreateAsyncScope
cosa: Risolvi il contesto in un ambito temporaneo.
cerca: efcore entity framework magazzino scope CreateAsyncScope contesto
livello: medio
prova: compila

Alla fine del blocco le risorse vengono rilasciate prima di accettare richieste.

```csharp
var app = builder.Build();
await using (var scope = app.Services.CreateAsyncScope())
{
    var db = scope.ServiceProvider.GetRequiredService<Archivio>();
    await db.Inizializza();
}
```

## Inizializzare un database di prova {#net-crea}
sintassi: EnsureCreatedAsync
cosa: Crea lo schema solo su un archivio di laboratorio nuovo.
cerca: efcore entity framework magazzino crea EnsureCreatedAsync contesto
livello: medio
prova: compila

Per evolvere uno schema esistente occorre pianificare le migrazioni.

```csharp
public async Task Inizializza()
{
    // Solo archivi nuovi di laboratorio. Non ripopolare una tabella svuotata.
    if (await Database.EnsureCreatedAsync())
    {
        Prodotti.AddRange(Prodotto.Campione());
        await SaveChangesAsync();
    }
}
```
