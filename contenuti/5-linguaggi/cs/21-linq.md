---
argomento: linq
titolo: LINQ
intro: Operatori di System.Linq oltre ai più comuni: secondo criterio, join, query, insiemi, conteggi e calcolo parallelo.
---

## Concatenare più operatori in una pipeline {#linq-pipeline}
sintassi: raccolta.Where(…).OrderBy(…).Select(…).Take(n)
cosa: Gli operatori LINQ si concatenano: ognuno riceve la sequenza del precedente, e il calcolo avviene una sola volta quando scorri il risultato.
cerca: LINQ pipeline catena metodi fluent Where OrderBy Select Take concatenare operatori
livello: base
vedi: cs.linq-thenby, cs.linq-query

Mettere `Where` prima di `OrderBy` riduce gli elementi da ordinare.

```csharp
Contatto[] contatti = [new("Anna", "Roma", 1990), new("Marco", "Milano", 1985), new("Giulia", "Torino", 1998), new("Luca", "Milano", 1979)];
var primi = contatti.Where(c => c.Nato < 1995).OrderBy(c => c.Nato).Select(c => c.Nome).Take(2);
Console.WriteLine(string.Join(", ", primi));

record Contatto(string Nome, string Citta, int Nato);
```

```uscita
Luca, Marco
```

## Ordinare con un secondo criterio {#linq-thenby}
sintassi: raccolta.OrderBy(x => a).ThenBy(x => b)
cosa: `ThenBy` ordina gli elementi che hanno la stessa chiave del primo criterio; un secondo `OrderBy` invece rifarebbe l’ordinamento da capo.
cerca: ThenBy ThenByDescending doppio ordinamento secondo criterio ordinare più chiavi
livello: base
vedi: cs.linq-pipeline, cs.linq-ordina-testo

```csharp
Contatto[] contatti = [new("Anna", "Roma", 1990), new("Marco", "Milano", 1985), new("Giulia", "Torino", 1998), new("Luca", "Milano", 1979)];
var ordinati = contatti.OrderBy(c => c.Citta).ThenBy(c => c.Nato);
Console.WriteLine(string.Join(", ", ordinati.Select(c => c.Nome)));

record Contatto(string Nome, string Citta, int Nato);
```

```uscita
Luca, Marco, Anna, Giulia
```

## Ordinare testi ignorando le maiuscole {#linq-ordina-testo}
sintassi: raccolta.OrderBy(x => x, StringComparer.OrdinalIgnoreCase)
cosa: Con un comparatore si sceglie come confrontare i testi; `Ordinal` mette prima tutte le maiuscole, `OrdinalIgnoreCase` ignora la differenza.
cerca: StringComparer OrdinalIgnoreCase ordinare stringhe maiuscole minuscole case insensitive comparatore
livello: medio
vedi: cs.linq-thenby

Per un ordine adatto alla lingua usa `StringComparer.Create(CultureInfo.GetCultureInfo("it-IT"), true)`.

```csharp
string[] nomi = ["marco", "Anna", "giulia", "Luca"];
Console.WriteLine(string.Join(", ", nomi.OrderBy(n => n, StringComparer.Ordinal)));
Console.WriteLine(string.Join(", ", nomi.OrderBy(n => n, StringComparer.OrdinalIgnoreCase)));
```

```uscita
Anna, Luca, giulia, marco
Anna, giulia, Luca, marco
```

## Unire due raccolte con Join {#linq-join}
sintassi: a.Join(b, x => chiaveA, y => chiaveB, (x, y) => risultato)
cosa: Abbina gli elementi delle due raccolte che hanno la stessa chiave, come un `INNER JOIN` di SQL: chi non ha corrispondenza scompare.
cerca: Join inner join unire collezioni chiave abbinare tabelle chiave comune
livello: medio
vedi: cs.linq-left-join

```csharp
Contatto[] contatti = [new("Anna", "Roma", 1990), new("Marco", "Milano", 1985), new("Giulia", "Torino", 1998), new("Luca", "Milano", 1979)];
(string Citta, string Regione)[] regioni = [("Roma", "Lazio"), ("Milano", "Lombardia")];
var righe = contatti.Join(regioni, c => c.Citta, r => r.Citta, (c, r) => $"{c.Nome}: {r.Regione}");
foreach (var riga in righe)
    Console.WriteLine(riga);

record Contatto(string Nome, string Citta, int Nato);
```

```uscita
Anna: Lazio
Marco: Lombardia
Luca: Lombardia
```

## Unire tenendo gli elementi senza coppia {#linq-left-join}
sintassi: join … into gruppo from x in gruppo.DefaultIfEmpty()
cosa: Il left join si scrive con `GroupJoin` e `DefaultIfEmpty`: gli elementi senza corrispondenza restano, con il valore predefinito al posto dell’altro lato.
cerca: left join GroupJoin DefaultIfEmpty outer join senza corrispondenza into query syntax
livello: avanzato
vedi: cs.linq-join, cs.linq-query

