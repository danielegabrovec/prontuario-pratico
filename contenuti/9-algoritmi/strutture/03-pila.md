---
argomento: pila
titolo: Pila (LIFO)
intro: Si aggiunge e si toglie dallo stesso estremo: l’ultimo che entra è il primo che esce.
---

## Usare una pila in JavaScript {#sd-pila-js}
sintassi: pila.push(x) · pila.pop() · pila.at(-1) · pila.length
cosa: Un `Array` fa da pila: `push` aggiunge in cima, `pop` toglie e restituisce l’ultimo, `at(-1)` guarda la cima senza toglierla.
cerca: stack LIFO push pop peek cima array
concetto: struttura.pila
livello: base
vedi: strutture.sd-pila-impl

`pop` su un array vuoto restituisce `undefined`, senza errore.

```js
const pila = []
pila.push(1)
pila.push(2)
pila.push(3)
console.log(pila.at(-1), pila.pop(), pila.length)
```

```uscita
3 3 2
```

## Usare una pila in Python con list {#sd-pila-python}
sintassi: pila.append(x) · pila.pop() · pila[-1] · len(pila)
cosa: Una `list` fa da pila: `append` aggiunge in cima, `pop()` toglie e restituisce l’ultimo, `pila[-1]` guarda la cima.
cerca: stack LIFO append pop peek cima list
concetto: struttura.pila
livello: base
vedi: strutture.sd-pila-impl

`pop()` su una lista vuota solleva `IndexError`.

```python
pila = []
pila.append(1)
pila.append(2)
pila.append(3)
print(pila[-1], pila.pop(), len(pila))
```

```uscita
3 3 2
```

## Usare una pila in Java con ArrayDeque {#sd-pila-java}
sintassi: Deque<T> pila = new ArrayDeque<>(); pila.push(x) · pila.pop() · pila.peek()
cosa: `ArrayDeque` è la pila consigliata: `push` e `pop` lavorano sulla testa in O(1); `peek` guarda la cima, `pop` su una pila vuota lancia un’eccezione.
cerca: ArrayDeque Deque push pop peek stack LIFO java.util
concetto: struttura.pila
livello: base
vedi: strutture.sd-pila-impl

La classe `Stack` esiste ancora, ma è sincronizzata e vecchia: preferisci `ArrayDeque`.

```java
import java.util.ArrayDeque;

var pila = new ArrayDeque<Integer>();
pila.push(1);
pila.push(2);
pila.push(3);
System.out.println(pila.peek() + " " + pila.pop() + " " + pila.size());
```

```uscita
3 3 2
```

## Usare una pila in C# con Stack {#sd-pila-csharp}
sintassi: Stack<T> pila = new(); pila.Push(x) · pila.Pop() · pila.Peek() · pila.Count
cosa: `Stack<T>` è la pila di .NET: `Push` aggiunge, `Pop` toglie e restituisce, `Peek` guarda la cima; `TryPop` evita l’eccezione se è vuota.
cerca: Stack Push Pop Peek TryPop LIFO Count generic
concetto: struttura.pila
livello: base
vedi: strutture.sd-pila-impl

```csharp
var pila = new Stack<int>();
pila.Push(1);
pila.Push(2);
pila.Push(3);
Console.WriteLine($"{pila.Peek()} {pila.Pop()} {pila.Count}");
```

```uscita
3 3 2
```

## Usare una pila in C++ con std::stack {#sd-pila-cpp}
sintassi: std::stack<T> pila; pila.push(x) · pila.top() · pila.pop() · pila.size()
cosa: `std::stack` è un adattatore sopra `deque`: `top` legge la cima e `pop` la toglie senza restituirla.
cerca: std::stack push top pop empty size LIFO adaptor
concetto: struttura.pila
livello: base
vedi: strutture.sd-pila-impl

Leggi `top()` prima di `pop()`: `pop` restituisce `void`, quindi il valore andrebbe perso.

```cpp
#include <iostream>
#include <stack>

std::stack<int> pila;
pila.push(1);
pila.push(2);
pila.push(3);
int cima = pila.top();
pila.pop();
std::cout << cima << ' ' << pila.size() << '\n';
```

```uscita
3 2
```

## Usare una pila in Rust con Vec {#sd-pila-rust}
sintassi: pila.push(x) · pila.pop() → Option<T> · pila.last() → Option<&T>
cosa: `Vec` fa da pila: `pop` restituisce `Option` (`None` se è vuoto), `last` guarda la cima senza toglierla.
cerca: Vec push pop last Option stack LIFO
concetto: struttura.pila
livello: base
vedi: strutture.sd-pila-impl

```rust
let mut pila = Vec::new();
pila.push(1);
pila.push(2);
pila.push(3);
let cima = pila.last().copied();
let tolto = pila.pop();
println!("{:?} {:?} {}", cima, tolto, pila.len());
```

```uscita
Some(3) Some(3) 2
```

