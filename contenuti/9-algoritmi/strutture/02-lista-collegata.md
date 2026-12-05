---
argomento: lista-collegata
titolo: Lista collegata
intro: Nodi che puntano al successivo: inserire e togliere in un punto noto costa O(1), leggere per posizione costa O(n).
---

## Usare una lista collegata in Java {#sd-lista-java}
sintassi: LinkedList<T> lista = new LinkedList<>(); addFirst(x) · addLast(x) · removeFirst()
cosa: `LinkedList` è una lista doppiamente collegata: aggiungere o togliere agli estremi costa O(1), leggere per indice costa O(n).
cerca: LinkedList addFirst addLast removeFirst getFirst java.util nodi
concetto: struttura.lista-collegata
livello: base
vedi: strutture.sd-lista-collegata-impl

Nella pratica `ArrayList` è quasi sempre più veloce, anche per inserire in mezzo: la memoria contigua pesa più dei puntatori.

```java
import java.util.LinkedList;

var lista = new LinkedList<String>();
lista.add("b");
lista.addFirst("a");
lista.addLast("c");
lista.removeFirst();
System.out.println(lista + " " + lista.getFirst());
```

```uscita
[b, c] b
```

## Usare una lista collegata in C# {#sd-lista-csharp}
sintassi: LinkedList<T> lista = new(); AddFirst(x) · AddLast(x) · AddAfter(nodo, x) · Remove(nodo)
cosa: `LinkedList<T>` è doppia: `AddAfter` e `Remove` su un nodo già in mano costano O(1), perché non c’è niente da spostare.
cerca: LinkedList LinkedListNode AddFirst AddLast AddAfter Remove nodi
concetto: struttura.lista-collegata
livello: medio
vedi: strutture.sd-lista-collegata-impl

I metodi `AddLast` e `AddFirst` restituiscono il nodo creato: conservalo per toglierlo dopo senza cercarlo.

```csharp
var lista = new LinkedList<string>();
lista.AddLast("b");
lista.AddFirst("a");
var nodo = lista.AddLast("c");
lista.AddAfter(lista.First!, "x");
lista.Remove(nodo);
Console.WriteLine(string.Join(" ", lista));
```

```uscita
a x b
```

## Usare una lista collegata in C++ {#sd-lista-cpp}
sintassi: std::list<T> lista; push_front(x) · push_back(x) · remove(x) · insert(it, x)
cosa: `std::list` è doppiamente collegata: inserire con un iteratore e togliere un nodo costa O(1), e gli iteratori restano validi.
cerca: std::list push_front push_back remove insert iteratore nodi
concetto: struttura.lista-collegata
livello: base
vedi: strutture.sd-lista-collegata-impl

```cpp
#include <iostream>
#include <list>

std::list<int> lista{2, 3};
lista.push_front(1);
lista.push_back(4);
lista.remove(3);
for (int n : lista) std::cout << n << ' ';
std::cout << "-> " << lista.size() << '\n';
```

```uscita
1 2 4 -> 3
```

## Usare una lista con un solo verso in C++ {#sd-lista-cpp-forward}
sintassi: std::forward_list<T> lista; push_front(x) · insert_after(it, x) · erase_after(it)
cosa: `std::forward_list` ha un solo puntatore per nodo: occupa meno di `std::list` ma si inserisce solo dopo un nodo.
cerca: forward_list insert_after erase_after singly linked un solo verso
concetto: struttura.lista-collegata
livello: avanzato
vedi: strutture.sd-lista-cpp

```cpp
#include <forward_list>
#include <iostream>

std::forward_list<int> lista{2, 3};
lista.push_front(1);
lista.insert_after(lista.begin(), 9);
for (int n : lista) std::cout << n << ' ';
std::cout << "fine\n";
```

```uscita
1 9 2 3 fine
```