```csharp
Contatto[] contatti = [new("Anna", "Roma", 1990), new("Marco", "Milano", 1985), new("Giulia", "Torino", 1998), new("Luca", "Milano", 1979)];
(string Citta, string Regione)[] regioni = [("Roma", "Lazio"), ("Milano", "Lombardia")];
var righe = from c in contatti
            join r in regioni on c.Citta equals r.Citta into trovate
            from r in trovate.DefaultIfEmpty()
            select $"{c.Nome}: {r.Regione ?? "(sconosciuta)"}";
foreach (var riga in righe)
    Console.WriteLine(riga);

record Contatto(string Nome, string Citta, int Nato);
```

```uscita
Anna: Lazio
Marco: Lombardia
Giulia: (sconosciuta)
Luca: Lombardia
```

## Scrivere una query con from … select {#linq-query}
sintassi: from x in raccolta where … orderby … select …
cosa: La sintassi a query è un’altra forma dei metodi LINQ: il compilatore la traduce in `Where`, `OrderBy` e `Select`. Rende più leggibili `join` e `let`.
cerca: query syntax from where select orderby let join espressione LINQ sintassi
livello: medio
vedi: cs.linq-pipeline, cs.linq-left-join

```csharp
Contatto[] contatti = [new("Anna", "Roma", 1990), new("Marco", "Milano", 1985), new("Giulia", "Torino", 1998), new("Luca", "Milano", 1979)];
var nomi = from c in contatti
           where c.Citta == "Milano"
           orderby c.Nato
           select c.Nome;
Console.WriteLine(string.Join(", ", nomi));

record Contatto(string Nome, string Citta, int Nato);
```

```uscita
Luca, Marco
```

## Trovare l’unico o l’ultimo elemento {#linq-single-last}
sintassi: raccolta.Single(x => condizione) · Last · ElementAtOrDefault(n)
cosa: `Single` richiede che l’elemento sia uno solo (altrimenti lancia), `Last` prende l’ultimo che rispetta la condizione, `ElementAtOrDefault` legge per posizione senza errori.
cerca: Single SingleOrDefault Last LastOrDefault ElementAt ElementAtOrDefault unico ultimo posizione
livello: medio
vedi: cs.linq-pipeline

```csharp
Contatto[] contatti = [new("Anna", "Roma", 1990), new("Marco", "Milano", 1985), new("Giulia", "Torino", 1998), new("Luca", "Milano", 1979)];
Console.WriteLine(contatti.Single(c => c.Citta == "Roma").Nome);
Console.WriteLine(contatti.Last(c => c.Citta == "Milano").Nome);
Console.WriteLine(contatti.ElementAtOrDefault(10)?.Nome ?? "nessuno");

record Contatto(string Nome, string Citta, int Nato);
```

```uscita
Anna
Luca
nessuno
```

## Calcolare la media {#linq-media}
sintassi: raccolta.Average() · raccolta.Average(x => valore)
cosa: `Average` restituisce un `double`; per scriverlo con la virgola formattalo con la cultura italiana.
cerca: Average media aritmetica media voti decimali format F2 culture it-IT calcolare
concetto: numero.media
livello: base
vedi: cs.linq-pipeline

Su una raccolta vuota `Average` lancia `InvalidOperationException`: controlla prima con `Any()`.

```csharp
using System.Globalization;

int[] voti = [24, 28, 30];
double media = voti.Average();
Console.WriteLine(media.ToString("F2", CultureInfo.GetCultureInfo("it-IT")));
```

```uscita
27,33
```

## Operare su insiemi con Union, Intersect, Except {#linq-insiemi}
sintassi: a.Union(b) · a.Intersect(b) · a.Except(b) · a.Concat(b)
cosa: `Union` unisce senza doppioni, `Intersect` tiene i comuni, `Except` toglie gli elementi della seconda; `Concat` accoda senza togliere niente.
cerca: Union Intersect Except Concat unione intersezione differenza insiemi sequenze
livello: medio
vedi: cs.hashset-crea, cs.set-unione

```csharp
int[] a = [1, 2, 3, 4];
int[] b = [3, 4, 5];
Console.WriteLine(string.Join(",", a.Union(b)));
Console.WriteLine(string.Join(",", a.Intersect(b)));
Console.WriteLine(string.Join(",", a.Except(b)));
Console.WriteLine(string.Join(",", a.Concat(b)));
```

```uscita
1,2,3,4,5
3,4
1,2
1,2,3,4,3,4,5
```

## Prendere o saltare finché vale una condizione {#linq-takewhile}
sintassi: raccolta.TakeWhile(x => condizione) · SkipWhile
cosa: `TakeWhile` tiene gli elementi dall’inizio finché la condizione è vera e si ferma al primo falso; `SkipWhile` fa il contrario.
cerca: TakeWhile SkipWhile prendere finché saltare finché condizione inizio sequenza ordinata
livello: medio
vedi: cs.linq-pipeline

```csharp
int[] numeri = [1, 3, 5, 6, 7, 9];
Console.WriteLine(string.Join(",", numeri.TakeWhile(n => n % 2 == 1)));
Console.WriteLine(string.Join(",", numeri.SkipWhile(n => n % 2 == 1)));
```

