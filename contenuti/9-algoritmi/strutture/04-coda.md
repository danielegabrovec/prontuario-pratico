---
argomento: coda
titolo: Coda e coda a due estremità
intro: Si aggiunge in fondo e si toglie dalla testa: il primo che entra è il primo che esce. La deque lavora su entrambi gli estremi.
---

## Usare una coda in JavaScript {#sd-coda-js}
sintassi: coda.push(x) · coda.shift() · coda[0] · coda.length
cosa: Un `Array` fa da coda: `push` accoda, `shift` toglie dalla testa e restituisce il valore, `coda[0]` guarda la testa.
cerca: queue FIFO push shift enqueue dequeue array
concetto: struttura.coda
livello: base
vedi: strutture.sd-coda-circolare

`shift` sposta tutti gli elementi: con code molto lunghe tieni un indice di lettura, oppure usa una coda circolare.

```js
const coda = []
coda.push(1)
coda.push(2)
coda.push(3)
console.log(coda[0], coda.shift(), coda.length)
```

```uscita
1 1 2
```

## Usare una coda in Python con deque {#sd-coda-python}
sintassi: coda = deque(); coda.append(x) · coda.popleft() · coda[0]
cosa: `collections.deque` è la coda di Python: `append` e `popleft` costano O(1); con una `list`, `pop(0)` costerebbe O(n).
cerca: deque popleft append queue FIFO collections coda
concetto: struttura.coda
livello: base
vedi: py.deque-coda, strutture.sd-coda-circolare

```python
from collections import deque

coda = deque()
coda.append(1)
coda.append(2)
coda.append(3)
print(coda[0], coda.popleft(), len(coda))
```

```uscita
1 1 2
```

## Usare una coda in Java con Queue {#sd-coda-java}
sintassi: Queue<T> coda = new ArrayDeque<>(); coda.offer(x) · coda.poll() · coda.peek()
cosa: `Queue` con `ArrayDeque` dietro: `offer` accoda, `poll` toglie dalla testa e dà `null` se è vuota, `peek` guarda la testa.
cerca: Queue ArrayDeque offer poll peek FIFO java.util coda
concetto: struttura.coda
livello: base
vedi: java.coda-fifo, strutture.sd-coda-circolare

Con `poll` e `peek` una coda vuota dà `null`; `remove` e `element` lanciano `NoSuchElementException`. `ArrayDeque` non accetta `null` come elemento.

```java
import java.util.ArrayDeque;
import java.util.Queue;

Queue<Integer> coda = new ArrayDeque<>();
coda.offer(1);
coda.offer(2);
coda.offer(3);
System.out.println(coda.peek() + " " + coda.poll() + " " + coda.size());
```

```uscita
1 1 2
```

## Usare una coda in C# con Queue {#sd-coda-csharp}
sintassi: Queue<T> coda = new(); coda.Enqueue(x) · coda.Dequeue() · coda.Peek()
cosa: `Queue<T>` è la coda di .NET, scritta come buffer circolare: `Enqueue` e `Dequeue` costano O(1); `TryDequeue` evita l’eccezione se è vuota.
cerca: Queue Enqueue Dequeue Peek TryDequeue FIFO coda generic
concetto: struttura.coda
livello: base
vedi: cs.queue, strutture.sd-coda-circolare

```csharp
var coda = new Queue<int>();
coda.Enqueue(1);
coda.Enqueue(2);
coda.Enqueue(3);
Console.WriteLine($"{coda.Peek()} {coda.Dequeue()} {coda.Count}");
```

```uscita
1 1 2
```

## Usare una coda in C++ con std::queue {#sd-coda-cpp}
sintassi: std::queue<T> coda; coda.push(x) · coda.front() · coda.pop() · coda.size()
cosa: `std::queue` è un adattatore sopra `deque`: `front` legge la testa, `pop` la toglie senza restituirla, `push` accoda.
cerca: std::queue push front back pop empty FIFO adaptor
concetto: struttura.coda
livello: base
vedi: strutture.sd-coda-circolare

Leggi `front()` prima di `pop()`: `pop` restituisce `void`.

