---
argomento: grafi
titolo: Grafi
intro: Nodi e archi: come rappresentarli, visitarli in ampiezza e in profondità, trovare i cammini minimi e gli alberi di copertura.
---

## Rappresentare un grafo: lista e matrice {#grafo-rappresentazioni}
tipo: algoritmo
cosa: Dall’elenco degli archi costruisce le due rappresentazioni classiche: la lista di adiacenza (poca memoria) e la matrice (controllo di un arco in O(1)).
tempo: O(V + E) per la lista, O(V²) per la matrice
spazio: O(V + E) per la lista, O(V²) per la matrice
cerca: grafo adjacency list matrix liste di adiacenza matrice archi nodi non orientato
livello: base
vedi: algoritmi.grafo-bfs, algoritmi.grafo-dfs

Con V nodi ed E archi. Per i grafi con pochi archi rispetto ai nodi (la maggior parte) usa la lista.

### Passi

1. Numera i nodi da 0 a n - 1.
2. Per la lista: crea n elenchi vuoti; per ogni arco (a, b) aggiungi b all’elenco di a e a quello di b.
3. Per la matrice: crea una tabella n × n di zeri; per ogni arco metti 1 in (a, b) e in (b, a).
4. In un grafo orientato aggiungi solo il verso a → b.

```js
const n = 5
const archi = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]]

const lista = Array.from({ length: n }, () => [])
const matrice = Array.from({ length: n }, () => new Array(n).fill(0))
for (const [a, b] of archi) {
  lista[a].push(b)
  lista[b].push(a)
  matrice[a][b] = 1
  matrice[b][a] = 1
}

lista.forEach((vicini, nodo) => console.log(`${nodo}: ${vicini.join(' ')}`))
for (const riga of matrice) console.log(riga.join(' '))
```

```python
n = 5
archi = [(0, 1), (0, 2), (1, 3), (2, 3), (3, 4)]

lista = [[] for _ in range(n)]
matrice = [[0] * n for _ in range(n)]
for a, b in archi:
    lista[a].append(b)
    lista[b].append(a)
    matrice[a][b] = matrice[b][a] = 1

for nodo, vicini in enumerate(lista):
    print(f'{nodo}:', *vicini)
for riga in matrice:
    print(*riga)
```

```c
#include <stdio.h>

#define N 5

int main(void) {
    int archi[][2] = {{0, 1}, {0, 2}, {1, 3}, {2, 3}, {3, 4}};
    int numero_archi = sizeof archi / sizeof archi[0];
    int matrice[N][N] = {0};
    int lista[N][N], gradi[N] = {0};
    for (int k = 0; k < numero_archi; k++) {
        int a = archi[k][0], b = archi[k][1];
        matrice[a][b] = matrice[b][a] = 1;
        lista[a][gradi[a]++] = b;
        lista[b][gradi[b]++] = a;
    }
    for (int i = 0; i < N; i++) {
        printf("%d:", i);
        for (int j = 0; j < gradi[i]; j++) printf(" %d", lista[i][j]);
        printf("\n");
    }
    for (int i = 0; i < N; i++) {
        for (int j = 0; j < N; j++) printf("%s%d", j ? " " : "", matrice[i][j]);
        printf("\n");
    }
}
```

```uscita
0: 1 2
1: 0 3
2: 0 3
3: 1 2 4
4: 3
0 1 1 0 0
1 0 0 1 0
1 0 0 1 0
0 1 1 0 1
0 0 0 1 0
```

## Visita in ampiezza (BFS) {#grafo-bfs}
tipo: algoritmo
cosa: Visita i nodi per distanza crescente dalla partenza: prima i vicini, poi i vicini dei vicini, usando una coda.
tempo: O(V + E)
spazio: O(V)
cerca: breadth first search bfs ampiezza coda livelli visita grafo queue
livello: base
vedi: algoritmi.grafo-bfs-cammino, algoritmi.grafo-dfs, strutture.sd-grafo-bfs

Il grafo dell’esempio ha sette nodi: i nodi 0-4 formano un gruppo, 5 e 6 un altro. La visita da 0 non raggiunge 5 e 6.

### Passi

1. Segna il nodo di partenza come visitato e mettilo in coda.
2. Togli dalla coda il primo nodo e registralo nell’ordine di visita.
3. Per ogni suo vicino non ancora visitato: segnalo e mettilo in fondo alla coda.
4. Ripeti finché la coda non è vuota.

```js
function bfs(grafo, partenza) {
  const visitati = new Set([partenza])
  const coda = [partenza]
  const ordine = []
  while (coda.length > 0) {
    const nodo = coda.shift()
    ordine.push(nodo)
    for (const vicino of grafo[nodo]) {
      if (!visitati.has(vicino)) {
        visitati.add(vicino)
        coda.push(vicino)
      }
    }
  }
  return ordine
}

const grafo = [[1, 2], [0, 3], [0, 3], [1, 2, 4], [3], [6], [5]]
console.log(`[${bfs(grafo, 0).join(', ')}]`)
```

```python
from collections import deque


def bfs(grafo, partenza):
    visitati = {partenza}
    coda = deque([partenza])
    ordine = []
    while coda:
        nodo = coda.popleft()
        ordine.append(nodo)
        for vicino in grafo[nodo]:
            if vicino not in visitati:
                visitati.add(vicino)
                coda.append(vicino)
    return ordine


grafo = [[1, 2], [0, 3], [0, 3], [1, 2, 4], [3], [6], [5]]
print(bfs(grafo, 0))
```

```c
#include <stdio.h>

#define N 7

int bfs(int grafo[N][4], const int gradi[N], int partenza, int ordine[]) {
    bool visitato[N] = {false};
    int coda[N], testa = 0, fondo = 0;
    visitato[partenza] = true;
    coda[fondo++] = partenza;
    while (testa < fondo) {
        int nodo = coda[testa++];
        ordine[testa - 1] = nodo;
        for (int k = 0; k < gradi[nodo]; k++) {
            int vicino = grafo[nodo][k];
            if (!visitato[vicino]) {
                visitato[vicino] = true;
                coda[fondo++] = vicino;
            }
        }
    }
    return testa;
}

int main(void) {
    int grafo[N][4] = {{1, 2}, {0, 3}, {0, 3}, {1, 2, 4}, {3}, {6}, {5}};
    int gradi[N] = {2, 2, 2, 3, 1, 1, 1};
    int ordine[N];
    int n = bfs(grafo, gradi, 0, ordine);
    printf("[");
    for (int i = 0; i < n; i++) printf("%s%d", i ? ", " : "", ordine[i]);
    printf("]\n");
}
```

```cpp
#include <print>
#include <queue>
#include <vector>

std::vector<int> bfs(const std::vector<std::vector<int>>& grafo, int partenza) {
    std::vector<bool> visitato(grafo.size(), false);
    std::vector<int> ordine;
    std::queue<int> coda;
    visitato[partenza] = true;
    coda.push(partenza);
    while (!coda.empty()) {
        int nodo = coda.front();
        coda.pop();
        ordine.push_back(nodo);
        for (int vicino : grafo[nodo]) {
            if (!visitato[vicino]) {
                visitato[vicino] = true;
                coda.push(vicino);
            }
        }
    }
    return ordine;
}

int main() {
    std::vector<std::vector<int>> grafo{{1, 2}, {0, 3}, {0, 3}, {1, 2, 4}, {3}, {6}, {5}};
    std::println("{}", bfs(grafo, 0));
}
```

```csharp
static List<int> Bfs(int[][] grafo, int partenza)
{
    var visitato = new bool[grafo.Length];
    var coda = new Queue<int>();
    var ordine = new List<int>();
    visitato[partenza] = true;
    coda.Enqueue(partenza);
    while (coda.Count > 0)
    {
        int nodo = coda.Dequeue();
        ordine.Add(nodo);
        foreach (int vicino in grafo[nodo])
        {
            if (!visitato[vicino])
            {
                visitato[vicino] = true;
                coda.Enqueue(vicino);
            }
        }
    }
    return ordine;
}

int[][] grafo = [[1, 2], [0, 3], [0, 3], [1, 2, 4], [3], [6], [5]];
Console.WriteLine($"[{string.Join(", ", Bfs(grafo, 0))}]");
```

```java
List<Integer> bfs(int[][] grafo, int partenza) {
    boolean[] visitato = new boolean[grafo.length];
    Queue<Integer> coda = new ArrayDeque<>();
    List<Integer> ordine = new ArrayList<>();
    visitato[partenza] = true;
    coda.add(partenza);
    while (!coda.isEmpty()) {
        int nodo = coda.remove();
        ordine.add(nodo);
        for (int vicino : grafo[nodo]) {
            if (!visitato[vicino]) {
                visitato[vicino] = true;
                coda.add(vicino);
            }
        }
    }
    return ordine;
}

void main() {
    int[][] grafo = {{1, 2}, {0, 3}, {0, 3}, {1, 2, 4}, {3}, {6}, {5}};
    System.out.println(bfs(grafo, 0));
}
```

```rust
use std::collections::VecDeque;

fn bfs(grafo: &[Vec<usize>], partenza: usize) -> Vec<usize> {
    let mut visitato = vec![false; grafo.len()];
    let mut coda = VecDeque::from([partenza]);
    let mut ordine = Vec::new();
    visitato[partenza] = true;
    while let Some(nodo) = coda.pop_front() {
        ordine.push(nodo);
        for &vicino in &grafo[nodo] {
            if !visitato[vicino] {
                visitato[vicino] = true;
                coda.push_back(vicino);
            }
        }
    }
    ordine
}

fn main() {
    let grafo = vec![vec![1, 2], vec![0, 3], vec![0, 3], vec![1, 2, 4], vec![3], vec![6], vec![5]];
    println!("{:?}", bfs(&grafo, 0));
}
```

```go
package main

import (
	"fmt"
	"strings"
)

func bfs(grafo [][]int, partenza int) []int {
	visitato := make([]bool, len(grafo))
	visitato[partenza] = true
	coda := []int{partenza}
	var ordine []int
	for len(coda) > 0 {
		nodo := coda[0]
		coda = coda[1:]
		ordine = append(ordine, nodo)
		for _, vicino := range grafo[nodo] {
			if !visitato[vicino] {
				visitato[vicino] = true
				coda = append(coda, vicino)
			}
		}
	}
	return ordine
}

func main() {
	grafo := [][]int{{1, 2}, {0, 3}, {0, 3}, {1, 2, 4}, {3}, {6}, {5}}
	fmt.Println(strings.ReplaceAll(fmt.Sprint(bfs(grafo, 0)), " ", ", "))
}
```

```uscita
[0, 1, 2, 3, 4]
```

## Cammino minimo non pesato con la BFS {#grafo-bfs-cammino}
tipo: algoritmo
cosa: Durante la BFS ricorda da quale nodo sei arrivato a ciascun altro: seguendo a ritroso questi «genitori» ricostruisci il percorso con meno archi.
tempo: O(V + E)
spazio: O(V)
cerca: shortest path unweighted cammino minimo senza pesi genitori predecessori percorso labirinto
livello: medio
vedi: algoritmi.grafo-bfs, algoritmi.grafo-dijkstra

