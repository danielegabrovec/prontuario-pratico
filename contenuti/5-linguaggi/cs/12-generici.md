---
argomento: generici
titolo: Generici e interfacce
intro: Metodi e classi generici, vincoli where, interfacce, interfacce generiche e implementazioni predefinite.
---

## Scrivere un metodo generico {#generico-metodo}
sintassi: static void Scambia<T>(ref T a, ref T b)
cosa: Il parametro di tipo `<T>` fa funzionare lo stesso metodo con qualsiasi tipo; il compilatore ricava `T` dagli argomenti.
cerca: generic template parametro tipo type parameter inferenza scambia swap
concetto: interfaccia.generico-funzione
livello: base
vedi: cs.generico-classe, cs.generico-vincolo-confronto

Se il compilatore non riesce a dedurre `T`, lo scrivi tu: `Scambia<int>(ref a, ref b)`.

```csharp
int a = 1, b = 2;
Scambia(ref a, ref b);
string x = "Anna", y = "Marco";
Scambia(ref x, ref y);
Console.WriteLine($"{a} {b} {x} {y}");

static void Scambia<T>(ref T a, ref T b) => (a, b) = (b, a);
```

```uscita
2 1 Marco Anna
```

## Scrivere una classe generica {#generico-classe}
sintassi: class Scatola<T>(T valore)
cosa: Una classe con parametro di tipo conserva valori di un tipo scelto da chi la usa, senza `object` e senza conversioni.
cerca: generic class template tipo parametrico contenitore typeof costruttore primario
concetto: interfaccia.generico-tipo
livello: base
vedi: cs.generico-metodo, cs.generico-default

`typeof(T)` dà il tipo reale usato: `Scatola<int>` e `Scatola<string>` sono due tipi distinti.

```csharp
var nome = new Scatola<string>("Anna");
var eta = new Scatola<int>(34);
Console.WriteLine($"{nome.Valore} {eta.Valore}");
Console.WriteLine(nome);

class Scatola<T>(T valore)
{
    public T Valore { get; } = valore;
    public override string ToString() => $"Scatola di {typeof(T).Name}: {Valore}";
}
```

```uscita
Anna 34
Scatola di String: Anna
```

## Limitare T con new() e class {#generico-vincolo-new}
sintassi: where T : class, new()
cosa: Il vincolo `where` restringe i tipi ammessi; con `new()` il metodo può creare un `T`, con `class` accetta solo tipi riferimento.
cerca: where constraint vincolo new class costruttore senza parametri istanziare
concetto: interfaccia.vincolo
livello: medio
vedi: cs.generico-vincolo-confronto, cs.generico-vincolo-struct

I vincoli si elencano separati da virgole; `new()` va sempre per ultimo.

```csharp
var contatto = Crea<Contatto>();
Console.WriteLine($"{contatto.Nome} / {contatto.GetType().Name}");

static T Crea<T>() where T : class, new() => new T();

class Contatto
{
    public string Nome { get; set; } = "Anna Bianchi";
}
```

```uscita
Anna Bianchi / Contatto
```

## Limitare T a un’interfaccia {#generico-vincolo-confronto}
sintassi: where T : IComparable<T>
cosa: Un vincolo di interfaccia permette di chiamare i metodi dell’interfaccia su `T`, per esempio per confrontare i valori.
cerca: where IComparable CompareTo massimo minimo confronto ordinare vincolo interfaccia
concetto: interfaccia.vincolo
livello: medio
vedi: cs.generico-matematica, cs.generico-implementa-confronto

Numeri e testi implementano già `IComparable<T>`: lo stesso metodo funziona con entrambi.

```csharp
Console.WriteLine(Massimo(3, 9, 5));
Console.WriteLine(Massimo("Anna", "Marco", "Giulia"));

static T Massimo<T>(params T[] valori) where T : IComparable<T>
{
    var migliore = valori[0];
    foreach (var v in valori)
        if (v.CompareTo(migliore) > 0) migliore = v;
    return migliore;
}
```

```uscita
9
Marco
```

