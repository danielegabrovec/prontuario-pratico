---
argomento: csharp-ef
titolo: C# con Entity Framework Core
intro: EF Core con SQLite: una classe per la tabella, un contesto per il database, LINQ al posto di SQL. Dopo le operazioni di base: tabelle esistenti, relazioni e Include, proiezioni, tracking, aggiornamenti in blocco, SQL a mano, concorrenza, migrazioni e pool.
---

## Definire il modello e il contesto {#cs-ef-modello}
sintassi: class Nome : DbContext { public DbSet<Entità> Tabella { get; set; } }
cosa: Una classe normale descrive la riga, un `DbContext` con un `DbSet<T>` per ogni tabella descrive il database. `OnConfiguring` sceglie il provider e il file.
cerca: EntityFramework entity framework DbContext DbSet entità modello UseSqlite tabella classe orm
concetto: dbcodice.modello
livello: base
vedi: dbcodice.orm-drizzle-modello, dbcodice.orm-prisma-modello

Per convenzione la proprietà `Id` è la chiave primaria. `HasData` inserisce righe fisse alla creazione del database.

```csharp prepara
class Contatto
{
    public int Id { get; set; }
    public string Nome { get; set; } = "";
    public string? Citta { get; set; }
}

class Rubrica : DbContext
{
    public DbSet<Contatto> Contatti => Set<Contatto>();

    protected override void OnConfiguring(DbContextOptionsBuilder opzioni) =>
        opzioni.UseSqlite("Data Source=rubrica.db");

    protected override void OnModelCreating(ModelBuilder modello) =>
        modello.Entity<Contatto>().HasData(
            new Contatto { Id = 1, Nome = "Anna", Citta = "Roma" },
            new Contatto { Id = 2, Nome = "Marco", Citta = "Milano" },
            new Contatto { Id = 3, Nome = "Giulia", Citta = "Torino" });
}
```

```csharp
#:package Microsoft.EntityFrameworkCore.Sqlite@10.0.0
#:property PublishAot=false

using Microsoft.EntityFrameworkCore;

using var db = new Rubrica();
db.Database.EnsureCreated();
Console.WriteLine(db.Model.FindEntityType(typeof(Contatto))!.GetTableName());
```

```uscita
Contatti
```

## Creare il database e le tabelle {#cs-ef-apri}
sintassi: db.Database.EnsureCreated() · db.Database.EnsureDeleted()
cosa: `EnsureCreated` crea il file e le tabelle se mancano; non fa niente se esistono. `EnsureDeleted` cancella tutto. Per un progetto vero si usano le migrazioni.
cerca: EnsureCreated EnsureDeleted Database creare database tabelle connessione apri migrazioni
concetto: dbcodice.connetti
livello: base
vedi: dbcodice.cs-ado-apri, dbcodice.cs-ef-modello

Il contesto apre e chiude la connessione da solo: tu non chiami mai `Open()`.

```csharp prepara
class Contatto
{
    public int Id { get; set; }
    public string Nome { get; set; } = "";
    public string? Citta { get; set; }
}

class Rubrica : DbContext
{
    public DbSet<Contatto> Contatti => Set<Contatto>();

    protected override void OnConfiguring(DbContextOptionsBuilder opzioni) =>
        opzioni.UseSqlite("Data Source=rubrica.db");

    protected override void OnModelCreating(ModelBuilder modello) =>
        modello.Entity<Contatto>().HasData(
            new Contatto { Id = 1, Nome = "Anna", Citta = "Roma" },
            new Contatto { Id = 2, Nome = "Marco", Citta = "Milano" },
            new Contatto { Id = 3, Nome = "Giulia", Citta = "Torino" });
}
```

```csharp
#:package Microsoft.EntityFrameworkCore.Sqlite@10.0.0
#:property PublishAot=false

using Microsoft.EntityFrameworkCore;

using var db = new Rubrica();
db.Database.EnsureDeleted();
Console.WriteLine($"creato: {db.Database.EnsureCreated()}");
Console.WriteLine($"creato: {db.Database.EnsureCreated()}");
```

```uscita
creato: True
creato: False
```

## Inserire una riga {#cs-ef-inserisci}
sintassi: db.Contatti.Add(oggetto); db.SaveChanges()
cosa: `Add` segna l’oggetto come nuovo, `SaveChanges` lo scrive nel database e riempie la proprietà `Id` con il valore assegnato.
cerca: Add SaveChanges insert inserisci riga nuova id generato oggetto scrivere ef
concetto: dbcodice.inserisci
livello: base
vedi: dbcodice.cs-ado-inserisci, dbcodice.node-sqlite-inserisci

I valori viaggiano come parametri: EF non incolla mai i dati nel testo SQL.

```csharp prepara
class Contatto
{
    public int Id { get; set; }
    public string Nome { get; set; } = "";
    public string? Citta { get; set; }
}

class Rubrica : DbContext
{
    public DbSet<Contatto> Contatti => Set<Contatto>();

    protected override void OnConfiguring(DbContextOptionsBuilder opzioni) =>
        opzioni.UseSqlite("Data Source=rubrica.db");

    protected override void OnModelCreating(ModelBuilder modello) =>
        modello.Entity<Contatto>().HasData(
            new Contatto { Id = 1, Nome = "Anna", Citta = "Roma" },
            new Contatto { Id = 2, Nome = "Marco", Citta = "Milano" },
            new Contatto { Id = 3, Nome = "Giulia", Citta = "Torino" });
}
```

```csharp
#:package Microsoft.EntityFrameworkCore.Sqlite@10.0.0
#:property PublishAot=false

using Microsoft.EntityFrameworkCore;

using var db = new Rubrica();
db.Database.EnsureCreated();
var nuovo = new Contatto { Nome = "Luca", Citta = "Milano" };
db.Contatti.Add(nuovo);
db.SaveChanges();
Console.WriteLine($"id nuovo: {nuovo.Id}");
```

```uscita
id nuovo: 4
```

