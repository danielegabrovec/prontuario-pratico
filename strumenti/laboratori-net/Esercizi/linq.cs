using System.ComponentModel;
using System.Text.Json;
using System.Threading.Channels;
using Magazzino;

namespace Casi;

public static partial class Esempi
{
    // Filtrare le scorte disponibili
    public static string Where(Prodotto[] righe)
    {
        var disponibili = righe.Where(p => p.Pezzi > 0);
        return string.Join(", ", disponibili.Select(p => p.Nome));
    }

    // Proiettare nome e valore
    public static string Select(Prodotto[] righe)
    {
        var valori = righe.Select(p => new { p.Nome, Costo = p.Importo() });
        return valori.First().Costo.ToString();
    }

    // Raggruppare per disponibilità
    public static string Gruppi(Prodotto[] righe)
    {
        var gruppi = righe.GroupBy(p => p.Pezzi > 0);
        return gruppi.Single(g => !g.Key).Single().Nome;
    }

    // Abbinare il nome allo scaffale
    public static string Join(Prodotto[] righe)
    {
        var posti = new[] { (Id: 2L, Codice: "B3") };
        var unione = righe.Join(posti, p => p.Id, x => x.Id,
            (p, x) => $"{p.Nome} {x.Codice}");
        return unione.Single();
    }

    // Ordinare per due criteri
    public static string Ordina(Prodotto[] righe)
    {
        var ordine = righe.OrderByDescending(p => p.Pezzi).ThenBy(p => p.Id);
        return ordine.First().Nome;
    }

    // Sommare il valore del magazzino
    public static string Aggregato(Prodotto[] righe)
    {
        var c = righe.Aggregate(0m, (totale, p) => totale + p.Importo());
        return c.ToString();
    }

    // Estrarre una pagina di risultati
    public static string Pagina(Prodotto[] righe)
    {
        var pagina = righe.OrderBy(p => p.Id).Skip(1).Take(1);
        return pagina.Single().Nome;
    }

    // Distinguere query e fotografia
    public static string Ritardo(Prodotto[] righe)
    {
        var lista = righe.ToList();
        var query = lista.Where(p => p.Pezzi > 0);
        var copia = query.ToArray();
        lista.Clear();
        return $"{query.Count()} e {copia.Length}";
    }
}
