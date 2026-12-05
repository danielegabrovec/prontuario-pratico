---
argomento: cicli
titolo: Cicli
intro: for, foreach, while, do e i modi per fermarli, saltarli e generare sequenze.
---

## Ripetere un numero di volte con for {#for}
sintassi: for (int i = inizio; i < fine; i++) { … }
cosa: Il ciclo `for` ha tre parti: inizializzazione, condizione e passo. Cambiando il passo conti all’indietro o a salti.
cerca: for contatore indice ripetere n volte indietro passo incremento
concetto: ciclo.per
livello: base

```csharp
for (int i = 1; i <= 3; i++)
{
    Console.WriteLine($"Giro {i}");
}
for (int i = 10; i > 0; i -= 4)
{
    Console.Write(i + ";");
}
Console.WriteLine();
```

```uscita
Giro 1
Giro 2
Giro 3
10;6;2;
```

## Scorrere gli elementi con foreach {#foreach}
sintassi: foreach (Tipo elemento in collezione) { … }
cosa: Scorre qualsiasi collezione senza usare l’indice. La variabile del ciclo è di sola lettura: non puoi riassegnarla.
cerca: foreach per ogni elementi scorrere array lista iterare
concetto: ciclo.per-ogni
livello: base
vedi: cs.foreach-indice, cs.modifica-durante-foreach

```csharp
string[] nomi = { "Anna", "Marco", "Giulia" };
foreach (string nome in nomi)
{
    Console.WriteLine(nome.ToUpper());
}
```

```uscita
ANNA
MARCO
GIULIA
```

## Scorrere con l’indice usando Index {#foreach-indice}
sintassi: foreach (var (indice, elemento) in collezione.Index())
cosa: `Index()` (da .NET 9) affianca a ogni elemento la sua posizione, così non serve un contatore a parte. Con le versioni più vecchie si usa `Select((x, i) => …)`.
cerca: indice posizione enumerate foreach con indice contatore index select
concetto: ciclo.per-indice
livello: medio
da: .NET 9

```csharp
string[] nomi = { "Anna", "Marco", "Giulia" };
foreach (var (indice, nome) in nomi.Index())
{
    Console.WriteLine($"{indice}: {nome}");
}
```

```uscita
0: Anna
1: Marco
2: Giulia
```

## Ripetere finché una condizione è vera {#while}
sintassi: while (condizione) { … }
cosa: Controlla la condizione prima di ogni giro: se è subito falsa, il corpo non viene eseguito mai. Aggiorna qualcosa nel corpo o il ciclo non finirà.
cerca: while ciclo condizione finché loop infinito
concetto: ciclo.finche
livello: base

```csharp
int n = 100, passi = 0;
while (n > 1)
{
    n /= 2;
    passi++;
}
Console.WriteLine(passi);
```

```uscita
6
```

## Ripetere almeno una volta con do … while {#do-while}
sintassi: do { … } while (condizione);
cosa: La condizione è controllata dopo il corpo, quindi il corpo gira sempre almeno una volta. Va bene per i menu e per le richieste di input.
cerca: do while almeno una volta post condizione menu ripeti
concetto: ciclo.fai-finche
livello: base

```csharp
int tentativo = 0;
do
{
    tentativo++;
    Console.WriteLine($"Tentativo {tentativo}");
} while (tentativo < 3);
```

```uscita
Tentativo 1
Tentativo 2
Tentativo 3
```

## Uscire da un ciclo con break {#break}
sintassi: break;
cosa: `break` ferma subito il ciclo più interno e il programma prosegue dopo di esso. Per uscire da due cicli annidati usa `return` in una funzione.
cerca: break interrompere uscire fermare ciclo trovato cercare primo
concetto: ciclo.interrompi
livello: base

```csharp
int[] numeri = { 4, 8, 15, 16, 23 };
foreach (int n in numeri)
{
    if (n > 10)
    {
        Console.WriteLine($"Primo maggiore di 10: {n}");
        break;
    }
}
```

```uscita
Primo maggiore di 10: 15
```

## Saltare al giro successivo con continue {#continue}
sintassi: continue;
cosa: `continue` salta il resto del corpo e passa al giro seguente. Evita un `if` che racchiude tutto il corpo.
cerca: continue saltare iterazione successiva filtro skip
concetto: ciclo.continua
livello: base

```csharp
for (int i = 1; i <= 6; i++)
{
    if (i % 2 == 0) continue;
    Console.Write(i + ";");
}
Console.WriteLine();
```

```uscita
1;3;5;
```

## Generare una sequenza di numeri {#enumerable-range}
sintassi: Enumerable.Range(inizio, quantità) · Enumerable.Repeat(valore, quante)
cosa: `Range` produce numeri consecutivi a partire da `inizio`. Il secondo argomento è quanti numeri generare, non il valore finale. `Repeat` ripete lo stesso valore.
cerca: range repeat sequenza numeri enumerable intervallo ripetere linq 1..n
concetto: ciclo.intervallo
livello: base

```csharp
foreach (int i in Enumerable.Range(1, 3))
{
    Console.WriteLine(i * i);
}
Console.WriteLine(Enumerable.Range(1, 5).Sum());
Console.WriteLine(string.Concat(Enumerable.Repeat("ab", 3)));
```

```uscita
1
4
9
15
ababab
```

## Scorrere due collezioni insieme {#zip}
sintassi: primo.Zip(secondo) · primo.Zip(secondo, (a, b) => risultato)
cosa: `Zip` accoppia gli elementi nella stessa posizione e si ferma alla collezione più corta. Ogni coppia è una tupla che puoi destrutturare; con una funzione calcoli subito un risultato.
cerca: zip coppie due liste parallele insieme affiancare combinare abbinare tuple linq
concetto: ciclo.coppie
livello: medio

```csharp
string[] nomi = { "Anna", "Marco" };
int[] eta = { 34, 41 };
foreach (var (nome, anni) in nomi.Zip(eta))
{
    Console.WriteLine($"{nome}: {anni}");
}
```

```uscita
Anna: 34
Marco: 41
```

## Produrre valori uno alla volta con yield {#yield}
sintassi: IEnumerable<T> Metodo() { yield return valore; }
cosa: Un metodo con `yield return` è un generatore: restituisce i valori uno alla volta, solo quando il ciclo li chiede. La sequenza può anche essere infinita.
cerca: yield return generatore iteratore ienumerable lazy pigro sequenza
concetto: ciclo.generatore
livello: medio

```csharp
foreach (int pari in Pari(10))
{
    Console.Write(pari + ";");
}
Console.WriteLine();

static IEnumerable<int> Pari(int massimo)
{
    for (int n = 2; n <= massimo; n += 2)
        yield return n;
}
```

```uscita
2;4;6;8;10;
```

## Togliere elementi mentre si scorre una lista {#modifica-durante-foreach}
sintassi: foreach (var x in lista.ToList()) { lista.Remove(x); }
cosa: Modificare una lista dentro un `foreach` su di essa lancia `InvalidOperationException`. Scorri una copia con `ToList()` oppure usa `RemoveAll`.
cerca: invalidoperationexception collection was modified rimuovere durante ciclo removeall copia
livello: medio
vedi: cs.lista-rimuovi-condizione

```csharp
var numeri = new List<int> { 1, 2, 3, 4 };
foreach (int n in numeri.ToList())
{
    if (n % 2 == 0) numeri.Remove(n);
}
Console.WriteLine(string.Join(",", numeri));
```

```uscita
1,3
```
