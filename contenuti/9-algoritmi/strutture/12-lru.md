---
argomento: lru
titolo: Cache LRU
intro: Una cache a capienza fissa che, quando è piena, butta via l’elemento usato meno di recente.
---

## Fare una cache LRU in Python con OrderedDict {#sd-lru-ordereddict}
sintassi: cache.move_to_end(chiave) · cache.popitem(last=False)
cosa: `OrderedDict` ricorda l’ordine: `move_to_end` segna una voce come usata e `popitem(last=False)` toglie la più vecchia, tutto in O(1).
cerca: OrderedDict move_to_end popitem LRU cache least recently used collections
concetto: struttura.cache-lru
livello: medio
vedi: py.ordereddict-sposta, strutture.sd-lru-impl

```python
from collections import OrderedDict

cache = OrderedDict([('a', 1), ('b', 2), ('c', 3)])
cache.move_to_end('a')
cache['d'] = 4
cache.popitem(last=False)
print(list(cache))
```

```uscita
['c', 'a', 'd']
```

## Fare una cache LRU in Java con LinkedHashMap {#sd-lru-java}
sintassi: new LinkedHashMap<>(16, 0.75f, true) { removeEldestEntry(…) }
cosa: Con il terzo parametro `true` la `LinkedHashMap` ordina per ultimo accesso; `removeEldestEntry` toglie la voce più vecchia quando si supera la capacità.
cerca: LinkedHashMap removeEldestEntry accessOrder LRU cache least recently used
concetto: struttura.cache-lru
livello: medio
vedi: strutture.sd-lru-impl

```java
import java.util.LinkedHashMap;
import java.util.Map;

var cache = new LinkedHashMap<String, Integer>(16, 0.75f, true) {
    protected boolean removeEldestEntry(Map.Entry<String, Integer> e) {
        return size() > 2;
    }
};
cache.put("a", 1);
cache.put("b", 2);
cache.get("a");
cache.put("c", 3);
System.out.println(cache.keySet());
```

```uscita
[a, c]
```

## Fare una cache LRU in JavaScript con Map {#sd-lru-js}
sintassi: mappa.delete(chiave); mappa.set(chiave, valore); mappa.keys().next().value
cosa: Una `Map` ricorda l’ordine di inserimento: rimettere una chiave in fondo la segna come recente, la prima chiave è la più vecchia.
cerca: Map delete set keys next LRU cache least recently used ordine inserimento
concetto: struttura.cache-lru
livello: medio
vedi: strutture.sd-lru-impl

```js
const cache = new Map([['a', 1], ['b', 2]])
const leggi = (chiave) => {
  const valore = cache.get(chiave)
  cache.delete(chiave)
  cache.set(chiave, valore)
  return valore
}
leggi('a')
cache.set('c', 3)
cache.delete(cache.keys().next().value)
console.log([...cache.keys()])
```

```uscita
[ 'a', 'c' ]
```

## Ricordare le ultime chiamate con lru_cache {#sd-lru-cache-python}
sintassi: @functools.lru_cache(maxsize=n)
cosa: Il decoratore salva il risultato per ogni argomento e, oltre `maxsize` voci, scarta quella usata meno di recente; `cache_info()` conta i successi.
cerca: lru_cache functools decoratore memoizzazione maxsize cache_info hits
livello: base
vedi: py.decoratore-lru-cache, strutture.sd-lru-ordereddict

```python
from functools import lru_cache


@lru_cache(maxsize=2)
def quadrato(n):
    print('calcolo', n)
    return n * n


for n in (2, 2, 3, 4, 2):
    quadrato(n)
print(quadrato.cache_info().hits)
```

```uscita
calcolo 2
calcolo 3
calcolo 4
calcolo 2
1
```

## Costruire una cache LRU con mappa e lista doppia {#sd-lru-impl}
tipo: algoritmo
cosa: Una mappa trova il nodo in O(1) e una lista doppia tiene l’ordine d’uso: in testa il più recente, in coda il meno recente.
tempo: get O(1), put O(1)
spazio: O(capacità)
cerca: LRU cache least recently used lista doppia hash map eviction sentinelle
livello: avanzato
vedi: strutture.sd-lru-java, strutture.sd-hash-js

### Passi

1. La mappa associa ogni chiave al suo nodo nella lista; due nodi sentinella segnano testa e coda.
2. `get`: se la chiave manca restituisci -1; altrimenti stacca il nodo e rimettilo subito dopo la testa.
3. `put` su chiave presente: aggiorna il valore e riporta il nodo davanti.
4. `put` su chiave nuova con la cache piena: stacca il nodo prima della sentinella di coda e toglilo dalla mappa.
5. Crea il nuovo nodo, registralo nella mappa e mettilo davanti.

