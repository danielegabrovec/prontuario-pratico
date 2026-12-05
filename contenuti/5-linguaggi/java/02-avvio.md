---
argomento: avvio
titolo: Avvio, struttura del programma ed esecuzione
intro: Il programma minimo, il main semplificato di Java 25, la stampa, i commenti e i comandi del JDK.
---

## Scrivere il programma minimo {#programma-minimo}
sintassi: public class Nome { public static void main(String[] args) { … } }
cosa: La forma classica: una classe con un metodo `main` statico, che la JVM chiama all’avvio. Il nome della classe pubblica deve coincidere con quello del file.
cerca: main hello world classe public static void entry point punto ingresso args
concetto: avvio.punto-ingresso
livello: base
vedi: java.main-semplificato, java.stampa-println
ex: pl:java/java-basi#1

Se la classe è `public`, il file si chiama `Voce.java` come la classe.

```java
public class Voce {
    public static void main(String[] args) {
        System.out.println("Programma avviato");
    }
}
```

```uscita
Programma avviato
```

## Usare il main semplificato di Java 25 {#main-semplificato}
sintassi: void main() { … }
cosa: Da Java 25 un file può contenere solo un metodo `void main()` senza classe, senza `public static` e senza `args`: il compilatore crea la classe per te.
cerca: compact source file instance main JEP 512 implicit class senza classe principianti
concetto: avvio.punto-ingresso
livello: base
da: Java 25
vedi: java.programma-minimo, java.stampa-io
ex: pl:java/java-basi#1

Un file con `void main()` può avere anche altri metodi e campi fuori da ogni classe.

```java
void main() {
    String nome = "Anna";
    System.out.println("Ciao, " + nome);
}
```

```uscita
Ciao, Anna
```

## Stampare un messaggio {#stampa-println}
sintassi: System.out.println(valore)
cosa: Scrive il valore sullo standard output e va a capo. Accetta testi, numeri, caratteri e qualsiasi oggetto (usa il suo `toString()`).
cerca: print stampare output console stdout system.out a capo scrivere video
concetto: avvio.ciao-mondo
livello: base
vedi: java.stampa-printf, java.stampa-io

```java
int eta = 34;
System.out.println("Anna ha " + eta + " anni");
System.out.println();
System.out.println(eta + 1);
```

```uscita
Anna ha 34 anni

35
```

## Stampare senza andare a capo {#stampa-print}
sintassi: System.out.print(valore)
cosa: Scrive il valore e lascia il cursore sulla stessa riga. Serve per un invito prima di leggere dalla tastiera o per comporre una riga a pezzi.
cerca: print senza newline stessa riga prompt capo
livello: base
vedi: java.stampa-println

```java
System.out.print("Caricamento");
System.out.print("...");
System.out.println(" fatto");
```

```uscita
Caricamento... fatto
```

## Stampare con un formato {#stampa-printf}
sintassi: System.out.printf(formato, valori…)
cosa: Scrive un testo con segnaposto `%s` (testo), `%d` (intero), `%.2f` (decimale con 2 cifre) e `%n` (a capo). Con numeri decimali passa `Locale` se vuoi la virgola italiana.
cerca: printf format segnaposto formattare output %d %s %f locale virgola
concetto: testo.interpola
livello: base
vedi: java.testo-format
ex: pl:java/java-basi#4

Senza `Locale` il separatore decimale dipende dalla lingua del computer: per un risultato uguale ovunque scrivilo.

```java
import java.util.Locale;

System.out.printf(Locale.ITALY, "%s: %d chiamate, %.2f minuti%n", "Anna", 3, 12.5);
```

```uscita
Anna: 3 chiamate, 12,50 minuti
```

## Stampare con IO.println {#stampa-io}
sintassi: IO.println(valore) · IO.readln(invito)
cosa: Dalla versione 25 la classe `java.lang.IO` offre `print`, `println` e `readln` più corti di `System.out`, senza import. Utile negli script e nei programmi per principianti.
cerca: IO.print readln java.lang.IO JEP 512 console scorciatoia stampa breve
concetto: avvio.ciao-mondo
livello: base
da: Java 25
vedi: java.main-semplificato

```java
IO.println("Ciao dalla classe IO");
IO.print("Senza a capo");
IO.println();
```

```uscita
Ciao dalla classe IO
Senza a capo
```

## Leggere una riga dalla tastiera {#leggi-riga}
sintassi: new BufferedReader(new InputStreamReader(System.in)).readLine()
cosa: Legge una riga dallo standard input e restituisce `null` se l’input è finito. In alternativa `new Scanner(System.in).nextLine()` o `IO.readln()`.
cerca: input tastiera stdin scanner readline leggere utente BufferedReader
concetto: avvio.leggi-input
livello: base
uscita: varia
vedi: java.intero-sicuro
ex: pl:java/java-basi#5

Con lo standard input vuoto `readLine()` restituisce `null`: controllalo prima di usare il testo.

```java
import java.io.BufferedReader;
import java.io.InputStreamReader;

var tastiera = new BufferedReader(new InputStreamReader(System.in));
String riga = tastiera.readLine();
System.out.println(riga == null ? "Nessun input" : "Hai scritto: " + riga);
```

