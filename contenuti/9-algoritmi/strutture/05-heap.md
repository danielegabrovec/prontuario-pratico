---
argomento: heap
titolo: Heap e coda con priorità
intro: Un albero in un array che tiene il minimo (o il massimo) in cima: inserire ed estrarre costa O(log n), leggere la cima costa O(1).
---

## Usare una coda con priorità in Python con heapq {#sd-heap-python}
sintassi: heapq.heappush(heap, x) · heapq.heappop(heap) · heap[0]
cosa: `heapq` trasforma una lista in un heap minimo: `heappush` e `heappop` costano O(log n), `heap[0]` è sempre il valore più piccolo.
cerca: heapq heappush heappop priority queue minimo heap lista
concetto: struttura.coda-priorita
livello: base
vedi: py.heapq-minimi, strutture.sd-heap-impl

Per ordinare elementi con una priorità metti una tupla: `(priorita, compito)`; le tuple si confrontano campo per campo.

```python
import heapq

coda = []
for n in (5, 1, 4):
    heapq.heappush(coda, n)
print(coda[0], heapq.heappop(coda), len(coda))
```

```uscita
1 1 2
```

## Ottenere il massimo da un heap in Python {#sd-heap-python-max}
sintassi: heapq.heappush(heap, -x) · -heapq.heappop(heap)
cosa: `heapq` è solo minimo: per avere il massimo inserisci i valori cambiati di segno e cambia di nuovo il segno quando li togli.
cerca: heapq massimo max heap negare segno priority queue
concetto: struttura.coda-priorita-max
livello: medio
vedi: strutture.sd-heap-python

```python
import heapq

coda = []
for n in (5, 1, 4):
    heapq.heappush(coda, -n)
print(-heapq.heappop(coda), len(coda))
```

```uscita
5 2
```

## Trovare i k più piccoli o più grandi in Python {#sd-heap-nsmallest}
sintassi: heapq.nsmallest(k, iterabile) · heapq.nlargest(k, iterabile)
cosa: `nsmallest` e `nlargest` restituiscono i k valori estremi senza ordinare tutto: costano O(n log k).
cerca: heapq nsmallest nlargest top-k primi k classifica migliori
livello: medio
vedi: strutture.sd-heap-python

Con `key=` si sceglie il campo da confrontare: `heapq.nlargest(3, utenti, key=lambda u: u.punti)`.

```python
import heapq

punti = [42, 7, 19, 3, 88, 25]
print(heapq.nsmallest(2, punti))
print(heapq.nlargest(2, punti))
```

```uscita
[3, 7]
[88, 42]
```

## Trasformare una lista in un heap in Python {#sd-heap-heapify}
sintassi: heapq.heapify(lista)
cosa: `heapify` riordina la lista sul posto in un heap minimo in tempo O(n): più veloce che inserire gli elementi uno a uno.
cerca: heapify costruire heap lista sul posto build-heap linear
livello: avanzato
vedi: strutture.sd-heap-python

```python
import heapq

dati = [42, 7, 19, 3, 88, 25]
heapq.heapify(dati)
ordinati = [heapq.heappop(dati) for _ in range(len(dati))]
print(ordinati)
```

```uscita
[3, 7, 19, 25, 42, 88]
```

## Usare una coda con priorità in Java {#sd-heap-java}
sintassi: PriorityQueue<T> coda = new PriorityQueue<>(); add(x) · peek() · poll()
cosa: `PriorityQueue` è un heap minimo: `add` e `poll` costano O(log n), `peek` legge il minimo in O(1).
cerca: PriorityQueue add peek poll offer heap minimo java.util
concetto: struttura.coda-priorita
livello: base
vedi: strutture.sd-heap-impl

Scorrere una `PriorityQueue` con un ciclo non dà l’ordine: l’ordine vale solo estraendo con `poll`.

```java
import java.util.PriorityQueue;

var coda = new PriorityQueue<Integer>();
coda.add(5);
coda.add(1);
coda.add(4);
System.out.println(coda.peek() + " " + coda.poll() + " " + coda.size());
```

```uscita
1 1 2
```

## Ottenere il massimo da una PriorityQueue in Java {#sd-heap-java-max}
sintassi: new PriorityQueue<>(Collections.reverseOrder())
cosa: Passando `Collections.reverseOrder()` al costruttore la `PriorityQueue` diventa un heap massimo.
cerca: PriorityQueue reverseOrder Comparator massimo max heap
concetto: struttura.coda-priorita-max
livello: medio
vedi: strutture.sd-heap-java