```cpp
#include <iostream>
#include <queue>

std::queue<int> coda;
coda.push(1);
coda.push(2);
coda.push(3);
int primo = coda.front();
coda.pop();
std::cout << primo << ' ' << coda.size() << '\n';
```

```uscita
1 2
```

## Usare una coda in Rust con VecDeque {#sd-coda-rust}
sintassi: VecDeque<T>::new(); coda.push_back(x) · coda.pop_front() → Option<T> · coda.front()
cosa: `VecDeque` è un buffer circolare: `push_back` e `pop_front` costano O(1); `pop_front` restituisce `None` se la coda è vuota.
cerca: VecDeque push_back pop_front front FIFO std::collections coda
concetto: struttura.coda
livello: base
vedi: strutture.sd-coda-circolare

```rust
use std::collections::VecDeque;

let mut coda = VecDeque::new();
coda.push_back(1);
coda.push_back(2);
coda.push_back(3);
let primo = coda.front().copied();
let tolto = coda.pop_front();
println!("{:?} {:?} {}", primo, tolto, coda.len());
```

```uscita
Some(1) Some(1) 2
```

## Usare una coda in Go con uno slice {#sd-coda-go}
sintassi: coda = append(coda, x) · primo := coda[0] · coda = coda[1:]
cosa: Go non ha un tipo coda: si accoda con `append` e si toglie dalla testa riducendo lo slice con `coda[1:]`.
cerca: slice append queue FIFO taglio coda testa
concetto: struttura.coda
livello: base
vedi: strutture.sd-coda-circolare

Con `coda[1:]` lo spazio davanti non si libera finché lo slice vive: per code lunghe usa un canale o un buffer circolare.

```go
import "fmt"

coda := []int{}
coda = append(coda, 1, 2, 3)
primo := coda[0]
coda = coda[1:]
fmt.Println(primo, len(coda))
```

```uscita
1 2
```

## Lavorare su entrambi gli estremi in Python {#sd-deque-python}
sintassi: d.appendleft(x) · d.append(x) · d.popleft() · d.pop()
cosa: `deque` aggiunge e toglie a entrambi gli estremi in O(1): serve per code, pile e finestre scorrevoli.
cerca: deque double-ended appendleft popleft rotate estremi
concetto: struttura.deque
livello: medio
vedi: py.deque-coda, cpp.deque-push-front, strutture.sd-coda-python

```python
from collections import deque

d = deque([2, 3])
d.appendleft(1)
d.append(4)
print(list(d), d.pop(), d.popleft())
```

```uscita
[1, 2, 3, 4] 4 1
```

## Lavorare su entrambi gli estremi in Java {#sd-deque-java}
sintassi: Deque<T> d = new ArrayDeque<>(); addFirst(x) · addLast(x) · pollFirst() · pollLast()
cosa: `ArrayDeque` implementa `Deque`: aggiunge e toglie a entrambi gli estremi in O(1) ammortizzato; `pollFirst` e `pollLast` danno `null` se è vuota.
cerca: Deque ArrayDeque addFirst addLast pollFirst pollLast estremi
concetto: struttura.deque
livello: medio
vedi: strutture.sd-coda-java

```java
import java.util.ArrayDeque;
import java.util.List;

var d = new ArrayDeque<Integer>(List.of(2, 3));
d.addFirst(1);
d.addLast(4);
System.out.println(d + " " + d.pollLast() + " " + d.pollFirst());
```

```uscita
[1, 2, 3, 4] 4 1
```

## Lavorare su entrambi gli estremi in C++ {#sd-deque-cpp}
sintassi: std::deque<T> d; push_front(x) · push_back(x) · pop_front() · pop_back()
cosa: `std::deque` aggiunge e toglie a entrambi gli estremi in O(1) e permette anche l’accesso per indice `d[i]`.
cerca: std::deque push_front push_back pop_front pop_back estremi indice
concetto: struttura.deque
livello: medio
vedi: strutture.sd-coda-cpp

```cpp
#include <deque>
#include <iostream>

std::deque<int> d{2, 3};
d.push_front(1);
d.push_back(4);
int ultimo = d.back();
d.pop_back();
int primo = d.front();
d.pop_front();
std::cout << ultimo << ' ' << primo << ' ' << d.size() << '\n';
```

