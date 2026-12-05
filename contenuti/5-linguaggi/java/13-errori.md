---
argomento: errori
titolo: Errori ed eccezioni
intro: try, catch, finally, try-with-resources, eccezioni controllate e non, eccezioni proprie.
---

## Gestire un’eccezione con try e catch {#eccezione-try-catch}
sintassi: try { … } catch (TipoEccezione e) { … }
cosa: Il codice nel `try` gira normalmente; se lancia un’eccezione del tipo indicato, il programma salta al `catch` invece di fermarsi.
cerca: exception errore catturare gestire try catch NumberFormatException parseInt
concetto: errore.cattura
livello: base
vedi: java.eccezione-finally, java.eccezione-ordine-catch

Cattura il tipo più specifico che sai gestire: `catch (Exception e)` nasconde anche i bug.

```java
try {
    int n = Integer.parseInt("12a");
    System.out.println(n);
} catch (NumberFormatException e) {
    System.out.println("Numero non valido: " + e.getMessage());
}
```

```uscita
Numero non valido: For input string: "12a"
```

## Eseguire sempre una pulizia con finally {#eccezione-finally}
sintassi: try { … } finally { … }
cosa: Il blocco `finally` gira sempre, sia che il `try` finisca bene, sia che lanci un’eccezione, sia che esca con `return`.
cerca: finally pulizia chiudere risorse sempre eseguito cleanup
concetto: errore.finalmente
livello: base
vedi: java.eccezione-risorse

Per file e connessioni preferisci `try` con risorse: chiude da solo e senza dimenticanze.

```java
int zero = 0;
try {
    System.out.println("apro");
    System.out.println(10 / zero);
} catch (ArithmeticException e) {
    System.out.println("errore: " + e.getMessage());
} finally {
    System.out.println("chiudo");
}
```

```uscita
apro
errore: / by zero
chiudo
```

## Gestire più eccezioni nello stesso catch {#eccezione-multi-catch}
sintassi: catch (TipoA | TipoB e) { … }
cosa: Con `|` un solo `catch` gestisce più tipi di eccezione senza parentesi ripetute; `e` è di tipo comune ai due.
cerca: multi-catch pipe più eccezioni stesso blocco unione tipi
concetto: errore.tipo-specifico
livello: medio
vedi: java.eccezione-ordine-catch

I tipi uniti non possono essere uno sottoclasse dell’altro: il compilatore lo rifiuta.

```java
String[] dati = {"7", "x"};
for (String dato : dati) {
    try {
        System.out.println(100 / Integer.parseInt(dato));
    } catch (NumberFormatException | ArithmeticException e) {
        System.out.println(e.getClass().getSimpleName());
    }
}
```

```uscita
14
NumberFormatException
```

## Ordinare i catch dal più specifico {#eccezione-ordine-catch}
sintassi: catch (Specifica e) { … } catch (Generica e) { … }
cosa: Più `catch` si provano in ordine: scrivi prima i tipi specifici e per ultimo i più generali, come `Exception`.
cerca: catch multipli ordine gerarchia sottoclasse superclasse NullPointerException RuntimeException
concetto: errore.tipo-specifico
livello: base
vedi: java.eccezione-multi-catch

Se metti prima la superclasse, il `catch` successivo è irraggiungibile e il compilatore dà errore.

```java
try {
    String testo = null;
    System.out.println(testo.length());
} catch (NullPointerException e) {
    System.out.println("valore nullo");
} catch (RuntimeException e) {
    System.out.println("altro errore a runtime");
} catch (Exception e) {
    System.out.println("qualsiasi altra eccezione");
}
```

```uscita
valore nullo
```

## Chiudere una risorsa con try-with-resources {#eccezione-risorse}
sintassi: try (Tipo r = new Tipo()) { … }
cosa: Le risorse dichiarate tra parentesi (file, connessioni, stream) vengono chiuse da sole alla fine, in ordine inverso.
cerca: try-with-resources AutoCloseable close chiudere file automatico risorsa
concetto: errore.risorsa
livello: base
vedi: java.eccezione-finally, java.nio-leggi-righe

