using System.Text;
using System.Text.Json.Serialization;

namespace Magazzino;

public sealed record Prodotto(long Id, string Nome, long Pezzi, long Centesimi)
{
    public static Prodotto[] Campione() =>
        [new(1, "Quaderno", 4, 250), new(2, "Penna", 2, 120), new(3, "Gomma", 0, 80)];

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

    public decimal Importo() => (decimal)Pezzi * Centesimi;
}

public record Riepilogo(int Articoli, long Pezzi, string Valore)
{
    public static Riepilogo Calcola(IReadOnlyCollection<Prodotto> righe)
    {
        decimal c = righe.Sum(p => p.Importo());
        return new(righe.Count, righe.Sum(p => p.Pezzi), FormattableString.Invariant($"{c / 100:0.00} EUR").Replace('.', ','));
    }
}

[JsonUnmappedMemberHandling(JsonUnmappedMemberHandling.Disallow)]
public record Prelievo(long Pezzi);

public sealed class ErroreProdotto(string messaggio) : ArgumentException(messaggio);
