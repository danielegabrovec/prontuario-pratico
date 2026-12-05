---
argomento: generici
titolo: Generici e interfacce
intro: Metodi e classi generici, wildcard, interfacce con metodi default e static.
---

## Scrivere un metodo generico {#generico-metodo}
sintassi: static <T> T primo(List<T> elenco)
cosa: Il parametro di tipo `<T>` prima del tipo di ritorno fa funzionare lo stesso metodo con qualsiasi tipo di lista.
cerca: generics template parametro tipo type parameter inferenza elemento
concetto: interfaccia.generico-funzione
livello: base
vedi: java.generico-classe, java.generico-vincolo

Il compilatore ricava `T` dagli argomenti; se serve lo scrivi tu: `Principale.<String>primo(nomi)`.

```java
import java.util.List;

public class Principale {
    static <T> T primo(List<T> elenco) {
        return elenco.get(0);
    }

    public static void main(String[] args) {
        String nome = primo(List.of("Anna", "Marco"));
        int numero = primo(List.of(7, 8, 9));
        System.out.println(nome + " " + numero);
    }
}
```

```uscita
Anna 7
```

## Scrivere una classe generica {#generico-classe}
sintassi: class Scatola<T> { private T valore; }
cosa: Una classe con parametro di tipo conserva valori di un tipo scelto da chi la usa, senza `Object` e senza cast.
cerca: generics classe parametrica contenitore tipo template box
concetto: interfaccia.generico-tipo
livello: base
vedi: java.generico-diamante, java.generico-metodo

`Scatola<int>` non compila: i generici accettano solo tipi riferimento, quindi usa `Integer`.

```java
class Scatola<T> {
    private final T valore;
    Scatola(T valore) { this.valore = valore; }
    T leggi() { return valore; }
}

Scatola<String> nome = new Scatola<>("Anna");
Scatola<Integer> eta = new Scatola<>(34);
System.out.println(nome.leggi() + " " + (eta.leggi() + 1));
```

```uscita
Anna 35
```

## Limitare T con extends {#generico-vincolo}
sintassi: static <T extends Comparable<T>> T massimo(T a, T b)
cosa: Il vincolo `extends` restringe i tipi ammessi e permette di usare i metodi del tipo limite, qui `compareTo`.
cerca: bounded type parameter vincolo limite comparable upper bound confronto
concetto: interfaccia.vincolo
livello: medio
vedi: java.generico-vincolo-multiplo, java.generico-metodo

Con `extends` vale sia per classi sia per interfacce: non esiste `implements` dentro le parentesi angolari.

```java
public class Confronto {
    static <T extends Comparable<T>> T massimo(T a, T b) {
        return a.compareTo(b) >= 0 ? a : b;
    }

    public static void main(String[] args) {
        System.out.println(massimo(3, 9));
        System.out.println(massimo("Anna", "Marco"));
    }
}
```

```uscita
9
Marco
```

## Vincoli multipli con & {#generico-vincolo-multiplo}
sintassi: <T extends Number & Comparable<T>>
cosa: Con `&` il tipo deve rispettare più vincoli insieme; la classe, se c’è, va scritta per prima.
cerca: intersection type più limiti multiple bounds number comparable
concetto: interfaccia.vincolo
livello: avanzato
vedi: java.generico-vincolo

```java
import java.util.List;

public class Somma {
    static <T extends Number & Comparable<T>> T maggiore(List<T> elenco) {
        T migliore = elenco.get(0);
        for (T x : elenco) if (x.compareTo(migliore) > 0) migliore = x;
        System.out.println(migliore.doubleValue() / 2);
        return migliore;
    }

    public static void main(String[] args) {
        maggiore(List.of(4, 10, 6));
    }
}
```

```uscita
5.0
```

## Leggere da una lista con ? extends {#generico-wildcard-extends}
sintassi: List<? extends Number>
cosa: La wildcard `? extends T` accetta liste di `T` o di suoi sottotipi, ma da quella lista puoi solo leggere.
cerca: wildcard covarianza producer extends upper bounded lista numeri pecs
livello: medio
vedi: java.generico-wildcard-super, java.generico-wildcard-libera

`List<Integer>` non è una `List<Number>`: la wildcard è il modo di scrivere un metodo che le accetta entrambe.

```java
import java.util.List;

public class Totale {
    static double somma(List<? extends Number> numeri) {
        double totale = 0;
        for (Number n : numeri) totale += n.doubleValue();
        return totale;
    }

    public static void main(String[] args) {
        System.out.println(somma(List.of(1, 2, 3)));
        System.out.println(somma(List.of(1.5, 2.5)));
    }
}
```

```uscita
6.0
4.0
```

## Scrivere in una lista con ? super {#generico-wildcard-super}
sintassi: List<? super Integer>
cosa: La wildcard `? super T` accetta liste di `T` o dei suoi supertipi: puoi aggiungere `T`, ma leggi solo `Object`.
cerca: wildcard controvarianza consumer super lower bounded aggiungere scrivere pecs
livello: avanzato
vedi: java.generico-wildcard-extends

Regola «PECS»: Producer Extends, Consumer Super.

