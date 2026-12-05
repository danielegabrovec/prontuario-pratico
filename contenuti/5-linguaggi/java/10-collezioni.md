---
argomento: collezioni
titolo: Array, liste, mappe e insiemi
intro: Gli array, ArrayList e List.of, HashMap e TreeMap, HashSet e TreeSet, le code con ArrayDeque e i metodi di Java 21 per primo e ultimo elemento.
---

## Creare un array {#array-crea}
sintassi: tipo[] nome = {a, b, c} · new tipo[lunghezza]
cosa: Un array ha dimensione fissa e un solo tipo. Gli indici vanno da 0 a `length - 1`. La lunghezza si legge con `length`, senza parentesi.
cerca: array vettore creare dichiarare new tipo[] length dimensione fissa ArrayIndexOutOfBoundsException
concetto: lista.crea
livello: base
vedi: java.array-stampa, java.lista-crea
ex: pl:java/java-collezioni#1

```java
int[] numeri = {4, 8, 15};
String[] nomi = new String[3];
nomi[0] = "Anna";
System.out.println(numeri.length + " " + numeri[1]);
System.out.println(nomi[0] + " " + nomi[1]);
```

```uscita
3 8
Anna null
```

## Stampare il contenuto di un array {#array-stampa}
sintassi: Arrays.toString(array) · Arrays.deepToString(matrice)
cosa: Stampare un array con `println` mostra un codice come `[I@1b6d3586`. Usa `Arrays.toString`; per gli array di array `deepToString`.
cerca: arrays tostring stampare array deeptostring visualizzare contenuto debug println [I@
concetto: debug.stampa-valore
livello: base
vedi: java.debug-log-jul

Per le liste non serve: `List.toString()` stampa già gli elementi.

```java
import java.util.Arrays;

int[] numeri = {4, 8, 15};
int[][] griglia = {{1, 2}, {3, 4}};
System.out.println(Arrays.toString(numeri));
System.out.println(Arrays.deepToString(griglia));
```

```uscita
[4, 8, 15]
[[1, 2], [3, 4]]
```

## Ordinare un array {#array-ordina}
sintassi: Arrays.sort(array) · Arrays.sort(array, comparatore)
cosa: Ordina l’array sul posto, dal più piccolo al più grande. Per i testi senza distinguere maiuscole e minuscole passa `String.CASE_INSENSITIVE_ORDER`.
cerca: arrays.sort ordinare array sul posto crescente case insensitive binarysearch
concetto: lista.ordina
livello: base
vedi: java.lista-ordina

```java
import java.util.Arrays;

int[] numeri = {9, 3, 5, 1};
Arrays.sort(numeri);
System.out.println(Arrays.toString(numeri));
String[] nomi = {"marco", "Anna", "Giulia"};
Arrays.sort(nomi, String.CASE_INSENSITIVE_ORDER);
System.out.println(Arrays.toString(nomi));
```

```uscita
[1, 3, 5, 9]
[Anna, Giulia, marco]
```

## Copiare e riempire un array {#array-copia}
sintassi: Arrays.copyOf(array, n) · Arrays.copyOfRange(array, da, a) · Arrays.fill(array, valore)
cosa: `copyOf` crea un array nuovo della lunghezza indicata (taglia o riempie con zeri), `copyOfRange` ne copia una parte, `fill` assegna lo stesso valore a tutte le celle.
cerca: copyof copyofrange fill copiare array clonare riempire ridimensionare
concetto: lista.copia
livello: base

```java
import java.util.Arrays;

int[] numeri = {4, 8, 15};
System.out.println(Arrays.toString(Arrays.copyOf(numeri, 5)));
System.out.println(Arrays.toString(Arrays.copyOfRange(numeri, 1, 3)));
int[] sette = new int[3];
Arrays.fill(sette, 7);
System.out.println(Arrays.toString(sette));
```

```uscita
[4, 8, 15, 0, 0]
[8, 15]
[7, 7, 7]
```

## Creare una matrice {#array-matrice}
sintassi: new tipo[righe][colonne]
cosa: Una matrice è un array di array: `griglia[riga][colonna]`. Le celle partono da 0. Le righe possono avere lunghezze diverse.
cerca: matrice array bidimensionale 2d righe colonne griglia tabella doppio indice
livello: medio

```java
import java.util.Arrays;

int[][] griglia = new int[2][3];
griglia[1][2] = 9;
for (int[] riga : griglia) {
    System.out.println(Arrays.toString(riga));
}
```

```uscita
[0, 0, 0]
[0, 0, 9]
```

## Trasformare un array in una lista {#array-in-lista}
sintassi: Arrays.asList(array)
cosa: Restituisce una lista che usa lo stesso array: puoi cambiare gli elementi con `set` (e cambia anche l’array), ma non aggiungere né togliere. Per una lista indipendente copia in un `ArrayList`.
cerca: arrays.aslist array in lista convertire dimensione fissa unsupportedoperationexception
livello: medio

```java
import java.util.Arrays;
import java.util.List;

String[] nomi = {"Anna", "Marco"};
List<String> lista = Arrays.asList(nomi);
lista.set(0, "Luca");
System.out.println(nomi[0]);
try {
    lista.add("Sara");
} catch (UnsupportedOperationException e) {
    System.out.println("dimensione fissa");
}
```

```uscita
Luca
dimensione fissa
```

## Creare una lista {#lista-crea}
sintassi: new ArrayList<>() · List.of(a, b, c)
cosa: `ArrayList` è la lista modificabile più usata. `List.of` crea una lista che non si può cambiare e non ammette `null`: ogni `add` o `set` lancia `UnsupportedOperationException`.
cerca: lista arraylist list.of creare elenco immutabile modificabile diamante UnsupportedOperationException
concetto: lista.crea
livello: base
vedi: java.lista-sola-lettura
ex: pl:java/java-collezioni#2

```java
import java.util.ArrayList;
import java.util.List;

List<String> modificabile = new ArrayList<>();
modificabile.add("Anna");
List<String> fissa = List.of("Marco", "Giulia");
System.out.println(modificabile + " " + fissa + " " + fissa.size());
```

```uscita
[Anna] [Marco, Giulia] 2
```

## Contare gli elementi di una lista {#lista-lunghezza}
sintassi: lista.size() · lista.isEmpty()
cosa: `size()` restituisce il numero di elementi; `isEmpty()` dice se è vuota. Per gli array è `length`, per i testi `length()`: tre nomi diversi per la stessa idea.
cerca: size lunghezza contare elementi isempty vuota quanti numero elementi
concetto: lista.lunghezza
livello: base

```java
import java.util.ArrayList;
import java.util.List;

var nomi = new ArrayList<>(List.of("Anna", "Marco"));
System.out.println(nomi.size());
System.out.println(nomi.isEmpty());
```

```uscita
2
false
```

## Aggiungere in fondo a una lista {#lista-aggiungi}
sintassi: lista.add(elemento)
cosa: Mette l’elemento alla fine; la lista cresce da sola. Restituisce sempre `true`.
cerca: add aggiungere append push fondo coda arraylist elemento
concetto: lista.aggiungi-fondo
livello: base
vedi: java.lista-inserisci

```java
import java.util.ArrayList;

var nomi = new ArrayList<String>();
nomi.add("Anna");
nomi.add("Marco");
System.out.println(nomi);
```

```uscita
[Anna, Marco]
```

## Inserire un elemento in una posizione {#lista-inserisci}
sintassi: lista.add(posizione, elemento)
cosa: Inserisce l’elemento alla posizione indicata e sposta quelli che seguono. La posizione deve essere tra 0 e `size()`; altrimenti `IndexOutOfBoundsException`.
cerca: inserire posizione indice add insert spostare elemento in mezzo
concetto: lista.inserisci
livello: base

```java
import java.util.ArrayList;
import java.util.List;

var nomi = new ArrayList<>(List.of("Anna", "Giulia"));
nomi.add(1, "Marco");
System.out.println(nomi);
```

```uscita
[Anna, Marco, Giulia]
```

## Leggere e modificare un elemento {#lista-leggi}
sintassi: lista.get(posizione) · lista.set(posizione, valore)
cosa: `get` legge l’elemento in una posizione; `set` lo sostituisce e restituisce il vecchio valore. Fuori dai limiti lanciano `IndexOutOfBoundsException`.
cerca: get set leggere modificare elemento indice posizione accesso sostituire lista IndexOutOfBoundsException
concetto: lista.leggi
livello: base

```java
import java.util.ArrayList;
import java.util.List;

var nomi = new ArrayList<>(List.of("Anna", "Marco"));
System.out.println(nomi.get(0));
String vecchio = nomi.set(1, "Luca");
System.out.println(vecchio + " -> " + nomi.get(1));
```

```uscita
Anna
Marco -> Luca
```

## Rimuovere un elemento per posizione {#lista-rimuovi-posizione}
sintassi: lista.remove(posizione)
cosa: Toglie l’elemento in quella posizione e lo restituisce; quelli dopo scalano di uno. Con una `List<Integer>` fa attenzione: `remove(1)` è una posizione, non il valore 1.
cerca: remove rimuovere posizione indice togliere elemento integer ambiguità
concetto: lista.rimuovi-posizione
livello: base
vedi: java.lista-rimuovi-valore

```java
import java.util.ArrayList;
import java.util.List;

var numeri = new ArrayList<>(List.of(10, 20, 30));
numeri.remove(0);
System.out.println(numeri);
```

```uscita
[20, 30]
```

## Rimuovere un valore da una lista {#lista-rimuovi-valore}
sintassi: lista.remove(valore)
cosa: Toglie la prima occorrenza del valore e restituisce `true`, oppure `false` se non c’era. Con gli `Integer` serve `Integer.valueOf(20)` per non confondersi con la posizione.
cerca: remove valore elemento togliere occorrenza object integer.valueof lista
concetto: lista.rimuovi-valore
livello: base

```java
import java.util.ArrayList;
import java.util.List;

var numeri = new ArrayList<>(List.of(10, 20, 30, 20));
numeri.remove(Integer.valueOf(20));
System.out.println(numeri);
var nomi = new ArrayList<>(List.of("Anna", "Marco"));
System.out.println(nomi.remove("Sara"));
```

```uscita
[10, 30, 20]
false
```

## Verificare se una lista contiene un valore {#lista-contiene}
sintassi: lista.contains(valore)
cosa: Restituisce `true` se un elemento è uguale al valore, secondo `equals`. La ricerca scorre la lista: su liste molto grandi usa un `Set`.
cerca: contains contiene presente lista elemento verificare cercare equals
concetto: lista.contiene
livello: base

```java
import java.util.List;

var nomi = List.of("Anna", "Marco", "Giulia");
System.out.println(nomi.contains("Marco"));
System.out.println(nomi.contains("marco"));
```

```uscita
true
false
```

## Trovare la posizione di un elemento {#lista-indexof}
sintassi: lista.indexOf(valore) · lista.lastIndexOf(valore)
cosa: Restituisce la posizione della prima occorrenza (o dell’ultima con `lastIndexOf`), oppure `-1` se manca.
cerca: indexof lastindexof posizione trovare elemento indice meno uno cercare
concetto: lista.cerca-posizione
livello: base

```java
import java.util.List;

var nomi = List.of("Anna", "Marco", "Anna");
System.out.println(nomi.indexOf("Anna"));
System.out.println(nomi.lastIndexOf("Anna"));
System.out.println(nomi.indexOf("Luca"));
```

```uscita
0
2
-1
```

## Togliere gli elementi che rispettano una regola {#lista-remove-if}
sintassi: lista.removeIf(condizione)
cosa: Rimuove ogni elemento per cui la condizione è vera, in un solo passaggio, e restituisce `true` se ha tolto qualcosa. Evita l’errore dei cicli che modificano la lista.
cerca: removeif togliere filtrare condizione rimuovere predicato lambda lista
livello: medio
vedi: java.ciclo-iterator-remove

```java
import java.util.ArrayList;
import java.util.List;

var numeri = new ArrayList<>(List.of(1, 2, 3, 4, 5, 6));
numeri.removeIf(n -> n % 2 == 0);
System.out.println(numeri);
```

```uscita
[1, 3, 5]
```

## Ordinare una lista {#lista-ordina}
sintassi: lista.sort(null) · Collections.sort(lista) · lista.sort(Comparator.reverseOrder())
cosa: Ordina la lista sul posto. `sort(null)` e `Collections.sort` usano l’ordine naturale; `Comparator.reverseOrder()` lo inverte. Su una lista di `List.of` lanciano `UnsupportedOperationException`.
cerca: sort ordinare lista collections.sort comparator reverseorder naturale crescente decrescente
concetto: lista.ordina
livello: base
vedi: java.lista-ordina-per

```java
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;

var nomi = new ArrayList<>(List.of("Marco", "Anna", "Giulia"));
Collections.sort(nomi);
System.out.println(nomi);
nomi.sort(Comparator.reverseOrder());
System.out.println(nomi);
```

```uscita
[Anna, Giulia, Marco]
[Marco, Giulia, Anna]
```

## Ordinare per uno o più criteri {#lista-ordina-per}
sintassi: lista.sort(Comparator.comparing(Classe::campo).thenComparing(…))
cosa: `Comparator.comparing` ordina secondo un campo; `thenComparing` aggiunge un criterio per i pari; `reversed()` inverte. Per i numeri usa `comparingInt` per evitare il boxing.
cerca: comparator comparing thencomparing ordinare per campo criterio sort oggetti reversed cognome
concetto: lista.ordina-per
livello: base
vedi: java.ordina-contatti

```java
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

record Contatto(String cognome, int chiamate) {}

var contatti = new ArrayList<>(List.of(new Contatto("Conti", 5), new Contatto("Bianchi", 9), new Contatto("Amato", 9)));
contatti.sort(Comparator.comparingInt(Contatto::chiamate).reversed().thenComparing(Contatto::cognome));
contatti.forEach(c -> System.out.println(c.cognome() + " " + c.chiamate()));
```

```uscita
Amato 9
Bianchi 9
Conti 5
```

## Trovare il valore più grande o più piccolo {#lista-massimo}
sintassi: Collections.max(lista) · Collections.min(lista, comparatore)
cosa: Restituisce l’elemento massimo o minimo secondo l’ordine naturale, oppure secondo un comparatore. Con una lista vuota lancia `NoSuchElementException`.
cerca: collections.max collections.min massimo minimo elemento più grande più piccolo lista
concetto: lista.massimo
livello: base

```java
import java.util.Collections;
import java.util.Comparator;
import java.util.List;

var numeri = List.of(4, 9, 2);
System.out.println(Collections.max(numeri) + " " + Collections.min(numeri));
var nomi = List.of("Anna", "Giulia", "Marco");
System.out.println(Collections.max(nomi, Comparator.comparing(String::length)));
```

```uscita
9 2
Giulia
```

## Estrarre una parte di una lista {#lista-sublist}
sintassi: lista.subList(da, a)
cosa: Restituisce gli elementi da `da` incluso ad `a` escluso. È una vista sulla lista originale: se la cambi cambia anche l’originale. Per una copia indipendente avvolgila in un `new ArrayList<>(…)`.
cerca: sublist fetta slice parte lista estrarre intervallo sottolista vista
concetto: lista.fetta
livello: medio

```java
import java.util.ArrayList;
import java.util.List;

var numeri = List.of(10, 20, 30, 40, 50);
System.out.println(numeri.subList(1, 3));
var copia = new ArrayList<>(numeri.subList(3, 5));
System.out.println(copia);
```

```uscita
[20, 30]
[40, 50]
```

## Copiare una lista {#lista-copia}
sintassi: new ArrayList<>(lista) · List.copyOf(lista)
cosa: `new ArrayList<>(lista)` crea una copia modificabile; `List.copyOf` una copia non modificabile. La copia è superficiale: gli oggetti dentro restano gli stessi.
cerca: copiare lista clonare copia superficiale new arraylist copyof duplicare
concetto: lista.copia
livello: base

```java
import java.util.ArrayList;
import java.util.List;

var originale = new ArrayList<>(List.of(1, 2, 3));
var copia = new ArrayList<>(originale);
copia.add(4);
System.out.println(originale + " " + copia);
```

```uscita
[1, 2, 3] [1, 2, 3, 4]
```

## Unire più liste {#lista-unisci}
sintassi: lista.addAll(altra)
cosa: Aggiunge in fondo tutti gli elementi di un’altra collezione, uno dopo l’altro. Con `add(altraLista)` aggiungeresti invece la lista intera come un solo elemento.
cerca: addall unire concatenare liste aggiungere più elementi estendere
concetto: lista.unisci
livello: base

```java
import java.util.ArrayList;
import java.util.List;

var nomi = new ArrayList<>(List.of("Anna"));
nomi.addAll(List.of("Marco", "Giulia"));
System.out.println(nomi);
```

```uscita
[Anna, Marco, Giulia]
```

## Rendere una lista non modificabile {#lista-sola-lettura}
sintassi: Collections.unmodifiableList(lista) · List.copyOf(lista)
cosa: `unmodifiableList` è una vista: chi la riceve non può cambiarla, ma vede le modifiche fatte alla lista originale. `List.copyOf` crea invece una copia indipendente.
cerca: unmodifiablelist sola lettura immutabile non modificabile proteggere lista vista copyof
concetto: lista.sola-lettura
livello: medio

```java
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

var nomi = new ArrayList<>(List.of("Anna", "Marco"));
List<String> vista = Collections.unmodifiableList(nomi);
nomi.add("Giulia");
System.out.println(vista);
try {
    vista.add("Luca");
} catch (UnsupportedOperationException e) {
    System.out.println("non modificabile");
}
```

```uscita
[Anna, Marco, Giulia]
non modificabile
```

## Togliere i doppioni da una lista {#lista-unici}
sintassi: new ArrayList<>(new LinkedHashSet<>(lista))
cosa: Un `Set` non ammette doppioni. `LinkedHashSet` mantiene l’ordine di arrivo; con `TreeSet` ottieni invece gli elementi ordinati.
cerca: doppioni duplicati unici distinct linkedhashset set togliere ripetuti
concetto: lista.unici
livello: base
vedi: java.togli-doppioni

```java
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;

var numeri = List.of(3, 1, 3, 2, 1);
var unici = new ArrayList<>(new LinkedHashSet<>(numeri));
System.out.println(unici);
```

```uscita
[3, 1, 2]
```

## Mescolare una lista {#lista-mescola}
sintassi: Collections.shuffle(lista) · Collections.shuffle(lista, new Random(seme))
cosa: Rimescola la lista sul posto. Con lo stesso seme ottieni sempre lo stesso ordine, utile nei test. La lista deve essere modificabile.
cerca: shuffle mescolare casuale random ordine lista collections.shuffle seme
concetto: lista.mescola
livello: base
uscita: varia

```java
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

var carte = new ArrayList<>(List.of("A", "B", "C", "D"));
Collections.shuffle(carte);
System.out.println(carte);
```

## Scegliere un elemento a caso {#lista-casuale}
sintassi: lista.get(ThreadLocalRandom.current().nextInt(lista.size()))
cosa: Scegli una posizione casuale tra 0 e `size() - 1` e leggi l’elemento. Non farlo su una lista vuota: `nextInt(0)` lancia un errore.
cerca: elemento casuale random scegliere a caso lista threadlocalrandom estrarre
concetto: lista.elemento-casuale
livello: base
uscita: varia

```java
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

var nomi = List.of("Anna", "Marco", "Giulia");
String scelto = nomi.get(ThreadLocalRandom.current().nextInt(nomi.size()));
System.out.println(scelto);
```

## Leggere il primo e l’ultimo elemento {#sequenced-primo-ultimo}
sintassi: lista.getFirst() · lista.getLast()
cosa: Da Java 21 le liste (e le `Deque`) hanno i metodi `getFirst` e `getLast`. Sono più chiari di `get(size() - 1)` e lanciano `NoSuchElementException` se la lista è vuota.
cerca: getfirst getlast primo ultimo elemento sequencedcollection java 21 lista
concetto: lista.ultimo
livello: medio
da: Java 21

```java
import java.util.List;

var nomi = List.of("Anna", "Marco", "Giulia");
System.out.println(nomi.getFirst());
System.out.println(nomi.getLast());
```

```uscita
Anna
Giulia
```

## Aggiungere all’inizio di una lista {#sequenced-aggiungi-inizio}
sintassi: lista.addFirst(elemento) · lista.addLast(elemento)
cosa: `addFirst` mette l’elemento in testa, `addLast` in coda. Su `ArrayList` spostare tutti gli elementi costa: per code usate molto è meglio `ArrayDeque`.
cerca: addfirst addlast aggiungere inizio testa coda java 21 sequenced inserire in testa
concetto: lista.aggiungi-inizio
livello: medio
da: Java 21

```java
import java.util.ArrayList;
import java.util.List;

var nomi = new ArrayList<>(List.of("Marco", "Giulia"));
nomi.addFirst("Anna");
nomi.addLast("Luca");
System.out.println(nomi);
```

```uscita
[Anna, Marco, Giulia, Luca]
```

## Togliere l’ultimo o il primo elemento {#sequenced-rimuovi-fondo}
sintassi: lista.removeLast() · lista.removeFirst()
cosa: Toglie e restituisce l’ultimo o il primo elemento. Su una lista vuota lanciano `NoSuchElementException`.
cerca: removelast removefirst togliere ultimo primo pop java 21 sequenced rimuovere
concetto: lista.rimuovi-fondo
livello: medio
da: Java 21

```java
import java.util.ArrayList;
import java.util.List;

var nomi = new ArrayList<>(List.of("Anna", "Marco", "Giulia"));
System.out.println(nomi.removeLast());
System.out.println(nomi.removeFirst());
System.out.println(nomi);
```

```uscita
Giulia
Anna
[Marco]
```

## Invertire l’ordine di una lista {#lista-inverti}
sintassi: lista.reversed() · Collections.reverse(lista)
cosa: Da Java 21 `reversed()` restituisce una vista con l’ordine rovesciato, senza toccare l’originale. `Collections.reverse` invece inverte la lista sul posto.
cerca: reversed reverse invertire ordine rovesciare lista collections.reverse java 21
concetto: lista.inverti
livello: medio
da: Java 21

```java
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

var nomi = List.of("Anna", "Marco", "Giulia");
System.out.println(nomi.reversed());
var copia = new ArrayList<>(nomi);
Collections.reverse(copia);
System.out.println(copia);
```

```uscita
[Giulia, Marco, Anna]
[Giulia, Marco, Anna]
```

## Creare una mappa {#mappa-crea}
sintassi: new HashMap<>() · Map.of(chiave, valore, …)
cosa: `HashMap` è la mappa modificabile più comune. `Map.of` crea una mappa non modificabile con fino a 10 coppie, senza `null`, e senza un ordine garantito.
cerca: map hashmap mappa dizionario creare chiave valore map.of coppie
concetto: mappa.crea
livello: base
vedi: java.mappa-ordinata
ex: pl:java/java-collezioni#4

```java
import java.util.HashMap;
import java.util.Map;

var eta = new HashMap<String, Integer>();
eta.put("Anna", 34);
eta.put("Marco", 41);
Map<String, Integer> fissa = Map.of("Luca", 46);
System.out.println(eta.size() + " " + fissa);
```

```uscita
2 {Luca=46}
```

## Leggere un valore dalla mappa {#mappa-get}
sintassi: mappa.get(chiave)
cosa: Restituisce il valore associato alla chiave, oppure `null` se la chiave non c’è. Se il valore è un `Integer`, assegnarlo a un `int` con `null` lancia `NullPointerException`.
cerca: get leggere valore mappa chiave null hashmap accedere NullPointerException
concetto: mappa.leggi
livello: base

```java
import java.util.HashMap;

var eta = new HashMap<String, Integer>();
eta.put("Anna", 34);
System.out.println(eta.get("Anna"));
System.out.println(eta.get("Sara"));
```

```uscita
34
null
```

## Leggere con un valore di riserva {#mappa-get-or-default}
sintassi: mappa.getOrDefault(chiave, riserva)
cosa: Restituisce il valore della chiave oppure la riserva se manca. La mappa non viene modificata.
cerca: getordefault valore predefinito default riserva chiave mancante mappa
concetto: mappa.leggi-riserva
livello: base

```java
import java.util.HashMap;

var eta = new HashMap<String, Integer>();
eta.put("Anna", 34);
int sara = eta.getOrDefault("Sara", 0);
System.out.println(sara + " " + eta.getOrDefault("Anna", 0));
```

```uscita
0 34
```

## Aggiungere o cambiare una voce {#mappa-put}
sintassi: mappa.put(chiave, valore) · mappa.putIfAbsent(chiave, valore)
cosa: `put` inserisce o sostituisce, e restituisce il vecchio valore (o `null`). `putIfAbsent` scrive solo se la chiave non esiste ancora.
cerca: put putifabsent aggiungere modificare inserire voce mappa chiave valore sovrascrivere
concetto: mappa.scrivi
livello: base

```java
import java.util.HashMap;

var eta = new HashMap<String, Integer>();
eta.put("Anna", 34);
Integer vecchio = eta.put("Anna", 35);
eta.putIfAbsent("Anna", 99);
eta.putIfAbsent("Luca", 46);
System.out.println(vecchio + " " + eta.get("Anna") + " " + eta.get("Luca"));
```

```uscita
34 35 46
```

## Rimuovere una voce dalla mappa {#mappa-remove}
sintassi: mappa.remove(chiave)
cosa: Toglie la voce e restituisce il valore che aveva, oppure `null` se la chiave non c’era.
cerca: remove rimuovere togliere voce mappa chiave eliminare hashmap
concetto: mappa.rimuovi
livello: base

```java
import java.util.HashMap;

var eta = new HashMap<String, Integer>();
eta.put("Anna", 34);
System.out.println(eta.remove("Anna"));
System.out.println(eta.remove("Anna"));
System.out.println(eta.size());
```

```uscita
34
null
0
```

## Verificare se esiste una chiave {#mappa-contains-key}
sintassi: mappa.containsKey(chiave) · mappa.containsValue(valore)
cosa: `containsKey` è molto veloce nelle `HashMap`; `containsValue` scorre tutti i valori. Se la chiave esiste ma ha valore `null`, `get` e `containsKey` danno risposte diverse.
cerca: containskey containsvalue esiste chiave valore verificare mappa presente
concetto: mappa.contiene-chiave
livello: base

```java
import java.util.HashMap;

var eta = new HashMap<String, Integer>();
eta.put("Anna", 34);
System.out.println(eta.containsKey("Anna"));
System.out.println(eta.containsKey("Sara"));
System.out.println(eta.containsValue(34));
```

```uscita
true
false
true
```

## Elencare le chiavi e i valori {#mappa-chiavi-valori}
sintassi: mappa.keySet() · mappa.values()
cosa: `keySet()` restituisce le chiavi, `values()` i valori. Sono viste sulla mappa, non copie. Con `HashMap` l’ordine non è garantito: per averne uno prevedibile usa `TreeMap` o `LinkedHashMap`.
cerca: keyset values chiavi valori elenco mappa elencare viste treemap
concetto: mappa.chiavi
livello: base
vedi: java.mappa-scorri

```java
import java.util.TreeMap;

var eta = new TreeMap<String, Integer>();
eta.put("Marco", 41);
eta.put("Anna", 34);
System.out.println(eta.keySet());
System.out.println(eta.values());
```

```uscita
[Anna, Marco]
[34, 41]
```

## Scorrere chiavi e valori {#mappa-scorri}
sintassi: for (var voce : mappa.entrySet()) · mappa.forEach((k, v) -> …)
cosa: `entrySet()` dà le coppie chiave-valore: con `getKey()` e `getValue()` le leggi senza cercare ogni chiave. `forEach` con una lambda a due parametri è più corto.
cerca: entryset foreach scorrere mappa coppie chiave valore ciclo iterare map.entry getkey getvalue
concetto: mappa.scorri
livello: base

```java
import java.util.LinkedHashMap;

var eta = new LinkedHashMap<String, Integer>();
eta.put("Anna", 34);
eta.put("Marco", 41);
for (var voce : eta.entrySet()) {
    System.out.println(voce.getKey() + " = " + voce.getValue());
}
eta.forEach((nome, anni) -> System.out.println(nome + ": " + anni));
```

```uscita
Anna = 34
Marco = 41
Anna: 34
Marco: 41
```

## Contare le occorrenze con merge {#mappa-conta}
sintassi: mappa.merge(chiave, 1, Integer::sum)
cosa: `merge` inserisce il valore se la chiave manca, altrimenti combina il vecchio con il nuovo usando la funzione. Con `Integer::sum` è il modo più corto per contare.
cerca: merge contare occorrenze frequenza parole conteggio contatore integer sum mappa
concetto: mappa.conta
livello: base
vedi: java.conta-parole

```java
import java.util.TreeMap;

String testo = "a b a c b a";
var conteggio = new TreeMap<String, Integer>();
for (String parola : testo.split(" ")) {
    conteggio.merge(parola, 1, Integer::sum);
}
System.out.println(conteggio);
```

```uscita
{a=3, b=2, c=1}
```

## Raggruppare gli elementi in una mappa di liste {#mappa-compute-if-absent}
sintassi: mappa.computeIfAbsent(chiave, k -> new ArrayList<>()).add(valore)
cosa: Se la chiave manca crea la lista vuota, poi restituisce la lista della chiave: puoi aggiungere subito. La funzione non deve modificare la stessa mappa durante il calcolo.
cerca: computeifabsent raggruppare group by mappa di liste chiave lista categoria raggruppamento
concetto: lista.raggruppa
livello: medio
vedi: java.raggruppa-citta
ex: pl:java/java-ref-tipi-collezioni#7

```java
import java.util.ArrayList;
import java.util.List;
import java.util.TreeMap;

var righe = List.of("Anna:Roma", "Marco:Milano", "Davide:Roma");
var perCitta = new TreeMap<String, List<String>>();
for (String riga : righe) {
    String[] parti = riga.split(":");
    perCitta.computeIfAbsent(parti[1], k -> new ArrayList<>()).add(parti[0]);
}
System.out.println(perCitta);
```

```uscita
{Milano=[Marco], Roma=[Anna, Davide]}
```

## Unire due mappe {#mappa-unisci}
sintassi: mappa.putAll(altra) · altra.forEach((k, v) -> mappa.merge(k, v, f))
cosa: `putAll` copia le voci dell’altra mappa e sovrascrive quelle con la stessa chiave. Per combinare i valori di una chiave comune usa `merge`.
cerca: putall merge unire mappe combinare sovrascrivere chiavi comuni fondere map
concetto: mappa.unisci
livello: medio

```java
import java.util.Map;
import java.util.TreeMap;

var a = new TreeMap<>(Map.of("Anna", 1, "Marco", 2));
var b = Map.of("Marco", 20, "Luca", 3);
b.forEach((chiave, valore) -> a.merge(chiave, valore, Integer::sum));
System.out.println(a);
```

```uscita
{Anna=1, Luca=3, Marco=22}
```

## Mantenere le chiavi in ordine {#mappa-ordinata}
sintassi: new TreeMap<>() · new LinkedHashMap<>()
cosa: `TreeMap` tiene le chiavi in ordine crescente (o secondo un comparatore). `LinkedHashMap` le tiene nell’ordine di inserimento. `HashMap` non garantisce niente.
cerca: treemap linkedhashmap ordinata chiavi ordine inserimento sortedmap firstkey ordinare mappa
concetto: mappa.ordinata
livello: medio

```java
import java.util.LinkedHashMap;
import java.util.TreeMap;

var ordinata = new TreeMap<String, Integer>();
var inserimento = new LinkedHashMap<String, Integer>();
for (String nome : new String[] {"Marco", "Anna", "Giulia"}) {
    ordinata.put(nome, nome.length());
    inserimento.put(nome, nome.length());
}
System.out.println(ordinata + " " + ordinata.firstKey());
System.out.println(inserimento);
```

```uscita
{Anna=4, Giulia=6, Marco=5} Anna
{Marco=5, Anna=4, Giulia=6}
```

## Creare una mappa da coppie {#mappa-da-coppie}
sintassi: Map.ofEntries(Map.entry(k, v), …) · Map.copyOf(mappa)
cosa: `Map.ofEntries` crea una mappa non modificabile con un numero qualsiasi di coppie. Per una mappa modificabile avvolgila in un `new HashMap<>(…)`.
cerca: ofentries entry coppie creare mappa map.entry copyof non modificabile pairs
concetto: mappa.da-coppie
livello: medio

```java
import java.util.Map;
import java.util.TreeMap;

var mappa = Map.ofEntries(Map.entry("Anna", 34), Map.entry("Marco", 41));
System.out.println(new TreeMap<>(mappa));
```

```uscita
{Anna=34, Marco=41}
```

## Creare un insieme {#insieme-crea}
sintassi: new HashSet<>() · new TreeSet<>(collezione) · Set.of(a, b)
cosa: Un `Set` non contiene doppioni. `HashSet` non garantisce l’ordine, `LinkedHashSet` tiene quello di inserimento, `TreeSet` ordina. `Set.of` crea un insieme non modificabile.
cerca: set hashset treeset linkedhashset insieme creare unici senza doppioni set.of
concetto: insieme.crea
livello: base
ex: pl:java/java-ref-tipi-collezioni#5

```java
import java.util.List;
import java.util.TreeSet;

var citta = new TreeSet<>(List.of("Roma", "Milano", "Roma", "Torino"));
System.out.println(citta + " " + citta.size());
```

```uscita
[Milano, Roma, Torino] 3
```

## Aggiungere a un insieme {#insieme-add}
sintassi: insieme.add(elemento)
cosa: Restituisce `true` se l’elemento è stato aggiunto, `false` se c’era già. Per gli oggetti il confronto usa `equals` e `hashCode`.
cerca: add aggiungere insieme set elemento doppione boolean hashset
concetto: insieme.aggiungi
livello: base
vedi: java.oggetto-equals-hashcode

```java
import java.util.HashSet;

var codici = new HashSet<String>();
System.out.println(codici.add("A"));
System.out.println(codici.add("A"));
System.out.println(codici.size());
```

```uscita
true
false
1
```

## Verificare l’appartenenza a un insieme {#insieme-contains}
sintassi: insieme.contains(elemento)
cosa: Con `HashSet` e `HashMap` la ricerca è molto più veloce che in una lista, perché non scorre tutti gli elementi.
cerca: contains appartenenza insieme set presente verificare ricerca veloce hashset
concetto: insieme.contiene
livello: base

```java
import java.util.HashSet;
import java.util.List;

var citta = new HashSet<>(List.of("Roma", "Milano"));
System.out.println(citta.contains("Roma"));
System.out.println(citta.contains("Napoli"));
```

```uscita
true
false
```

## Rimuovere da un insieme {#insieme-remove}
sintassi: insieme.remove(elemento) · insieme.removeIf(condizione)
cosa: `remove` toglie l’elemento e restituisce `true`, oppure `false` se non c’era. `removeIf` toglie tutti quelli che rispettano una condizione e dice se ha tolto qualcosa.
cerca: remove removeif rimuovere togliere eliminare elemento insieme set hashset
concetto: insieme.rimuovi
livello: base
vedi: java.insieme-add, java.lista-remove-if

Un insieme creato con `Set.of` non è modificabile: `remove` lancia `UnsupportedOperationException`.

```java
import java.util.HashSet;
import java.util.Set;
import java.util.TreeSet;

Set<Integer> numeri = new HashSet<>(Set.of(1, 2, 3, 4, 5, 6));
System.out.println(numeri.remove(3));
System.out.println(numeri.remove(99));
System.out.println(numeri.removeIf(n -> n % 2 == 0));
System.out.println(new TreeSet<>(numeri));
```

```uscita
true
false
true
[1, 5]
```

## Unire due insiemi {#insieme-unione}
sintassi: copia.addAll(altro)
cosa: Per non modificare l’insieme di partenza, copiane uno e aggiungi gli elementi dell’altro con `addAll`. I doppioni spariscono da soli.
cerca: unione union addall insiemi set unire combinare
concetto: insieme.unione
livello: medio

```java
import java.util.List;
import java.util.TreeSet;

var a = new TreeSet<>(List.of(1, 2, 3));
var b = List.of(3, 4);
var unione = new TreeSet<>(a);
unione.addAll(b);
System.out.println(unione);
```

```uscita
[1, 2, 3, 4]
```

## Trovare gli elementi in comune tra due insiemi {#insieme-intersezione}
sintassi: copia.retainAll(altro)
cosa: `retainAll` tiene nell’insieme solo gli elementi presenti anche nell’altra collezione. Lavora sul posto: fallo su una copia.
cerca: intersezione retainall comuni insiemi set elementi in comune intersect
concetto: insieme.intersezione
livello: medio

```java
import java.util.List;
import java.util.TreeSet;

var a = new TreeSet<>(List.of(1, 2, 3));
var comuni = new TreeSet<>(a);
comuni.retainAll(List.of(2, 3, 4));
System.out.println(comuni);
```

```uscita
[2, 3]
```

## Trovare gli elementi presenti solo in un insieme {#insieme-differenza}
sintassi: copia.removeAll(altro)
cosa: `removeAll` toglie dall’insieme tutti gli elementi presenti nell’altra collezione. Lavora sul posto: fallo su una copia.
cerca: differenza removeall insiemi set sottrarre togliere solo in uno difference
concetto: insieme.differenza
livello: medio

```java
import java.util.List;
import java.util.TreeSet;

var a = new TreeSet<>(List.of(1, 2, 3));
var soloA = new TreeSet<>(a);
soloA.removeAll(List.of(2, 3, 4));
System.out.println(soloA);
```

```uscita
[1]
```

## Usare una pila con ArrayDeque {#coda-pila}
sintassi: pila.push(x) · pila.pop() · pila.peek()
cosa: Una pila è l’ultimo-che-entra, primo-che-esce. `ArrayDeque` la implementa meglio della vecchia `Stack`. `pop` su una pila vuota lancia un’eccezione, `peek` restituisce `null`.
cerca: pila stack lifo push pop peek arraydeque deque
livello: medio

```java
import java.util.ArrayDeque;
import java.util.Deque;

Deque<Integer> pila = new ArrayDeque<>();
pila.push(1);
pila.push(2);
System.out.println(pila.peek());
System.out.println(pila.pop() + " " + pila.pop());
```

```uscita
2
2 1
```

## Usare una coda con ArrayDeque {#coda-fifo}
sintassi: coda.offer(x) · coda.poll() · coda.peek()
cosa: Una coda è il primo-che-entra, primo-che-esce. `offer` accoda, `poll` toglie dalla testa e restituisce `null` se la coda è vuota.
cerca: coda queue fifo offer poll peek arraydeque accodare
livello: medio

```java
import java.util.ArrayDeque;
import java.util.Queue;

Queue<String> coda = new ArrayDeque<>();
coda.offer("Anna");
coda.offer("Marco");
System.out.println(coda.poll());
System.out.println(coda.peek() + " " + coda.size());
```

```uscita
Anna
Marco 1
```
