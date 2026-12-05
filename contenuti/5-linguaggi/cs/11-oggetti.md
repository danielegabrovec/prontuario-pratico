---
argomento: oggetti
titolo: Classi, record, struct ed enum
intro: Definire classi e proprietà, costruttori, ereditarietà, record, struct ed enumerazioni.
---

## Definire una classe {#classe-crea}
sintassi: class Nome { public tipo Proprieta { get; set; } }
cosa: Una classe raggruppa dati (proprietà) e comportamento (metodi). Si crea un oggetto con `new`. Nelle istruzioni di primo livello la classe va dopo le istruzioni.
cerca: class classe oggetto istanza new definire tipo proprietà automatiche
concetto: oggetto.classe
livello: base
vedi: cs.tipi-dopo-istruzioni, cs.inizializzatore-oggetto

```csharp
var anna = new Contatto();
anna.Nome = "Anna";
anna.Citta = "Roma";
Console.WriteLine($"{anna.Nome} abita a {anna.Citta}");

class Contatto
{
    public string Nome { get; set; } = "";
    public string Citta { get; set; } = "";
}
```

```uscita
Anna abita a Roma
```

## Creare un oggetto già inizializzato {#inizializzatore-oggetto}
sintassi: new Tipo { Proprieta = valore, … }
cosa: L’inizializzatore assegna le proprietà subito dopo la creazione, senza scrivere un costruttore. Sono ammessi solo membri pubblici e modificabili.
cerca: object initializer inizializzatore new graffe proprietà creare oggetto istanza
concetto: oggetto.crea
livello: base

```csharp
var marco = new Contatto { Nome = "Marco", Citta = "Milano" };
Console.WriteLine(marco.Nome);
Console.WriteLine(marco.Citta);

class Contatto
{
    public string Nome { get; set; } = "";
    public string Citta { get; set; } = "";
}
```

```uscita
Marco
Milano
```

## Controllare una proprietà con get e set {#proprieta-validata}
sintassi: public tipo Nome { get => campo; set => campo = valore; }
cosa: Con `get` e `set` espliciti puoi validare o trasformare il valore. Dentro `set` la parola `value` è il valore assegnato.
cerca: getter setter proprietà campo privato validazione backing field value
concetto: oggetto.proprieta
livello: base
vedi: cs.proprieta-field

```csharp
var prova = new Voto();
prova.Valore = 12;
Console.WriteLine(prova.Valore);

class Voto
{
    private int _valore;
    public int Valore
    {
        get => _valore;
        set => _valore = Math.Clamp(value, 0, 10);
    }
}
```

```uscita
10
```

## Scrivere una proprietà senza campo con field {#proprieta-field}
sintassi: public tipo Nome { get; set => field = valore; }
cosa: Dal C# 14 la parola `field` rappresenta il campo nascosto della proprietà. Non serve dichiarare un campo privato per aggiungere logica al `set`.
cerca: field keyword backing field proprietà semi automatica csharp 14 trim
livello: avanzato
da: C# 14
vedi: cs.proprieta-validata

```csharp
var c = new Contatto { Nome = "  Anna  " };
Console.WriteLine($"[{c.Nome}]");

class Contatto
{
    public string Nome { get; set => field = value.Trim(); } = "";
}
```

```uscita
[Anna]
```

## Calcolare una proprietà dagli altri campi {#proprieta-calcolata}
sintassi: public tipo Nome => espressione;
cosa: Una proprietà con solo `=>` non ha campo: si ricalcola a ogni lettura. È utile per valori derivati come il nome completo.
cerca: proprietà calcolata expression bodied sola lettura derivata nome completo getter
livello: base

```csharp
var c = new Contatto { Nome = "Anna", Cognome = "Bianchi" };
Console.WriteLine(c.NomeCompleto);

class Contatto
{
    public string Nome { get; set; } = "";
    public string Cognome { get; set; } = "";
    public string NomeCompleto => $"{Nome} {Cognome}";
}
```

```uscita
Anna Bianchi
```

## Scrivere un costruttore {#costruttore}
sintassi: public Nome(tipo parametro) { … }
cosa: Il costruttore ha il nome della classe e nessun tipo di ritorno. Serve a obbligare chi crea l’oggetto a fornire i dati necessari.
cerca: constructor costruttore new inizializzare parametri this classe
concetto: oggetto.costruttore
livello: base
vedi: cs.costruttore-primario

