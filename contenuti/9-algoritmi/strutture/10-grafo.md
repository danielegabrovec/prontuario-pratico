---
argomento: grafo
titolo: Grafi
intro: Nodi e archi. La lista di adiacenza tiene per ogni nodo l’elenco dei vicini ed è la scelta normale; la matrice serve per grafi piccoli e fitti.
---

## Rappresentare un grafo in JavaScript {#sd-grafo-js}
sintassi: Map<nodo, nodi vicini[]> · grafo.get(a).push(b)
cosa: Una `Map` da nodo all’array dei vicini è una lista di adiacenza: aggiungere un arco costa O(1), elencare i vicini costa O(grado).
cerca: grafo adiacenza vicini archi nodi graph Map array non orientato
concetto: struttura.grafo-adiacenza
livello: base
vedi: strutture.sd-grafo-impl

Per un grafo non orientato ogni arco va scritto due volte: da `a` verso `b` e da `b` verso `a`.

```js
const grafo = new Map([[0, []], [1, []], [2, []], [3, []], [4, []]])
for (const [a, b] of [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]]) {
  grafo.get(a).push(b)
  grafo.get(b).push(a)
}
console.log(grafo.get(3), grafo.get(3).length)
```

```uscita
[ 1, 2, 4 ] 3
```

## Rappresentare un grafo in Python {#sd-grafo-python}
sintassi: defaultdict(list) · grafo[a].append(b)
cosa: Un `defaultdict(list)` è una lista di adiacenza: leggere un nodo nuovo crea da solo la lista dei vicini, vuota.
cerca: grafo adiacenza vicini archi nodi graph defaultdict dict non orientato
concetto: struttura.grafo-adiacenza
livello: base
vedi: py.dizionario-defaultdict, strutture.sd-grafo-impl

```python
from collections import defaultdict

grafo = defaultdict(list)
for a, b in [(0, 1), (0, 2), (1, 3), (2, 3), (3, 4)]:
    grafo[a].append(b)
    grafo[b].append(a)
print(grafo[3], len(grafo[3]))
```

```uscita
[1, 2, 4] 3
```

## Rappresentare un grafo in Java {#sd-grafo-java}
sintassi: Map<Integer, List<Integer>> grafo = new HashMap<>(); computeIfAbsent(a, k -> new ArrayList<>()).add(b)
cosa: `computeIfAbsent` crea la lista dei vicini al primo arco di un nodo e la restituisce: la lista di adiacenza si costruisce senza controlli.
cerca: grafo adiacenza vicini archi HashMap computeIfAbsent List graph
concetto: struttura.grafo-adiacenza
livello: medio
vedi: strutture.sd-grafo-impl

```java
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;

var grafo = new HashMap<Integer, List<Integer>>();
int[][] archi = {{0, 1}, {0, 2}, {1, 3}, {2, 3}, {3, 4}};
for (int[] arco : archi) {
    grafo.computeIfAbsent(arco[0], k -> new ArrayList<>()).add(arco[1]);
    grafo.computeIfAbsent(arco[1], k -> new ArrayList<>()).add(arco[0]);
}
System.out.println(grafo.get(3) + " " + grafo.get(3).size());
```

```uscita
[1, 2, 4] 3
```

## Rappresentare un grafo in C++ {#sd-grafo-cpp}
sintassi: std::vector<std::vector<int>> grafo(n); grafo[a].push_back(b)
cosa: Con i nodi numerati da 0, un `vector` di `vector` è la lista di adiacenza più comune: l’indice è il nodo, il vettore interno sono i vicini.
cerca: vector adiacenza vicini archi nodi graph push_back numerati
concetto: struttura.grafo-adiacenza
livello: base
vedi: strutture.sd-grafo-impl

```cpp
#include <iostream>
#include <utility>
#include <vector>

std::vector<std::vector<int>> grafo(5);
for (auto [a, b] : std::vector<std::pair<int, int>>{{0, 1}, {0, 2}, {1, 3}, {2, 3}, {3, 4}}) {
    grafo[a].push_back(b);
    grafo[b].push_back(a);
}
for (int v : grafo[3]) std::cout << v << ' ';
std::cout << grafo[3].size() << '\n';
```