## Leggere tutte le righe {#cs-ef-tutte}
sintassi: db.Contatti.Where(…).OrderBy(…).ToList()
cosa: La query si scrive con LINQ; EF la traduce in SQL ed esegue quando chiami `ToList()` o scorri il risultato.
cerca: ToList Where OrderBy linq select leggere elenco righe query lista ef
concetto: dbcodice.interroga
livello: base
vedi: dbcodice.cs-ado-tutte, dbcodice.node-sqlite-tutte

Per sola lettura aggiungi `AsNoTracking()`: EF non tiene traccia degli oggetti e va più veloce.

```csharp prepara
class Contatto
{
    public int Id { get; set; }
    public string Nome { get; set; } = "";
    public string? Citta { get; set; }
}

class Rubrica : DbContext
{
    public DbSet<Contatto> Contatti => Set<Contatto>();

    protected override void OnConfiguring(DbContextOptionsBuilder opzioni) =>
        opzioni.UseSqlite("Data Source=rubrica.db");

    protected override void OnModelCreating(ModelBuilder modello) =>
        modello.Entity<Contatto>().HasData(
            new Contatto { Id = 1, Nome = "Anna", Citta = "Roma" },
            new Contatto { Id = 2, Nome = "Marco", Citta = "Milano" },
            new Contatto { Id = 3, Nome = "Giulia", Citta = "Torino" });
}
```

```csharp
#:package Microsoft.EntityFrameworkCore.Sqlite@10.0.0
#:property PublishAot=false

using Microsoft.EntityFrameworkCore;

using var db = new Rubrica();
db.Database.EnsureCreated();
var contatti = db.Contatti.AsNoTracking().OrderBy(c => c.Nome).ToList();
foreach (var c in contatti) Console.WriteLine($"{c.Nome} ({c.Citta})");
```

```uscita
Anna (Roma)
Giulia (Torino)
Marco (Milano)
```

## Leggere una riga per id {#cs-ef-per-id}
sintassi: db.Contatti.Find(id) · db.Contatti.FirstOrDefault(c => c.Id == id)
cosa: `Find` cerca per chiave primaria e restituisce `null` se non c’è. Con `FirstOrDefault` puoi filtrare su qualunque campo.
cerca: Find FirstOrDefault SingleOrDefault where id riga singola null non trovata chiave primaria
concetto: dbcodice.parametri
livello: base
vedi: dbcodice.cs-ado-per-id, dbcodice.sicurezza-injection

```csharp prepara
class Contatto
{
    public int Id { get; set; }
    public string Nome { get; set; } = "";
    public string? Citta { get; set; }
}

class Rubrica : DbContext
{
    public DbSet<Contatto> Contatti => Set<Contatto>();

    protected override void OnConfiguring(DbContextOptionsBuilder opzioni) =>
        opzioni.UseSqlite("Data Source=rubrica.db");

    protected override void OnModelCreating(ModelBuilder modello) =>
        modello.Entity<Contatto>().HasData(
            new Contatto { Id = 1, Nome = "Anna", Citta = "Roma" },
            new Contatto { Id = 2, Nome = "Marco", Citta = "Milano" },
            new Contatto { Id = 3, Nome = "Giulia", Citta = "Torino" });
}
```

```csharp
#:package Microsoft.EntityFrameworkCore.Sqlite@10.0.0
#:property PublishAot=false

using Microsoft.EntityFrameworkCore;

using var db = new Rubrica();
db.Database.EnsureCreated();
Console.WriteLine(db.Contatti.Find(2)?.Nome ?? "non trovato");
Console.WriteLine(db.Contatti.Find(99)?.Nome ?? "non trovato");
```

```uscita
Marco
non trovato
```

## Aggiornare una riga {#cs-ef-aggiorna}
sintassi: oggetto.Proprietà = valore; db.SaveChanges() · query.ExecuteUpdate(…)
cosa: EF tiene traccia degli oggetti letti: cambi una proprietà e `SaveChanges` scrive solo la colonna modificata. Restituisce il numero di righe scritte.
cerca: SaveChanges update modifica ExecuteUpdate change tracking righe modificate aggiornare ef
concetto: dbcodice.aggiorna
livello: base
vedi: dbcodice.cs-ado-aggiorna, dbcodice.node-sqlite-aggiorna

Per aggiornare molte righe in un colpo, senza leggerle: `db.Contatti.Where(…).ExecuteUpdate(s => s.SetProperty(c => c.Citta, "Roma"))`.

```csharp prepara
class Contatto
{
    public int Id { get; set; }
    public string Nome { get; set; } = "";
    public string? Citta { get; set; }
}

class Rubrica : DbContext
{
    public DbSet<Contatto> Contatti => Set<Contatto>();

    protected override void OnConfiguring(DbContextOptionsBuilder opzioni) =>
        opzioni.UseSqlite("Data Source=rubrica.db");

    protected override void OnModelCreating(ModelBuilder modello) =>
        modello.Entity<Contatto>().HasData(
            new Contatto { Id = 1, Nome = "Anna", Citta = "Roma" },
            new Contatto { Id = 2, Nome = "Marco", Citta = "Milano" },
            new Contatto { Id = 3, Nome = "Giulia", Citta = "Torino" });
}
```

```csharp
#:package Microsoft.EntityFrameworkCore.Sqlite@10.0.0
#:property PublishAot=false

using Microsoft.EntityFrameworkCore;

using var db = new Rubrica();
db.Database.EnsureCreated();
var anna = db.Contatti.Find(1)!;
anna.Citta = "Napoli";
Console.WriteLine($"righe scritte: {db.SaveChanges()}");
```

```uscita
righe scritte: 1
```

## Eliminare una riga {#cs-ef-elimina}
sintassi: db.Contatti.Remove(oggetto); db.SaveChanges() · query.ExecuteDelete()
cosa: `Remove` segna l’oggetto da cancellare e `SaveChanges` esegue il `DELETE`. `ExecuteDelete` cancella direttamente le righe di una query, senza leggerle.
cerca: Remove RemoveRange ExecuteDelete SaveChanges delete cancella elimina riga ef
concetto: dbcodice.elimina
livello: base
vedi: dbcodice.cs-ado-elimina, dbcodice.node-sqlite-elimina

