---
argomento: asincronia
titolo: Thread e concorrenza
intro: Thread, esecutori, virtual thread di Java 21, CompletableFuture, lock e strutture dati thread-safe.
---

## Eseguire codice in un thread {#thread-avvia}
sintassi: new Thread(() -> { … }).start()
cosa: `start()` lancia il codice in un nuovo thread; `join()` aspetta che finisca. Chiamare `run()` al posto di `start()` non crea nessun thread.
cerca: Thread start run Runnable lambda parallelo nuovo thread join
concetto: asincrono.thread
livello: base
vedi: java.thread-attendi, java.executor-pool

```java
Thread filo = new Thread(() -> System.out.println("dentro il thread"));
filo.start();
filo.join();
System.out.println("fine");
```

```uscita
dentro il thread
fine
```

## Aspettare più thread e raccogliere i risultati {#thread-attendi}
sintassi: thread.join()
cosa: `join()` blocca chi chiama finché il thread non termina; dopo i `join` i risultati scritti dai thread sono visibili.
cerca: join attendere thread terminare risultati parziali array condiviso
concetto: asincrono.attendi-thread
livello: medio
vedi: java.thread-avvia, java.executor-invoke-all

Per più lavori con un risultato ciascuno è più comodo `ExecutorService` con `Future`.

```java
int[] parziali = new int[2];
Thread a = new Thread(() -> parziali[0] = 1 + 2 + 3);
Thread b = new Thread(() -> parziali[1] = 4 + 5 + 6);
a.start();
b.start();
a.join();
b.join();
System.out.println(parziali[0] + parziali[1]);
```

```uscita
21
```

## Fermare il programma per un po’ {#thread-pausa}
sintassi: Thread.sleep(millisecondi)
cosa: Sospende il thread corrente per il tempo indicato; lancia `InterruptedException`, che è controllata.
cerca: sleep pausa attesa millisecondi ritardo dormire Thread.sleep Duration
concetto: data.pausa
livello: base
vedi: java.thread-interrompi, java.scheduled-ritardo

Dalla versione 19 esiste anche `Thread.sleep(Duration.ofMillis(100))`, più leggibile.

```java
long inizio = System.nanoTime();
Thread.sleep(100);
long ms = (System.nanoTime() - inizio) / 1_000_000;
System.out.println(ms >= 100);
```

```uscita
true
```

## Interrompere un thread in attesa {#thread-interrompi}
sintassi: thread.interrupt()
cosa: `interrupt()` chiede al thread di fermarsi: se è in `sleep` o `wait` riceve `InterruptedException`, altrimenti trova il flag acceso.
cerca: interrupt InterruptedException fermare thread annullare isInterrupted cancellazione
livello: medio
vedi: java.thread-pausa

Nel `catch` o gestisci l’interruzione o ripristina il flag con `Thread.currentThread().interrupt()`: ignorarla è un bug.

```java
Thread filo = new Thread(() -> {
    try {
        Thread.sleep(10_000);
    } catch (InterruptedException e) {
        System.out.println("interrotto");
    }
});
filo.start();
filo.interrupt();
filo.join();
```

```uscita
interrotto
```

## Avviare un virtual thread {#thread-virtuale}
sintassi: Thread.ofVirtual().start(Runnable)
cosa: Dal Java 21 i virtual thread sono thread leggeri gestiti dalla JVM: ne puoi avviare migliaia, ideali per lavori che aspettano rete o disco.
cerca: virtual thread Java 21 Loom ofVirtual startVirtualThread leggeri isVirtual
concetto: asincrono.thread
livello: medio
da: Java 21
vedi: java.thread-virtuale-executor

`Thread.startVirtualThread(runnable)` è la scorciatoia per il caso semplice.

```java
Thread filo = Thread.ofVirtual().name("v-1").start(
    () -> System.out.println("virtuale: " + Thread.currentThread().isVirtual()));
filo.join();
System.out.println("principale: " + Thread.currentThread().isVirtual());
```

```uscita
virtuale: true
principale: false
```

## Un virtual thread per ogni compito {#thread-virtuale-executor}
sintassi: Executors.newVirtualThreadPerTaskExecutor()
cosa: Questo esecutore crea un virtual thread nuovo per ogni `submit`; con `try` con risorse aspetta la fine di tutti i compiti.
cerca: newVirtualThreadPerTaskExecutor virtual thread esecutore Java 21 submit Future molti compiti
concetto: asincrono.thread
livello: medio
da: Java 21
vedi: java.thread-virtuale, java.executor-pool