## Limitare T ai tipi valore {#generico-vincolo-struct}
sintassi: where T : struct
cosa: Con `struct` il metodo accetta solo tipi valore (`int`, `DateTime`…), e `T?` diventa un `Nullable<T>`.
cerca: where struct nullable tipo valore value type T? vincolo notnull
livello: avanzato
vedi: cs.generico-vincolo-new

Per tipi riferimento con `T?` serve invece il vincolo `class`.

```csharp
int[] numeri = [4, 8, 15];
Console.WriteLine(Primo(numeri, n => n > 5));
Console.WriteLine(Primo(numeri, n => n > 50)?.ToString() ?? "nessuno");

static T? Primo<T>(T[] valori, Func<T, bool> test) where T : struct
{
    foreach (var v in valori)
        if (test(v)) return v;
    return null;
}
```

```uscita
8
nessuno
```

## Conoscere il valore predefinito di T {#generico-default}
sintassi: default(T)
cosa: `default(T)` dà il valore iniziale del tipo: `0`, `false`, `null`. Con `typeof(T)` si legge il nome del tipo scelto.
cerca: default valore predefinito typeof tipo generico null zero T
livello: medio
vedi: cs.generico-classe

```csharp
Console.WriteLine(Descrivi<int>());
Console.WriteLine(Descrivi<string>());
Console.WriteLine(Descrivi<bool>());

static string Descrivi<T>() =>
    $"{typeof(T).Name}: {default(T)?.ToString() ?? "null"}";
```

```uscita
Int32: 0
String: null
Boolean: False
```

## Definire un’interfaccia {#generico-interfaccia}
sintassi: interface IForma { string Nome { get; } int Area(); }
cosa: Un’interfaccia elenca membri senza corpo; chi la implementa è obbligato a scriverli. Per convenzione il nome inizia con `I`.
cerca: interface contratto implements astrazione polimorfismo I prefisso membri
concetto: interfaccia.definisci
livello: base
vedi: cs.generico-predefinita, cs.generico-interfaccia-generica

Una variabile di tipo interfaccia può contenere qualsiasi oggetto che la implementa.

```csharp
IForma[] forme = [new Quadrato(3), new Rettangolo(2, 5)];
foreach (var f in forme)
    Console.WriteLine($"{f.Nome}: {f.Area()}");

interface IForma
{
    string Nome { get; }
    int Area();
}
class Quadrato(int lato) : IForma { public string Nome => "Quadrato"; public int Area() => lato * lato; }
class Rettangolo(int b, int h) : IForma { public string Nome => "Rettangolo"; public int Area() => b * h; }
```

```uscita
Quadrato: 9
Rettangolo: 10
```

## Implementare IComparable per ordinare {#generico-implementa-confronto}
sintassi: class Contatto : IComparable<Contatto>
cosa: Una classe implementa un’interfaccia dell’elenco dopo i due punti; con `IComparable<T>` gli array e `Sort` sanno come ordinarla.
cerca: IComparable CompareTo Array.Sort implementare interfaccia ordinamento naturale
concetto: interfaccia.implementa
livello: medio
vedi: cs.generico-vincolo-confronto, cs.generico-esplicita

```csharp
Contatto[] elenco = [new("Marco", 31), new("Anna", 28)];
Array.Sort(elenco);
Console.WriteLine(string.Join(", ", elenco.Select(c => c.Nome)));

record Contatto(string Nome, int Eta) : IComparable<Contatto>
{
    public int CompareTo(Contatto? altro) =>
        string.Compare(Nome, altro?.Nome, StringComparison.Ordinal);
}
```

```uscita
Anna, Marco
```

## Scrivere un’interfaccia generica {#generico-interfaccia-generica}
sintassi: interface IArchivio<T> { void Aggiungi(T elemento); }
cosa: Un’interfaccia può avere parametri di tipo: descrive un contratto valido per ogni tipo di dato, come `IList<T>` o `IEnumerable<T>`.
cerca: interface generic repository archivio IRepository contratto T implementazione
livello: medio
vedi: cs.generico-interfaccia, cs.generico-classe

