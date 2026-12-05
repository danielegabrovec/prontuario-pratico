---
argomento: collezioni
titolo: Array, liste, dizionari e insiemi
intro: Le collezioni di base di .NET e le operazioni LINQ che si usano ogni giorno.
---

## Creare una lista {#lista-crea}
sintassi: var nomi = new List<tipo> { elemento, elemento };
cosa: `List<T>` è la collezione che cresce da sola e si usa quasi sempre al posto dell’array. Con `new()` il compilatore deduce il tipo dalla dichiarazione.
cerca: list lista dinamica generica nuova vuota inizializzatore array dinamico
concetto: lista.crea
livello: base
vedi: cs.array-crea, cs.espressione-collezione

```csharp
var nomi = new List<string> { "Anna", "Marco", "Giulia" };
List<int> vuota = new();
Console.WriteLine(nomi.Count);
Console.WriteLine(vuota.Count);
```

```uscita
3
0
```

## Creare un array {#array-crea}
sintassi: tipo[] nome = { a, b, c }; · new tipo[dimensione]
cosa: Un array ha dimensione fissa. Con `new int[3]` gli elementi partono da zero; per aggiungere e togliere elementi serve una `List<T>`.
cerca: array vettore dimensione fissa new int[] inizializzare elementi zero
livello: base
vedi: cs.lista-crea

```csharp
int[] voti = { 6, 8, 9 };
int[] zeri = new int[3];
voti[0] = 7;
Console.WriteLine(string.Join(",", voti));
Console.WriteLine(string.Join(",", zeri));
```

```uscita
7,8,9
0,0,0
```

## Creare una collezione con le parentesi quadre {#espressione-collezione}
sintassi: tipo nome = [a, b, c]; · [..primo, ..secondo]
cosa: Le espressioni di collezione creano array, liste e insiemi con la stessa sintassi. Con `..` inserisci tutti gli elementi di un’altra collezione.
cerca: collection expression spread parentesi quadre inizializzare unire array lista
livello: medio
da: C# 12

```csharp
int[] a = [1, 2, 3];
List<int> b = [4, 5];
int[] tutti = [..a, ..b, 6];
HashSet<int> insieme = [1, 1, 2];
Console.WriteLine(string.Join(",", tutti));
Console.WriteLine(insieme.Count);
```

```uscita
1,2,3,4,5,6
2
```

## Contare gli elementi {#lista-lunghezza}
sintassi: lista.Count · array.Length
cosa: Una `List<T>` usa la proprietà `Count`, un array usa `Length`. Il metodo LINQ `Count()` fa lo stesso ma può dover scorrere tutta la sequenza.
cerca: count length quanti elementi dimensione size lunghezza lista array
concetto: lista.lunghezza
livello: base

```csharp
var lista = new List<int> { 1, 2, 3 };
int[] array = { 1, 2, 3, 4 };
Console.WriteLine(lista.Count);
Console.WriteLine(array.Length);
```

```uscita
3
4
```

## Leggere un elemento per posizione {#lista-leggi}
sintassi: lista[indice]
cosa: Gli indici partono da 0. Un indice fuori dall’intervallo lancia `ArgumentOutOfRangeException` per le liste e `IndexOutOfRangeException` per gli array.
cerca: indice posizione accesso elemento get item indexer fuori limite ArgumentOutOfRangeException
concetto: lista.leggi
livello: base

```csharp
var nomi = new List<string> { "Anna", "Marco", "Giulia" };
Console.WriteLine(nomi[0]);
Console.WriteLine(nomi[2]);
```

```uscita
Anna
Giulia
```

## Leggere l’ultimo elemento {#ultimo-elemento}
sintassi: lista[^1] · lista.Last()
cosa: `^1` conta dalla fine ed è la forma più breve. `Last()` di LINQ lancia un’eccezione su una sequenza vuota; `LastOrDefault()` restituisce il valore predefinito.
cerca: ultimo last fine indice hat ultimo elemento lista array InvalidOperationException
concetto: lista.ultimo
livello: base

```csharp
var nomi = new List<string> { "Anna", "Marco", "Giulia" };
Console.WriteLine(nomi[^1]);
Console.WriteLine(nomi.Last());
Console.WriteLine(nomi[nomi.Count - 1]);
```

```uscita
Giulia
Giulia
Giulia
```

## Modificare un elemento {#lista-modifica}
sintassi: lista[indice] = valore;
cosa: Assegna un nuovo valore alla posizione indicata. Funziona su liste e array, ma non dentro un `foreach`, dove la variabile è di sola lettura.
cerca: modificare cambiare assegnare elemento posizione set indice sovrascrivere
concetto: lista.modifica
livello: base

```csharp
var voti = new List<int> { 6, 7, 8 };
voti[1] = 10;
Console.WriteLine(string.Join(",", voti));
```

```uscita
6,10,8
```

## Aggiungere in fondo a una lista {#lista-add}
sintassi: lista.Add(elemento)
cosa: Mette l’elemento alla fine della lista, che si allarga da sola. Non restituisce niente.
cerca: add aggiungere append push fondo coda inserire elemento
concetto: lista.aggiungi-fondo
livello: base
vedi: cs.lista-addrange, cs.lista-insert

