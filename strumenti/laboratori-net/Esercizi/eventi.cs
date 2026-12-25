using System.ComponentModel;
using System.Text.Json;
using System.Threading.Channels;
using Magazzino;

namespace Casi;

public static partial class Esempi
{
    // Leggere il primo elemento generico
    public static string Generica(Prodotto[] righe)
    {
        static T Primo<T>(IReadOnlyList<T> valori) => valori[0];
        return Primo(righe).Nome;
    }

    // Usare un vincolo di confronto
    public static string Vincolo(Prodotto[] righe)
    {
        static T Massimo<T>(T a, T b) where T : IComparable<T> =>
            a.CompareTo(b) >= 0 ? a : b;
        return Massimo(righe[0].Pezzi, righe[1].Pezzi).ToString();
    }

    // Passare un calcolo come delegate
    public static string Funzione(Prodotto[] righe)
    {
        Func<Prodotto, decimal> costo = p => p.Importo();
        return righe.Sum(costo).ToString();
    }

    // Comporre due azioni
    public static string Azione(Prodotto[] righe)
    {
        var log = new List<string>();
        Action<Prodotto> scrivi = p => log.Add(p.Nome);
        scrivi += p => log.Add(p.Pezzi.ToString());
        scrivi(righe[0]);
        return string.Join(" ", log);
    }

    // Cercare con un predicato
    public static string Predicato(Prodotto[] righe)
    {
        Predicate<Prodotto> manca = p => p.Pezzi == 0;
        return Array.Find(righe, manca)?.Nome ?? "nessuno";
    }

    // Sottoscrivere un evento di modifica
    public static string Evento(Prodotto[] righe)
    {
        var vm = new Catalogo();
        var log = new List<string?>();
        vm.PropertyChanged += (_, e) => log.Add(e.PropertyName);
        vm.Filtro = "pen";
        return string.Join(", ", log);
    }

    // Rimuovere il gestore di un evento
    public static string Rimuovi(Prodotto[] righe)
    {
        var vm = new Catalogo();
        int chiamate = 0;
        void Leggi(object? mittente, PropertyChangedEventArgs dati) => chiamate++;
        vm.PropertyChanged += Leggi;
        vm.PropertyChanged -= Leggi;
        vm.Filtro = "pen";
        return chiamate.ToString();
    }

    // Azzerare i filtri con un comando
    public static string Comando(Prodotto[] righe)
    {
        var vm = new Catalogo { Filtro = "abc", Disponibili = true };
        vm.Azzera.Execute(null);
        return vm.Filtro == "" && !vm.Disponibili ? "pulito" : "attivo";
    }
}
