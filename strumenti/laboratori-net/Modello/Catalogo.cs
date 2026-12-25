using System.ComponentModel;
using System.Net.Http;
using System.Net.Http.Json;
using System.Runtime.CompilerServices;
using System.Windows.Input;

namespace Magazzino;

// Una sola richiesta a ogni aggiornamento. I filtri agiscono sulla copia locale.
public sealed class Catalogo : INotifyPropertyChanged
{
    private static readonly HttpClient rete = new(new HttpClientHandler { AllowAutoRedirect = false })
    {
        Timeout = TimeSpan.FromSeconds(6),
        MaxResponseContentBufferSize = 1_048_576
    };
    private Prodotto[] prodotti = [];
    private string filtro = "";
    private bool disponibili;
    private bool occupato;
    private string stato = "Premi Aggiorna per leggere dal servizio";
    public event PropertyChangedEventHandler? PropertyChanged;
    private void Avvisa([CallerMemberName] string? nome = null) =>
        PropertyChanged?.Invoke(this, new PropertyChangedEventArgs(nome));

    public string Stato { get => stato; private set { stato = value; Avvisa(); } }
    public string Filtro
    {
        get => filtro;
        set { filtro = value ?? ""; Avvisa(); Filtra(); }
    }
    public bool Disponibili
    {
        get => disponibili;
        set { disponibili = value; Avvisa(); Filtra(); }
    }

    public string Righe { get; private set; } = "";
    public string Totale { get; private set; } = "";
    public ICommand Aggiorna { get; }
    public ICommand Azzera { get; }

    public Catalogo()
    {
        Aggiorna = new Azione(async () => await Scarica());
        Azzera = new Azione(() => { Filtro = ""; Disponibili = false; });
    }

    private void Filtra()
    {
        var visibili = prodotti.Where(p => !disponibili || p.Pezzi > 0)
            .Where(p => p.Nome.Contains(filtro.Trim(), StringComparison.OrdinalIgnoreCase)).ToArray();
        Righe = string.Join(Environment.NewLine, visibili.Select(p => $"{p.Nome} · {p.Pezzi} pz"));
        var t = Riepilogo.Calcola(visibili);
        Totale = $"{t.Articoli} articoli · {t.Valore}";
        Avvisa(nameof(Righe));
        Avvisa(nameof(Totale));
    }

    public async Task Scarica()
    {
        if (occupato) return;
        occupato = true;
        Stato = "Lettura in corso";
        try
        {
            var porta = Environment.GetEnvironmentVariable("Porta") ?? "5188";
            if (!ushort.TryParse(porta, out var n) || n == 0) throw new FormatException();
            var url = $"http://127.0.0.1:{n}/prodotti";
            using var risposta = await rete.GetAsync(url);
            risposta.EnsureSuccessStatusCode();
            var dati = await risposta.Content.ReadFromJsonAsync<Prodotto?[]>();
            if (dati is null || dati.Any(p => p is null)) throw new FormatException();
            prodotti = dati.Select(p => p!.Normalizza()).ToArray();
            Filtra();
            Stato = "Dati aggiornati";
        }
        catch (Exception e) when (e is HttpRequestException or TaskCanceledException
            or System.Text.Json.JsonException or FormatException or ArgumentException)
        {
            Stato = "Aggiornamento fallito. Controlla il servizio e la porta.";
        }
        finally { occupato = false; }
    }
}

public sealed class Azione(Action esegui) : ICommand
{
    public event EventHandler? CanExecuteChanged { add { } remove { } }
    public bool CanExecute(object? parametro) => true;
    public void Execute(object? parametro) => esegui();
}