```csharp
var nomi = new List<string> { "Anna", "Marco" };
nomi.Add("Giulia");
Console.WriteLine(string.Join(", ", nomi));
```

```uscita
Anna, Marco, Giulia
```

## Inserire un elemento in una posizione {#lista-insert}
sintassi: lista.Insert(indice, elemento)
cosa: Inserisce l’elemento e sposta in avanti quelli successivi. Con indice `0` aggiungi all’inizio, ma tutti gli altri elementi vengono spostati: su liste lunghe è lento.
cerca: insert inserire inizio posizione unshift prepend spostare
concetto: lista.inserisci
livello: base

```csharp
var nomi = new List<string> { "Marco", "Giulia" };
nomi.Insert(0, "Anna");
nomi.Insert(2, "Luca");
Console.WriteLine(string.Join(", ", nomi));
```

```uscita
Anna, Marco, Luca, Giulia
```

## Aggiungere più elementi insieme {#lista-addrange}
sintassi: lista.AddRange(altraCollezione)
cosa: Aggiunge in fondo tutti gli elementi di un’altra collezione, uno per uno. Con `Add` aggiungeresti l’intera collezione come un solo elemento.
cerca: addrange unire concatenare estendere aggiungere molti append extend
concetto: lista.unisci
livello: base

```csharp
var nomi = new List<string> { "Anna" };
nomi.AddRange(new[] { "Marco", "Giulia" });
nomi.AddRange(["Luca"]);
Console.WriteLine(string.Join(", ", nomi));
```

```uscita
Anna, Marco, Giulia, Luca
```

## Rimuovere un valore da una lista {#lista-remove}
sintassi: lista.Remove(valore)
cosa: Toglie la prima occorrenza e restituisce `true`; se il valore non c’è restituisce `false` senza errori.
cerca: remove rimuovere eliminare valore delete toglie elemento
concetto: lista.rimuovi-valore
livello: base

```csharp
var nomi = new List<string> { "Anna", "Marco", "Anna" };
Console.WriteLine(nomi.Remove("Anna"));
Console.WriteLine(string.Join(",", nomi));
Console.WriteLine(nomi.Remove("Zoe"));
```

```uscita
True
Marco,Anna
False
```

## Rimuovere un elemento per posizione {#lista-removeat}
sintassi: lista.RemoveAt(indice)
cosa: Toglie l’elemento alla posizione indicata. Per togliere l’ultimo usa `RemoveAt(lista.Count - 1)`: una `List<T>` non ha un metodo `Pop`.
cerca: removeat eliminare indice posizione pop ultimo rimuovere per indice
concetto: lista.rimuovi-posizione
livello: base

```csharp
var nomi = new List<string> { "Anna", "Marco", "Giulia" };
nomi.RemoveAt(1);
nomi.RemoveAt(nomi.Count - 1);
Console.WriteLine(string.Join(",", nomi));
```

```uscita
Anna
```

## Rimuovere gli elementi che rispettano una regola {#lista-rimuovi-condizione}
sintassi: lista.RemoveAll(elemento => condizione)
cosa: Toglie in un solo passaggio tutti gli elementi per cui la condizione è vera e restituisce quanti ne ha tolti.
cerca: removeall rimuovere condizione filtro eliminare tutti predicato
livello: base

```csharp
var numeri = new List<int> { 1, 2, 3, 4, 5, 6 };
int tolti = numeri.RemoveAll(n => n % 2 == 0);
Console.WriteLine(tolti);
Console.WriteLine(string.Join(",", numeri));
```

```uscita
3
1,3,5
```

## Verificare se una lista contiene un valore {#lista-contains}
sintassi: lista.Contains(valore)
cosa: Controlla se il valore è presente. Per i testi distingue maiuscole e minuscole: per ignorarle passa un comparatore.
cerca: contains contiene include presente esiste cercare valore in lista
concetto: lista.contiene
livello: base
vedi: cs.hashset-add

```csharp
var nomi = new List<string> { "Anna", "Marco" };
Console.WriteLine(nomi.Contains("Anna"));
Console.WriteLine(nomi.Contains("anna"));
Console.WriteLine(nomi.Contains("anna", StringComparer.OrdinalIgnoreCase));
```

```uscita
True
False
True
```

## Trovare la posizione di un elemento {#lista-indexof}
sintassi: lista.IndexOf(valore) · lista.LastIndexOf(valore) · lista.FindIndex(condizione)
cosa: `IndexOf` restituisce la posizione della prima occorrenza, oppure `-1` se il valore non c’è. `FindIndex` cerca con una condizione al posto di un valore.
cerca: indexof lastindexof findindex posizione indice cercare elemento meno uno
concetto: lista.cerca-posizione
livello: base
vedi: cs.lista-contains, cs.lista-find

Se il valore manca ottieni `-1` senza errori: controllalo prima di usarlo come indice.

```csharp
var nomi = new List<string> { "Anna", "Marco", "Giulia", "Marco" };
Console.WriteLine(nomi.IndexOf("Marco"));
Console.WriteLine(nomi.LastIndexOf("Marco"));
Console.WriteLine(nomi.IndexOf("Luca"));
Console.WriteLine(nomi.FindIndex(n => n.Length > 5));
```

```uscita
1
3
-1
2
```

