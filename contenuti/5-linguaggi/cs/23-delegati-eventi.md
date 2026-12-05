---
argomento: delegati-eventi
titolo: Delegati ed eventi
intro: Tipi delegate, Predicate e Comparison, delegati multicast, event, EventHandler e notifiche di proprietà.
---

## Dichiarare un tipo delegate {#delegato-dichiara}
sintassi: delegate TipoRitorno Nome(parametri);
cosa: Un `delegate` è un tipo che descrive la firma di un metodo: una variabile di quel tipo può contenere un metodo o una lambda compatibile.
cerca: delegate tipo delegato firma puntatore a funzione callback metodo variabile lambda
concetto: funzione.tipo-funzione
livello: medio
vedi: cs.delegato-multicast, cs.delegato-gruppo-metodi

Nel codice nuovo si preferiscono `Func<>` e `Action<>`; un `delegate` con nome dà un significato alla firma.

```csharp
Operazione somma = (a, b) => a + b;
Operazione prodotto = Moltiplica;
Console.WriteLine(somma(3, 4));
Console.WriteLine(prodotto(3, 4));

static int Moltiplica(int a, int b) => a * b;
delegate int Operazione(int a, int b);
```

```uscita
7
12
```

## Filtrare con Predicate {#delegato-predicate}
sintassi: Predicate<T> condizione = x => …;
cosa: `Predicate<T>` è un delegate che riceve un `T` e restituisce `bool`: lo usano `List<T>.FindAll`, `Exists` e `RemoveAll`.
cerca: Predicate FindAll Exists RemoveAll condizione bool delegate List filtro predicato
livello: base
vedi: cs.delegato-comparison

```csharp
var nomi = new List<string> { "Anna", "Marco", "Giulia" };
Predicate<string> lungo = n => n.Length > 4;
Console.WriteLine(string.Join(", ", nomi.FindAll(lungo)));
Console.WriteLine(nomi.Exists(lungo));
```

```uscita
Marco, Giulia
True
```

## Ordinare con un delegate Comparison {#delegato-comparison}
sintassi: lista.Sort((a, b) => a.CompareTo(b))
cosa: `Comparison<T>` confronta due elementi e restituisce un numero negativo, zero o positivo: `Sort` lo usa per decidere l’ordine.
cerca: Comparison Sort ordinamento personalizzato CompareTo confronto lambda List.Sort IComparer
livello: medio
vedi: cs.delegato-predicate

`List.Sort` non è stabile: elementi con la stessa chiave possono cambiare posizione tra loro.

```csharp
var nomi = new List<string> { "Marco", "Anna", "Giulia" };
nomi.Sort((a, b) => a.Length.CompareTo(b.Length));
Console.WriteLine(string.Join(", ", nomi));
```

```uscita
Anna, Marco, Giulia
```

## Chiamare più metodi con un delegate multicast {#delegato-multicast}
sintassi: azione += altroMetodo; azione -= altroMetodo;
cosa: Un delegate può contenere più metodi: `+=` ne aggiunge uno, `-=` lo toglie, e la chiamata li esegue tutti nell’ordine di aggiunta.
cerca: multicast delegate += -= GetInvocationList combine più metodi catena chiamate Action
livello: medio
vedi: cs.evento-dichiara

Se il delegate restituisce un valore, la chiamata restituisce solo quello dell’ultimo metodo.

```csharp
Action saluta = () => Console.WriteLine("ciao");
saluta += () => Console.WriteLine("arrivederci");
saluta();
Console.WriteLine(saluta.GetInvocationList().Length);
```

```uscita
ciao
arrivederci
2
```

## Passare un metodo senza lambda {#delegato-gruppo-metodi}
sintassi: raccolta.Select(NomeMetodo)
cosa: Il nome di un metodo, senza parentesi, si converte nel delegate richiesto: `Select(int.Parse)` e `Array.ForEach(a, Console.WriteLine)` evitano la lambda.
cerca: method group conversione gruppo di metodi senza lambda Select int.Parse ForEach WriteLine
livello: medio
vedi: cs.delegato-dichiara

Se il metodo ha più overload, il compilatore sceglie quello compatibile con il delegate richiesto.