Vale solo se tutti gli archi costano uguale: con pesi diversi serve Dijkstra.

### Passi

1. Fai partire una BFS dalla partenza e, per ogni nodo scoperto, memorizza il nodo da cui è stato scoperto.
2. Fermati quando estrai l’arrivo dalla coda.
3. Se l’arrivo non è mai stato scoperto, il cammino non esiste.
4. Parti dall’arrivo e segui i genitori fino alla partenza.
5. Inverti l’elenco ottenuto.

```js
function cammino(grafo, partenza, arrivo) {
  const genitore = new Array(grafo.length).fill(-1)
  const visitati = new Set([partenza])
  const coda = [partenza]
  while (coda.length > 0) {
    const nodo = coda.shift()
    if (nodo === arrivo) break
    for (const vicino of grafo[nodo]) {
      if (!visitati.has(vicino)) {
        visitati.add(vicino)
        genitore[vicino] = nodo
        coda.push(vicino)
      }
    }
  }
  if (!visitati.has(arrivo)) return []
  const percorso = []
  for (let n = arrivo; n !== -1; n = genitore[n]) percorso.unshift(n)
  return percorso
}

const grafo = [[1, 2], [0, 3], [0, 3], [1, 2, 4], [3], [6], [5]]
console.log(`[${cammino(grafo, 0, 4).join(', ')}]`)
```

```python
from collections import deque


def cammino(grafo, partenza, arrivo):
    genitore = {partenza: None}
    coda = deque([partenza])
    while coda:
        nodo = coda.popleft()
        if nodo == arrivo:
            break
        for vicino in grafo[nodo]:
            if vicino not in genitore:
                genitore[vicino] = nodo
                coda.append(vicino)
    if arrivo not in genitore:
        return []
    percorso = []
    nodo = arrivo
    while nodo is not None:
        percorso.append(nodo)
        nodo = genitore[nodo]
    return percorso[::-1]


grafo = [[1, 2], [0, 3], [0, 3], [1, 2, 4], [3], [6], [5]]
print(cammino(grafo, 0, 4))
```

```c
#include <stdio.h>

#define N 7

int cammino(int grafo[N][4], const int gradi[N], int partenza, int arrivo, int percorso[]) {
    int genitore[N], coda[N], testa = 0, fondo = 0;
    bool visitato[N] = {false};
    for (int i = 0; i < N; i++) genitore[i] = -1;
    visitato[partenza] = true;
    coda[fondo++] = partenza;
    while (testa < fondo) {
        int nodo = coda[testa++];
        if (nodo == arrivo) break;
        for (int k = 0; k < gradi[nodo]; k++) {
            int vicino = grafo[nodo][k];
            if (!visitato[vicino]) {
                visitato[vicino] = true;
                genitore[vicino] = nodo;
                coda[fondo++] = vicino;
            }
        }
    }
    if (!visitato[arrivo]) return 0;
    int lunghezza = 0, a_ritroso[N];
    for (int n = arrivo; n != -1; n = genitore[n]) a_ritroso[lunghezza++] = n;
    for (int i = 0; i < lunghezza; i++) percorso[i] = a_ritroso[lunghezza - 1 - i];
    return lunghezza;
}

int main(void) {
    int grafo[N][4] = {{1, 2}, {0, 3}, {0, 3}, {1, 2, 4}, {3}, {6}, {5}};
    int gradi[N] = {2, 2, 2, 3, 1, 1, 1};
    int percorso[N];
    int n = cammino(grafo, gradi, 0, 4, percorso);
    printf("[");
    for (int i = 0; i < n; i++) printf("%s%d", i ? ", " : "", percorso[i]);
    printf("]\n");
}
```

```uscita
[0, 1, 3, 4]
```

## Visita in profondità (DFS) ricorsiva {#grafo-dfs}
tipo: algoritmo
cosa: Segue un cammino fino in fondo, poi torna indietro e prova le alternative: la ricorsione tiene da sola il conto dei nodi da riprendere.
tempo: O(V + E)
spazio: O(V)
cerca: depth first search dfs profondità ricorsiva visita grafo backtracking pila
livello: base
vedi: algoritmi.grafo-dfs-iterativa, algoritmi.grafo-bfs, strutture.sd-grafo-dfs

In un grafo molto profondo la ricorsione può esaurire lo stack: in quel caso usa la versione iterativa.

### Passi

1. Segna il nodo corrente come visitato e registralo.
2. Per ogni vicino non ancora visitato, richiama la funzione su quel vicino.
3. Quando i vicini sono finiti, la funzione ritorna e si torna al nodo precedente.

```js
function dfs(grafo, nodo, visitati = new Set(), ordine = []) {
  visitati.add(nodo)
  ordine.push(nodo)
  for (const vicino of grafo[nodo]) {
    if (!visitati.has(vicino)) dfs(grafo, vicino, visitati, ordine)
  }
  return ordine
}

const grafo = [[1, 2], [0, 3], [0, 3], [1, 2, 4], [3], [6], [5]]
console.log(`[${dfs(grafo, 0).join(', ')}]`)
```

```python
def dfs(grafo, nodo, visitati=None, ordine=None):
    visitati = set() if visitati is None else visitati
    ordine = [] if ordine is None else ordine
    visitati.add(nodo)
    ordine.append(nodo)
    for vicino in grafo[nodo]:
        if vicino not in visitati:
            dfs(grafo, vicino, visitati, ordine)
    return ordine


grafo = [[1, 2], [0, 3], [0, 3], [1, 2, 4], [3], [6], [5]]
print(dfs(grafo, 0))
```

```c
#include <stdio.h>

#define N 7

void dfs(int grafo[N][4], const int gradi[N], int nodo, bool visitato[], int ordine[], int *n) {
    visitato[nodo] = true;
    ordine[(*n)++] = nodo;
    for (int k = 0; k < gradi[nodo]; k++) {
        int vicino = grafo[nodo][k];
        if (!visitato[vicino]) dfs(grafo, gradi, vicino, visitato, ordine, n);
    }
}

int main(void) {
    int grafo[N][4] = {{1, 2}, {0, 3}, {0, 3}, {1, 2, 4}, {3}, {6}, {5}};
    int gradi[N] = {2, 2, 2, 3, 1, 1, 1};
    bool visitato[N] = {false};
    int ordine[N], n = 0;
    dfs(grafo, gradi, 0, visitato, ordine, &n);
    printf("[");
    for (int i = 0; i < n; i++) printf("%s%d", i ? ", " : "", ordine[i]);
    printf("]\n");
}
```

```cpp
#include <print>
#include <vector>

void dfs(const std::vector<std::vector<int>>& grafo, int nodo, std::vector<bool>& visitato, std::vector<int>& ordine) {
    visitato[nodo] = true;
    ordine.push_back(nodo);
    for (int vicino : grafo[nodo]) {
        if (!visitato[vicino]) dfs(grafo, vicino, visitato, ordine);
    }
}

int main() {
    std::vector<std::vector<int>> grafo{{1, 2}, {0, 3}, {0, 3}, {1, 2, 4}, {3}, {6}, {5}};
    std::vector<bool> visitato(grafo.size(), false);
    std::vector<int> ordine;
    dfs(grafo, 0, visitato, ordine);
    std::println("{}", ordine);
}
```

```csharp
static void Dfs(int[][] grafo, int nodo, bool[] visitato, List<int> ordine)
{
    visitato[nodo] = true;
    ordine.Add(nodo);
    foreach (int vicino in grafo[nodo])
    {
        if (!visitato[vicino]) Dfs(grafo, vicino, visitato, ordine);
    }
}

int[][] grafo = [[1, 2], [0, 3], [0, 3], [1, 2, 4], [3], [6], [5]];
var ordine = new List<int>();
Dfs(grafo, 0, new bool[grafo.Length], ordine);
Console.WriteLine($"[{string.Join(", ", ordine)}]");
```

```java
void dfs(int[][] grafo, int nodo, boolean[] visitato, List<Integer> ordine) {
    visitato[nodo] = true;
    ordine.add(nodo);
    for (int vicino : grafo[nodo]) {
        if (!visitato[vicino]) dfs(grafo, vicino, visitato, ordine);
    }
}

void main() {
    int[][] grafo = {{1, 2}, {0, 3}, {0, 3}, {1, 2, 4}, {3}, {6}, {5}};
    List<Integer> ordine = new ArrayList<>();
    dfs(grafo, 0, new boolean[grafo.length], ordine);
    System.out.println(ordine);
}
```

```rust
fn dfs(grafo: &[Vec<usize>], nodo: usize, visitato: &mut [bool], ordine: &mut Vec<usize>) {
    visitato[nodo] = true;
    ordine.push(nodo);
    for &vicino in &grafo[nodo] {
        if !visitato[vicino] {
            dfs(grafo, vicino, visitato, ordine);
        }
    }
}

fn main() {
    let grafo = vec![vec![1, 2], vec![0, 3], vec![0, 3], vec![1, 2, 4], vec![3], vec![6], vec![5]];
    let mut visitato = vec![false; grafo.len()];
    let mut ordine = Vec::new();
    dfs(&grafo, 0, &mut visitato, &mut ordine);
    println!("{:?}", ordine);
}
```

```go
package main

import (
	"fmt"
	"strings"
)

func dfs(grafo [][]int, nodo int, visitato []bool, ordine *[]int) {
	visitato[nodo] = true
	*ordine = append(*ordine, nodo)
	for _, vicino := range grafo[nodo] {
		if !visitato[vicino] {
			dfs(grafo, vicino, visitato, ordine)
		}
	}
}

func main() {
	grafo := [][]int{{1, 2}, {0, 3}, {0, 3}, {1, 2, 4}, {3}, {6}, {5}}
	visitato := make([]bool, len(grafo))
	var ordine []int
	dfs(grafo, 0, visitato, &ordine)
	fmt.Println(strings.ReplaceAll(fmt.Sprint(ordine), " ", ", "))
}
```

```uscita
[0, 1, 3, 2, 4]
```

## Visita in profondità (DFS) iterativa {#grafo-dfs-iterativa}
tipo: algoritmo
cosa: La DFS con una pila esplicita al posto della ricorsione: nessun rischio di esaurire lo stack, e lo stesso ordine di visita.
tempo: O(V + E)
spazio: O(V + E)
cerca: dfs iterativa pila stack esplicita senza ricorsione visita profondità
livello: medio
vedi: algoritmi.grafo-dfs, algoritmi.grafo-bfs

Per avere lo stesso ordine della versione ricorsiva i vicini vanno messi sulla pila al contrario, e la visita si controlla quando il nodo esce dalla pila.

### Passi

1. Metti la partenza sulla pila.
2. Togli il nodo in cima: se è già visitato, saltalo.
3. Segnalo come visitato e registralo.
4. Metti sulla pila i suoi vicini, dall’ultimo al primo.
5. Ripeti finché la pila non è vuota.