## Trovare il primo elemento che rispetta una regola {#lista-find}
sintassi: lista.Find(condizione) · lista.FirstOrDefault(condizione)
cosa: Restituisce il primo elemento che soddisfa la condizione, oppure `null` (il valore predefinito del tipo) se nessuno la soddisfa.
cerca: find firstordefault trovare primo cercare predicato elemento first
concetto: lista.trova
livello: base

```csharp
var nomi = new List<string> { "Anna", "Marco", "Giulia" };
string? lungo = nomi.Find(n => n.Length > 4);
Console.WriteLine(lungo);
Console.WriteLine(nomi.Find(n => n.Length > 10) is null);
Console.WriteLine(nomi.FirstOrDefault(n => n.StartsWith('G')));
```

```uscita
Marco
True
Giulia
```

## Tenere solo gli elementi che servono {#linq-where}
sintassi: sequenza.Where(elemento => condizione)
cosa: `Where` restituisce gli elementi che rispettano la condizione, senza modificare l’originale. Il calcolo avviene solo quando scorri il risultato.
cerca: where filter filtrare selezionare linq condizione elementi
concetto: lista.filtra
livello: base
vedi: cs.linq-differito

```csharp
var numeri = new List<int> { 4, 8, 15, 16, 23, 42 };
var grandi = numeri.Where(n => n > 15).ToList();
Console.WriteLine(string.Join(",", grandi));
```

```uscita
16,23,42
```

## Trasformare ogni elemento {#linq-select}
sintassi: sequenza.Select(elemento => nuovoValore)
cosa: `Select` crea una nuova sequenza applicando la funzione a ogni elemento. Può cambiare anche il tipo degli elementi.
cerca: select map trasformare proiezione linq convertire ogni elemento
concetto: lista.trasforma
livello: base

```csharp
var nomi = new List<string> { "Anna", "Marco" };
var lunghezze = nomi.Select(n => n.Length);
var maiuscoli = nomi.Select(n => n.ToUpper());
Console.WriteLine(string.Join(",", lunghezze));
Console.WriteLine(string.Join(",", maiuscoli));
```

```uscita
4,5
ANNA,MARCO
```

## Sommare gli elementi {#linq-sum}
sintassi: sequenza.Sum() · sequenza.Sum(elemento => valore)
cosa: Somma numeri o un valore calcolato da ogni elemento. Su una sequenza vuota restituisce zero.
cerca: sum somma totale linq aggregare sommare quantità
concetto: lista.somma
livello: base

```csharp
int[] voti = { 6, 8, 9, 7 };
var righe = new[] { (Nome: "penna", Qta: 3), (Nome: "quaderno", Qta: 2) };
Console.WriteLine(voti.Sum());
Console.WriteLine(righe.Sum(r => r.Qta));
```

```uscita
30
5
```

## Contare gli elementi che rispettano una regola {#linq-count}
sintassi: sequenza.Count(elemento => condizione)
cosa: Conta solo gli elementi per cui la condizione è vera. Senza argomento conta tutti gli elementi della sequenza.
cerca: count conta quanti condizione linq contare filtrati
concetto: lista.conta
livello: base

```csharp
int[] voti = { 6, 8, 9, 5, 7 };
Console.WriteLine(voti.Count(v => v >= 6));
Console.WriteLine(voti.Length);
```

```uscita
4
5
```

## Trovare l’elemento più grande {#linq-max}
sintassi: sequenza.Max() · sequenza.MaxBy(elemento => chiave)
cosa: `Max` restituisce il valore massimo; `MaxBy` restituisce l’elemento intero che ha la chiave più alta. `Min` e `MinBy` fanno l’opposto.
cerca: max min maxby minby massimo minimo più grande più piccolo linq
concetto: lista.massimo
livello: base

```csharp
var contatti = new List<(string Nome, int Eta)>
{
    ("Anna", 34), ("Marco", 41), ("Giulia", 27),
};
Console.WriteLine(contatti.Max(c => c.Eta));
Console.WriteLine(contatti.MaxBy(c => c.Eta).Nome);
```

```uscita
41
Marco
```

## Verificare che almeno uno rispetti una regola {#linq-any}
sintassi: sequenza.Any(elemento => condizione) · sequenza.Any()
cosa: Restituisce `true` appena trova un elemento che soddisfa la condizione. Senza argomento controlla se la sequenza non è vuota.
cerca: any qualcuno almeno uno esiste some linq non vuota
concetto: condizione.qualcuno
livello: base
vedi: cs.linq-all

```csharp
int[] voti = { 6, 8, 9, 5 };
Console.WriteLine(voti.Any(v => v < 6));
Console.WriteLine(voti.Any(v => v > 10));
Console.WriteLine(new int[0].Any());
```

```uscita
True
False
False
```

## Verificare che tutti rispettino una regola {#linq-all}
sintassi: sequenza.All(elemento => condizione)
cosa: Restituisce `true` se la condizione vale per tutti gli elementi. Su una sequenza vuota restituisce `true`, perché nessun elemento la viola.
cerca: all tutti ogni every linq verificare tutti elementi
concetto: condizione.tutti
livello: base

```csharp
int[] voti = { 6, 8, 9, 7 };
Console.WriteLine(voti.All(v => v >= 6));
Console.WriteLine(voti.All(v => v >= 8));
Console.WriteLine(new int[0].All(v => v > 100));
```

