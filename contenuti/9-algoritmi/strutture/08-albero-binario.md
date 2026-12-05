---
argomento: albero-binario
titolo: Alberi binari di ricerca
intro: Ogni nodo ha al massimo due figli: a sinistra i valori minori, a destra i maggiori. Cerca e inserisci costano O(altezza), la visita completa O(n).
---

## Costruire un albero binario di ricerca {#sd-bst-impl}
tipo: algoritmo
cosa: Inserisce valori in un albero ordinato (minori a sinistra, maggiori a destra), li cerca e li legge in ordine con la visita simmetrica.
tempo: inserisci/cerca O(h), visita in ordine O(n); h = log n se bilanciato, n nel caso peggiore
spazio: O(n)
cerca: BST binary search tree albero ricerca inserimento visita in ordine inorder
livello: medio
vedi: strutture.sd-successivo-java, strutture.sd-hash-java

### Passi

1. Un nodo ha un valore e due figli (sinistro e destro), inizialmente vuoti.
2. Inserisci: parti dalla radice; vai a sinistra se il valore è minore, a destra se è maggiore, finché trovi un posto vuoto.
3. Cerca: stesso percorso; se arrivi a un posto vuoto il valore non c’è.
4. Visita in ordine: prima il sottoalbero sinistro, poi il nodo, poi il destro.
5. La visita in ordine di un albero di ricerca dà i valori in ordine crescente.

```js
function inserisci(nodo, valore) {
  if (!nodo) return { valore, sinistro: null, destro: null }
  if (valore < nodo.valore) nodo.sinistro = inserisci(nodo.sinistro, valore)
  else if (valore > nodo.valore) nodo.destro = inserisci(nodo.destro, valore)
  return nodo
}

function cerca(nodo, valore) {
  while (nodo) {
    if (valore === nodo.valore) return true
    nodo = valore < nodo.valore ? nodo.sinistro : nodo.destro
  }
  return false
}

function inOrdine(nodo, uscita = []) {
  if (nodo) {
    inOrdine(nodo.sinistro, uscita)
    uscita.push(nodo.valore)
    inOrdine(nodo.destro, uscita)
  }
  return uscita
}

let radice = null
for (const v of [50, 30, 70, 20, 40, 60, 80]) radice = inserisci(radice, v)
console.log(inOrdine(radice).join(' '))
console.log(cerca(radice, 60) ? 'vero' : 'falso', cerca(radice, 65) ? 'vero' : 'falso')
```

```python
class Nodo:
    def __init__(self, valore):
        self.valore = valore
        self.sinistro = None
        self.destro = None


def inserisci(nodo, valore):
    if nodo is None:
        return Nodo(valore)
    if valore < nodo.valore:
        nodo.sinistro = inserisci(nodo.sinistro, valore)
    elif valore > nodo.valore:
        nodo.destro = inserisci(nodo.destro, valore)
    return nodo


def cerca(nodo, valore):
    while nodo:
        if valore == nodo.valore:
            return True
        nodo = nodo.sinistro if valore < nodo.valore else nodo.destro
    return False


def in_ordine(nodo, uscita):
    if nodo:
        in_ordine(nodo.sinistro, uscita)
        uscita.append(nodo.valore)
        in_ordine(nodo.destro, uscita)
    return uscita


radice = None
for v in [50, 30, 70, 20, 40, 60, 80]:
    radice = inserisci(radice, v)
print(' '.join(map(str, in_ordine(radice, []))))
print('vero' if cerca(radice, 60) else 'falso', 'vero' if cerca(radice, 65) else 'falso')
```

```c
#include <stdio.h>
#include <stdlib.h>

typedef struct Nodo {
    int valore;
    struct Nodo *sinistro;
    struct Nodo *destro;
} Nodo;

Nodo *inserisci(Nodo *nodo, int valore) {
    if (!nodo) {
        nodo = calloc(1, sizeof *nodo);
        nodo->valore = valore;
    } else if (valore < nodo->valore) {
        nodo->sinistro = inserisci(nodo->sinistro, valore);
    } else if (valore > nodo->valore) {
        nodo->destro = inserisci(nodo->destro, valore);
    }
    return nodo;
}

int cerca(const Nodo *nodo, int valore) {
    while (nodo) {
        if (valore == nodo->valore) return 1;
        nodo = valore < nodo->valore ? nodo->sinistro : nodo->destro;
    }
    return 0;
}

int in_ordine(const Nodo *nodo, int *uscita, int quanti) {
    if (!nodo) return quanti;
    quanti = in_ordine(nodo->sinistro, uscita, quanti);
    uscita[quanti++] = nodo->valore;
    return in_ordine(nodo->destro, uscita, quanti);
}

void libera(Nodo *nodo) {
    if (!nodo) return;
    libera(nodo->sinistro);
    libera(nodo->destro);
    free(nodo);
}

int main(void) {
    Nodo *radice = NULL;
    int valori[] = { 50, 30, 70, 20, 40, 60, 80 };
    for (int i = 0; i < 7; i++) radice = inserisci(radice, valori[i]);
    int uscita[16];
    int quanti = in_ordine(radice, uscita, 0);
    for (int i = 0; i < quanti; i++) printf(i < quanti - 1 ? "%d " : "%d\n", uscita[i]);
    printf("%s %s\n", cerca(radice, 60) ? "vero" : "falso", cerca(radice, 65) ? "vero" : "falso");
    libera(radice);
    return 0;
}
```

