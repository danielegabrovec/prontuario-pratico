---
argomento: array-dinamico
titolo: Array dinamico
intro: L’elenco che cresce da solo: come si usa in ogni linguaggio e come si costruisce con il raddoppio della capacità.
---

## Usare un array dinamico in JavaScript {#sd-array-js}
sintassi: elenco.push(valore) · elenco.unshift(valore) · elenco.length
cosa: `Array` cresce da solo: `push` aggiunge in fondo in tempo ammortizzato O(1), `unshift` aggiunge all’inizio e sposta tutto: O(n).
cerca: array dynamic push unshift length vettore elenco
concetto: struttura.array-dinamico
livello: base
vedi: strutture.sd-array-dinamico-impl

Il motore sceglie la capacità da solo: non c’è un modo per leggerla.

```js
const numeri = [3, 5]
numeri.push(8)
numeri.unshift(1)
console.log(numeri, numeri.length)
```

```uscita
[ 1, 3, 5, 8 ] 4
```

## Usare un array dinamico in Python {#sd-array-python}
sintassi: elenco.append(valore) · elenco.insert(posizione, valore) · len(elenco)
cosa: `list` è un array dinamico: `append` aggiunge in fondo in tempo ammortizzato O(1), `insert` sposta gli elementi che seguono: O(n).
cerca: list append insert len vettore elenco dynamic array
concetto: struttura.array-dinamico
livello: base
vedi: py.lista-append, strutture.sd-array-dinamico-impl

```python
numeri = [3, 5]
numeri.append(8)
numeri.insert(0, 1)
print(numeri, len(numeri))
```

```uscita
[1, 3, 5, 8] 4
```

## Usare un array dinamico in Java {#sd-array-java}
sintassi: ArrayList<T> elenco = new ArrayList<>(); elenco.add(valore); elenco.add(posizione, valore)
cosa: `ArrayList` tiene gli elementi in un array interno e lo ingrandisce quando serve; `add` in fondo costa O(1) ammortizzato.
cerca: ArrayList add size java.util vettore elenco dynamic array
concetto: struttura.array-dinamico
livello: base
vedi: strutture.sd-array-dinamico-impl

```java
import java.util.ArrayList;
import java.util.List;

var numeri = new ArrayList<Integer>(List.of(3, 5));
numeri.add(8);
numeri.add(0, 1);
System.out.println(numeri + " " + numeri.size());
```

```uscita
[1, 3, 5, 8] 4
```

## Usare un array dinamico in C# {#sd-array-csharp}
sintassi: List<T> elenco = new(); elenco.Add(valore); elenco.Insert(posizione, valore)
cosa: `List<T>` è l’array dinamico di .NET: `Add` costa O(1) ammortizzato, `Insert` sposta gli elementi dopo la posizione: O(n).
cerca: List Add Insert Count generic vettore elenco dynamic array
concetto: struttura.array-dinamico
livello: base
vedi: strutture.sd-array-dinamico-impl

```csharp
var numeri = new List<int> { 3, 5 };
numeri.Add(8);
numeri.Insert(0, 1);
Console.WriteLine($"[{string.Join(", ", numeri)}] {numeri.Count}");
```

```uscita
[1, 3, 5, 8] 4
```

## Usare un array dinamico in C++ {#sd-array-cpp}
sintassi: std::vector<T> elenco; elenco.push_back(valore); elenco.insert(elenco.begin() + posizione, valore)
cosa: `std::vector` tiene gli elementi in memoria contigua e, quando è pieno, ingrandisce la capacità (di solito la raddoppia); `push_back` costa O(1) ammortizzato.
cerca: vector push_back insert size contiguo elenco dynamic array
concetto: struttura.array-dinamico
livello: base
vedi: strutture.sd-array-dinamico-impl

```cpp
#include <iostream>
#include <vector>

std::vector<int> numeri{3, 5};
numeri.push_back(8);
numeri.insert(numeri.begin(), 1);
for (int n : numeri) std::cout << n << ' ';
std::cout << numeri.size() << '\n';
```

```uscita
1 3 5 8 4
```

