---
argomento: csharp-ef
titolo: C# con Entity Framework Core
intro: Le stesse operazioni con EF Core e SQLite: una classe per la tabella, un contesto per il database, LINQ al posto di SQL.
---

## Definire il modello e il contesto {#cs-ef-modello}
sintassi: class Nome : DbContext { public DbSet<Entità> Tabella { get; set; } }
cosa: Una classe normale descrive la riga, un `DbContext` con un `DbSet<T>` per ogni tabella descrive il database. `OnConfiguring` sceglie il provider e il file.
cerca: EntityFramework DbContext DbSet entità modello OnConfiguring UseSqlite tabella classe orm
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
livello: avanzato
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
