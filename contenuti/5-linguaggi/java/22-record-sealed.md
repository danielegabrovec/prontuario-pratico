---
argomento: record-sealed
titolo: Record, sealed e pattern matching
intro: Record per i dati, interfacce sealed per i casi chiusi, pattern matching con record pattern e guardie when.
---

## Normalizzare i dati nel costruttore compatto {#record-compatto}
sintassi: record Utente(String email) { Utente { email = email.strip().toLowerCase(); } }
cosa: Nel costruttore compatto riassegni i parametri prima che diventino i campi: così pulisci i valori (spazi, maiuscole) e li controlli in un punto solo.
cerca: compact constructor normalizzare strip lowercase riassegnare parametro record validazione
livello: medio
da: Java 16
vedi: java.record-costruttore-compatto, java.record-lista

Non scrivere `this.email = …` nel costruttore compatto: i campi li assegna il record alla fine.

```java
record Utente(String email) {
    Utente {
        email = email.strip().toLowerCase();
        if (!email.contains("@")) throw new IllegalArgumentException("email non valida: " + email);
    }
}

System.out.println(new Utente("  Anna@Example.com "));
try {
    new Utente("anna");
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage());
}
```

```uscita
Utente[email=anna@example.com]
email non valida: anna
```

## Confrontare due record {#record-uguaglianza}
sintassi: a.equals(b)
cosa: `equals` di un record confronta i valori di tutti i componenti, quindi due record con gli stessi dati sono uguali anche se sono oggetti diversi.
cerca: record equals hashCode uguaglianza confronto valore == riferimento mappa chiave
livello: base
vedi: java.record-base

Per questo un record è una chiave adatta per `HashMap` e `HashSet`.

```java
record Contatto(String nome, String citta) {}

Contatto a = new Contatto("Anna", "Roma");
Contatto b = new Contatto("Anna", "Roma");
System.out.println(a.equals(b));
System.out.println(a == b);
System.out.println(a.hashCode() == b.hashCode());
```

```uscita
true
false
true
```

## Aggiungere metodi e costruttori a un record {#record-metodi}
sintassi: record Nome(…) { tipo metodo() { … } static Nome da(…) { … } }
cosa: Un record può avere metodi, metodi `static` e costruttori in più, purché questi ultimi chiamino il costruttore canonico con `this(…)`.
cerca: record metodi static factory costruttore secondario this canonico metodo derivato
livello: medio
vedi: java.record-compatto

Non puoi aggiungere campi di istanza: i dati sono solo quelli dichiarati nella testata.

```java
record Intervallo(int inizio, int fine) {
    Intervallo(int fine) { this(0, fine); }
    static Intervallo da(int inizio, int lunghezza) { return new Intervallo(inizio, inizio + lunghezza); }
    int durata() { return fine - inizio; }
}

System.out.println(Intervallo.da(5, 10).durata());
System.out.println(new Intervallo(8));
```

```uscita
10
Intervallo[inizio=0, fine=8]
```

## Proteggere una lista dentro un record {#record-lista}
sintassi: membri = List.copyOf(membri);
cosa: L’immutabilità del record è superficiale: una `List` ricevuta si può ancora modificare da fuori, quindi nel costruttore compatto ne fai una copia non modificabile.
cerca: record immutabilità superficiale List.copyOf difensiva lista modificabile collezione campo
livello: medio
vedi: java.record-compatto

Senza la copia, chi ha passato la lista può cambiare il contenuto del record dopo averlo creato.

```java
import java.util.*;

record Gruppo(String nome, List<String> membri) {
    Gruppo { membri = List.copyOf(membri); }
}

List<String> nomi = new ArrayList<>(List.of("Anna", "Marco"));
Gruppo g = new Gruppo("Amici", nomi);
nomi.add("Luca");
System.out.println(g.membri());
try { g.membri().add("Sara"); } catch (UnsupportedOperationException e) { System.out.println("non modificabile"); }
```

```uscita
[Anna, Marco]
non modificabile
```

## Far implementare un’interfaccia a un record {#record-interfaccia}
sintassi: record Nome(…) implements Interfaccia
cosa: Un record può implementare quante interfacce vuole, ma non può estendere una classe.
cerca: record implements interfaccia estendere classe polimorfismo metodo contratto
livello: medio
vedi: java.sealed-interfaccia

```java
interface Descrivibile { String descrizione(); }

record Libro(String titolo, int pagine) implements Descrivibile {
    public String descrizione() { return titolo + " (" + pagine + " pagine)"; }
}

Descrivibile d = new Libro("Il prontuario", 120);
System.out.println(d.descrizione());
```

```uscita
Il prontuario (120 pagine)
```

## Scrivere un record generico {#record-generico}
sintassi: record Coppia<A, B>(A primo, B secondo) {}
cosa: Anche un record può avere parametri di tipo: serve per contenitori semplici di valori di tipi diversi.
cerca: record generico generics Coppia Pair tipo parametrico tupla contenitore
concetto: variabile.tupla
livello: medio
vedi: java.generico-classe

Java non ha le tuple: un piccolo record generico è il sostituto di uso comune.

```java
record Coppia<A, B>(A primo, B secondo) {}

Coppia<String, Integer> c = new Coppia<>("Anna", 34);
System.out.println(c.primo() + " " + (c.secondo() + 1));
System.out.println(c);
```

```uscita
Anna 35
Coppia[primo=Anna, secondo=34]
```