```uscita
4 1 2
```

## Lavorare su entrambi gli estremi in Rust {#sd-deque-rust}
sintassi: VecDeque<T>::from([…]); push_front(x) · push_back(x) · pop_front() · pop_back()
cosa: `VecDeque` aggiunge e toglie a entrambi gli estremi in O(1) e restituisce `Option` quando toglie.
cerca: VecDeque push_front push_back pop_front pop_back estremi Option
concetto: struttura.deque
livello: medio
vedi: strutture.sd-coda-rust

```rust
use std::collections::VecDeque;

let mut d = VecDeque::from([2, 3]);
d.push_front(1);
d.push_back(4);
let ultimo = d.pop_back();
let primo = d.pop_front();
println!("{:?} {:?} {:?}", primo, ultimo, d);
```

```uscita
Some(1) Some(4) [2, 3]
```

## Tenere solo gli ultimi n elementi in Python {#sd-coda-maxlen}
sintassi: deque(maxlen=n)
cosa: Con `maxlen` la `deque` è un buffer a finestra: quando è piena, ogni nuovo elemento fa uscire quello all’estremo opposto.
cerca: deque maxlen finestra scorrevole ultimi elementi buffer circolare cronologia
livello: medio
vedi: strutture.sd-deque-python

```python
from collections import deque

ultimi = deque(maxlen=3)
for n in range(1, 6):
    ultimi.append(n)
print(list(ultimi))
```

```uscita
[3, 4, 5]
```

## Costruire una coda circolare {#sd-coda-circolare}
tipo: algoritmo
cosa: Una coda su array di capacità fissa che riusa lo spazio liberato in testa: accoda e togli costano O(1).
tempo: accoda O(1), togli O(1)
spazio: O(n)
cerca: circular queue ring buffer array testa modulo FIFO coda
livello: medio
vedi: strutture.sd-coda-rust, strutture.sd-coda-csharp

### Passi

1. Tieni un array di capacità fissa, l’indice `testa` e la `dimensione`.
2. Accoda: se `dimensione` è uguale alla capacità, rifiuta; altrimenti scrivi in `(testa + dimensione) % capacita`.
3. Togli: leggi `dati[testa]`, poi `testa = (testa + 1) % capacita` e riduci `dimensione`.
4. Il resto per la capacità fa ricominciare da zero quando si arriva in fondo all’array.

```js
class CodaCircolare {
  constructor(capacita) {
    this.dati = new Array(capacita)
    this.testa = 0
    this.dimensione = 0
  }

  accoda(valore) {
    if (this.dimensione === this.dati.length) return false
    this.dati[(this.testa + this.dimensione) % this.dati.length] = valore
    this.dimensione++
    return true
  }

  togli() {
    if (this.dimensione === 0) throw new Error('coda vuota')
    const valore = this.dati[this.testa]
    this.testa = (this.testa + 1) % this.dati.length
    this.dimensione--
    return valore
  }
}

const coda = new CodaCircolare(4)
for (let v = 1; v <= 4; v++) coda.accoda(v)
console.log(coda.togli(), coda.togli())
console.log([5, 6, 7].map((v) => (coda.accoda(v) ? 'ok' : 'piena')).join(' '))
const resto = []
while (coda.dimensione > 0) resto.push(coda.togli())
console.log(resto.join(' '))
```

```python
class CodaCircolare:
    def __init__(self, capacita):
        self.dati = [None] * capacita
        self.testa = 0
        self.dimensione = 0

    def accoda(self, valore):
        if self.dimensione == len(self.dati):
            return False
        self.dati[(self.testa + self.dimensione) % len(self.dati)] = valore
        self.dimensione += 1
        return True

    def togli(self):
        if self.dimensione == 0:
            raise IndexError('coda vuota')
        valore = self.dati[self.testa]
        self.testa = (self.testa + 1) % len(self.dati)
        self.dimensione -= 1
        return valore


coda = CodaCircolare(4)
for v in range(1, 5):
    coda.accoda(v)
print(coda.togli(), coda.togli())
print(' '.join('ok' if coda.accoda(v) else 'piena' for v in (5, 6, 7)))
resto = []
while coda.dimensione > 0:
    resto.append(str(coda.togli()))
print(' '.join(resto))
```