Non servono pool: i virtual thread costano poco, si creano e si buttano. La structured concurrency (`StructuredTaskScope`) in Java 25 è ancora un’anteprima.

```java
import java.util.*;
import java.util.concurrent.*;

try (ExecutorService esecutore = Executors.newVirtualThreadPerTaskExecutor()) {
    List<Future<Integer>> risultati = new ArrayList<>();
    for (int i = 1; i <= 5; i++) {
        int n = i;
        risultati.add(esecutore.submit(() -> { Thread.sleep(50); return n * n; }));
    }
    int somma = 0;
    for (Future<Integer> f : risultati) somma += f.get();
    System.out.println(somma);
}
```

```uscita
55
```

## Usare un pool di thread con ExecutorService {#executor-pool}
sintassi: Executors.newFixedThreadPool(n)
cosa: Un esecutore riusa un numero fisso di thread; `submit` restituisce un `Future` e `get()` aspetta il risultato.
cerca: ExecutorService newFixedThreadPool submit Future get pool thread shutdown Callable
livello: medio
vedi: java.executor-invoke-all, java.completable-supply

Dalla versione 19 `ExecutorService` è `AutoCloseable`: col `try` con risorse aspetta i compiti e si ferma. Senza chiusura la JVM non termina.

```java
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

try (ExecutorService esecutore = Executors.newFixedThreadPool(3)) {
    Future<String> futuro = esecutore.submit(() -> "Risultato di " + 6 * 7);
    System.out.println(futuro.get());
}
```

```uscita
Risultato di 42
```

## Lanciare molti compiti e aspettarli tutti {#executor-invoke-all}
sintassi: esecutore.invokeAll(lista)
cosa: `invokeAll` esegue una lista di `Callable` e restituisce i `Future` solo quando sono finiti tutti, nello stesso ordine.
cerca: invokeAll Callable lista Future attendere tutti compiti parallelo risultati ordine
concetto: asincrono.attendi-tutte
livello: medio
vedi: java.executor-pool, java.completable-all-of

```java
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

try (ExecutorService esecutore = Executors.newFixedThreadPool(3)) {
    List<Callable<Integer>> lavori = List.of(() -> 1, () -> 2, () -> 3);
    int totale = 0;
    for (Future<Integer> f : esecutore.invokeAll(lavori)) totale += f.get();
    System.out.println(totale);
}
```

```uscita
6
```

## Creare e concatenare un CompletableFuture {#completable-supply}
sintassi: CompletableFuture.supplyAsync(fornitore).thenApply(funzione)
cosa: `supplyAsync` calcola un valore in un altro thread; `thenApply` lo trasforma quando è pronto; `join()` aspetta il risultato.
cerca: CompletableFuture supplyAsync thenApply join promise asincrono catena Future
concetto: asincrono.promessa
livello: medio
vedi: java.completable-all-of, java.completable-errore

`join()` lancia `CompletionException`, non controllata; `get()` lancia eccezioni controllate.

```java
import java.util.concurrent.CompletableFuture;

CompletableFuture<String> futuro = CompletableFuture
    .supplyAsync(() -> "anna bianchi")
    .thenApply(String::toUpperCase)
    .thenApply(s -> s + "!");
System.out.println(futuro.join());
```

```uscita
ANNA BIANCHI!
```

## Aspettare più CompletableFuture insieme {#completable-all-of}
sintassi: CompletableFuture.allOf(f1, f2, …).join()
cosa: `allOf` produce un futuro che termina quando sono terminati tutti quelli indicati; poi leggi ogni risultato con `join()`.
cerca: allOf anyOf attendere tutti CompletableFuture parallelo Promise.all combinare
concetto: asincrono.attendi-tutte
livello: medio
vedi: java.executor-invoke-all, java.completable-supply

```java
import java.util.List;
import java.util.concurrent.CompletableFuture;

List<CompletableFuture<Integer>> lavori = List.of(1, 2, 3).stream()
    .map(n -> CompletableFuture.supplyAsync(() -> n * 10))
    .toList();
CompletableFuture.allOf(lavori.toArray(new CompletableFuture[0])).join();
System.out.println(lavori.stream().map(CompletableFuture::join).toList());
```

```uscita
[10, 20, 30]
```

