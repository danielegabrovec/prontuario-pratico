---
argomento: lambda
titolo: Lambda e interfacce funzionali
intro: Lambda, riferimenti a metodo e le interfacce di java.util.function: Function, Predicate, Supplier, Consumer.
---

## Scegliere la forma di una lambda {#lambda-sintassi}
sintassi: () -> … · x -> … · (a, b) -> … · (a, b) -> { …; return valore; }
cosa: Senza parametri servono le parentesi vuote, con uno si possono omettere, con due sono obbligatorie; con una sola espressione il `return` è implicito, con le graffe lo scrivi tu.
cerca: lambda forme sintassi parentesi graffe return implicito parametri tipo dedotto Runnable Comparator
livello: base
vedi: java.lambda-base, java.lambda-interfaccia-funzionale

I tipi dei parametri si deducono dall’interfaccia funzionale: scriverli è facoltativo.

```java
import java.util.Comparator;
import java.util.function.BinaryOperator;

Runnable saluto = () -> System.out.println("Ciao");
Comparator<String> perLunghezza = (a, b) -> Integer.compare(a.length(), b.length());
BinaryOperator<Integer> somma = (a, b) -> {
    int totale = a + b;
    return totale;
};
saluto.run();
System.out.println(perLunghezza.compare("Anna", "Giulia") + " " + somma.apply(2, 3));
```

```uscita
Ciao
-1 5
```

## Definire un’interfaccia funzionale propria {#lambda-interfaccia-funzionale}
sintassi: @FunctionalInterface interface Nome { tipo metodo(…); }
cosa: Un’interfaccia con un solo metodo astratto si può implementare con una lambda; `@FunctionalInterface` fa verificare al compilatore che sia così.
cerca: FunctionalInterface interfaccia funzionale un solo metodo astratto SAM lambda tipo funzione
concetto: funzione.tipo-funzione
livello: medio
vedi: java.lambda-function

Metodi `default` e `static` non contano: il metodo astratto deve essere uno solo.

```java
@FunctionalInterface
interface Sconto {
    double applica(double prezzo);
}

Sconto dieciPercento = prezzo -> prezzo - prezzo / 10;
System.out.println(dieciPercento.applica(50));
```

```uscita
45.0
```

## Trasformare un valore con Function {#lambda-function}
sintassi: Function<Ingresso, Uscita> f = x -> …; f.apply(valore)
cosa: `Function<T, R>` prende un valore di tipo `T` e restituisce un `R`: è la forma generale di «trasformazione».
cerca: Function apply java.util.function trasformazione funzione T R mappare lambda
livello: base
vedi: java.funzioni-composizione, java.stream-map

```java
import java.util.function.Function;

Function<String, Integer> lunghezza = s -> s.length();
Function<Integer, String> stelle = n -> "*".repeat(n);
System.out.println(lunghezza.apply("Marco"));
System.out.println(stelle.apply(3));
```

```uscita
5
***
```

## Verificare una condizione con Predicate {#lambda-predicate}
sintassi: Predicate<T> p = x -> condizione; p.test(valore)
cosa: `Predicate<T>` restituisce `boolean` ed è l’argomento di `filter`, `removeIf`, `anyMatch` e simili.
cerca: Predicate test condizione booleano filtro filter removeIf java.util.function
livello: base
vedi: java.lambda-predicate-combina, java.stream-filter

Per due argomenti c’è `BiPredicate<A, B>`.

```java
import java.util.List;
import java.util.function.Predicate;

Predicate<String> lungo = s -> s.length() > 4;
System.out.println(lungo.test("Marco"));
System.out.println(lungo.test("Anna"));
System.out.println(List.of("Anna", "Marco", "Giulia").stream().filter(lungo).toList());
```

```uscita
true
false
[Marco, Giulia]
```

## Combinare i Predicate con and, or e negate {#lambda-predicate-combina}
sintassi: p1.and(p2) · p1.or(p2) · p.negate() · Predicate.not(p)
cosa: I predicati si compongono come condizioni logiche: `and`, `or`, `negate`; `Predicate.not` serve con i riferimenti a metodo.
cerca: Predicate and or negate not combinare condizioni logiche composizione predicati
livello: medio
vedi: java.lambda-predicate

```java
import java.util.function.Predicate;

Predicate<String> lungo = s -> s.length() > 4;
Predicate<String> conA = s -> s.startsWith("A");
System.out.println(lungo.and(conA).test("Alessandro"));
System.out.println(lungo.or(conA).test("Anna"));
System.out.println(lungo.negate().test("Anna"));
System.out.println(Predicate.not(String::isEmpty).test(""));
```

```uscita
true
true
true
false
```

## Ottenere un valore con Supplier {#lambda-supplier}
sintassi: Supplier<T> s = () -> valore; s.get()
cosa: `Supplier<T>` non prende argomenti e restituisce un valore, calcolato solo quando chiami `get()`: serve per valori creati su richiesta.
cerca: Supplier get fornitore valore pigro lazy factory costruttore java.util.function
livello: base
vedi: java.optional-or-else-get

```java
import java.util.ArrayList;
import java.util.List;
import java.util.function.Supplier;

Supplier<Double> costante = () -> 3.14;
Supplier<List<String>> nuovaLista = ArrayList::new;
List<String> nomi = nuovaLista.get();
nomi.add("Anna");
System.out.println(costante.get() + " " + nomi);
```

```uscita
3.14 [Anna]
```

## Eseguire un’azione su un valore con Consumer {#lambda-consumer}
sintassi: Consumer<T> c = x -> …; c.accept(valore)
cosa: `Consumer<T>` riceve un valore e non restituisce niente: è l’argomento di `forEach`; `andThen` ne concatena due.
cerca: Consumer accept forEach andThen effetto collaterale stampa java.util.function
livello: base
vedi: java.lambda-riferimento-forme