## Spostare nodi tra due liste in C++ {#sd-lista-splice}
sintassi: destinazione.splice(posizione, sorgente)
cosa: `splice` sposta i nodi di una lista in un’altra in tempo O(1) per l’intera lista: non copia nessun elemento.
cerca: splice std::list trasferire unire nodi senza copiare
livello: avanzato
vedi: strutture.sd-lista-cpp

Dopo lo `splice` la lista sorgente è vuota.

```cpp
#include <iostream>
#include <list>

std::list<int> a{1, 2};
std::list<int> b{3, 4};
a.splice(a.end(), b);
std::cout << a.size() << ' ' << b.size() << '\n';
```

```uscita
4 0
```

## Usare una lista collegata in Rust {#sd-lista-rust}
sintassi: LinkedList<T>::new(); push_back(x) · push_front(x) · pop_front()
cosa: `std::collections::LinkedList` è doppiamente collegata: gli estremi si toccano in O(1), ma non si può inserire in mezzo senza scorrere.
cerca: LinkedList push_back push_front pop_front std::collections nodi
concetto: struttura.lista-collegata
livello: medio
vedi: strutture.sd-lista-collegata-impl

Il manuale di Rust consiglia `Vec` o `VecDeque` nella maggior parte dei casi.

```rust
use std::collections::LinkedList;

let mut lista = LinkedList::new();
lista.push_back(2);
lista.push_back(3);
lista.push_front(1);
let primo = lista.pop_front();
println!("{:?} {:?}", primo, lista);
```

```uscita
Some(1) [2, 3]
```

## Usare una lista collegata in Go {#sd-lista-go}
sintassi: l := list.New(); l.PushBack(x) · l.PushFront(x) · l.Remove(elemento) · l.Front()
cosa: `container/list` è una lista doppia: `PushBack` e `PushFront` restituiscono l’elemento, che si scorre con `Next()` fino a `nil`.
cerca: container/list PushBack PushFront Front Next Remove nodi
concetto: struttura.lista-collegata
livello: medio
vedi: strutture.sd-lista-collegata-impl

I valori sono di tipo `any`: per usarli come numeri serve un’asserzione, ad esempio `e.Value.(int)`.

```go
import (
	"container/list"
	"fmt"
)

lista := list.New()
lista.PushBack(2)
lista.PushFront(1)
lista.PushBack(3)
for e := lista.Front(); e != nil; e = e.Next() {
	fmt.Print(e.Value, " ")
}
fmt.Println(lista.Len())
```

```uscita
1 2 3 3
```

## Usare una lista doppia in Python con deque {#sd-lista-python}
sintassi: deque(iterabile) · append(x) · appendleft(x) · popleft() · remove(x)
cosa: Python non ha una lista collegata nella libreria standard: `collections.deque` copre gli usi agli estremi, in O(1).
cerca: deque appendleft popleft collections lista doppia nodi
concetto: struttura.lista-collegata
livello: base
vedi: py.deque-coda, strutture.sd-lista-collegata-impl

In mezzo `deque` non è veloce: `insert` e `remove` scorrono i blocchi, quindi costano O(n).

```python
from collections import deque

lista = deque(['b', 'c'])
lista.appendleft('a')
lista.append('d')
lista.popleft()
print(list(lista), len(lista))
```

```uscita
['b', 'c', 'd'] 3
```

## Costruire una lista collegata {#sd-lista-collegata-impl}
tipo: algoritmo
cosa: Nodi con un valore e un puntatore al successivo: inserimento in testa, in coda, ricerca e rimozione per valore.
tempo: in testa O(1), in coda O(n), cerca O(n), rimuovi O(n)
spazio: O(n)
cerca: linked list lista concatenata collegata nodi puntatore testa successivo inserisci rimuovi
livello: base
vedi: strutture.sd-lista-java, strutture.sd-lista-cpp

### Passi

1. Un nodo contiene il valore e il riferimento al successivo; la lista tiene solo la testa.
2. In testa: il nuovo nodo punta alla vecchia testa e diventa la testa.
3. In coda: scorri fino all’ultimo nodo e collega il nuovo nodo.
4. Cerca: scorri dalla testa contando i passi finché trovi il valore.
5. Rimuovi: trova il nodo precedente e fallo puntare al successivo del nodo da togliere.