```csharp prepara
class Contatto
{
    public int Id { get; set; }
    public string Nome { get; set; } = "";
    public string? Citta { get; set; }
}

class Rubrica : DbContext
{
    public DbSet<Contatto> Contatti => Set<Contatto>();

    protected override void OnConfiguring(DbContextOptionsBuilder opzioni) =>
        opzioni.UseSqlite("Data Source=rubrica.db");

    protected override void OnModelCreating(ModelBuilder modello) =>
        modello.Entity<Contatto>().HasData(
            new Contatto { Id = 1, Nome = "Anna", Citta = "Roma" },
            new Contatto { Id = 2, Nome = "Marco", Citta = "Milano" },
            new Contatto { Id = 3, Nome = "Giulia", Citta = "Torino" });
}
```

```csharp
#:package Microsoft.EntityFrameworkCore.Sqlite@10.0.0
#:property PublishAot=false

using Microsoft.EntityFrameworkCore;

using var db = new Rubrica();
db.Database.EnsureCreated();
var eliminate = db.Contatti.Where(c => c.Citta == "Milano").ExecuteDelete();
Console.WriteLine($"eliminate: {eliminate}, rimaste: {db.Contatti.Count()}");
```

```uscita
eliminate: 1, rimaste: 2
```

## Fare più scritture tutto o niente {#cs-ef-transazione}
sintassi: using var tx = db.Database.BeginTransaction(); … tx.Commit()
cosa: Un solo `SaveChanges` è già una transazione. Per più `SaveChanges` insieme apri tu la transazione: senza `Commit()` viene annullata all’uscita.
cerca: BeginTransaction Commit Rollback transazione atomica tutto o niente SaveChanges ef
concetto: dbcodice.transazione
livello: medio
vedi: dbcodice.cs-ado-transazione, dbcodice.orm-drizzle-transazione

```csharp prepara
class Contatto
{
    public int Id { get; set; }
    public string Nome { get; set; } = "";
    public string? Citta { get; set; }
}

class Rubrica : DbContext
{
    public DbSet<Contatto> Contatti => Set<Contatto>();

    protected override void OnConfiguring(DbContextOptionsBuilder opzioni) =>
        opzioni.UseSqlite("Data Source=rubrica.db");

    protected override void OnModelCreating(ModelBuilder modello) =>
        modello.Entity<Contatto>().HasData(
            new Contatto { Id = 1, Nome = "Anna", Citta = "Roma" },
            new Contatto { Id = 2, Nome = "Marco", Citta = "Milano" },
            new Contatto { Id = 3, Nome = "Giulia", Citta = "Torino" });
}
```

```csharp
#:package Microsoft.EntityFrameworkCore.Sqlite@10.0.0
#:property PublishAot=false

using Microsoft.EntityFrameworkCore;

using var db = new Rubrica();
db.Database.EnsureCreated();
using (var tx = db.Database.BeginTransaction())
{
    db.Contatti.Add(new Contatto { Nome = "Luca" });
    db.SaveChanges();
    tx.Rollback();
}
Console.WriteLine(db.Contatti.Count());
```

```uscita
3
```

## Gestire l’errore del database {#cs-ef-errore}
sintassi: catch (DbUpdateException e) { e.InnerException }
cosa: Se `SaveChanges` viola un vincolo, EF lancia `DbUpdateException`; l’errore vero del database sta in `InnerException`, per SQLite una `SqliteException`.
cerca: DbUpdateException InnerException SqliteException errore eccezione SaveChanges vincolo chiave duplicata
concetto: dbcodice.errore
livello: medio
vedi: dbcodice.cs-ado-errore, dbcodice.node-sqlite-errore

Dopo un errore l’oggetto resta nel contesto: rimuovilo o usa un contesto nuovo prima di riprovare.

```csharp prepara
class Contatto
{
    public int Id { get; set; }
    public string Nome { get; set; } = "";
    public string? Citta { get; set; }
}

class Rubrica : DbContext
{
    public DbSet<Contatto> Contatti => Set<Contatto>();

    protected override void OnConfiguring(DbContextOptionsBuilder opzioni) =>
        opzioni.UseSqlite("Data Source=rubrica.db");

    protected override void OnModelCreating(ModelBuilder modello) =>
        modello.Entity<Contatto>().HasData(
            new Contatto { Id = 1, Nome = "Anna", Citta = "Roma" },
            new Contatto { Id = 2, Nome = "Marco", Citta = "Milano" },
            new Contatto { Id = 3, Nome = "Giulia", Citta = "Torino" });
}
```

```csharp
#:package Microsoft.EntityFrameworkCore.Sqlite@10.0.0
#:property PublishAot=false

using Microsoft.EntityFrameworkCore;

using var db = new Rubrica();
db.Database.EnsureCreated();
db.Contatti.Add(new Contatto { Id = 1, Nome = "Doppione" });
try { db.SaveChanges(); }
catch (DbUpdateException e) { Console.WriteLine(e.InnerException?.Message); }
```

```uscita
SQLite Error 19: 'UNIQUE constraint failed: Contatti.Id'.
```

## Collegare il modello a una tabella già esistente {#cs-ef-tabella-esistente}
sintassi: modello.Entity<T>().ToTable("tabella").Property(p => p.Campo).HasColumnName("colonna")
cosa: Con un database che esiste già dai ai nomi di EF quelli veri: `ToTable` sceglie la tabella e `HasColumnName` la colonna. Nessun `EnsureCreated`, EF non tocca lo schema.
cerca: ToTable HasColumnName database first esistente scaffold mappare nomi snake_case colonna tabella
concetto: dbcodice.modello
livello: medio
vedi: dbcodice.cs-ef-modello

EF e SQLite non distinguono maiuscole e minuscole nei nomi: `Nome` trova la colonna `nome` da solo, serve `HasColumnName` solo quando cambia il nome vero (`GruppoId` contro `gruppo_id`).

```csharp
#:package Microsoft.EntityFrameworkCore.Sqlite@10.0.15
#:property PublishAot=false

using Microsoft.EntityFrameworkCore;

using var db = new Rubrica();
Console.WriteLine(db.Contatti.Count());
class Contatto { public int Id { get; set; } public string Nome { get; set; } = ""; public int? GruppoId { get; set; } }
class Rubrica : DbContext
{
    public DbSet<Contatto> Contatti => Set<Contatto>();
    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite("Data Source=rubrica.sqlite");
    protected override void OnModelCreating(ModelBuilder m) =>
        m.Entity<Contatto>().ToTable("contatti").Property(c => c.GruppoId).HasColumnName("gruppo_id");
}
```

