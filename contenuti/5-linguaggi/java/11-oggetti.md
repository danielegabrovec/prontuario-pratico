---
argomento: oggetti
titolo: Oggetti, classi e strutture
intro: Classi, costruttori, incapsulamento, toString, equals e hashCode, ereditarietà, interfacce, enum e record.
---

## Definire una classe e creare un oggetto {#classe-crea}
sintassi: class Nome { campi; metodi } · new Nome()
cosa: Una classe descrive i dati (campi) e le azioni (metodi) di un tipo di oggetto. `new` crea un oggetto, cioè un’istanza della classe. Il nome della classe si scrive in PascalCase.
cerca: class classe new oggetto istanza campi metodi dichiarare creare definire
concetto: oggetto.classe
livello: base
vedi: java.oggetto-costruttore, java.oggetto-riferimenti
ex: pl:java/java-classi-errori#1

```java
class Contatto {
    String nome;
    int chiamate;

    void chiama() {
        chiamate++;
    }
}

Contatto anna = new Contatto();
anna.nome = "Anna";
anna.chiama();
System.out.println(anna.nome + " " + anna.chiamate);
```

```uscita
Anna 1
```

## Capire che una variabile oggetto è un riferimento {#oggetto-riferimenti}
sintassi: Tipo b = a; · a == b · a.equals(b)
cosa: Una variabile di tipo classe contiene un riferimento all’oggetto. Con `b = a` due nomi puntano allo stesso oggetto: cambiare uno cambia l’altro. `new` crea sempre un oggetto distinto.
cerca: riferimento reference alias stesso oggetto new copia puntatore identità variabile oggetto
livello: base
vedi: java.oggetto-copia, java.op-equals

```java
class Contatto {
    String nome;
    Contatto(String nome) { this.nome = nome; }
}

var a = new Contatto("Anna");
var b = a;
var c = new Contatto("Anna");
b.nome = "Marco";
System.out.println(a.nome + " " + c.nome);
System.out.println((a == b) + " " + (a == c));
```

```uscita
Marco Anna
true false
```

## Scrivere un costruttore {#oggetto-costruttore}
sintassi: Nome(tipo parametro) { this.campo = parametro; }
cosa: Il costruttore ha il nome della classe e nessun tipo di ritorno: inizializza l’oggetto. `this.campo` distingue il campo dal parametro; `this(…)` richiama un altro costruttore della classe.
cerca: costruttore constructor this inizializzare new parametri overload this() campi
concetto: oggetto.costruttore
livello: base

```java
class Contatto {
    String nome;
    String citta;
    Contatto(String nome, String citta) {
        this.nome = nome;
        this.citta = citta;
    }
    Contatto(String nome) {
        this(nome, "sconosciuta");
    }
}
var anna = new Contatto("Anna");
System.out.println(anna.nome + " " + anna.citta);
```

```uscita
Anna sconosciuta
```

## Definire un metodo di un oggetto {#oggetto-metodo}
sintassi: tipoRisultato nome(parametri) { … }
cosa: Un metodo senza `static` lavora sui campi dell’oggetto su cui lo chiami. Dentro puoi usare i campi direttamente, o con `this.` se vuoi essere esplicito.
cerca: metodo istanza oggetto campi this chiamare azione comportamento
concetto: oggetto.metodo
livello: base

```java
class Contatore {
    private int valore;

    void incrementa() { valore++; }
    int valore() { return valore; }
}

var c = new Contatore();
c.incrementa();
c.incrementa();
System.out.println(c.valore());
```

```uscita
2
```

## Nascondere un campo con private {#oggetto-privato}
sintassi: private tipo campo;
cosa: Un campo `private` si legge e si scrive solo dalla propria classe: gli altri passano da metodi pubblici che controllano i valori. Dal più aperto: `public`, `protected`, nessuna parola, `private`.
cerca: private incapsulamento nascondere campo public protected visibilità modificatori accesso
concetto: oggetto.privato
livello: base
vedi: java.oggetto-getter-setter

