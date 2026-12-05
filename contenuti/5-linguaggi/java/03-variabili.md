---
argomento: variabili
titolo: Variabili, costanti e tipi
intro: I tipi primitivi e i wrapper, var, final, conversioni, null e i letterali.
---

## Dichiarare una variabile {#variabile-dichiara}
sintassi: tipo nome = valore;
cosa: In Java ogni variabile ha un tipo dichiarato. I tipi base sono `int`, `double`, `boolean`, `char`; `String` è una classe.
cerca: dichiarare variabile int double boolean string assegnare inizializzare
concetto: variabile.dichiara
livello: base
vedi: java.variabile-var, java.tipi-primitivi
ex: pl:java/java-basi#2

I nomi si scrivono in camelCase: `numeroChiamate`, non `numero_chiamate`.

```java
int eta = 25;
double prezzo = 19.5;
boolean attivo = true;
String nome = "Anna";
System.out.println(nome + " " + eta + " " + prezzo + " " + attivo);
```

```uscita
Anna 25 19.5 true
```

## Conoscere i tipi primitivi {#tipi-primitivi}
sintassi: byte short int long float double char boolean
cosa: Sono otto: quattro interi (`byte`, `short`, `int`, `long`), due decimali (`float`, `double`), `char` e `boolean`. Ognuno ha una classe con i suoi limiti, come `Integer.MAX_VALUE`.
cerca: byte short long float limiti massimo minimo max_value intervallo dimensione
livello: base
vedi: java.variabile-dichiara, java.letterali-numerici

Per i numeri interi usa `int`, per i decimali `double`; `long` quando `int` è troppo piccolo.

```java
System.out.println(Byte.MAX_VALUE);
System.out.println(Short.MAX_VALUE);
System.out.println(Integer.MAX_VALUE);
System.out.println(Long.MAX_VALUE);
System.out.println(Double.MAX_VALUE);
```

```uscita
127
32767
2147483647
9223372036854775807
1.7976931348623157E308
```

## Lasciare dedurre il tipo con var {#variabile-var}
sintassi: var nome = valore;
cosa: Per le variabili locali il compilatore deduce il tipo dall’espressione a destra. Il tipo resta fisso: `var` non rende Java dinamico.
cerca: var inferenza tipo dedotto local variable type inference diamond
concetto: variabile.tipo-inferito
livello: base
da: Java 10
ex: pl:java/java-basi#3

`var` richiede un valore iniziale e non vale per campi, parametri o valori di ritorno.

```java
import java.util.ArrayList;

var nome = "Anna";
var contatori = new ArrayList<Integer>();
contatori.add(3);
System.out.println(nome.length() + " " + contatori);
```

```uscita
4 [3]
```

## Dichiarare una costante con final {#costante-final}
sintassi: final tipo NOME = valore;
cosa: `final` impedisce di assegnare di nuovo la variabile. Il valore dei campi di un oggetto `final` però può ancora cambiare: è il riferimento a essere bloccato.
cerca: final costante immutabile non modificabile riassegnazione const
concetto: variabile.costante
livello: base
vedi: java.costante-static-final
ex: pl:java/java-basi#3

Riassegnare una variabile `final` è un errore di compilazione.

```java
import java.util.ArrayList;

final int limite = 100;
final var nomi = new ArrayList<String>();
nomi.add("Anna");
System.out.println(limite + " " + nomi);
```

```uscita
100 [Anna]
```

## Dichiarare una costante di classe {#costante-static-final}
sintassi: static final tipo NOME = valore;
cosa: Una costante condivisa da tutta la classe si dichiara `static final` e si scrive in maiuscolo con il trattino basso. Si usa come `Classe.NOME`.
cerca: static final costante classe maiuscolo costanti globali
concetto: variabile.costante
livello: base
vedi: java.costante-final

```java
public class Voce {
    static final double IVA = 0.22;
    static final String VALUTA = "EUR";

    public static void main(String[] args) {
        double netto = 100;
        System.out.println(netto * (1 + IVA) + " " + VALUTA);
    }
}
```

