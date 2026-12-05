---
argomento: stream
titolo: Stream e Collectors
intro: Elaborare collezioni con stream(): filtrare, trasformare, ordinare, raggruppare e ridurre.
---

## Creare uno stream {#stream-crea}
sintassi: lista.stream() · Stream.of(a, b) · Arrays.stream(array)
cosa: Uno stream è una sequenza su cui concateni operazioni; si ottiene da una collezione con `stream()`, da valori con `Stream.of` o da un array con `Arrays.stream`.
cerca: stream creare Stream.of Arrays.stream collection stream() sorgente pipeline
livello: base
vedi: java.stream-filter, java.stream-riuso

Lo stream non modifica la collezione di partenza: produce sempre un risultato nuovo.

```java
import java.util.Arrays;
import java.util.List;
import java.util.stream.Stream;

List<String> nomi = List.of("Anna", "Marco", "Giulia");
System.out.println(nomi.stream().count());
System.out.println(Stream.of(1, 2, 3).count());
System.out.println(Arrays.stream(new int[] {4, 5}).sum());
```

```uscita
3
3
9
```

## Tenere solo gli elementi che servono {#stream-filter}
sintassi: stream.filter(elemento -> condizione)
cosa: `filter` tiene gli elementi per cui la condizione è vera e scarta gli altri.
cerca: filter filtrare predicato condizione elementi stream toList selezionare
concetto: lista.filtra
livello: base
vedi: java.stream-map, java.lambda-predicate

```java
import java.util.List;

List<String> nomi = List.of("Anna", "Marco", "Giulia", "Luca");
List<String> lunghi = nomi.stream().filter(n -> n.length() > 4).toList();
System.out.println(lunghi);
```

```uscita
[Marco, Giulia]
```

## Trasformare ogni elemento {#stream-map}
sintassi: stream.map(elemento -> nuovoValore)
cosa: `map` applica una funzione a ogni elemento e produce uno stream dei risultati, anche di un tipo diverso.
cerca: map trasformare convertire elementi funzione riferimento a metodo String::length
concetto: lista.trasforma
livello: base
vedi: java.stream-filter, java.stream-flatmap

```java
import java.util.List;

List<String> nomi = List.of("Anna", "Marco");
System.out.println(nomi.stream().map(String::toUpperCase).toList());
System.out.println(nomi.stream().map(String::length).toList());
```

```uscita
[ANNA, MARCO]
[4, 5]
```

## Ordinare gli elementi {#stream-sorted}
sintassi: stream.sorted(Comparator.comparing(chiave))
cosa: `sorted()` ordina per ordine naturale; con un `Comparator` scegli il criterio, e `thenComparing` aggiunge un secondo criterio.
cerca: sorted ordinare Comparator comparing thenComparing reverseOrder ordinamento criterio
concetto: lista.ordina-per
livello: base
vedi: java.stream-max

```java
import java.util.Comparator;
import java.util.List;

List<String> nomi = List.of("Marco", "Anna", "Giulia", "Luca");
System.out.println(nomi.stream().sorted().toList());
System.out.println(nomi.stream().sorted(Comparator.comparing(String::length)
    .thenComparing(Comparator.naturalOrder())).toList());
System.out.println(nomi.stream().sorted(Comparator.reverseOrder()).toList());
```

```uscita
[Anna, Giulia, Luca, Marco]
[Anna, Luca, Marco, Giulia]
[Marco, Luca, Giulia, Anna]
```

## Togliere i doppioni {#stream-distinct}
sintassi: stream.distinct()
cosa: `distinct` scarta i duplicati usando `equals`, mantenendo il primo di ogni valore e l’ordine di arrivo.
cerca: distinct doppioni duplicati unici rimuovere ripetuti stream equals
concetto: lista.unici
livello: base
vedi: java.stream-to-list

```java
import java.util.List;

List<Integer> voti = List.of(7, 8, 7, 9, 8);
System.out.println(voti.stream().distinct().toList());
```

```uscita
[7, 8, 9]
```