## Dichiarare un’interfaccia sealed {#sealed-interfaccia}
sintassi: sealed interface Forma permits Cerchio, Rettangolo {}
cosa: Un’interfaccia `sealed` elenca con `permits` le uniche classi o record che possono implementarla: la gerarchia diventa chiusa.
cerca: sealed interface permits gerarchia chiusa sottotipi ammessi Java 17 isSealed
livello: medio
vedi: java.sealed-classe, java.sealed-switch-pattern
da: Java 17

Se i tipi ammessi stanno nello stesso file, `permits` si può omettere.

```java
sealed interface Forma permits Cerchio, Rettangolo {}
record Cerchio(double raggio) implements Forma {}
record Rettangolo(double base, double altezza) implements Forma {}

Forma f = new Rettangolo(3, 4);
System.out.println(f instanceof Rettangolo);
System.out.println(Forma.class.isSealed());
System.out.println(Forma.class.getPermittedSubclasses().length);
```

```uscita
true
true
2
```

## Dichiarare una classe sealed {#sealed-classe}
sintassi: sealed class Veicolo permits Auto, Bici {}
cosa: Ogni sottoclasse di una classe `sealed` deve dichiarare cosa succede dopo di lei: `final` (chiusa), `sealed` (ancora limitata) o `non-sealed` (di nuovo aperta).
cerca: sealed class final non-sealed permits sottoclassi gerarchia limitare ereditarietà getPermittedSubclasses
livello: avanzato
da: Java 17
vedi: java.sealed-interfaccia

```java
import java.util.Arrays;

sealed class Veicolo permits Auto, Bici {}
final class Auto extends Veicolo {}
non-sealed class Bici extends Veicolo {}
class BiciElettrica extends Bici {}

System.out.println(Arrays.stream(Veicolo.class.getPermittedSubclasses())
    .map(Class::getSimpleName).toList());
System.out.println(new BiciElettrica() instanceof Veicolo);
```

```uscita
[Auto, Bici]
true
```

## Scegliere con switch su una gerarchia sealed {#sealed-switch-pattern}
sintassi: switch (valore) { case Tipo t -> … }
cosa: Con un tipo `sealed` lo `switch` con pattern è esaustivo senza `default`: se aggiungi un sottotipo e non lo gestisci, il compilatore ti avvisa.
cerca: switch pattern matching sealed esaustivo exhaustive case tipo default Java 21 espressione
concetto: condizione.pattern-matching
livello: medio
vedi: java.sealed-interfaccia, java.record-guardia-when
da: Java 21

Evita `default`: lo spegnerebbe il controllo di completezza che è il vantaggio dei tipi sealed.

```java
sealed interface Forma permits Cerchio, Rettangolo {}
record Cerchio(double raggio) implements Forma {}
record Rettangolo(double base, double altezza) implements Forma {}

Forma f = new Cerchio(2);
double area = switch (f) {
    case Cerchio c -> Math.PI * c.raggio() * c.raggio();
    case Rettangolo r -> r.base() * r.altezza();
};
System.out.println(Math.round(area));
```

```uscita
13
```

## Estrarre i componenti con un record pattern {#record-pattern}
sintassi: if (oggetto instanceof Punto(int x, int y)) { … }
cosa: Un record pattern controlla il tipo e assegna subito i componenti a variabili, senza chiamare gli accessori uno per uno.
cerca: record pattern instanceof destrutturare deconstruction componenti variabili Java 21 pattern matching
concetto: variabile.destruttura
livello: medio
vedi: java.record-pattern-annidato
da: Java 21

```java
record Punto(int x, int y) {}

Object oggetto = new Punto(3, 4);
if (oggetto instanceof Punto(int x, int y)) {
    System.out.println("somma: " + (x + y));
}
```

```uscita
somma: 7
```

## Usare record pattern annidati {#record-pattern-annidato}
sintassi: Linea(Punto(var x1, var y1), Punto(var x2, var y2))
cosa: I pattern si annidano: un record dentro un altro si apre in un colpo solo; `var` lascia dedurre il tipo di ogni componente.
cerca: nested record pattern annidati var destrutturazione profonda instanceof switch record dentro record
concetto: variabile.destruttura
livello: avanzato
vedi: java.record-pattern
da: Java 21

```java
record Punto(int x, int y) {}
record Linea(Punto inizio, Punto fine) {}

Object oggetto = new Linea(new Punto(0, 0), new Punto(3, 4));
if (oggetto instanceof Linea(Punto(var x1, var y1), Punto(var x2, var y2))) {
    System.out.println("da " + x1 + "," + y1 + " a " + x2 + "," + y2);
}
```

```uscita
da 0,0 a 3,4
```

## Aggiungere una condizione a un pattern con when {#record-guardia-when}
sintassi: case Cerchio c when c.raggio() > 10 -> …
cosa: La guardia `when` aggiunge una condizione a un `case` con pattern: il ramo scatta solo se tipo e condizione sono veri; i casi più specifici vanno prima.
cerca: when guardia guard case pattern switch condizione aggiuntiva Java 21
concetto: condizione.pattern-matching
livello: medio
vedi: java.sealed-switch-pattern
da: Java 21

Se metti il `case Cerchio c` generico prima di quello con `when`, il compilatore lo segnala come irraggiungibile.

```java
import java.util.List;

sealed interface Forma permits Cerchio, Quadrato {}
record Cerchio(double raggio) implements Forma {}
record Quadrato(double lato) implements Forma {}

for (Forma f : List.of(new Cerchio(1), new Cerchio(20), new Quadrato(3))) {
    String testo = switch (f) {
        case Cerchio c when c.raggio() > 10 -> "cerchio grande";
        case Cerchio c -> "cerchio";
        case Quadrato q -> "quadrato di lato " + q.lato();
    };
    System.out.println(testo);
}
```

```uscita
cerchio
cerchio grande
quadrato di lato 3.0
```
