---
argomento: net-client
titolo: Magazzino · Client HTTP e notifiche
intro: Segui le righe del progetto scaricabile e confronta i risultati sul campione comune di tre prodotti.
---

## Riutilizzare il client HTTP {#net-http}
sintassi: HttpClient
cosa: Configura un timeout e limita i byte letti.
cerca: csharp magazzino http HttpClient client
livello: medio
prova: compila

Il client riusa le connessioni e non segue i reindirizzamenti.

```csharp
private static readonly HttpClient rete = new(new HttpClientHandler { AllowAutoRedirect = false })
{
    Timeout = TimeSpan.FromSeconds(6),
    MaxResponseContentBufferSize = 1_048_576
};
```

## Segnalare una proprietà modificata {#net-notifica}
sintassi: CallerMemberName
cosa: Il compilatore fornisce il nome della proprietà chiamante.
cerca: csharp magazzino notifica CallerMemberName client
livello: medio
prova: compila

Per i valori derivati si passa il nome esplicitamente.

```csharp
public event PropertyChangedEventHandler? PropertyChanged;
private void Avvisa([CallerMemberName] string? nome = null) =>
    PropertyChanged?.Invoke(this, new PropertyChangedEventArgs(nome));

public string Stato { get => stato; private set { stato = value; Avvisa(); } }
```

## Aggiornare una vista locale {#net-filtra}
sintassi: INotifyPropertyChanged
cosa: Filtra i prodotti già scaricati e notifica entrambe le proprietà calcolate.
cerca: csharp magazzino filtra INotifyPropertyChanged client
livello: medio
prova: compila

Digitare non richiede una nuova lettura HTTP.

```csharp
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
```

## Leggere i prodotti da un servizio {#net-scarica}
sintassi: ReadFromJsonAsync
cosa: Leggi solo da una porta locale valida.
cerca: csharp magazzino scarica ReadFromJsonAsync client
livello: medio
prova: compila

Conserva la copia precedente finché il nuovo elenco non supera la validazione.

```csharp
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
```

## Recuperare da un servizio assente {#net-errore-client}
sintassi: HttpRequestException
cosa: Mostra il problema e mantieni i dati precedenti.
cerca: csharp magazzino errore-client HttpRequestException client
livello: medio
prova: compila

Il flag viene ripristinato anche in caso di timeout.

```csharp
catch (Exception e) when (e is HttpRequestException or TaskCanceledException
    or System.Text.Json.JsonException or FormatException or ArgumentException)
{
    Stato = "Aggiornamento fallito. Controlla il servizio e la porta.";
}
finally { occupato = false; }
```

## Associare i pulsanti ai comandi {#net-azione-client}
sintassi: ICommand
cosa: Prepara il comando di aggiornamento e quello di azzeramento.
cerca: csharp magazzino azione-client ICommand client
livello: medio
prova: compila

Le viste richiamano lo stesso modello senza duplicare le regole.

```csharp
public ICommand Aggiorna { get; }
public ICommand Azzera { get; }

public Catalogo()
{
    Aggiorna = new Azione(async () => await Scarica());
    Azzera = new Azione(() => { Filtro = ""; Disponibili = false; });
}
```
