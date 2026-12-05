---
argomento: asincronia
titolo: Asincronia e concorrenza
intro: async/await, Task, annullamento, flussi asincroni, Parallel, lock e canali.
---

## Scrivere un metodo asincrono {#task-async-await}
sintassi: static async Task<T> NomeAsync() { await … }
cosa: `async` permette di usare `await`, che sospende il metodo senza bloccare il thread finché l’operazione non termina; il risultato è un `Task<T>`.
cerca: async await Task asincrono metodo asincrono attendere TaskT Async suffisso
concetto: asincrono.async-await
livello: base
vedi: cs.task-when-all, cs.task-errori

Per convenzione i metodi asincroni finiscono con `Async`; evita `.Result` e `.Wait()`, che bloccano e possono causare deadlock.

```csharp
Console.WriteLine(await SalutaAsync("Anna"));

static async Task<string> SalutaAsync(string nome)
{
    await Task.Delay(50);
    return $"Ciao {nome}";
}
```

```uscita
Ciao Anna
```

## Eseguire un calcolo su un altro thread {#task-run}
sintassi: await Task.Run(() => calcolo)
cosa: `Task.Run` manda un lavoro pesante sul pool di thread e restituisce un `Task` da attendere, così il thread principale resta libero.
cerca: Task.Run thread pool calcolo pesante CPU bound background lavoro
concetto: asincrono.thread
livello: medio
vedi: cs.thread-crea, cs.parallel-foreach

`Task.Run` serve per lavoro che usa il processore, non per attese di rete o di disco, che hanno già API asincrone.

```csharp
int somma = await Task.Run(() =>
{
    int totale = 0;
    for (int i = 1; i <= 100; i++) totale += i;
    return totale;
});
Console.WriteLine(somma);
```

```uscita
5050
```

## Aspettare più task insieme {#task-when-all}
sintassi: await Task.WhenAll(task1, task2, …)
cosa: Avvia le operazioni in parallelo e termina quando sono finite tutte; i risultati arrivano nello stesso ordine dei task, non in quello di fine.
cerca: Task.WhenAll parallelo attendere tutte più task Promise.all risultati array
concetto: asincrono.attendi-tutte
livello: base
vedi: cs.task-when-any, cs.task-errori

```csharp
Task<string> a = ScaricaAsync("Anna", 80);
Task<string> b = ScaricaAsync("Marco", 20);
string[] risultati = await Task.WhenAll(a, b);
Console.WriteLine(string.Join(", ", risultati));

static async Task<string> ScaricaAsync(string nome, int ms)
{
    await Task.Delay(ms);
    return nome.ToUpper();
}
```

```uscita
ANNA, MARCO
```

## Prendere il primo task che finisce {#task-when-any}
sintassi: Task finito = await Task.WhenAny(task1, task2)
cosa: Restituisce il primo task completato; gli altri continuano a girare, quindi vanno annullati se non servono più.
cerca: Task.WhenAny primo completato race gara più veloce Promise.race
livello: medio
vedi: cs.task-when-all, cs.task-timeout

```csharp
var lenta = Task.Delay(500).ContinueWith(_ => "lenta");
var veloce = Task.Delay(20).ContinueWith(_ => "veloce");
Task<string> prima = await Task.WhenAny(lenta, veloce);
Console.WriteLine(await prima);
```

```uscita
veloce
```

## Aspettare senza bloccare con Task.Delay {#task-delay}
sintassi: await Task.Delay(millisecondi)
cosa: Sospende il metodo asincrono per il tempo indicato senza occupare il thread; `Thread.Sleep` invece lo blocca.
cerca: Task.Delay pausa attesa sleep ritardo timer attendere millisecondi TimeSpan
concetto: asincrono.ritardo
livello: base
vedi: cs.timer-periodico, cs.task-annulla

```csharp
Console.WriteLine("inizio");
await Task.Delay(TimeSpan.FromMilliseconds(100));
Console.WriteLine("dopo 100 ms");
```

```uscita
inizio
dopo 100 ms
```

## Annullare un’operazione con CancellationToken {#task-annulla}
sintassi: var cts = new CancellationTokenSource(); cts.Cancel();
cosa: Il token passato ai metodi asincroni li avvisa dell’annullamento: chi lo riceve lancia `OperationCanceledException` e l’attesa termina.
cerca: CancellationToken CancellationTokenSource Cancel annullare interrompere OperationCanceledException token
livello: medio
vedi: cs.task-timeout, cs.task-delay