```csharp
string[] numeri = ["4", "8", "15"];
Console.WriteLine(numeri.Select(int.Parse).Sum());
Array.ForEach(numeri, Console.WriteLine);
```

```uscita
27
4
8
15
```

## Dichiarare un evento {#evento-dichiara}
sintassi: public event EventHandler? Nome;
cosa: Un `event` è un delegate protetto: dall’esterno si può solo iscriversi con `+=`; il solo proprietario lo scatena con `Nome?.Invoke(this, EventArgs.Empty)`.
cerca: event EventHandler Invoke iscriversi sottoscrivere evento classe publisher subscriber osservatore
livello: medio
vedi: cs.evento-argomenti, cs.evento-annulla

Il punto interrogativo in `?.Invoke` evita l’errore quando nessuno si è iscritto.

```csharp
var sveglia = new Sveglia();
sveglia.Suona += (mittente, e) => Console.WriteLine("driin");
sveglia.Attiva();

class Sveglia
{
    public event EventHandler? Suona;
    public void Attiva() => Suona?.Invoke(this, EventArgs.Empty);
}
```

```uscita
driin
```

## Passare dati con EventHandler di T {#evento-argomenti}
sintassi: public event EventHandler<MieiArgomenti>? Nome;
cosa: Per portare dati all’iscritto si crea una classe che deriva da `EventArgs` e si usa `EventHandler<T>`: il secondo parametro del gestore è l’oggetto.
cerca: EventHandler<T> EventArgs argomenti evento dati personalizzati sender
livello: medio
vedi: cs.evento-dichiara

```csharp
var conto = new Conto();
conto.Prelievo += (_, e) => Console.WriteLine($"prelevati {e.Importo}");
conto.Preleva(50);

class PrelievoEventArgs(decimal importo) : EventArgs { public decimal Importo { get; } = importo; }
class Conto
{
    public event EventHandler<PrelievoEventArgs>? Prelievo;
    public void Preleva(decimal importo) => Prelievo?.Invoke(this, new PrelievoEventArgs(importo));
}
```

```uscita
prelevati 50
```

## Disiscriversi da un evento {#evento-annulla}
sintassi: oggetto.Evento -= gestore;
cosa: Con `-=` il gestore non riceve più l’evento. Per poterlo togliere, conserva il gestore in una variabile: una lambda anonima non si può rimuovere.
cerca: unsubscribe disiscriversi -= rimuovere gestore evento memory leak memoria evento
livello: medio
vedi: cs.evento-dichiara

Un iscritto dimenticato tiene vivo l’oggetto che ha ascoltato: nelle classi di vita lunga toglilo sempre.

```csharp
var sveglia = new Sveglia();
EventHandler gestore = (_, _) => Console.WriteLine("driin");
sveglia.Suona += gestore;
sveglia.Attiva();
sveglia.Suona -= gestore;
sveglia.Attiva();
Console.WriteLine("fine");

class Sveglia
{
    public event EventHandler? Suona;
    public void Attiva() => Suona?.Invoke(this, EventArgs.Empty);
}
```

```uscita
driin
fine
```

## Notificare il cambio di una proprietà {#evento-notifica}
sintassi: INotifyPropertyChanged · PropertyChanged?.Invoke(this, new(nome))
cosa: L’interfaccia `INotifyPropertyChanged` è lo standard con cui interfacce grafiche e librerie scoprono che un valore è cambiato.
cerca: INotifyPropertyChanged PropertyChanged binding notifica proprietà MVVM WPF MAUI evento
livello: avanzato
vedi: cs.evento-argomenti

```csharp
using System.ComponentModel;

var c = new Contatto();
c.PropertyChanged += (_, e) => Console.WriteLine($"cambiata: {e.PropertyName}");
c.Nome = "Anna";

class Contatto : INotifyPropertyChanged
{
    private string _nome = "";
    public event PropertyChangedEventHandler? PropertyChanged;
    public string Nome { get => _nome; set { _nome = value; PropertyChanged?.Invoke(this, new(nameof(Nome))); } }
}
```

```uscita
cambiata: Nome
```