```java
import java.util.ArrayList;
import java.util.List;

public class Riempi {
    static void aggiungiTre(List<? super Integer> destinazione) {
        for (int i = 1; i <= 3; i++) destinazione.add(i);
    }

    public static void main(String[] args) {
        List<Number> numeri = new ArrayList<>();
        aggiungiTre(numeri);
        System.out.println(numeri);
    }
}
```

```uscita
[1, 2, 3]
```

## Accettare una lista di qualunque tipo {#generico-wildcard-libera}
sintassi: List<?>
cosa: `List<?>` accetta una lista di qualsiasi tipo; gli elementi si leggono come `Object` e non puoi aggiungerne.
cerca: wildcard illimitata unbounded qualsiasi tipo stampa lista ignota
livello: medio
vedi: java.generico-wildcard-extends

```java
import java.util.List;

public class Stampa {
    static void stampaTutti(List<?> elenco) {
        for (Object x : elenco) System.out.print(x + " ");
        System.out.println("(" + elenco.size() + ")");
    }

    public static void main(String[] args) {
        stampaTutti(List.of("Anna", "Luca"));
        stampaTutti(List.of(1, 2, 3));
    }
}
```

```uscita
Anna Luca (2)
1 2 3 (3)
```

## Lasciare dedurre i tipi con il diamante {#generico-diamante}
sintassi: new ArrayList<>()
cosa: Il diamante `<>` fa dedurre al compilatore gli argomenti di tipo dalla dichiarazione, così non li ripeti.
cerca: diamond operator inferenza tipo new generics var ripetere
livello: base
vedi: java.generico-classe

Con `var` il diamante da solo darebbe `ArrayList<Object>`: scrivi il tipo a sinistra o dentro le parentesi.

```java
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

List<String> nomi = new ArrayList<>();
Map<String, Integer> eta = new HashMap<>();
nomi.add("Anna");
eta.put("Anna", 34);
System.out.println(nomi + " " + eta);
```

```uscita
[Anna] {Anna=34}
```

## Cosa succede ai generici a runtime {#generico-cancellazione}
sintassi: lista.getClass()
cosa: I generici sono cancellati dal compilatore (type erasure): a runtime `List<String>` e `List<Integer>` sono la stessa classe.
cerca: type erasure cancellazione runtime instanceof reificati getClass generics
livello: avanzato
vedi: java.generico-classe

Per questo `x instanceof List<String>` non compila e non puoi fare `new T()` o `new T[10]`.

```java
import java.util.ArrayList;
import java.util.List;

List<String> testi = new ArrayList<>();
List<Integer> numeri = new ArrayList<>();
System.out.println(testi.getClass() == numeri.getClass());
System.out.println(testi.getClass().getSimpleName());
```

```uscita
true
ArrayList
```

## Risolvere il conflitto tra due metodi default {#interfaccia-default}
sintassi: Interfaccia.super.metodo()
cosa: Se una classe eredita lo stesso metodo `default` da due interfacce, deve ridefinirlo e può richiamare quello che vuole con `Interfaccia.super.metodo()`.
cerca: default method conflitto diamante due interfacce Interfaccia.super ereditarietà multipla
livello: avanzato
vedi: java.interfaccia-static, java.oggetto-polimorfismo

Aggiungere un `default` a un’interfaccia esistente non rompe le classi che la implementano: è il motivo per cui esiste.

```java
interface Telefonabile {
    default String contatta() { return "chiamo"; }
}
interface Scrivibile {
    default String contatta() { return "scrivo"; }
}
class Contatto implements Telefonabile, Scrivibile {
    public String contatta() { return Telefonabile.super.contatta() + " e " + Scrivibile.super.contatta(); }
}

System.out.println(new Contatto().contatta());
```

```uscita
chiamo e scrivo
```

## Mettere funzioni di utilità nell’interfaccia {#interfaccia-static}
sintassi: static tipo metodo() { … }
cosa: Un metodo `static` di interfaccia si chiama con il nome dell’interfaccia e non viene ereditato dalle classi.
cerca: static method interface metodo statico factory utilità
livello: medio
vedi: java.interfaccia-default

```java
interface Telefono {
    String numero();

    static Telefono di(String cifre) {
        return () -> "333 " + cifre;
    }
}

Telefono t = Telefono.di("000 0101");
System.out.println(t.numero());
```

```uscita
333 000 0101
```

## Scrivere un’interfaccia generica {#interfaccia-generica}
sintassi: interface Convertitore<DA, A> { A converti(DA valore); }
cosa: Un’interfaccia può avere parametri di tipo: chi la implementa decide i tipi concreti.
cerca: generic interface interfaccia generica parametri tipo convertitore repository
concetto: interfaccia.generico-tipo
livello: medio
vedi: java.generico-classe, java.oggetto-polimorfismo

```java
interface Convertitore<DA, A> {
    A converti(DA valore);
}

class TestoInLunghezza implements Convertitore<String, Integer> {
    public Integer converti(String valore) { return valore.length(); }
}

Convertitore<String, Integer> c = new TestoInLunghezza();
System.out.println(c.converti("Giulia Amato"));
```

```uscita
12
```