```uscita
8
```

## Configurare colonne e indici {#cs-ef-fluent}
sintassi: [MaxLength(60)] · modello.Entity<T>().HasIndex(c => c.Email).IsUnique()
cosa: Gli attributi (`[Required]`, `[MaxLength]`) descrivono la colonna dentro la classe; la Fluent API in `OnModelCreating` aggiunge indici e vincoli. `GenerateCreateScript` mostra l’SQL che ne esce.
cerca: HasIndex IsUnique MaxLength Required DataAnnotations Fluent API GenerateCreateScript indice univoco script
concetto: dbcodice.modello
livello: medio
vedi: dbcodice.cs-ef-modello

SQLite ignora la lunghezza del testo: `MaxLength` conta su SQL Server e PostgreSQL, qui resta solo nel modello.

```csharp
#:package Microsoft.EntityFrameworkCore.Sqlite@10.0.15
#:property PublishAot=false

using System.ComponentModel.DataAnnotations;
using Microsoft.EntityFrameworkCore;

using var db = new Rubrica();
Console.WriteLine(db.Database.GenerateCreateScript());
class Contatto { public int Id { get; set; } [MaxLength(60)] public string Nome { get; set; } = ""; public string? Email { get; set; } }
class Rubrica : DbContext
{
    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite("Data Source=rubrica.db");
    protected override void OnModelCreating(ModelBuilder m) => m.Entity<Contatto>().HasIndex(c => c.Email).IsUnique();
}
```

## Caricare i dati collegati con Include {#cs-ef-include}
sintassi: db.Gruppi.Include(g => g.Contatti).ThenInclude(…)
cosa: Una relazione uno-a-molti si legge con `Include`: EF fa il `JOIN` e riempie la lista. Senza `Include` la lista resta vuota, perché EF non carica da solo i dati collegati.
cerca: ThenInclude relazione uno a molti navigazione join eager loading lista figli
concetto: dbcodice.relazione
livello: base
vedi: dbcodice.cs-ado-join, dbcodice.cs-ef-proiezione

Se ti servono solo alcune colonne, una proiezione con `Select` è più leggera di `Include`.

```csharp prepara
class Gruppo
{
    public int Id { get; set; }
    public string Nome { get; set; } = "";
    public List<Contatto> Contatti { get; set; } = [];
}

class Contatto
{
    public int Id { get; set; }
    public string Nome { get; set; } = "";
    public string? Citta { get; set; }
    public int? GruppoId { get; set; }
    public Gruppo? Gruppo { get; set; }
}

class Rubrica : DbContext
{
    public DbSet<Gruppo> Gruppi => Set<Gruppo>();
    public DbSet<Contatto> Contatti => Set<Contatto>();

    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite("Data Source=rubrica.sqlite");

    protected override void OnModelCreating(ModelBuilder m)
    {
        m.Entity<Gruppo>().ToTable("gruppi");
        m.Entity<Contatto>().ToTable("contatti").Property(c => c.GruppoId).HasColumnName("gruppo_id");
    }
}
```

```csharp
#:package Microsoft.EntityFrameworkCore.Sqlite@10.0.15
#:property PublishAot=false

using Microsoft.EntityFrameworkCore;

using var db = new Rubrica();
var gruppi = db.Gruppi.Include(g => g.Contatti).OrderBy(g => g.Id).ToList();
foreach (var g in gruppi)
{
    Console.WriteLine($"{g.Nome}: {string.Join(", ", g.Contatti.Select(c => c.Nome).Order())}");
}
```

```uscita
Famiglia: Anna, Paolo
Amici: Elena, Giulia, Sara
Lavoro: Luca, Marco
```

## Leggere solo alcune colonne con Select {#cs-ef-proiezione}
sintassi: db.Contatti.Select(c => new { c.Nome, Gruppo = c.Gruppo!.Nome })
cosa: `Select` sceglie le colonne e può attraversare le relazioni: EF scrive il `JOIN` e carica solo ciò che serve, senza oggetti tracciati.
cerca: Select proiezione tipo anonimo DTO colonne parziali join navigazione ToList leggero
concetto: dbcodice.mappa-oggetti
livello: medio
vedi: dbcodice.cs-ef-include

Il risultato è un tipo anonimo o un `record` a tua scelta: non è mai tracciato, quindi non si può salvare con `SaveChanges`.

```csharp prepara
class Gruppo
{
    public int Id { get; set; }
    public string Nome { get; set; } = "";
    public List<Contatto> Contatti { get; set; } = [];
}

class Contatto
{
    public int Id { get; set; }
    public string Nome { get; set; } = "";
    public string? Citta { get; set; }
    public int? GruppoId { get; set; }
    public Gruppo? Gruppo { get; set; }
}

class Rubrica : DbContext
{
    public DbSet<Gruppo> Gruppi => Set<Gruppo>();
    public DbSet<Contatto> Contatti => Set<Contatto>();

    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite("Data Source=rubrica.sqlite");

    protected override void OnModelCreating(ModelBuilder m)
    {
        m.Entity<Gruppo>().ToTable("gruppi");
        m.Entity<Contatto>().ToTable("contatti").Property(c => c.GruppoId).HasColumnName("gruppo_id");
    }
}
```

```csharp
#:package Microsoft.EntityFrameworkCore.Sqlite@10.0.15
#:property PublishAot=false

using Microsoft.EntityFrameworkCore;

using var db = new Rubrica();
var righe = db.Contatti
    .Where(c => c.Citta == "Roma")
    .OrderBy(c => c.Id)
    .Select(c => new { c.Nome, Gruppo = c.Gruppo == null ? "nessun gruppo" : c.Gruppo.Nome })
    .ToList();
righe.ForEach(r => Console.WriteLine($"{r.Nome} - {r.Gruppo}"));
```