```csharp
var anna = new Contatto("Anna", "Bianchi");
Console.WriteLine(anna.Nome);

class Contatto
{
    public string Nome { get; }
    public string Cognome { get; }

    public Contatto(string nome, string cognome)
    {
        Nome = nome;
        Cognome = cognome;
    }
}
```

```uscita
Anna
```

## Usare il costruttore primario {#costruttore-primario}
sintassi: class Nome(tipo parametro, tipo altro) { … }
cosa: I parametri scritti dopo il nome della classe sono visibili in tutta la classe. Nelle classi non diventano proprietà: se servono pubblici, assegnali a una proprietà.
cerca: primary constructor costruttore primario parametri classe csharp 12 breve
concetto: oggetto.costruttore
livello: medio
da: C# 12
vedi: cs.record-base

```csharp
var anna = new Contatto("Anna", "Bianchi");
Console.WriteLine(anna.NomeCompleto());

class Contatto(string nome, string cognome)
{
    public string NomeCompleto() => $"{nome} {cognome}";
}
```

```uscita
Anna Bianchi
```

## Impostare una proprietà solo alla creazione {#proprieta-init}
sintassi: public tipo Nome { get; init; }
cosa: Una proprietà `init` si può assegnare solo nel costruttore o nell’inizializzatore. Dopo la creazione l’oggetto resta invariato.
cerca: init only immutabile sola lettura proprietà non modificabile immutable init accessor
concetto: oggetto.sola-lettura
livello: medio
da: C# 9
vedi: cs.campo-readonly, cs.required

```csharp
var c = new Contatto { Nome = "Anna" };
Console.WriteLine(c.Nome);

class Contatto
{
    public string Nome { get; init; } = "";
}
```

```uscita
Anna
```

## Rendere obbligatoria una proprietà {#required}
sintassi: public required tipo Nome { get; init; }
cosa: Una proprietà `required` va assegnata da chi crea l’oggetto, altrimenti il compilatore dà errore (CS9035). Evita oggetti a metà.
cerca: required obbligatorio proprietà csharp 11 inizializzazione errore CS9035
livello: medio
da: C# 11

```csharp
var c = new Contatto { Nome = "Anna", Email = "anna@example.com" };
Console.WriteLine(c.Email);

class Contatto
{
    public required string Nome { get; init; }
    public required string Email { get; init; }
}
```

```uscita
anna@example.com
```

## Dichiarare un campo che non si può riassegnare {#campo-readonly}
sintassi: public readonly tipo campo;
cosa: Un campo `readonly` si assegna solo alla dichiarazione o nel costruttore. Rispetto a `const` può avere un valore calcolato a runtime.
cerca: readonly campo costante runtime immutabile sola lettura campo di classe
concetto: oggetto.sola-lettura
livello: base
vedi: cs.costante

```csharp
var conto = new Conto(100m);
Console.WriteLine(conto.SaldoIniziale);

class Conto(decimal saldo)
{
    public readonly decimal SaldoIniziale = saldo;
}
```

```uscita
100
```

## Aggiungere un metodo a una classe {#metodo-oggetto}
sintassi: public tipo Nome(parametri) { … }
cosa: Un metodo lavora sui dati dell’oggetto. Con `private set` la proprietà si legge dall’esterno ma si cambia solo dai metodi della classe.
cerca: metodo classe istanza private set incapsulamento comportamento
concetto: oggetto.metodo
livello: base

```csharp
var contatore = new Contatore();
contatore.Incrementa();
contatore.Incrementa();
Console.WriteLine(contatore.Valore);

class Contatore
{
    public int Valore { get; private set; }
    public void Incrementa() => Valore++;
}
```

```uscita
2
```

## Definire metodi e campi statici {#membro-statico}
sintassi: public static tipo Nome · NomeClasse.Nome
cosa: Un membro `static` appartiene alla classe, non alle singole istanze: si usa con il nome della classe. Un campo statico è condiviso da tutti gli oggetti.
cerca: static metodo statico campo condiviso contatore istanze classe statica
concetto: oggetto.metodo-statico
livello: base

```csharp
_ = new Contatto();
_ = new Contatto();
Console.WriteLine(Contatto.Creati);
Console.WriteLine(Contatto.Valida("Anna"));

class Contatto
{
    public static int Creati { get; private set; }
    public Contatto() => Creati++;
    public static bool Valida(string nome) => nome.Length > 1;
}
```

```uscita
2
True
```

