---
argomento: funzioni
titolo: Metodi e funzioni
intro: Definire metodi, parametri speciali, lambda, funzioni locali e funzioni passate come valori.
---

## Definire un metodo {#funzione-definisci}
sintassi: static tipoRisultato Nome(tipo parametro) { return valore; }
cosa: Nelle istruzioni di primo livello un metodo si scrive dopo le istruzioni ed è una funzione locale. Con una sola espressione puoi usare la forma `=>`.
cerca: metodo funzione return static void espressione corpo expression bodied
concetto: funzione.definisci
livello: base

```csharp
Console.WriteLine(Somma(3, 4));
Console.WriteLine(Saluta("Anna"));

static int Somma(int a, int b)
{
    return a + b;
}

static string Saluta(string nome) => $"Ciao, {nome}!";
```

```uscita
7
Ciao, Anna!
```

## Dare un valore predefinito a un parametro {#parametri-predefiniti}
sintassi: Tipo Metodo(tipo p, tipo opzionale = valore)
cosa: Un parametro con valore predefinito si può omettere. I parametri opzionali vanno sempre dopo quelli obbligatori.
cerca: optional parameters parametro opzionale default valore predefinito omettere
concetto: funzione.parametri-predefiniti
livello: base

```csharp
Console.WriteLine(Saluta("Anna"));
Console.WriteLine(Saluta("Marco", "Buongiorno"));

static string Saluta(string nome, string saluto = "Ciao") => $"{saluto}, {nome}!";
```

```uscita
Ciao, Anna!
Buongiorno, Marco!
```

## Passare i parametri per nome {#argomenti-nominati}
sintassi: Metodo(nomeParametro: valore)
cosa: Con gli argomenti nominati l’ordine non conta e la chiamata si legge meglio. Si combinano bene con i parametri opzionali.
cerca: named arguments argomenti nominati ordine parametri due punti chiarezza
concetto: funzione.parametri-nominati
livello: base

```csharp
Console.WriteLine(Prezzo(sconto: 10, importo: 200));

static decimal Prezzo(decimal importo, decimal sconto = 0)
{
    return importo - importo * sconto / 100;
}
```

```uscita
180
```

## Accettare un numero variabile di argomenti {#params}
sintassi: Metodo(params tipo[] valori)
cosa: Con `params` il chiamante passa quanti valori vuole, separati da virgole, oppure un array. Dentro il metodo `valori` è un array.
cerca: params variadic numero variabile argomenti array varargs
concetto: funzione.parametri-variabili
livello: base

```csharp
Console.WriteLine(Somma(1, 2, 3));
Console.WriteLine(Somma());

static int Somma(params int[] numeri) => numeri.Sum();
```

```uscita
6
0
```

## Restituire più valori con una tupla {#restituisci-tupla}
sintassi: (tipo Nome1, tipo Nome2) Metodo() { return (a, b); }
cosa: Una tupla permette di restituire più valori senza classi apposite. Il chiamante può leggerli per nome o destrutturarli in variabili.
cerca: return multiple values tupla più valori restituire destrutturare
concetto: funzione.restituisci-piu
livello: base
vedi: cs.tupla

```csharp
var (minimo, massimo) = MinMax(new[] { 4, 9, 2, 7 });
Console.WriteLine($"{minimo} {massimo}");

static (int Minimo, int Massimo) MinMax(int[] valori)
{
    return (valori.Min(), valori.Max());
}
```

```uscita
2 9
```

## Restituire valori con out {#parametro-out}
sintassi: bool Metodo(tipo a, out tipo risultato)
cosa: Un parametro `out` è un’uscita: il metodo deve assegnarlo prima di terminare. È lo schema di `TryParse`: restituisce `bool` e scrive il risultato in `out`.
cerca: out parameter parametro di uscita try pattern restituire più risultati
livello: medio
vedi: cs.tryparse-int

```csharp
if (Dividi(10, 3, out int quoziente, out int resto))
{
    Console.WriteLine($"{quoziente} resto {resto}");
}

static bool Dividi(int a, int b, out int quoziente, out int resto)
{
    quoziente = b == 0 ? 0 : a / b;
    resto = b == 0 ? 0 : a % b;
    return b != 0;
}
```

```uscita
3 resto 1
```

## Modificare un argomento con ref {#parametro-ref}
sintassi: Metodo(ref tipo valore) · Metodo(ref variabile)
cosa: Con `ref` il metodo lavora sulla variabile del chiamante, non su una copia. Va scritto `ref` sia nella dichiarazione sia nella chiamata.
cerca: ref reference parametro per riferimento modificare variabile originale
livello: medio

```csharp
int contatore = 5;
Incrementa(ref contatore);
Console.WriteLine(contatore);

static void Incrementa(ref int valore) => valore++;
```

```uscita
6
```

## Passare una struct grande senza copiarla con in {#parametro-in}
sintassi: Metodo(in Tipo valore)
cosa: `in` passa per riferimento ma in sola lettura: evita la copia di una struct grande e impedisce al metodo di cambiarla.
cerca: in parameter readonly ref struct prestazioni copia riferimento sola lettura
livello: avanzato
vedi: cs.struct-base

```csharp
var punto = new Punto(3, 4);
Console.WriteLine(Distanza(in punto));

static double Distanza(in Punto p) => Math.Sqrt(p.X * p.X + p.Y * p.Y);

readonly struct Punto(double x, double y)
{
    public double X { get; } = x;
    public double Y { get; } = y;
}
```

```uscita
5
```

