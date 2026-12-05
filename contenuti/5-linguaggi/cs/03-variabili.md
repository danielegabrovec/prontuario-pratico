---
argomento: variabili
titolo: Variabili, costanti e tipi
intro: Dichiarare variabili, tipi valore e riferimento, nullable, conversioni, tuple e valori predefiniti.
---

## Dichiarare una variabile {#variabile-dichiara}
sintassi: tipo nome = valore;
cosa: In C# ogni variabile ha un tipo fissato alla dichiarazione. I nomi di variabili locali si scrivono in camelCase.
cerca: int string double bool char dichiarare assegnare tipo variabile locale
concetto: variabile.dichiara
livello: base
vedi: cs.var-inferito, cs.costante

```csharp
int eta = 34;
string nome = "Anna";
char iniziale = nome[0];
bool attiva = true;
Console.WriteLine($"{nome} ({iniziale}), {eta} anni, attiva: {attiva}");
```

```uscita
Anna (A), 34 anni, attiva: True
```

## Lasciare dedurre il tipo con var {#var-inferito}
sintassi: var nome = valore;
cosa: `var` fa dedurre il tipo dal valore a destra. La variabile resta tipizzata: non è un tipo dinamico e il tipo non cambia dopo.
cerca: type inference tipo implicito deduzione var keyword
concetto: variabile.tipo-inferito
livello: base
vedi: cs.tipo-di

```csharp
var totale = 10;
var nome = "Anna";
var prezzo = 9.99m;
Console.WriteLine(totale.GetType().Name);
Console.WriteLine(nome.GetType().Name);
Console.WriteLine(prezzo.GetType().Name);
```

```uscita
Int32
String
Decimal
```

## Dichiarare una costante {#costante}
sintassi: const tipo Nome = valore;
cosa: Una `const` ha un valore noto a compile time e non cambia mai. Funziona solo con numeri, testi, booleani, `char` e `null`.
cerca: const costante immutabile valore fisso readonly magic number
concetto: variabile.costante
livello: base
vedi: cs.campo-readonly

```csharp
const int IvaPercentuale = 22;
int netto = 100;
Console.WriteLine(netto + netto * IvaPercentuale / 100);
```

```uscita
122
```

## Tipi valore e tipi riferimento {#valore-riferimento}
sintassi: int, double, struct = valore · class, string, List<T> = riferimento
cosa: Con un tipo valore l’assegnazione copia il contenuto. Con un tipo riferimento copia solo il riferimento: le due variabili puntano allo stesso oggetto.
cerca: value type reference type copia stack heap struct class assegnazione
livello: base
vedi: cs.struct-base

```csharp
int a = 1;
int b = a;
b = 99;

var elenco1 = new List<int> { 1 };
var elenco2 = elenco1;
elenco2.Add(2);

Console.WriteLine($"{a} {b}");
Console.WriteLine(elenco1.Count);
```

```uscita
1 99
2
```

## Segnalare un valore che può mancare con ? {#nullable-riferimenti}
sintassi: string? nome = null;
cosa: Con il contesto nullable (attivo di serie nei progetti nuovi) `string` non può essere `null`; `string?` sì. Il compilatore avvisa se usi un valore che potrebbe mancare.
cerca: nullable reference types null enable annotazione warning CS8600 null reference exception
concetto: variabile.nullo
livello: base
vedi: cs.controlla-nullo, cs.accesso-sicuro

```csharp
string? soprannome = null;
string nome = "Anna";
Console.WriteLine(soprannome is null);
Console.WriteLine(soprannome?.Length ?? 0);
Console.WriteLine(nome.Length);
```

```uscita
True
0
4
```

## Numeri che possono mancare con int? {#int-nullable}
sintassi: int? x = null; x.HasValue · x.Value · x.GetValueOrDefault(0)
cosa: Un tipo valore seguito da `?` può contenere anche `null`. `HasValue` dice se c’è un valore; `Value` lo legge e lancia un’eccezione se manca.
cerca: nullable int hasvalue getvaluedefault null numero opzionale Nullable<T> InvalidOperationException
concetto: variabile.nullo
livello: base
vedi: cs.controlla-nullo

```csharp
int? eta = null;
Console.WriteLine(eta.HasValue);
Console.WriteLine(eta.GetValueOrDefault(-1));
eta = 30;
Console.WriteLine(eta.Value + 1);
```

```uscita
False
-1
31
```

## Controllare se un valore manca {#controlla-nullo}
sintassi: valore is null · valore is not null
cosa: `is null` e `is not null` controllano l’assenza di valore e non possono essere ridefiniti da un operatore `==` personalizzato.
cerca: null check is null is not null verificare mancante equals NullReferenceException
concetto: variabile.controlla-nullo
livello: base
vedi: cs.nullable-riferimenti, cs.valore-riserva