```c
#include <stdio.h>
#include <stdlib.h>

#define CAPACITA 4

typedef struct {
    int dati[CAPACITA];
    int testa;
    int dimensione;
} Coda;

int accoda(Coda *c, int valore) {
    if (c->dimensione == CAPACITA) return 0;
    c->dati[(c->testa + c->dimensione) % CAPACITA] = valore;
    c->dimensione++;
    return 1;
}

int togli(Coda *c) {
    if (c->dimensione == 0) {
        fprintf(stderr, "coda vuota\n");
        exit(1);
    }
    int valore = c->dati[c->testa];
    c->testa = (c->testa + 1) % CAPACITA;
    c->dimensione--;
    return valore;
}

int main(void) {
    Coda coda = { .testa = 0, .dimensione = 0 };
    for (int v = 1; v <= 4; v++) accoda(&coda, v);
    int primo = togli(&coda);
    int secondo = togli(&coda);
    printf("%d %d\n", primo, secondo);
    for (int v = 5; v <= 7; v++) printf(v < 7 ? "%s " : "%s\n", accoda(&coda, v) ? "ok" : "piena");
    while (coda.dimensione > 0) {
        int valore = togli(&coda);
        printf(coda.dimensione > 0 ? "%d " : "%d\n", valore);
    }
    return 0;
}
```

```java
import java.util.ArrayList;

class CodaCircolare {
    private final int[] dati;
    private int testa = 0;
    private int dimensione = 0;

    CodaCircolare(int capacita) {
        dati = new int[capacita];
    }

    boolean accoda(int valore) {
        if (dimensione == dati.length) return false;
        dati[(testa + dimensione) % dati.length] = valore;
        dimensione++;
        return true;
    }

    int togli() {
        if (dimensione == 0) throw new IllegalStateException("coda vuota");
        int valore = dati[testa];
        testa = (testa + 1) % dati.length;
        dimensione--;
        return valore;
    }

    int dimensione() {
        return dimensione;
    }
}

var coda = new CodaCircolare(4);
for (int v = 1; v <= 4; v++) coda.accoda(v);
int primo = coda.togli();
int secondo = coda.togli();
System.out.println(primo + " " + secondo);
var esiti = new ArrayList<String>();
for (int v = 5; v <= 7; v++) esiti.add(coda.accoda(v) ? "ok" : "piena");
System.out.println(String.join(" ", esiti));
var resto = new ArrayList<String>();
while (coda.dimensione() > 0) resto.add(String.valueOf(coda.togli()));
System.out.println(String.join(" ", resto));
```

```rust
struct CodaCircolare {
    dati: [i32; 4],
    testa: usize,
    dimensione: usize,
}

impl CodaCircolare {
    fn new() -> Self {
        CodaCircolare { dati: [0; 4], testa: 0, dimensione: 0 }
    }

    fn accoda(&mut self, valore: i32) -> bool {
        if self.dimensione == self.dati.len() {
            return false;
        }
        let posizione = (self.testa + self.dimensione) % self.dati.len();
        self.dati[posizione] = valore;
        self.dimensione += 1;
        true
    }

    fn togli(&mut self) -> i32 {
        assert!(self.dimensione > 0, "coda vuota");
        let valore = self.dati[self.testa];
        self.testa = (self.testa + 1) % self.dati.len();
        self.dimensione -= 1;
        valore
    }
}

fn main() {
    let mut coda = CodaCircolare::new();
    for v in 1..=4 {
        coda.accoda(v);
    }
    let primo = coda.togli();
    let secondo = coda.togli();
    println!("{primo} {secondo}");
    let esiti: Vec<&str> = [5, 6, 7]
        .iter()
        .map(|&v| if coda.accoda(v) { "ok" } else { "piena" })
        .collect();
    println!("{}", esiti.join(" "));
    let mut resto = Vec::new();
    while coda.dimensione > 0 {
        resto.push(coda.togli().to_string());
    }
    println!("{}", resto.join(" "));
}
```

```uscita
1 2
ok ok piena
3 4 5 6
```