```uscita
Anna - Famiglia
Davide - nessun gruppo
```

## Vedere l’SQL generato da una query {#cs-ef-sql-generato}
sintassi: query.ToQueryString()
cosa: `ToQueryString()` restituisce l’SQL che EF eseguirà, con i valori come parametri (`@citta`): serve a capire se la query fa quello che pensi, senza guardare i log.
cerca: ToQueryString SQL generato log LogTo EnableSensitiveDataLogging debug query tradotta parametri
livello: medio
vedi: dbcodice.cs-ef-tutte

Per vedere ogni comando mentre gira usa `UseSqlite(…).LogTo(Console.WriteLine)` in `OnConfiguring`.

```csharp prepara
class Contatto
{
    public int Id { get; set; }
    public string Nome { get; set; } = "";
    public string? Citta { get; set; }
}

class Rubrica : DbContext
{
    public DbSet<Contatto> Contatti => Set<Contatto>();

    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite("Data Source=rubrica.sqlite");

    protected override void OnModelCreating(ModelBuilder m) => m.Entity<Contatto>().ToTable("contatti");
}
```

```csharp
#:package Microsoft.EntityFrameworkCore.Sqlite@10.0.15
#:property PublishAot=false

using Microsoft.EntityFrameworkCore;

using var db = new Rubrica();
string citta = "Milano";
var query = db.Contatti.Where(c => c.Citta == citta).OrderBy(c => c.Nome);
Console.WriteLine(query.ToQueryString());
```

## Leggere i risultati a pagine {#cs-ef-pagina}
sintassi: db.Contatti.OrderBy(…).Skip(salto).Take(dimensione)
cosa: `Skip` salta le righe delle pagine precedenti e `Take` ne prende una pagina: EF li traduce in `OFFSET` e `LIMIT`. L’`OrderBy` è obbligatorio per avere pagine stabili.
cerca: Skip Take paginazione pagina OFFSET LIMIT OrderBy elenco lungo dimensione
concetto: dbcodice.pagina
livello: base
vedi: dbcodice.cs-ado-pagina

Per sapere quante pagine ci sono fai prima un `Count()`.

```csharp prepara
class Contatto
{
    public int Id { get; set; }
    public string Nome { get; set; } = "";
    public string? Citta { get; set; }
}

class Rubrica : DbContext
{
    public DbSet<Contatto> Contatti => Set<Contatto>();

    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite("Data Source=rubrica.sqlite");

    protected override void OnModelCreating(ModelBuilder m) => m.Entity<Contatto>().ToTable("contatti");
}
```

```csharp
#:package Microsoft.EntityFrameworkCore.Sqlite@10.0.15
#:property PublishAot=false

using Microsoft.EntityFrameworkCore;

int pagina = 2, dimensione = 3;
using var db = new Rubrica();
var nomi = db.Contatti.OrderBy(c => c.Nome)
    .Skip((pagina - 1) * dimensione).Take(dimensione)
    .Select(c => c.Nome).ToList();
Console.WriteLine(string.Join(", ", nomi));
```

```uscita
Giulia, Luca, Marco
```

## Contare e raggruppare con GroupBy {#cs-ef-raggruppa}
sintassi: db.Contatti.GroupBy(c => c.Citta).Select(g => new { g.Key, N = g.Count() })
cosa: `GroupBy` seguito da `Select` con `Count`, `Sum`, `Max` diventa un `GROUP BY` nel database: i conteggi si fanno là, non in memoria.
cerca: GroupBy Count Sum Average Max aggregazione raggruppare conteggio per città statistiche
concetto: dbcodice.aggregazione
livello: medio
vedi: dbcodice.cs-ado-conta

Un `Where` dopo il `Select` diventa `HAVING`.

```csharp prepara
class Contatto
{
    public int Id { get; set; }
    public string Nome { get; set; } = "";
    public string? Citta { get; set; }
}

class Rubrica : DbContext
{
    public DbSet<Contatto> Contatti => Set<Contatto>();

    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite("Data Source=rubrica.sqlite");

    protected override void OnModelCreating(ModelBuilder m) => m.Entity<Contatto>().ToTable("contatti");
}
```

```csharp
#:package Microsoft.EntityFrameworkCore.Sqlite@10.0.15
#:property PublishAot=false

using Microsoft.EntityFrameworkCore;

using var db = new Rubrica();
var citta = db.Contatti
    .Where(c => c.Citta != null)
    .GroupBy(c => c.Citta)
    .Select(g => new { Citta = g.Key, Quanti = g.Count() })
    .Where(x => x.Quanti > 1)
    .OrderBy(x => x.Citta)
    .ToList();
citta.ForEach(x => Console.WriteLine($"{x.Citta}: {x.Quanti}"));
```

```uscita
Milano: 2
Roma: 2
```

## Leggere senza tracciare con AsNoTracking {#cs-ef-tracking}
sintassi: db.Contatti.AsNoTracking()
cosa: Di solito EF tiene d’occhio ogni oggetto letto, per salvarne le modifiche. Per una lettura che non salverà niente `AsNoTracking` evita il lavoro e la memoria.
cerca: AsNoTracking ChangeTracker tracking change tracker sola lettura prestazioni memoria Entries
livello: medio
vedi: dbcodice.cs-ef-stato

`db.ChangeTracker.Clear()` svuota il tracker senza chiudere il contesto.

```csharp prepara
class Contatto
{
    public int Id { get; set; }
    public string Nome { get; set; } = "";
    public string? Citta { get; set; }
}

class Rubrica : DbContext
{
    public DbSet<Contatto> Contatti => Set<Contatto>();

    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite("Data Source=rubrica.sqlite");

    protected override void OnModelCreating(ModelBuilder m) => m.Entity<Contatto>().ToTable("contatti");
}
```

```csharp
#:package Microsoft.EntityFrameworkCore.Sqlite@10.0.15
#:property PublishAot=false

using Microsoft.EntityFrameworkCore;

using var db = new Rubrica();
db.Contatti.OrderBy(c => c.Id).First();
Console.WriteLine($"con tracking: {db.ChangeTracker.Entries().Count()}");
db.ChangeTracker.Clear();
db.Contatti.AsNoTracking().OrderBy(c => c.Id).First();
Console.WriteLine($"senza tracking: {db.ChangeTracker.Entries().Count()}");
```