```java
import java.util.Collections;
import java.util.PriorityQueue;

var coda = new PriorityQueue<Integer>(Collections.reverseOrder());
coda.add(5);
coda.add(1);
coda.add(4);
System.out.println(coda.poll() + " " + coda.size());
```

```uscita
5 2
```

## Usare una coda con priorità in C# {#sd-heap-csharp}
sintassi: PriorityQueue<TElemento, TPriorita> coda = new(); Enqueue(x, priorita) · Dequeue() · Peek()
cosa: `PriorityQueue<TElement, TPriority>` estrae prima l’elemento con la priorità più bassa: elemento e priorità sono separati.
cerca: PriorityQueue Enqueue Dequeue Peek TElement TPriority heap minimo
concetto: struttura.coda-priorita
livello: base
vedi: strutture.sd-heap-impl

Per la priorità più alta per prima passa un `Comparer<int>.Create((a, b) => b.CompareTo(a))` al costruttore.

```csharp
var coda = new PriorityQueue<string, int>();
coda.Enqueue("cinque", 5);
coda.Enqueue("uno", 1);
coda.Enqueue("quattro", 4);
Console.WriteLine($"{coda.Peek()} {coda.Dequeue()} {coda.Count}");
```

```uscita
uno uno 2
```

## Usare una coda con priorità in C++ {#sd-heap-cpp-max}
sintassi: std::priority_queue<T> coda; push(x) · top() · pop()
cosa: `std::priority_queue` è un heap massimo: `top` restituisce il valore più grande, `pop` lo toglie senza restituirlo.
cerca: priority_queue push top pop heap massimo max std::queue
concetto: struttura.coda-priorita-max
livello: base
vedi: strutture.sd-heap-impl

```cpp
#include <iostream>
#include <queue>

std::priority_queue<int> coda;
coda.push(5);
coda.push(1);
coda.push(4);
int massimo = coda.top();
coda.pop();
std::cout << massimo << ' ' << coda.size() << '\n';
```

```uscita
5 2
```

## Ottenere il minimo da una priority_queue in C++ {#sd-heap-cpp-min}
sintassi: std::priority_queue<T, std::vector<T>, std::greater<T>>
cosa: Con il terzo parametro `std::greater<T>` la `priority_queue` diventa un heap minimo.
cerca: priority_queue greater minimo min heap comparatore functional
concetto: struttura.coda-priorita
livello: medio
vedi: strutture.sd-heap-cpp-max

```cpp
#include <functional>
#include <iostream>
#include <queue>
#include <vector>

std::priority_queue<int, std::vector<int>, std::greater<int>> coda;
coda.push(5);
coda.push(1);
coda.push(4);
std::cout << coda.top() << ' ' << coda.size() << '\n';
```

```uscita
1 3
```

## Usare un heap massimo in Rust {#sd-heap-rust-max}
sintassi: BinaryHeap<T>::new(); push(x) · peek() · pop() → Option<T>
cosa: `BinaryHeap` è un heap massimo: `push` e `pop` costano O(log n), `peek` legge il più grande in O(1).
cerca: BinaryHeap push peek pop heap massimo max std::collections
concetto: struttura.coda-priorita-max
livello: base
vedi: strutture.sd-heap-impl

```rust
use std::collections::BinaryHeap;

let mut heap = BinaryHeap::new();
heap.push(5);
heap.push(1);
heap.push(4);
let cima = heap.peek().copied();
let tolto = heap.pop();
println!("{:?} {:?} {}", cima, tolto, heap.len());
```

```uscita
Some(5) Some(5) 2
```

## Ottenere il minimo da un BinaryHeap in Rust {#sd-heap-rust-min}
sintassi: BinaryHeap<Reverse<T>>; heap.push(Reverse(x))
cosa: Avvolgendo i valori in `std::cmp::Reverse` l’ordine si inverte e `BinaryHeap` estrae prima il minimo.
cerca: Reverse BinaryHeap minimo min heap cmp ordine inverso
concetto: struttura.coda-priorita
livello: medio
vedi: strutture.sd-heap-rust-max

```rust
use std::cmp::Reverse;
use std::collections::BinaryHeap;

let mut heap = BinaryHeap::new();
heap.push(Reverse(5));
heap.push(Reverse(1));
heap.push(Reverse(4));
if let Some(Reverse(minimo)) = heap.pop() {
    println!("{} {}", minimo, heap.len());
}
```

```uscita
1 2
```