```js
function dfsIterativa(grafo, partenza) {
  const visitati = new Set()
  const pila = [partenza]
  const ordine = []
  while (pila.length > 0) {
    const nodo = pila.pop()
    if (visitati.has(nodo)) continue
    visitati.add(nodo)
    ordine.push(nodo)
    for (const vicino of [...grafo[nodo]].reverse()) pila.push(vicino)
  }
  return ordine
}

const grafo = [[1, 2], [0, 3], [0, 3], [1, 2, 4], [3], [6], [5]]
console.log(`[${dfsIterativa(grafo, 0).join(', ')}]`)
```

```python
def dfs_iterativa(grafo, partenza):
    visitati = set()
    pila = [partenza]
    ordine = []
    while pila:
        nodo = pila.pop()
        if nodo in visitati:
            continue
        visitati.add(nodo)
        ordine.append(nodo)
        pila.extend(reversed(grafo[nodo]))
    return ordine


grafo = [[1, 2], [0, 3], [0, 3], [1, 2, 4], [3], [6], [5]]
print(dfs_iterativa(grafo, 0))
```

```c
#include <stdio.h>

#define N 7

int dfs_iterativa(int grafo[N][4], const int gradi[N], int partenza, int ordine[]) {
    bool visitato[N] = {false};
    int pila[32], cima = 0, n = 0;
    pila[cima++] = partenza;
    while (cima > 0) {
        int nodo = pila[--cima];
        if (visitato[nodo]) continue;
        visitato[nodo] = true;
        ordine[n++] = nodo;
        for (int k = gradi[nodo] - 1; k >= 0; k--) pila[cima++] = grafo[nodo][k];
    }
    return n;
}

int main(void) {
    int grafo[N][4] = {{1, 2}, {0, 3}, {0, 3}, {1, 2, 4}, {3}, {6}, {5}};
    int gradi[N] = {2, 2, 2, 3, 1, 1, 1};
    int ordine[N];
    int n = dfs_iterativa(grafo, gradi, 0, ordine);
    printf("[");
    for (int i = 0; i < n; i++) printf("%s%d", i ? ", " : "", ordine[i]);
    printf("]\n");
}
```

```uscita
[0, 1, 3, 2, 4]
```

## Cammini minimi con Dijkstra {#grafo-dijkstra}
tipo: algoritmo
cosa: Calcola la distanza minima da un nodo a tutti gli altri in un grafo con pesi non negativi, estraendo sempre il nodo più vicino da una coda con priorità.
tempo: O((V + E) log V)
spazio: O(V)
cerca: dijkstra shortest path cammino minimo pesi coda con priorità heap distanza minima
livello: medio
vedi: algoritmi.grafo-bfs-cammino, algoritmi.grafo-bellman-ford

Non funziona con archi di peso negativo: in quel caso usa Bellman-Ford. Il grafo dell’esempio ha sei nodi e archi non orientati (ogni arco compare in entrambi i nodi).

### Passi

1. Metti distanza infinita a tutti i nodi e 0 alla partenza; inserisci (0, partenza) nella coda.
2. Estrai dalla coda la voce con il costo più basso.
3. Se il costo è maggiore della distanza già nota, la voce è vecchia: scartala.
4. Per ogni arco uscente, se passare da qui accorcia la distanza del vicino, aggiornala e inserisci il vicino in coda.
5. Ripeti finché la coda è vuota: le distanze sono quelle minime.

```js
class Coda {
  constructor() {
    this.voci = []
  }

  get vuota() {
    return this.voci.length === 0
  }

  inserisci(costo, nodo) {
    const v = this.voci
    v.push([costo, nodo])
    let i = v.length - 1
    while (i > 0 && v[(i - 1) >> 1][0] > v[i][0]) {
      ;[v[(i - 1) >> 1], v[i]] = [v[i], v[(i - 1) >> 1]]
      i = (i - 1) >> 1
    }
  }

  estrai() {
    const v = this.voci
    const primo = v[0]
    const ultimo = v.pop()
    if (v.length > 0) {
      v[0] = ultimo
      let i = 0
      while (true) {
        let m = i
        for (const f of [2 * i + 1, 2 * i + 2]) if (f < v.length && v[f][0] < v[m][0]) m = f
        if (m === i) break
        ;[v[m], v[i]] = [v[i], v[m]]
        i = m
      }
    }
    return primo
  }
}

function dijkstra(grafo, partenza) {
  const distanza = new Array(grafo.length).fill(Infinity)
  distanza[partenza] = 0
  const coda = new Coda()
  coda.inserisci(0, partenza)
  while (!coda.vuota) {
    const [costo, nodo] = coda.estrai()
    if (costo > distanza[nodo]) continue
    for (const [vicino, peso] of grafo[nodo]) {
      if (costo + peso < distanza[vicino]) {
        distanza[vicino] = costo + peso
        coda.inserisci(distanza[vicino], vicino)
      }
    }
  }
  return distanza
}

const grafo = [
  [[1, 7], [2, 9], [5, 14]],
  [[0, 7], [2, 10], [3, 15]],
  [[0, 9], [1, 10], [3, 11], [5, 2]],
  [[1, 15], [2, 11], [4, 6]],
  [[3, 6], [5, 9]],
  [[0, 14], [2, 2], [4, 9]],
]
console.log(`[${dijkstra(grafo, 0).join(', ')}]`)
```

```python
import heapq


def dijkstra(grafo, partenza):
    distanza = [float('inf')] * len(grafo)
    distanza[partenza] = 0
    coda = [(0, partenza)]
    while coda:
        costo, nodo = heapq.heappop(coda)
        if costo > distanza[nodo]:
            continue
        for vicino, peso in grafo[nodo]:
            if costo + peso < distanza[vicino]:
                distanza[vicino] = costo + peso
                heapq.heappush(coda, (distanza[vicino], vicino))
    return distanza


grafo = [
    [(1, 7), (2, 9), (5, 14)],
    [(0, 7), (2, 10), (3, 15)],
    [(0, 9), (1, 10), (3, 11), (5, 2)],
    [(1, 15), (2, 11), (4, 6)],
    [(3, 6), (5, 9)],
    [(0, 14), (2, 2), (4, 9)],
]
print(dijkstra(grafo, 0))
```

```c
#include <stdio.h>

#define N 6
#define INF 1000000

typedef struct {
    int costo, nodo;
} Voce;

Voce heap[64];
int dimensione = 0;

void inserisci(Voce v) {
    int i = dimensione++;
    while (i > 0 && heap[(i - 1) / 2].costo > v.costo) {
        heap[i] = heap[(i - 1) / 2];
        i = (i - 1) / 2;
    }
    heap[i] = v;
}

Voce estrai(void) {
    Voce primo = heap[0], ultimo = heap[--dimensione];
    int i = 0;
    while (2 * i + 1 < dimensione) {
        int f = 2 * i + 1;
        if (f + 1 < dimensione && heap[f + 1].costo < heap[f].costo) f++;
        if (heap[f].costo >= ultimo.costo) break;
        heap[i] = heap[f];
        i = f;
    }
    heap[i] = ultimo;
    return primo;
}

void dijkstra(int peso[N][N], int partenza, int distanza[]) {
    for (int i = 0; i < N; i++) distanza[i] = INF;
    distanza[partenza] = 0;
    inserisci((Voce){0, partenza});
    while (dimensione > 0) {
        Voce v = estrai();
        if (v.costo > distanza[v.nodo]) continue;
        for (int vicino = 0; vicino < N; vicino++) {
            if (peso[v.nodo][vicino] > 0 && v.costo + peso[v.nodo][vicino] < distanza[vicino]) {
                distanza[vicino] = v.costo + peso[v.nodo][vicino];
                inserisci((Voce){distanza[vicino], vicino});
            }
        }
    }
}

int main(void) {
    int archi[][3] = {{0, 1, 7}, {0, 2, 9}, {0, 5, 14}, {1, 2, 10}, {1, 3, 15}, {2, 3, 11}, {2, 5, 2}, {3, 4, 6}, {4, 5, 9}};
    int peso[N][N] = {0}, distanza[N];
    for (int k = 0; k < 9; k++) peso[archi[k][0]][archi[k][1]] = peso[archi[k][1]][archi[k][0]] = archi[k][2];
    dijkstra(peso, 0, distanza);
    printf("[");
    for (int i = 0; i < N; i++) printf("%s%d", i ? ", " : "", distanza[i]);
    printf("]\n");
}
```

```cpp
#include <functional>
#include <limits>
#include <print>
#include <queue>
#include <utility>
#include <vector>

using Coppia = std::pair<int, int>;

std::vector<int> dijkstra(const std::vector<std::vector<Coppia>>& grafo, int partenza) {
    std::vector<int> distanza(grafo.size(), std::numeric_limits<int>::max());
    std::priority_queue<Coppia, std::vector<Coppia>, std::greater<>> coda;  // (costo, nodo)
    distanza[partenza] = 0;
    coda.push({0, partenza});
    while (!coda.empty()) {
        auto [costo, nodo] = coda.top();
        coda.pop();
        if (costo > distanza[nodo]) continue;
        for (auto [vicino, peso] : grafo[nodo]) {
            if (costo + peso < distanza[vicino]) {
                distanza[vicino] = costo + peso;
                coda.push({distanza[vicino], vicino});
            }
        }
    }
    return distanza;
}

int main() {
    std::vector<std::vector<Coppia>> grafo{
        {{1, 7}, {2, 9}, {5, 14}},
        {{0, 7}, {2, 10}, {3, 15}},
        {{0, 9}, {1, 10}, {3, 11}, {5, 2}},
        {{1, 15}, {2, 11}, {4, 6}},
        {{3, 6}, {5, 9}},
        {{0, 14}, {2, 2}, {4, 9}},
    };
    std::println("{}", dijkstra(grafo, 0));
}
```

```csharp
static int[] Dijkstra((int Vicino, int Peso)[][] grafo, int partenza)
{
    var distanza = new int[grafo.Length];
    Array.Fill(distanza, int.MaxValue);
    distanza[partenza] = 0;
    var coda = new PriorityQueue<int, int>();
    coda.Enqueue(partenza, 0);
    while (coda.TryDequeue(out int nodo, out int costo))
    {
        if (costo > distanza[nodo]) continue;
        foreach (var (vicino, peso) in grafo[nodo])
        {
            if (costo + peso < distanza[vicino])
            {
                distanza[vicino] = costo + peso;
                coda.Enqueue(vicino, distanza[vicino]);
            }
        }
    }
    return distanza;
}

(int Vicino, int Peso)[][] grafo =
[
    [(1, 7), (2, 9), (5, 14)],
    [(0, 7), (2, 10), (3, 15)],
    [(0, 9), (1, 10), (3, 11), (5, 2)],
    [(1, 15), (2, 11), (4, 6)],
    [(3, 6), (5, 9)],
    [(0, 14), (2, 2), (4, 9)],
];
Console.WriteLine($"[{string.Join(", ", Dijkstra(grafo, 0))}]");
```