```js
class Nodo {
  constructor(chiave, valore) {
    this.chiave = chiave
    this.valore = valore
    this.prima = null
    this.dopo = null
  }
}

class CacheLru {
  constructor(capacita) {
    this.capacita = capacita
    this.mappa = new Map()
    this.testa = new Nodo(0, 0)
    this.coda = new Nodo(0, 0)
    this.testa.dopo = this.coda
    this.coda.prima = this.testa
  }

  stacca(nodo) {
    nodo.prima.dopo = nodo.dopo
    nodo.dopo.prima = nodo.prima
  }

  davanti(nodo) {
    nodo.dopo = this.testa.dopo
    nodo.prima = this.testa
    this.testa.dopo.prima = nodo
    this.testa.dopo = nodo
  }

  get(chiave) {
    const nodo = this.mappa.get(chiave)
    if (!nodo) return -1
    this.stacca(nodo)
    this.davanti(nodo)
    return nodo.valore
  }

  put(chiave, valore) {
    let nodo = this.mappa.get(chiave)
    if (nodo) {
      nodo.valore = valore
      this.stacca(nodo)
    } else {
      if (this.mappa.size === this.capacita) {
        const vecchio = this.coda.prima
        this.stacca(vecchio)
        this.mappa.delete(vecchio.chiave)
      }
      nodo = new Nodo(chiave, valore)
      this.mappa.set(chiave, nodo)
    }
    this.davanti(nodo)
  }
}

const cache = new CacheLru(2)
cache.put(1, 10)
cache.put(2, 20)
console.log(cache.get(1))
cache.put(3, 30)
console.log(cache.get(2))
console.log(cache.get(3))
cache.put(4, 40)
console.log(cache.get(1), cache.get(3), cache.get(4))
```

```python
class Nodo:
    def __init__(self, chiave, valore):
        self.chiave = chiave
        self.valore = valore
        self.prima = None
        self.dopo = None


class CacheLru:
    def __init__(self, capacita):
        self.capacita = capacita
        self.mappa = {}
        self.testa = Nodo(0, 0)
        self.coda = Nodo(0, 0)
        self.testa.dopo = self.coda
        self.coda.prima = self.testa

    def stacca(self, nodo):
        nodo.prima.dopo = nodo.dopo
        nodo.dopo.prima = nodo.prima

    def davanti(self, nodo):
        nodo.dopo = self.testa.dopo
        nodo.prima = self.testa
        self.testa.dopo.prima = nodo
        self.testa.dopo = nodo

    def get(self, chiave):
        nodo = self.mappa.get(chiave)
        if nodo is None:
            return -1
        self.stacca(nodo)
        self.davanti(nodo)
        return nodo.valore

    def put(self, chiave, valore):
        nodo = self.mappa.get(chiave)
        if nodo:
            nodo.valore = valore
            self.stacca(nodo)
        else:
            if len(self.mappa) == self.capacita:
                vecchio = self.coda.prima
                self.stacca(vecchio)
                del self.mappa[vecchio.chiave]
            nodo = Nodo(chiave, valore)
            self.mappa[chiave] = nodo
        self.davanti(nodo)


cache = CacheLru(2)
cache.put(1, 10)
cache.put(2, 20)
print(cache.get(1))
cache.put(3, 30)
print(cache.get(2))
print(cache.get(3))
cache.put(4, 40)
print(cache.get(1), cache.get(3), cache.get(4))
```

```c
#include <stdio.h>
#include <stdlib.h>

#define CHIAVI 16

typedef struct Nodo {
    int chiave;
    int valore;
    struct Nodo *prima;
    struct Nodo *dopo;
} Nodo;

typedef struct {
    Nodo *mappa[CHIAVI];
    Nodo testa;
    Nodo coda;
    int capacita;
    int dimensione;
} Cache;

static void stacca(Nodo *n) {
    n->prima->dopo = n->dopo;
    n->dopo->prima = n->prima;
}

static void davanti(Cache *c, Nodo *n) {
    n->dopo = c->testa.dopo;
    n->prima = &c->testa;
    c->testa.dopo->prima = n;
    c->testa.dopo = n;
}

void inizia(Cache *c, int capacita) {
    *c = (Cache){ .capacita = capacita };
    c->testa.dopo = &c->coda;
    c->coda.prima = &c->testa;
}

int get(Cache *c, int chiave) {
    Nodo *n = c->mappa[chiave];
    if (!n) return -1;
    stacca(n);
    davanti(c, n);
    return n->valore;
}

void put(Cache *c, int chiave, int valore) {
    Nodo *n = c->mappa[chiave];
    if (n) {
        n->valore = valore;
        stacca(n);
    } else {
        if (c->dimensione == c->capacita) {
            Nodo *vecchio = c->coda.prima;
            stacca(vecchio);
            c->mappa[vecchio->chiave] = NULL;
            free(vecchio);
            c->dimensione--;
        }
        n = malloc(sizeof *n);
        n->chiave = chiave;
        n->valore = valore;
        c->mappa[chiave] = n;
        c->dimensione++;
    }
    davanti(c, n);
}

int main(void) {
    Cache cache;
    inizia(&cache, 2);
    put(&cache, 1, 10);
    put(&cache, 2, 20);
    printf("%d\n", get(&cache, 1));
    put(&cache, 3, 30);
    printf("%d\n", get(&cache, 2));
    printf("%d\n", get(&cache, 3));
    put(&cache, 4, 40);
    int a = get(&cache, 1), b = get(&cache, 3), d = get(&cache, 4);
    printf("%d %d %d\n", a, b, d);
    return 0;
}
```