```java
import java.util.ArrayList;
import java.util.List;

class Albero {
    private static class Nodo {
        final int valore;
        Nodo sinistro;
        Nodo destro;

        Nodo(int valore) {
            this.valore = valore;
        }
    }

    private Nodo radice;

    void inserisci(int valore) {
        radice = inserisci(radice, valore);
    }

    private Nodo inserisci(Nodo nodo, int valore) {
        if (nodo == null) return new Nodo(valore);
        if (valore < nodo.valore) nodo.sinistro = inserisci(nodo.sinistro, valore);
        else if (valore > nodo.valore) nodo.destro = inserisci(nodo.destro, valore);
        return nodo;
    }

    boolean cerca(int valore) {
        Nodo nodo = radice;
        while (nodo != null) {
            if (valore == nodo.valore) return true;
            nodo = valore < nodo.valore ? nodo.sinistro : nodo.destro;
        }
        return false;
    }

    List<Integer> inOrdine() {
        var uscita = new ArrayList<Integer>();
        visita(radice, uscita);
        return uscita;
    }

    private void visita(Nodo nodo, List<Integer> uscita) {
        if (nodo == null) return;
        visita(nodo.sinistro, uscita);
        uscita.add(nodo.valore);
        visita(nodo.destro, uscita);
    }
}

var albero = new Albero();
for (int v : new int[] {50, 30, 70, 20, 40, 60, 80}) albero.inserisci(v);
System.out.println(String.join(" ", albero.inOrdine().stream().map(String::valueOf).toList()));
System.out.println((albero.cerca(60) ? "vero" : "falso") + " " + (albero.cerca(65) ? "vero" : "falso"));
```

```rust
struct Nodo {
    valore: i32,
    sinistro: Option<Box<Nodo>>,
    destro: Option<Box<Nodo>>,
}

fn inserisci(nodo: Option<Box<Nodo>>, valore: i32) -> Option<Box<Nodo>> {
    match nodo {
        None => Some(Box::new(Nodo { valore, sinistro: None, destro: None })),
        Some(mut n) => {
            if valore < n.valore {
                n.sinistro = inserisci(n.sinistro.take(), valore);
            } else if valore > n.valore {
                n.destro = inserisci(n.destro.take(), valore);
            }
            Some(n)
        }
    }
}

fn cerca(mut nodo: &Option<Box<Nodo>>, valore: i32) -> bool {
    while let Some(n) = nodo {
        if valore == n.valore {
            return true;
        }
        nodo = if valore < n.valore { &n.sinistro } else { &n.destro };
    }
    false
}

fn in_ordine(nodo: &Option<Box<Nodo>>, uscita: &mut Vec<i32>) {
    if let Some(n) = nodo {
        in_ordine(&n.sinistro, uscita);
        uscita.push(n.valore);
        in_ordine(&n.destro, uscita);
    }
}

fn main() {
    let mut radice = None;
    for v in [50, 30, 70, 20, 40, 60, 80] {
        radice = inserisci(radice, v);
    }
    let mut uscita = Vec::new();
    in_ordine(&radice, &mut uscita);
    let testo: Vec<String> = uscita.iter().map(|v| v.to_string()).collect();
    println!("{}", testo.join(" "));
    let esito = |trovato: bool| if trovato { "vero" } else { "falso" };
    println!("{} {}", esito(cerca(&radice, 60)), esito(cerca(&radice, 65)));
}
```

```uscita
20 30 40 50 60 70 80
vero falso
```

## Visitare un albero per livelli {#sd-albero-livelli}
tipo: algoritmo
cosa: Visita in ampiezza: prima la radice, poi i suoi figli, poi i nipoti, usando una coda; stampa un livello per riga.
tempo: O(n)
spazio: O(n)
cerca: level order BFS ampiezza livelli coda albero visita breadth-first
livello: medio
vedi: strutture.sd-bst-impl, strutture.sd-coda-circolare

### Passi

1. Metti la radice in una coda.
2. Finché la coda non è vuota, leggi quanti nodi contiene: sono tutti del livello corrente.
3. Togli quei nodi uno alla volta e registra il loro valore.
4. Per ogni nodo tolto accoda i suoi figli, sinistro prima del destro.
5. Stampa il livello e ripeti.