```uscita
122.0 EUR
```

## Convertire tra tipi numerici con un cast {#cast-numerici}
sintassi: (tipo) valore
cosa: Da un tipo piccolo a uno grande la conversione è automatica. Da uno grande a uno piccolo serve il cast `(int)`: la parte decimale viene tagliata e i valori fuori intervallo si riavvolgono.
cerca: cast conversione narrowing widening troncamento int double byte
concetto: variabile.converti-tipo
livello: base
vedi: java.numero-arrotonda

Il cast da `double` a `int` taglia, non arrotonda.

```java
int a = 7;
double d = a;
double prezzo = 9.99;
int tagliato = (int) prezzo;
byte piccolo = (byte) 200;
System.out.println(d + " " + tagliato + " " + piccolo);
```

```uscita
7.0 9 -56
```

## Usare i wrapper e l’autoboxing {#autoboxing}
sintassi: Integer, Double, Boolean, Character
cosa: Ogni primitivo ha una classe wrapper (`int` → `Integer`). Le collezioni accettano solo oggetti: Java converte da solo con l’autoboxing e l’unboxing.
cerca: wrapper integer boxing unboxing primitivi oggetti generics list int
livello: medio
vedi: java.valore-nullo

```java
import java.util.ArrayList;

var numeri = new ArrayList<Integer>();
numeri.add(5);
int primo = numeri.get(0);
Integer scatola = 8;
System.out.println(primo + scatola);
```

```uscita
13
```

## Rappresentare un valore che manca {#valore-nullo}
sintassi: Tipo variabile = null;
cosa: Un riferimento (`String`, `Integer`, qualunque oggetto) può valere `null`, cioè nessun oggetto. I primitivi non possono essere `null`.
cerca: null nullo assente npe nullpointerexception unboxing mancante
concetto: variabile.nullo
livello: base
vedi: java.controlla-nullo

Convertire un `Integer` nullo in `int` lancia una `NullPointerException`.

```java
Integer eta = null;
System.out.println(eta);
try {
    int copia = eta;
    System.out.println(copia);
} catch (NullPointerException e) {
    System.out.println("null non diventa int");
}
```

```uscita
null
null non diventa int
```

## Controllare se un valore manca {#controlla-nullo}
sintassi: valore == null · Objects.isNull(valore)
cosa: Confronta con `null` usando `==`. Con `Objects.requireNonNull` fermi subito il programma se un parametro obbligatorio manca.
cerca: null check isnull requirenonnull verificare nullo objects NullPointerException npe
concetto: variabile.controlla-nullo
livello: base
vedi: java.valore-di-riserva

```java
import java.util.Objects;

String citta = null;
System.out.println(citta == null);
System.out.println(Objects.isNull(citta));
try {
    Objects.requireNonNull(citta, "la città è obbligatoria");
} catch (NullPointerException e) {
    System.out.println(e.getMessage());
}
```

```uscita
true
true
la città è obbligatoria
```

## Usare un valore di riserva {#valore-di-riserva}
sintassi: Objects.requireNonNullElse(valore, riserva)
cosa: Restituisce il valore se non è `null`, altrimenti la riserva. Evita un `if` quando ti serve solo un valore predefinito.
cerca: default predefinito fallback null objects requirenonnullelse ternario
concetto: variabile.valore-riserva
livello: base
da: Java 9
vedi: java.controlla-nullo

```java
import java.util.Objects;

String citta = null;
String mostrata = Objects.requireNonNullElse(citta, "sconosciuta");
System.out.println(mostrata);
```

```uscita
sconosciuta
```

## Usare il tipo char {#tipo-char}
sintassi: char lettera = 'A';
cosa: Un `char` è un singolo carattere tra apici singoli e vale anche come numero (il suo codice Unicode). La classe `Character` ha i metodi di controllo.
cerca: char carattere codice unicode ascii isdigit isletter lettera cifra apice
livello: base