## Saltare e limitare gli elementi {#stream-limit-skip}
sintassi: stream.skip(n).limit(m)
cosa: `skip(n)` salta i primi `n` elementi e `limit(m)` ne tiene al massimo `m`: è il modo per fare la paginazione.
cerca: limit skip paginazione primi elementi salta pagina fetta sottolista
concetto: lista.fetta
livello: base
vedi: java.stream-iterate, java.stream-takewhile

```java
import java.util.List;

List<String> nomi = List.of("Anna", "Marco", "Giulia", "Luca", "Sara");
System.out.println(nomi.stream().skip(1).limit(3).toList());
```

```uscita
[Marco, Giulia, Luca]
```

## Raccogliere in una lista o in un insieme {#stream-to-list}
sintassi: stream.toList() · collect(Collectors.toCollection(ArrayList::new))
cosa: `toList()` restituisce una lista non modificabile; per una `ArrayList` modificabile usa `Collectors.toCollection`, per un insieme `Collectors.toSet()`.
cerca: toList collect Collectors toSet toCollection ArrayList modificabile raccogliere risultato
livello: medio
vedi: java.stream-distinct

`toList()` esiste da Java 16; il vecchio `Collectors.toList()` non garantisce che la lista sia modificabile.

```java
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

List<String> nomi = List.of("Anna", "Marco", "Anna");
List<String> modificabile = nomi.stream().collect(Collectors.toCollection(ArrayList::new));
modificabile.add("Luca");
Set<String> unici = nomi.stream().collect(Collectors.toSet());
System.out.println(modificabile + " " + unici.size());
```

```uscita
[Anna, Marco, Anna, Luca] 2
```

## Raggruppare per un criterio {#stream-grouping}
sintassi: Collectors.groupingBy(funzioneChiave)
cosa: `groupingBy` costruisce una mappa che associa ogni chiave alla lista degli elementi che la producono; un secondo collector trasforma i valori.
cerca: groupingBy raggruppare Collectors mapping gruppi per categoria mappa di liste TreeMap
concetto: lista.raggruppa
livello: medio
vedi: java.stream-counting, java.stream-partitioning

Passando `TreeMap::new` le chiavi escono ordinate; con la `HashMap` predefinita l’ordine non è garantito.

```java
import java.util.*;
import java.util.stream.Collectors;

record Contatto(String nome, String citta) {}
List<Contatto> contatti = List.of(new Contatto("Anna", "Roma"), new Contatto("Marco", "Milano"),
    new Contatto("Luca", "Milano"), new Contatto("Davide", "Roma"));
Map<String, List<String>> perCitta = contatti.stream().collect(
    Collectors.groupingBy(Contatto::citta, TreeMap::new,
        Collectors.mapping(Contatto::nome, Collectors.toList())));
System.out.println(perCitta);
```

```uscita
{Milano=[Marco, Luca], Roma=[Anna, Davide]}
```

## Contare le occorrenze {#stream-counting}
sintassi: Collectors.groupingBy(chiave, Collectors.counting())
cosa: Combinando `groupingBy` e `counting()` ottieni quante volte compare ogni valore, come `Map<chiave, Long>`.
cerca: counting groupingBy contare occorrenze frequenze istogramma conteggio per valore
concetto: mappa.conta
livello: medio
vedi: java.stream-grouping

```java
import java.util.*;
import java.util.stream.Collectors;

List<String> citta = List.of("Roma", "Milano", "Roma", "Torino", "Milano", "Roma");
Map<String, Long> conteggio = citta.stream()
    .collect(Collectors.groupingBy(c -> c, TreeMap::new, Collectors.counting()));
System.out.println(conteggio);
```

```uscita
{Milano=2, Roma=3, Torino=1}
```

## Unire gli elementi in un testo {#stream-joining}
sintassi: Collectors.joining(separatore, prefisso, suffisso)
cosa: `joining` concatena gli elementi di testo con un separatore e, se vuoi, un prefisso e un suffisso.
cerca: joining unire stringhe separatore Collectors String.join concatenare virgola
concetto: testo.unisci-lista
livello: base
vedi: java.stream-map