## Usare una coda con priorità in Go {#sd-heap-go}
sintassi: heap.Push(h, x) · heap.Pop(h) · h = tipo con Len, Less, Swap, Push, Pop
cosa: `container/heap` lavora su un tipo che implementa `heap.Interface`: incorporare `sort.IntSlice` dà gratis `Len`, `Less` e `Swap`.
cerca: container/heap heap.Interface Push Pop Init sort.IntSlice priority queue
concetto: struttura.coda-priorita
livello: avanzato
vedi: strutture.sd-heap-impl

I metodi `Push` e `Pop` del tipo lavorano sulla coda grezza: dal codice usa sempre `heap.Push` e `heap.Pop`.

```go
import "container/heap"
import "fmt"
import "sort"
type Coda struct{ sort.IntSlice }
func (c *Coda) Push(x any) { c.IntSlice = append(c.IntSlice, x.(int)) }
func (c *Coda) Pop() any {
	x := c.IntSlice[c.Len()-1]
	c.IntSlice = c.IntSlice[:c.Len()-1]
	return x
}
coda := &Coda{}
for _, n := range []int{5, 1, 4} {
	heap.Push(coda, n)
}
fmt.Println(heap.Pop(coda), coda.Len())
```

```uscita
1 2
```

## Costruire un heap binario {#sd-heap-impl}
tipo: algoritmo
cosa: Un heap minimo in un array: `inserisci` risale con sift-up, `estrai` scende con sift-down.
tempo: inserisci O(log n), estrai O(log n), minimo O(1)
spazio: O(n)
cerca: heap binario sift-up sift-down bubble up down min-heap array priority queue
livello: medio
vedi: strutture.sd-heap-java, strutture.sd-heap-rust-max

### Passi

1. Il figlio di `i` sta in `2i+1` e `2i+2`; il padre sta in `(i-1)/2`.
2. Inserisci: metti il valore in fondo, poi scambialo col padre finché il padre è più grande (sift-up).
3. Estrai: prendi la radice, metti al suo posto l’ultimo elemento e accorcia l’array.
4. Scendi: scambia il nodo con il figlio più piccolo finché un figlio è minore (sift-down).
5. Restituisci il valore preso all’inizio.

```js
class Heap {
  constructor() {
    this.dati = []
  }

  scambia(a, b) {
    const temporaneo = this.dati[a]
    this.dati[a] = this.dati[b]
    this.dati[b] = temporaneo
  }

  inserisci(valore) {
    const d = this.dati
    d.push(valore)
    let i = d.length - 1
    while (i > 0 && d[(i - 1) >> 1] > d[i]) {
      this.scambia((i - 1) >> 1, i)
      i = (i - 1) >> 1
    }
  }

  estrai() {
    const d = this.dati
    const minimo = d[0]
    const ultimo = d.pop()
    if (d.length > 0) {
      d[0] = ultimo
      let i = 0
      while (true) {
        let piccolo = i
        const sinistro = 2 * i + 1
        const destro = sinistro + 1
        if (sinistro < d.length && d[sinistro] < d[piccolo]) piccolo = sinistro
        if (destro < d.length && d[destro] < d[piccolo]) piccolo = destro
        if (piccolo === i) break
        this.scambia(piccolo, i)
        i = piccolo
      }
    }
    return minimo
  }
}

const heap = new Heap()
for (const v of [5, 3, 8, 1, 9, 2]) heap.inserisci(v)
console.log(heap.dati.join(' '))
const ordinati = []
while (heap.dati.length > 0) ordinati.push(heap.estrai())
console.log(ordinati.join(' '))
```

```python
class Heap:
    def __init__(self):
        self.dati = []

    def inserisci(self, valore):
        d = self.dati
        d.append(valore)
        i = len(d) - 1
        while i > 0 and d[(i - 1) // 2] > d[i]:
            d[(i - 1) // 2], d[i] = d[i], d[(i - 1) // 2]
            i = (i - 1) // 2

    def estrai(self):
        d = self.dati
        minimo = d[0]
        ultimo = d.pop()
        if d:
            d[0] = ultimo
            i = 0
            while True:
                piccolo = i
                for figlio in (2 * i + 1, 2 * i + 2):
                    if figlio < len(d) and d[figlio] < d[piccolo]:
                        piccolo = figlio
                if piccolo == i:
                    break
                d[piccolo], d[i] = d[i], d[piccolo]
                i = piccolo
        return minimo


heap = Heap()
for v in [5, 3, 8, 1, 9, 2]:
    heap.inserisci(v)
print(' '.join(map(str, heap.dati)))
ordinati = []
while heap.dati:
    ordinati.append(heap.estrai())
print(' '.join(map(str, ordinati)))
```

