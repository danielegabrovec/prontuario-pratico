---
argomento: crud-articoli
titolo: Dati · Operazioni con EF Core
intro: Apri il progetto Dati avanzati per provare il frammento nel suo file e verificare il risultato su un archivio locale nuovo.
---

## Configurare EF Core {#crud-apri}
sintassi: UseSqlite
cosa: Apri in lettura e scrittura senza creare file mancanti.
cerca: efcore csharp crud orm apri usesqlite articoli
livello: medio
prova: esegui

Il progetto usa la tabella già migrata.

```csharp
protected override void OnConfiguring(DbContextOptionsBuilder opzioni)
{
    var config=new Microsoft.Data.Sqlite.SqliteConnectionStringBuilder
    {
        DataSource=Environment.GetEnvironmentVariable("ATLANTE_FILE"),
        Mode=Microsoft.Data.Sqlite.SqliteOpenMode.ReadWrite, ForeignKeys=true, Pooling=false
    };
    opzioni.UseSqlite(config.ConnectionString);
}
```

## Inserire un prodotto con EF Core {#crud-crea}
sintassi: SaveChangesAsync
cosa: Due contesti distinti simulano due utenti.
cerca: efcore csharp crud orm crea savechangesasync articoli
livello: medio
prova: esegui

Svuota le entità tracciate dopo il primo inserimento.

```csharp
await using var a=new ArchivioEf();
await using var b=new ArchivioEf();
a.Articoli.Add(new(20,"Agenda",1,125,Guid.NewGuid().ToString("N")));
await a.SaveChangesAsync();
a.ChangeTracker.Clear();
```

## Leggere un prodotto con EF Core {#crud-leggi}
sintassi: SingleAsync
cosa: Ogni contesto legge la stessa versione di partenza.
cerca: efcore csharp crud orm leggi singleasync articoli
livello: medio
prova: esegui

La seconda copia rimane invariata dopo il salvataggio della prima.

```csharp
var prima=await a.Articoli.SingleAsync(p=>p.Id==20);
var vecchia=await b.Articoli.SingleAsync(p=>p.Id==20);
```

## Aggiornare un prodotto con EF Core {#crud-modifica}
sintassi: DbUpdateConcurrencyException
cosa: Il secondo salvataggio riceve una eccezione perché la versione tracciata è superata.
cerca: efcore csharp crud orm modifica dbupdateconcurrencyexception articoli
livello: medio
prova: esegui

Pulisci il contesto prima della rilettura.

```csharp
a.Entry(prima).CurrentValues.SetValues(new {Pezzi=3,Versione=Guid.NewGuid().ToString("N")});
await a.SaveChangesAsync();
b.Entry(vecchia).CurrentValues.SetValues(new {Pezzi=8,Versione=Guid.NewGuid().ToString("N")});
try {await b.SaveChangesAsync();throw new InvalidOperationException("Conflitto non rilevato");}
catch(DbUpdateConcurrencyException) {b.ChangeTracker.Clear();}
```

## Eseguire il rollback con EF Core {#crud-annulla}
sintassi: RollbackAsync
cosa: La modifica a 99 viene annullata nella transazione.
cerca: efcore csharp crud orm annulla rollbackasync articoli
livello: medio
prova: esegui

La verifica senza tracking controlla il valore persistito.

```csharp
await using(var tx=await a.Database.BeginTransactionAsync())
{
    await a.Articoli.Where(p=>p.Id==20).ExecuteUpdateAsync(q=>q.SetProperty(p=>p.Pezzi,99));
    await tx.RollbackAsync();
}
if((await b.Articoli.AsNoTracking().SingleAsync(p=>p.Id==20)).Pezzi!=3)
    throw new InvalidOperationException("Rollback fallito");
```

## Eliminare un prodotto con EF Core {#crud-elimina}
sintassi: Remove
cosa: Rimuovi l’entità con la versione corrente.
cerca: efcore csharp crud orm elimina remove articoli
livello: medio
prova: esegui

Verifica la cancellazione da un altro contesto.

```csharp
a.Remove(prima);
await a.SaveChangesAsync();
if(await b.Articoli.AnyAsync(p=>p.Id==20))throw new InvalidOperationException("Riga presente");
Console.WriteLine("EF Core OK");
```
