---
argomento: insieme
titolo: Insiemi
intro: Elementi unici con ricerca veloce: con la tabella hash in tempo medio O(1), con l’albero in O(log n) e già ordinati.
---

## Usare un insieme in JavaScript con Set {#sd-insieme-js}
sintassi: new Set(iterabile) · insieme.add(x) · insieme.has(x) · insieme.size
cosa: `Set` tiene valori unici: `add` di un valore già presente non fa niente e `has` risponde in tempo medio O(1).
cerca: Set add has delete size unici doppioni hash
concetto: struttura.insieme-hash
livello: base
vedi: js.set-crea

```js
const numeri = new Set([3, 1])
numeri.add(3)
numeri.add(7)
console.log(numeri.has(7), numeri.has(5), numeri.size)
```

```uscita
true false 3
```

## Usare un insieme in Python con set {#sd-insieme-python}
sintassi: insieme = {a, b} · insieme.add(x) · x in insieme · len(insieme)
cosa: `set` è un insieme hash: `add` e `in` costano O(1) in media; `{}` da solo crea un dizionario, per l’insieme vuoto usa `set()`.
cerca: set add in len unici doppioni hash frozenset
concetto: struttura.insieme-hash
livello: base
vedi: py.insieme-crea

```python
numeri = {3, 1}
numeri.add(3)
numeri.add(7)
print(7 in numeri, 5 in numeri, len(numeri))
```

```uscita
True False 3
```

## Usare un insieme in Java con HashSet {#sd-insieme-java}
sintassi: HashSet<T> insieme = new HashSet<>(); add(x) · contains(x) · size()
cosa: `HashSet` tiene elementi unici: `add` restituisce `false` se l’elemento c’era già; `contains` costa O(1) in media.
cerca: HashSet add contains size boolean unici hash java.util
concetto: struttura.insieme-hash
livello: base
vedi: java.insieme-crea

```java
import java.util.HashSet;
import java.util.Set;

var numeri = new HashSet<Integer>(Set.of(3, 1));
boolean nuovo = numeri.add(3);
numeri.add(7);
System.out.println(nuovo + " " + numeri.contains(7) + " " + numeri.size());
```

```uscita
false true 3
```

## Usare un insieme in C# con HashSet {#sd-insieme-csharp}
sintassi: HashSet<T> insieme = new(); Add(x) → bool · Contains(x) · Count
cosa: `HashSet<T>` tiene elementi unici: `Add` restituisce `false` se l’elemento è già presente; `Contains` costa O(1) in media.
cerca: HashSet Add Contains Count unici hash generic
concetto: struttura.insieme-hash
livello: base
vedi: cs.hashset-crea

```csharp
var numeri = new HashSet<int> { 3, 1 };
bool nuovo = numeri.Add(3);
numeri.Add(7);
Console.WriteLine($"{nuovo} {numeri.Contains(7)} {numeri.Count}");
```

```uscita
False True 3
```

## Usare un insieme in C++ con unordered_set {#sd-insieme-cpp}
sintassi: std::unordered_set<T> insieme; insert(x) → pair · contains(x) · size()
cosa: `std::unordered_set` è un insieme hash: `insert` restituisce una coppia il cui `second` dice se l’elemento è stato inserito.
cerca: unordered_set insert contains size unici hash pair second
concetto: struttura.insieme-hash
livello: base
vedi: cpp.set-crea

```cpp
#include <iostream>
#include <unordered_set>

std::unordered_set<int> numeri{3, 1};
bool nuovo = numeri.insert(3).second;
numeri.insert(7);
std::cout << std::boolalpha << nuovo << ' ' << numeri.contains(7) << ' ' << numeri.size() << '\n';
```

```uscita
false true 3
```

## Usare un insieme in Rust con HashSet {#sd-insieme-rust}
sintassi: HashSet<T>::from([…]); insert(x) → bool · contains(&x) · len()
cosa: `HashSet` tiene elementi unici: `insert` restituisce `false` se l’elemento era già presente; `contains` costa O(1) in media.
cerca: HashSet insert contains len unici hash std::collections
concetto: struttura.insieme-hash
livello: base
vedi: rust.set-crea

```rust
use std::collections::HashSet;

let mut numeri = HashSet::from([3, 1]);
let nuovo = numeri.insert(3);
numeri.insert(7);
println!("{} {} {}", nuovo, numeri.contains(&7), numeri.len());
```

```uscita
false true 3
```

## Usare un insieme in Go con una mappa {#sd-insieme-go}
sintassi: insieme := map[T]struct{}{} · insieme[x] = struct{}{} · _, c := insieme[x]
cosa: Go non ha un tipo insieme: si usa una `map` con valore `struct{}`, che non occupa memoria.
cerca: map struct{} set unici presente ok len
concetto: struttura.insieme-hash
livello: base
vedi: strutture.sd-hash-go

```go
import "fmt"

numeri := map[int]struct{}{3: {}, 1: {}}
numeri[3] = struct{}{}
numeri[7] = struct{}{}
_, contiene := numeri[7]
fmt.Println(contiene, len(numeri))
```

```uscita
true 3
```

## Usare un insieme ordinato in Java con TreeSet {#sd-insieme-ordinato-java}
sintassi: TreeSet<T> insieme = new TreeSet<>(); add(x) · first() · last()
cosa: `TreeSet` è un albero bilanciato: gli elementi sono sempre in ordine, `add` e `contains` costano O(log n).
cerca: TreeSet first last sorted ordinato albero rosso-nero java.util
concetto: struttura.insieme-ordinato
livello: medio
vedi: strutture.sd-successivo-java