```c
#include <stdio.h>

#define MAX 16

typedef struct {
    int dati[MAX];
    int dimensione;
} Heap;

static void scambia(int *a, int *b) {
    int temporaneo = *a;
    *a = *b;
    *b = temporaneo;
}

void inserisci(Heap *h, int valore) {
    int i = h->dimensione++;
    h->dati[i] = valore;
    while (i > 0 && h->dati[(i - 1) / 2] > h->dati[i]) {
        scambia(&h->dati[(i - 1) / 2], &h->dati[i]);
        i = (i - 1) / 2;
    }
}

int estrai(Heap *h) {
    int minimo = h->dati[0];
    h->dati[0] = h->dati[--h->dimensione];
    int i = 0;
    for (;;) {
        int piccolo = i;
        int sinistro = 2 * i + 1;
        int destro = sinistro + 1;
        if (sinistro < h->dimensione && h->dati[sinistro] < h->dati[piccolo]) piccolo = sinistro;
        if (destro < h->dimensione && h->dati[destro] < h->dati[piccolo]) piccolo = destro;
        if (piccolo == i) break;
        scambia(&h->dati[piccolo], &h->dati[i]);
        i = piccolo;
    }
    return minimo;
}

int main(void) {
    Heap h = { .dimensione = 0 };
    int valori[] = { 5, 3, 8, 1, 9, 2 };
    for (int k = 0; k < 6; k++) inserisci(&h, valori[k]);
    for (int k = 0; k < h.dimensione; k++)
        printf(k < h.dimensione - 1 ? "%d " : "%d\n", h.dati[k]);
    while (h.dimensione > 0) {
        int minimo = estrai(&h);
        printf(h.dimensione > 0 ? "%d " : "%d\n", minimo);
    }
    return 0;
}
```

```java
import java.util.Arrays;

class Heap {
    private final int[] dati = new int[16];
    private int dimensione = 0;

    void inserisci(int valore) {
        int i = dimensione++;
        dati[i] = valore;
        while (i > 0 && dati[(i - 1) / 2] > dati[i]) {
            scambia((i - 1) / 2, i);
            i = (i - 1) / 2;
        }
    }

    int estrai() {
        int minimo = dati[0];
        dati[0] = dati[--dimensione];
        int i = 0;
        while (true) {
            int piccolo = i;
            int sinistro = 2 * i + 1;
            int destro = sinistro + 1;
            if (sinistro < dimensione && dati[sinistro] < dati[piccolo]) piccolo = sinistro;
            if (destro < dimensione && dati[destro] < dati[piccolo]) piccolo = destro;
            if (piccolo == i) break;
            scambia(piccolo, i);
            i = piccolo;
        }
        return minimo;
    }

    private void scambia(int a, int b) {
        int temporaneo = dati[a];
        dati[a] = dati[b];
        dati[b] = temporaneo;
    }

    int dimensione() {
        return dimensione;
    }

    String contenuto() {
        return String.join(" ", Arrays.stream(dati, 0, dimensione).mapToObj(String::valueOf).toList());
    }
}

var heap = new Heap();
for (int v : new int[] {5, 3, 8, 1, 9, 2}) heap.inserisci(v);
System.out.println(heap.contenuto());
var ordinati = new StringBuilder();
while (heap.dimensione() > 0) {
    ordinati.append(heap.estrai());
    if (heap.dimensione() > 0) ordinati.append(' ');
}
System.out.println(ordinati);
```

