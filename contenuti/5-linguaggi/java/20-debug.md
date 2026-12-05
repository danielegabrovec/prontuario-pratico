---
argomento: debug
titolo: Debug, log e strumenti del JDK
intro: Stampa di oggetti, log, stack trace, jshell, jdb e gli strumenti da riga di comando per guardare dentro un programma in esecuzione.
---

## Ispezionare un oggetto {#debug-ispeziona}
sintassi: System.out.println(oggetto)
cosa: `println` chiama `toString()`: un `record` mostra già tutti i campi e una collezione i suoi elementi; per una classe tua devi scrivere `toString`, altrimenti vedi solo `Classe@codice`.
cerca: dump stampare oggetto ispezionare toString record campi debug stampa valore
concetto: debug.ispeziona
livello: base
vedi: java.oggetto-to-string, java.array-stampa

Gli array fanno eccezione: servono `Arrays.toString` o `Arrays.deepToString`.

```java
import java.util.List;
import java.util.Map;

record Contatto(String nome, String citta) {}

System.out.println(new Contatto("Anna", "Roma"));
System.out.println(List.of(1, 2, 3));
System.out.println(Map.of("x", 1));
System.out.println(new Object().toString().startsWith("java.lang.Object@"));
```

```uscita
Contatto[nome=Anna, citta=Roma]
[1, 2, 3]
{x=1}
true
```

## Scrivere log con livelli (java.util.logging) {#debug-log-jul}
sintassi: Logger.getLogger("nome").info("messaggio")
cosa: `java.util.logging` offre livelli (`SEVERE`, `WARNING`, `INFO`, `FINE`…) e gestori che decidono dove scrivere.
cerca: java.util.logging Logger Level INFO WARNING SEVERE Handler Formatter log livelli
concetto: debug.log-livelli
livello: medio
vedi: java.debug-system-logger, java.debug-log-file

Di default il logger scrive sull’errore standard con data e ora: qui un gestore su `System.out` con un formato semplice rende l’uscita leggibile.

```java
import java.util.logging.*;

Logger log = Logger.getLogger("rubrica");
log.setUseParentHandlers(false);
Handler gestore = new StreamHandler(System.out, new SimpleFormatter() {
    public String format(LogRecord r) { return r.getLevel() + ": " + r.getMessage() + "\n"; }
});
log.addHandler(gestore);
log.info("avvio");
log.warning("disco quasi pieno");
log.fine("dettaglio");
gestore.flush();
```

```uscita
INFO: avvio
WARNING: disco quasi pieno
```

## Scrivere log con System.Logger {#debug-system-logger}
sintassi: System.getLogger("nome").log(Level.INFO, "messaggio {0}", argomento)
cosa: `System.Logger` è l’interfaccia di log del JDK: scrive sul sistema di log in uso (di default `java.util.logging`) e accetta segnaposto `{0}`.
cerca: System.Logger getLogger log Level facade log JDK framework SLF4J segnaposto
concetto: debug.log-livelli
livello: medio
vedi: java.debug-log-jul
uscita: varia

L’uscita va sull’errore standard con data e ora, quindi cambia a ogni esecuzione.

```java
System.Logger log = System.getLogger("rubrica");
log.log(System.Logger.Level.WARNING, "Disco pieno al {0}%", 91);
log.log(System.Logger.Level.INFO, "Contatti letti: {0}", 8);
System.out.println("fatto");
```

## Scrivere i log su file {#debug-log-file}
sintassi: new FileHandler("rubrica.log")
cosa: `FileHandler` scrive i record di log in un file; con `SimpleFormatter` il formato è leggibile, altrimenti è XML.
cerca: FileHandler log su file rotazione SimpleFormatter java.util.logging scrivere file di log
concetto: debug.log-file
livello: medio
vedi: java.debug-log-jul

Chiudi il gestore con `close()` per essere sicuro che tutto sia scritto su disco.

```java
import java.nio.file.*;
import java.util.logging.*;

Logger log = Logger.getLogger("rubrica");
FileHandler gestore = new FileHandler("rubrica.log");
gestore.setFormatter(new SimpleFormatter());
log.addHandler(gestore);
log.setUseParentHandlers(false);
log.info("avvio");
gestore.close();
System.out.println(Files.readAllLines(Path.of("rubrica.log")).size() + " righe nel file");
```

```uscita
2 righe nel file
```

## Leggere uno stack trace {#debug-stack-trace}
sintassi: e.printStackTrace()
cosa: Lo stack trace elenca, dal più interno, i metodi attraversati con `File.java:riga`; la prima riga dice tipo e messaggio, «Caused by» indica la causa.
cerca: printStackTrace stack trace traccia chiamate Caused by riga file eccezione leggere errore
concetto: errore.traccia
livello: base
vedi: java.eccezione-traccia, java.debug-stackwalker
uscita: varia

`printStackTrace()` scrive sull’errore standard; passa `System.out` per scriverlo sull’output normale.

```java
public class Traccia {
    static int dividi(int a, int b) { return a / b; }

    public static void main(String[] args) {
        try {
            dividi(10, 0);
        } catch (ArithmeticException e) {
            e.printStackTrace();
        }
    }
}
```

## Conoscere da dove è stato chiamato un metodo {#debug-stackwalker}
sintassi: StackWalker.getInstance().walk(flusso -> …)
cosa: `StackWalker` percorre lo stack corrente come uno `Stream` di frame, senza creare un’eccezione: utile per sapere chi ha chiamato.
cerca: StackWalker stack corrente chiamante getMethodName frame stack frames Thread.getStackTrace
livello: avanzato
vedi: java.debug-stack-trace

