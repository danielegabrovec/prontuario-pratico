---
argomento: funzioni
titolo: Funzioni (metodi)
intro: Metodi statici, overload, varargs, passaggio dei parametri, ricorsione e lambda di base.
---

## Definire un metodo statico {#metodo-statico}
sintassi: static tipoRisultato nome(tipo parametro, …) { return valore; }
cosa: In Java le funzioni sono metodi dentro una classe. Un metodo `static` si chiama senza creare un oggetto. Con `void` non restituisce niente; altrimenti serve `return`.
cerca: metodo funzione static return void definire chiamare parametri risultato
concetto: funzione.definisci
livello: base
vedi: java.metodo-overload
ex: pl:java/java-flusso-funzioni#4

```java
public class Voce {
    static int somma(int a, int b) {
        return a + b;
    }

    static void saluta(String nome) {
        System.out.println("Ciao, " + nome);
    }

    public static void main(String[] args) {
        saluta("Anna");
        System.out.println(somma(2, 3));
    }
}
```

```uscita
Ciao, Anna
5
```

## Scrivere più metodi con lo stesso nome {#metodo-overload}
sintassi: static String nome(int x) · static String nome(String x)
cosa: L’overload permette più metodi con lo stesso nome e parametri diversi per numero o tipo: il compilatore sceglie in base agli argomenti. Il solo tipo di ritorno non li distingue.
cerca: overload sovraccarico stesso nome parametri diversi firma overloading
concetto: funzione.sovraccarico
livello: base

```java
public class Voce {
    static String descrivi(int numero) { return "intero " + numero; }
    static String descrivi(double numero) { return "decimale " + numero; }
    static String descrivi(String testo) { return "testo " + testo; }

    public static void main(String[] args) {
        System.out.println(descrivi(5));
        System.out.println(descrivi(2.5));
        System.out.println(descrivi("Anna"));
    }
}
```

```uscita
intero 5
decimale 2.5
testo Anna
```

## Simulare i parametri predefiniti {#metodo-predefiniti}
sintassi: static R nome(a) { return nome(a, predefinito); }
cosa: Java non ha valori predefiniti per i parametri. Si scrive una versione più corta che chiama quella completa con il valore di riserva.
cerca: parametri predefiniti default opzionali overload valore di riserva argomenti facoltativi
concetto: funzione.parametri-predefiniti
livello: base
vedi: java.metodo-overload

```java
public class Voce {
    static String saluta(String nome, String saluto) {
        return saluto + ", " + nome;
    }

    static String saluta(String nome) {
        return saluta(nome, "Ciao");
    }

    public static void main(String[] args) {
        System.out.println(saluta("Marco"));
        System.out.println(saluta("Marco", "Buongiorno"));
    }
}
```

```uscita
Ciao, Marco
Buongiorno, Marco
```

## Accettare un numero variabile di argomenti {#metodo-varargs}
sintassi: static int somma(int... numeri)
cosa: I tre puntini `...` fanno ricevere al metodo zero o più argomenti, che dentro diventano un array. Deve essere l’ultimo parametro.
cerca: varargs argomenti variabili tre puntini numero variabile parametri array
concetto: funzione.parametri-variabili
livello: base

```java
public class Voce {
    static int somma(int... numeri) {
        int totale = 0;
        for (int n : numeri) {
            totale += n;
        }
        return totale;
    }

    public static void main(String[] args) {
        System.out.println(somma() + " " + somma(1, 2, 3) + " " + somma(new int[] {4, 5}));
    }
}
```

```uscita
0 6 9
```

## Capire come si passano i parametri {#metodo-per-valore}
sintassi: metodo(oggetto, numero)
cosa: Java passa sempre una copia: del valore per i primitivi, del riferimento per gli oggetti. Il metodo può cambiare l’oggetto, ma riassegnare il parametro non tocca la variabile di chi chiama.
cerca: passaggio per valore riferimento parametri oggetto copia modificare argomento by value
livello: medio

```java
public class Voce {
    static void cambia(StringBuilder sb, int n) {
        sb.append("!");
        sb = new StringBuilder("altro");
        n = 99;
    }

    public static void main(String[] args) {
        var testo = new StringBuilder("Ciao");
        int numero = 1;
        cambia(testo, numero);
        System.out.println(testo + " " + numero);
    }
}
```

```uscita
Ciao! 1
```

## Restituire più valori con un record {#metodo-restituisce-record}
sintassi: record Nome(tipo a, tipo b) {} · return new Nome(x, y);
cosa: Un metodo restituisce un solo valore: per averne di più si restituisce un `record`, un contenitore con campi e nomi chiari. È meglio di un array o di una coppia anonima.
cerca: restituire più valori tupla record coppia risultato multiplo return pair
concetto: funzione.restituisci-piu
livello: medio
da: Java 16
vedi: java.record-base

```java
public class Voce {
    record Estremi(int minimo, int massimo) {}

    static Estremi estremi(int[] numeri) {
        int min = numeri[0], max = numeri[0];
        for (int n : numeri) { min = Math.min(min, n); max = Math.max(max, n); }
        return new Estremi(min, max);
    }

    public static void main(String[] args) {
        var e = estremi(new int[] {4, 9, 2, 7});
        System.out.println(e.minimo() + " " + e.massimo());
    }
}
```