```java
int[] dijkstra(int[][][] grafo, int partenza) {
    int[] distanza = new int[grafo.length];
    Arrays.fill(distanza, Integer.MAX_VALUE);
    distanza[partenza] = 0;
    var coda = new PriorityQueue<int[]>(Comparator.comparingInt(v -> v[0]));
    coda.add(new int[] {0, partenza});
    while (!coda.isEmpty()) {
        int[] voce = coda.poll();
        int costo = voce[0], nodo = voce[1];
        if (costo > distanza[nodo]) continue;
        for (int[] arco : grafo[nodo]) {
            int nuovo = costo + arco[1];
            if (nuovo < distanza[arco[0]]) {
                distanza[arco[0]] = nuovo;
                coda.add(new int[] {nuovo, arco[0]});
            }
        }
    }
    return distanza;
}

void main() {
    int[][][] grafo = {
        {{1, 7}, {2, 9}, {5, 14}},
        {{0, 7}, {2, 10}, {3, 15}},
        {{0, 9}, {1, 10}, {3, 11}, {5, 2}},
        {{1, 15}, {2, 11}, {4, 6}},
        {{3, 6}, {5, 9}},
        {{0, 14}, {2, 2}, {4, 9}},
    };
    System.out.println(Arrays.toString(dijkstra(grafo, 0)));
}
```

```rust
use std::cmp::Reverse;
use std::collections::BinaryHeap;

fn dijkstra(grafo: &[Vec<(usize, i32)>], partenza: usize) -> Vec<i32> {
    let mut distanza = vec![i32::MAX; grafo.len()];
    let mut coda = BinaryHeap::new();
    distanza[partenza] = 0;
    coda.push(Reverse((0, partenza)));
    while let Some(Reverse((costo, nodo))) = coda.pop() {
        if costo > distanza[nodo] {
            continue;
        }
        for &(vicino, peso) in &grafo[nodo] {
            if costo + peso < distanza[vicino] {
                distanza[vicino] = costo + peso;
                coda.push(Reverse((distanza[vicino], vicino)));
            }
        }
    }
    distanza
}

fn main() {
    let grafo = vec![
        vec![(1, 7), (2, 9), (5, 14)],
        vec![(0, 7), (2, 10), (3, 15)],
        vec![(0, 9), (1, 10), (3, 11), (5, 2)],
        vec![(1, 15), (2, 11), (4, 6)],
        vec![(3, 6), (5, 9)],
        vec![(0, 14), (2, 2), (4, 9)],
    ];
    println!("{:?}", dijkstra(&grafo, 0));
}
```

```go
package main

import (
	"container/heap"
	"fmt"
	"math"
	"strings"
)

type voce struct{ costo, nodo int }
type coda []voce

func (c coda) Len() int           { return len(c) }
func (c coda) Less(i, j int) bool { return c[i].costo < c[j].costo }
func (c coda) Swap(i, j int)      { c[i], c[j] = c[j], c[i] }
func (c *coda) Push(x any)        { *c = append(*c, x.(voce)) }
func (c *coda) Pop() any {
	vecchia := *c
	ultima := vecchia[len(vecchia)-1]
	*c = vecchia[:len(vecchia)-1]
	return ultima
}

type arco struct{ vicino, peso int }

func dijkstra(grafo [][]arco, partenza int) []int {
	distanza := make([]int, len(grafo))
	for i := range distanza {
		distanza[i] = math.MaxInt
	}
	distanza[partenza] = 0
	c := &coda{{0, partenza}}
	for c.Len() > 0 {
		v := heap.Pop(c).(voce)
		if v.costo > distanza[v.nodo] {
			continue
		}
		for _, a := range grafo[v.nodo] {
			if v.costo+a.peso < distanza[a.vicino] {
				distanza[a.vicino] = v.costo + a.peso
				heap.Push(c, voce{distanza[a.vicino], a.vicino})
			}
		}
	}
	return distanza
}

func main() {
	grafo := [][]arco{
		{{1, 7}, {2, 9}, {5, 14}},
		{{0, 7}, {2, 10}, {3, 15}},
		{{0, 9}, {1, 10}, {3, 11}, {5, 2}},
		{{1, 15}, {2, 11}, {4, 6}},
		{{3, 6}, {5, 9}},
		{{0, 14}, {2, 2}, {4, 9}},
	}
	fmt.Println(strings.ReplaceAll(fmt.Sprint(dijkstra(grafo, 0)), " ", ", "))
}
```

```uscita
[0, 7, 9, 20, 20, 11]
```

## Ordinamento topologico (Kahn) {#grafo-topologico}
tipo: algoritmo
cosa: Mette in fila i nodi di un grafo orientato senza cicli in modo che ogni arco vada da un nodo a uno che viene dopo: l’ordine giusto per eseguire compiti con dipendenze.
tempo: O(V + E)
spazio: O(V)
cerca: topological sort kahn dipendenze ordine esecuzione dag grado entrante compiti build
livello: medio
vedi: algoritmi.grafo-ciclo

Se alla fine l’ordine contiene meno di V nodi, nel grafo c’è un ciclo. Nell’esempio l’arco `5 → 2` significa che il compito 5 viene prima del 2.

### Passi

1. Conta per ogni nodo quanti archi entrano (il grado entrante).
2. Metti in coda tutti i nodi con grado entrante 0.
3. Estrai un nodo dalla coda e aggiungilo all’ordine.
4. Per ogni suo arco uscente riduci di uno il grado entrante del vicino: se arriva a 0, mettilo in coda.
5. Ripeti finché la coda è vuota.

```js
function ordineTopologico(grafo) {
  const entranti = new Array(grafo.length).fill(0)
  for (const vicini of grafo) for (const v of vicini) entranti[v]++
  const coda = []
  entranti.forEach((grado, nodo) => {
    if (grado === 0) coda.push(nodo)
  })
  const ordine = []
  while (coda.length > 0) {
    const nodo = coda.shift()
    ordine.push(nodo)
    for (const vicino of grafo[nodo]) {
      if (--entranti[vicino] === 0) coda.push(vicino)
    }
  }
  return ordine
}

const compiti = [[], [], [3], [1], [0, 1], [2, 0]]
console.log(`[${ordineTopologico(compiti).join(', ')}]`)
```

```python
from collections import deque


def ordine_topologico(grafo):
    entranti = [0] * len(grafo)
    for vicini in grafo:
        for v in vicini:
            entranti[v] += 1
    coda = deque(nodo for nodo, grado in enumerate(entranti) if grado == 0)
    ordine = []
    while coda:
        nodo = coda.popleft()
        ordine.append(nodo)
        for vicino in grafo[nodo]:
            entranti[vicino] -= 1
            if entranti[vicino] == 0:
                coda.append(vicino)
    return ordine


compiti = [[], [], [3], [1], [0, 1], [2, 0]]
print(ordine_topologico(compiti))
```

```c
#include <stdio.h>

#define N 6

int ordine_topologico(int grafo[N][2], const int gradi[N], int ordine[]) {
    int entranti[N] = {0}, coda[N], testa = 0, fondo = 0;
    for (int nodo = 0; nodo < N; nodo++) {
        for (int k = 0; k < gradi[nodo]; k++) entranti[grafo[nodo][k]]++;
    }
    for (int nodo = 0; nodo < N; nodo++) {
        if (entranti[nodo] == 0) coda[fondo++] = nodo;
    }
    int n = 0;
    while (testa < fondo) {
        int nodo = coda[testa++];
        ordine[n++] = nodo;
        for (int k = 0; k < gradi[nodo]; k++) {
            int vicino = grafo[nodo][k];
            if (--entranti[vicino] == 0) coda[fondo++] = vicino;
        }
    }
    return n;
}

int main(void) {
    int compiti[N][2] = {{0}, {0}, {3}, {1}, {0, 1}, {2, 0}};
    int gradi[N] = {0, 0, 1, 1, 2, 2};
    int ordine[N];
    int n = ordine_topologico(compiti, gradi, ordine);
    printf("[");
    for (int i = 0; i < n; i++) printf("%s%d", i ? ", " : "", ordine[i]);
    printf("]\n");
}
```

```cpp
#include <print>
#include <queue>
#include <vector>

std::vector<int> ordine_topologico(const std::vector<std::vector<int>>& grafo) {
    std::vector<int> entranti(grafo.size(), 0);
    for (const auto& vicini : grafo) {
        for (int v : vicini) ++entranti[v];
    }
    std::queue<int> coda;
    for (int nodo = 0; nodo < static_cast<int>(grafo.size()); ++nodo) {
        if (entranti[nodo] == 0) coda.push(nodo);
    }
    std::vector<int> ordine;
    while (!coda.empty()) {
        int nodo = coda.front();
        coda.pop();
        ordine.push_back(nodo);
        for (int vicino : grafo[nodo]) {
            if (--entranti[vicino] == 0) coda.push(vicino);
        }
    }
    return ordine;
}

int main() {
    std::vector<std::vector<int>> compiti{{}, {}, {3}, {1}, {0, 1}, {2, 0}};
    std::println("{}", ordine_topologico(compiti));
}
```

```csharp
static List<int> OrdineTopologico(int[][] grafo)
{
    var entranti = new int[grafo.Length];
    foreach (var vicini in grafo)
    {
        foreach (int v in vicini) entranti[v]++;
    }
    var coda = new Queue<int>();
    for (int nodo = 0; nodo < grafo.Length; nodo++)
    {
        if (entranti[nodo] == 0) coda.Enqueue(nodo);
    }
    var ordine = new List<int>();
    while (coda.Count > 0)
    {
        int nodo = coda.Dequeue();
        ordine.Add(nodo);
        foreach (int vicino in grafo[nodo])
        {
            if (--entranti[vicino] == 0) coda.Enqueue(vicino);
        }
    }
    return ordine;
}

int[][] compiti = [[], [], [3], [1], [0, 1], [2, 0]];
Console.WriteLine($"[{string.Join(", ", OrdineTopologico(compiti))}]");
```

```java
List<Integer> ordineTopologico(int[][] grafo) {
    int[] entranti = new int[grafo.length];
    for (int[] vicini : grafo) {
        for (int v : vicini) entranti[v]++;
    }
    Queue<Integer> coda = new ArrayDeque<>();
    for (int nodo = 0; nodo < grafo.length; nodo++) {
        if (entranti[nodo] == 0) coda.add(nodo);
    }
    List<Integer> ordine = new ArrayList<>();
    while (!coda.isEmpty()) {
        int nodo = coda.remove();
        ordine.add(nodo);
        for (int vicino : grafo[nodo]) {
            if (--entranti[vicino] == 0) coda.add(vicino);
        }
    }
    return ordine;
}

void main() {
    int[][] compiti = {{}, {}, {3}, {1}, {0, 1}, {2, 0}};
    System.out.println(ordineTopologico(compiti));
}
```

```rust
use std::collections::VecDeque;

fn ordine_topologico(grafo: &[Vec<usize>]) -> Vec<usize> {
    let mut entranti = vec![0; grafo.len()];
    for vicini in grafo {
        for &v in vicini {
            entranti[v] += 1;
        }
    }
    let mut coda: VecDeque<usize> = (0..grafo.len()).filter(|&n| entranti[n] == 0).collect();
    let mut ordine = Vec::new();
    while let Some(nodo) = coda.pop_front() {
        ordine.push(nodo);
        for &vicino in &grafo[nodo] {
            entranti[vicino] -= 1;
            if entranti[vicino] == 0 {
                coda.push_back(vicino);
            }
        }
    }
    ordine
}

fn main() {
    let compiti = vec![vec![], vec![], vec![3], vec![1], vec![0, 1], vec![2, 0]];
    println!("{:?}", ordine_topologico(&compiti));
}
```