```uscita
1,3,5
6,7,9
```

## Filtrare per tipo con OfType {#linq-oftype}
sintassi: raccolta.OfType<T>()
cosa: `OfType<T>` tiene solo gli elementi del tipo indicato in una raccolta mista; `Cast<T>` converte tutto e lancia se un elemento non è del tipo.
cerca: OfType Cast filtrare per tipo object raccolta mista is tipo conversione
livello: medio
vedi: cs.linq-pipeline

```csharp
object[] valori = [1, "Anna", 2.5, "Marco", 7];
Console.WriteLine(string.Join(", ", valori.OfType<string>()));
Console.WriteLine(valori.OfType<int>().Sum());
```

```uscita
Anna, Marco
8
```

## Usare la posizione dentro Select e Where {#linq-indice}
sintassi: raccolta.Select((x, i) => …) · raccolta.Where((x, i) => …)
cosa: `Select` e `Where` hanno una versione che riceve anche la posizione dell’elemento, a partire da 0: serve per numerare o per tenere un elemento ogni tanti.
cerca: Select Where indice posizione numerare elementi alternare pari dispari con indice
livello: medio
vedi: cs.foreach-indice, cs.linq-pipeline

Per scorrere con l’indice in un `foreach` esiste anche `Index()`, dal .NET 9.

```csharp
string[] nomi = ["Anna", "Marco", "Giulia", "Luca"];
Console.WriteLine(string.Join(", ", nomi.Select((n, i) => $"{i + 1}:{n}")));
Console.WriteLine(string.Join(", ", nomi.Where((n, i) => i % 2 == 0)));
```

```uscita
1:Anna, 2:Marco, 3:Giulia, 4:Luca
Anna, Giulia
```

## Contare per chiave con CountBy {#linq-countby}
sintassi: raccolta.CountBy(x => chiave)
cosa: Restituisce coppie chiave e numero di elementi, senza passare da `GroupBy`; esiste anche `AggregateBy` per somme e altri calcoli per chiave.
cerca: CountBy AggregateBy conteggio per chiave frequenza occorrenze raggruppare contare .NET 9
concetto: mappa.conta
livello: medio
da: .NET 9
vedi: cs.linq-lookup

```csharp
Contatto[] contatti = [new("Anna", "Roma", 1990), new("Marco", "Milano", 1985), new("Giulia", "Torino", 1998), new("Luca", "Milano", 1979)];
foreach (var (citta, numero) in contatti.CountBy(c => c.Citta))
    Console.WriteLine($"{citta}: {numero}");

record Contatto(string Nome, string Citta, int Nato);
```

```uscita
Roma: 1
Milano: 2
Torino: 1
```

## Indicizzare per chiave con ToLookup {#linq-lookup}
sintassi: raccolta.ToLookup(x => chiave)
cosa: `ToLookup` crea subito una tabella chiave → elementi che ammette chiavi ripetute; una chiave assente restituisce una sequenza vuota, non un errore.
cerca: ToLookup ILookup chiavi ripetute indice raggruppamento immediato dizionario multiplo
livello: avanzato
vedi: cs.linq-countby

```csharp
Contatto[] contatti = [new("Anna", "Roma", 1990), new("Marco", "Milano", 1985), new("Giulia", "Torino", 1998), new("Luca", "Milano", 1979)];
var perCitta = contatti.ToLookup(c => c.Citta);
Console.WriteLine(string.Join(", ", perCitta["Milano"].Select(c => c.Nome)));
Console.WriteLine(perCitta["Napoli"].Count());

record Contatto(string Nome, string Citta, int Nato);
```

```uscita
Marco, Luca
0
```

## Ridurre a un solo valore con Aggregate {#linq-aggregate}
sintassi: raccolta.Aggregate(iniziale, (accumulo, x) => nuovo)
cosa: `Aggregate` combina gli elementi uno dopo l’altro in un accumulatore: è il «reduce» di LINQ, utile quando non esiste un operatore pronto.
cerca: Aggregate reduce fold accumulatore ridurre combinare prodotto concatenare
concetto: lista.riduci
livello: avanzato
vedi: cs.linq-pipeline

```csharp
int[] numeri = [1, 2, 3, 4];
Console.WriteLine(numeri.Aggregate((a, b) => a * b));
Console.WriteLine(numeri.Aggregate("", (testo, n) => testo + n));
```

```uscita
24
1234
```

## Elaborare in parallelo con PLINQ {#linq-parallelo}
sintassi: raccolta.AsParallel().Where(…)
cosa: `AsParallel` distribuisce l’elaborazione della query su più core; l’ordine dei risultati non è garantito, a meno di usare `AsOrdered`.
cerca: AsParallel PLINQ parallelo LINQ core thread AsOrdered ParallelQuery prestazioni
livello: avanzato
vedi: cs.linq-pipeline

Conviene solo con tanti elementi e lavoro per elemento: in caso contrario costa più della versione normale.

```csharp
int somma = Enumerable.Range(1, 1000)
    .AsParallel()
    .Where(n => n % 7 == 0)
    .Sum();
Console.WriteLine(somma);
```

```uscita
71071
```