## Usare una pila in Go con uno slice {#sd-pila-go}
sintassi: pila = append(pila, x) · cima := pila[len(pila)-1] · pila = pila[:len(pila)-1]
cosa: Go non ha un tipo pila: si usa uno slice, con `append` per aggiungere e riducendo la lunghezza per togliere.
cerca: slice append stack LIFO cima len taglio
concetto: struttura.pila
livello: base
vedi: strutture.sd-pila-impl

Controlla `len(pila) > 0` prima di leggere la cima: su uno slice vuoto l’indice `-1` manda in panico il programma.

```go
import "fmt"

pila := []int{}
pila = append(pila, 1, 2, 3)
cima := pila[len(pila)-1]
pila = pila[:len(pila)-1]
fmt.Println(cima, len(pila))
```

```uscita
3 2
```

## Usare una pila in C con un array {#sd-pila-c}
sintassi: pila[altezza++] = x · x = pila[--altezza]
cosa: In C la pila più semplice è un array con un indice `altezza`: `altezza++` aggiunge, `--altezza` toglie.
cerca: array indice altezza stack LIFO overflow buffer
concetto: struttura.pila
livello: base
vedi: strutture.sd-pila-impl

L’array ha dimensione fissa: controlla `altezza` prima di aggiungere, altrimenti scrivi fuori dai limiti.

```c
#include <stdio.h>

int pila[10];
int altezza = 0;
pila[altezza++] = 1;
pila[altezza++] = 2;
pila[altezza++] = 3;
int tolto = pila[--altezza];
printf("%d %d\n", tolto, altezza);
```

```uscita
3 2
```

## Svuotare una pila in Python {#sd-pila-svuota-python}
sintassi: while pila: pila.pop()
cosa: Una lista vuota è falsa: `while pila:` ripete finché ci sono elementi e non rischia mai il `pop` su una pila vuota.
cerca: while vuota empty truthy pop svuotare IndexError
livello: base
vedi: strutture.sd-pila-python

```python
pila = [1, 2, 3]
while pila:
    print(pila.pop(), end=' ')
print(len(pila))
```

```uscita
3 2 1 0
```

## Costruire una pila con un array fisso {#sd-pila-impl}
tipo: algoritmo
cosa: Un array di capacità fissa e un indice `altezza`: `push`, `pop` e `cima` costano O(1).
tempo: push O(1), pop O(1), cima O(1)
spazio: O(n)
cerca: stack LIFO array fisso push pop peek overflow underflow
livello: base
vedi: strutture.sd-pila-java, strutture.sd-pila-rust

### Passi

1. Alloca un array di capacità fissa e imposta `altezza` a 0.
2. `push`: se `altezza` è uguale alla capacità segnala pila piena, altrimenti scrivi in `dati[altezza]` e incrementa.
3. `pop`: se `altezza` è 0 segnala pila vuota, altrimenti decrementa `altezza` e restituisci `dati[altezza]`.
4. `cima`: leggi `dati[altezza - 1]` senza modificare l’indice.

```js
class Pila {
  constructor(capacita) {
    this.dati = new Array(capacita)
    this.altezza = 0
  }

  push(valore) {
    if (this.altezza === this.dati.length) throw new Error('pila piena')
    this.dati[this.altezza++] = valore
  }

  pop() {
    if (this.altezza === 0) throw new Error('pila vuota')
    return this.dati[--this.altezza]
  }

  cima() {
    return this.dati[this.altezza - 1]
  }
}

const pila = new Pila(8)
pila.push(10)
pila.push(20)
pila.push(30)
console.log(pila.cima())
console.log(pila.pop(), pila.pop())
console.log(pila.altezza)
```

```python
class Pila:
    def __init__(self, capacita):
        self.dati = [None] * capacita
        self.altezza = 0

    def push(self, valore):
        if self.altezza == len(self.dati):
            raise OverflowError('pila piena')
        self.dati[self.altezza] = valore
        self.altezza += 1

    def pop(self):
        if self.altezza == 0:
            raise IndexError('pila vuota')
        self.altezza -= 1
        return self.dati[self.altezza]

    def cima(self):
        return self.dati[self.altezza - 1]


pila = Pila(8)
pila.push(10)
pila.push(20)
pila.push(30)
print(pila.cima())
print(pila.pop(), pila.pop())
print(pila.altezza)
```

```c
#include <stdio.h>
#include <stdlib.h>

#define CAPACITA 8

typedef struct {
    int dati[CAPACITA];
    int altezza;
} Pila;

void push(Pila *p, int valore) {
    if (p->altezza == CAPACITA) {
        fprintf(stderr, "pila piena\n");
        exit(1);
    }
    p->dati[p->altezza++] = valore;
}

int pop(Pila *p) {
    if (p->altezza == 0) {
        fprintf(stderr, "pila vuota\n");
        exit(1);
    }
    return p->dati[--p->altezza];
}

int cima(const Pila *p) {
    return p->dati[p->altezza - 1];
}

int main(void) {
    Pila pila = { .altezza = 0 };
    push(&pila, 10);
    push(&pila, 20);
    push(&pila, 30);
    printf("%d\n", cima(&pila));
    int primo = pop(&pila);
    int secondo = pop(&pila);
    printf("%d %d\n", primo, secondo);
    printf("%d\n", pila.altezza);
    return 0;
}
```