```go
package main

import (
	"fmt"
	"strings"
)

func ordineTopologico(grafo [][]int) []int {
	entranti := make([]int, len(grafo))
	for _, vicini := range grafo {
		for _, v := range vicini {
			entranti[v]++
		}
	}
	var coda, ordine []int
	for nodo, grado := range entranti {
		if grado == 0 {
			coda = append(coda, nodo)
		}
	}
	for len(coda) > 0 {
		nodo := coda[0]
		coda = coda[1:]
		ordine = append(ordine, nodo)
		for _, vicino := range grafo[nodo] {
			entranti[vicino]--
			if entranti[vicino] == 0 {
				coda = append(coda, vicino)
			}
		}
	}
	return ordine
}

func main() {
	compiti := [][]int{{}, {}, {3}, {1}, {0, 1}, {2, 0}}
	fmt.Println(strings.ReplaceAll(fmt.Sprint(ordineTopologico(compiti)), " ", ", "))
}
```

```uscita
[4, 5, 2, 0, 3, 1]
```

## Rilevare un ciclo in un grafo orientato {#grafo-ciclo}
tipo: algoritmo
cosa: Con una DFS che colora i nodi (nuovo, in corso, finito) trova un ciclo quando un arco porta a un nodo ancora «in corso»: serve a scoprire dipendenze circolari.
tempo: O(V + E)
spazio: O(V)
cerca: cycle detection ciclo grafo orientato dipendenza circolare dfs colori back edge
livello: medio
vedi: algoritmi.grafo-topologico, algoritmi.grafo-dfs

In un grafo non orientato ti serve solo il nodo da cui arrivi; qui no, perché un nodo già visto può far parte di un percorso diverso e innocuo.

### Passi

1. Dai a ogni nodo lo stato 0 (nuovo); 1 vuol dire «sulla strada della visita in corso», 2 «finito».
2. Per ogni nodo nuovo avvia una DFS: appena entri in un nodo, mettilo a 1.
3. Se un vicino è a 1, hai chiuso un cerchio: c’è un ciclo.
4. Se un vicino è nuovo, scendi ricorsivamente.
5. Quando hai guardato tutti i vicini, metti il nodo a 2 e torna indietro.

```js
function haCiclo(grafo) {
  const stato = new Array(grafo.length).fill(0)

  function visita(nodo) {
    stato[nodo] = 1
    for (const vicino of grafo[nodo]) {
      if (stato[vicino] === 1) return true
      if (stato[vicino] === 0 && visita(vicino)) return true
    }
    stato[nodo] = 2
    return false
  }

  return grafo.some((_, nodo) => stato[nodo] === 0 && visita(nodo))
}

console.log(haCiclo([[1], [2], [3], [1]]) ? 'ciclo' : 'nessun ciclo')
console.log(haCiclo([[1], [2], [3], []]) ? 'ciclo' : 'nessun ciclo')
```

```python
def ha_ciclo(grafo):
    stato = [0] * len(grafo)

    def visita(nodo):
        stato[nodo] = 1
        for vicino in grafo[nodo]:
            if stato[vicino] == 1:
                return True
            if stato[vicino] == 0 and visita(vicino):
                return True
        stato[nodo] = 2
        return False

    return any(stato[nodo] == 0 and visita(nodo) for nodo in range(len(grafo)))


print('ciclo' if ha_ciclo([[1], [2], [3], [1]]) else 'nessun ciclo')
print('ciclo' if ha_ciclo([[1], [2], [3], []]) else 'nessun ciclo')
```

```c
#include <stdio.h>

#define N 4

bool visita(int grafo[N][1], const int gradi[N], int stato[], int nodo) {
    stato[nodo] = 1;
    for (int k = 0; k < gradi[nodo]; k++) {
        int vicino = grafo[nodo][k];
        if (stato[vicino] == 1) return true;
        if (stato[vicino] == 0 && visita(grafo, gradi, stato, vicino)) return true;
    }
    stato[nodo] = 2;
    return false;
}

bool ha_ciclo(int grafo[N][1], const int gradi[N]) {
    int stato[N] = {0};
    for (int nodo = 0; nodo < N; nodo++) {
        if (stato[nodo] == 0 && visita(grafo, gradi, stato, nodo)) return true;
    }
    return false;
}

int main(void) {
    int con_ciclo[N][1] = {{1}, {2}, {3}, {1}}, gradi_a[N] = {1, 1, 1, 1};
    int senza_ciclo[N][1] = {{1}, {2}, {3}}, gradi_b[N] = {1, 1, 1, 0};
    puts(ha_ciclo(con_ciclo, gradi_a) ? "ciclo" : "nessun ciclo");
    puts(ha_ciclo(senza_ciclo, gradi_b) ? "ciclo" : "nessun ciclo");
}
```

```cpp
#include <print>
#include <vector>

using Grafo = std::vector<std::vector<int>>;

bool visita(const Grafo& grafo, std::vector<int>& stato, int nodo) {
    stato[nodo] = 1;
    for (int vicino : grafo[nodo]) {
        if (stato[vicino] == 1) return true;
        if (stato[vicino] == 0 && visita(grafo, stato, vicino)) return true;
    }
    stato[nodo] = 2;
    return false;
}

bool ha_ciclo(const Grafo& grafo) {
    std::vector<int> stato(grafo.size(), 0);
    for (int nodo = 0; nodo < static_cast<int>(grafo.size()); ++nodo) {
        if (stato[nodo] == 0 && visita(grafo, stato, nodo)) return true;
    }
    return false;
}

int main() {
    std::println("{}", ha_ciclo({{1}, {2}, {3}, {1}}) ? "ciclo" : "nessun ciclo");
    std::println("{}", ha_ciclo({{1}, {2}, {3}, {}}) ? "ciclo" : "nessun ciclo");
}
```

```csharp
static bool HaCiclo(int[][] grafo)
{
    var stato = new int[grafo.Length];

    bool Visita(int nodo)
    {
        stato[nodo] = 1;
        foreach (int vicino in grafo[nodo])
        {
            if (stato[vicino] == 1) return true;
            if (stato[vicino] == 0 && Visita(vicino)) return true;
        }
        stato[nodo] = 2;
        return false;
    }

    for (int nodo = 0; nodo < grafo.Length; nodo++)
    {
        if (stato[nodo] == 0 && Visita(nodo)) return true;
    }
    return false;
}

Console.WriteLine(HaCiclo([[1], [2], [3], [1]]) ? "ciclo" : "nessun ciclo");
Console.WriteLine(HaCiclo([[1], [2], [3], []]) ? "ciclo" : "nessun ciclo");
```

```java
boolean visita(int[][] grafo, int[] stato, int nodo) {
    stato[nodo] = 1;
    for (int vicino : grafo[nodo]) {
        if (stato[vicino] == 1) return true;
        if (stato[vicino] == 0 && visita(grafo, stato, vicino)) return true;
    }
    stato[nodo] = 2;
    return false;
}

boolean haCiclo(int[][] grafo) {
    int[] stato = new int[grafo.length];
    for (int nodo = 0; nodo < grafo.length; nodo++) {
        if (stato[nodo] == 0 && visita(grafo, stato, nodo)) return true;
    }
    return false;
}

void main() {
    System.out.println(haCiclo(new int[][] {{1}, {2}, {3}, {1}}) ? "ciclo" : "nessun ciclo");
    System.out.println(haCiclo(new int[][] {{1}, {2}, {3}, {}}) ? "ciclo" : "nessun ciclo");
}
```

```rust
fn visita(grafo: &[Vec<usize>], stato: &mut [u8], nodo: usize) -> bool {
    stato[nodo] = 1;
    for &vicino in &grafo[nodo] {
        if stato[vicino] == 1 || (stato[vicino] == 0 && visita(grafo, stato, vicino)) {
            return true;
        }
    }
    stato[nodo] = 2;
    false
}

fn ha_ciclo(grafo: &[Vec<usize>]) -> bool {
    let mut stato = vec![0; grafo.len()];
    (0..grafo.len()).any(|nodo| stato[nodo] == 0 && visita(grafo, &mut stato, nodo))
}

fn main() {
    let con_ciclo = vec![vec![1], vec![2], vec![3], vec![1]];
    let senza_ciclo = vec![vec![1], vec![2], vec![3], vec![]];
    for grafo in [con_ciclo, senza_ciclo] {
        println!("{}", if ha_ciclo(&grafo) { "ciclo" } else { "nessun ciclo" });
    }
}
```

```go
package main

import "fmt"

func haCiclo(grafo [][]int) bool {
	stato := make([]int, len(grafo))
	var visita func(nodo int) bool
	visita = func(nodo int) bool {
		stato[nodo] = 1
		for _, vicino := range grafo[nodo] {
			if stato[vicino] == 1 || (stato[vicino] == 0 && visita(vicino)) {
				return true
			}
		}
		stato[nodo] = 2
		return false
	}
	for nodo := range grafo {
		if stato[nodo] == 0 && visita(nodo) {
			return true
		}
	}
	return false
}

func main() {
	for _, grafo := range [][][]int{{{1}, {2}, {3}, {1}}, {{1}, {2}, {3}, {}}} {
		if haCiclo(grafo) {
			fmt.Println("ciclo")
		} else {
			fmt.Println("nessun ciclo")
		}
	}
}
```

```uscita
ciclo
nessun ciclo
```

## Componenti connesse {#grafo-componenti}
tipo: algoritmo
cosa: Divide un grafo non orientato nei suoi «pezzi» separati: assegna a ogni nodo il numero del gruppo raggiungibile da lui.
tempo: O(V + E)
spazio: O(V)
cerca: connected components componenti connesse gruppi isole rete amici raggiungibili etichette
livello: medio
vedi: algoritmi.grafo-bfs, algoritmi.grafo-dfs, algoritmi.grafo-isole, strutture.sd-union-find-cicli

Lo stesso risultato si ottiene con la struttura union-find, comoda quando gli archi arrivano uno alla volta.

### Passi

1. Dai a ogni nodo l’etichetta -1 (non assegnato) e parti con il contatore a 0.
2. Per ogni nodo senza etichetta: assegnagli il contatore e mettilo su una pila.
3. Togli un nodo dalla pila e dai la stessa etichetta ai suoi vicini che non ne hanno, mettendoli sulla pila.
4. Quando la pila è vuota hai finito un gruppo: aumenta il contatore.
5. Alla fine il contatore è il numero di componenti.

```js
function componenti(grafo) {
  const etichetta = new Array(grafo.length).fill(-1)
  let conta = 0
  for (let inizio = 0; inizio < grafo.length; inizio++) {
    if (etichetta[inizio] !== -1) continue
    etichetta[inizio] = conta
    const pila = [inizio]
    while (pila.length > 0) {
      const nodo = pila.pop()
      for (const vicino of grafo[nodo]) {
        if (etichetta[vicino] === -1) {
          etichetta[vicino] = conta
          pila.push(vicino)
        }
      }
    }
    conta++
  }
  return [conta, etichetta]
}

const grafo = [[1, 2], [0, 3], [0, 3], [1, 2, 4], [3], [6], [5]]
const [conta, etichetta] = componenti(grafo)
console.log(conta)
console.log(`[${etichetta.join(', ')}]`)
```