Passa il token a tutte le API che lo accettano: `Task.Delay`, `HttpClient`, `File.ReadAllTextAsync`.

```csharp
using var cts = new CancellationTokenSource();
Task lavoro = ContaAsync(cts.Token);
await Task.Delay(120);
cts.Cancel();
try { await lavoro; }
catch (OperationCanceledException) { Console.WriteLine("annullato"); }

static async Task ContaAsync(CancellationToken token)
{
    while (true) await Task.Delay(20, token);
}
```

```uscita
annullato
```

## Fermare un task dopo un tempo massimo {#task-timeout}
sintassi: await task.WaitAsync(TimeSpan)
cosa: `WaitAsync` con un tempo massimo lancia `TimeoutException` se il task non finisce in tempo; in alternativa `CancelAfter` sul token.
cerca: WaitAsync timeout TimeoutException CancelAfter tempo massimo scadenza limite attesa
concetto: asincrono.timeout
livello: medio
da: .NET 6
vedi: cs.task-annulla, cs.task-when-any

Il task non viene interrotto: `WaitAsync` smette solo di aspettarlo.

```csharp
try
{
    await Task.Delay(2000).WaitAsync(TimeSpan.FromMilliseconds(100));
}
catch (TimeoutException)
{
    Console.WriteLine("scaduto");
}
```

```uscita
scaduto
```

## Gestire gli errori di più task {#task-errori}
sintassi: task.Exception.InnerExceptions
cosa: `await` rilancia una sola eccezione di `Task.WhenAll`; per vederle tutte si legge `InnerExceptions` del task.
cerca: AggregateException WhenAll eccezioni multiple InnerExceptions errori task await Exception
livello: avanzato
vedi: cs.task-when-all, cs.task-async-await

```csharp
Task tutte = Task.WhenAll(Fallisci("Anna", 10), Fallisci("Marco", 80));
try { await tutte; }
catch (Exception e) { Console.WriteLine(e.Message); }
Console.WriteLine(tutte.Exception!.InnerExceptions.Count);

static async Task Fallisci(string nome, int ms)
{
    await Task.Delay(ms);
    throw new InvalidOperationException($"errore di {nome}");
}
```

```uscita
errore di Anna
2
```

## Produrre valori nel tempo con IAsyncEnumerable {#flusso-asincrono}
sintassi: static async IAsyncEnumerable<T> Nome() { yield return … }
cosa: Un metodo `async` con `yield return` produce una sequenza asincrona, che si consuma con `await foreach` mentre i valori arrivano.
cerca: IAsyncEnumerable await foreach yield return stream asincrono sequenza flusso generatore
concetto: ciclo.generatore
livello: medio
da: C# 8
vedi: cs.task-async-await, cs.canale-produttore

```csharp
await foreach (var numero in ContaAsync(3))
    Console.WriteLine(numero);

static async IAsyncEnumerable<int> ContaAsync(int massimo)
{
    for (int i = 1; i <= massimo; i++)
    {
        await Task.Delay(10);
        yield return i;
    }
}
```

```uscita
1
2
3
```

## Elaborare in parallelo con Parallel.ForEach {#parallel-foreach}
sintassi: Parallel.ForEach(raccolta, elemento => …)
cosa: Distribuisce le iterazioni su più core; l’ordine non è garantito, quindi per i totali servono operazioni atomiche come `Interlocked`.
cerca: Parallel.ForEach Parallel.For parallelo core thread Interlocked.Add somma ciclo parallelo
livello: medio
vedi: cs.lock-blocco, cs.task-run

Conviene solo per lavoro che usa il processore e dura abbastanza: per pochi elementi costa più del ciclo normale.

```csharp
int totale = 0;
Parallel.ForEach(Enumerable.Range(1, 100), n => Interlocked.Add(ref totale, n));
Console.WriteLine(totale);
```

```uscita
5050
```

## Proteggere dati condivisi con lock {#lock-blocco}
sintassi: lock (oggetto) { … }
cosa: Il blocco `lock` lascia entrare un solo thread alla volta: serve quando più thread modificano lo stesso dato.
cerca: lock mutex thread safety race condition sezione critica Monitor sincronizzazione
concetto: asincrono.mutex
livello: medio
vedi: cs.lock-nuovo, cs.parallel-foreach