Funziona solo con elementi `CharSequence`: se hai numeri, trasformali prima con `map(String::valueOf)`.

```java
import java.util.List;
import java.util.stream.Collectors;

List<String> nomi = List.of("Anna", "Marco", "Giulia");
System.out.println(nomi.stream().collect(Collectors.joining(", ", "[", "]")));
```

```uscita
[Anna, Marco, Giulia]
```

## Costruire una mappa dagli elementi {#stream-to-map}
sintassi: Collectors.toMap(chiave, valore, unisci, TreeMap::new)
cosa: `toMap` crea una mappa da due funzioni; con chiavi doppie lancia `IllegalStateException`, a meno che passi una funzione che le unisce.
cerca: toMap mappa chiavi valori Collectors duplicate key merge creare mappa da lista
concetto: mappa.da-coppie
livello: medio
vedi: java.stream-grouping

```java
import java.util.*;
import java.util.stream.Collectors;

List<String> nomi = List.of("Anna", "Marco", "Giulia");
Map<String, Integer> lunghezze = nomi.stream()
    .collect(Collectors.toMap(n -> n, String::length, (a, b) -> a, TreeMap::new));
System.out.println(lunghezze);
```

```uscita
{Anna=4, Giulia=6, Marco=5}
```

## Dividere in due gruppi {#stream-partitioning}
sintassi: Collectors.partitioningBy(condizione)
cosa: `partitioningBy` divide gli elementi in due liste, con chiavi `true` e `false`, secondo una condizione.
cerca: partitioningBy dividere due gruppi true false pari dispari Collectors suddividere
livello: medio
vedi: java.stream-grouping

Le chiavi `true` e `false` ci sono sempre, anche se un gruppo è vuoto.

```java
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

List<Integer> numeri = List.of(1, 2, 3, 4, 5, 6);
Map<Boolean, List<Integer>> parti = numeri.stream()
    .collect(Collectors.partitioningBy(n -> n % 2 == 0));
System.out.println(parti);
```

```uscita
{false=[1, 3, 5], true=[2, 4, 6]}
```

## Ridurre a un solo valore {#stream-reduce}
sintassi: stream.reduce(iniziale, (a, b) -> …)
cosa: `reduce` combina gli elementi a coppie in un solo valore; con il valore iniziale restituisce il tipo diretto, senza restituisce un `Optional`.
cerca: reduce ridurre fold accumulare somma prodotto combinare elementi identità
concetto: lista.riduci
livello: medio
vedi: java.stream-sum

```java
import java.util.List;
import java.util.Optional;

List<Integer> numeri = List.of(1, 2, 3, 4);
int somma = numeri.stream().reduce(0, Integer::sum);
Optional<Integer> prodotto = numeri.stream().reduce((a, b) -> a * b);
System.out.println(somma + " " + prodotto.get());
```

```uscita
10 24
```

## Sommare i valori con mapToInt {#stream-sum}
sintassi: stream.mapToInt(funzione).sum()
cosa: `mapToInt` passa a un `IntStream`, che ha `sum`, `average`, `max` e `min` senza oggetti `Integer` in mezzo.
cerca: mapToInt sum IntStream somma totale mapToDouble mapToLong somma elementi
concetto: lista.somma
livello: base
vedi: java.stream-average, java.stream-reduce

```java
import java.util.List;

List<String> nomi = List.of("Anna", "Marco", "Giulia");
int lettere = nomi.stream().mapToInt(String::length).sum();
System.out.println(lettere);
```

```uscita
15
```

## Calcolare la media {#stream-average}
sintassi: stream.mapToInt(…).average()
cosa: `average()` restituisce un `OptionalDouble`, vuoto se lo stream è vuoto: con `orElse` scegli il valore di riserva.
cerca: average media OptionalDouble IntStream summaryStatistics orElse calcolare media
concetto: numero.media
livello: base
vedi: java.stream-sum, java.stream-statistiche

```java
import java.util.List;

List<Integer> voti = List.of(7, 9, 6, 8);
double media = voti.stream().mapToInt(Integer::intValue).average().orElse(0);
System.out.println(media);
```