```uscita
1 2 4 3
```

## Rappresentare un grafo in Rust {#sd-grafo-rust}
sintassi: let mut grafo: Vec<Vec<usize>> = vec![Vec::new(); n]; grafo[a].push(b)
cosa: Con i nodi numerati da 0, un `Vec<Vec<usize>>` è la lista di adiacenza: l’indice esterno è il nodo, il vettore interno sono i vicini.
cerca: Vec adiacenza vicini archi nodi graph usize push numerati
concetto: struttura.grafo-adiacenza
livello: base
vedi: strutture.sd-grafo-impl

```rust
let mut grafo: Vec<Vec<usize>> = vec![Vec::new(); 5];
for (a, b) in [(0, 1), (0, 2), (1, 3), (2, 3), (3, 4)] {
    grafo[a].push(b);
    grafo[b].push(a);
}
println!("{:?} {}", grafo[3], grafo[3].len());
```

```uscita
[1, 2, 4] 3
```

## Rappresentare un grafo in Go {#sd-grafo-go}
sintassi: grafo := map[int][]int{} · grafo[a] = append(grafo[a], b)
cosa: Una `map[int][]int` è la lista di adiacenza: leggere un nodo assente dà uno slice vuoto, quindi `append` funziona subito.
cerca: map slice adiacenza vicini archi nodi graph append
concetto: struttura.grafo-adiacenza
livello: base
vedi: strutture.sd-grafo-impl

```go
import "fmt"

grafo := make(map[int][]int)
for _, arco := range [][2]int{{0, 1}, {0, 2}, {1, 3}, {2, 3}, {3, 4}} {
	grafo[arco[0]] = append(grafo[arco[0]], arco[1])
	grafo[arco[1]] = append(grafo[arco[1]], arco[0])
}
fmt.Println(grafo[3], len(grafo[3]))
```

```uscita
[1 2 4] 3
```

## Rappresentare un grafo con una matrice in C {#sd-grafo-matrice-c}
sintassi: int matrice[n][n]; matrice[a][b] = 1
cosa: La matrice di adiacenza dice in O(1) se esiste un arco, ma occupa n² posti e scorrere i vicini costa O(n).
cerca: matrice adiacenza array bidimensionale archi nodi graph denso
livello: medio
vedi: strutture.sd-grafo-impl

```c
#include <stdio.h>

int matrice[5][5] = {0};
int archi[][2] = {{0, 1}, {0, 2}, {1, 3}, {2, 3}, {3, 4}};
for (int i = 0; i < 5; i++) {
    matrice[archi[i][0]][archi[i][1]] = 1;
    matrice[archi[i][1]][archi[i][0]] = 1;
}
int grado = 0;
for (int v = 0; v < 5; v++) {
    if (matrice[3][v]) { printf("%d ", v); grado++; }
}
printf("%d\n", grado);
```

```uscita
1 2 4 3
```

## Costruire un grafo con liste di adiacenza {#sd-grafo-impl}
tipo: algoritmo
cosa: Un array di liste di vicini: aggiungere un arco costa O(1), leggere i vicini di un nodo costa O(grado).
tempo: aggiungi arco O(1), vicini O(grado), verifica arco O(grado)
spazio: O(n + m)
cerca: graph adjacency list grafo non orientato nodi archi vicini grado
livello: base
vedi: strutture.sd-grafo-js, strutture.sd-grafo-matrice-c

### Passi

1. Crea una lista vuota di vicini per ognuno degli n nodi.
2. Per aggiungere un arco tra `a` e `b`, metti `b` tra i vicini di `a` e `a` tra i vicini di `b`.
3. I vicini di un nodo sono la sua lista; il grado è la lunghezza della lista.
4. Per un grafo orientato serve solo il primo inserimento, quello da `a` verso `b`.