```java
import java.util.HashMap;
import java.util.Map;

class CacheLru {
    private static class Nodo {
        final int chiave;
        int valore;
        Nodo prima;
        Nodo dopo;

        Nodo(int chiave, int valore) {
            this.chiave = chiave;
            this.valore = valore;
        }
    }

    private final int capacita;
    private final Map<Integer, Nodo> mappa = new HashMap<>();
    private final Nodo testa = new Nodo(0, 0);
    private final Nodo coda = new Nodo(0, 0);

    CacheLru(int capacita) {
        this.capacita = capacita;
        testa.dopo = coda;
        coda.prima = testa;
    }

    private void stacca(Nodo n) {
        n.prima.dopo = n.dopo;
        n.dopo.prima = n.prima;
    }

    private void davanti(Nodo n) {
        n.dopo = testa.dopo;
        n.prima = testa;
        testa.dopo.prima = n;
        testa.dopo = n;
    }

    int get(int chiave) {
        Nodo n = mappa.get(chiave);
        if (n == null) return -1;
        stacca(n);
        davanti(n);
        return n.valore;
    }

    void put(int chiave, int valore) {
        Nodo n = mappa.get(chiave);
        if (n != null) {
            n.valore = valore;
            stacca(n);
        } else {
            if (mappa.size() == capacita) {
                Nodo vecchio = coda.prima;
                stacca(vecchio);
                mappa.remove(vecchio.chiave);
            }
            n = new Nodo(chiave, valore);
            mappa.put(chiave, n);
        }
        davanti(n);
    }
}

var cache = new CacheLru(2);
cache.put(1, 10);
cache.put(2, 20);
System.out.println(cache.get(1));
cache.put(3, 30);
System.out.println(cache.get(2));
System.out.println(cache.get(3));
cache.put(4, 40);
System.out.println(cache.get(1) + " " + cache.get(3) + " " + cache.get(4));
```

```rust
use std::collections::HashMap;

const TESTA: usize = 0;
const CODA: usize = 1;

struct Nodo {
    chiave: i32,
    valore: i32,
    prima: usize,
    dopo: usize,
}

struct CacheLru {
    capacita: usize,
    mappa: HashMap<i32, usize>,
    nodi: Vec<Nodo>,
}

impl CacheLru {
    fn new(capacita: usize) -> Self {
        let sentinella = || Nodo { chiave: 0, valore: 0, prima: TESTA, dopo: CODA };
        CacheLru { capacita, mappa: HashMap::new(), nodi: vec![sentinella(), sentinella()] }
    }

    fn stacca(&mut self, i: usize) {
        let (prima, dopo) = (self.nodi[i].prima, self.nodi[i].dopo);
        self.nodi[prima].dopo = dopo;
        self.nodi[dopo].prima = prima;
    }

    fn davanti(&mut self, i: usize) {
        let primo = self.nodi[TESTA].dopo;
        self.nodi[i].prima = TESTA;
        self.nodi[i].dopo = primo;
        self.nodi[primo].prima = i;
        self.nodi[TESTA].dopo = i;
    }

    fn get(&mut self, chiave: i32) -> i32 {
        let Some(&i) = self.mappa.get(&chiave) else { return -1 };
        self.stacca(i);
        self.davanti(i);
        self.nodi[i].valore
    }

    fn put(&mut self, chiave: i32, valore: i32) {
        if let Some(&i) = self.mappa.get(&chiave) {
            self.nodi[i].valore = valore;
            self.stacca(i);
            self.davanti(i);
            return;
        }
        let i = if self.mappa.len() == self.capacita {
            let vecchio = self.nodi[CODA].prima;
            self.stacca(vecchio);
            self.mappa.remove(&self.nodi[vecchio].chiave);
            self.nodi[vecchio].chiave = chiave;
            self.nodi[vecchio].valore = valore;
            vecchio
        } else {
            self.nodi.push(Nodo { chiave, valore, prima: TESTA, dopo: CODA });
            self.nodi.len() - 1
        };
        self.mappa.insert(chiave, i);
        self.davanti(i);
    }
}

fn main() {
    let mut cache = CacheLru::new(2);
    cache.put(1, 10);
    cache.put(2, 20);
    println!("{}", cache.get(1));
    cache.put(3, 30);
    println!("{}", cache.get(2));
    println!("{}", cache.get(3));
    cache.put(4, 40);
    let (a, b, c) = (cache.get(1), cache.get(3), cache.get(4));
    println!("{a} {b} {c}");
}
```

```uscita
10
-1
30
-1 30 40
```
