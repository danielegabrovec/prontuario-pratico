---
argomento: operatori
titolo: Operatori
intro: Calcoli, confronti, operatori logici, null, indici e intervalli.
---

## Fare calcoli con gli operatori aritmetici {#aritmetici}
sintassi: + - * / %
cosa: Le quattro operazioni funzionano come in matematica, con la precedenza usuale. Con due interi `/` fa la divisione intera: scarta i decimali.
cerca: somma sottrazione moltiplicazione divisione intera precedenza calcoli
concetto: operatore.aritmetici
livello: base
vedi: cs.resto

```csharp
Console.WriteLine(7 + 2 * 3);
Console.WriteLine(7 / 2);
Console.WriteLine(7 / 2.0 == 3.5);
Console.WriteLine((7 + 2) * 3);
```

```uscita
13
3
True
27
```

## Calcolare il resto di una divisione {#resto}
sintassi: dividendo % divisore
cosa: L’operatore `%` dà il resto della divisione. Il segno del risultato è quello del dividendo: `-7 % 3` fa `-1`.
cerca: modulo modulus resto divisione pari dispari remainder
concetto: operatore.resto
livello: base
vedi: cs.numero-pari

```csharp
Console.WriteLine(10 % 3);
Console.WriteLine(-7 % 3);
Console.WriteLine(12 % 4);
```

```uscita
1
-1
0
```

## Aumentare o diminuire una variabile {#incrementa}
sintassi: n++ · ++n · n += 5 · n *= 2
cosa: `++` aggiunge uno. Scritto dopo la variabile restituisce il valore di prima, scritto prima il valore nuovo. Gli operatori composti (`+=`, `-=`, `*=`) abbreviano `n = n + …`.
cerca: increment decrement plus equals assegnazione composta contatore ++ --
concetto: operatore.incrementa
livello: base

```csharp
int n = 5;
Console.WriteLine(n++);
Console.WriteLine(++n);
n += 10;
n *= 2;
Console.WriteLine(n);
```

```uscita
5
7
34
```

## Confrontare due valori {#confronto}
sintassi: == != < <= > >=
cosa: Gli operatori di confronto restituiscono un `bool`. Con `string` il confronto `==` guarda il contenuto, non l’indirizzo.
cerca: uguale diverso maggiore minore confronto relazionale equals
concetto: operatore.confronto
livello: base
vedi: cs.logici

```csharp
int a = 5, b = 8;
Console.WriteLine(a == b);
Console.WriteLine(a != b);
Console.WriteLine(a < b);
string x = "ciao", y = "cia" + "o";
Console.WriteLine(x == y);
```

```uscita
False
True
True
True
```

## Combinare condizioni con && || ! {#logici}
sintassi: a && b · a || b · !a
cosa: `&&` è vero se lo sono entrambi, `||` se lo è almeno uno, `!` inverte. Si valutano da sinistra e si fermano appena il risultato è noto.
cerca: and or not cortocircuito booleani logica short circuit
concetto: operatore.logici
livello: base

```csharp
bool maggiorenne = true, socio = false;
Console.WriteLine(maggiorenne && socio);
Console.WriteLine(maggiorenne || socio);
Console.WriteLine(!socio);
string? testo = null;
Console.WriteLine(testo != null && testo.Length > 3);
```

```uscita
False
True
True
False
```

## Scegliere un valore in una riga {#ternario}
sintassi: condizione ? valoreSeVera : valoreSeFalsa
cosa: L’operatore condizionale restituisce uno dei due valori in base alla condizione. È un’espressione: puoi assegnarla o stamparla.
cerca: ternary operatore ternario if else inline condizionale punto interrogativo
concetto: operatore.ternario
livello: base

```csharp
int voto = 7;
string esito = voto >= 6 ? "promosso" : "bocciato";
Console.WriteLine(esito);
```

```uscita
promosso
```

