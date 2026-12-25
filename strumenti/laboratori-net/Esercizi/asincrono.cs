using System.ComponentModel;
using System.Text.Json;
using System.Threading.Channels;
using Magazzino;

namespace Casi;

public static partial class Esempi
{
    // Attendere un risultato
    public static async Task<string> Attendi(Prodotto[] righe)
    {
        var risultato = await Task.FromResult(righe.Length);
        return risultato.ToString();
    }

    // Raccogliere i risultati di più task
    public static async Task<string> Tutti(Prodotto[] righe)
    {
        var lavori = righe.Select(p => Task.FromResult(p.Pezzi));
        var numeri = await Task.WhenAll(lavori);
        return numeri.Sum().ToString();
    }

    // Gestire una cancellazione
    public static async Task<string> Cancella(Prodotto[] righe)
    {
        using var stop = new CancellationTokenSource();
        stop.Cancel();
        try { await Task.Delay(500, stop.Token); }
        catch (OperationCanceledException) { return "annullato"; }
        return "finito";
    }

    // Limitare l’accesso concorrente
    public static async Task<string> Semaforo(Prodotto[] righe)
    {
        using var limite = new SemaphoreSlim(1);
        await limite.WaitAsync();
        try { return limite.CurrentCount.ToString(); }
        finally { limite.Release(); }
    }

    // Aggiornare un contatore condiviso
    public static string Atomico(Prodotto[] righe)
    {
        long pezzi = 0;
        Parallel.ForEach(righe, p => Interlocked.Add(ref pezzi, p.Pezzi));
        return pezzi.ToString();
    }

    // Leggere una sequenza asincrona
    public static async Task<string> Flusso(Prodotto[] righe)
    {
        static async IAsyncEnumerable<string> Nomi(Prodotto[] dati)
        {
            foreach (var p in dati) { await Task.Yield(); yield return p.Nome; }
        }
        var nomi = new List<string>();
        await foreach (var n in Nomi(righe)) nomi.Add(n);
        return nomi.Last();
    }

    // Intercettare l’errore di un task
    public static async Task<string> Errore(Prodotto[] righe)
    {
        var lavoro = Task.FromException<string>(new InvalidOperationException("assente"));
        try { return await lavoro; }
        catch (InvalidOperationException e) { return e.Message; }
    }

    // Scambiare prodotti su un canale
    public static async Task<string> Canale(Prodotto[] righe)
    {
        var c = Channel.CreateBounded<Prodotto>(1);
        await c.Writer.WriteAsync(righe[0]);
        c.Writer.Complete();
        return (await c.Reader.ReadAsync()).Nome;
    }
}