Se la classe è dichiarata dentro un’altra, come in questi esempi, la classe esterna vede comunque i campi `private`; in file separati no.

```java
class Conto {
    private double saldo;

    void versa(double importo) {
        if (importo > 0) saldo += importo;
    }
    double saldo() { return saldo; }
}

var conto = new Conto();
conto.versa(50);
conto.versa(-20);
System.out.println(conto.saldo());
```

```uscita
50.0
```

## Scrivere getter e setter {#oggetto-getter-setter}
sintassi: Tipo getCampo() { … } · void setCampo(Tipo valore) { … }
cosa: Il getter legge il campo privato, il setter lo modifica. Il vantaggio rispetto a un campo pubblico è poter controllare o trasformare il valore in scrittura.
cerca: getter setter accessori proprietà get set incapsulamento javabean campo privato
concetto: oggetto.proprieta
livello: base

```java
class Contatto {
    private String nome = "";

    String getNome() { return nome; }
    void setNome(String nome) { this.nome = nome.strip(); }
}

var c = new Contatto();
c.setNome("  Anna ");
System.out.println("[" + c.getNome() + "]");
```

```uscita
[Anna]
```

## Creare un oggetto immutabile con final {#oggetto-immutabile}
sintassi: private final tipo campo;
cosa: Un campo `final` si assegna una sola volta, nel costruttore. Senza setter, l’oggetto non cambia mai: le operazioni restituiscono un oggetto nuovo.
cerca: immutabile final campo non modificabile oggetto costante thread-safe value object
concetto: oggetto.sola-lettura
livello: medio

```java
class Prezzo {
    private final int centesimi;

    Prezzo(int centesimi) { this.centesimi = centesimi; }
    int centesimi() { return centesimi; }
    Prezzo piuIva() { return new Prezzo(centesimi * 122 / 100); }
}

var netto = new Prezzo(10000);
var lordo = netto.piuIva();
System.out.println(netto.centesimi() + " " + lordo.centesimi());
```

```uscita
10000 12200
```

## Rappresentare un oggetto come testo {#oggetto-to-string}
sintassi: @Override public String toString() { … }
cosa: `println` e la concatenazione chiamano `toString()`. Quello predefinito stampa il nome della classe e un codice come `Contatto@1b6d3586`: ridefiniscilo per un testo leggibile.
cerca: tostring stampare oggetto testo rappresentazione override println debug classe@hash
concetto: oggetto.testo
livello: base

```java
class Contatto {
    String nome;
    Contatto(String nome) { this.nome = nome; }

    @Override
    public String toString() {
        return "Contatto[" + nome + "]";
    }
}
System.out.println(new Contatto("Anna"));
```

```uscita
Contatto[Anna]
```

## Definire quando due oggetti sono uguali {#oggetto-equals-hashcode}
sintassi: @Override public boolean equals(Object o) · @Override public int hashCode()
cosa: Senza `equals` due oggetti sono uguali solo se sono lo stesso oggetto. Ridefiniscilo per confrontare i campi e ridefinisci anche `hashCode`, con gli stessi campi: servono a `HashSet` e `HashMap`.
cerca: equals hashcode uguaglianza oggetti confronto hash objects.hash set map contratto
concetto: oggetto.uguaglianza
livello: medio
vedi: java.record-base
ex: pl:java/java-ref-tipi-collezioni#5

Un `record` genera `equals` e `hashCode` da solo.

```java
import java.util.Objects;

class Punto {
    final int x, y;
    Punto(int x, int y) { this.x = x; this.y = y; }

    @Override public boolean equals(Object o) {
        return o instanceof Punto p && x == p.x && y == p.y;
    }
    @Override public int hashCode() { return Objects.hash(x, y); }
}
var a = new Punto(1, 2);
var b = new Punto(1, 2);
System.out.println(a.equals(b) + " " + (a.hashCode() == b.hashCode()) + " " + (a == b));
```

```uscita
true true false
```