```csharp
IArchivio<string> nomi = new ArchivioMemoria<string>();
nomi.Aggiungi("Anna");
Console.WriteLine(nomi.Conta);

interface IArchivio<T>
{
    int Conta { get; }
    void Aggiungi(T elemento);
}
class ArchivioMemoria<T> : IArchivio<T>
{
    private readonly List<T> _lista = [];
    public int Conta => _lista.Count;
    public void Aggiungi(T elemento) => _lista.Add(elemento);
}
```

```uscita
1
```

## Dare un metodo predefinito a un’interfaccia {#generico-predefinita}
sintassi: interface I { string Saluta() => "Ciao"; }
cosa: Un’interfaccia può contenere un corpo predefinito: le classi che non lo ridefiniscono lo ereditano, senza rompere il codice esistente.
cerca: default interface method implementazione predefinita C# 8 trait corpo metodo
livello: avanzato
da: C# 8
vedi: cs.generico-interfaccia, cs.generico-esplicita

Il metodo predefinito si chiama solo tramite una variabile del tipo interfaccia, non dalla classe.

```csharp
IContatto[] persone = [new Cliente("Anna"), new Collega("Marco")];
foreach (var p in persone)
    Console.WriteLine(p.Saluta());

interface IContatto
{
    string Nome { get; }
    string Saluta() => $"Ciao {Nome}";
}
class Cliente(string nome) : IContatto { public string Nome => nome; }
class Collega(string nome) : IContatto
{
    public string Nome => nome;
    public string Saluta() => $"Buongiorno {nome}";
}
```

```uscita
Ciao Anna
Buongiorno Marco
```

## Implementare un’interfaccia in modo esplicito {#generico-esplicita}
sintassi: string IStampabile.Anteprima() => …
cosa: Con il nome dell’interfaccia davanti al metodo, l’implementazione è visibile solo tramite l’interfaccia: risolve i conflitti tra membri con lo stesso nome.
cerca: explicit interface implementation conflitto nomi due interfacce stesso metodo
livello: avanzato
vedi: cs.generico-implementa-confronto

```csharp
var doc = new Documento();
IStampabile s = doc;
IEsportabile e = doc;
Console.WriteLine(s.Anteprima() + " / " + e.Anteprima());

interface IStampabile { string Anteprima(); }
interface IEsportabile { string Anteprima(); }
class Documento : IStampabile, IEsportabile
{
    string IStampabile.Anteprima() => "pagina";
    string IEsportabile.Anteprima() => "file";
}
```

```uscita
pagina / file
```

## Usare covarianza e controvarianza {#generico-varianza}
sintassi: interface I<out T> / interface I<in T>
cosa: `out` (covarianza) permette di usare un `IEnumerable<string>` dove serve `IEnumerable<object>`; `in` (controvarianza) fa il contrario, per esempio con `Action<T>`.
cerca: covariance contravariance in out varianza IEnumerable Action assegnare generici
livello: avanzato
vedi: cs.generico-interfaccia-generica

```csharp
IEnumerable<string> nomi = new List<string> { "Anna", "Marco" };
IEnumerable<object> oggetti = nomi;
Action<object> stampa = o => Console.WriteLine(o);
Action<string> stampaTesto = stampa;
stampaTesto("Giulia");
Console.WriteLine(oggetti.Count());
```

```uscita
Giulia
2
```

## Calcolare con i generici usando INumber {#generico-matematica}
sintassi: where T : INumber<T>
cosa: Con i vincoli di `System.Numerics` un metodo generico usa gli operatori (`+`, `*`) e `T.Zero` su qualunque tipo numerico.
cerca: generic math INumber static abstract operatori somma numerico T.Zero numeri
concetto: interfaccia.vincolo
livello: avanzato
da: C# 11
vedi: cs.generico-vincolo-confronto

```csharp
using System.Numerics;

Console.WriteLine(Somma([1, 2, 3]));
Console.WriteLine(Somma([1.5, 2.5]));

static T Somma<T>(IEnumerable<T> valori) where T : INumber<T>
{
    var totale = T.Zero;
    foreach (var v in valori) totale += v;
    return totale;
}
```

```uscita
6
4
```