```js
const nodo = (valore, sinistro = null, destro = null) => ({ valore, sinistro, destro })
const radice = nodo(50, nodo(30, nodo(20), nodo(40)), nodo(70, nodo(60), nodo(80)))

const coda = [radice]
while (coda.length > 0) {
  const quanti = coda.length
  const livello = []
  for (let k = 0; k < quanti; k++) {
    const corrente = coda.shift()
    livello.push(corrente.valore)
    if (corrente.sinistro) coda.push(corrente.sinistro)
    if (corrente.destro) coda.push(corrente.destro)
  }
  console.log(livello.join(' '))
}
```

```python
from collections import deque


class Nodo:
    def __init__(self, valore, sinistro=None, destro=None):
        self.valore = valore
        self.sinistro = sinistro
        self.destro = destro


radice = Nodo(50, Nodo(30, Nodo(20), Nodo(40)), Nodo(70, Nodo(60), Nodo(80)))

coda = deque([radice])
while coda:
    livello = []
    for _ in range(len(coda)):
        corrente = coda.popleft()
        livello.append(str(corrente.valore))
        if corrente.sinistro:
            coda.append(corrente.sinistro)
        if corrente.destro:
            coda.append(corrente.destro)
    print(' '.join(livello))
```

```c
#include <stdio.h>

typedef struct Nodo {
    int valore;
    struct Nodo *sinistro;
    struct Nodo *destro;
} Nodo;

int main(void) {
    Nodo f1 = { 20, NULL, NULL }, f2 = { 40, NULL, NULL };
    Nodo f3 = { 60, NULL, NULL }, f4 = { 80, NULL, NULL };
    Nodo a = { 30, &f1, &f2 }, b = { 70, &f3, &f4 };
    Nodo radice = { 50, &a, &b };

    Nodo *coda[16];
    int testa = 0, fine = 0;
    coda[fine++] = &radice;
    while (testa < fine) {
        int quanti = fine - testa;
        for (int k = 0; k < quanti; k++) {
            Nodo *corrente = coda[testa++];
            printf(k < quanti - 1 ? "%d " : "%d\n", corrente->valore);
            if (corrente->sinistro) coda[fine++] = corrente->sinistro;
            if (corrente->destro) coda[fine++] = corrente->destro;
        }
    }
    return 0;
}
```

```uscita
50
30 70
20 40 60 80
```

## Calcolare altezza e numero di nodi di un albero {#sd-albero-altezza}
tipo: algoritmo
cosa: Con la ricorsione l’altezza è 1 più la maggiore delle altezze dei due figli; i nodi si contano sommando i due sottoalberi più la radice.
tempo: O(n)
spazio: O(h)
cerca: altezza profondità height depth conta nodi ricorsione albero
livello: base
vedi: strutture.sd-bst-impl

### Passi

1. Un albero vuoto ha altezza 0 e 0 nodi.
2. Calcola ricorsivamente altezza e nodi del sottoalbero sinistro e del destro.
3. L’altezza è 1 più il massimo delle due altezze.
4. I nodi sono 1 più la somma dei due conteggi.

```js
const nodo = (valore, sinistro = null, destro = null) => ({ valore, sinistro, destro })
const radice = nodo(50, nodo(30, nodo(20), nodo(40)), nodo(70, nodo(60), nodo(80)))

const altezza = (n) => (n ? 1 + Math.max(altezza(n.sinistro), altezza(n.destro)) : 0)
const conta = (n) => (n ? 1 + conta(n.sinistro) + conta(n.destro) : 0)

console.log(altezza(radice), conta(radice))
```

```python
class Nodo:
    def __init__(self, valore, sinistro=None, destro=None):
        self.valore = valore
        self.sinistro = sinistro
        self.destro = destro


def altezza(n):
    return 1 + max(altezza(n.sinistro), altezza(n.destro)) if n else 0


def conta(n):
    return 1 + conta(n.sinistro) + conta(n.destro) if n else 0


radice = Nodo(50, Nodo(30, Nodo(20), Nodo(40)), Nodo(70, Nodo(60), Nodo(80)))
print(altezza(radice), conta(radice))
```

```c
#include <stdio.h>

typedef struct Nodo {
    int valore;
    struct Nodo *sinistro;
    struct Nodo *destro;
} Nodo;

int altezza(const Nodo *n) {
    if (!n) return 0;
    int s = altezza(n->sinistro);
    int d = altezza(n->destro);
    return 1 + (s > d ? s : d);
}

int conta(const Nodo *n) {
    return n ? 1 + conta(n->sinistro) + conta(n->destro) : 0;
}

int main(void) {
    Nodo f1 = { 20, NULL, NULL }, f2 = { 40, NULL, NULL };
    Nodo f3 = { 60, NULL, NULL }, f4 = { 80, NULL, NULL };
    Nodo a = { 30, &f1, &f2 }, b = { 70, &f3, &f4 };
    Nodo radice = { 50, &a, &b };
    printf("%d %d\n", altezza(&radice), conta(&radice));
    return 0;
}
```

```uscita
3 7
```