## Definire più versioni dello stesso metodo {#overload}
sintassi: Metodo(int a) · Metodo(int a, int b)
cosa: Più metodi con lo stesso nome ma parametri diversi sono un overload: il compilatore sceglie in base agli argomenti. Le funzioni locali non si possono sovraccaricare: servono dentro una classe.
cerca: overload sovraccarico stesso nome parametri diversi polimorfismo firme
concetto: funzione.sovraccarico
livello: medio

```csharp
Console.WriteLine(Geometria.Area(3));
Console.WriteLine(Geometria.Area(3, 4));

static class Geometria
{
    public static int Area(int lato) => lato * lato;
    public static int Area(int larghezza, int altezza) => larghezza * altezza;
}
```

```uscita
9
12
```

## Scrivere una funzione anonima con le lambda {#lambda}
sintassi: (parametri) => espressione
cosa: Una lambda è una funzione senza nome. Con un solo parametro le parentesi sono facoltative; il corpo può essere un’espressione o un blocco tra graffe.
cerca: lambda anonima freccia delegate espressione lambda funzione senza nome
concetto: funzione.anonima
livello: base

```csharp
Func<int, int> quadrato = x => x * x;
Func<int, int, int> somma = (a, b) => a + b;
var saluta = (string nome) => $"Ciao, {nome}";
Console.WriteLine(quadrato(5));
Console.WriteLine(somma(2, 3));
Console.WriteLine(saluta("Anna"));
```

```uscita
25
5
Ciao, Anna
```

## Descrivere una funzione con Func e Action {#func-action}
sintassi: Func<parametri…, risultato> · Action<parametri…> · Predicate<T>
cosa: `Func` ha un risultato (l’ultimo tipo generico), `Action` non restituisce niente, `Predicate<T>` restituisce `bool`. Servono per salvare una funzione in una variabile.
cerca: func action predicate delegate tipo funzione generico variabile funzione
concetto: funzione.tipo-funzione
livello: medio

```csharp
Func<int, int, int> massimo = (a, b) => a > b ? a : b;
Action<string> stampa = testo => Console.WriteLine($"> {testo}");
Predicate<int> pari = n => n % 2 == 0;
stampa(massimo(3, 5).ToString());
stampa(pari(4).ToString());
```

```uscita
> 5
> True
```

## Passare una funzione come argomento {#passa-funzione}
sintassi: Metodo(Func<int, int> operazione)
cosa: Un parametro di tipo `Func` permette al chiamante di decidere il comportamento. È il principio di `Where`, `Select` e `Sort`.
cerca: callback funzione parametro delegate higher order func comportamento strategia
concetto: funzione.passa-funzione
livello: base
vedi: cs.func-action

```csharp
int[] numeri = { 1, 2, 3 };
Console.WriteLine(string.Join(",", Applica(numeri, n => n * 10)));
Console.WriteLine(string.Join(",", Applica(numeri, n => n + 1)));

static IEnumerable<int> Applica(int[] valori, Func<int, int> operazione)
{
    return valori.Select(operazione);
}
```

```uscita
10,20,30
2,3,4
```

## Scrivere una funzione dentro un’altra {#funzione-locale}
sintassi: tipo Esterna() { … tipo Interna() { … } }
cosa: Una funzione locale è visibile solo nel metodo che la contiene e può leggere le sue variabili. Si può scrivere anche dopo il `return` che la usa.
cerca: local function funzione annidata interna helper privata metodo dentro metodo
livello: medio

```csharp
Console.WriteLine(Fattura(100m, 3));

static decimal Fattura(decimal prezzo, int quantita)
{
    return Totale() * 122 / 100;

    decimal Totale() => prezzo * quantita;
}
```

```uscita
366
```

## Scrivere una funzione ricorsiva {#ricorsione}
sintassi: tipo Metodo(n) => condizioneBase ? valore : Metodo(n - 1)
cosa: Una funzione ricorsiva richiama se stessa. Servono sempre un caso base che termina e un passo che ci si avvicina, altrimenti c’è `StackOverflow`.
cerca: ricorsione ricorsiva fattoriale recursion caso base stack overflow
concetto: funzione.ricorsione
livello: base

```csharp
Console.WriteLine(Fattoriale(5));

static long Fattoriale(int n) => n <= 1 ? 1 : n * Fattoriale(n - 1);
```

```uscita
120
```

## Creare una funzione che ricorda dei valori {#chiusura}
sintassi: return () => ++variabileLocale;
cosa: Una lambda può leggere e modificare le variabili del metodo che la crea, anche dopo che il metodo è terminato. Si chiama chiusura (closure).
cerca: closure chiusura cattura variabile contatore stato privato lambda
concetto: funzione.chiusura
livello: medio

```csharp
Func<int> contatore = CreaContatore();
Console.WriteLine(contatore());
Console.WriteLine(contatore());

static Func<int> CreaContatore()
{
    int conteggio = 0;
    return () => ++conteggio;
}
```

```uscita
1
2
```

## Memorizzare i risultati di una funzione {#memoizza}
sintassi: if (!cache.TryGetValue(n, out var r)) { r = …; cache[n] = r; }
cosa: La memoizzazione salva in un dizionario i risultati già calcolati: una funzione costosa e ripetuta, come Fibonacci, diventa veloce.
cerca: memoize cache memoizzazione dizionario fibonacci prestazioni ricorsione
concetto: funzione.memoizza
livello: avanzato

```csharp
var cache = new Dictionary<int, long>();
Console.WriteLine(Fib(50));

long Fib(int n)
{
    if (n < 2) return n;
    if (cache.TryGetValue(n, out long gia)) return gia;
    return cache[n] = Fib(n - 1) + Fib(n - 2);
}
```

```uscita
12586269025
```