```csharp
string? email = null;
if (email is null)
{
    Console.WriteLine("Email mancante");
}
if (email is not null && email.Contains('@'))
{
    Console.WriteLine("Email valida");
}
```

```uscita
Email mancante
```

## Dire al compilatore che non è null con ! {#forza-non-nullo}
sintassi: valore!
cosa: L’operatore `!` zittisce l’avviso nullable: tu garantisci che il valore non è `null`. Se ti sbagli, l’errore arriva a runtime.
cerca: null forgiving operator suppress warning CS8602 punto esclamativo
concetto: variabile.forza-non-nullo
livello: medio

Usalo solo quando sai davvero che il valore c’è, per esempio dopo un controllo che il compilatore non vede.

```csharp
var dizionario = new Dictionary<string, string> { ["citta"] = "Roma" };
string citta = dizionario.GetValueOrDefault("citta")!;
Console.WriteLine(citta.ToUpper());
```

```uscita
ROMA
```

## Convertire un testo in numero con Parse {#parse-int}
sintassi: int.Parse(testo) · double.Parse(testo, cultura)
cosa: `Parse` converte un testo e lancia `FormatException` se non è un numero valido. Per decimali indica sempre la cultura, perché il separatore cambia.
cerca: parse stringa in intero double decimal convertire testo cultura formatexception
concetto: variabile.testo-in-numero
livello: base
vedi: cs.tryparse-int

```csharp
using System.Globalization;

int quantita = int.Parse("42");
var it = CultureInfo.GetCultureInfo("it-IT");
decimal prezzo = decimal.Parse("19,90", it);
Console.WriteLine(quantita + 1);
Console.WriteLine(prezzo.ToString(CultureInfo.InvariantCulture));
```

```uscita
43
19.90
```

## Leggere un numero senza eccezioni con TryParse {#tryparse-int}
sintassi: int.TryParse(testo, out int risultato)
cosa: `TryParse` restituisce `true` o `false` e scrive il numero in `risultato`. Con input dell’utente è la scelta giusta: niente eccezioni.
cerca: tryparse out validare input numero parse sicuro bool
concetto: variabile.testo-in-numero
livello: base
vedi: cs.parse-int

```csharp
string[] ingressi = { "42", "abc", "7x" };
foreach (string testo in ingressi)
{
    if (int.TryParse(testo, out int numero))
        Console.WriteLine($"{testo} -> {numero}");
    else
        Console.WriteLine($"{testo} non è un numero");
}
```

```uscita
42 -> 42
abc non è un numero
7x non è un numero
```

## Convertire con la classe Convert {#convert}
sintassi: Convert.ToInt32(valore) · Convert.ToString(valore)
cosa: `Convert` passa da un tipo all’altro e accetta anche `null`. `ToInt32` arrotonda al pari più vicino: 2.5 diventa 2 e 3.5 diventa 4.
cerca: convert toint32 todouble tostring arrotondamento bancario conversione
concetto: variabile.converti-tipo
livello: medio
vedi: cs.cast-esplicito

```csharp
Console.WriteLine(Convert.ToInt32("15") + 1);
Console.WriteLine(Convert.ToInt32(2.5));
Console.WriteLine(Convert.ToInt32(3.5));
Console.WriteLine(Convert.ToBoolean("true"));
```

```uscita
16
2
4
True
```

## Convertire con il cast {#cast-esplicito}
sintassi: (tipo)valore
cosa: Il cast esplicito converte tra tipi numerici. Da `double` a `int` taglia la parte decimale senza arrotondare.
cerca: cast conversione esplicita troncamento double int casting parentesi
concetto: variabile.converti-tipo
livello: base
vedi: cs.convert

```csharp
double misura = 3.99;
int intero = (int)misura;
int somma = 7;
double media = (double)somma / 2;
Console.WriteLine(intero);
Console.WriteLine(media.ToString(System.Globalization.CultureInfo.InvariantCulture));
```

```uscita
3
3.5
```

## Convertire un numero in testo {#numero-in-testo}
sintassi: numero.ToString(formato, cultura)
cosa: `ToString` converte in testo e accetta un formato (`F2` = due decimali). Con `InvariantCulture` il punto decimale è sempre il punto.
cerca: tostring formato numero stringa decimali cultura invariant convertire
concetto: variabile.numero-in-testo
livello: base
vedi: cs.formato-numeri

```csharp
using System.Globalization;

int n = 42;
double x = 3.14159;
string a = n.ToString();
string b = x.ToString("F2", CultureInfo.InvariantCulture);
Console.WriteLine(a + " " + b);
```

