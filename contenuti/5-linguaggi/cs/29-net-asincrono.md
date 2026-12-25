---
argomento: net-asincrono
titolo: Magazzino · Task e concorrenza
intro: Segui le righe del progetto scaricabile e confronta i risultati sul campione comune di tre prodotti.
---

## Attendere un risultato {#net-attendi}
sintassi: Task.FromResult
cosa: Attendi un task già completato.
cerca: csharp magazzino attendi Task FromResult asincrono
livello: medio
prova: esegui

Questa operazione non crea un thread.

```csharp
public static async Task<string> Attendi(Prodotto[] righe)
{
    var risultato = await Task.FromResult(righe.Length);
    return risultato.ToString();
}
```

```uscita
3
```

## Raccogliere i risultati di più task {#net-tutti}
sintassi: Task.WhenAll
cosa: Attendi tutti i risultati mantenendo l’ordine della sorgente.
cerca: csharp magazzino tutti Task WhenAll asincrono
livello: medio
prova: esegui

I task del campione sono già completati.

```csharp
public static async Task<string> Tutti(Prodotto[] righe)
{
    var lavori = righe.Select(p => Task.FromResult(p.Pezzi));
    var numeri = await Task.WhenAll(lavori);
    return numeri.Sum().ToString();
}
```

```uscita
6
```

## Gestire una cancellazione {#net-cancella}
sintassi: CancellationTokenSource
cosa: Passa il token a un’operazione che lo osserva.
cerca: csharp magazzino cancella CancellationTokenSource asincrono
livello: medio
prova: esegui

Il chiamante distingue la cancellazione dal completamento.

```csharp
public static async Task<string> Cancella(Prodotto[] righe)
{
    using var stop = new CancellationTokenSource();
    stop.Cancel();
    try { await Task.Delay(500, stop.Token); }
    catch (OperationCanceledException) { return "annullato"; }
    return "finito";
}
```

```uscita
annullato
```

## Limitare l’accesso concorrente {#net-semaforo}
sintassi: SemaphoreSlim
cosa: Acquisisci un permesso prima del blocco.
cerca: csharp magazzino semaforo SemaphoreSlim asincrono
livello: medio
prova: esegui

Il finally lo restituisce anche in caso di uscita anticipata.

```csharp
public static async Task<string> Semaforo(Prodotto[] righe)
{
    using var limite = new SemaphoreSlim(1);
    await limite.WaitAsync();
    try { return limite.CurrentCount.ToString(); }
    finally { limite.Release(); }
}
```

```uscita
0
```

## Aggiornare un contatore condiviso {#net-atomico}
sintassi: Interlocked.Add
cosa: Rendi atomica la somma sul contatore condiviso.
cerca: csharp magazzino atomico Interlocked Add asincrono
livello: medio
prova: esegui

La parallelizzazione di tre righe è solo dimostrativa.

```csharp
public static string Atomico(Prodotto[] righe)
{
    long pezzi = 0;
    Parallel.ForEach(righe, p => Interlocked.Add(ref pezzi, p.Pezzi));
    return pezzi.ToString();
}
```

```uscita
6
```

## Leggere una sequenza asincrona {#net-flusso}
sintassi: IAsyncEnumerable
cosa: Produci un elemento alla volta.
cerca: csharp magazzino flusso IAsyncEnumerable asincrono
livello: medio
prova: esegui

Il consumatore itera con await foreach senza bloccare il thread.

```csharp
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
```

```uscita
Gomma
```

## Intercettare l’errore di un task {#net-errore}
sintassi: Task.FromException
cosa: Crea un task fallito per verificare il recupero.
cerca: csharp magazzino errore Task FromException asincrono
livello: medio
prova: esegui

await propaga l’eccezione originale.

```csharp
public static async Task<string> Errore(Prodotto[] righe)
{
    var lavoro = Task.FromException<string>(new InvalidOperationException("assente"));
    try { return await lavoro; }
    catch (InvalidOperationException e) { return e.Message; }
}
```

```uscita
assente
```

## Scambiare prodotti su un canale {#net-canale}
sintassi: Channel
cosa: Invia un prodotto a un canale con capacità uno.
cerca: csharp magazzino canale Channel asincrono
livello: medio
prova: esegui

La chiusura del produttore consente ancora di leggere i dati accodati.

```csharp
public static async Task<string> Canale(Prodotto[] righe)
{
    var c = Channel.CreateBounded<Prodotto>(1);
    await c.Writer.WriteAsync(righe[0]);
    c.Writer.Complete();
    return (await c.Reader.ReadAsync()).Nome;
}
```

```uscita
Quaderno
```