```java
import java.util.List;

public class Chiamante {
    static List<String> chiSono() {
        return StackWalker.getInstance()
            .walk(frame -> frame.map(StackWalker.StackFrame::getMethodName).limit(2).toList());
    }

    public static void main(String[] args) {
        System.out.println(chiSono());
    }
}
```

```uscita
[chiSono, main]
```

## Intercettare le eccezioni non gestite {#debug-eccezioni-non-gestite}
sintassi: Thread.setDefaultUncaughtExceptionHandler((thread, errore) -> …)
cosa: Questo gestore riceve ogni eccezione che esce da un thread senza essere catturata: utile per scriverla nel log invece di perderla.
cerca: UncaughtExceptionHandler setDefaultUncaughtExceptionHandler eccezione non gestita thread crash log
concetto: debug.errori-non-gestiti
livello: medio
vedi: java.debug-stack-trace

```java
Thread.setDefaultUncaughtExceptionHandler(
    (thread, errore) -> System.out.println("non gestita: " + errore.getMessage()));
Thread filo = new Thread(() -> { throw new IllegalStateException("guasto"); });
filo.start();
filo.join();
```

```uscita
non gestita: guasto
```

## Provare il codice in modo interattivo con jshell {#debug-jshell}
sintassi: jshell
cosa: `jshell` è la console interattiva del JDK: scrivi espressioni e istruzioni e vedi subito il risultato, senza classi né `main`.
cerca: jshell REPL console interattiva provare codice /exit /vars /list /imports prompt
concetto: avvio.interattivo
livello: base
vedi: java.debug-jdb-avvia
prova: fermo

Comandi utili: `/vars` elenca le variabili, `/list` il codice scritto, `/imports` gli import attivi, `/exit` chiude.

```text
$ jshell
jshell> int x = 6 * 7
x ==> 42
jshell> List.of("Anna", "Marco").stream().map(String::length).toList()
$2 ==> [4, 5]
jshell> /exit
```

## Compilare con le informazioni per il debugger {#debug-jdb-avvia}
sintassi: javac -g Classe.java · jdb Classe
cosa: L’opzione `-g` di `javac` conserva i nomi delle variabili locali; senza, `jdb` non sa mostrarle. `jdb` avvia la classe sotto il debugger da terminale.
cerca: jdb debugger javac -g variabili locali debug riga di comando breakpoint avviare
livello: medio
vedi: java.debug-jdb-comandi
prova: fermo

Senza `-g` il debugger conosce metodi e righe, ma non i nomi delle variabili locali.

```bash
javac -g Rubrica.java
jdb Rubrica
```

## Usare i comandi di jdb {#debug-jdb-comandi}
sintassi: stop at Classe:riga · run · next · step · print · locals · cont
cosa: Dentro `jdb` metti un breakpoint con `stop at`, avvii con `run`, avanzi con `next` o `step` e guardi i valori con `print` e `locals`.
cerca: jdb stop at run next step print locals cont where breakpoint comandi
concetto: debug.breakpoint
livello: medio
vedi: java.debug-jdb-avvia
prova: fermo

`next` salta le chiamate ai metodi, `step` ci entra dentro; `where` mostra lo stack corrente.

```text
> stop at Rubrica:12
> run
> locals
> print contatti.size()
> next
> cont
> quit
```

## Collegare un debugger a un programma in esecuzione {#debug-remoto}
sintassi: java -agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=*:5005 -jar app.jar
cosa: Con l’agente JDWP la JVM aspetta un debugger su una porta: l’IDE o `jdb -attach` si collegano e gestiscono breakpoint e variabili.
cerca: jdwp debug remoto attach porta 5005 agentlib IDE breakpoint suspend server JVM
livello: avanzato
vedi: java.debug-jdb-comandi
prova: fermo

Non lasciare la porta di debug aperta su una macchina esposta: permette di eseguire codice.

```bash
java -agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=*:5005 -jar app.jar
jdb -attach 5005
```

## Vedere i thread di un programma con jstack {#debug-jstack}
sintassi: jstack pid · jcmd pid Thread.print
cosa: `jstack` stampa lo stato di tutti i thread di una JVM in esecuzione, con i deadlock; `jcmd` senza argomenti elenca i processi Java.
cerca: jstack jcmd jps thread dump deadlock Thread.print processo JVM bloccato diagnosi
livello: avanzato
vedi: java.debug-remoto
prova: fermo

Per un programma bloccato fai il dump due o tre volte a qualche secondo di distanza: i thread fermi sullo stesso punto sono il sospetto.

```bash
jcmd                      # elenca i processi Java con il loro pid
jstack 12345              # stato dei thread del processo 12345
jcmd 12345 GC.heap_info   # uso della memoria
```

## Attivare tutti gli avvisi del compilatore {#debug-avvisi}
sintassi: javac -Xlint:all Classe.java
cosa: `-Xlint:all` abilita gli avvisi su cast non sicuri, API deprecate, risorse non chiuse e altro; `-Werror` li trasforma in errori.
cerca: javac -Xlint -Werror avvisi warning deprecation unchecked compilatore
concetto: debug.avvisi
livello: medio
vedi: java.debug-jshell
prova: fermo

Puoi attivare avvisi precisi: `-Xlint:unchecked,deprecation`.

```bash
javac -Xlint:all -Werror Rubrica.java
```