## Usare campi e metodi statici {#oggetto-static}
sintassi: static tipo campo · static tipo metodo() · Classe.nome
cosa: Un membro `static` appartiene alla classe, non al singolo oggetto: è condiviso e si usa come `Classe.nome`. Un metodo statico non può usare i campi dell’istanza.
cerca: static statico campo classe condiviso contatore metodo statico variabile di classe
concetto: oggetto.metodo-statico
livello: base

```java
class Contatto {
    static int totale = 0;

    Contatto() { totale++; }
    static String descrizione() { return totale + " contatti"; }
}

new Contatto();
new Contatto();
System.out.println(Contatto.descrizione());
```

```uscita
2 contatti
```

## Estendere una classe con extends {#oggetto-extends}
sintassi: class Figlia extends Base { Figlia() { super(…); } }
cosa: La sottoclasse eredita campi e metodi della superclasse. `super(…)` richiama il costruttore della base e deve essere la prima istruzione. Java ammette una sola superclasse.
cerca: extends ereditarietà sottoclasse superclasse super classe base ereditare estendere
concetto: oggetto.eredita
livello: base
ex: pl:java/java-ref-tipi-collezioni#2

```java
class Persona {
    String nome;
    Persona(String nome) { this.nome = nome; }
    String presentati() { return "Sono " + nome; }
}

class Studente extends Persona {
    Studente(String nome) { super(nome); }
}

System.out.println(new Studente("Anna").presentati());
```

```uscita
Sono Anna
```

## Ridefinire un metodo con @Override {#oggetto-override}
sintassi: @Override tipo metodo(…) { … } · super.metodo()
cosa: La sottoclasse può sostituire un metodo ereditato. `@Override` fa controllare al compilatore che esista davvero nella base. Il metodo giusto viene scelto in base al tipo reale dell’oggetto.
cerca: override ridefinire sovrascrivere metodo polimorfismo super annotazione sottoclasse
concetto: oggetto.sovrascrivi
livello: base

```java
class Animale {
    String verso() { return "..."; }
}
class Cane extends Animale {
    @Override String verso() { return "Bau"; }
}

Animale[] animali = {new Animale(), new Cane()};
for (Animale a : animali) {
    System.out.println(a.verso());
}
```

```uscita
...
Bau
```

## Dichiarare una classe astratta {#oggetto-astratta}
sintassi: abstract class Nome { abstract tipo metodo(); }
cosa: Una classe `abstract` non si può istanziare: fa da base per altre. I suoi metodi `abstract` non hanno corpo e le sottoclassi devono implementarli.
cerca: abstract astratta classe astratta metodo astratto base non istanziabile template
livello: medio

```java
abstract class Forma {
    abstract double area();
    String descrivi() { return "area " + area(); }
}
class Quadrato extends Forma {
    double lato;
    Quadrato(double lato) { this.lato = lato; }
    double area() { return lato * lato; }
}

System.out.println(new Quadrato(3).descrivi());
```

```uscita
area 9.0
```

## Definire un’interfaccia {#interfaccia-base}
sintassi: interface Nome { tipo metodo(); default tipo altro() { … } }
cosa: Un’interfaccia elenca i metodi che una classe deve avere, senza il corpo. Un metodo `default` ha già un’implementazione, che le classi possono usare o ridefinire.
cerca: interface interfaccia contratto default metodo definire astrazione
concetto: interfaccia.definisci
livello: base
vedi: java.oggetto-polimorfismo, java.interfaccia-default
ex: pl:java/java-ref-tipi-collezioni#1

```java
interface Salutabile {
    String nome();

    default String saluta() {
        return "Ciao, " + nome();
    }
}
class Persona implements Salutabile {
    public String nome() { return "Anna"; }
}

System.out.println(new Persona().saluta());
```

```uscita
Ciao, Anna
```

## Usare oggetti diversi con la stessa interfaccia {#oggetto-polimorfismo}
sintassi: class Nome implements Interfaccia1, Interfaccia2
cosa: Una variabile del tipo dell’interfaccia può contenere qualsiasi oggetto che la implementa. I metodi implementati devono essere `public`; una classe può implementare più interfacce.
cerca: implements implementare interfaccia più interfacce polimorfismo classe contratto
concetto: interfaccia.implementa
livello: base
vedi: java.interfaccia-base