```uscita
con tracking: 1
senza tracking: 0
```

## Vedere lo stato di un oggetto con Entry {#cs-ef-stato}
sintassi: db.Entry(oggetto).State · db.Entry(oggetto).Property(p => p.Campo).OriginalValue
cosa: Ogni oggetto tracciato ha uno stato: `Unchanged`, `Modified`, `Added`, `Deleted`. `SaveChanges` scrive solo ciò che non è `Unchanged`; `OriginalValue` e `CurrentValue` mostrano cosa è cambiato.
cerca: Entry EntityState Modified Added Deleted Detached OriginalValue CurrentValue DetectChanges
livello: avanzato
vedi: dbcodice.cs-ef-tracking, dbcodice.cs-ef-aggiorna

Con `db.Entry(x).State = EntityState.Modified` marchi come modificato un oggetto arrivato da fuori, per esempio da un’API.

```csharp prepara
class Contatto
{
    public int Id { get; set; }
    public string Nome { get; set; } = "";
    public string? Citta { get; set; }
}

class Rubrica : DbContext
{
    public DbSet<Contatto> Contatti => Set<Contatto>();

    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite("Data Source=rubrica.sqlite");

    protected override void OnModelCreating(ModelBuilder m) => m.Entity<Contatto>().ToTable("contatti");
}
```

```csharp
#:package Microsoft.EntityFrameworkCore.Sqlite@10.0.15
#:property PublishAot=false

using Microsoft.EntityFrameworkCore;

using var db = new Rubrica();
var anna = db.Contatti.Find(1)!;
Console.WriteLine(db.Entry(anna).State);
anna.Citta = "Firenze";
Console.WriteLine(db.Entry(anna).State);
var citta = db.Entry(anna).Property(c => c.Citta);
Console.WriteLine($"{citta.OriginalValue} -> {citta.CurrentValue}");
db.Remove(anna);
Console.WriteLine(db.Entry(anna).State);
```

```uscita
Unchanged
Modified
Roma -> Firenze
Deleted
```

## Inserire molte righe con AddRange {#cs-ef-blocchi}
sintassi: db.Contatti.AddRange(elenco); db.SaveChanges()
cosa: `AddRange` aggiunge un elenco di oggetti e un solo `SaveChanges` li scrive tutti in una transazione, raggruppando i comandi. `SaveChanges` restituisce quante righe ha scritto.
cerca: AddRange bulk insert batch inserimento massivo SaveChanges righe scritte elenco
concetto: dbcodice.inserisci-blocchi
livello: medio
vedi: dbcodice.cs-ef-inserisci, dbcodice.cs-ado-blocchi

Per centinaia di migliaia di righe la libreria `EFCore.BulkExtensions` o il comando `COPY` di PostgreSQL sono più veloci.

```csharp prepara
class Contatto
{
    public int Id { get; set; }
    public string Nome { get; set; } = "";
    public string? Citta { get; set; }
}

class Rubrica : DbContext
{
    public DbSet<Contatto> Contatti => Set<Contatto>();

    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite("Data Source=rubrica.sqlite");

    protected override void OnModelCreating(ModelBuilder m) => m.Entity<Contatto>().ToTable("contatti");
}
```

```csharp
#:package Microsoft.EntityFrameworkCore.Sqlite@10.0.15
#:property PublishAot=false

using Microsoft.EntityFrameworkCore;

using var db = new Rubrica();
db.Contatti.AddRange(Enumerable.Range(1, 500).Select(i => new Contatto { Nome = $"Prova {i}" }));
Console.WriteLine($"scritte: {db.SaveChanges()}");
Console.WriteLine($"totale: {db.Contatti.Count()}");
```

```uscita
scritte: 500
totale: 508
```

## Aggiornare o eliminare molte righe senza caricarle {#cs-ef-aggiorna-massivo}
sintassi: query.ExecuteUpdate(s => s.SetProperty(c => c.Campo, valore)) · query.ExecuteDelete()
cosa: `ExecuteUpdate` e `ExecuteDelete` mandano un solo `UPDATE` o `DELETE` con il filtro della query, senza leggere le righe in memoria. Restituiscono quante righe hanno toccato.
cerca: ExecuteUpdate ExecuteDelete SetProperty bulk update delete massivo senza tracking where righe toccate
concetto: dbcodice.aggiorna
livello: medio
vedi: dbcodice.cs-ef-aggiorna, dbcodice.cs-ef-elimina

Questi comandi saltano il tracker: gli oggetti già caricati nel contesto restano con i valori vecchi.

```csharp prepara
class Contatto
{
    public int Id { get; set; }
    public string Nome { get; set; } = "";
    public string? Citta { get; set; }
}

class Rubrica : DbContext
{
    public DbSet<Contatto> Contatti => Set<Contatto>();

    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite("Data Source=rubrica.sqlite");

    protected override void OnModelCreating(ModelBuilder m) => m.Entity<Contatto>().ToTable("contatti");
}
```

```csharp
#:package Microsoft.EntityFrameworkCore.Sqlite@10.0.15
#:property PublishAot=false

using Microsoft.EntityFrameworkCore;

using var db = new Rubrica();
int cambiate = db.Contatti
    .Where(c => c.Citta == "Milano")
    .ExecuteUpdate(s => s.SetProperty(c => c.Citta, "Monza"));
int eliminate = db.Contatti.Where(c => c.Id == 8).ExecuteDelete();
Console.WriteLine($"cambiate {cambiate}, eliminate {eliminate}");
```

```uscita
cambiate 2, eliminate 1
```

## Eseguire SQL scritto a mano con valori sicuri {#cs-ef-sql-grezzo}
sintassi: db.Database.SqlQuery<T>($"SELECT … {valore}") · db.Database.ExecuteSql($"UPDATE … {valore}")
cosa: Con la stringa interpolata `$"…"` EF trasforma ogni `{valore}` in un parametro, non lo incolla nel testo: la query resta a prova di SQL injection. `SqlQuery<string>` vuole la colonna chiamata `Value`.
cerca: SqlQuery ExecuteSql FromSql SqlQueryRaw stringa interpolata SQL nativo parametri injection Value
concetto: dbcodice.parametri
livello: medio
vedi: dbcodice.sicurezza-parametri, dbcodice.cs-ado-inserisci