## Usare un valore di riserva con ?? {#valore-riserva}
sintassi: valore ?? riserva
cosa: Restituisce il valore a sinistra se non è `null`, altrimenti quello a destra. Si possono concatenare più `??`.
cerca: null coalescing default fallback valore predefinito doppio punto interrogativo
concetto: variabile.valore-riserva
livello: base
vedi: cs.assegna-se-null

```csharp
string? soprannome = null;
string nome = soprannome ?? "Anonimo";
Console.WriteLine(nome);
```

```uscita
Anonimo
```

## Assegnare solo se manca con ??= {#assegna-se-null}
sintassi: variabile ??= valore;
cosa: Assegna il valore solo se la variabile è `null`. È comodo per creare una collezione alla prima necessità.
cerca: null coalescing assignment lazy inizializzare se null ??=
livello: medio
vedi: cs.valore-riserva

```csharp
List<string>? etichette = null;
etichette ??= new List<string>();
etichette.Add("lavoro");
etichette ??= new List<string>();
Console.WriteLine(etichette.Count);
```

```uscita
1
```

## Leggere un valore che può mancare con ?. {#accesso-sicuro}
sintassi: oggetto?.Proprieta · array?[indice]
cosa: Se l’oggetto è `null` l’espressione si ferma e vale `null`, senza eccezione. Il risultato è un tipo nullable: spesso lo si abbina a `??`.
cerca: null conditional operator safe navigation optional chaining punto interrogativo NullReferenceException CS8602
concetto: variabile.accesso-sicuro
livello: base
vedi: cs.valore-riserva

```csharp
string? citta = null;
int? lunghezza = citta?.Length;
Console.WriteLine(lunghezza is null);
int[]? numeri = null;
Console.WriteLine(numeri?[0] ?? -1);
```

```uscita
True
-1
```

## Verificare e convertire il tipo con is e as {#is-as}
sintassi: valore is Tipo nome · valore as Tipo
cosa: `is` controlla il tipo e, con un nome, crea una variabile già convertita. `as` converte e restituisce `null` se non è possibile, senza eccezioni.
cerca: type check pattern is as cast sicuro istanza tipo downcast
concetto: oggetto.istanza-di
livello: base
vedi: cs.tipo-di

```csharp
object valore = "ciao";
if (valore is string testo && testo.Length > 2)
{
    Console.WriteLine(testo.ToUpper());
}
int? numero = valore as int?;
Console.WriteLine(numero is null);
```

```uscita
CIAO
True
```

## Lavorare sui bit {#bit}
sintassi: & | ^ ~ << >>
cosa: Gli operatori sui bit combinano i singoli bit di un intero: AND, OR, XOR, NOT e spostamenti a sinistra e a destra.
cerca: bitwise and or xor shift maschera flags binario bit
concetto: operatore.bit
livello: medio

```csharp
int a = 0b1100, b = 0b1010;
Console.WriteLine(a & b);
Console.WriteLine(a | b);
Console.WriteLine(a ^ b);
Console.WriteLine(1 << 4);
Console.WriteLine(~a);
```

```uscita
8
14
6
16
-13
```

## Contare dalla fine e prendere intervalli {#indici-intervalli}
sintassi: valori[^1] · valori[inizio..fine]
cosa: `^1` è l’ultimo elemento, `^2` il penultimo. `inizio..fine` prende gli elementi da `inizio` incluso a `fine` escluso e funziona su array, liste e testi.
cerca: index range hat slice ultimo elemento sottoarray due punti ^
livello: medio
da: C# 8
vedi: cs.ultimo-elemento, cs.sottostringa

```csharp
int[] numeri = { 10, 20, 30, 40, 50 };
Console.WriteLine(numeri[^1]);
Console.WriteLine(string.Join(",", numeri[1..3]));
Console.WriteLine(string.Join(",", numeri[..2]));
Console.WriteLine(string.Join(",", numeri[^2..]));
```

```uscita
50
20,30
10,20
40,50
```