```python
def componenti(grafo):
    etichetta = [-1] * len(grafo)
    conta = 0
    for inizio in range(len(grafo)):
        if etichetta[inizio] != -1:
            continue
        etichetta[inizio] = conta
        pila = [inizio]
        while pila:
            nodo = pila.pop()
            for vicino in grafo[nodo]:
                if etichetta[vicino] == -1:
                    etichetta[vicino] = conta
                    pila.append(vicino)
        conta += 1
    return conta, etichetta


grafo = [[1, 2], [0, 3], [0, 3], [1, 2, 4], [3], [6], [5]]
conta, etichetta = componenti(grafo)
print(conta)
print(etichetta)
```

```c
#include <stdio.h>

#define N 7

int componenti(int grafo[N][4], const int gradi[N], int etichetta[]) {
    int conta = 0, pila[N];
    for (int i = 0; i < N; i++) etichetta[i] = -1;
    for (int inizio = 0; inizio < N; inizio++) {
        if (etichetta[inizio] != -1) continue;
        int cima = 0;
        etichetta[inizio] = conta;
        pila[cima++] = inizio;
        while (cima > 0) {
            int nodo = pila[--cima];
            for (int k = 0; k < gradi[nodo]; k++) {
                int vicino = grafo[nodo][k];
                if (etichetta[vicino] == -1) {
                    etichetta[vicino] = conta;
                    pila[cima++] = vicino;
                }
            }
        }
        conta++;
    }
    return conta;
}

int main(void) {
    int grafo[N][4] = {{1, 2}, {0, 3}, {0, 3}, {1, 2, 4}, {3}, {6}, {5}};
    int gradi[N] = {2, 2, 2, 3, 1, 1, 1};
    int etichetta[N];
    printf("%d\n", componenti(grafo, gradi, etichetta));
    printf("[");
    for (int i = 0; i < N; i++) printf("%s%d", i ? ", " : "", etichetta[i]);
    printf("]\n");
}
```

```cpp
#include <print>
#include <vector>

int componenti(const std::vector<std::vector<int>>& grafo, std::vector<int>& etichetta) {
    etichetta.assign(grafo.size(), -1);
    int conta = 0;
    for (std::size_t inizio = 0; inizio < grafo.size(); ++inizio) {
        if (etichetta[inizio] != -1) continue;
        etichetta[inizio] = conta;
        std::vector<int> pila{static_cast<int>(inizio)};
        while (!pila.empty()) {
            int nodo = pila.back();
            pila.pop_back();
            for (int vicino : grafo[nodo]) {
                if (etichetta[vicino] == -1) {
                    etichetta[vicino] = conta;
                    pila.push_back(vicino);
                }
            }
        }
        ++conta;
    }
    return conta;
}

int main() {
    std::vector<std::vector<int>> grafo{{1, 2}, {0, 3}, {0, 3}, {1, 2, 4}, {3}, {6}, {5}};
    std::vector<int> etichetta;
    int conta = componenti(grafo, etichetta);
    std::println("{}", conta);
    std::println("{}", etichetta);
}
```

```csharp
static (int, int[]) Componenti(int[][] grafo)
{
    var etichetta = new int[grafo.Length];
    Array.Fill(etichetta, -1);
    int conta = 0;
    for (int inizio = 0; inizio < grafo.Length; inizio++)
    {
        if (etichetta[inizio] != -1) continue;
        etichetta[inizio] = conta;
        var pila = new Stack<int>();
        pila.Push(inizio);
        while (pila.Count > 0)
        {
            int nodo = pila.Pop();
            foreach (int vicino in grafo[nodo])
            {
                if (etichetta[vicino] == -1)
                {
                    etichetta[vicino] = conta;
                    pila.Push(vicino);
                }
            }
        }
        conta++;
    }
    return (conta, etichetta);
}

int[][] grafo = [[1, 2], [0, 3], [0, 3], [1, 2, 4], [3], [6], [5]];
var (conta, etichetta) = Componenti(grafo);
Console.WriteLine(conta);
Console.WriteLine($"[{string.Join(", ", etichetta)}]");
```

```java
int componenti(int[][] grafo, int[] etichetta) {
    Arrays.fill(etichetta, -1);
    int conta = 0;
    for (int inizio = 0; inizio < grafo.length; inizio++) {
        if (etichetta[inizio] != -1) continue;
        etichetta[inizio] = conta;
        Deque<Integer> pila = new ArrayDeque<>();
        pila.push(inizio);
        while (!pila.isEmpty()) {
            int nodo = pila.pop();
            for (int vicino : grafo[nodo]) {
                if (etichetta[vicino] == -1) {
                    etichetta[vicino] = conta;
                    pila.push(vicino);
                }
            }
        }
        conta++;
    }
    return conta;
}

void main() {
    int[][] grafo = {{1, 2}, {0, 3}, {0, 3}, {1, 2, 4}, {3}, {6}, {5}};
    int[] etichetta = new int[grafo.length];
    System.out.println(componenti(grafo, etichetta));
    System.out.println(Arrays.toString(etichetta));
}
```

```rust
fn componenti(grafo: &[Vec<usize>]) -> (i32, Vec<i32>) {
    let mut etichetta = vec![-1; grafo.len()];
    let mut conta = 0;
    for inizio in 0..grafo.len() {
        if etichetta[inizio] != -1 {
            continue;
        }
        etichetta[inizio] = conta;
        let mut pila = vec![inizio];
        while let Some(nodo) = pila.pop() {
            for &vicino in &grafo[nodo] {
                if etichetta[vicino] == -1 {
                    etichetta[vicino] = conta;
                    pila.push(vicino);
                }
            }
        }
        conta += 1;
    }
    (conta, etichetta)
}

fn main() {
    let grafo = vec![vec![1, 2], vec![0, 3], vec![0, 3], vec![1, 2, 4], vec![3], vec![6], vec![5]];
    let (conta, etichetta) = componenti(&grafo);
    println!("{}", conta);
    println!("{:?}", etichetta);
}
```

```go
package main

import (
	"fmt"
	"strings"
)

func componenti(grafo [][]int) (int, []int) {
	etichetta := make([]int, len(grafo))
	for i := range etichetta {
		etichetta[i] = -1
	}
	conta := 0
	for inizio := range grafo {
		if etichetta[inizio] != -1 {
			continue
		}
		etichetta[inizio] = conta
		pila := []int{inizio}
		for len(pila) > 0 {
			nodo := pila[len(pila)-1]
			pila = pila[:len(pila)-1]
			for _, vicino := range grafo[nodo] {
				if etichetta[vicino] == -1 {
					etichetta[vicino] = conta
					pila = append(pila, vicino)
				}
			}
		}
		conta++
	}
	return conta, etichetta
}

func main() {
	grafo := [][]int{{1, 2}, {0, 3}, {0, 3}, {1, 2, 4}, {3}, {6}, {5}}
	conta, etichetta := componenti(grafo)
	fmt.Println(conta)
	fmt.Println(strings.ReplaceAll(fmt.Sprint(etichetta), " ", ", "))
}
```

```uscita
2
[0, 0, 0, 0, 0, 1, 1]
```

## Controllare se un grafo è bipartito {#grafo-bipartito}
tipo: algoritmo
cosa: Prova a colorare i nodi con due colori in modo che ogni arco colleghi colori diversi: ci riesce se e solo se non ci sono cicli di lunghezza dispari.
tempo: O(V + E)
spazio: O(V)
cerca: bipartite two coloring due colori cicli dispari grafo bipartito bfs colorazione
livello: medio
vedi: algoritmi.grafo-bfs, algoritmi.grafo-componenti

### Passi

1. Dai a ogni nodo il colore -1 (non colorato).
2. Per ogni nodo non colorato, coloralo con 0 e avvia una BFS.
3. Ogni vicino non colorato prende il colore opposto a quello del nodo corrente.
4. Se un vicino ha già lo stesso colore del nodo corrente, il grafo non è bipartito.
5. Se finisci tutti i nodi senza conflitti, lo è.

```js
function eBipartito(grafo) {
  const colore = new Array(grafo.length).fill(-1)
  for (let inizio = 0; inizio < grafo.length; inizio++) {
    if (colore[inizio] !== -1) continue
    colore[inizio] = 0
    const coda = [inizio]
    while (coda.length > 0) {
      const nodo = coda.shift()
      for (const vicino of grafo[nodo]) {
        if (colore[vicino] === -1) {
          colore[vicino] = 1 - colore[nodo]
          coda.push(vicino)
        } else if (colore[vicino] === colore[nodo]) {
          return false
        }
      }
    }
  }
  return true
}

const quadrato = [[1, 3], [0, 2], [1, 3], [0, 2]]
const triangolo = [[1, 2], [0, 2], [0, 1]]
console.log(eBipartito(quadrato) ? 'bipartito' : 'non bipartito')
console.log(eBipartito(triangolo) ? 'bipartito' : 'non bipartito')
```

```python
from collections import deque


def e_bipartito(grafo):
    colore = [-1] * len(grafo)
    for inizio in range(len(grafo)):
        if colore[inizio] != -1:
            continue
        colore[inizio] = 0
        coda = deque([inizio])
        while coda:
            nodo = coda.popleft()
            for vicino in grafo[nodo]:
                if colore[vicino] == -1:
                    colore[vicino] = 1 - colore[nodo]
                    coda.append(vicino)
                elif colore[vicino] == colore[nodo]:
                    return False
    return True


quadrato = [[1, 3], [0, 2], [1, 3], [0, 2]]
triangolo = [[1, 2], [0, 2], [0, 1]]
print('bipartito' if e_bipartito(quadrato) else 'non bipartito')
print('bipartito' if e_bipartito(triangolo) else 'non bipartito')
```

```c
#include <stdio.h>

bool e_bipartito(int n, int grafo[][3], const int gradi[]) {
    int colore[8], coda[8];
    for (int i = 0; i < n; i++) colore[i] = -1;
    for (int inizio = 0; inizio < n; inizio++) {
        if (colore[inizio] != -1) continue;
        int testa = 0, fondo = 0;
        colore[inizio] = 0;
        coda[fondo++] = inizio;
        while (testa < fondo) {
            int nodo = coda[testa++];
            for (int k = 0; k < gradi[nodo]; k++) {
                int vicino = grafo[nodo][k];
                if (colore[vicino] == -1) {
                    colore[vicino] = 1 - colore[nodo];
                    coda[fondo++] = vicino;
                } else if (colore[vicino] == colore[nodo]) {
                    return false;
                }
            }
        }
    }
    return true;
}

int main(void) {
    int quadrato[4][3] = {{1, 3}, {0, 2}, {1, 3}, {0, 2}}, gradi_q[4] = {2, 2, 2, 2};
    int triangolo[3][3] = {{1, 2}, {0, 2}, {0, 1}}, gradi_t[3] = {2, 2, 2};
    puts(e_bipartito(4, quadrato, gradi_q) ? "bipartito" : "non bipartito");
    puts(e_bipartito(3, triangolo, gradi_t) ? "bipartito" : "non bipartito");
}
```

