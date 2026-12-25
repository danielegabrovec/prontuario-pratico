using Microsoft.EntityFrameworkCore;
using Microsoft.Data.SqlClient;
using Microsoft.Data.Sqlite;
using MySql.Data.MySqlClient;
using Npgsql;

namespace Magazzino;

public sealed class Archivio(DbContextOptions<Archivio> options) : DbContext(options)
{
    public DbSet<Prodotto> Prodotti => Set<Prodotto>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        var p = builder.Entity<Prodotto>();
        p.ToTable("prodotti_net");
        p.HasKey(x => x.Id);
        p.Property(x => x.Id).ValueGeneratedNever();
        p.Property(x => x.Nome).IsRequired().HasMaxLength(96);
        p.HasIndex(x => x.Nome).IsUnique();
    }

    public static void Configura(DbContextOptionsBuilder opzioni, IConfiguration config)
    {
        var motore = config["Motore"] ?? "sqlite";
        var connessione = config.GetConnectionString("Magazzino");
        if (motore != "sqlite" && string.IsNullOrWhiteSpace(connessione))
            throw new InvalidOperationException("Indicare un archivio di laboratorio");
        switch (motore)
        {
            case "sqlite": opzioni.UseSqlite(connessione ?? "Data Source=magazzino-net.sqlite"); break;
            case "postgres": opzioni.UseNpgsql(connessione); break;
            case "sqlserver": opzioni.UseSqlServer(connessione); break;
            case "mysql": opzioni.UseMySQL(connessione!); break;
            default: throw new InvalidOperationException("Motore sconosciuto");
        }
    }

    public static bool Duplicato(DbUpdateException e) => e.InnerException switch
    {
        SqliteException { SqliteExtendedErrorCode: 1555 or 2067 } => true,
        PostgresException { SqlState: "23505" } => true,
        SqlException { Number: 2601 or 2627 } => true,
        MySqlException { Number: 1062 } => true,
        _ => false
    };

    public async Task Inizializza()
    {
        // Solo archivi nuovi di laboratorio. Non ripopolare una tabella svuotata.
        if (await Database.EnsureCreatedAsync())
        {
            Prodotti.AddRange(Prodotto.Campione());
            await SaveChangesAsync();
        }
    }

    public async Task<List<Prodotto>> Elenco(string? q, long? minimo, CancellationToken ct)
    {
        var righe = Prodotti.AsNoTracking();
        if (minimo is long n) righe = righe.Where(p => p.Pezzi >= n);
        var dati = await righe.OrderBy(p => p.Id).ToListAsync(ct);
        var filtro = q?.Trim() ?? "";
        return dati.Where(p => p.Nome.Contains(filtro, StringComparison.OrdinalIgnoreCase)).ToList();
    }

    public async Task Inserisci(Prodotto p, CancellationToken ct)
    {
        Prodotti.Add(p);
        await SaveChangesAsync(ct);
    }

    public async Task Lotto(Prodotto[] righe, CancellationToken ct)
    {
        await using var tx = await Database.BeginTransactionAsync(ct);
        foreach (var p in righe)
        {
            await Inserisci(p, ct);
            Entry(p).State = EntityState.Detached;
        }
        await tx.CommitAsync(ct);
    }

    public async Task<bool> Sostituisci(Prodotto p, CancellationToken ct)
    {
        var prima = await Prodotti.FindAsync([p.Id], ct);
        if (prima is null) return false;
        Entry(prima).CurrentValues.SetValues(p);
        await SaveChangesAsync(ct);
        return true;
    }

    internal async Task<IResult> Preleva(long id, long pezzi, CancellationToken ct)
    {
        if (pezzi <= 0) return Risposte.Errore(422, "Quantità non valida");
        await using var tx = await Database.BeginTransactionAsync(ct);
        var n = await Prodotti.Where(p => p.Id == id && p.Pezzi >= pezzi)
            .ExecuteUpdateAsync(set => set.SetProperty(p => p.Pezzi, p => p.Pezzi - pezzi), ct);
        var p = await Prodotti.AsNoTracking().SingleOrDefaultAsync(p => p.Id == id, ct);
        if (p is null) return Risposte.Assente();
        if (n == 0) return Risposte.Errore(409, "Scorta insufficiente");
        await tx.CommitAsync(ct);
        return Results.Ok(p);
    }
}