```java
import java.util.List;
import java.util.function.Consumer;

Consumer<String> saluta = s -> System.out.println("Ciao " + s);
saluta.accept("Anna");
List.of("Marco", "Giulia").forEach(saluta);
Consumer<String> conLunghezza = saluta.andThen(s -> System.out.println("(" + s.length() + ")"));
conLunghezza.accept("Luca");
```

```uscita
Ciao Anna
Ciao Marco
Ciao Giulia
Ciao Luca
(4)
```

## Funzioni con due argomenti: BiFunction {#lambda-bifunction}
sintassi: BiFunction<A, B, R> f = (a, b) -> …
cosa: `BiFunction<A, B, R>` prende due valori; `BinaryOperator<T>` e `UnaryOperator<T>` sono i casi in cui i tipi coincidono.
cerca: BiFunction BinaryOperator UnaryOperator due argomenti operatore binario unario java.util.function
livello: medio
vedi: java.lambda-function

```java
import java.util.Comparator;
import java.util.function.*;

BiFunction<Integer, Integer, Integer> potenza = (base, esponente) -> (int) Math.pow(base, esponente);
BinaryOperator<Integer> massimo = BinaryOperator.maxBy(Comparator.naturalOrder());
UnaryOperator<String> maiuscolo = String::toUpperCase;
System.out.println(potenza.apply(2, 10));
System.out.println(massimo.apply(7, 9));
System.out.println(maiuscolo.apply("anna"));
```

```uscita
1024
9
ANNA
```

## Le quattro forme del riferimento a metodo {#lambda-riferimento-forme}
sintassi: Classe::staticoMetodo · Classe::metodoIstanza · oggetto::metodo · Classe::new
cosa: Un riferimento a metodo può puntare a un metodo statico, a un metodo di un’istanza qualsiasi (il primo argomento diventa il ricevente), a un metodo di un oggetto preciso o a un costruttore.
cerca: method reference :: statico istanza bound unbound costruttore ArrayList::new System.out::println
livello: medio
vedi: java.riferimento-metodo, java.lambda-consumer

Con `String::toUpperCase` il testo su cui lavorare è l’argomento della funzione; con `System.out::println` l’oggetto `System.out` è già fissato.

```java
import java.util.ArrayList;
import java.util.List;
import java.util.function.*;

Function<String, Integer> converti = Integer::parseInt;
Function<String, String> maiuscolo = String::toUpperCase;
Consumer<String> stampa = System.out::println;
Supplier<List<String>> nuova = ArrayList::new;
stampa.accept(maiuscolo.apply("anna") + " " + (converti.apply("41") + 1));
System.out.println(nuova.get().size());
```

```uscita
ANNA 42
0
```

## Restituire una funzione da un metodo {#lambda-restituisce}
sintassi: static Function<Integer, Integer> moltiplicaPer(int fattore)
cosa: Un metodo può restituire una lambda: ogni chiamata produce una funzione diversa, che ricorda il valore ricevuto.
cerca: restituire funzione factory higher-order lambda metodo che ritorna Function currying fabbrica
livello: medio
vedi: java.lambda-chiusura, java.funzioni-composizione

```java
import java.util.function.Function;

public class Moltiplicatori {
    static Function<Integer, Integer> moltiplicaPer(int fattore) {
        return x -> x * fattore;
    }

    public static void main(String[] args) {
        Function<Integer, Integer> doppio = moltiplicaPer(2);
        Function<Integer, Integer> triplo = moltiplicaPer(3);
        System.out.println(doppio.apply(7) + " " + triplo.apply(7));
    }
}
```

```uscita
14 21
```

## Usare variabili esterne in una lambda {#lambda-chiusura}
sintassi: int fattore = 3; x -> x * fattore
cosa: Una lambda legge le variabili locali che la circondano, ma solo se sono «effettivamente finali»: non si riassegnano mai; per contare usa un array o un `AtomicInteger`.
cerca: closure chiusura variabile effettivamente final effectively final cattura contatore errore compilazione
concetto: funzione.chiusura
livello: medio
vedi: java.lambda-base

L’errore classico è «local variables referenced from a lambda expression must be final or effectively final».

```java
import java.util.function.Function;

int fattore = 3;
Function<Integer, Integer> triplo = x -> x * fattore;
System.out.println(triplo.apply(5));

int[] contatore = {0};
Runnable conta = () -> contatore[0]++;
conta.run();
conta.run();
System.out.println(contatore[0]);
```

```uscita
15
2
```

## Mettere in cache il risultato di una Function {#lambda-memoizza}
sintassi: cache.computeIfAbsent(chiave, calcolo)
cosa: `computeIfAbsent` calcola il valore solo se la chiave manca e lo conserva: la seconda chiamata con lo stesso argomento non rifà il lavoro.
cerca: memoizzazione cache computeIfAbsent memoize risultati funzione costosa Map
livello: avanzato
vedi: java.lambda-function, java.metodo-memoizza

Non usarlo in modo ricorsivo sulla stessa mappa: `HashMap` lancia `ConcurrentModificationException`.

```java
import java.util.HashMap;
import java.util.Map;
import java.util.function.Function;

Map<Integer, Integer> cache = new HashMap<>();
Function<Integer, Integer> quadrato = n -> cache.computeIfAbsent(n, k -> {
    System.out.println("calcolo " + k);
    return k * k;
});
System.out.println(quadrato.apply(4));
System.out.println(quadrato.apply(4));
```

```uscita
calcolo 4
16
16
```
