---
argomento: condizioni
titolo: Condizioni
intro: if, else, switch classico, switch come espressione e pattern matching.
---

## Eseguire codice solo se una condizione è vera {#if-semplice}
sintassi: if (condizione) { … }
cosa: Il blocco gira solo se la condizione è `true`. In Java la condizione deve essere un `boolean`: un numero o un testo non valgono come vero o falso.
cerca: if condizione se vero boolean blocco parentesi
concetto: condizione.se
livello: base

```java
int minuti = 12;
if (minuti > 10) {
    System.out.println("Chiamata lunga");
}
```

```uscita
Chiamata lunga
```

## Scegliere tra due strade con if … else {#if-else}
sintassi: if (condizione) { … } else { … }
cosa: Esegue il primo blocco se la condizione è vera, altrimenti il secondo. Metti sempre le graffe, anche con una sola istruzione.
cerca: if else altrimenti due strade ramo condizione binario
concetto: condizione.se-altrimenti
livello: base
ex: pl:java/java-flusso-funzioni#1

```java
int eta = 17;
if (eta >= 18) {
    System.out.println("Maggiorenne");
} else {
    System.out.println("Minorenne");
}
```

```uscita
Minorenne
```

## Scegliere tra più condizioni con else if {#else-if}
sintassi: if (a) { … } else if (b) { … } else { … }
cosa: Le condizioni si provano dall’alto: appena una è vera, esegue il suo blocco e salta le altre. L’ordine conta: parti dal caso più restrittivo.
cerca: else if catena più condizioni fasce scaglioni voto
concetto: condizione.catena
livello: base

```java
int voto = 24;
if (voto >= 30) {
    System.out.println("Ottimo");
} else if (voto >= 18) {
    System.out.println("Sufficiente");
} else {
    System.out.println("Insufficiente");
}
```

```uscita
Sufficiente
```

## Scegliere in base a un valore con switch {#switch-classico}
sintassi: switch (valore) { case x: … break; default: … }
cosa: Confronta un valore con più casi. Ogni caso termina con `break`: se lo dimentichi, l’esecuzione continua nel caso successivo. Casi senza istruzioni si raggruppano.
cerca: switch case break default caduta fall-through scelta valore
concetto: condizione.switch
livello: base
vedi: java.switch-espressione
ex: pl:java/java-flusso-funzioni#3

```java
int giorno = 3;
switch (giorno) {
    case 1:
    case 2:
        System.out.println("Inizio settimana");
        break;
    case 3:
        System.out.println("Metà settimana");
        break;
    default:
        System.out.println("Altro");
}
```

```uscita
Metà settimana
```

## Scegliere un valore con switch come espressione {#switch-espressione}
sintassi: var = switch (valore) { case a, b -> risultato; default -> altro; };
cosa: Con la freccia `->` lo `switch` produce un valore e non ha caduta: niente `break`. Più valori per lo stesso caso si separano con la virgola. Serve sempre un `default`, oppure tutti i casi possibili.
cerca: switch expression freccia arrow espressione valore moderno senza break
concetto: condizione.switch
livello: base
da: Java 14
vedi: java.switch-classico, java.switch-yield
ex: pl:java/java-flusso-funzioni#3

```java
int giorno = 6;
String tipo = switch (giorno) {
    case 6, 7 -> "fine settimana";
    case 1, 2, 3, 4, 5 -> "giorno lavorativo";
    default -> "non valido";
};
System.out.println(tipo);
```

```uscita
fine settimana
```

## Scrivere più istruzioni in un caso con yield {#switch-yield}
sintassi: case x -> { …; yield valore; }
cosa: Quando un caso dello `switch` espressione ha bisogno di più righe, usa le graffe e restituisci il valore con `yield`.
cerca: yield blocco switch espressione più istruzioni valore restituire caso
livello: medio
da: Java 14
vedi: java.switch-espressione

```java
String citta = "Milano";
int prefisso = switch (citta) {
    case "Roma" -> 6;
    case "Milano" -> {
        int base = 1;
        yield base + 1;
    }
    default -> 0;
};
System.out.println(prefisso);
```

```uscita
2
```

## Coprire tutti i valori di un enum {#switch-enum}
sintassi: switch (valoreEnum) { case A -> …; case B -> …; }
cosa: Se elenchi tutte le costanti di un `enum` in uno `switch` espressione, il `default` non serve. Se aggiungi una costante, il compilatore segnala dove manca il caso.
cerca: switch enum esaustivo exhaustive default costanti gruppo compilatore
livello: medio
da: Java 14
vedi: java.enum-campi

```java
enum Gruppo { FAMIGLIA, AMICI, LAVORO }

Gruppo gruppo = Gruppo.AMICI;
String saluto = switch (gruppo) {
    case FAMIGLIA -> "Ciao!";
    case AMICI -> "Ehi!";
    case LAVORO -> "Buongiorno";
};
System.out.println(saluto);
```

```uscita
Ehi!
```

## Scegliere in base alla forma del valore {#switch-pattern}
sintassi: case Tipo variabile when condizione -> …
cosa: Lo `switch` può controllare il tipo di un oggetto e darne un nome (`Integer n`), con una condizione extra `when`. Gestisce anche `null` con `case null`.
cerca: pattern matching switch tipo when guard case null instanceof forma oggetto
concetto: condizione.pattern-matching
livello: medio
da: Java 21
vedi: java.op-instanceof

Metti prima i casi più specifici: un caso già coperto da uno precedente non compila.

```java
Object valore = 42;
String descrizione = switch (valore) {
    case Integer n when n > 40 -> "intero grande: " + n;
    case Integer n -> "intero: " + n;
    case String s -> "testo di " + s.length() + " lettere";
    case null -> "niente";
    default -> "altro";
};
System.out.println(descrizione);
```

```uscita
intero grande: 42
```

## Verificare che un numero sia in un intervallo {#condizione-intervallo}
sintassi: x >= minimo && x <= massimo
cosa: Non esiste il confronto a catena `1 <= x <= 10`: scrivi due confronti uniti da `&&`. Per un intervallo che si ripete conviene un metodo con un nome chiaro.
cerca: intervallo range tra minimo massimo compreso condizione numero dentro
livello: base
vedi: java.numero-clamp

```java
int eta = 30;
boolean lavorativa = eta >= 18 && eta <= 65;
System.out.println(lavorativa);
System.out.println(eta < 18 || eta > 65);
```

```uscita
true
false
```

## Verificare se un valore è tra quelli ammessi {#condizione-in-elenco}
sintassi: List.of(a, b, c).contains(valore)
cosa: Evita una lunga catena di `||`. Per elenchi grandi usa un `Set`, che cerca più in fretta. Con `List.of` e `Set.of` il valore cercato non può essere `null`.
cerca: in elenco contains ammessi valori lista insieme set verificare appartenenza
livello: base

`Set.of(...).contains(null)` lancia `NullPointerException`.

```java
import java.util.Set;

var citta = Set.of("Roma", "Milano", "Torino");
String scelta = "Milano";
System.out.println(citta.contains(scelta));
System.out.println(citta.contains("Napoli"));
```

```uscita
true
false
```
