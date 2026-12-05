---
argomento: errori
titolo: Errori ed eccezioni
intro: try/catch/finally, filtri when, throw, eccezioni personalizzate, using e IDisposable, controlli sugli argomenti.
---

## Gestire un errore con try/catch {#errore-cattura}
sintassi: try { … } catch (TipoEccezione e) { … }
cosa: Se il codice nel `try` lancia un’eccezione del tipo indicato, l’esecuzione salta al `catch`; dopo il blocco il programma continua.
cerca: exception eccezione catturare intercettare gestire errore try catch
concetto: errore.cattura
livello: base
vedi: cs.errore-tipi, cs.errore-finalmente

Cattura il tipo più specifico che sai gestire: `catch (Exception)` nasconde anche i bug.

```csharp
try
{
    var risultato = 10 / int.Parse("0");
    Console.WriteLine(risultato);
}
catch (DivideByZeroException e)
{
    Console.WriteLine($"errore: {e.GetType().Name}");
}
Console.WriteLine("il programma continua");
```

```uscita
errore: DivideByZeroException
il programma continua
```

## Gestire tipi di errore diversi {#errore-tipi}
sintassi: catch (TipoA) { … } catch (TipoB) { … }
cosa: Più blocchi `catch` in fila gestiscono tipi diversi; vale il primo che corrisponde, quindi i tipi più specifici vanno prima.
cerca: multiple catch più eccezioni FormatException ArgumentNullException ordine specifico
concetto: errore.tipo-specifico
livello: base
vedi: cs.errore-cattura, cs.errore-filtro

Un `catch` per una classe base messo prima di quella derivata è un errore di compilazione.

```csharp
foreach (var testo in new string?[] { "10", "x", null })
{
    try { Console.WriteLine(int.Parse(testo!) * 2); }
    catch (FormatException) { Console.WriteLine("formato errato"); }
    catch (ArgumentNullException) { Console.WriteLine("testo mancante"); }
}
```

```uscita
20
formato errato
testo mancante
```

## Filtrare un catch con when {#errore-filtro}
sintassi: catch (TipoEccezione e) when (condizione)
cosa: Il filtro `when` decide se il `catch` si applica; se è falso l’eccezione prosegue verso gli altri blocchi senza essere stata catturata.
cerca: exception filter when condizione catch filtro codice stato
livello: medio
vedi: cs.errore-tipi, cs.errore-personalizzata

Il filtro gira prima che lo stack venga svolto: la traccia dell’errore resta intatta.

```csharp
foreach (var codice in new[] { 404, 500 })
{
    try { throw new ErroreRete(codice); }
    catch (ErroreRete e) when (e.Codice == 404) { Console.WriteLine("non trovato"); }
    catch (ErroreRete e) { Console.WriteLine($"errore {e.Codice}"); }
}

class ErroreRete(int codice) : Exception
{
    public int Codice => codice;
}
```

```uscita
non trovato
errore 500
```

## Eseguire sempre una pulizia con finally {#errore-finalmente}
sintassi: try { … } finally { … }
cosa: Il blocco `finally` gira sempre: dopo il `try`, dopo il `catch`, anche con un `return` o con un’eccezione non gestita.
cerca: finally pulizia cleanup chiudere risorsa sempre rilascio try
concetto: errore.finalmente
livello: base
vedi: cs.errore-using, cs.errore-cattura

```csharp
try
{
    Console.WriteLine("apro");
    throw new InvalidOperationException("guasto");
}
catch (InvalidOperationException)
{
    Console.WriteLine("gestito");
}
finally
{
    Console.WriteLine("chiudo sempre");
}
```

```uscita
apro
gestito
chiudo sempre
```

## Lanciare un’eccezione {#errore-lancia}
sintassi: throw new TipoEccezione(messaggio)
cosa: `throw` interrompe il metodo e passa l’eccezione al chiamante; scegli il tipo che descrive meglio il problema.
cerca: throw new exception lanciare sollevare ArgumentException InvalidOperationException nameof
concetto: errore.lancia
livello: base
vedi: cs.errore-argomento-nullo, cs.errore-guardie

`nameof(b)` evita di scrivere il nome del parametro come testo.