## Usare un array dinamico in Rust {#sd-array-rust}
sintassi: let mut elenco = vec![…]; elenco.push(valore); elenco.insert(posizione, valore)
cosa: `Vec<T>` è l’array dinamico di Rust: `push` costa O(1) ammortizzato, `insert` sposta gli elementi che seguono: O(n).
cerca: Vec vec push insert len vettore elenco dynamic array
concetto: struttura.array-dinamico
livello: base
vedi: strutture.sd-array-dinamico-impl

```rust
let mut numeri = vec![3, 5];
numeri.push(8);
numeri.insert(0, 1);
println!("{:?} {}", numeri, numeri.len());
```

```uscita
[1, 3, 5, 8] 4
```

## Usare un array dinamico in Go {#sd-array-go}
sintassi: elenco = append(elenco, valore)
cosa: Lo slice di Go è un array dinamico: `append` restituisce lo slice aggiornato e ne alloca uno più grande quando manca posto.
cerca: slice append len cap vettore elenco dynamic array
concetto: struttura.array-dinamico
livello: base
vedi: strutture.sd-array-dinamico-impl

Assegna sempre il risultato di `append`: se lo slice è stato riallocato, il vecchio non vede il nuovo elemento.

```go
import "fmt"

numeri := []int{3, 5}
numeri = append(numeri, 8)
numeri = append([]int{1}, numeri...)
fmt.Println(numeri, len(numeri))
```

```uscita
[1 3 5 8] 4
```

## Far crescere un array a mano in C {#sd-array-c}
sintassi: puntatore = realloc(puntatore, nuovi_byte)
cosa: In C l’array dinamico è un blocco di `malloc` che si ingrandisce con `realloc`; il vecchio puntatore non va più usato.
cerca: malloc realloc free heap puntatore memoria dynamic array
concetto: struttura.array-dinamico
livello: medio
vedi: strutture.sd-array-dinamico-impl

Salva il risultato di `realloc` in una variabile a parte: se fallisce restituisce `NULL` e il blocco originale resta da liberare.

```c
#include <stdio.h>
#include <stdlib.h>

int *numeri = malloc(2 * sizeof *numeri);
numeri[0] = 3;
numeri[1] = 5;
int *nuovo = realloc(numeri, 4 * sizeof *numeri);
if (!nuovo) { free(numeri); return 1; }
numeri = nuovo;
numeri[2] = 8;
numeri[3] = 1;
printf("%d %d %d %d\n", numeri[0], numeri[1], numeri[2], numeri[3]);
free(numeri);
```

```uscita
3 5 8 1
```

## Riservare la capacità in C++ {#sd-capacita-cpp}
sintassi: elenco.reserve(capacita)
cosa: `reserve` alloca subito la memoria per `capacita` elementi: i `push_back` seguenti non riallocano e i riferimenti restano validi.
cerca: reserve capacity vector riallocazione prestazioni memoria
concetto: struttura.array-capacita
livello: medio
vedi: strutture.sd-array-cpp

```cpp
#include <iostream>
#include <vector>

std::vector<int> numeri;
numeri.reserve(100);
for (int i = 0; i < 100; i++) numeri.push_back(i);
std::cout << numeri.size() << ' ' << (numeri.capacity() >= 100) << '\n';
```

```uscita
100 1
```

## Riservare la capacità in Rust {#sd-capacita-rust}
sintassi: Vec::with_capacity(capacita)
cosa: `Vec::with_capacity` alloca subito lo spazio per `capacita` elementi: finché non lo superi, `push` non rialloca.
cerca: with_capacity reserve capacity Vec riallocazione prestazioni memoria
concetto: struttura.array-capacita
livello: medio
vedi: strutture.sd-array-rust

```rust
let mut numeri: Vec<u32> = Vec::with_capacity(100);
for i in 0..100 {
    numeri.push(i);
}
println!("{} {}", numeri.len(), numeri.capacity() >= 100);
```

```uscita
100 true
```

## Riservare la capacità in Go {#sd-capacita-go}
sintassi: make([]T, lunghezza, capacita)
cosa: `make([]int, 0, 100)` crea uno slice vuoto con spazio per 100 elementi: `append` non rialloca finché non lo superi.
cerca: make cap len slice riallocazione prestazioni memoria
concetto: struttura.array-capacita
livello: medio
vedi: strutture.sd-array-go