```uscita
42 3.14
```

## Conoscere il valore predefinito di un tipo {#default}
sintassi: default · default(tipo)
cosa: `default` dà il valore iniziale del tipo: `0` per i numeri, `false` per i booleani, `null` per i riferimenti. Le variabili di classe lo ricevono da sole.
cerca: default value valore iniziale zero null tipo generico default literal
livello: medio

```csharp
int a = default;
bool b = default;
string? c = default;
DateTime d = default;
Console.WriteLine($"{a} {b} {c is null} {d.Year}");
```

```uscita
0 False True 1
```

## Raggruppare valori in una tupla {#tupla}
sintassi: (Tipo1 Nome1, Tipo2 Nome2) · (valore1, valore2)
cosa: Una tupla tiene insieme più valori senza dichiarare una classe. Puoi dare un nome a ogni elemento e leggerlo con il punto.
cerca: tuple valuetuple coppia raggruppare valori nominati elementi
concetto: variabile.tupla
livello: base
vedi: cs.destruttura-tupla

```csharp
var contatto = (Nome: "Anna", Eta: 34);
Console.WriteLine($"{contatto.Nome} ha {contatto.Eta} anni");
(string, int) coppia = ("Marco", 41);
Console.WriteLine(coppia.Item1);
```

```uscita
Anna ha 34 anni
Marco
```

## Estrarre i valori di una tupla {#destruttura-tupla}
sintassi: var (a, b) = tupla;
cosa: La destrutturazione spacchetta una tupla in variabili separate. Serve anche per scambiare due variabili senza una temporanea.
cerca: deconstruct destrutturazione scambiare swap tupla variabili
concetto: variabile.destruttura
livello: base

```csharp
var (nome, eta) = ("Giulia", 27);
Console.WriteLine($"{nome} {eta}");

int x = 1, y = 2;
(x, y) = (y, x);
Console.WriteLine($"{x} {y}");
```

```uscita
Giulia 27
2 1
```

## Conoscere il tipo di un valore {#tipo-di}
sintassi: valore.GetType() · typeof(Tipo) · valore is Tipo
cosa: `GetType()` dà il tipo reale a runtime, `typeof` quello scritto nel codice. Con `is` controlli se un valore è di un certo tipo.
cerca: typeof gettype reflection tipo runtime name fullname type
concetto: variabile.tipo-di
livello: base

```csharp
object valore = 3.5;
Console.WriteLine(valore.GetType().Name);
Console.WriteLine(typeof(int).FullName);
Console.WriteLine(valore is double);
```

```uscita
Double
System.Int32
True
```

## Scrivere numeri e caratteri letterali {#letterali}
sintassi: 1_000 · 0xFF · 0b1010 · 3.5f · 2.5m · 10L · 'a'
cosa: I suffissi scelgono il tipo (`f` float, `m` decimal, `L` long). Il trattino basso separa le cifre, `0x` indica l’esadecimale e `0b` il binario.
cerca: literal suffisso esadecimale binario separatore cifre float decimal long
livello: base

```csharp
int milione = 1_000_000;
int esa = 0xFF;
int bin = 0b1010;
long grande = 10_000_000_000L;
Console.WriteLine($"{milione} {esa} {bin} {grande}");
```

```uscita
1000000 255 10 10000000000
```

## Usare un tipo dinamico {#dynamic}
sintassi: dynamic nome = valore;
cosa: Con `dynamic` i controlli dei tipi passano da compile time a runtime: un membro inesistente dà errore solo all’esecuzione. Evitalo se puoi usare un tipo vero.
cerca: dynamic binder runtime late binding expando tipo dinamico
livello: avanzato
vedi: cs.var-inferito

La direttiva `#:property` serve solo nelle app a file singolo, dove l’analisi per la compilazione nativa segnalerebbe `dynamic`.

```csharp
#:property PublishAot=false
dynamic valore = 5;
Console.WriteLine(valore + 1);
valore = "ciao";
Console.WriteLine(valore.Length);
```

```uscita
6
4
```

## Intercettare l’overflow con checked {#checked}
sintassi: checked(espressione) · unchecked(espressione)
cosa: Di serie un `int` che supera il massimo riparte dal minimo senza avvisare. `checked` lancia invece `OverflowException`.
cerca: overflow integer wrap around overflowexception aritmetica sicura
livello: avanzato

```csharp
int grande = int.MaxValue;
Console.WriteLine(unchecked(grande + 1));
try
{
    Console.WriteLine(checked(grande + 1));
}
catch (OverflowException)
{
    Console.WriteLine("overflow");
}
```

```uscita
-2147483648
overflow
```