```java
class Pila {
    private final int[] dati;
    private int altezza = 0;

    Pila(int capacita) {
        dati = new int[capacita];
    }

    void push(int valore) {
        if (altezza == dati.length) throw new IllegalStateException("pila piena");
        dati[altezza++] = valore;
    }

    int pop() {
        if (altezza == 0) throw new IllegalStateException("pila vuota");
        return dati[--altezza];
    }

    int cima() {
        return dati[altezza - 1];
    }

    int altezza() {
        return altezza;
    }
}

var pila = new Pila(8);
pila.push(10);
pila.push(20);
pila.push(30);
System.out.println(pila.cima());
int primo = pila.pop();
int secondo = pila.pop();
System.out.println(primo + " " + secondo);
System.out.println(pila.altezza());
```

```rust
struct Pila {
    dati: [i32; 8],
    altezza: usize,
}

impl Pila {
    fn new() -> Self {
        Pila { dati: [0; 8], altezza: 0 }
    }

    fn push(&mut self, valore: i32) {
        assert!(self.altezza < self.dati.len(), "pila piena");
        self.dati[self.altezza] = valore;
        self.altezza += 1;
    }

    fn pop(&mut self) -> i32 {
        assert!(self.altezza > 0, "pila vuota");
        self.altezza -= 1;
        self.dati[self.altezza]
    }

    fn cima(&self) -> i32 {
        self.dati[self.altezza - 1]
    }
}

fn main() {
    let mut pila = Pila::new();
    pila.push(10);
    pila.push(20);
    pila.push(30);
    println!("{}", pila.cima());
    let primo = pila.pop();
    let secondo = pila.pop();
    println!("{primo} {secondo}");
    println!("{}", pila.altezza);
}
```

```uscita
30
30 20
1
```

## Controllare le parentesi con una pila {#sd-pila-parentesi}
tipo: algoritmo
cosa: Verifica che le parentesi tonde, quadre e graffe siano chiuse nell’ordine giusto: ogni chiusura deve combaciare con l’ultima apertura.
tempo: O(n)
spazio: O(n)
cerca: parentesi bilanciate balanced brackets validazione espressione stack
livello: medio
vedi: strutture.sd-pila-impl

### Passi

1. Scorri il testo un carattere alla volta.
2. Se è un’apertura, mettila sulla pila.
3. Se è una chiusura, togli la cima: deve essere l’apertura corrispondente, altrimenti il testo non è bilanciato.
4. Una chiusura con la pila vuota rende il testo non bilanciato.
5. Alla fine la pila deve essere vuota.

```js
const coppie = { ')': '(', ']': '[', '}': '{' }

function bilanciata(testo) {
  const pila = []
  for (const c of testo) {
    if ('([{'.includes(c)) {
      pila.push(c)
    } else if (c in coppie) {
      if (pila.pop() !== coppie[c]) return false
    }
  }
  return pila.length === 0
}

for (const testo of ['([]{})', '([)]', '((']) {
  console.log(testo, bilanciata(testo) ? 'vero' : 'falso')
}
```

```python
COPPIE = {')': '(', ']': '[', '}': '{'}


def bilanciata(testo):
    pila = []
    for c in testo:
        if c in '([{':
            pila.append(c)
        elif c in COPPIE:
            if not pila or pila.pop() != COPPIE[c]:
                return False
    return not pila


for testo in ['([]{})', '([)]', '((']:
    print(testo, 'vero' if bilanciata(testo) else 'falso')
```

```c
#include <stdio.h>
#include <string.h>

int bilanciata(const char *testo) {
    char pila[64];
    int altezza = 0;
    for (const char *c = testo; *c; c++) {
        if (strchr("([{", *c)) {
            if (altezza == 64) return 0;
            pila[altezza++] = *c;
        } else if (strchr(")]}", *c)) {
            if (altezza == 0) return 0;
            char aperta = pila[--altezza];
            if ((*c == ')' && aperta != '(') ||
                (*c == ']' && aperta != '[') ||
                (*c == '}' && aperta != '{')) return 0;
        }
    }
    return altezza == 0;
}

int main(void) {
    const char *prove[] = { "([]{})", "([)]", "((" };
    for (int i = 0; i < 3; i++) {
        printf("%s %s\n", prove[i], bilanciata(prove[i]) ? "vero" : "falso");
    }
    return 0;
}
```

```uscita
([]{}) vero
([)] falso
(( falso
```