```uscita
True
False
True
```

## Ordinare la lista stessa {#lista-sort}
sintassi: lista.Sort() · lista.Sort((a, b) => a.CompareTo(b))
cosa: Ordina la lista sul posto in ordine crescente. Con un confronto personalizzato scegli tu il criterio, per esempio quello decrescente.
cerca: sort ordinare ordine crescente decrescente comparison in place
concetto: lista.ordina
livello: base
vedi: cs.linq-orderby

```csharp
var numeri = new List<int> { 42, 7, 19 };
numeri.Sort();
Console.WriteLine(string.Join(",", numeri));
numeri.Sort((a, b) => b.CompareTo(a));
Console.WriteLine(string.Join(",", numeri));
```

```uscita
7,19,42
42,19,7
```

## Ordinare per un criterio in una copia {#linq-orderby}
sintassi: sequenza.OrderBy(chiave).ThenBy(secondaChiave)
cosa: `OrderBy` restituisce una nuova sequenza ordinata; `ThenBy` aggiunge un secondo criterio. Con `OrderByDescending` l’ordine è decrescente.
cerca: orderby thenby ordinare per chiave cognome sort linq decrescente
concetto: lista.ordina-per
livello: base

```csharp
var contatti = new List<(string Nome, string Cognome)>
{
    ("Marco", "Conti"), ("Anna", "Bianchi"), ("Giulia", "Amato"), ("Sara", "Bianchi"),
};
foreach (var c in contatti.OrderBy(c => c.Cognome).ThenBy(c => c.Nome))
{
    Console.WriteLine($"{c.Cognome} {c.Nome}");
}
```

```uscita
Amato Giulia
Bianchi Anna
Bianchi Sara
Conti Marco
```

## Invertire l’ordine degli elementi {#lista-reverse}
sintassi: lista.Reverse() · sequenza.AsEnumerable().Reverse()
cosa: `Reverse()` di una lista inverte sul posto. Per avere una copia invertita, anche di un array, usa `AsEnumerable().Reverse()`: dal C# 14 `array.Reverse()` modifica l’array.
cerca: reverse invertire rovesciare contrario ordine al contrario
concetto: lista.inverti
livello: medio

```csharp
var numeri = new List<int> { 1, 2, 3 };
numeri.Reverse();
Console.WriteLine(string.Join(",", numeri));
int[] array = { 1, 2, 3 };
Console.WriteLine(string.Join(",", array.AsEnumerable().Reverse()));
Console.WriteLine(string.Join(",", array));
```

```uscita
3,2,1
3,2,1
1,2,3
```

## Estrarre una parte di una lista {#lista-fetta}
sintassi: lista.GetRange(inizio, quanti) · array[inizio..fine] · sequenza.Skip(n).Take(m)
cosa: `GetRange` e `Skip/Take` funzionano su ogni lista; l’intervallo `[1..4]` funziona sugli array e sui testi, con fine esclusa.
cerca: slice getrange sottolista porzione intervallo range skip take estrarre
concetto: lista.fetta
livello: medio

```csharp
var numeri = new List<int> { 10, 20, 30, 40, 50 };
Console.WriteLine(string.Join(",", numeri.GetRange(1, 3)));
Console.WriteLine(string.Join(",", numeri.Skip(1).Take(3)));
int[] array = { 10, 20, 30, 40, 50 };
Console.WriteLine(string.Join(",", array[1..4]));
```

```uscita
20,30,40
20,30,40
20,30,40
```

## Copiare una lista {#lista-copia}
sintassi: new List<T>(originale) · originale.ToList() · [..originale]
cosa: Le tre forme creano una copia superficiale: la lista è nuova, ma gli oggetti dentro restano gli stessi. Con numeri e testi non c’è differenza.
cerca: copia clone duplicare tolist copy shallow lista nuova
concetto: lista.copia
livello: base

```csharp
var originale = new List<int> { 1, 2, 3 };
var copia = new List<int>(originale);
var altra = originale.ToList();
copia.Add(4);
Console.WriteLine(originale.Count);
Console.WriteLine(copia.Count);
Console.WriteLine(altra.Count);
```

```uscita
3
4
3
```

## Confrontare il contenuto di due liste {#liste-uguali}
sintassi: a.SequenceEqual(b)
cosa: `==` su due liste confronta i riferimenti, non gli elementi. `SequenceEqual` dice se hanno gli stessi elementi nello stesso ordine.
cerca: sequenceequal confrontare liste array uguali contenuto elementi equals
concetto: operatore.uguaglianza-profonda
livello: medio
vedi: cs.uguaglianza, cs.lista-copia

Con elementi che sono oggetti il confronto usa `Equals` di ciascuno: con i record funziona sul contenuto.

```csharp
var a = new List<int> { 1, 2, 3 };
var b = new List<int> { 1, 2, 3 };
Console.WriteLine(a == b);
Console.WriteLine(a.SequenceEqual(b));
Console.WriteLine(a.SequenceEqual(new[] { 3, 2, 1 }));
```

```uscita
False
True
False
```