```java
import java.util.List;
import java.util.TreeSet;

var numeri = new TreeSet<Integer>(List.of(7, 1, 3));
System.out.println(numeri + " " + numeri.first() + " " + numeri.last());
```

```uscita
[1, 3, 7] 1 7
```

## Usare un insieme ordinato in C++ con std::set {#sd-insieme-ordinato-cpp}
sintassi: std::set<T> insieme; insert(x) · begin() · rbegin() · find(x)
cosa: `std::set` è un albero bilanciato: lo scorrimento esce in ordine crescente, `insert` e `find` costano O(log n).
cerca: std::set insert find begin rbegin sorted ordinato albero
concetto: struttura.insieme-ordinato
livello: medio
vedi: strutture.sd-successivo-cpp

```cpp
#include <iostream>
#include <set>

std::set<int> numeri{7, 1, 3, 1};
for (int n : numeri) std::cout << n << ' ';
std::cout << *numeri.begin() << ' ' << *numeri.rbegin() << '\n';
```

```uscita
1 3 7 1 7
```

## Usare un insieme ordinato in Rust con BTreeSet {#sd-insieme-ordinato-rust}
sintassi: BTreeSet<T>::from([…]); insert(x) · first() · last() · range(a..b)
cosa: `BTreeSet` tiene gli elementi ordinati: `first` e `last` leggono gli estremi, `range` scorre un intervallo.
cerca: BTreeSet first last range sorted ordinato albero std::collections
concetto: struttura.insieme-ordinato
livello: medio
vedi: strutture.sd-successivo-rust

```rust
use std::collections::BTreeSet;

let numeri = BTreeSet::from([7, 1, 3, 1]);
println!("{:?} {:?} {:?}", numeri, numeri.first(), numeri.last());
```

```uscita
{1, 3, 7} Some(1) Some(7)
```

## Trovare il valore più vicino in Java con TreeSet {#sd-successivo-java}
sintassi: insieme.ceiling(x) · insieme.floor(x) · insieme.higher(x) · insieme.lower(x)
cosa: `ceiling` dà il più piccolo elemento maggiore o uguale a x, `floor` il più grande minore o uguale: entrambi in O(log n); `null` se non esiste.
cerca: TreeSet ceiling floor higher lower successore predecessore vicino
concetto: struttura.successivo
livello: medio
vedi: strutture.sd-insieme-ordinato-java, strutture.sd-bst-impl

```java
import java.util.List;
import java.util.TreeSet;

var numeri = new TreeSet<Integer>(List.of(10, 20, 30, 40));
System.out.println(numeri.ceiling(25) + " " + numeri.floor(25) + " " + numeri.higher(40));
```

```uscita
30 20 null
```

## Trovare il valore vicino in C++ con lower_bound {#sd-successivo-cpp}
sintassi: insieme.lower_bound(x) · insieme.upper_bound(x)
cosa: `lower_bound` restituisce un iteratore al primo elemento maggiore o uguale a x, `upper_bound` al primo strettamente maggiore; `end()` se non c’è.
cerca: std::set lower_bound upper_bound iteratore successore end vicino
concetto: struttura.successivo
livello: medio
vedi: strutture.sd-insieme-ordinato-cpp, strutture.sd-bst-impl

Prima di leggere `*it` confronta l’iteratore con `end()`: dereferenziare `end()` è un errore.

```cpp
#include <iostream>
#include <set>

std::set<int> numeri{10, 20, 30, 40};
auto it = numeri.lower_bound(25);
std::cout << *it << ' ' << (numeri.upper_bound(40) == numeri.end()) << '\n';
```

```uscita
30 1
```

## Trovare il valore più vicino in Rust con range {#sd-successivo-rust}
sintassi: insieme.range(x..).next() · insieme.range(..x).next_back()
cosa: `range(x..).next()` dà il primo elemento maggiore o uguale a x, `range(..x).next_back()` l’ultimo minore di x.
cerca: BTreeSet range next next_back successore predecessore vicino
concetto: struttura.successivo
livello: medio
vedi: strutture.sd-insieme-ordinato-rust, strutture.sd-bst-impl

```rust
use std::collections::BTreeSet;

let numeri = BTreeSet::from([10, 20, 30, 40]);
let successivo = numeri.range(25..).next();
let precedente = numeri.range(..25).next_back();
println!("{:?} {:?}", successivo, precedente);
```

```uscita
Some(30) Some(20)
```

## Trovare il valore più vicino in Python con bisect {#sd-successivo-python}
sintassi: bisect.bisect_left(lista_ordinata, x)
cosa: `bisect_left` restituisce la posizione dove x starebbe in una lista ordinata, in O(log n): l’elemento lì è il successore.
cerca: bisect bisect_left bisect_right lista ordinata successore ricerca binaria
concetto: struttura.successivo
livello: medio
vedi: py.bisect-ordinata, strutture.sd-bst-impl

Se la posizione è `len(lista)` non c’è nessun successore; se è 0 non c’è nessun predecessore: controllalo prima di leggere.

```python
import bisect

numeri = [10, 20, 30, 40]
posizione = bisect.bisect_left(numeri, 25)
print(numeri[posizione], numeri[posizione - 1])
```

```uscita
30 20
```