Con `'A' + 1` ottieni un `int`: per riavere un carattere serve il cast `(char)`.

```java
char lettera = 'A';
int codice = lettera;
char dopo = (char) (lettera + 1);
System.out.println(codice + " " + dopo);
System.out.println(Character.isDigit('7') + " " + Character.isLetter('7'));
```

```uscita
65 B
true false
```

## Scrivere i letterali numerici {#letterali-numerici}
sintassi: 3_000L · 3.5f · 0xFF · 0b1010
cosa: Il suffisso `L` indica un `long`, `f` un `float`. Il trattino basso separa le cifre; `0x` è esadecimale e `0b` binario.
cerca: letterali long float esadecimale binario underscore suffisso 1_000_000 costante numerica
livello: base
vedi: java.tipi-primitivi

Senza `L`, un numero oltre 2147483647 non compila.

```java
long grande = 3_000_000_000L;
float pi = 3.14f;
int esa = 0xFF;
int bin = 0b1010;
System.out.println(grande + " " + pi + " " + esa + " " + bin);
```

```uscita
3000000000 3.14 255 10
```

## Conoscere il tipo di un valore {#tipo-di}
sintassi: valore.getClass().getSimpleName()
cosa: Restituisce il nome della classe a tempo di esecuzione. Funziona sugli oggetti: i primitivi vengono prima incapsulati nel wrapper.
cerca: tipo classe getclass getsimplename typeof reflection runtime nome tipo
concetto: variabile.tipo-di
livello: medio

```java
Object[] valori = {42, 3.5, "testo", 'x', true};
for (Object valore : valori) {
    System.out.println(valore.getClass().getSimpleName());
}
```

```uscita
Integer
Double
String
Character
Boolean
```

## Convertire un testo in numero {#testo-in-numero}
sintassi: Integer.parseInt(testo) · Double.parseDouble(testo)
cosa: Legge un numero da un testo. Se il testo non è un numero valido lancia `NumberFormatException`; gli spazi attorno non sono ammessi.
cerca: parseint parsedouble stringa in intero numberformatexception convertire valueof long
concetto: variabile.testo-in-numero
livello: base
vedi: java.intero-sicuro
ex: pl:java/java-basi#5

Il punto è il separatore decimale per `parseDouble`: `"3,5"` non vale.

```java
int numero = Integer.parseInt("42");
double decimale = Double.parseDouble("3.5");
System.out.println(numero + 1);
System.out.println(decimale * 2);
```

```uscita
43
7.0
```

## Convertire un numero in testo {#numero-in-testo}
sintassi: String.valueOf(numero) · Integer.toString(numero)
cosa: `String.valueOf` accetta qualsiasi tipo. Il modo più corto, `"" + numero`, funziona ma si legge peggio.
cerca: valueof tostring intero in stringa concatenare numero testo
concetto: variabile.numero-in-testo
livello: base

```java
int chiamate = 12;
String testo = String.valueOf(chiamate);
System.out.println(testo.length());
System.out.println(Integer.toString(255, 16));
```

```uscita
2
ff
```

## Conoscere il valore iniziale di campi e array {#valori-iniziali}
sintassi: new int[3] · campo non assegnato
cosa: I campi di una classe e gli elementi di un array hanno un valore predefinito: `0`, `0.0`, `false`, `'\0'` o `null`. Le variabili locali invece non lo hanno e vanno assegnate.
cerca: default valore predefinito zero null array campo non inizializzato
livello: medio

Usare una variabile locale non assegnata è un errore di compilazione.

```java
int[] numeri = new int[3];
boolean[] flag = new boolean[2];
String[] nomi = new String[2];
System.out.println(java.util.Arrays.toString(numeri));
System.out.println(java.util.Arrays.toString(flag));
System.out.println(java.util.Arrays.toString(nomi));
```

```uscita
[0, 0, 0]
[false, false]
[null, null]
```