## Leggere gli argomenti del programma {#argomenti-args}
sintassi: public static void main(String[] args)
cosa: I valori scritti dopo il nome del programma arrivano nell’array `args`. Con `java Voce.java uno due` sono `args[0]` e `args[1]`.
cerca: argv command line parametri riga di comando args length argomenti main
concetto: avvio.argomenti
livello: base

Senza argomenti l’array è vuoto, non `null`.

```java
public class Voce {
    public static void main(String[] args) {
        System.out.println("Ricevuti " + args.length + " argomenti");
        for (String argomento : args) {
            System.out.println(argomento);
        }
    }
}
```

```uscita
Ricevuti 0 argomenti
```

## Stampare sull’errore standard {#stampa-errore}
sintassi: System.err.println(testo)
cosa: Scrive i messaggi di errore su un flusso separato dall’output normale, così non finiscono in un file o in una pipe.
cerca: stderr errore flusso diagnostica redirect system.err
concetto: avvio.stampa-errore
livello: base

```java
System.err.println("Attenzione: file non trovato");
System.out.println("Fine");
```

```uscita
Fine
```

## Terminare il programma con un codice di uscita {#esci-programma}
sintassi: System.exit(codice)
cosa: `System.exit` ferma subito la JVM. Il codice è 0 se tutto è andato bene, un numero diverso da zero se c’è stato un errore: lo leggono gli script e gli altri programmi.
cerca: exit codice di uscita exit code terminare uscire fermare programma System.exit
concetto: processo.esci
livello: base
atteso: errore
vedi: java.stampa-errore

Dopo `System.exit` il codice seguente non gira e i blocchi `finally` non vengono eseguiti.

```java
System.out.println("Controllo i dati");
int righe = 0;
if (righe == 0) {
    System.err.println("Nessun dato da elaborare");
    System.exit(2);
}
System.out.println("Elaborazione");
```

```uscita
Controllo i dati
Nessun dato da elaborare
```

## Scrivere un commento {#commenti}
sintassi: // riga · /* blocco */
cosa: `//` commenta fino a fine riga; `/* … */` può occupare più righe. Il compilatore li ignora.
cerca: commento note annotazione disattivare codice
concetto: avvio.commento
livello: base

```java
// commento su una riga
int totale = 3 + 4; // commento a fine riga
/* commento
   su più righe */
System.out.println(totale);
```

```uscita
7
```

## Documentare con Javadoc {#javadoc}
sintassi: /** descrizione */ con @param e @return
cosa: I commenti che iniziano con `/**` sono commenti Javadoc: l’editor li mostra nei suggerimenti e il comando `javadoc` ne ricava la documentazione in HTML.
cerca: javadoc doc commento @param @return documentazione api tag
concetto: avvio.doc-commento
livello: medio

```java
public class Voce {
    /**
     * Calcola l’area di un rettangolo.
     * @param larghezza larghezza in metri
     * @param altezza altezza in metri
     * @return l’area in metri quadrati
     */
    static double area(double larghezza, double altezza) {
        return larghezza * altezza;
    }

    public static void main(String[] args) {
        System.out.println(area(3, 4));
    }
}
```

```uscita
12.0
```

## Compilare ed eseguire con javac e java {#javac-java}
sintassi: javac Nome.java · java Nome
cosa: `javac` traduce il sorgente in bytecode (`Nome.class`); `java` avvia la classe. Alla seconda riga scrivi il nome della classe, senza `.class`.
cerca: compilare javac bytecode class eseguire java classpath jdk
concetto: avvio.eseguire
livello: base
prova: fermo
vedi: java.java-file-singolo
ex: pl:java/java-toolchain#2

```bash
javac -encoding UTF-8 Rubrica.java
java Rubrica
```

## Eseguire un sorgente senza compilarlo {#java-file-singolo}
sintassi: java File.java argomenti
cosa: Con un solo comando `java` compila in memoria il file ed esegue la prima classe. Non produce file `.class`. Quello che scrivi dopo il nome va a `args`.
cerca: source file mode script eseguire direttamente senza javac singolo sorgente
concetto: avvio.eseguire
livello: base
da: Java 11
prova: fermo
vedi: java.javac-java
ex: pl:java/java-toolchain#3

```bash
java Rubrica.java
java Rubrica.java Anna Marco
```

## Provare il codice con jshell {#jshell}
sintassi: jshell
cosa: Apre una console interattiva: scrivi un’espressione e ottieni subito il risultato, senza classe né `main`. Si esce con `/exit`.
cerca: repl interattivo console provare espressioni /exit jdk shell
livello: base
prova: fermo
ex: pl:java/java-toolchain#4

```bash
jshell
```

## Leggere la versione di Java in uso {#versione-java}
sintassi: Runtime.version()
cosa: Restituisce la versione della JVM che esegue il programma; `feature()` è il numero principale (25 per Java 25). Da terminale: `java --version`.
cerca: version versione runtime jdk numero feature java --version
livello: base
ex: pl:java/java-toolchain#1

```java
System.out.println(Runtime.version().feature());
```

```uscita
25
```