`SqlQueryRaw` e `ExecuteSqlRaw` prendono una stringa normale: con quelle i valori vanno passati a mano, mai incollati.

```csharp prepara
class Contatto
{
    public int Id { get; set; }
    public string Nome { get; set; } = "";
    public string? Citta { get; set; }
}

class Rubrica : DbContext
{
    public DbSet<Contatto> Contatti => Set<Contatto>();

    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite("Data Source=rubrica.sqlite");

    protected override void OnModelCreating(ModelBuilder m) => m.Entity<Contatto>().ToTable("contatti");
}
```

```csharp
#:package Microsoft.EntityFrameworkCore.Sqlite@10.0.15
#:property PublishAot=false

using Microsoft.EntityFrameworkCore;

using var db = new Rubrica();
string citta = "Milano";
var nomi = db.Database.SqlQuery<string>($"SELECT nome AS Value FROM contatti WHERE citta = {citta} ORDER BY id").ToList();
Console.WriteLine(string.Join(", ", nomi));
int righe = db.Database.ExecuteSql($"UPDATE contatti SET citta = {citta} WHERE id = 5");
Console.WriteLine(righe);
```

```uscita
Marco, Luca
1
```

## Inserire oppure aggiornare {#cs-ef-upsert}
sintassi: db.Database.ExecuteSql($"INSERT … ON CONFLICT (id) DO UPDATE SET …")
cosa: EF Core non ha un upsert suo: per farlo in un colpo solo si usa `ExecuteSql` con `ON CONFLICT`. Il modo «puro» è `Find` e poi `Add` o modifica, ma costa due viaggi.
cerca: upsert ON CONFLICT DO UPDATE merge insert or update esiste già Find
concetto: dbcodice.upsert
livello: avanzato
vedi: dbcodice.cs-ado-upsert, dbcodice.cs-ef-sql-grezzo

I valori nella stringa interpolata `{id}` e `{nome}` diventano parametri, come in `SqlQuery`.

```csharp prepara
class Contatto
{
    public int Id { get; set; }
    public string Nome { get; set; } = "";
    public string? Citta { get; set; }
}

class Rubrica : DbContext
{
    public DbSet<Contatto> Contatti => Set<Contatto>();

    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite("Data Source=rubrica.sqlite");

    protected override void OnModelCreating(ModelBuilder m) => m.Entity<Contatto>().ToTable("contatti");
}
```

```csharp
#:package Microsoft.EntityFrameworkCore.Sqlite@10.0.15
#:property PublishAot=false

using Microsoft.EntityFrameworkCore;

using var db = new Rubrica();
foreach (var (id, nome) in new[] { (1, "Anna"), (9, "Irene") })
{
    db.Database.ExecuteSql($"INSERT INTO contatti (id, nome, telefono) VALUES ({id}, {nome}, '333 999 0000') ON CONFLICT (id) DO UPDATE SET telefono = excluded.telefono");
}
Console.WriteLine(db.Contatti.Count());
```

```uscita
9
```

## Accorgersi di una modifica concorrente {#cs-ef-concorrenza}
sintassi: [ConcurrencyCheck] public string? Campo · catch (DbUpdateConcurrencyException)
cosa: Con `[ConcurrencyCheck]` EF aggiunge il valore letto al `WHERE` dell’`UPDATE`. Se un altro ha già cambiato la riga, nessuna riga cambia e `SaveChanges` lancia `DbUpdateConcurrencyException`.
cerca: DbUpdateConcurrencyException ConcurrencyCheck Timestamp RowVersion lock ottimistico conflitto modifica concorrente
concetto: dbcodice.concorrenza
livello: avanzato
vedi: dbcodice.cs-ef-errore

Su SQL Server si usa `[Timestamp] byte[] RowVersion`; su SQLite un contatore `Versione` che incrementi a mano.

```csharp prepara
class Contatto
{
    public int Id { get; set; }
    public string Nome { get; set; } = "";
    [ConcurrencyCheck] public string? Citta { get; set; }
}

class Rubrica : DbContext
{
    public DbSet<Contatto> Contatti => Set<Contatto>();

    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite("Data Source=rubrica.sqlite");

    protected override void OnModelCreating(ModelBuilder m) => m.Entity<Contatto>().ToTable("contatti");
}
```

```csharp
#:package Microsoft.EntityFrameworkCore.Sqlite@10.0.15
#:property PublishAot=false

using System.ComponentModel.DataAnnotations;
using Microsoft.EntityFrameworkCore;

using var a = new Rubrica();
using var b = new Rubrica();
var daA = a.Contatti.Find(1)!;
var daB = b.Contatti.Find(1)!;
daA.Citta = "Firenze";
a.SaveChanges();
daB.Citta = "Pisa";
try { b.SaveChanges(); }
catch (DbUpdateConcurrencyException) { Console.WriteLine("la riga è cambiata nel frattempo"); }
```

```uscita
la riga è cambiata nel frattempo
```

## Nascondere le righe eliminate con un filtro {#cs-ef-filtro-globale}
sintassi: modello.Entity<T>().HasQueryFilter(c => !c.Eliminato) · query.IgnoreQueryFilters()
cosa: Un filtro globale aggiunge una condizione a ogni query su quell’entità: ideale per la cancellazione «morbida» (`Eliminato = true`). `IgnoreQueryFilters()` lo toglie quando serve.
cerca: HasQueryFilter IgnoreQueryFilters soft delete cancellazione logica filtro globale multi tenant Eliminato
livello: avanzato
vedi: dbcodice.cs-ef-modello

Il filtro è nella definizione del contesto (`OnModelCreating`): vale per ogni query, anche per le `Include`.

