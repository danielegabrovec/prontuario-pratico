---
argomento: union-find
titolo: Union-find
intro: Tiene gruppi di elementi disgiunti: dire se due elementi sono nello stesso gruppo e unire due gruppi costa quasi O(1).
---

## Costruire un union-find con compressione e rango {#sd-union-find-impl}
tipo: algoritmo
cosa: Ogni elemento punta a un genitore e il gruppo è identificato dalla radice: `trova` comprime i percorsi, `unisci` attacca l’albero più basso sotto il più alto.
tempo: trova e unisci O(α(n)), praticamente costante
spazio: O(n)
cerca: union-find disjoint set DSU compressione percorsi rango union by rank gruppi
livello: avanzato
vedi: strutture.sd-union-find-cicli, strutture.sd-grafo-impl

### Passi

1. All’inizio ogni elemento è il genitore di se stesso e ha rango 0.
2. `trova(x)`: risali ai genitori fino alla radice; durante il ritorno fai puntare ogni nodo direttamente alla radice (compressione).
3. `unisci(a, b)`: trova le due radici; se sono uguali sono già nello stesso gruppo.
4. Attacca la radice di rango minore sotto quella di rango maggiore.
5. Se i ranghi sono uguali, aumenta di uno il rango della radice rimasta.

```js
class UnionFind {
  constructor(n) {
    this.genitore = Array.from({ length: n }, (_, i) => i)
    this.rango = new Array(n).fill(0)
    this.componenti = n
  }

  trova(x) {
    if (this.genitore[x] !== x) this.genitore[x] = this.trova(this.genitore[x])
    return this.genitore[x]
  }

  unisci(a, b) {
    let ra = this.trova(a)
    let rb = this.trova(b)
    if (ra === rb) return false
    if (this.rango[ra] < this.rango[rb]) [ra, rb] = [rb, ra]
    this.genitore[rb] = ra
    if (this.rango[ra] === this.rango[rb]) this.rango[ra]++
    this.componenti--
    return true
  }
}

const uf = new UnionFind(8)
for (const [a, b] of [[0, 1], [2, 3], [1, 3], [4, 5]]) uf.unisci(a, b)
const esito = (b) => (b ? 'vero' : 'falso')
console.log(esito(uf.trova(0) === uf.trova(3)), esito(uf.trova(0) === uf.trova(4)))
console.log(uf.componenti)
console.log(uf.genitore.join(' '))
```

```python
class UnionFind:
    def __init__(self, n):
        self.genitore = list(range(n))
        self.rango = [0] * n
        self.componenti = n

    def trova(self, x):
        if self.genitore[x] != x:
            self.genitore[x] = self.trova(self.genitore[x])
        return self.genitore[x]

    def unisci(self, a, b):
        ra, rb = self.trova(a), self.trova(b)
        if ra == rb:
            return False
        if self.rango[ra] < self.rango[rb]:
            ra, rb = rb, ra
        self.genitore[rb] = ra
        if self.rango[ra] == self.rango[rb]:
            self.rango[ra] += 1
        self.componenti -= 1
        return True


def esito(b):
    return 'vero' if b else 'falso'


uf = UnionFind(8)
for a, b in [(0, 1), (2, 3), (1, 3), (4, 5)]:
    uf.unisci(a, b)
print(esito(uf.trova(0) == uf.trova(3)), esito(uf.trova(0) == uf.trova(4)))
print(uf.componenti)
print(' '.join(map(str, uf.genitore)))
```

```c
#include <stdio.h>

#define N 8

int genitore[N];
int rango[N];
int componenti = N;

int trova(int x) {
    if (genitore[x] != x) genitore[x] = trova(genitore[x]);
    return genitore[x];
}

int unisci(int a, int b) {
    int ra = trova(a), rb = trova(b);
    if (ra == rb) return 0;
    if (rango[ra] < rango[rb]) {
        int temporaneo = ra;
        ra = rb;
        rb = temporaneo;
    }
    genitore[rb] = ra;
    if (rango[ra] == rango[rb]) rango[ra]++;
    componenti--;
    return 1;
}

int main(void) {
    for (int i = 0; i < N; i++) genitore[i] = i;
    int coppie[][2] = { {0, 1}, {2, 3}, {1, 3}, {4, 5} };
    for (int k = 0; k < 4; k++) unisci(coppie[k][0], coppie[k][1]);
    printf("%s %s\n", trova(0) == trova(3) ? "vero" : "falso", trova(0) == trova(4) ? "vero" : "falso");
    printf("%d\n", componenti);
    for (int i = 0; i < N; i++) printf(i < N - 1 ? "%d " : "%d\n", genitore[i]);
    return 0;
}
```

```uscita
vero falso
4
0 0 0 0 4 4 6 7
```

## Trovare cicli e componenti con union-find {#sd-union-find-cicli}
tipo: algoritmo
cosa: Scorre gli archi: se i due estremi sono già nello stesso gruppo, l’arco chiude un ciclo; alla fine i gruppi rimasti sono le componenti connesse.
tempo: O(m α(n))
spazio: O(n)
cerca: ciclo cycle detection componenti connesse connected components grafo non orientato archi
livello: avanzato
vedi: strutture.sd-union-find-impl, strutture.sd-grafo-bfs

### Passi

1. Crea un union-find con un elemento per nodo.
2. Per ogni arco chiama `unisci` sui due estremi.
3. Se `unisci` risponde che erano già uniti, quell’arco chiude un ciclo: annotalo.
4. Alla fine il numero di componenti è il numero di gruppi rimasti.

```js
const genitore = Array.from({ length: 7 }, (_, i) => i)
const trova = (x) => (genitore[x] === x ? x : (genitore[x] = trova(genitore[x])))

let componenti = 7
const cicli = []
for (const [a, b] of [[0, 1], [1, 2], [3, 4], [2, 0]]) {
  const ra = trova(a)
  const rb = trova(b)
  if (ra === rb) {
    cicli.push(`${a}-${b}`)
  } else {
    genitore[rb] = ra
    componenti--
  }
}
console.log('ciclo:', cicli.join(' '))
console.log('componenti:', componenti)
```

```python
genitore = list(range(7))


def trova(x):
    if genitore[x] != x:
        genitore[x] = trova(genitore[x])
    return genitore[x]


componenti = 7
cicli = []
for a, b in [(0, 1), (1, 2), (3, 4), (2, 0)]:
    ra, rb = trova(a), trova(b)
    if ra == rb:
        cicli.append(f'{a}-{b}')
    else:
        genitore[rb] = ra
        componenti -= 1
print('ciclo:', ' '.join(cicli))
print('componenti:', componenti)
```

```c
#include <stdio.h>

int genitore[7];

int trova(int x) {
    if (genitore[x] != x) genitore[x] = trova(genitore[x]);
    return genitore[x];
}

int main(void) {
    for (int i = 0; i < 7; i++) genitore[i] = i;
    int componenti = 7;
    int archi[][2] = { {0, 1}, {1, 2}, {3, 4}, {2, 0} };
    printf("ciclo:");
    for (int k = 0; k < 4; k++) {
        int a = archi[k][0], b = archi[k][1];
        int ra = trova(a), rb = trova(b);
        if (ra == rb) {
            printf(" %d-%d", a, b);
        } else {
            genitore[rb] = ra;
            componenti--;
        }
    }
    printf("\ncomponenti: %d\n", componenti);
    return 0;
}
```

```uscita
ciclo: 2-0
componenti: 4
```