```uscita
7.5
```

## Minimo, massimo e somma in un passaggio {#stream-statistiche}
sintassi: stream.mapToInt(…).summaryStatistics()
cosa: `summaryStatistics()` calcola numero, somma, minimo, massimo e media in un solo giro sui dati.
cerca: summaryStatistics IntSummaryStatistics getMin getMax getAverage statistiche un solo passaggio
livello: medio
vedi: java.stream-average

```java
import java.util.IntSummaryStatistics;
import java.util.List;

List<Integer> voti = List.of(7, 9, 6, 8);
IntSummaryStatistics s = voti.stream().mapToInt(Integer::intValue).summaryStatistics();
System.out.println(s.getMin() + " " + s.getMax() + " " + s.getSum() + " " + s.getCount());
```

```uscita
6 9 30 4
```

## Contare gli elementi che soddisfano una regola {#stream-count}
sintassi: stream.filter(condizione).count()
cosa: `count()` restituisce il numero di elementi dello stream come `long`: con `filter` conta solo quelli che rispettano la condizione.
cerca: count contare elementi filtrati long quanti stream filter condizione
concetto: lista.conta
livello: base
vedi: java.stream-filter

```java
import java.util.List;

List<String> nomi = List.of("Anna", "Marco", "Giulia", "Luca");
long conC = nomi.stream().filter(n -> n.contains("c")).count();
System.out.println(conC);
```

```uscita
2
```

## Trovare il valore più grande {#stream-max}
sintassi: stream.max(comparatore)
cosa: `max` e `min` richiedono un `Comparator` e restituiscono un `Optional`, vuoto se lo stream è vuoto.
cerca: max min Comparator comparingInt Optional elemento più grande massimo minimo stream
concetto: lista.massimo
livello: base
vedi: java.stream-sorted, java.optional-or-else

```java
import java.util.Comparator;
import java.util.List;

List<String> nomi = List.of("Anna", "Marco", "Giulia", "Luca");
String piuLungo = nomi.stream().max(Comparator.comparingInt(String::length)).orElse("");
System.out.println(piuLungo);
```

```uscita
Giulia
```

## Trovare il primo che rispetta una regola {#stream-find-first}
sintassi: stream.filter(condizione).findFirst()
cosa: `findFirst()` restituisce il primo elemento come `Optional` e smette di scorrere lo stream appena lo trova.
cerca: findFirst findAny trovare primo elemento Optional cercare stream cortocircuito
concetto: lista.trova
livello: base
vedi: java.optional-or-else

```java
import java.util.List;
import java.util.Optional;

List<String> nomi = List.of("Anna", "Marco", "Giulia", "Luca");
Optional<String> primo = nomi.stream().filter(n -> n.startsWith("G")).findFirst();
System.out.println(primo.orElse("nessuno"));
```

```uscita
Giulia
```

## Verificare condizioni su tutti gli elementi {#stream-match}
sintassi: stream.anyMatch(c) · allMatch(c) · noneMatch(c)
cosa: `anyMatch` è vero se almeno un elemento rispetta la condizione, `allMatch` se la rispettano tutti, `noneMatch` se non la rispetta nessuno.
cerca: anyMatch allMatch noneMatch almeno uno tutti nessuno condizione booleano stream
concetto: condizione.qualcuno
livello: base
vedi: java.stream-filter

Su uno stream vuoto `allMatch` e `noneMatch` sono veri, `anyMatch` è falso.

```java
import java.util.List;

List<Integer> voti = List.of(7, 9, 6, 8);
System.out.println(voti.stream().anyMatch(v -> v > 8));
System.out.println(voti.stream().allMatch(v -> v >= 6));
System.out.println(voti.stream().noneMatch(v -> v < 0));
```

```uscita
true
true
true
```