```js
class Grafo {
  constructor(n) {
    this.vicini = Array.from({ length: n }, () => [])
  }

  aggiungiArco(a, b) {
    this.vicini[a].push(b)
    this.vicini[b].push(a)
  }

  grado(v) {
    return this.vicini[v].length
  }
}

const grafo = new Grafo(5)
for (const [a, b] of [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]]) grafo.aggiungiArco(a, b)
for (let v = 0; v < 5; v++) console.log(`${v}: ${grafo.vicini[v].join(' ')}`)
console.log('grado di 3:', grafo.grado(3))
```

```python
class Grafo:
    def __init__(self, n):
        self.vicini = [[] for _ in range(n)]

    def aggiungi_arco(self, a, b):
        self.vicini[a].append(b)
        self.vicini[b].append(a)

    def grado(self, v):
        return len(self.vicini[v])


grafo = Grafo(5)
for a, b in [(0, 1), (0, 2), (1, 3), (2, 3), (3, 4)]:
    grafo.aggiungi_arco(a, b)
for v in range(5):
    print(f"{v}: {' '.join(map(str, grafo.vicini[v]))}")
print('grado di 3:', grafo.grado(3))
```

```c
#include <stdio.h>

#define MAX 8

typedef struct {
    int vicini[MAX][MAX];
    int grado[MAX];
    int n;
} Grafo;

void aggiungi_arco(Grafo *g, int a, int b) {
    g->vicini[a][g->grado[a]++] = b;
    g->vicini[b][g->grado[b]++] = a;
}

int main(void) {
    Grafo g = { .n = 5 };
    int archi[][2] = { {0, 1}, {0, 2}, {1, 3}, {2, 3}, {3, 4} };
    for (int i = 0; i < 5; i++) aggiungi_arco(&g, archi[i][0], archi[i][1]);
    for (int v = 0; v < g.n; v++) {
        printf("%d:", v);
        for (int k = 0; k < g.grado[v]; k++) printf(" %d", g.vicini[v][k]);
        printf("\n");
    }
    printf("grado di 3: %d\n", g.grado[3]);
    return 0;
}
```

```uscita
0: 1 2
1: 0 3
2: 0 3
3: 1 2 4
4: 3
grado di 3: 3
```

## Visitare un grafo in ampiezza {#sd-grafo-bfs}
tipo: algoritmo
cosa: Parte da un nodo e visita prima i vicini, poi i vicini dei vicini, usando una coda; dà anche il numero minimo di archi verso ogni nodo.
tempo: O(n + m)
spazio: O(n)
cerca: BFS breadth-first ampiezza cammino minimo distanza coda visita grafo
livello: medio
vedi: strutture.sd-grafo-impl, strutture.sd-coda-circolare

### Passi

1. Segna la distanza di ogni nodo come -1 (non visto) e quella di partenza come 0.
2. Metti il nodo di partenza in una coda.
3. Togli un nodo dalla testa e aggiungilo all’ordine di visita.
4. Per ogni suo vicino non visto, imposta la distanza a quella del nodo più 1 e accodalo.
5. Ripeti finché la coda è vuota.

```js
function bfs(grafo, partenza) {
  const distanza = new Array(grafo.length).fill(-1)
  const ordine = []
  const coda = [partenza]
  distanza[partenza] = 0
  for (let i = 0; i < coda.length; i++) {
    const v = coda[i]
    ordine.push(v)
    for (const w of grafo[v]) {
      if (distanza[w] === -1) {
        distanza[w] = distanza[v] + 1
        coda.push(w)
      }
    }
  }
  return { ordine, distanza }
}

const grafo = [[1, 2], [0, 3], [0, 3], [1, 2, 4], [3]]
const { ordine, distanza } = bfs(grafo, 0)
console.log(ordine.join(' '))
console.log(distanza.join(' '))
```