```rust
struct Heap {
    dati: Vec<i32>,
}

impl Heap {
    fn inserisci(&mut self, valore: i32) {
        self.dati.push(valore);
        let mut i = self.dati.len() - 1;
        while i > 0 && self.dati[(i - 1) / 2] > self.dati[i] {
            self.dati.swap((i - 1) / 2, i);
            i = (i - 1) / 2;
        }
    }

    fn estrai(&mut self) -> i32 {
        let ultimo = self.dati.len() - 1;
        self.dati.swap(0, ultimo);
        let minimo = self.dati.pop().unwrap();
        let mut i = 0;
        loop {
            let sinistro = 2 * i + 1;
            let destro = sinistro + 1;
            let mut piccolo = i;
            if sinistro < self.dati.len() && self.dati[sinistro] < self.dati[piccolo] {
                piccolo = sinistro;
            }
            if destro < self.dati.len() && self.dati[destro] < self.dati[piccolo] {
                piccolo = destro;
            }
            if piccolo == i {
                break;
            }
            self.dati.swap(piccolo, i);
            i = piccolo;
        }
        minimo
    }
}

fn elenco(v: &[i32]) -> String {
    v.iter().map(|n| n.to_string()).collect::<Vec<_>>().join(" ")
}

fn main() {
    let mut heap = Heap { dati: Vec::new() };
    for v in [5, 3, 8, 1, 9, 2] {
        heap.inserisci(v);
    }
    println!("{}", elenco(&heap.dati));
    let mut ordinati = Vec::new();
    while !heap.dati.is_empty() {
        ordinati.push(heap.estrai());
    }
    println!("{}", elenco(&ordinati));
}
```

```uscita
1 3 2 5 9 8
1 2 3 5 8 9
```

## Ordinare con l’heap sort {#sd-heap-sort}
tipo: algoritmo
cosa: Costruisce un heap massimo nello stesso array e sposta il massimo in fondo, un passo alla volta.
tempo: O(n log n)
spazio: O(1)
cerca: heapsort ordinamento sul posto heap massimo sift-down sorting
livello: avanzato
vedi: strutture.sd-heap-impl

### Passi

1. Trasforma l’array in un heap massimo: da metà indietro fino a 0, fai scendere ogni nodo.
2. Scambia la radice (il massimo) con l’ultimo elemento dell’heap.
3. Riduci di uno la dimensione dell’heap.
4. Fai scendere la nuova radice per ripristinare l’heap.
5. Ripeti dal punto 2 finché resta un solo elemento.

```js
function scambia(d, a, b) {
  const temporaneo = d[a]
  d[a] = d[b]
  d[b] = temporaneo
}

function scendi(d, i, n) {
  while (true) {
    let grande = i
    const sinistro = 2 * i + 1
    const destro = sinistro + 1
    if (sinistro < n && d[sinistro] > d[grande]) grande = sinistro
    if (destro < n && d[destro] > d[grande]) grande = destro
    if (grande === i) return
    scambia(d, grande, i)
    i = grande
  }
}

function heapSort(d) {
  const n = d.length
  for (let i = (n >> 1) - 1; i >= 0; i--) scendi(d, i, n)
  for (let fine = n - 1; fine > 0; fine--) {
    scambia(d, 0, fine)
    scendi(d, 0, fine)
  }
}

const numeri = [5, 2, 9, 1, 7, 3]
heapSort(numeri)
console.log(numeri.join(' '))
```

```python
def scendi(d, i, n):
    while True:
        grande = i
        for figlio in (2 * i + 1, 2 * i + 2):
            if figlio < n and d[figlio] > d[grande]:
                grande = figlio
        if grande == i:
            return
        d[grande], d[i] = d[i], d[grande]
        i = grande


def heap_sort(d):
    n = len(d)
    for i in range(n // 2 - 1, -1, -1):
        scendi(d, i, n)
    for fine in range(n - 1, 0, -1):
        d[0], d[fine] = d[fine], d[0]
        scendi(d, 0, fine)


numeri = [5, 2, 9, 1, 7, 3]
heap_sort(numeri)
print(' '.join(map(str, numeri)))
```

```c
#include <stdio.h>

static void scambia(int *a, int *b) {
    int temporaneo = *a;
    *a = *b;
    *b = temporaneo;
}

static void scendi(int d[], int i, int n) {
    for (;;) {
        int grande = i;
        int sinistro = 2 * i + 1;
        int destro = sinistro + 1;
        if (sinistro < n && d[sinistro] > d[grande]) grande = sinistro;
        if (destro < n && d[destro] > d[grande]) grande = destro;
        if (grande == i) return;
        scambia(&d[grande], &d[i]);
        i = grande;
    }
}

void heap_sort(int d[], int n) {
    for (int i = n / 2 - 1; i >= 0; i--) scendi(d, i, n);
    for (int fine = n - 1; fine > 0; fine--) {
        scambia(&d[0], &d[fine]);
        scendi(d, 0, fine);
    }
}

int main(void) {
    int numeri[] = { 5, 2, 9, 1, 7, 3 };
    heap_sort(numeri, 6);
    for (int i = 0; i < 6; i++) printf(i < 5 ? "%d " : "%d\n", numeri[i]);
    return 0;
}
```

```uscita
1 2 3 5 7 9
```