## Togliere i doppioni {#linq-distinct}
sintassi: sequenza.Distinct() · sequenza.DistinctBy(chiave)
cosa: `Distinct` tiene la prima occorrenza di ogni valore e mantiene l’ordine. Con un comparatore ignori le maiuscole nei testi.
cerca: distinct unici duplicati doppioni rimuovere ripetuti distinctby set
concetto: lista.unici
livello: base

```csharp
int[] numeri = { 3, 1, 3, 2, 1 };
Console.WriteLine(string.Join(",", numeri.Distinct()));
string[] nomi = { "Anna", "anna", "Marco" };
Console.WriteLine(nomi.Distinct(StringComparer.OrdinalIgnoreCase).Count());
```

```uscita
3,1,2
2
```

## Raggruppare per criterio {#linq-groupby}
sintassi: sequenza.GroupBy(elemento => chiave)
cosa: Restituisce un gruppo per ogni chiave distinta. Ogni gruppo ha la proprietà `Key` ed è a sua volta una sequenza di elementi.
cerca: groupby raggruppare gruppi chiave contare per categoria linq group
concetto: lista.raggruppa
livello: medio

```csharp
string[] citta = { "Roma", "Milano", "Roma", "Torino", "Milano", "Roma" };
foreach (var gruppo in citta.GroupBy(c => c))
{
    Console.WriteLine($"{gruppo.Key}: {gruppo.Count()}");
}
```

```uscita
Roma: 3
Milano: 2
Torino: 1
```

## Appiattire una lista di liste {#linq-selectmany}
sintassi: sequenza.SelectMany(elemento => sottosequenza)
cosa: Trasforma ogni elemento in una sequenza e unisce tutti i risultati in una sola sequenza piatta.
cerca: selectmany flatten appiattire lista di liste annidate unire sequenze
concetto: lista.appiattisci
livello: medio

```csharp
var gruppi = new List<string[]>
{
    new[] { "Anna", "Marco" },
    new[] { "Giulia" },
};
Console.WriteLine(string.Join(",", gruppi.SelectMany(g => g)));
```

```uscita
Anna,Marco,Giulia
```

## Dividere una lista in pagine {#linq-skip-take}
sintassi: sequenza.Skip((pagina - 1) * dimensione).Take(dimensione) · sequenza.Chunk(dimensione)
cosa: `Skip` salta gli elementi delle pagine precedenti e `Take` prende quelli della pagina. `Chunk` divide invece tutto in gruppi della stessa dimensione.
cerca: paginazione pagina skip take chunk limit offset dividere gruppi
concetto: lista.pagina
livello: medio

```csharp
int[] numeri = Enumerable.Range(1, 10).ToArray();
int pagina = 2, dimensione = 4;
var elementi = numeri.Skip((pagina - 1) * dimensione).Take(dimensione);
Console.WriteLine(string.Join(",", elementi));
Console.WriteLine(numeri.Chunk(4).Count());
```

```uscita
5,6,7,8
3
```

## Mescolare una lista {#mescola-lista}
sintassi: Random.Shared.Shuffle(array)
cosa: `Shuffle` mescola un array sul posto. Per una `List<T>` copia gli elementi in un array con `ToArray()`, mescolalo e ricrea la lista.
cerca: shuffle mescolare casuale random ordine casuale carte permutazione
concetto: lista.mescola
livello: medio
da: .NET 8

L’ordine cambia a ogni esecuzione; il controllo mostra che gli elementi restano gli stessi.

```csharp
int[] carte = { 1, 2, 3, 4, 5 };
Random.Shared.Shuffle(carte);
Console.WriteLine(carte.Order().SequenceEqual([1, 2, 3, 4, 5]));
Console.WriteLine(carte.Length);
```

```uscita
True
5
```

## Scegliere un elemento a caso {#elemento-casuale}
sintassi: Random.Shared.GetItems(elementi, quanti)
cosa: `GetItems` estrae elementi casuali, anche ripetuti, da un array. Con `quanti` uguale a 1 prendi un solo elemento.
cerca: random casuale scegliere elemento a caso sorteggio getitems campione
concetto: lista.elemento-casuale
livello: medio
da: .NET 8

```csharp
string[] nomi = { "Anna", "Marco", "Giulia" };
string scelto = Random.Shared.GetItems(nomi, 1)[0];
Console.WriteLine(nomi.Contains(scelto));
```

```uscita
True
```

## Capire quando una query LINQ viene eseguita {#linq-differito}
sintassi: sequenza.Where(…).ToList() · ToArray()
cosa: Le query LINQ sono pigre: si calcolano ogni volta che le scorri, vedendo i dati del momento. `ToList()` e `ToArray()` fissano il risultato in una collezione.
cerca: deferred execution esecuzione differita lazy tolist toarray materializzare query pigra
livello: medio

```csharp
var numeri = new List<int> { 1, 2, 3 };
var pari = numeri.Where(n => n % 2 == 0);
numeri.Add(4);
var fissa = pari.ToList();
numeri.Add(6);
Console.WriteLine(pari.Count());
Console.WriteLine(fissa.Count);
```

```uscita
3
2
```

