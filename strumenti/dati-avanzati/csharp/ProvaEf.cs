using Microsoft.EntityFrameworkCore;

sealed class ArchivioEf : DbContext
{
    public DbSet<Articolo> Articoli => Set<Articolo>();
    protected override void OnConfiguring(DbContextOptionsBuilder opzioni)
    {
        var config=new Microsoft.Data.Sqlite.SqliteConnectionStringBuilder
        {
            DataSource=Environment.GetEnvironmentVariable("ATLANTE_FILE"),
            Mode=Microsoft.Data.Sqlite.SqliteOpenMode.ReadWrite, ForeignKeys=true, Pooling=false
        };
        opzioni.UseSqlite(config.ConnectionString);
    }
    protected override void OnModelCreating(ModelBuilder modello)
    {
        var e=modello.Entity<Articolo>();
        e.ToTable("articoli",t=>t.UseSqlReturningClause(false));
        e.HasKey(a=>a.Id);
        e.Property(a=>a.Id).ValueGeneratedNever();
        e.Property(a=>a.Versione).IsConcurrencyToken();
        e.Property<int>("reparto_id").HasDefaultValue(1);
    }
}

static class ProvaEf
{
    public static async Task Esegui()
    {
        await using var a=new ArchivioEf();
        await using var b=new ArchivioEf();
        a.Articoli.Add(new(20,"Agenda",1,125,Guid.NewGuid().ToString("N")));
        await a.SaveChangesAsync();
        a.ChangeTracker.Clear();
        var prima=await a.Articoli.SingleAsync(p=>p.Id==20);
        var vecchia=await b.Articoli.SingleAsync(p=>p.Id==20);
        a.Entry(prima).CurrentValues.SetValues(new {Pezzi=3,Versione=Guid.NewGuid().ToString("N")});
        await a.SaveChangesAsync();
        b.Entry(vecchia).CurrentValues.SetValues(new {Pezzi=8,Versione=Guid.NewGuid().ToString("N")});
        try {await b.SaveChangesAsync();throw new InvalidOperationException("Conflitto non rilevato");}
        catch(DbUpdateConcurrencyException) {b.ChangeTracker.Clear();}
        await using(var tx=await a.Database.BeginTransactionAsync())
        {
            await a.Articoli.Where(p=>p.Id==20).ExecuteUpdateAsync(q=>q.SetProperty(p=>p.Pezzi,99));
            await tx.RollbackAsync();
        }
        if((await b.Articoli.AsNoTracking().SingleAsync(p=>p.Id==20)).Pezzi!=3)
            throw new InvalidOperationException("Rollback fallito");
        a.Remove(prima);
        await a.SaveChangesAsync();
        if(await b.Articoli.AnyAsync(p=>p.Id==20))throw new InvalidOperationException("Riga presente");
        Console.WriteLine("EF Core OK");
    }
}