## Gestire un errore in un CompletableFuture {#completable-errore}
sintassi: futuro.exceptionally(e -> valoreDiRiserva)
cosa: `exceptionally` sostituisce il risultato quando uno stadio precedente ha lanciato un’eccezione; `handle` gestisce sia il risultato sia l’errore.
cerca: exceptionally handle whenComplete errore CompletableFuture eccezione asincrona riserva
livello: medio
vedi: java.completable-supply

L’eccezione arriva avvolta in `CompletionException`: la causa vera è in `e.getCause()`.

```java
import java.util.concurrent.CompletableFuture;

CompletableFuture<Integer> futuro = CompletableFuture
    .supplyAsync(() -> Integer.parseInt("abc"))
    .exceptionally(e -> -1);
System.out.println(futuro.join());
```

```uscita
-1
```

## Dare un tempo massimo a un CompletableFuture {#completable-timeout}
sintassi: futuro.completeOnTimeout(valore, tempo, unità)
cosa: Se il futuro non finisce entro il tempo indicato, lo completa con il valore di riserva; `orTimeout` invece lo fa fallire con `TimeoutException`.
cerca: completeOnTimeout orTimeout timeout tempo massimo scadenza CompletableFuture
concetto: asincrono.timeout
livello: avanzato
da: Java 9
vedi: java.completable-errore

```java
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.TimeUnit;

CompletableFuture<String> lento = CompletableFuture.supplyAsync(() -> {
    try { Thread.sleep(2000); } catch (InterruptedException e) { }
    return "dati";
});
String risposta = lento.completeOnTimeout("riserva", 100, TimeUnit.MILLISECONDS).join();
System.out.println(risposta);
```

```uscita
riserva
```

## Proteggere un metodo con synchronized {#sync-synchronized}
sintassi: synchronized void metodo() { … }
cosa: Un metodo `synchronized` può essere eseguito da un solo thread alla volta su uno stesso oggetto: evita che gli incrementi si perdano.
cerca: synchronized mutex race condition sezione critica monitor lock thread-safe contatore
concetto: asincrono.mutex
livello: medio
vedi: java.sync-lock, java.sync-atomic

Senza `synchronized` il risultato sarebbe quasi sempre inferiore a 20000: `valore++` non è un’operazione unica.

```java
public class Contatore {
    private int valore;
    synchronized void incrementa() { valore++; }

    public static void main(String[] args) throws Exception {
        Contatore c = new Contatore();
        Runnable lavoro = () -> { for (int i = 0; i < 10_000; i++) c.incrementa(); };
        Thread a = new Thread(lavoro), b = new Thread(lavoro);
        a.start(); b.start(); a.join(); b.join();
        System.out.println(c.valore);
    }
}
```

```uscita
20000
```

## Usare un lock esplicito con ReentrantLock {#sync-lock}
sintassi: lucchetto.lock(); try { … } finally { lucchetto.unlock(); }
cosa: `ReentrantLock` fa lo stesso lavoro di `synchronized` ma con più controllo: `tryLock`, attese con tempo massimo, più condizioni.
cerca: ReentrantLock lock unlock tryLock mutex sezione critica finally java.util.concurrent.locks
concetto: asincrono.mutex
livello: medio
vedi: java.sync-synchronized

`unlock()` va sempre nel `finally`: altrimenti un’eccezione lascia il lock bloccato per sempre.

```java
import java.util.concurrent.locks.ReentrantLock;

ReentrantLock lucchetto = new ReentrantLock();
int[] saldo = {0};
Runnable versa = () -> {
    for (int i = 0; i < 1000; i++) {
        lucchetto.lock();
        try { saldo[0]++; } finally { lucchetto.unlock(); }
    }
};
Thread a = new Thread(versa), b = new Thread(versa);
a.start(); b.start(); a.join(); b.join();
System.out.println(saldo[0]);
```

```uscita
2000
```

## Contare senza lock con AtomicInteger {#sync-atomic}
sintassi: contatore.incrementAndGet()
cosa: Le classi atomiche modificano un valore in modo indivisibile e senza lock: sono più veloci per contatori e flag.
cerca: AtomicInteger AtomicLong incrementAndGet addAndGet compareAndSet atomico contatore lock-free
concetto: asincrono.atomico
livello: medio
vedi: java.sync-synchronized