## Mettere in coda e prendere in ordine con Queue {#queue}
sintassi: coda.Enqueue(x) · coda.Dequeue() · coda.Peek()
cosa: `Queue<T>` è una coda FIFO: il primo elemento che entra è il primo a uscire. `Peek` guarda il prossimo senza toglierlo.
cerca: queue coda fifo enqueue dequeue peek primo entrato primo uscito
livello: base
vedi: cs.stack

```csharp
var coda = new Queue<string>();
coda.Enqueue("Anna");
coda.Enqueue("Marco");
Console.WriteLine(coda.Dequeue());
Console.WriteLine(coda.Peek());
Console.WriteLine(coda.Count);
```

```uscita
Anna
Marco
1
```

## Impilare e prendere dall’alto con Stack {#stack}
sintassi: pila.Push(x) · pila.Pop() · pila.Peek()
cosa: `Stack<T>` è una pila LIFO: l’ultimo elemento inserito è il primo a uscire. Su una pila vuota `Pop` lancia un’eccezione: usa `TryPop`.
cerca: stack pila lifo push pop peek ultimo entrato primo uscito annulla undo
livello: base
vedi: cs.queue

```csharp
var pila = new Stack<int>();
pila.Push(1);
pila.Push(2);
pila.Push(3);
Console.WriteLine(pila.Pop());
Console.WriteLine(pila.Peek());
```

```uscita
3
2
```

## Creare un dizionario {#dizionario-crea}
sintassi: new Dictionary<TipoChiave, TipoValore> { [chiave] = valore }
cosa: Un `Dictionary` associa chiavi uniche a valori e le trova quasi all’istante. L’inizializzatore con le parentesi quadre è il più leggibile.
cerca: dictionary dizionario mappa chiave valore map hash creare associativo
concetto: mappa.crea
livello: base

```csharp
var eta = new Dictionary<string, int>
{
    ["Anna"] = 34,
    ["Marco"] = 41,
};
Console.WriteLine(eta.Count);
Console.WriteLine(eta["Anna"]);
```

```uscita
2
34
```

## Leggere un valore in sicurezza {#trygetvalue}
sintassi: dizionario.TryGetValue(chiave, out valore)
cosa: Restituisce `true` se la chiave esiste e mette il valore in `out`. Con l’indicizzatore `dizionario[chiave]` una chiave mancante lancia `KeyNotFoundException`.
cerca: trygetvalue leggere chiave mancante keynotfoundexception out dizionario get
concetto: mappa.leggi
livello: base

```csharp
var eta = new Dictionary<string, int> { ["Anna"] = 34, ["Marco"] = 41 };
if (eta.TryGetValue("Marco", out int anni))
{
    Console.WriteLine(anni);
}
Console.WriteLine(eta.TryGetValue("Zoe", out _));
```

```uscita
41
False
```

## Leggere un valore con una riserva {#getvalueordefault}
sintassi: dizionario.GetValueOrDefault(chiave, riserva)
cosa: Restituisce il valore della chiave oppure la riserva se manca. Senza il secondo argomento la riserva è il valore predefinito del tipo.
cerca: getvalueordefault valore predefinito chiave mancante fallback dizionario default
concetto: mappa.leggi-riserva
livello: base

```csharp
var eta = new Dictionary<string, int> { ["Anna"] = 34 };
Console.WriteLine(eta.GetValueOrDefault("Anna"));
Console.WriteLine(eta.GetValueOrDefault("Zoe", -1));
```

```uscita
34
-1
```

## Aggiungere o cambiare una voce {#dizionario-scrivi}
sintassi: dizionario[chiave] = valore · dizionario.TryAdd(chiave, valore)
cosa: L’assegnazione con l’indicizzatore crea la voce o la sostituisce. `Add` lancia un’eccezione se la chiave esiste già; `TryAdd` restituisce `false` e lascia tutto com’è.
cerca: aggiungere modificare inserire aggiornare dizionario add tryadd set upsert ArgumentException
concetto: mappa.scrivi
livello: base

```csharp
var eta = new Dictionary<string, int> { ["Anna"] = 34 };
eta["Anna"] = 35;
eta["Marco"] = 41;
Console.WriteLine(eta.TryAdd("Anna", 99));
Console.WriteLine(string.Join(", ", eta.Select(p => $"{p.Key}={p.Value}")));
```

```uscita
False
Anna=35, Marco=41
```

## Rimuovere una voce dal dizionario {#dizionario-rimuovi}
sintassi: dizionario.Remove(chiave) · dizionario.Remove(chiave, out valore)
cosa: `Remove` toglie la voce e restituisce `true`, oppure `false` se la chiave non c’era: nessuna eccezione. Con `out` ricevi anche il valore che la voce aveva.
cerca: remove rimuovere togliere eliminare voce dizionario chiave delete clear
concetto: mappa.rimuovi
livello: base
vedi: cs.dizionario-scrivi, cs.dizionario-contiene-chiave

`Clear()` toglie tutte le voci in un colpo solo.

```csharp
var eta = new Dictionary<string, int> { ["Anna"] = 34, ["Marco"] = 41 };
Console.WriteLine(eta.Remove("Anna"));
Console.WriteLine(eta.Remove("Luca"));
Console.WriteLine(eta.Remove("Marco", out int anni));
Console.WriteLine(anni);
Console.WriteLine(eta.Count);
```

```uscita
True
False
True
41
0
```