```js
class Nodo {
  constructor(valore) {
    this.valore = valore
    this.successivo = null
  }
}

class Lista {
  constructor() {
    this.testa = null
  }

  inTesta(valore) {
    const nodo = new Nodo(valore)
    nodo.successivo = this.testa
    this.testa = nodo
  }

  inCoda(valore) {
    const nodo = new Nodo(valore)
    if (!this.testa) {
      this.testa = nodo
      return
    }
    let corrente = this.testa
    while (corrente.successivo) corrente = corrente.successivo
    corrente.successivo = nodo
  }

  cerca(valore) {
    let posizione = 0
    for (let n = this.testa; n; n = n.successivo, posizione++) {
      if (n.valore === valore) return posizione
    }
    return -1
  }

  rimuovi(valore) {
    if (!this.testa) return
    if (this.testa.valore === valore) {
      this.testa = this.testa.successivo
      return
    }
    let corrente = this.testa
    while (corrente.successivo && corrente.successivo.valore !== valore) corrente = corrente.successivo
    if (corrente.successivo) corrente.successivo = corrente.successivo.successivo
  }

  elenco() {
    const valori = []
    for (let n = this.testa; n; n = n.successivo) valori.push(n.valore)
    return valori.join(' ')
  }
}

const lista = new Lista()
lista.inTesta(2)
lista.inTesta(1)
lista.inCoda(3)
lista.inCoda(4)
console.log(lista.elenco())
console.log(lista.cerca(3), lista.cerca(9))
lista.rimuovi(2)
console.log(lista.elenco())
```

```python
class Nodo:
    def __init__(self, valore):
        self.valore = valore
        self.successivo = None


class Lista:
    def __init__(self):
        self.testa = None

    def in_testa(self, valore):
        nodo = Nodo(valore)
        nodo.successivo = self.testa
        self.testa = nodo

    def in_coda(self, valore):
        nodo = Nodo(valore)
        if self.testa is None:
            self.testa = nodo
            return
        corrente = self.testa
        while corrente.successivo:
            corrente = corrente.successivo
        corrente.successivo = nodo

    def cerca(self, valore):
        nodo, posizione = self.testa, 0
        while nodo:
            if nodo.valore == valore:
                return posizione
            nodo, posizione = nodo.successivo, posizione + 1
        return -1

    def rimuovi(self, valore):
        if self.testa is None:
            return
        if self.testa.valore == valore:
            self.testa = self.testa.successivo
            return
        corrente = self.testa
        while corrente.successivo and corrente.successivo.valore != valore:
            corrente = corrente.successivo
        if corrente.successivo:
            corrente.successivo = corrente.successivo.successivo

    def elenco(self):
        valori, nodo = [], self.testa
        while nodo:
            valori.append(str(nodo.valore))
            nodo = nodo.successivo
        return ' '.join(valori)


lista = Lista()
lista.in_testa(2)
lista.in_testa(1)
lista.in_coda(3)
lista.in_coda(4)
print(lista.elenco())
print(lista.cerca(3), lista.cerca(9))
lista.rimuovi(2)
print(lista.elenco())
```