La classe deve implementare `AutoCloseable`; se il `try` e la `close` lanciano entrambi, la seconda eccezione resta come «soppressa».

```java
class Connessione implements AutoCloseable {
    private final String nome;
    Connessione(String nome) { this.nome = nome; System.out.println("apro " + nome); }
    public void close() { System.out.println("chiudo " + nome); }
}

try (Connessione a = new Connessione("A"); Connessione b = new Connessione("B")) {
    System.out.println("lavoro");
}
```

```uscita
apro A
apro B
lavoro
chiudo B
chiudo A
```

## Lanciare un’eccezione {#eccezione-lancia}
sintassi: throw new TipoEccezione("messaggio");
cosa: `throw` interrompe il metodo e passa l’eccezione al chiamante; usa un tipo che descrive il problema.
cerca: throw lanciare segnalare errore IllegalArgumentException IllegalStateException validare parametri
concetto: errore.lancia
livello: base
vedi: java.eccezione-personalizzata, java.eccezione-requirenonnull

`IllegalArgumentException` per un parametro sbagliato, `IllegalStateException` per un oggetto nello stato sbagliato.

```java
public class Anagrafica {
    static void impostaEta(int eta) {
        if (eta < 0) throw new IllegalArgumentException("Età negativa: " + eta);
        System.out.println("Età " + eta);
    }

    public static void main(String[] args) {
        impostaEta(30);
        try {
            impostaEta(-1);
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
    }
}
```

```uscita
Età 30
Età negativa: -1
```

## Gestire un’eccezione controllata {#eccezione-controllata}
sintassi: catch (IOException e) { … }
cosa: Le eccezioni controllate, come `IOException`, vanno catturate o dichiarate con `throws`: lo verifica il compilatore.
cerca: checked exception IOException obbligo cattura compilatore file non trovato NoSuchFileException
concetto: errore.cattura
livello: base
vedi: java.eccezione-throws, java.eccezione-non-controllata

`NoSuchFileException` è una sottoclasse di `IOException`: puoi catturare direttamente la superclasse.

```java
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

try {
    Files.readString(Path.of("manca.txt"));
} catch (IOException e) {
    System.out.println(e.getClass().getSimpleName() + ": " + e.getMessage());
}
```

```uscita
NoSuchFileException: manca.txt
```

## Passare l’eccezione al chiamante con throws {#eccezione-throws}
sintassi: tipo metodo() throws TipoEccezione
cosa: `throws` nella firma dice che il metodo può lanciare quell’eccezione controllata e lascia la decisione a chi lo chiama.
cerca: throws dichiarare propagare checked exception firma metodo main throws Exception
concetto: errore.propaga
livello: base
vedi: java.eccezione-controllata

Dichiarare `throws Exception` sul `main` fa compilare tutto ma spegne i controlli: usalo solo negli esempi.

```java
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

public class Contatti {
    static String leggiNota(String nome) throws IOException {
        return Files.readString(Path.of(nome));
    }

    public static void main(String[] args) throws IOException {
        Files.writeString(Path.of("nota.txt"), "Chiamare Anna");
        System.out.println(leggiNota("nota.txt"));
    }
}
```

```uscita
Chiamare Anna
```

## Eccezioni non controllate {#eccezione-non-controllata}
sintassi: class Errore extends RuntimeException
cosa: Le sottoclassi di `RuntimeException` non vanno dichiarate né catturate per forza: indicano bug del programma.
cerca: unchecked runtime exception NullPointerException senza throws errore programmazione
livello: medio
vedi: java.eccezione-controllata

`Error` (come `OutOfMemoryError`) è un altro ramo non controllato: di solito non si cattura.

```java
public class Divisione {
    static int percentuale(String testo) {
        return Integer.parseInt(testo) * 10;
    }

    public static void main(String[] args) {
        System.out.println(percentuale("4"));
        Exception errore = new NumberFormatException();
        System.out.println(errore instanceof RuntimeException);
    }
}
```

```uscita
40
true
```

