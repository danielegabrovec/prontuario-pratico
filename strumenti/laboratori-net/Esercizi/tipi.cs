using System.ComponentModel;
using System.Text.Json;
using System.Threading.Channels;
using Magazzino;

namespace Casi;

public static partial class Esempi
{
    // Copiare un record con with
    public static string Record(Prodotto[] righe)
    {
        var copia = righe[0] with { Pezzi = 1 };
        return $"{righe[0].Pezzi} e {copia.Pezzi}";
    }

    // Scomporre un prodotto
    public static string Destruttura(Prodotto[] righe)
    {
        var (_, nome, pezzi, _) = righe[1];
        return $"{nome} {pezzi}";
    }

    // Restituire due risultati
    public static string Tupla(Prodotto[] righe)
    {
        var dati = (righe.Length, Totale: righe.Sum(p => p.Pezzi));
        return $"{dati.Length}/{dati.Totale}";
    }

    // Riconoscere una scorta bassa
    public static string Pattern(Prodotto[] righe)
    {
        return righe[1] switch
        {
            { Pezzi: 0 } => "esaurito",
            { Pezzi: <= 2 } => "ordina",
            _ => "disponibile"
        };
    }

    // Leggere una riga facoltativa
    public static string Opzione(Prodotto[] righe)
    {
        var trovato = righe.FirstOrDefault(p => p.Id == 12);
        return trovato?.Nome ?? "assente";
    }

    // Unire collezioni con lo spread
    public static string Lista(Prodotto[] righe)
    {
        List<Prodotto> lista = [..righe, new(4, "Agenda", 1, 200)];
        return lista[^1].Nome;
    }

    // Indicizzare per codice
    public static string Dizionario(Prodotto[] righe)
    {
        var indice = righe.ToDictionary(p => p.Id);
        return indice.TryGetValue(2, out var p) ? p.Nome : "assente";
    }

    // Scartare i nomi duplicati
    public static string Insieme(Prodotto[] righe)
    {
        var nomi = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        foreach (var p in righe) nomi.Add(p.Nome);
        return nomi.Add("PENNA") ? "nuovo" : "duplicato";
    }
}
