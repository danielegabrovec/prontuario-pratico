---
argomento: algoritmi
titolo: Algoritmi della libreria standard
intro: Partizionare, cercare in un contenitore ordinato, riempire e ridurre con algorithm e numeric. Find, count, transform e gli altri algoritmi di tutti i giorni sono in Vettori, mappe e insiemi.
---

## Separare gli elementi in due gruppi {#algo-partition}
sintassi: std::stable_partition(inizio, fine, predicato)
cosa: Porta in testa gli elementi che rispettano il predicato e restituisce il punto di separazione. La versione `stable` conserva l’ordine relativo; `std::partition` è più veloce ma non lo garantisce.
cerca: partition stable_partition dividere gruppi separare predicato pari dispari punto separazione
livello: medio
vedi: cpp.vector-count-if, cpp.vector-filtra

```cpp
#include <algorithm>
#include <print>
#include <vector>

std::vector<int> v{1, 2, 3, 4, 5, 6};
auto limite = std::stable_partition(v.begin(), v.end(), [](int n) { return n % 2 == 0; });
std::println("{}", v);
std::println("{} elementi pari", limite - v.begin());
```

```uscita
[2, 4, 6, 1, 3, 5]
3 elementi pari
```

## Cercare in un contenitore ordinato {#algo-binary-search}
sintassi: std::binary_search(inizio, fine, valore)
cosa: Dice solo se il valore c’è, dimezzando la ricerca a ogni passo. Il contenitore deve essere già ordinato con lo stesso criterio, altrimenti il risultato non ha senso.
cerca: binary_search ricerca binaria dicotomica ordinato log n contiene valore presente
livello: medio
vedi: cpp.algo-lower-bound, cpp.vector-contiene

```cpp
#include <algorithm>
#include <print>
#include <vector>

std::vector<int> v{1, 3, 5, 7, 9};
std::println("{}", std::binary_search(v.begin(), v.end(), 7));
std::println("{}", std::binary_search(v.begin(), v.end(), 4));
```

```uscita
true
false
```

## Trovare la posizione con lower_bound e upper_bound {#algo-lower-bound}
sintassi: std::lower_bound(inizio, fine, valore) · std::upper_bound(…)
cosa: `lower_bound` punta al primo elemento non minore del valore, `upper_bound` al primo maggiore. Insieme delimitano i doppioni e danno il punto dove inserire mantenendo l’ordine.
cerca: lower_bound upper_bound posizione inserimento ordinato intervallo doppioni ricerca binaria equal_range
livello: avanzato
vedi: cpp.algo-binary-search

```cpp
#include <algorithm>
#include <print>
#include <vector>

std::vector<int> v{10, 20, 20, 30, 40};
auto da = std::lower_bound(v.begin(), v.end(), 20);
auto a = std::upper_bound(v.begin(), v.end(), 20);
std::println("il 20 occupa da {} a {}", da - v.begin(), a - v.begin());
std::println("il 25 va inserito in {}", std::lower_bound(v.begin(), v.end(), 25) - v.begin());
```

```uscita
il 20 occupa da 1 a 3
il 25 va inserito in 3
```

## Riempire con numeri consecutivi {#algo-iota}
sintassi: std::iota(inizio, fine, valoreIniziale)
cosa: Scrive nel contenitore valori crescenti di uno, a partire dal primo. Il contenitore deve già avere la dimensione voluta.
cerca: iota sequenza numeri consecutivi riempire intervallo range crescente numeric generare
livello: base
vedi: cpp.for-iota, cpp.vector-somma

```cpp
#include <numeric>
#include <print>
#include <vector>

std::vector<int> v(5);
std::iota(v.begin(), v.end(), 1);
std::println("{}", v);
```

```uscita
[1, 2, 3, 4, 5]
```

## Ridurre con std::reduce {#algo-reduce}
sintassi: std::reduce(inizio, fine, iniziale, operazione)
cosa: Simile ad `accumulate`, ma l’ordine delle operazioni non è garantito: può essere parallelizzato. L’operazione deve quindi essere associativa e commutativa.
cerca: reduce riduzione parallela execution policy associativa commutativa numeric somma
concetto: lista.riduci
livello: avanzato
da: C++17
vedi: cpp.vector-somma, cpp.vista-fold

Con i `double` il risultato può differire nell’ultima cifra, perché l’addizione non è associativa.

```cpp
#include <numeric>
#include <print>
#include <vector>

std::vector<int> v{3, 5, 7, 9};
std::println("{}", std::reduce(v.begin(), v.end(), 0));
std::println("{}", std::reduce(v.begin(), v.end(), 1, [](int a, int b) { return a * b; }));
```

```uscita
24
945
```