```csharp
try { Dividi(10, 0); }
catch (ArgumentException e) { Console.WriteLine(e.ParamName); }

static int Dividi(int a, int b)
{
    if (b == 0) throw new ArgumentException("Il divisore è zero", nameof(b));
    return a / b;
}
```

```uscita
b
```

## Rilanciare con throw; {#errore-rilancia}
sintassi: catch (Exception e) { … throw; }
cosa: `throw;` rilancia l’eccezione corrente conservando la traccia originale; `throw e;` la riscrive a partire dal punto del `catch`.
cerca: rethrow rilanciare throw ex stack trace propagare log catch
concetto: errore.propaga
livello: medio
vedi: cs.errore-traccia, cs.errore-interna

Scrivi sempre `throw;` e mai `throw e;`, altrimenti perdi il punto in cui l’errore è nato.

```csharp
try { Esterna(); }
catch (Exception e) { Console.WriteLine(e.StackTrace!.Contains("Interna")); }

static void Interna() => throw new InvalidOperationException("guasto");
static void Esterna()
{
    try { Interna(); }
    catch (Exception e) { Console.WriteLine($"log: {e.Message}"); throw; }
}
```

```uscita
log: guasto
True
```

## Definire un’eccezione personalizzata {#errore-personalizzata}
sintassi: class MioErrore : Exception
cosa: Una classe che deriva da `Exception` descrive un errore del tuo dominio e può portare dati in più, come l’importo mancante.
cerca: custom exception eccezione propria derivare Exception costruttore proprietà dominio
concetto: errore.personalizzato
livello: medio
vedi: cs.errore-filtro, cs.errore-interna

Il nome termina per convenzione con `Exception`.

```csharp
try { Preleva(20, 50); }
catch (SaldoInsufficienteException e)
{
    Console.WriteLine($"{e.Message} (mancano {e.Mancante})");
}

static void Preleva(decimal saldo, decimal importo)
{
    if (importo > saldo) throw new SaldoInsufficienteException(importo - saldo);
}

class SaldoInsufficienteException(decimal mancante) : Exception("Saldo insufficiente")
{
    public decimal Mancante { get; } = mancante;
}
```

```uscita
Saldo insufficiente (mancano 30)
```

## Conservare la causa con InnerException {#errore-interna}
sintassi: throw new TipoEccezione(messaggio, eccezioneOriginale)
cosa: Passando l’eccezione originale come secondo argomento, il nuovo errore la porta con sé in `InnerException`.
cerca: InnerException causa originale wrapping incapsulare eccezione annidata catena
concetto: errore.causa
livello: medio
vedi: cs.errore-rilancia, cs.errore-personalizzata

```csharp
try { Carica("rubrica.json"); }
catch (Exception e)
{
    Console.WriteLine($"{e.Message} <- {e.InnerException?.GetType().Name}");
}

static void Carica(string percorso)
{
    try { File.ReadAllText(percorso); }
    catch (IOException e) { throw new InvalidOperationException($"Impossibile caricare {percorso}", e); }
}
```

```uscita
Impossibile caricare rubrica.json <- FileNotFoundException
```

## Stampare la traccia dell’errore {#errore-traccia}
sintassi: e.StackTrace · e.ToString()
cosa: `StackTrace` elenca le chiamate che hanno portato all’errore; `ToString()` unisce tipo, messaggio e traccia, utile nei log.
cerca: stack trace traccia chiamate ToString log debug diagnostica eccezione
concetto: errore.traccia
livello: base
uscita: varia
vedi: cs.errore-rilancia

La traccia contiene percorsi e numeri di riga, quindi cambia da computer a computer.

```csharp
try { throw new InvalidOperationException("guasto"); }
catch (Exception e)
{
    Console.WriteLine(e.StackTrace);
}
```

## Chiudere una risorsa con using {#errore-using}
sintassi: using var risorsa = new Tipo();
cosa: `using` chiama `Dispose()` a fine blocco anche se c’è un’eccezione: file, connessioni e flussi si chiudono sempre.
cerca: using dispose IDisposable risorsa chiudere file stream rilasciare dichiarazione
concetto: errore.risorsa
livello: base
vedi: cs.errore-idisposable, cs.errore-finalmente

`using var` vale fino alla fine del blocco che lo contiene; `using (…) { }` limita l’ambito.

