using System.ComponentModel;
using System.Text.Json;
using System.Threading.Channels;
using Magazzino;

namespace Casi;

public static partial class Esempi
{
    // Ripulire il nome
    public static string Normalizza(Prodotto[] righe)
    {
        var p = righe[0] with { Nome = "  Agenda  " };
        return p.Normalizza().Nome;
    }

    // Rifiutare una quantità negativa
    public static string Valida(Prodotto[] righe)
    {
        try { return (righe[0] with { Pezzi = -1 }).Normalizza().Nome; }
        catch (ArgumentException e) { return e.Message; }
    }

    // Formattare il totale in euro
    public static string Totale(Prodotto[] righe)
    {
        return Riepilogo.Calcola(righe).Valore;
    }

    // Serializzare una richiesta JSON
    public static string Json(Prodotto[] righe)
    {
        var dati = new Prelievo(3);
        return JsonSerializer.Serialize(dati, JsonSerializerOptions.Web);
    }

    // Leggere una risposta JSON
    public static string Deserializza(Prodotto[] righe)
    {
        var testo = JsonSerializer.Serialize(righe);
        var prodotti = JsonSerializer.Deserialize<Prodotto[]>(testo);
        return prodotti?[1].Nome ?? "assente";
    }

    // Usare un flusso in memoria
    public static async Task<string> Memoria(Prodotto[] righe)
    {
        await using var buffer = new MemoryStream();
        await JsonSerializer.SerializeAsync(buffer, righe);
        buffer.Position = 0;
        var dati = await JsonSerializer.DeserializeAsync<Prodotto[]>(buffer);
        return dati!.Length.ToString();
    }

    // Controllare il limite del prezzo
    public static string Limite(Prodotto[] righe)
    {
        long prezzo = 100_000_000;
        return checked(prezzo * 1_000_000L).ToString();
    }

    // Calcolare un riepilogo vuoto
    public static string Vuoto(Prodotto[] righe)
    {
        return Riepilogo.Calcola(Array.Empty<Prodotto>()).Valore;
    }
}
