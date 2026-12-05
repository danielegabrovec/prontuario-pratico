---
argomento: record-pattern
titolo: Record e pattern matching
intro: Uguaglianza per valore, decostruzione, record struct, ereditarietà, e pattern posizionali, annidati, di lista e a fasce.
---

## Confrontare i record per valore {#record-valore}
sintassi: a == b · ReferenceEquals(a, b)
cosa: Due record con gli stessi valori sono uguali anche se sono oggetti diversi; per questo funzionano come chiavi di `HashSet` e `Dictionary`.
cerca: record uguaglianza valore Equals GetHashCode HashSet chiave dizionario ReferenceEquals confronto
concetto: oggetto.uguaglianza
livello: base
vedi: cs.record-struct, cs.record-with-annidato

`ReferenceEquals` invece confronta l’identità dell’oggetto: restituisce `false` per due record distinti.

```csharp
var a = new Contatto("Anna", "Roma");
var b = new Contatto("Anna", "Roma");
Console.WriteLine(a == b);
Console.WriteLine(ReferenceEquals(a, b));
var presenti = new HashSet<Contatto> { a };
Console.WriteLine(presenti.Contains(b));

record Contatto(string Nome, string Citta);
```

```uscita
True
False
True
```

## Decostruire un record in variabili {#record-decostruzione}
sintassi: var (a, b) = oggetto;
cosa: I record posizionali hanno già un metodo `Deconstruct`; per le classi lo scrivi tu, con parametri `out`, e la sintassi funziona allo stesso modo.
cerca: Deconstruct decostruzione destrutturare record tupla var (a, b) estrarre proprietà
concetto: variabile.destruttura
livello: medio
vedi: cs.pattern-posizionale

```csharp
var anna = new Contatto("Anna", "Roma");
var (nome, citta) = anna;
Console.WriteLine($"{nome} abita a {citta}");
var (x, y) = new Punto(3, 4);
Console.WriteLine(x + y);

record Contatto(string Nome, string Citta);
class Punto(int ascissa, int ordinata)
{
    public void Deconstruct(out int x, out int y) => (x, y) = (ascissa, ordinata);
}
```

```uscita
Anna abita a Roma
7
```

## Usare un record struct {#record-struct}
sintassi: readonly record struct Punto(int X, int Y);
cosa: `record struct` è un tipo valore con uguaglianza, `ToString` e `with` dei record; con `readonly` le proprietà diventano immutabili.
cerca: readonly struct tipo valore immutabile Punto with C# 10
concetto: oggetto.struttura-dati
livello: medio
da: C# 10
vedi: cs.record-valore

Senza `readonly` le proprietà dei `record struct` posizionali restano modificabili.

```csharp
var a = new Punto(1, 2);
var b = a with { X = 5 };
Console.WriteLine($"{a} {b}");
Console.WriteLine(a == new Punto(1, 2));

readonly record struct Punto(int X, int Y);
```

```uscita
Punto { X = 1, Y = 2 } Punto { X = 5, Y = 2 }
True
```

## Validare i dati di un record {#record-valida}
sintassi: public string Campo { get; init; } = Campo …
cosa: Dichiarando a mano la proprietà con lo stesso nome del parametro, l’inizializzatore può controllare il valore e lanciare un’eccezione.
cerca: record validazione init parametro posizionale proprietà esplicita controllare valore costruttore
livello: avanzato
vedi: cs.record-ereditarieta

L’inizializzatore usa il parametro del costruttore (a destra) per riempire la proprietà (a sinistra).

```csharp
try { _ = new Contatto("Anna", "anna.example.com"); }
catch (ArgumentException e) { Console.WriteLine(e.Message); }
var valido = new Contatto("Anna", "anna@example.com");
Console.WriteLine(valido.Email);

record Contatto(string Nome, string Email)
{
    public string Email { get; init; } = Email.Contains('@') ? Email : throw new ArgumentException("email non valida");
}
```

```uscita
email non valida
anna@example.com
```

## Derivare un record da un altro {#record-ereditarieta}
sintassi: record Derivato(…) : Base(…);
cosa: Un record può estendere un altro record; `with` e `ToString` lavorano sul tipo reale, anche quando la variabile ha il tipo della base.
cerca: record ereditarietà derivare base Derivato with tipo reale polimorfismo record class
livello: avanzato
vedi: cs.record-with-annidato

```csharp
Persona p = new Cliente("Anna", "C-17");
var copia = p with { Nome = "Anna Maria" };
Console.WriteLine(copia);
Console.WriteLine(copia is Cliente);

record Persona(string Nome);
record Cliente(string Nome, string Codice) : Persona(Nome);
```

```uscita
Cliente { Nome = Anna Maria, Codice = C-17 }
True
```