```csharp prepara
class Contatto
{
    public int Id { get; set; }
    public string Nome { get; set; } = "";
    public bool Eliminato { get; set; }
}

class Rubrica : DbContext
{
    public DbSet<Contatto> Contatti => Set<Contatto>();

    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite("Data Source=rubrica.db");

    protected override void OnModelCreating(ModelBuilder m) =>
        m.Entity<Contatto>().HasQueryFilter(c => !c.Eliminato);
}
```

```csharp
#:package Microsoft.EntityFrameworkCore.Sqlite@10.0.15
#:property PublishAot=false

using Microsoft.EntityFrameworkCore;

using var db = new Rubrica();
db.Database.EnsureCreated();
db.Contatti.AddRange(new Contatto { Nome = "Anna" }, new Contatto { Nome = "Vecchio", Eliminato = true });
db.SaveChanges();
Console.WriteLine($"visibili: {db.Contatti.Count()}");
Console.WriteLine($"tutti: {db.Contatti.IgnoreQueryFilters().Count()}");
```

```uscita
visibili: 1
tutti: 2
```

## Applicare le migrazioni dal codice {#cs-ef-migrazioni}
sintassi: db.Database.Migrate() · GetPendingMigrations() · GetAppliedMigrations()
cosa: Una migrazione è una classe con `Up` e `Down` che porta lo schema da una versione alla successiva. `Migrate()` applica quelle mancanti e annota quali ha eseguito nella tabella `__EFMigrationsHistory`.
cerca: Migrate migrations dotnet ef migrations add Up Down schema versione GetPendingMigrations
concetto: dbcodice.migrazione
livello: avanzato
vedi: dbcodice.cs-ef-apri, dbcodice.sicurezza-migrazioni

Di solito non scrivi la classe a mano: `dotnet ef migrations add Iniziale` la genera confrontando il modello con l’ultimo stato salvato.

```csharp prepara
class Rubrica : DbContext
{
    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite("Data Source=rubrica.db");
}

[DbContext(typeof(Rubrica))]
[Migration("20270101000000_Iniziale")]
class Iniziale : Migration
{
    protected override void Up(MigrationBuilder m) => m.Sql("CREATE TABLE note (id INTEGER PRIMARY KEY, testo TEXT NOT NULL)");
    protected override void Down(MigrationBuilder m) => m.Sql("DROP TABLE note");
}
```

```csharp
#:package Microsoft.EntityFrameworkCore.Sqlite@10.0.15
#:property PublishAot=false

using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

using var db = new Rubrica();
Console.WriteLine($"da applicare: {string.Join(", ", db.Database.GetPendingMigrations())}");
db.Database.Migrate();
Console.WriteLine($"applicate: {string.Join(", ", db.Database.GetAppliedMigrations())}");
```

```uscita
da applicare: 20270101000000_Iniziale
applicate: 20270101000000_Iniziale
```

## Creare i contesti da una fabbrica con pool {#cs-ef-pool}
sintassi: servizi.AddPooledDbContextFactory<T>(o => o.UseSqlite(…)) · fabbrica.CreateDbContext()
cosa: Un `DbContext` vive poco: se ne crea uno per ogni operazione. `AddPooledDbContextFactory` ne tiene un gruppo pronto da riusare, e `CreateDbContext()` ne dà uno già pulito.
cerca: AddDbContextPool IDbContextFactory CreateDbContext dependency injection ServiceCollection pool contesti
concetto: dbcodice.pool
livello: avanzato
vedi: dbcodice.cs-ef-apri

Un contesto non è thread-safe: ogni thread o richiesta prende il suo dalla fabbrica.

```csharp prepara
class Contatto
{
    public int Id { get; set; }
    public string Nome { get; set; } = "";
}

class Rubrica(DbContextOptions<Rubrica> opzioni) : DbContext(opzioni)
{
    public DbSet<Contatto> Contatti => Set<Contatto>();

    protected override void OnModelCreating(ModelBuilder m) => m.Entity<Contatto>().ToTable("contatti");
}
```

```csharp
#:package Microsoft.EntityFrameworkCore.Sqlite@10.0.15
#:property PublishAot=false

using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

var servizi = new ServiceCollection()
    .AddPooledDbContextFactory<Rubrica>(o => o.UseSqlite("Data Source=rubrica.sqlite"))
    .BuildServiceProvider();
var fabbrica = servizi.GetRequiredService<IDbContextFactory<Rubrica>>();
using var db = fabbrica.CreateDbContext();
Console.WriteLine(db.Contatti.Count());
```

```uscita
8
```

## Leggere e scrivere in modo asincrono {#cs-ef-async}
sintassi: await query.ToListAsync(token) · await db.SaveChangesAsync(token)
cosa: Ogni operazione di EF ha la versione `…Async`: libera il thread mentre il database lavora. Passa un `CancellationToken` per poter interrompere una query lenta.
cerca: ToListAsync SaveChangesAsync FirstOrDefaultAsync CancellationToken async await asincrono token annulla
livello: base
vedi: dbcodice.cs-ef-tutte, dbcodice.cs-ef-inserisci

Con SQLite le chiamate async non sono davvero asincrone sul disco, ma il codice resta uguale per PostgreSQL e SQL Server, dove lo sono.

```csharp prepara
class Contatto
{
    public int Id { get; set; }
    public string Nome { get; set; } = "";
    public string? Citta { get; set; }
}

class Rubrica : DbContext
{
    public DbSet<Contatto> Contatti => Set<Contatto>();

    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite("Data Source=rubrica.sqlite");

    protected override void OnModelCreating(ModelBuilder m) => m.Entity<Contatto>().ToTable("contatti");
}
```

```csharp
#:package Microsoft.EntityFrameworkCore.Sqlite@10.0.15
#:property PublishAot=false

using Microsoft.EntityFrameworkCore;

using var db = new Rubrica();
using var annulla = new CancellationTokenSource(TimeSpan.FromSeconds(5));
var nomi = await db.Contatti.OrderBy(c => c.Nome).Select(c => c.Nome).Take(3).ToListAsync(annulla.Token);
Console.WriteLine(string.Join(", ", nomi));
db.Contatti.Add(new Contatto { Nome = "Luisa" });
Console.WriteLine(await db.SaveChangesAsync(annulla.Token));
```

```uscita
Anna, Davide, Elena
1
```