## Leggere il messaggio di un’eccezione {#eccezione-messaggio}
sintassi: e.getMessage()
cosa: `getMessage()` dà il testo dell’errore; `toString()` aggiunge il nome completo della classe.
cerca: getMessage toString messaggio errore classe eccezione stampare getClass
concetto: errore.messaggio
livello: base
vedi: java.eccezione-traccia

```java
int[] voti = {7, 8, 9};
try {
    System.out.println(voti[5]);
} catch (ArrayIndexOutOfBoundsException e) {
    System.out.println(e.getMessage());
    System.out.println(e);
}
```

```uscita
Index 5 out of bounds for length 3
java.lang.ArrayIndexOutOfBoundsException: Index 5 out of bounds for length 3
```

## Definire un’eccezione personalizzata {#eccezione-personalizzata}
sintassi: class MioErrore extends Exception { MioErrore(String m) { super(m); } }
cosa: Estendi `Exception` (controllata) o `RuntimeException` (non controllata) e passa il messaggio a `super`.
cerca: custom exception eccezione propria extends Exception costruttore super messaggio
concetto: errore.personalizzato
livello: medio
vedi: java.eccezione-lancia, java.eccezione-causa

Il nome descrive il problema: `SaldoInsufficiente` è già chiaro, senza la parola «Exception» in coda.

```java
class SaldoInsufficiente extends Exception {
    SaldoInsufficiente(double mancano) {
        super("Mancano " + mancano + " euro");
    }
}

try {
    throw new SaldoInsufficiente(12.5);
} catch (SaldoInsufficiente e) {
    System.out.println(e.getMessage());
}
```

```uscita
Mancano 12.5 euro
```

## Incapsulare la causa di un errore {#eccezione-causa}
sintassi: new RuntimeException("messaggio", causa)
cosa: Passa l’eccezione originale come secondo argomento: chi cattura la nuova può risalire a quella vera con `getCause()`.
cerca: cause chaining getCause incapsulare wrap rilanciare eccezione originale
concetto: errore.causa
livello: medio
vedi: java.eccezione-personalizzata, java.eccezione-traccia

Non perdere la causa: rilanciare solo con il messaggio rende il debug molto più difficile.

```java
try {
    try {
        Integer.parseInt("abc");
    } catch (NumberFormatException e) {
        throw new IllegalStateException("Configurazione non valida", e);
    }
} catch (IllegalStateException e) {
    System.out.println(e.getMessage() + " <- " + e.getCause().getClass().getSimpleName());
}
```

```uscita
Configurazione non valida <- NumberFormatException
```

## Rifiutare i null con Objects.requireNonNull {#eccezione-requirenonnull}
sintassi: Objects.requireNonNull(valore, "messaggio")
cosa: Restituisce il valore se non è `null`, altrimenti lancia `NullPointerException` con il tuo messaggio.
cerca: requireNonNull null controllo parametri NullPointerException validazione fail fast
concetto: errore.lancia
livello: base
vedi: java.eccezione-lancia, java.optional-ofnullable

Si usa all’inizio dei costruttori e dei metodi pubblici: l’errore compare dove nasce, non dieci righe dopo.

```java
import java.util.Objects;

String nome = null;
try {
    Objects.requireNonNull(nome, "nome obbligatorio");
} catch (NullPointerException e) {
    System.out.println(e.getMessage());
}
```

```uscita
nome obbligatorio
```

## Leggere lo stack delle chiamate {#eccezione-traccia}
sintassi: e.getStackTrace()
cosa: Lo stack trace elenca i metodi attraversati dall’eccezione, dal più interno; `e.printStackTrace()` lo scrive sull’errore standard.
cerca: stack trace printStackTrace getStackTrace StackTraceElement chiamate metodi riga
concetto: errore.traccia
livello: medio
vedi: java.eccezione-messaggio

```java
public class Traccia {
    static void livello2() { throw new IllegalStateException("guasto"); }
    static void livello1() { livello2(); }

    public static void main(String[] args) {
        try {
            livello1();
        } catch (IllegalStateException e) {
            StackTraceElement[] pila = e.getStackTrace();
            for (int i = 0; i < 3; i++) System.out.println(pila[i].getMethodName());
        }
    }
}
```

```uscita
livello2
livello1
main
```