## Appiattire liste annidate con flatMap {#stream-flatmap}
sintassi: stream.flatMap(elemento -> altroStream)
cosa: `flatMap` trasforma ogni elemento in uno stream e unisce tutti gli stream in uno solo: toglie un livello di annidamento.
cerca: flatMap appiattire liste annidate flatten lista di liste unire stream
concetto: lista.appiattisci
livello: medio
vedi: java.stream-map

```java
import java.util.List;

List<List<Integer>> gruppi = List.of(List.of(1, 2), List.of(3), List.of(4, 5));
System.out.println(gruppi.stream().flatMap(List::stream).toList());
```

```uscita
[1, 2, 3, 4, 5]
```

## Generare una sequenza con Stream.iterate {#stream-iterate}
sintassi: Stream.iterate(iniziale, n -> prossimo)
cosa: `Stream.iterate` produce una sequenza infinita da un valore e una regola: fermala con `limit`, oppure con una condizione come secondo argomento.
cerca: Stream.iterate Stream.generate sequenza infinita limit generatore progressione potenze
concetto: ciclo.generatore
livello: medio
vedi: java.stream-limit-skip

```java
import java.util.stream.Stream;

System.out.println(Stream.iterate(1, n -> n * 2).limit(6).toList());
System.out.println(Stream.iterate(1, n -> n < 50, n -> n * 3).toList());
```

```uscita
[1, 2, 4, 8, 16, 32]
[1, 3, 9, 27]
```

## Prendere o saltare finché vale una condizione {#stream-takewhile}
sintassi: stream.takeWhile(condizione) · stream.dropWhile(condizione)
cosa: `takeWhile` tiene gli elementi finché la condizione è vera e si ferma al primo falso; `dropWhile` fa il contrario e tiene il resto.
cerca: takeWhile dropWhile finché condizione ferma prefisso stream ordinato Java 9
livello: medio
vedi: java.stream-filter, java.stream-limit-skip

A differenza di `filter`, dopo il primo elemento che non rispetta la condizione non guarda più nulla.

```java
import java.util.List;

List<Integer> numeri = List.of(1, 2, 3, 10, 4);
System.out.println(numeri.stream().takeWhile(n -> n < 5).toList());
System.out.println(numeri.stream().dropWhile(n -> n < 5).toList());
```

```uscita
[1, 2, 3]
[10, 4]
```

## Raggruppare in finestre con i gatherer {#stream-gatherer}
sintassi: stream.gather(Gatherers.windowFixed(n))
cosa: I gatherer, definitivi da Java 24, aggiungono passaggi intermedi allo stream: `windowFixed` crea gruppi di `n` elementi, `windowSliding` finestre che scorrono.
cerca: gather Gatherers windowFixed windowSliding scan finestre mobili Java 24 operazioni intermedie
concetto: lista.finestre
da: Java 24
livello: avanzato
vedi: java.stream-limit-skip

Con `windowFixed` l’ultimo gruppo può essere più corto.

```java
import java.util.stream.Gatherers;
import java.util.stream.Stream;

System.out.println(Stream.of(1, 2, 3, 4, 5).gather(Gatherers.windowFixed(2)).toList());
System.out.println(Stream.of(1, 2, 3, 4, 5).gather(Gatherers.windowSliding(3)).toList());
```

```uscita
[[1, 2], [3, 4], [5]]
[[1, 2, 3], [2, 3, 4], [3, 4, 5]]
```

## Perché uno stream si usa una volta sola {#stream-riuso}
sintassi: IllegalStateException: stream has already been operated upon or closed
cosa: Dopo un’operazione finale (`count`, `toList`, `forEach`…) lo stream è consumato: per ripetere servono uno stream nuovo o un `Supplier`.
cerca: stream già usato IllegalStateException operated upon or closed riutilizzare consumato supplier
livello: medio
vedi: java.stream-crea

Se ti serve lo stesso stream due volte, crealo due volte dalla collezione di partenza.

```java
import java.util.stream.Stream;

Stream<String> flusso = Stream.of("Anna", "Marco");
System.out.println(flusso.count());
try {
    flusso.count();
} catch (IllegalStateException e) {
    System.out.println(e.getMessage());
}
```

```uscita
2
stream has already been operated upon or closed
```