```python
from collections import deque


def bfs(grafo, partenza):
    distanza = [-1] * len(grafo)
    ordine = []
    coda = deque([partenza])
    distanza[partenza] = 0
    while coda:
        v = coda.popleft()
        ordine.append(v)
        for w in grafo[v]:
            if distanza[w] == -1:
                distanza[w] = distanza[v] + 1
                coda.append(w)
    return ordine, distanza


grafo = [[1, 2], [0, 3], [0, 3], [1, 2, 4], [3]]
ordine, distanza = bfs(grafo, 0)
print(' '.join(map(str, ordine)))
print(' '.join(map(str, distanza)))
```

```c
#include <stdio.h>

#define N 5

int main(void) {
    int vicini[N][3] = { {1, 2}, {0, 3}, {0, 3}, {1, 2, 4}, {3} };
    int grado[N] = { 2, 2, 2, 3, 1 };
    int distanza[N] = { -1, -1, -1, -1, -1 };
    int coda[N];
    int testa = 0, fine = 0;

    coda[fine++] = 0;
    distanza[0] = 0;
    while (testa < fine) {
        int v = coda[testa++];
        for (int k = 0; k < grado[v]; k++) {
            int w = vicini[v][k];
            if (distanza[w] == -1) {
                distanza[w] = distanza[v] + 1;
                coda[fine++] = w;
            }
        }
    }
    for (int i = 0; i < fine; i++) printf(i < fine - 1 ? "%d " : "%d\n", coda[i]);
    for (int v = 0; v < N; v++) printf(v < N - 1 ? "%d " : "%d\n", distanza[v]);
    return 0;
}
```

```uscita
0 1 2 3 4
0 1 1 2 3
```

## Visitare un grafo in profondità {#sd-grafo-dfs}
tipo: algoritmo
cosa: Da un nodo va il più lontano possibile lungo un cammino prima di tornare indietro; la ricorsione fa da pila.
tempo: O(n + m)
spazio: O(n)
cerca: DFS depth-first profondità ricorsione backtracking visita grafo visitati
livello: medio
vedi: strutture.sd-grafo-impl, strutture.sd-pila-impl

### Passi

1. Tieni un elenco dei nodi già visitati.
2. Visita un nodo: segnalo come visitato e aggiungilo all’ordine.
3. Per ogni suo vicino non ancora visitato, visita quel vicino con lo stesso procedimento.
4. Quando i vicini sono finiti, la funzione ritorna e si riprende dal nodo precedente.

```js
function dfs(grafo, v, visitati = new Set(), ordine = []) {
  visitati.add(v)
  ordine.push(v)
  for (const w of grafo[v]) {
    if (!visitati.has(w)) dfs(grafo, w, visitati, ordine)
  }
  return ordine
}

const grafo = [[1, 2], [0, 3], [0, 3], [1, 2, 4], [3]]
console.log(dfs(grafo, 0).join(' '))
```

```python
def dfs(grafo, v, visitati=None, ordine=None):
    visitati = set() if visitati is None else visitati
    ordine = [] if ordine is None else ordine
    visitati.add(v)
    ordine.append(v)
    for w in grafo[v]:
        if w not in visitati:
            dfs(grafo, w, visitati, ordine)
    return ordine


grafo = [[1, 2], [0, 3], [0, 3], [1, 2, 4], [3]]
print(' '.join(map(str, dfs(grafo, 0))))
```

```c
#include <stdio.h>

#define N 5

int vicini[N][3] = { {1, 2}, {0, 3}, {0, 3}, {1, 2, 4}, {3} };
int grado[N] = { 2, 2, 2, 3, 1 };
int visitato[N];
int ordine[N];
int quanti = 0;

void dfs(int v) {
    visitato[v] = 1;
    ordine[quanti++] = v;
    for (int k = 0; k < grado[v]; k++) {
        if (!visitato[vicini[v][k]]) dfs(vicini[v][k]);
    }
}

int main(void) {
    dfs(0);
    for (int i = 0; i < quanti; i++) printf(i < quanti - 1 ? "%d " : "%d\n", ordine[i]);
    return 0;
}
```

```uscita
0 1 3 2 4
```