## Verificare se esiste una chiave {#dizionario-contiene-chiave}
sintassi: dizionario.ContainsKey(chiave) · dizionario.ContainsValue(valore)
cosa: `ContainsKey` è veloce perché usa l’indice interno. `ContainsValue` deve scorrere tutti i valori.
cerca: containskey containsvalue esiste chiave presente verificare dizionario has
concetto: mappa.contiene-chiave
livello: base

```csharp
var eta = new Dictionary<string, int> { ["Anna"] = 34, ["Marco"] = 41 };
Console.WriteLine(eta.ContainsKey("Anna"));
Console.WriteLine(eta.ContainsKey("Zoe"));
Console.WriteLine(eta.ContainsValue(41));
```

```uscita
True
False
True
```

## Elencare chiavi e valori {#dizionario-chiavi-valori}
sintassi: dizionario.Keys · dizionario.Values
cosa: Le due proprietà danno le chiavi e i valori come collezioni. Seguono l’ordine di inserimento solo se non hai mai tolto voci: non contarci.
cerca: keys values chiavi valori elencare dizionario proprietà lista chiavi
concetto: mappa.chiavi
livello: base

```csharp
var eta = new Dictionary<string, int> { ["Anna"] = 34, ["Marco"] = 41 };
Console.WriteLine(string.Join(",", eta.Keys));
Console.WriteLine(string.Join(",", eta.Values));
```

```uscita
Anna,Marco
34,41
```

## Scorrere chiavi e valori {#dizionario-foreach}
sintassi: foreach (var (chiave, valore) in dizionario)
cosa: Ogni elemento è una `KeyValuePair` che puoi destrutturare in due variabili. Non modificare il dizionario durante il ciclo.
cerca: foreach dizionario iterare coppie keyvaluepair scorrere chiave valore
concetto: mappa.scorri
livello: base

```csharp
var eta = new Dictionary<string, int> { ["Anna"] = 34, ["Marco"] = 41 };
foreach (var (nome, anni) in eta)
{
    Console.WriteLine($"{nome} ha {anni} anni");
}
```

```uscita
Anna ha 34 anni
Marco ha 41 anni
```

## Contare le occorrenze con un dizionario {#conta-parole}
sintassi: conteggio[chiave] = conteggio.GetValueOrDefault(chiave) + 1;
cosa: Per ogni elemento incrementi il contatore della sua chiave, partendo da zero se la chiave è nuova. Da .NET 9 puoi scrivere anche `sequenza.CountBy(x => x)`.
cerca: contare occorrenze frequenza conteggio parole istogramma dizionario countby
concetto: mappa.conta
livello: base

```csharp
string[] parole = { "ciao", "no", "ciao", "forse", "ciao" };
var conteggio = new Dictionary<string, int>();
foreach (string parola in parole)
{
    conteggio[parola] = conteggio.GetValueOrDefault(parola) + 1;
}
foreach (var (parola, volte) in conteggio)
{
    Console.WriteLine($"{parola}: {volte}");
}
```

```uscita
ciao: 3
no: 1
forse: 1
```

## Unire due dizionari {#dizionario-unisci}
sintassi: foreach (var (k, v) in altro) unito[k] = v;
cosa: Copia il primo dizionario e poi sovrascrive o aggiunge le voci del secondo. Le chiavi in comune prendono il valore del secondo.
cerca: merge unire combinare dizionari sovrascrivere concatenare mappe
concetto: mappa.unisci
livello: medio

```csharp
var a = new Dictionary<string, int> { ["x"] = 1, ["y"] = 2 };
var b = new Dictionary<string, int> { ["y"] = 20, ["z"] = 30 };
var unito = new Dictionary<string, int>(a);
foreach (var (chiave, valore) in b)
{
    unito[chiave] = valore;
}
Console.WriteLine(string.Join(", ", unito.Select(p => $"{p.Key}={p.Value}")));
```

```uscita
x=1, y=20, z=30
```

## Creare un dizionario da una sequenza {#todictionary}
sintassi: sequenza.ToDictionary(elemento => chiave, elemento => valore)
cosa: Trasforma una sequenza in dizionario scegliendo chiave e valore di ogni elemento. Se due elementi producono la stessa chiave lancia `ArgumentException`.
cerca: todictionary da coppie creare mappa sequenza linq chiave valore lookup
concetto: mappa.da-coppie
livello: medio

```csharp
string[] nomi = { "Anna", "Marco", "Giulia" };
var lunghezze = nomi.ToDictionary(n => n, n => n.Length);
Console.WriteLine(lunghezze["Giulia"]);
Console.WriteLine(lunghezze.Count);
```

```uscita
6
3
```

## Tenere le chiavi in ordine con SortedDictionary {#sorted-dictionary}
sintassi: new SortedDictionary<TipoChiave, TipoValore>()
cosa: Mantiene le chiavi sempre ordinate; l’inserimento è più lento di `Dictionary` ma scorrere in ordine non richiede ordinamenti a parte.
cerca: sorteddictionary sortedlist ordinato chiavi ordine alfabetico mappa ordinata
concetto: mappa.ordinata
livello: medio

```csharp
var eta = new SortedDictionary<string, int>
{
    ["Marco"] = 41, ["Anna"] = 34, ["Giulia"] = 27,
};
Console.WriteLine(string.Join(",", eta.Keys));
```