## Modificare un record annidato con with {#record-with-annidato}
sintassi: a with { Interno = a.Interno with { Campo = valore } }
cosa: `with` copia solo il livello superiore: per cambiare un campo di un record interno si annida un secondo `with`, senza toccare gli originali.
cerca: with annidato nested record immutabile copia modificare campo interno aggiornamento immutabile
concetto: oggetto.copia
livello: medio
vedi: cs.record-valore

```csharp
var anna = new Contatto("Anna", new Indirizzo("Roma", "00100"));
var trasloco = anna with { Indirizzo = anna.Indirizzo with { Citta = "Torino" } };
Console.WriteLine(anna.Indirizzo.Citta);
Console.WriteLine(trasloco.Indirizzo.Citta);

record Indirizzo(string Citta, string Cap);
record Contatto(string Nome, Indirizzo Indirizzo);
```

```uscita
Roma
Torino
```

## Controllare i valori con un pattern posizionale {#pattern-posizionale}
sintassi: oggetto switch { (valore, var nome) => … }
cosa: Il pattern posizionale usa `Deconstruct`: confronta i valori per posizione e con `var` li cattura in una variabile.
cerca: positional pattern posizionale Deconstruct switch record var scarto pattern matching
concetto: condizione.pattern-matching
livello: medio
vedi: cs.record-decostruzione, cs.pattern-cattura

```csharp
Contatto[] contatti = [new("Anna", "Roma"), new("Marco", "Milano")];
foreach (var c in contatti)
{
    string testo = c switch
    {
        ("Anna", var citta) => $"Anna vive a {citta}",
        (_, "Milano") => "un milanese",
        _ => "altro",
    };
    Console.WriteLine(testo);
}

record Contatto(string Nome, string Citta);
```

```uscita
Anna vive a Roma
un milanese
```

## Controllare le proprietà annidate {#pattern-proprieta-annidata}
sintassi: oggetto is { Interno.Campo: valore }
cosa: Il pattern di proprietà esteso usa il punto per scendere nei livelli interni, senza annidare parentesi graffe.
cerca: extended property pattern proprietà annidata punto is C# 10 oggetto interno controllo
livello: medio
da: C# 10
vedi: cs.pattern-cattura

```csharp
var anna = new Contatto("Anna", new Indirizzo("Roma"));
if (anna is { Indirizzo.Citta: "Roma" })
    Console.WriteLine("romana");
Console.WriteLine(anna is { Indirizzo.Citta.Length: > 3 });

record Indirizzo(string Citta);
record Contatto(string Nome, Indirizzo Indirizzo);
```

```uscita
romana
True
```

## Riconoscere liste con i pattern di lista {#pattern-lista}
sintassi: [primo, .., ultimo] · [] · [var solo]
cosa: I pattern di lista confrontano lunghezza ed elementi di array e liste; `..` sta per «qualsiasi numero di elementi».
cerca: list pattern slice array primo ultimo vuoto C# 11 switch
concetto: condizione.pattern-matching
livello: avanzato
da: C# 11
vedi: cs.switch-espressione, cs.pattern-cattura

```csharp
int[][] casi = [[1, 2, 3], [1], [], [5, 6, 7, 8]];
foreach (var caso in casi)
{
    string descrizione = caso switch
    {
        [] => "vuota",
        [var solo] => $"uno: {solo}",
        [var primo, .., var ultimo] => $"da {primo} a {ultimo}",
    };
    Console.WriteLine(descrizione);
}
```

```uscita
da 1 a 3
uno: 1
vuota
da 5 a 8
```

## Catturare un valore dentro un pattern {#pattern-cattura}
sintassi: oggetto is { Proprieta: var nome and > 0 }
cosa: `var` dentro un pattern assegna il valore trovato a una variabile, utilizzabile subito dopo; si combina con `and` per aggiungere condizioni.
cerca: var pattern cattura variabile is Length and null vuoto assegnare valore pattern
livello: avanzato
vedi: cs.pattern-negato

```csharp
string?[] valori = ["Anna", null, "Giulia", ""];
foreach (var v in valori)
{
    if (v is { Length: var n and > 0 })
        Console.WriteLine($"{v} ha {n} lettere");
    else if (v is null)
        Console.WriteLine("mancante");
    else
        Console.WriteLine("vuoto");
}
```

```uscita
Anna ha 4 lettere
mancante
Giulia ha 6 lettere
vuoto
```

## Uscire subito con is not {#pattern-negato}
sintassi: if (valore is not Tipo nome) return;
cosa: Con `is not` il controllo di tipo diventa una clausola di guardia: dopo l’`if` la variabile `nome` è assegnata e usabile.
cerca: is not pattern negato guardia early return tipo variabile
livello: medio
da: C# 9
vedi: cs.pattern-cattura

```csharp
Console.WriteLine(Lunghezza("Anna"));
Console.WriteLine(Lunghezza(42));

static int Lunghezza(object valore)
{
    if (valore is not string testo) return -1;
    return testo.Length;
}
```

```uscita
4
-1
```