```java
interface Forma { double area(); }

class Quadrato implements Forma {
    public double area() { return 4; }
}
class Cerchio implements Forma {
    public double area() { return 3; }
}

Forma[] forme = {new Quadrato(), new Cerchio()};
double totale = 0;
for (Forma f : forme) totale += f.area();
System.out.println(totale);
```

```uscita
7.0
```

## Definire un elenco di valori fissi con enum {#enum-campi}
sintassi: enum Nome { A("x"), B("y"); campi; costruttore }
cosa: Un `enum` è un tipo con un numero fisso di costanti. Può avere campi, costruttore e metodi. `values()` le elenca, `valueOf` cerca per nome, `ordinal()` dà la posizione.
cerca: enum enumerazione costanti valori fissi values valueof ordinal campi costruttore
concetto: variabile.enumerazione
livello: base
vedi: java.switch-enum

```java
enum Gruppo {
    FAMIGLIA("Famiglia"), AMICI("Amici"), LAVORO("Lavoro");

    private final String etichetta;

    Gruppo(String etichetta) { this.etichetta = etichetta; }
    String etichetta() { return etichetta; }
}

for (Gruppo g : Gruppo.values()) {
    System.out.println(g + " -> " + g.etichetta());
}
System.out.println(Gruppo.valueOf("AMICI").ordinal());
```

```uscita
FAMIGLIA -> Famiglia
AMICI -> Amici
LAVORO -> Lavoro
1
```

## Definire una struttura dati con record {#record-base}
sintassi: record Nome(tipo campo, tipo campo) {}
cosa: Un `record` è una classe immutabile compatta: il compilatore crea costruttore, accessori (`nome()`), `equals`, `hashCode` e `toString`. Ideale per i dati senza comportamento.
cerca: record struttura dati immutabile dto accessori equals tostring contenitore dati java 16
concetto: oggetto.struttura-dati
livello: base
da: Java 16
ex: pl:java/java-classi-errori#2

I campi di un record sono `final`: per cambiare un valore crei un record nuovo.

```java
record Contatto(String nome, String citta) {}

var a = new Contatto("Anna", "Roma");
var b = new Contatto("Anna", "Roma");
System.out.println(a);
System.out.println(a.nome() + " " + a.equals(b));
```

```uscita
Contatto[nome=Anna, citta=Roma]
Anna true
```

## Controllare i valori di un record {#record-costruttore-compatto}
sintassi: record Nome(…) { Nome { controlli } }
cosa: Il costruttore compatto non ripete i parametri: gira prima dell’assegnazione dei campi e lancia un’eccezione se i valori non vanno bene. Un record può avere anche metodi propri.
cerca: record costruttore compatto validare controllo parametri illegalargumentexception metodo
livello: medio
da: Java 16
vedi: java.record-compatto, java.record-base

```java
record Intervallo(int da, int a) {
    Intervallo {
        if (da > a) throw new IllegalArgumentException("da maggiore di a");
    }
    int durata() { return a - da; }
}

System.out.println(new Intervallo(3, 10).durata());
try {
    new Intervallo(5, 1);
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage());
}
```

```uscita
7
da maggiore di a
```

## Copiare un oggetto con un costruttore di copia {#oggetto-copia}
sintassi: Nome(Nome altro) { this(altro.campo); }
cosa: `b = a` copia solo il riferimento. Un costruttore che riceve un altro oggetto dello stesso tipo ne crea una copia indipendente; se un campo è un oggetto, copia anche quello.
cerca: copiare oggetto clone copia costruttore di copia profonda superficiale duplicare
concetto: oggetto.copia
livello: medio

```java
class Contatto {
    String nome;
    Contatto(String nome) { this.nome = nome; }
    Contatto(Contatto altro) { this(altro.nome); }
}

var a = new Contatto("Anna");
var b = new Contatto(a);
b.nome = "Marco";
System.out.println(a.nome + " " + b.nome);
```

```uscita
Anna Marco
```