## Nascondere i dati con un campo privato {#campo-privato}
sintassi: private tipo _campo;
cosa: I membri `private` si vedono solo dentro la classe. Per convenzione i campi privati iniziano con il trattino basso. Gli altri accedono solo con metodi e proprietà pubblici.
cerca: private incapsulamento nascondere campo underscore accessibilità public protected internal
concetto: oggetto.privato
livello: base

```csharp
var conto = new Conto();
conto.Preleva(30);
Console.WriteLine(conto.Saldo);

class Conto
{
    private decimal _saldo = 100;
    public decimal Saldo => _saldo;

    public void Preleva(decimal importo)
    {
        if (importo > _saldo) throw new InvalidOperationException("Saldo insufficiente");
        _saldo -= importo;
    }
}
```

```uscita
70
```

## Estendere una classe {#eredita}
sintassi: class Figlia : Madre { … }
cosa: La classe figlia riceve membri e comportamento della base. C# ammette una sola classe base, ma una classe può implementare più interfacce.
cerca: inheritance ereditarietà extends classe base derivata sottoclasse
concetto: oggetto.eredita
livello: base
vedi: cs.override

```csharp
var cane = new Cane { Nome = "Rex" };
cane.Presentati();
Console.WriteLine(cane.Verso());

class Animale
{
    public string Nome { get; set; } = "";
    public void Presentati() => Console.WriteLine($"Sono {Nome}");
}

class Cane : Animale
{
    public string Verso() => "Bau";
}
```

```uscita
Sono Rex
Bau
```

## Ridefinire un metodo ereditato {#override}
sintassi: base: public virtual tipo Metodo() · figlia: public override tipo Metodo()
cosa: Il metodo della base deve essere `virtual` e quello della figlia `override`. La chiamata usa il tipo reale dell’oggetto, anche se la variabile ha il tipo base.
cerca: virtual override polimorfismo ridefinire sovrascrivere metodo base polymorphism
concetto: oggetto.sovrascrivi
livello: base

```csharp
Animale[] animali = { new Cane(), new Gatto() };
foreach (Animale animale in animali)
{
    Console.WriteLine(animale.Verso());
}

class Animale { public virtual string Verso() => "..."; }
class Cane : Animale { public override string Verso() => "Bau"; }
class Gatto : Animale { public override string Verso() => "Miao"; }
```

```uscita
Bau
Miao
```

## Definire una classe astratta {#abstract}
sintassi: abstract class Nome { public abstract tipo Metodo(); }
cosa: Una classe `abstract` non si può istanziare: fa da modello per le classi figlie, che devono implementare i membri `abstract`.
cerca: abstract classe astratta metodo astratto modello base implementare obbligo
livello: medio

```csharp
Forma forma = new Quadrato(3);
Console.WriteLine(forma.Area());

abstract class Forma
{
    public abstract double Area();
}

class Quadrato(double lato) : Forma
{
    public override double Area() => lato * lato;
}
```

```uscita
9
```

## Rappresentare un oggetto come testo {#to-string}
sintassi: public override string ToString() => …;
cosa: `Console.WriteLine` e l’interpolazione chiamano `ToString()`. Di serie stampa il nome del tipo: ridefiniscilo per mostrare i dati utili.
cerca: tostring stampa oggetto rappresentazione testo override debug display
concetto: oggetto.testo
livello: base

```csharp
var c = new Contatto("Anna", "Roma");
Console.WriteLine(c);
Console.WriteLine($"Contatto: {c}");

class Contatto(string nome, string citta)
{
    public override string ToString() => $"{nome} ({citta})";
}
```

```uscita
Anna (Roma)
Contatto: Anna (Roma)
```

## Definire quando due oggetti sono uguali {#uguaglianza}
sintassi: public override bool Equals(object? altro) · public override int GetHashCode()
cosa: Per le classi `==` confronta i riferimenti. Ridefinisci `Equals` per confrontare il contenuto e `GetHashCode` in modo coerente, per liste e dizionari.
cerca: equals gethashcode uguaglianza confronto oggetti riferimento contenuto hashcode combine
concetto: oggetto.uguaglianza
livello: medio
vedi: cs.record-base

```csharp
var a = new Punto(1, 2);
var b = new Punto(1, 2);
Console.WriteLine(a == b);
Console.WriteLine(a.Equals(b));

class Punto(int x, int y)
{
    public override bool Equals(object? altro) => altro is Punto p && p.X == X && p.Y == Y;
    public override int GetHashCode() => HashCode.Combine(X, Y);
    public int X { get; } = x;
    public int Y { get; } = y;
}
```