Usa un oggetto privato come chiave; mai `this` né una stringa. Dentro un `lock` non si può usare `await`.

```csharp
var conto = new Conto();
await Task.WhenAll(Enumerable.Range(0, 4).Select(_ => Task.Run(() => { for (int i = 0; i < 1000; i++) conto.Versa(1); })));
Console.WriteLine(conto.Saldo);

class Conto
{
    private readonly object _blocco = new();
    public int Saldo { get; private set; }
    public void Versa(int importo) { lock (_blocco) { Saldo += importo; } }
}
```

```uscita
4000
```

## Usare il nuovo tipo Lock {#lock-nuovo}
sintassi: private readonly Lock _blocco = new();
cosa: Dal .NET 9 il tipo dedicato `System.Threading.Lock` sostituisce `object` come chiave del `lock`: è più veloce e dichiara bene l’intento.
cerca: Lock System.Threading.Lock C# 13 .NET 9 lock object chiave mutex nuovo tipo
livello: avanzato
da: C# 13
vedi: cs.lock-blocco

Il compilatore riconosce il tipo e usa `Lock.EnterScope()` invece di `Monitor`.

```csharp
var conto = new Conto();
await Task.WhenAll(Enumerable.Range(0, 4).Select(_ => Task.Run(() => { for (int i = 0; i < 1000; i++) conto.Versa(1); })));
Console.WriteLine(conto.Saldo);

class Conto
{
    private readonly Lock _blocco = new();
    public int Saldo { get; private set; }
    public void Versa(int importo) { lock (_blocco) { Saldo += importo; } }
}
```

```uscita
4000
```

## Passare messaggi tra task con Channel {#canale-produttore}
sintassi: Channel.CreateUnbounded<T>() · Writer.WriteAsync · Reader.ReadAllAsync
cosa: Un canale è una coda asincrona: un produttore scrive, un consumatore legge con `await foreach` finché il canale non viene chiuso con `Complete`.
cerca: Channel System.Threading.Channels produttore consumatore coda queue messaggi canale ReadAllAsync
concetto: asincrono.canale
livello: avanzato
vedi: cs.flusso-asincrono

`Channel.CreateBounded<T>(n)` limita la coda e fa aspettare il produttore quando è piena.

```csharp
using System.Threading.Channels;

var canale = Channel.CreateUnbounded<string>();
var consumatore = Task.Run(async () =>
{
    await foreach (var nome in canale.Reader.ReadAllAsync())
        Console.WriteLine($"ricevuto {nome}");
});
foreach (var nome in new[] { "Anna", "Marco" })
    await canale.Writer.WriteAsync(nome);
canale.Writer.Complete();
await consumatore;
```

```uscita
ricevuto Anna
ricevuto Marco
```

## Ripetere un’azione a intervalli con PeriodicTimer {#timer-periodico}
sintassi: await timer.WaitForNextTickAsync()
cosa: `PeriodicTimer` segnala un tick a intervalli regolari; il ciclo `while` con `WaitForNextTickAsync` evita sovrapposizioni tra un giro e l’altro.
cerca: PeriodicTimer intervallo ripetere timer periodico WaitForNextTickAsync polling setInterval
concetto: asincrono.ripeti
livello: medio
da: .NET 6
vedi: cs.task-delay

```csharp
using var timer = new PeriodicTimer(TimeSpan.FromMilliseconds(50));
int giro = 0;
while (await timer.WaitForNextTickAsync())
{
    Console.WriteLine($"giro {++giro}");
    if (giro == 3) break;
}
```

```uscita
giro 1
giro 2
giro 3
```

## Creare un thread e aspettarlo {#thread-crea}
sintassi: var t = new Thread(azione); t.Start(); t.Join();
cosa: `Thread` avvia un thread dedicato; `Join` blocca il chiamante finché il thread non termina.
cerca: Thread Start Join thread dedicato attendere fine thread System.Threading
concetto: asincrono.attendi-thread
livello: medio
vedi: cs.task-run

Per il lavoro normale `Task` è più comodo: il thread dedicato serve solo per attività molto lunghe.

```csharp
var t = new Thread(() => Console.WriteLine("nel thread"));
t.Start();
t.Join();
Console.WriteLine("fine");
```

```uscita
nel thread
fine
```