```c
#include <stdio.h>
#include <stdlib.h>

typedef struct Nodo {
    int valore;
    struct Nodo *successivo;
} Nodo;

static Nodo *nuovo(int valore, Nodo *successivo) {
    Nodo *n = malloc(sizeof *n);
    n->valore = valore;
    n->successivo = successivo;
    return n;
}

void in_testa(Nodo **testa, int valore) {
    *testa = nuovo(valore, *testa);
}

void in_coda(Nodo **testa, int valore) {
    while (*testa) testa = &(*testa)->successivo;
    *testa = nuovo(valore, NULL);
}

int cerca(Nodo *testa, int valore) {
    for (int i = 0; testa; testa = testa->successivo, i++)
        if (testa->valore == valore) return i;
    return -1;
}

void rimuovi(Nodo **testa, int valore) {
    while (*testa && (*testa)->valore != valore) testa = &(*testa)->successivo;
    if (*testa) {
        Nodo *da_liberare = *testa;
        *testa = da_liberare->successivo;
        free(da_liberare);
    }
}

void stampa(Nodo *testa) {
    for (; testa; testa = testa->successivo)
        printf(testa->successivo ? "%d " : "%d\n", testa->valore);
}

int main(void) {
    Nodo *lista = NULL;
    in_testa(&lista, 2);
    in_testa(&lista, 1);
    in_coda(&lista, 3);
    in_coda(&lista, 4);
    stampa(lista);
    printf("%d %d\n", cerca(lista, 3), cerca(lista, 9));
    rimuovi(&lista, 2);
    stampa(lista);
    while (lista) rimuovi(&lista, lista->valore);
    return 0;
}
```

```uscita
1 2 3 4
2 -1
1 3 4
```

## Invertire una lista collegata {#sd-lista-inverti}
tipo: algoritmo
cosa: Rigira i puntatori di una lista un nodo alla volta, senza creare nodi nuovi.
tempo: O(n)
spazio: O(1)
cerca: reverse linked list inversione puntatori precedente iterativo
livello: medio
vedi: strutture.sd-lista-collegata-impl

### Passi

1. Tieni `precedente` (all’inizio vuoto) e `corrente` (la testa).
2. Salva il successivo di `corrente`.
3. Fai puntare `corrente` a `precedente`.
4. Avanza: `precedente` diventa `corrente`, `corrente` diventa il successivo salvato.
5. Alla fine `precedente` è la nuova testa.

```js
function inverti(testa) {
  let precedente = null
  while (testa) {
    const successivo = testa.successivo
    testa.successivo = precedente
    precedente = testa
    testa = successivo
  }
  return precedente
}

const elenco = (testa) => {
  const valori = []
  for (let n = testa; n; n = n.successivo) valori.push(n.valore)
  return valori.join(' ')
}

let testa = null
for (const valore of [4, 3, 2, 1]) testa = { valore, successivo: testa }
console.log(elenco(testa))
testa = inverti(testa)
console.log(elenco(testa))
```

```python
class Nodo:
    def __init__(self, valore, successivo=None):
        self.valore = valore
        self.successivo = successivo


def inverti(testa):
    precedente = None
    while testa:
        successivo = testa.successivo
        testa.successivo = precedente
        precedente = testa
        testa = successivo
    return precedente


def elenco(testa):
    valori = []
    while testa:
        valori.append(str(testa.valore))
        testa = testa.successivo
    return ' '.join(valori)


testa = None
for valore in [4, 3, 2, 1]:
    testa = Nodo(valore, testa)
print(elenco(testa))
testa = inverti(testa)
print(elenco(testa))
```

```c
#include <stdio.h>
#include <stdlib.h>

typedef struct Nodo {
    int valore;
    struct Nodo *successivo;
} Nodo;

Nodo *inverti(Nodo *testa) {
    Nodo *precedente = NULL;
    while (testa) {
        Nodo *successivo = testa->successivo;
        testa->successivo = precedente;
        precedente = testa;
        testa = successivo;
    }
    return precedente;
}

void stampa(Nodo *testa) {
    for (; testa; testa = testa->successivo)
        printf(testa->successivo ? "%d " : "%d\n", testa->valore);
}

int main(void) {
    Nodo *testa = NULL;
    for (int valore = 4; valore >= 1; valore--) {
        Nodo *n = malloc(sizeof *n);
        n->valore = valore;
        n->successivo = testa;
        testa = n;
    }
    stampa(testa);
    testa = inverti(testa);
    stampa(testa);
    while (testa) {
        Nodo *dopo = testa->successivo;
        free(testa);
        testa = dopo;
    }
    return 0;
}
```

```uscita
1 2 3 4
4 3 2 1
```