```uscita
2 9
```

## Scrivere una funzione ricorsiva {#metodo-ricorsione}
sintassi: static long f(int n) { if (caso base) return …; return f(n - 1) … }
cosa: Un metodo ricorsivo richiama se stesso. Servono un caso base che ferma la catena e una chiamata su un problema più piccolo. Troppe chiamate annidate danno `StackOverflowError`.
cerca: ricorsione ricorsivo fattoriale caso base stackoverflowerror richiama se stessa
concetto: funzione.ricorsione
livello: base

```java
public class Voce {
    static long fattoriale(int n) {
        if (n <= 1) {
            return 1;
        }
        return n * fattoriale(n - 1);
    }

    public static void main(String[] args) {
        System.out.println(fattoriale(5));
        System.out.println(fattoriale(15));
    }
}
```

```uscita
120
1307674368000
```

## Memorizzare i risultati di un metodo {#metodo-memoizza}
sintassi: Map<Integer, Long> memoria = new HashMap<>();
cosa: Salvare i risultati già calcolati in una mappa evita di ripeterli e rende veloce un calcolo ricorsivo come Fibonacci. Con `HashMap`, `computeIfAbsent` dentro la ricorsione dà un errore.
cerca: memoizzazione cache fibonacci memoization mappa risultati ricorsione veloce dynamic programming
concetto: funzione.memoizza
livello: avanzato
vedi: java.lambda-memoizza, java.metodo-ricorsione

```java
public class Voce {
    static java.util.Map<Integer, Long> memoria = new java.util.HashMap<>();

    static long fib(int n) {
        if (n < 2) return n;
        if (memoria.containsKey(n)) return memoria.get(n);
        long valore = fib(n - 1) + fib(n - 2);
        memoria.put(n, valore);
        return valore;
    }

    public static void main(String[] args) { System.out.println(fib(50)); }
}
```

```uscita
12586269025
```

## Scrivere una funzione anonima con una lambda {#lambda-base}
sintassi: (parametri) -> espressione
cosa: Una lambda è una funzione senza nome, che puoi mettere in una variabile. Il tipo è un’interfaccia funzionale: `Function` per uno-in-uno-out, `BiFunction` per due argomenti, `Runnable` per niente.
cerca: lambda freccia funzione anonima function bifunction runnable espressione lambda interfaccia funzionale
concetto: funzione.anonima
livello: base

```java
import java.util.function.BiFunction;
import java.util.function.Function;

Function<Integer, Integer> doppio = n -> n * 2;
BiFunction<Integer, Integer, Integer> somma = (a, b) -> a + b;
Runnable saluto = () -> System.out.println("Ciao");
System.out.println(doppio.apply(4));
System.out.println(somma.apply(2, 3));
saluto.run();
```

```uscita
8
5
Ciao
```

## Passare una funzione come parametro {#lambda-parametro}
sintassi: static int applica(int x, Function<Integer, Integer> f)
cosa: Un metodo può ricevere una lambda o un riferimento a metodo, se il parametro ha un tipo di interfaccia funzionale. Al momento della chiamata scegli tu il comportamento.
cerca: callback funzione parametro passare lambda function higher order strategia comportamento
concetto: funzione.passa-funzione
livello: base

```java
import java.util.function.Function;

public class Voce {
    static int applica(int valore, Function<Integer, Integer> operazione) {
        return operazione.apply(valore);
    }

    public static void main(String[] args) {
        System.out.println(applica(5, n -> n * n));
        System.out.println(applica(5, n -> n + 100));
    }
}
```

```uscita
25
105
```

## Usare un riferimento a metodo {#riferimento-metodo}
sintassi: Classe::metodo · oggetto::metodo
cosa: Se la lambda si limita a chiamare un metodo esistente, puoi scrivere solo il suo nome con `::`. `System.out::println` sostituisce `x -> System.out.println(x)`.
cerca: method reference doppio due punti :: riferimento metodo println parseint scorciatoia lambda
livello: medio

```java
import java.util.List;
import java.util.function.Function;

Function<String, Integer> converti = Integer::parseInt;
System.out.println(converti.apply("42") + 1);
List.of("Anna", "Marco").forEach(System.out::println);
```

```uscita
43
Anna
Marco
```

## Comporre più funzioni in una {#funzioni-composizione}
sintassi: f.andThen(g) · f.compose(g)
cosa: `f.andThen(g)` applica prima `f` e poi `g`; `f.compose(g)` fa il contrario. Il risultato è una nuova `Function` che puoi riusare.
cerca: composizione andthen compose pipeline function concatenare funzioni combinare
concetto: funzione.composizione
livello: medio

```java
import java.util.function.Function;

Function<Integer, Integer> doppio = n -> n * 2;
Function<Integer, Integer> piuUno = n -> n + 1;
System.out.println(doppio.andThen(piuUno).apply(5));
System.out.println(doppio.compose(piuUno).apply(5));
```

```uscita
11
12
```