```go
import "fmt"

numeri := make([]int, 0, 100)
for i := 0; i < 100; i++ {
	numeri = append(numeri, i)
}
fmt.Println(len(numeri), cap(numeri) >= 100)
```

```uscita
100 true
```

## Costruire un array dinamico con il raddoppio {#sd-array-dinamico-impl}
tipo: algoritmo
cosa: Un array fisso che raddoppia la capacità quando è pieno: l’aggiunta costa O(1) ammortizzato.
tempo: aggiungi O(1) ammortizzato, leggi O(1)
spazio: O(n)
cerca: dynamic array raddoppio capacità growth realloc vector resize
livello: medio
vedi: strutture.sd-array-cpp, strutture.sd-array-c

### Passi

1. Parti con una capacità piccola (qui 1) e dimensione 0.
2. Per aggiungere, se dimensione e capacità sono uguali, alloca un array con capacità doppia.
3. Copia gli elementi esistenti nel nuovo array e scarta il vecchio.
4. Scrivi il nuovo valore nella posizione `dimensione` e incrementa `dimensione`.
5. Leggere la posizione `i` è un accesso diretto: O(1).

```js
class ArrayDinamico {
  constructor() {
    this.capacita = 1
    this.dimensione = 0
    this.dati = new Array(this.capacita)
  }

  aggiungi(valore) {
    if (this.dimensione === this.capacita) this.raddoppia()
    this.dati[this.dimensione++] = valore
  }

  raddoppia() {
    this.capacita *= 2
    const nuovi = new Array(this.capacita)
    for (let i = 0; i < this.dimensione; i++) nuovi[i] = this.dati[i]
    this.dati = nuovi
  }

  leggi(i) {
    return this.dati[i]
  }
}

const a = new ArrayDinamico()
for (let n = 1; n <= 5; n++) {
  a.aggiungi(n * 10)
  console.log(a.dimensione, a.capacita)
}
const tutti = []
for (let i = 0; i < a.dimensione; i++) tutti.push(a.leggi(i))
console.log(tutti.join(' '))
```

```python
class ArrayDinamico:
    def __init__(self):
        self.capacita = 1
        self.dimensione = 0
        self.dati = [None] * self.capacita

    def aggiungi(self, valore):
        if self.dimensione == self.capacita:
            self.raddoppia()
        self.dati[self.dimensione] = valore
        self.dimensione += 1

    def raddoppia(self):
        self.capacita *= 2
        nuovi = [None] * self.capacita
        for i in range(self.dimensione):
            nuovi[i] = self.dati[i]
        self.dati = nuovi

    def leggi(self, i):
        return self.dati[i]


a = ArrayDinamico()
for n in range(1, 6):
    a.aggiungi(n * 10)
    print(a.dimensione, a.capacita)
print(' '.join(str(a.leggi(i)) for i in range(a.dimensione)))
```

```c
#include <stdio.h>
#include <stdlib.h>

typedef struct {
    int *dati;
    int dimensione;
    int capacita;
} ArrayDinamico;

void inizia(ArrayDinamico *a) {
    a->capacita = 1;
    a->dimensione = 0;
    a->dati = malloc(a->capacita * sizeof(int));
}

void aggiungi(ArrayDinamico *a, int valore) {
    if (a->dimensione == a->capacita) {
        a->capacita *= 2;
        a->dati = realloc(a->dati, a->capacita * sizeof(int));
    }
    a->dati[a->dimensione++] = valore;
}

int main(void) {
    ArrayDinamico a;
    inizia(&a);
    for (int n = 1; n <= 5; n++) {
        aggiungi(&a, n * 10);
        printf("%d %d\n", a.dimensione, a.capacita);
    }
    for (int i = 0; i < a.dimensione; i++) {
        printf(i ? " %d" : "%d", a.dati[i]);
    }
    printf("\n");
    free(a.dati);
    return 0;
}
```

```uscita
1 1
2 2
3 4
4 4
5 8
10 20 30 40 50
```