```uscita
bipartito
non bipartito
```

## Bellman-Ford: cammini minimi con pesi negativi {#grafo-bellman-ford}
tipo: algoritmo
cosa: Rilassa tutti gli archi V - 1 volte: calcola le distanze anche con pesi negativi e un ultimo giro svela un eventuale ciclo di peso negativo.
tempo: O(V · E)
spazio: O(V)
cerca: bellman ford pesi negativi rilassamento ciclo negativo cammino minimo arbitraggio
livello: avanzato
vedi: algoritmi.grafo-dijkstra, algoritmi.grafo-floyd-warshall

Più lento di Dijkstra: usalo solo se ci sono archi negativi.

### Passi

1. Metti distanza infinita a tutti i nodi e 0 alla partenza.
2. Ripeti V - 1 volte: per ogni arco (da, a, peso), se `distanza[da] + peso` è minore di `distanza[a]`, aggiorna `distanza[a]`.
3. Fai un ultimo giro: se un arco migliora ancora una distanza, c’è un ciclo negativo raggiungibile.
4. Altrimenti le distanze sono definitive.

```js
function bellmanFord(n, archi, partenza) {
  const distanza = new Array(n).fill(Infinity)
  distanza[partenza] = 0
  for (let giro = 0; giro < n - 1; giro++) {
    for (const [da, a, peso] of archi) {
      if (distanza[da] + peso < distanza[a]) distanza[a] = distanza[da] + peso
    }
  }
  for (const [da, a, peso] of archi) {
    if (distanza[da] + peso < distanza[a]) return null
  }
  return distanza
}

const archi = [[0, 1, 4], [0, 2, 5], [1, 2, -3], [1, 3, 6], [2, 3, 4]]
console.log(`[${bellmanFord(4, archi, 0).join(', ')}]`)
const conCiclo = [[0, 1, 1], [1, 2, -3], [2, 1, 1]]
console.log(bellmanFord(3, conCiclo, 0) === null ? 'ciclo negativo' : 'nessun ciclo negativo')
```

```python
def bellman_ford(n, archi, partenza):
    distanza = [float('inf')] * n
    distanza[partenza] = 0
    for _ in range(n - 1):
        for da, a, peso in archi:
            if distanza[da] + peso < distanza[a]:
                distanza[a] = distanza[da] + peso
    for da, a, peso in archi:
        if distanza[da] + peso < distanza[a]:
            return None
    return distanza


archi = [(0, 1, 4), (0, 2, 5), (1, 2, -3), (1, 3, 6), (2, 3, 4)]
print(bellman_ford(4, archi, 0))
con_ciclo = [(0, 1, 1), (1, 2, -3), (2, 1, 1)]
print('ciclo negativo' if bellman_ford(3, con_ciclo, 0) is None else 'nessun ciclo negativo')
```

```c
#include <stdio.h>

#define INF 1000000

bool bellman_ford(int n, int archi[][3], int m, int partenza, int distanza[]) {
    for (int i = 0; i < n; i++) distanza[i] = INF;
    distanza[partenza] = 0;
    for (int giro = 0; giro < n - 1; giro++) {
        for (int k = 0; k < m; k++) {
            int da = archi[k][0], a = archi[k][1], peso = archi[k][2];
            if (distanza[da] < INF && distanza[da] + peso < distanza[a]) distanza[a] = distanza[da] + peso;
        }
    }
    for (int k = 0; k < m; k++) {
        int da = archi[k][0], a = archi[k][1], peso = archi[k][2];
        if (distanza[da] < INF && distanza[da] + peso < distanza[a]) return false;
    }
    return true;
}

int main(void) {
    int archi[][3] = {{0, 1, 4}, {0, 2, 5}, {1, 2, -3}, {1, 3, 6}, {2, 3, 4}};
    int con_ciclo[][3] = {{0, 1, 1}, {1, 2, -3}, {2, 1, 1}};
    int distanza[4];
    bellman_ford(4, archi, 5, 0, distanza);
    printf("[");
    for (int i = 0; i < 4; i++) printf("%s%d", i ? ", " : "", distanza[i]);
    printf("]\n");
    puts(bellman_ford(3, con_ciclo, 3, 0, distanza) ? "nessun ciclo negativo" : "ciclo negativo");
}
```

```uscita
[0, 4, 1, 5]
ciclo negativo
```

## Albero di copertura minimo con Prim {#grafo-prim}
tipo: algoritmo
cosa: Fa crescere l’albero a partire da un nodo, aggiungendo ogni volta l’arco più economico che lo collega a un nodo nuovo: il costo totale è minimo.
tempo: O(V²)
spazio: O(V²)
cerca: prim minimum spanning tree mst albero di copertura minimo rete cavi costo
livello: avanzato
vedi: algoritmi.grafo-kruskal, algoritmi.grafo-dijkstra

Il grafo è non orientato e connesso. Questa versione scorre l’elenco dei nodi a ogni giro: con una coda con priorità e le liste di adiacenza scende a O(E log V).

### Passi

1. Parti da un nodo qualsiasi: costo 0, tutti gli altri infinito.
2. Scegli tra i nodi fuori dall’albero quello con il costo più basso e aggiungilo all’albero.
3. Somma il suo costo al totale.
4. Per ogni suo vicino ancora fuori, se l’arco costa meno del costo registrato, aggiornalo.
5. Ripeti finché tutti i nodi sono nell’albero.

```js
function prim(n, archi) {
  const peso = Array.from({ length: n }, () => new Array(n).fill(0))
  for (const [a, b, p] of archi) {
    peso[a][b] = p
    peso[b][a] = p
  }
  const dentro = new Array(n).fill(false)
  const costo = new Array(n).fill(Infinity)
  costo[0] = 0
  let totale = 0
  for (let giro = 0; giro < n; giro++) {
    let u = -1
    for (let v = 0; v < n; v++) {
      if (!dentro[v] && (u === -1 || costo[v] < costo[u])) u = v
    }
    dentro[u] = true
    totale += costo[u]
    for (let v = 0; v < n; v++) {
      if (peso[u][v] > 0 && !dentro[v] && peso[u][v] < costo[v]) costo[v] = peso[u][v]
    }
  }
  return totale
}

const archi = [[0, 1, 7], [0, 2, 9], [0, 5, 14], [1, 2, 10], [1, 3, 15], [2, 3, 11], [2, 5, 2], [3, 4, 6], [4, 5, 9]]
console.log(prim(6, archi))
```

```python
def prim(n, archi):
    peso = [[0] * n for _ in range(n)]
    for a, b, p in archi:
        peso[a][b] = peso[b][a] = p
    dentro = [False] * n
    costo = [float('inf')] * n
    costo[0] = 0
    totale = 0
    for _ in range(n):
        u = min((v for v in range(n) if not dentro[v]), key=lambda v: costo[v])
        dentro[u] = True
        totale += costo[u]
        for v in range(n):
            if peso[u][v] > 0 and not dentro[v] and peso[u][v] < costo[v]:
                costo[v] = peso[u][v]
    return totale


archi = [(0, 1, 7), (0, 2, 9), (0, 5, 14), (1, 2, 10), (1, 3, 15), (2, 3, 11), (2, 5, 2), (3, 4, 6), (4, 5, 9)]
print(prim(6, archi))
```

```c
#include <stdio.h>

#define N 6
#define INF 1000000

int prim(int peso[N][N]) {
    bool dentro[N] = {false};
    int costo[N], totale = 0;
    for (int i = 0; i < N; i++) costo[i] = INF;
    costo[0] = 0;
    for (int giro = 0; giro < N; giro++) {
        int u = -1;
        for (int v = 0; v < N; v++) {
            if (!dentro[v] && (u == -1 || costo[v] < costo[u])) u = v;
        }
        dentro[u] = true;
        totale += costo[u];
        for (int v = 0; v < N; v++) {
            if (peso[u][v] > 0 && !dentro[v] && peso[u][v] < costo[v]) costo[v] = peso[u][v];
        }
    }
    return totale;
}

int main(void) {
    int archi[][3] = {{0, 1, 7}, {0, 2, 9}, {0, 5, 14}, {1, 2, 10}, {1, 3, 15}, {2, 3, 11}, {2, 5, 2}, {3, 4, 6}, {4, 5, 9}};
    int peso[N][N] = {0};
    for (int k = 0; k < 9; k++) peso[archi[k][0]][archi[k][1]] = peso[archi[k][1]][archi[k][0]] = archi[k][2];
    printf("%d\n", prim(peso));
}
```

```uscita
33
```

## Albero di copertura minimo con Kruskal {#grafo-kruskal}
tipo: algoritmo
cosa: Ordina gli archi per peso e li aggiunge uno a uno, saltando quelli che chiuderebbero un ciclo: il controllo si fa con la struttura union-find.
tempo: O(E log E)
spazio: O(V)
cerca: kruskal minimum spanning tree mst union find insiemi disgiunti archi ordinati ciclo
livello: avanzato
vedi: algoritmi.grafo-prim, strutture.sd-union-find-impl

Se il grafo non è connesso ottieni una foresta: un albero per ogni componente.

### Passi

1. Metti ogni nodo in un insieme a sé (union-find).
2. Ordina gli archi per peso crescente.
3. Per ogni arco, trova le radici dei due estremi.
4. Se sono diverse, unisci i due insiemi e aggiungi il peso al totale.
5. Se sono uguali, l’arco chiuderebbe un ciclo: saltalo.

```js
function kruskal(n, archi) {
  const padre = Array.from({ length: n }, (_, i) => i)
  const radice = (x) => (padre[x] === x ? x : (padre[x] = radice(padre[x])))
  let totale = 0
  for (const [a, b, peso] of [...archi].sort((x, y) => x[2] - y[2])) {
    const ra = radice(a)
    const rb = radice(b)
    if (ra !== rb) {
      padre[ra] = rb
      totale += peso
    }
  }
  return totale
}

const archi = [[0, 1, 7], [0, 2, 9], [0, 5, 14], [1, 2, 10], [1, 3, 15], [2, 3, 11], [2, 5, 2], [3, 4, 6], [4, 5, 9]]
console.log(kruskal(6, archi))
```

```python
def kruskal(n, archi):
    padre = list(range(n))

    def radice(x):
        if padre[x] != x:
            padre[x] = radice(padre[x])
        return padre[x]

    totale = 0
    for a, b, peso in sorted(archi, key=lambda arco: arco[2]):
        ra, rb = radice(a), radice(b)
        if ra != rb:
            padre[ra] = rb
            totale += peso
    return totale


archi = [(0, 1, 7), (0, 2, 9), (0, 5, 14), (1, 2, 10), (1, 3, 15), (2, 3, 11), (2, 5, 2), (3, 4, 6), (4, 5, 9)]
print(kruskal(6, archi))
```