```java
import java.util.concurrent.atomic.AtomicInteger;

AtomicInteger contatore = new AtomicInteger();
Runnable lavoro = () -> { for (int i = 0; i < 10_000; i++) contatore.incrementAndGet(); };
Thread a = new Thread(lavoro), b = new Thread(lavoro);
a.start(); b.start(); a.join(); b.join();
System.out.println(contatore.get());
```

```uscita
20000
```

## Usare una mappa condivisa tra thread {#sync-concurrent-map}
sintassi: new ConcurrentHashMap<K, V>()
cosa: `ConcurrentHashMap` si può usare da più thread insieme; `merge` aggiorna una chiave in modo atomico, ideale per contare.
cerca: ConcurrentHashMap merge thread-safe mappa condivisa contare occorrenze HashMap
livello: medio
vedi: java.sync-atomic

Una `HashMap` normale usata da più thread può perdere dati o andare in ciclo infinito.

```java
import java.util.concurrent.ConcurrentHashMap;

ConcurrentHashMap<String, Integer> conteggio = new ConcurrentHashMap<>();
Runnable lavoro = () -> {
    for (String nome : new String[] {"Anna", "Marco", "Anna"}) conteggio.merge(nome, 1, Integer::sum);
};
Thread a = new Thread(lavoro), b = new Thread(lavoro);
a.start(); b.start(); a.join(); b.join();
System.out.println(conteggio.get("Anna") + " " + conteggio.get("Marco"));
```

```uscita
4 2
```

## Eseguire un compito dopo un ritardo {#scheduled-ritardo}
sintassi: piano.schedule(compito, ritardo, unità)
cosa: `ScheduledExecutorService.schedule` esegue il compito una volta, dopo il ritardo indicato, e restituisce un `ScheduledFuture`.
cerca: ScheduledExecutorService schedule ritardo timer eseguire dopo setTimeout TimeUnit
concetto: asincrono.ritardo
livello: medio
vedi: java.scheduled-ripeti, java.thread-pausa

```java
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.TimeUnit;

try (ScheduledExecutorService piano = Executors.newScheduledThreadPool(1)) {
    ScheduledFuture<String> compito = piano.schedule(() -> "fatto dopo 100 ms", 100, TimeUnit.MILLISECONDS);
    System.out.println(compito.get());
}
```

```uscita
fatto dopo 100 ms
```

## Ripetere un compito a intervalli regolari {#scheduled-ripeti}
sintassi: piano.scheduleAtFixedRate(compito, partenza, periodo, unità)
cosa: `scheduleAtFixedRate` ripete il compito a intervalli fissi finché non fermi l’esecutore con `shutdown`.
cerca: scheduleAtFixedRate scheduleWithFixedDelay ripetere intervallo periodico setInterval timer
concetto: asincrono.ripeti
livello: medio
vedi: java.scheduled-ritardo

Un `CountDownLatch` permette al thread principale di aspettare un numero di ripetizioni prima di fermare tutto.

```java
import java.util.concurrent.*;

try (ScheduledExecutorService piano = Executors.newScheduledThreadPool(1)) {
    CountDownLatch tre = new CountDownLatch(3);
    int[] giro = {0};
    piano.scheduleAtFixedRate(() -> {
        System.out.println("giro " + ++giro[0]);
        tre.countDown();
    }, 0, 100, TimeUnit.MILLISECONDS);
    tre.await();
    piano.shutdownNow();
}
```

```uscita
giro 1
giro 2
giro 3
```

## Passare messaggi tra thread con una coda bloccante {#coda-bloccante}
sintassi: BlockingQueue<T> coda = new ArrayBlockingQueue<>(capacità)
cosa: `put` aspetta se la coda è piena e `take` aspetta se è vuota: produttore e consumatore si sincronizzano da soli.
cerca: BlockingQueue ArrayBlockingQueue put take produttore consumatore canale messaggi LinkedBlockingQueue
concetto: asincrono.canale
livello: medio
vedi: java.sync-concurrent-map

```java
import java.util.concurrent.*;

BlockingQueue<String> coda = new ArrayBlockingQueue<>(2);
Thread produttore = new Thread(() -> {
    try {
        for (String nome : new String[] {"Anna", "Marco", "Giulia"}) coda.put(nome);
        coda.put("FINE");
    } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
});
produttore.start();
String voce;
while (!(voce = coda.take()).equals("FINE")) System.out.println("letto " + voce);
```

```uscita
letto Anna
letto Marco
letto Giulia
```