```csharp
try
{
    using var conn = new Connessione();
    Console.WriteLine("lavoro");
    throw new InvalidOperationException("guasto");
}
catch (Exception e) { Console.WriteLine($"errore: {e.Message}"); }

class Connessione : IDisposable
{
    public void Dispose() => Console.WriteLine("chiusa");
}
```

```uscita
lavoro
chiusa
errore: guasto
```

## Implementare IDisposable {#errore-idisposable}
sintassi: class Tipo : IDisposable { public void Dispose() { … } }
cosa: Una classe che possiede risorse da liberare implementa `Dispose()`; deve poter essere chiamato più volte senza effetti collaterali.
cerca: IDisposable Dispose pattern rilascio risorse idempotente implementare using
livello: medio
vedi: cs.errore-using, cs.errore-await-using

```csharp
var gestore = new Gestore();
gestore.Dispose();
gestore.Dispose();

class Gestore : IDisposable
{
    private bool _chiuso;
    public void Dispose()
    {
        if (_chiuso) return;
        _chiuso = true;
        Console.WriteLine("rilasciato una volta");
    }
}
```

```uscita
rilasciato una volta
```

## Liberare in modo asincrono con await using {#errore-await-using}
sintassi: await using var risorsa = new Tipo();
cosa: Per le risorse che si chiudono con operazioni asincrone si implementa `IAsyncDisposable` e si usa `await using`.
cerca: IAsyncDisposable DisposeAsync await using asincrono liberare ValueTask
livello: avanzato
vedi: cs.errore-idisposable

```csharp
await using (var r = new Risorsa())
    Console.WriteLine("uso");

class Risorsa : IAsyncDisposable
{
    public async ValueTask DisposeAsync()
    {
        await Task.Delay(10);
        Console.WriteLine("liberata");
    }
}
```

```uscita
uso
liberata
```

## Rifiutare un argomento nullo {#errore-argomento-nullo}
sintassi: ArgumentNullException.ThrowIfNull(argomento)
cosa: Lancia `ArgumentNullException` se l’argomento è `null`; il nome del parametro nel messaggio viene ricavato dal compilatore.
cerca: ThrowIfNull ArgumentNullException null controllo guardia validare parametro
livello: base
da: .NET 6
vedi: cs.errore-guardie, cs.errore-lancia

```csharp
try { Saluta(null); }
catch (ArgumentNullException e) { Console.WriteLine(e.ParamName); }

static void Saluta(string? nome)
{
    ArgumentNullException.ThrowIfNull(nome);
    Console.WriteLine($"Ciao {nome}");
}
```

```uscita
nome
```

## Controllare gli argomenti con le guardie ThrowIf {#errore-guardie}
sintassi: ArgumentException.ThrowIfNullOrEmpty(testo)
cosa: Le guardie `ThrowIf…` verificano testi vuoti, numeri negativi o fuori intervallo in una riga e lanciano l’eccezione giusta.
cerca: ThrowIfNullOrEmpty ThrowIfNegative ThrowIfNegativeOrZero ArgumentOutOfRangeException validazione
livello: medio
da: .NET 8
vedi: cs.errore-argomento-nullo

```csharp
try { Prenota(-2); }
catch (ArgumentOutOfRangeException e) { Console.WriteLine(e.ParamName); }
try { Registra(""); }
catch (ArgumentException e) { Console.WriteLine(e.ParamName); }

static void Prenota(int posti) => ArgumentOutOfRangeException.ThrowIfNegativeOrZero(posti);
static void Registra(string nome) => ArgumentException.ThrowIfNullOrEmpty(nome);
```

```uscita
posti
nome
```

## Evitare l’eccezione con TryParse {#errore-try-parse}
sintassi: int.TryParse(testo, out var numero)
cosa: I metodi `Try…` restituiscono `bool` invece di lanciare: per dati che spesso sono sbagliati costano meno e si leggono meglio.
cerca: TryParse out risultato bool senza eccezione conversione validare input
concetto: errore.risultato
livello: base
vedi: cs.errore-cattura

```csharp
foreach (var testo in new[] { "42", "abc" })
{
    if (int.TryParse(testo, out var numero))
        Console.WriteLine($"numero {numero}");
    else
        Console.WriteLine($"{testo} non è valido");
}
```

```uscita
numero 42
abc non è valido
```
