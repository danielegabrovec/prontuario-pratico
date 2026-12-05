---
argomento: cicli
titolo: Cicli
intro: for, for esteso, while, do-while, break, continue con etichetta e la sequenza di numeri con IntStream.
---

## Ripetere un numero di volte con for {#for-classico}
sintassi: for (int i = 0; i < n; i++) { … }
cosa: Il `for` ha tre parti: l’inizio (`int i = 0`), la condizione per continuare (`i < n`) e il passo (`i++`). Con `i` da 0 a `n - 1` il corpo gira `n` volte.
cerca: for ciclo contatore ripetere n volte indice incremento iterazione
concetto: ciclo.per
livello: base
ex: pl:java/java-flusso-funzioni#2

```java
for (int i = 1; i <= 3; i++) {
    System.out.println("Giro " + i);
}
```

```uscita
Giro 1
Giro 2
Giro 3
```

## Scorrere gli elementi con il for esteso {#for-each}
sintassi: for (Tipo elemento : raccolta) { … }
cosa: Visita ogni elemento di un array o di una collezione, in ordine, senza indice. Non puoi aggiungere o togliere elementi della collezione mentre la scorri.
cerca: for each foreach for-each scorrere elementi lista array collezione iterare
concetto: ciclo.per-ogni
livello: base

```java
import java.util.List;

var nomi = List.of("Anna", "Marco", "Giulia");
for (String nome : nomi) {
    System.out.println(nome);
}
```

```uscita
Anna
Marco
Giulia
```

## Scorrere una lista con l’indice {#for-indice}
sintassi: for (int i = 0; i < lista.size(); i++) { lista.get(i) }
cosa: Quando ti serve la posizione dell’elemento, usa un `for` con l’indice. Per un array la lunghezza è `array.length`, senza parentesi.
cerca: indice posizione numerare for lista get size elemento corrente
concetto: ciclo.per-indice
livello: base

```java
import java.util.List;

var nomi = List.of("Anna", "Marco", "Giulia");
for (int i = 0; i < nomi.size(); i++) {
    System.out.println((i + 1) + ". " + nomi.get(i));
}
```

```uscita
1. Anna
2. Marco
3. Giulia
```

## Ripetere finché una condizione è vera {#while}
sintassi: while (condizione) { … }
cosa: Controlla la condizione prima di ogni giro: se è falsa fin dall’inizio il corpo non gira mai. Dentro il corpo qualcosa deve cambiare la condizione, o il ciclo non finisce.
cerca: while ciclo finché condizione ripetere ciclo infinito
concetto: ciclo.finche
livello: base
ex: pl:java/java-flusso-funzioni#2

```java
int numero = 100;
int passi = 0;
while (numero > 1) {
    numero /= 2;
    passi++;
}
System.out.println(passi);
```

```uscita
6
```

## Ripetere almeno una volta con do … while {#do-while}
sintassi: do { … } while (condizione);
cosa: Esegue il corpo e solo dopo controlla la condizione: il corpo gira sempre almeno una volta. Ricordati il punto e virgola finale.
cerca: do while ciclo almeno una volta condizione in coda post-condizione
concetto: ciclo.fai-finche
livello: base

```java
int tentativo = 0;
do {
    tentativo++;
    System.out.println("Tentativo " + tentativo);
} while (tentativo < 3);
```

```uscita
Tentativo 1
Tentativo 2
Tentativo 3
```

## Uscire da un ciclo con break {#break-ciclo}
sintassi: break;
cosa: Ferma subito il ciclo più interno e continua dopo di esso. Serve quando hai già trovato quello che cercavi.
cerca: break interrompere uscire ciclo fermare trovato primo
concetto: ciclo.interrompi
livello: base

```java
for (int n = 20; n < 100; n++) {
    if (n % 7 == 0) {
        System.out.println("Primo multiplo di 7: " + n);
        break;
    }
}
```

```uscita
Primo multiplo di 7: 21
```

## Saltare al giro successivo con continue {#continue-ciclo}
sintassi: continue;
cosa: Salta il resto del corpo e passa al giro successivo. Nel `for` esegue comunque il passo (`i++`); nel `while` ricontrolla la condizione.
cerca: continue saltare iterazione giro successivo escludere filtro
concetto: ciclo.continua
livello: base

```java
for (int n = 1; n <= 7; n++) {
    if (n % 2 == 0) {
        continue;
    }
    System.out.println(n);
}
```