```uscita
False
True
```

## Definire una struttura dati con record {#record-base}
sintassi: record Nome(tipo Proprieta, tipo Altra);
cosa: Un `record` crea proprietà `init`, un costruttore, `ToString` leggibile e uguaglianza per valore: due record con gli stessi dati sono uguali.
cerca: record dto struttura dati immutabile uguaglianza per valore positional record class
concetto: oggetto.struttura-dati
livello: base
da: C# 9

```csharp
var a = new Persona("Anna", 34);
var b = new Persona("Anna", 34);
Console.WriteLine(a == b);
Console.WriteLine(a);

record Persona(string Nome, int Eta);
```

```uscita
True
Persona { Nome = Anna, Eta = 34 }
```

## Copiare un record cambiando qualche campo {#record-with}
sintassi: copia = originale with { Proprieta = valore }
cosa: L’espressione `with` crea una copia del record con le proprietà indicate modificate. L’originale non cambia.
cerca: with expression copia record modificare immutabile clone non distruttivo
concetto: oggetto.copia
livello: base

```csharp
var a = new Persona("Anna", 34);
var b = a with { Eta = 35 };
Console.WriteLine(a.Eta);
Console.WriteLine(b);

record Persona(string Nome, int Eta);
```

```uscita
34
Persona { Nome = Anna, Eta = 35 }
```

## Copiare un oggetto in profondità {#copia-profonda}
sintassi: a with { Lista = new List<T>(a.Lista) }
cosa: `with` e `MemberwiseClone` copiano solo il livello superiore: liste e oggetti interni restano condivisi. Per una copia profonda ricrea a mano le collezioni.
cerca: deep copy copia profonda clone superficiale shallow condivisi lista annidata
concetto: oggetto.copia-profonda
livello: medio

```csharp
var a = new Rubrica("Famiglia", new List<string> { "Anna" });
var superficiale = a with { };
var profonda = a with { Nomi = new List<string>(a.Nomi) };
a.Nomi.Add("Marco");
Console.WriteLine(superficiale.Nomi.Count);
Console.WriteLine(profonda.Nomi.Count);

record Rubrica(string Gruppo, List<string> Nomi);
```

```uscita
2
1
```

## Definire una struct {#struct-base}
sintassi: struct Nome { … }
cosa: Una `struct` è un tipo valore: l’assegnazione ne copia il contenuto. Va bene per piccoli dati come punti e coordinate; per oggetti grandi usa una classe.
cerca: struct tipo valore copia stack coordinate readonly struct piccoli dati
livello: medio
vedi: cs.valore-riferimento

```csharp
var a = new Punto(1, 2);
var b = a;
b.X = 99;
Console.WriteLine(a.X);
Console.WriteLine(b.X);

struct Punto(int x, int y)
{
    public int X { get; set; } = x;
    public int Y { get; set; } = y;
}
```

```uscita
1
99
```

## Definire un elenco di valori fissi con enum {#enum-base}
sintassi: enum Nome { Valore1, Valore2 }
cosa: Un `enum` dà un nome a una serie di costanti intere, che partono da 0 se non indichi altro. Con `Enum.TryParse` converti un testo senza eccezioni.
cerca: enum enumerazione costanti valori fissi parse stati giorni elenco
concetto: variabile.enumerazione
livello: base

```csharp
Giorno oggi = Giorno.Mercoledi;
Console.WriteLine(oggi);
Console.WriteLine((int)oggi);
Console.WriteLine(Enum.Parse<Giorno>("Venerdi"));
Console.WriteLine(Enum.TryParse("xyz", out Giorno g));

enum Giorno { Lunedi = 1, Martedi, Mercoledi, Giovedi, Venerdi }
```

```uscita
Mercoledi
3
Venerdi
False
```

## Aggiungere un metodo a un tipo esistente {#metodo-estensione}
sintassi: public static tipo Metodo(this Tipo valore, …)
cosa: Un metodo di estensione si scrive in una classe statica con `this` sul primo parametro e si chiama come se appartenesse al tipo. È così che funziona LINQ.
cerca: extension method estensione this static classe statica linq aggiungere metodi
concetto: oggetto.estensione
livello: medio

```csharp
Console.WriteLine("ciao mondo bello".ContaParole());

static class TestoEstensioni
{
    public static int ContaParole(this string testo) =>
        testo.Split(' ', StringSplitOptions.RemoveEmptyEntries).Length;
}
```

```uscita
3
```