```c
#include <stdio.h>
#include <stdlib.h>

#define N 6

int padre[N];

int radice(int x) {
    if (padre[x] != x) padre[x] = radice(padre[x]);
    return padre[x];
}

int per_peso(const void *x, const void *y) {
    return ((const int *)x)[2] - ((const int *)y)[2];
}

int kruskal(int archi[][3], int m) {
    for (int i = 0; i < N; i++) padre[i] = i;
    qsort(archi, m, sizeof archi[0], per_peso);
    int totale = 0;
    for (int k = 0; k < m; k++) {
        int ra = radice(archi[k][0]), rb = radice(archi[k][1]);
        if (ra != rb) {
            padre[ra] = rb;
            totale += archi[k][2];
        }
    }
    return totale;
}

int main(void) {
    int archi[][3] = {{0, 1, 7}, {0, 2, 9}, {0, 5, 14}, {1, 2, 10}, {1, 3, 15}, {2, 3, 11}, {2, 5, 2}, {3, 4, 6}, {4, 5, 9}};
    printf("%d\n", kruskal(archi, 9));
}
```

```uscita
33
```

## Tutte le distanze con Floyd-Warshall {#grafo-floyd-warshall}
tipo: algoritmo
cosa: Calcola la distanza minima tra ogni coppia di nodi provando, uno alla volta, ogni nodo come tappa intermedia: tre cicli annidati.
tempo: O(V³)
spazio: O(V²)
cerca: floyd warshall all pairs shortest path tutte le coppie matrice distanze
livello: avanzato
vedi: algoritmi.grafo-dijkstra, algoritmi.grafo-bellman-ford

Va bene per grafi piccoli (qualche centinaio di nodi), anche con pesi negativi ma senza cicli negativi. Il ciclo su `k` deve restare il più esterno.

### Passi

1. Parti dalla matrice dei pesi: 0 sulla diagonale, infinito dove non c’è un arco.
2. Prova come tappa intermedia ogni nodo k, uno alla volta.
3. Per ogni coppia (i, j): se la strada i → k → j costa meno di i → j, aggiorna la distanza.
4. Dopo l’ultimo k la matrice contiene tutte le distanze minime.

```js
const INF = Infinity
const d = [
  [0, 3, INF, 7],
  [8, 0, 2, INF],
  [5, INF, 0, 1],
  [2, INF, INF, 0],
]

for (let k = 0; k < d.length; k++) {
  for (let i = 0; i < d.length; i++) {
    for (let j = 0; j < d.length; j++) {
      if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j]
    }
  }
}
for (const riga of d) console.log(riga.join(' '))
```

```python
INF = float('inf')
d = [
    [0, 3, INF, 7],
    [8, 0, 2, INF],
    [5, INF, 0, 1],
    [2, INF, INF, 0],
]

n = len(d)
for k in range(n):
    for i in range(n):
        for j in range(n):
            if d[i][k] + d[k][j] < d[i][j]:
                d[i][j] = d[i][k] + d[k][j]
for riga in d:
    print(*riga)
```

```c
#include <stdio.h>

#define N 4
#define INF 1000000

int main(void) {
    int d[N][N] = {
        {0, 3, INF, 7},
        {8, 0, 2, INF},
        {5, INF, 0, 1},
        {2, INF, INF, 0},
    };
    for (int k = 0; k < N; k++) {
        for (int i = 0; i < N; i++) {
            for (int j = 0; j < N; j++) {
                if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j];
            }
        }
    }
    for (int i = 0; i < N; i++) {
        for (int j = 0; j < N; j++) printf("%s%d", j ? " " : "", d[i][j]);
        printf("\n");
    }
}
```

```uscita
0 3 5 6
5 0 2 3
3 6 0 1
2 5 7 0
```

## Percorso più breve in un labirinto {#grafo-labirinto}
tipo: algoritmo
cosa: Tratta una griglia come un grafo (ogni cella ha fino a 4 vicini) e usa la BFS per contare i passi minimi da `S` a `E` evitando i muri `#`.
tempo: O(righe · colonne)
spazio: O(righe · colonne)
cerca: maze labirinto griglia bfs matrice cammino minimo celle quattro direzioni mappa
livello: medio
vedi: algoritmi.grafo-bfs-cammino, algoritmi.grafo-isole

Nell’esempio `S` sta in alto a sinistra, nella cella (0, 0), e il risultato è il numero di passi, non il percorso.

### Passi

1. Metti la cella di partenza in coda con distanza 0.
2. Estrai una cella: se è `E`, la sua distanza è la risposta.
3. Prova le quattro direzioni: salta le celle fuori dalla griglia, i muri e quelle già viste.
4. Segna ogni nuova cella con la distanza della cella corrente più uno e mettila in coda.
5. Se la coda si svuota senza trovare `E`, non c’è un percorso: restituisci -1.

```js
function percorsoLabirinto(griglia) {
  const distanza = griglia.map((riga) => new Array(riga.length).fill(-1))
  distanza[0][0] = 0
  const coda = [[0, 0]]
  while (coda.length > 0) {
    const [r, c] = coda.shift()
    if (griglia[r][c] === 'E') return distanza[r][c]
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nr = r + dr
      const nc = c + dc
      const dentro = nr >= 0 && nr < griglia.length && nc >= 0 && nc < griglia[0].length
      if (dentro && griglia[nr][nc] !== '#' && distanza[nr][nc] === -1) {
        distanza[nr][nc] = distanza[r][c] + 1
        coda.push([nr, nc])
      }
    }
  }
  return -1
}

const labirinto = ['S.#..', '..#.#', '.#...', '...#.', '#.#.E']
console.log(percorsoLabirinto(labirinto))
```

```python
from collections import deque


def percorso_labirinto(griglia):
    distanza = {(0, 0): 0}
    coda = deque([(0, 0)])
    while coda:
        r, c = coda.popleft()
        if griglia[r][c] == 'E':
            return distanza[(r, c)]
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            dentro = 0 <= nr < len(griglia) and 0 <= nc < len(griglia[0])
            if dentro and griglia[nr][nc] != '#' and (nr, nc) not in distanza:
                distanza[(nr, nc)] = distanza[(r, c)] + 1
                coda.append((nr, nc))
    return -1


labirinto = ['S.#..', '..#.#', '.#...', '...#.', '#.#.E']
print(percorso_labirinto(labirinto))
```

```c
#include <stdio.h>

#define R 5
#define C 5

int percorso_labirinto(const char griglia[R][C + 1]) {
    int distanza[R][C], coda[R * C], testa = 0, fondo = 0;
    int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
    for (int r = 0; r < R; r++) {
        for (int c = 0; c < C; c++) distanza[r][c] = -1;
    }
    distanza[0][0] = 0;
    coda[fondo++] = 0;
    while (testa < fondo) {
        int r = coda[testa] / C, c = coda[testa] % C;
        testa++;
        if (griglia[r][c] == 'E') return distanza[r][c];
        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d], nc = c + dc[d];
            bool dentro = nr >= 0 && nr < R && nc >= 0 && nc < C;
            if (dentro && griglia[nr][nc] != '#' && distanza[nr][nc] == -1) {
                distanza[nr][nc] = distanza[r][c] + 1;
                coda[fondo++] = nr * C + nc;
            }
        }
    }
    return -1;
}

int main(void) {
    const char labirinto[R][C + 1] = {"S.#..", "..#.#", ".#...", "...#.", "#.#.E"};
    printf("%d\n", percorso_labirinto(labirinto));
}
```

```uscita
10
```

## Contare le isole in una griglia {#grafo-isole}
tipo: algoritmo
cosa: In una griglia di 0 e 1 conta i gruppi di 1 vicini (sopra, sotto, a destra, a sinistra): per ogni 1 non ancora visto riempie con la DFS tutta la sua isola.
tempo: O(righe · colonne)
spazio: O(righe · colonne)
cerca: number of islands flood fill riempimento griglia matrice gruppi connessi dfs conteggio
livello: medio
vedi: algoritmi.grafo-componenti, algoritmi.grafo-labirinto

La griglia viene modificata: le celle visitate passano da 1 a 2. Fai una copia se ti serve l’originale.

### Passi

1. Scorri tutte le celle della griglia.
2. Se trovi un 1, hai scoperto una nuova isola: aumenta il contatore.
3. Richiama il riempimento: segna la cella con 2 e ripeti sulle quattro celle vicine che valgono 1.
4. Il riempimento si ferma fuori dalla griglia, sull’acqua (0) e sulle celle già segnate.
5. Alla fine il contatore è il numero di isole.

```js
function contaIsole(griglia) {
  function riempi(r, c) {
    if (r < 0 || r >= griglia.length || c < 0 || c >= griglia[0].length) return
    if (griglia[r][c] !== 1) return
    griglia[r][c] = 2
    riempi(r + 1, c)
    riempi(r - 1, c)
    riempi(r, c + 1)
    riempi(r, c - 1)
  }

  let isole = 0
  for (let r = 0; r < griglia.length; r++) {
    for (let c = 0; c < griglia[0].length; c++) {
      if (griglia[r][c] === 1) {
        isole++
        riempi(r, c)
      }
    }
  }
  return isole
}

const mappa = [
  [1, 1, 0, 0, 0],
  [1, 0, 0, 1, 0],
  [0, 0, 1, 1, 0],
  [0, 0, 0, 0, 1],
]
console.log(contaIsole(mappa))
```

```python
def conta_isole(griglia):
    def riempi(r, c):
        if not (0 <= r < len(griglia) and 0 <= c < len(griglia[0])):
            return
        if griglia[r][c] != 1:
            return
        griglia[r][c] = 2
        riempi(r + 1, c)
        riempi(r - 1, c)
        riempi(r, c + 1)
        riempi(r, c - 1)

    isole = 0
    for r in range(len(griglia)):
        for c in range(len(griglia[0])):
            if griglia[r][c] == 1:
                isole += 1
                riempi(r, c)
    return isole


mappa = [
    [1, 1, 0, 0, 0],
    [1, 0, 0, 1, 0],
    [0, 0, 1, 1, 0],
    [0, 0, 0, 0, 1],
]
print(conta_isole(mappa))
```

```c
#include <stdio.h>

#define R 4
#define C 5

void riempi(int griglia[R][C], int r, int c) {
    if (r < 0 || r >= R || c < 0 || c >= C || griglia[r][c] != 1) return;
    griglia[r][c] = 2;
    riempi(griglia, r + 1, c);
    riempi(griglia, r - 1, c);
    riempi(griglia, r, c + 1);
    riempi(griglia, r, c - 1);
}

int conta_isole(int griglia[R][C]) {
    int isole = 0;
    for (int r = 0; r < R; r++) {
        for (int c = 0; c < C; c++) {
            if (griglia[r][c] == 1) {
                isole++;
                riempi(griglia, r, c);
            }
        }
    }
    return isole;
}

int main(void) {
    int mappa[R][C] = {
        {1, 1, 0, 0, 0},
        {1, 0, 0, 1, 0},
        {0, 0, 1, 1, 0},
        {0, 0, 0, 0, 1},
    };
    printf("%d\n", conta_isole(mappa));
}
```

```uscita
3
```