```uscita
1
3
5
7
```

## Uscire da due cicli insieme con un’etichetta {#break-etichetta}
sintassi: nome: for (…) { for (…) { break nome; } }
cosa: Un `break` normale esce solo dal ciclo più interno. Dando un’etichetta al ciclo esterno puoi uscire da entrambi in un colpo; vale anche per `continue etichetta`.
cerca: etichetta label break continue cicli annidati uscire due cicli outer
livello: medio
ex: pl:java/java-flusso-funzioni#2

```java
cerca:
for (int riga = 1; riga <= 3; riga++) {
    for (int colonna = 1; colonna <= 3; colonna++) {
        if (riga * colonna == 4) {
            System.out.println("Trovato " + riga + " per " + colonna);
            break cerca;
        }
    }
}
```

```uscita
Trovato 2 per 2
```

## Annidare un ciclo dentro un altro {#cicli-annidati}
sintassi: for (…) { for (…) { … } }
cosa: Il ciclo interno gira per intero a ogni giro di quello esterno. È il modo per percorrere tabelle e matrici, riga per riga.
cerca: cicli annidati nested tabella matrice righe colonne tabellina doppio for
livello: base

```java
for (int riga = 1; riga <= 3; riga++) {
    for (int colonna = 1; colonna <= 3; colonna++) {
        System.out.printf("%3d", riga * colonna);
    }
    System.out.println();
}
```

```uscita
  1  2  3
  2  4  6
  3  6  9
```

## Contare all’indietro o a salti {#for-indietro}
sintassi: for (int i = 10; i > 0; i -= 3)
cosa: Il passo del `for` può essere qualsiasi istruzione: `i--` per scendere, `i += 2` per saltare. Parti dal valore alto e usa `>` o `>=` nella condizione.
cerca: indietro decrescente passo salti step conto alla rovescia for
livello: base

```java
for (int i = 10; i > 0; i -= 3) {
    System.out.println(i);
}
```

```uscita
10
7
4
1
```

## Generare una sequenza di numeri con IntStream {#intstream-range}
sintassi: IntStream.range(da, a) · IntStream.rangeClosed(da, a)
cosa: `range` produce i numeri da `da` incluso ad `a` escluso; `rangeClosed` include anche `a`. Si combina con `forEach`, `sum` e gli altri metodi degli stream.
cerca: intstream range rangeclosed sequenza numeri intervallo stream foreach sum
concetto: ciclo.intervallo
livello: medio

```java
import java.util.stream.IntStream;

IntStream.rangeClosed(1, 5).forEach(i -> System.out.print(i + " "));
System.out.println();
System.out.println(IntStream.range(0, 5).sum());
```

```uscita
1 2 3 4 5
10
```

## Scorrere due liste insieme {#cicli-coppie}
sintassi: for (int i = 0; i < a.size(); i++) { a.get(i) … b.get(i) }
cosa: Java non ha una funzione `zip`: scorri con un indice solo e leggi la stessa posizione in entrambe le liste. Controlla prima che abbiano la stessa lunghezza.
cerca: zip due liste insieme coppie parallelo indice nomi telefoni
concetto: ciclo.coppie
livello: base

```java
import java.util.List;

var nomi = List.of("Anna", "Marco");
var telefoni = List.of("333 000 0101", "333 000 0102");
for (int i = 0; i < nomi.size(); i++) {
    System.out.println(nomi.get(i) + ": " + telefoni.get(i));
}
```

```uscita
Anna: 333 000 0101
Marco: 333 000 0102
```

## Togliere elementi mentre si scorre una lista {#ciclo-iterator-remove}
sintassi: Iterator it = lista.iterator(); it.remove()
cosa: Togliere elementi dentro un for esteso lancia `ConcurrentModificationException`. Usa un `Iterator` e il suo `remove()`; per una semplice regola `lista.removeIf(...)` è più corto.
cerca: iterator remove togliere durante ciclo concurrentmodificationexception removeif rimuovere scorrendo
livello: medio
vedi: java.lista-remove-if

```java
import java.util.ArrayList;
import java.util.List;

var numeri = new ArrayList<>(List.of(1, 2, 3, 4, 5, 6));
var it = numeri.iterator();
while (it.hasNext()) {
    if (it.next() % 2 == 0) {
        it.remove();
    }
}
System.out.println(numeri);
```

```uscita
[1, 3, 5]
```