```uscita
Anna,Giulia,Marco
```

## Creare un insieme senza doppioni {#hashset-crea}
sintassi: new HashSet<T>(collezione)
cosa: `HashSet<T>` tiene ogni valore una sola volta e controlla l’appartenenza quasi all’istante. Non garantisce l’ordine degli elementi.
cerca: hashset insieme set unici creare senza duplicati collezione
concetto: insieme.crea
livello: base

```csharp
var numeri = new HashSet<int>([3, 1, 3, 2, 1]);
Console.WriteLine(numeri.Count);
Console.WriteLine(numeri.Contains(2));
```

```uscita
3
True
```

## Aggiungere a un insieme {#hashset-add}
sintassi: insieme.Add(valore)
cosa: Restituisce `true` se il valore è stato aggiunto e `false` se c’era già. È il modo più rapido per cercare i doppioni.
cerca: hashset add aggiungere duplicato già presente ritorna bool unico
concetto: insieme.aggiungi
livello: base

```csharp
var tag = new HashSet<string> { "lavoro", "amici" };
Console.WriteLine(tag.Add("famiglia"));
Console.WriteLine(tag.Add("lavoro"));
Console.WriteLine(tag.Count);
```

```uscita
True
False
3
```

## Verificare l’appartenenza a un insieme {#hashset-contains}
sintassi: insieme.Contains(valore)
cosa: `Contains` risponde quasi all’istante, anche con molti elementi, perché non scorre l’insieme: su una `List` la stessa ricerca è molto più lenta.
cerca: hashset contains contiene appartenenza presente esiste ricerca veloce set
concetto: insieme.contiene
livello: base
vedi: cs.hashset-add, cs.lista-contains

Per i testi distingue maiuscole e minuscole, a meno che crei l’insieme con un comparatore.

```csharp
var tag = new HashSet<string> { "lavoro", "amici" };
Console.WriteLine(tag.Contains("lavoro"));
Console.WriteLine(tag.Contains("famiglia"));
Console.WriteLine(tag.Contains("Lavoro"));
var senzaMaiuscole = new HashSet<string>(["lavoro"], StringComparer.OrdinalIgnoreCase);
Console.WriteLine(senzaMaiuscole.Contains("LAVORO"));
```

```uscita
True
False
False
True
```

## Rimuovere da un insieme {#hashset-remove}
sintassi: insieme.Remove(valore) · insieme.RemoveWhere(condizione)
cosa: `Remove` toglie il valore e restituisce `true`, oppure `false` se non c’era. `RemoveWhere` toglie tutti i valori che rispettano una condizione e dice quanti sono.
cerca: hashset remove removewhere rimuovere togliere eliminare elemento insieme set
concetto: insieme.rimuovi
livello: base
vedi: cs.hashset-add

```csharp
var numeri = new HashSet<int> { 1, 2, 3, 4, 5, 6 };
Console.WriteLine(numeri.Remove(3));
Console.WriteLine(numeri.Remove(99));
Console.WriteLine(numeri.RemoveWhere(n => n % 2 == 0));
Console.WriteLine(string.Join(",", numeri.Order()));
```

```uscita
True
False
3
1,5
```

## Unire due insiemi {#set-unione}
sintassi: a.Union(b) · a.UnionWith(b)
cosa: `Union` restituisce una nuova sequenza con gli elementi di entrambi senza doppioni. `UnionWith` modifica l’insieme `a`.
cerca: union unione unire insiemi set merge uniqueness
concetto: insieme.unione
livello: medio

```csharp
var a = new HashSet<int> { 1, 2, 3 };
var b = new HashSet<int> { 3, 4 };
Console.WriteLine(string.Join(",", a.Union(b)));
a.UnionWith(b);
Console.WriteLine(a.Count);
```

```uscita
1,2,3,4
4
```

## Trovare gli elementi in comune {#set-intersezione}
sintassi: a.Intersect(b) · a.IntersectWith(b) · a.Overlaps(b)
cosa: `Intersect` dà gli elementi presenti in entrambi. `Overlaps` risponde solo se ne esiste almeno uno in comune.
cerca: intersect intersezione elementi in comune overlaps insiemi set
concetto: insieme.intersezione
livello: medio

```csharp
var a = new HashSet<int> { 1, 2, 3 };
var b = new HashSet<int> { 3, 4 };
Console.WriteLine(string.Join(",", a.Intersect(b)));
Console.WriteLine(a.Overlaps(b));
```

```uscita
3
True
```

## Trovare gli elementi presenti solo in un insieme {#set-differenza}
sintassi: a.Except(b) · a.ExceptWith(b) · a.IsSubsetOf(b)
cosa: `Except` restituisce gli elementi di `a` che non sono in `b`. Non è simmetrico: `b.Except(a)` dà un risultato diverso.
cerca: except differenza insiemi solo in uno exceptwith subset set difference
concetto: insieme.differenza
livello: medio

```csharp
var a = new HashSet<int> { 1, 2, 3 };
var b = new HashSet<int> { 3, 4 };
Console.WriteLine(string.Join(",", a.Except(b)));
Console.WriteLine(string.Join(",", b.Except(a)));
```

```uscita
1,2
4
```
