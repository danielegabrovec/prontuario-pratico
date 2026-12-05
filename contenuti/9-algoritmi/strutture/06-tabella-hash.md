---
argomento: tabella-hash
titolo: Tabella hash e mappe
intro: Chiave e valore con accesso in tempo medio O(1); le mappe ad albero tengono le chiavi in ordine al prezzo di O(log n).
---

## Usare una mappa hash in JavaScript {#sd-hash-js}
sintassi: new Map() · mappa.set(chiave, valore) · mappa.get(chiave) · mappa.has(chiave) · mappa.size
cosa: `Map` è una tabella hash con qualsiasi tipo di chiave: `set`, `get` e `has` costano O(1) in media e l’ordine è quello di inserimento.
cerca: Map set get has size dictionary hash map chiave valore
concetto: struttura.mappa-hash
livello: base
vedi: strutture.sd-tabella-hash-impl

```js
const eta = new Map()
eta.set('Anna', 34)
eta.set('Marco', 29)
eta.set('Anna', 35)
console.log(eta.get('Anna'), eta.has('Luca'), eta.size)
```

```uscita
35 false 2
```

## Usare una mappa hash in Python con dict {#sd-hash-python}
sintassi: mappa = {chiave: valore} · mappa[chiave] · chiave in mappa · len(mappa)
cosa: `dict` è una tabella hash: lettura, scrittura e `in` costano O(1) in media; dalla 3.7 mantiene l’ordine di inserimento.
cerca: dict hash map dizionario chiave valore in len
concetto: struttura.mappa-hash
livello: base
vedi: py.dizionario-crea, strutture.sd-tabella-hash-impl

Le chiavi devono essere hashable: stringhe, numeri e tuple sì, liste no.

```python
eta = {'Anna': 34, 'Marco': 29}
eta['Anna'] = 35
print(eta['Anna'], 'Luca' in eta, len(eta))
```

```uscita
35 False 2
```

## Usare una mappa hash in Java con HashMap {#sd-hash-java}
sintassi: HashMap<K, V> mappa = new HashMap<>(); put(k, v) · get(k) · containsKey(k) · size()
cosa: `HashMap` è la tabella hash di Java: `put`, `get` e `containsKey` costano O(1) in media; l’ordine di scorrimento non è definito.
cerca: HashMap put get containsKey size java.util dictionary hash
concetto: struttura.mappa-hash
livello: base
vedi: strutture.sd-tabella-hash-impl

Per usare un tuo tipo come chiave definisci insieme `equals` e `hashCode`.

```java
import java.util.HashMap;

var eta = new HashMap<String, Integer>();
eta.put("Anna", 34);
eta.put("Marco", 29);
eta.put("Anna", 35);
System.out.println(eta.get("Anna") + " " + eta.containsKey("Luca") + " " + eta.size());
```

```uscita
35 false 2
```

## Usare una mappa hash in C# con Dictionary {#sd-hash-csharp}
sintassi: Dictionary<K, V> mappa = new(); mappa[k] = v · mappa.ContainsKey(k) · mappa.TryGetValue(k, out v)
cosa: `Dictionary<TKey, TValue>` è la tabella hash di .NET: lettura e scrittura per chiave costano O(1) in media.
cerca: Dictionary ContainsKey TryGetValue Count indexer hash map
concetto: struttura.mappa-hash
livello: base
vedi: strutture.sd-tabella-hash-impl

Leggere una chiave assente con l’indicizzatore lancia `KeyNotFoundException`: usa `TryGetValue`.

```csharp
var eta = new Dictionary<string, int> { ["Anna"] = 34, ["Marco"] = 29 };
eta["Anna"] = 35;
Console.WriteLine($"{eta["Anna"]} {eta.ContainsKey("Luca")} {eta.Count}");
```

```uscita
35 False 2
```

## Usare una mappa hash in C++ con unordered_map {#sd-hash-cpp}
sintassi: std::unordered_map<K, V> mappa; mappa[k] = v · mappa.contains(k) · mappa.find(k) · mappa.size()
cosa: `std::unordered_map` è la tabella hash di C++: accesso in tempo medio O(1); `contains` (C++20) controlla senza inserire.
cerca: unordered_map contains find size operator[] hash map
concetto: struttura.mappa-hash
livello: base
vedi: strutture.sd-tabella-hash-impl

Con `mappa[k]` una chiave assente viene creata con il valore predefinito: per sola lettura usa `find` o `at`.

```cpp
#include <iostream>
#include <string>
#include <unordered_map>

std::unordered_map<std::string, int> eta{{"Anna", 34}, {"Marco", 29}};
eta["Anna"] = 35;
std::cout << std::boolalpha << eta["Anna"] << ' ' << eta.contains("Luca") << ' ' << eta.size() << '\n';
```

```uscita
35 false 2
```

## Usare una mappa hash in Rust con HashMap {#sd-hash-rust}
sintassi: HashMap<K, V>::new(); insert(k, v) · get(&k) → Option<&V> · contains_key(&k) · len()
cosa: `HashMap` è la tabella hash di Rust: `insert` sostituisce il valore di una chiave presente, `get` restituisce un `Option`.
cerca: HashMap insert get contains_key len entry std::collections hash map
concetto: struttura.mappa-hash
livello: base
vedi: strutture.sd-tabella-hash-impl

```rust
use std::collections::HashMap;

let mut eta = HashMap::new();
eta.insert("Anna", 34);
eta.insert("Marco", 29);
eta.insert("Anna", 35);
println!("{:?} {} {}", eta.get("Anna"), eta.contains_key("Luca"), eta.len());
```

```uscita
Some(35) false 2
```

## Usare una mappa hash in Go con map {#sd-hash-go}
sintassi: mappa := map[K]V{…} · mappa[k] = v · v, presente := mappa[k] · len(mappa)
cosa: `map` è la tabella hash di Go: leggere una chiave assente dà il valore zero, il secondo risultato (`ok`) dice se c’era.
cerca: map ok comma ok presente len make delete hash
concetto: struttura.mappa-hash
livello: base
vedi: go.mappa-ordinata, strutture.sd-tabella-hash-impl

```go
import "fmt"

eta := map[string]int{"Anna": 34, "Marco": 29}
eta["Anna"] = 35
_, trovato := eta["Luca"]
fmt.Println(eta["Anna"], trovato, len(eta))
```

```uscita
35 false 2
```

## Tenere le chiavi in ordine in Java con TreeMap {#sd-albero-java}
sintassi: TreeMap<K, V> mappa = new TreeMap<>(); firstKey() · floorKey(k) · ceilingKey(k)
cosa: `TreeMap` è un albero rosso-nero: `put` e `get` costano O(log n), le chiavi escono in ordine e si cercano il predecessore e il successore.
cerca: TreeMap firstKey floorKey ceilingKey ordinata sorted map albero rosso-nero
concetto: mappa.ordinata
livello: medio
vedi: java.mappa-ordinata

```java
import java.util.TreeMap;

var eta = new TreeMap<String, Integer>();
eta.put("Marco", 29);
eta.put("Anna", 34);
eta.put("Giulia", 41);
System.out.println(eta + " " + eta.firstKey() + " " + eta.floorKey("Fabio"));
```

```uscita
{Anna=34, Giulia=41, Marco=29} Anna Anna
```

## Tenere le chiavi in ordine in C++ con std::map {#sd-albero-cpp}
sintassi: std::map<K, V> mappa; lower_bound(k) · upper_bound(k) · begin()
cosa: `std::map` è un albero bilanciato: lo scorrimento esce in ordine e `lower_bound` trova la prima chiave maggiore o uguale in O(log n).
cerca: std::map lower_bound upper_bound ordinata sorted albero rosso-nero
concetto: mappa.ordinata
livello: medio
vedi: cpp.map-ordinata

```cpp
#include <iostream>
#include <map>
#include <string>

std::map<std::string, int> eta{{"Marco", 29}, {"Anna", 34}, {"Giulia", 41}};
for (const auto& [nome, anni] : eta) std::cout << nome << '=' << anni << ' ';
std::cout << eta.lower_bound("Fabio")->first << '\n';
```

```uscita
Anna=34 Giulia=41 Marco=29 Giulia
```

## Tenere le chiavi in ordine in Rust con BTreeMap {#sd-albero-rust}
sintassi: BTreeMap<K, V>::new(); insert(k, v) · range(a..b) · first_key_value()
cosa: `BTreeMap` tiene le chiavi ordinate: `range` scorre un intervallo di chiavi in O(log n + k).
cerca: BTreeMap range first_key_value ordinata sorted std::collections albero
concetto: mappa.ordinata
livello: medio
vedi: rust.btreemap-base

```rust
use std::collections::BTreeMap;

let mut eta = BTreeMap::new();
eta.insert("Marco", 29);
eta.insert("Anna", 34);
eta.insert("Giulia", 41);
println!("{:?}", eta);
println!("{:?}", eta.range("Fabio"..).next());
```

```uscita
{"Anna": 34, "Giulia": 41, "Marco": 29}
Some(("Giulia", 41))
```

## Stampare una mappa in ordine in JavaScript {#sd-hash-ordine-js}
sintassi: [...mappa.keys()].sort()
cosa: Una `Map` scorre in ordine di inserimento: per un output stabile ordina le chiavi prima di stampare.
cerca: Map keys sort ordinare chiavi output deterministico stampa
concetto: struttura.mappa-in-ordine
livello: base
vedi: strutture.sd-hash-js

Senza argomenti `sort` confronta come testo: con chiavi numeriche passa `(a, b) => a - b`.

```js
const eta = new Map([['Marco', 29], ['Anna', 34], ['Giulia', 41]])
const nomi = [...eta.keys()].sort()
console.log(nomi.map((nome) => `${nome}=${eta.get(nome)}`).join(' '))
```

```uscita
Anna=34 Giulia=41 Marco=29
```

## Stampare un dict in ordine in Python {#sd-hash-ordine-python}
sintassi: sorted(mappa.items())
cosa: `sorted` sulle coppie restituisce una lista ordinata per chiave: serve per un output stabile e prevedibile.
cerca: sorted items ordinare chiavi dict output deterministico stampa
concetto: struttura.mappa-in-ordine
livello: base
vedi: strutture.sd-hash-python

```python
eta = {'Marco': 29, 'Anna': 34, 'Giulia': 41}
print(sorted(eta.items()))
```

```uscita
[('Anna', 34), ('Giulia', 41), ('Marco', 29)]
```

## Stampare una map in ordine in Go {#sd-hash-ordine-go}
sintassi: chiavi := make([]string, 0, len(m)) · sort.Strings(chiavi)
cosa: Lo scorrimento di una `map` Go ha ordine casuale a ogni esecuzione: raccogli le chiavi, ordinale e leggi la mappa in quell’ordine.
cerca: map range sort.Strings ordine casuale chiavi output deterministico
concetto: struttura.mappa-in-ordine
livello: base
vedi: go.mappa-ordinata

```go
import (
	"fmt"
	"sort"
)

eta := map[string]int{"Marco": 29, "Anna": 34, "Giulia": 41}
nomi := make([]string, 0, len(eta))
for nome := range eta {
	nomi = append(nomi, nome)
}
sort.Strings(nomi)
for _, nome := range nomi {
	fmt.Print(nome, "=", eta[nome], " ")
}
fmt.Println(len(nomi))
```

```uscita
Anna=34 Giulia=41 Marco=29 3
```

## Costruire una tabella hash con concatenamento {#sd-tabella-hash-impl}
tipo: algoritmo
cosa: Un array di secchi: la funzione hash sceglie il secchio e ogni secchio è una lista delle coppie che ci finiscono.
tempo: put/get/rimuovi O(1) in media, O(n) nel caso peggiore
spazio: O(n)
cerca: hash table chaining concatenamento collisioni bucket funzione hash secchi
livello: medio
vedi: strutture.sd-hash-java, strutture.sd-hash-rust

La funzione hash è solo didattica e i secchi sono in numero fisso: una tabella vera usa un hash migliore e si ingrandisce (rehash) per restare O(1) in media.

### Passi

1. Crea un array di secchi vuoti; ogni secchio è una lista di coppie chiave-valore.
2. Hash: somma i codici dei caratteri della chiave e prendi il resto della divisione per il numero di secchi.
3. `put`: scorri il secchio; se trovi la chiave aggiorna il valore, altrimenti aggiungi la coppia.
4. `get`: scorri lo stesso secchio e restituisci il valore, oppure -1 se la chiave manca.
5. `rimuovi`: togli la coppia dal secchio e riduci la dimensione.

```js
class TabellaHash {
  constructor(secchi) {
    this.secchi = Array.from({ length: secchi }, () => [])
    this.dimensione = 0
  }

  indice(chiave) {
    let somma = 0
    for (const c of chiave) somma += c.charCodeAt(0)
    return somma % this.secchi.length
  }

  put(chiave, valore) {
    const secchio = this.secchi[this.indice(chiave)]
    for (const voce of secchio) {
      if (voce[0] === chiave) {
        voce[1] = valore
        return
      }
    }
    secchio.push([chiave, valore])
    this.dimensione++
  }

  get(chiave) {
    for (const [k, v] of this.secchi[this.indice(chiave)]) {
      if (k === chiave) return v
    }
    return -1
  }

  rimuovi(chiave) {
    const secchio = this.secchi[this.indice(chiave)]
    const posizione = secchio.findIndex(([k]) => k === chiave)
    if (posizione >= 0) {
      secchio.splice(posizione, 1)
      this.dimensione--
    }
  }

  stato() {
    return `${this.dimensione} ${this.secchi.map((s) => s.length).join(' ')}`
  }
}

const t = new TabellaHash(4)
t.put('Anna', 34)
t.put('Marco', 29)
t.put('Giulia', 41)
t.put('Anna', 35)
console.log(t.get('Anna'), t.get('Luca'))
console.log(t.stato())
t.rimuovi('Marco')
console.log(t.stato())
```

```python
class TabellaHash:
    def __init__(self, secchi):
        self.secchi = [[] for _ in range(secchi)]
        self.dimensione = 0

    def indice(self, chiave):
        return sum(ord(c) for c in chiave) % len(self.secchi)

    def put(self, chiave, valore):
        secchio = self.secchi[self.indice(chiave)]
        for voce in secchio:
            if voce[0] == chiave:
                voce[1] = valore
                return
        secchio.append([chiave, valore])
        self.dimensione += 1

    def get(self, chiave):
        for k, v in self.secchi[self.indice(chiave)]:
            if k == chiave:
                return v
        return -1

    def rimuovi(self, chiave):
        secchio = self.secchi[self.indice(chiave)]
        for posizione, voce in enumerate(secchio):
            if voce[0] == chiave:
                del secchio[posizione]
                self.dimensione -= 1
                return

    def stato(self):
        return f"{self.dimensione} " + ' '.join(str(len(s)) for s in self.secchi)


t = TabellaHash(4)
t.put('Anna', 34)
t.put('Marco', 29)
t.put('Giulia', 41)
t.put('Anna', 35)
print(t.get('Anna'), t.get('Luca'))
print(t.stato())
t.rimuovi('Marco')
print(t.stato())
```

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define SECCHI 4

typedef struct Voce {
    const char *chiave;
    int valore;
    struct Voce *successiva;
} Voce;

typedef struct {
    Voce *secchi[SECCHI];
    int dimensione;
} Tabella;

static int indice(const char *chiave) {
    int somma = 0;
    for (; *chiave; chiave++) somma += (unsigned char)*chiave;
    return somma % SECCHI;
}

void put(Tabella *t, const char *chiave, int valore) {
    for (Voce *v = t->secchi[indice(chiave)]; v; v = v->successiva) {
        if (strcmp(v->chiave, chiave) == 0) {
            v->valore = valore;
            return;
        }
    }
    Voce *nuova = malloc(sizeof *nuova);
    nuova->chiave = chiave;
    nuova->valore = valore;
    nuova->successiva = t->secchi[indice(chiave)];
    t->secchi[indice(chiave)] = nuova;
    t->dimensione++;
}

int get(const Tabella *t, const char *chiave) {
    for (const Voce *v = t->secchi[indice(chiave)]; v; v = v->successiva)
        if (strcmp(v->chiave, chiave) == 0) return v->valore;
    return -1;
}

void rimuovi(Tabella *t, const char *chiave) {
    Voce **p = &t->secchi[indice(chiave)];
    while (*p && strcmp((*p)->chiave, chiave) != 0) p = &(*p)->successiva;
    if (*p) {
        Voce *da_togliere = *p;
        *p = da_togliere->successiva;
        free(da_togliere);
        t->dimensione--;
    }
}

void stato(const Tabella *t) {
    printf("%d", t->dimensione);
    for (int i = 0; i < SECCHI; i++) {
        int n = 0;
        for (const Voce *v = t->secchi[i]; v; v = v->successiva) n++;
        printf(" %d", n);
    }
    printf("\n");
}

int main(void) {
    Tabella t = { .dimensione = 0 };
    put(&t, "Anna", 34);
    put(&t, "Marco", 29);
    put(&t, "Giulia", 41);
    put(&t, "Anna", 35);
    printf("%d %d\n", get(&t, "Anna"), get(&t, "Luca"));
    stato(&t);
    rimuovi(&t, "Marco");
    stato(&t);
    rimuovi(&t, "Anna");
    rimuovi(&t, "Giulia");
    return 0;
}
```

```java
import java.util.ArrayList;
import java.util.List;

class TabellaHash {
    private static class Coppia {
        final String chiave;
        int valore;

        Coppia(String chiave, int valore) {
            this.chiave = chiave;
            this.valore = valore;
        }
    }

    private final List<List<Coppia>> secchi = new ArrayList<>();
    private int dimensione = 0;

    TabellaHash(int numero) {
        for (int i = 0; i < numero; i++) secchi.add(new ArrayList<>());
    }

    private List<Coppia> secchio(String chiave) {
        int somma = 0;
        for (char c : chiave.toCharArray()) somma += c;
        return secchi.get(somma % secchi.size());
    }

    void put(String chiave, int valore) {
        for (Coppia v : secchio(chiave)) {
            if (v.chiave.equals(chiave)) {
                v.valore = valore;
                return;
            }
        }
        secchio(chiave).add(new Coppia(chiave, valore));
        dimensione++;
    }

    int get(String chiave) {
        for (Coppia v : secchio(chiave)) {
            if (v.chiave.equals(chiave)) return v.valore;
        }
        return -1;
    }

    void rimuovi(String chiave) {
        if (secchio(chiave).removeIf(v -> v.chiave.equals(chiave))) dimensione--;
    }

    String stato() {
        var testo = new StringBuilder(String.valueOf(dimensione));
        for (var lista : secchi) testo.append(' ').append(lista.size());
        return testo.toString();
    }
}

var t = new TabellaHash(4);
t.put("Anna", 34);
t.put("Marco", 29);
t.put("Giulia", 41);
t.put("Anna", 35);
System.out.println(t.get("Anna") + " " + t.get("Luca"));
System.out.println(t.stato());
t.rimuovi("Marco");
System.out.println(t.stato());
```

```rust
struct TabellaHash {
    secchi: Vec<Vec<(String, i32)>>,
    dimensione: usize,
}

impl TabellaHash {
    fn new(numero: usize) -> Self {
        TabellaHash { secchi: vec![Vec::new(); numero], dimensione: 0 }
    }

    fn indice(&self, chiave: &str) -> usize {
        chiave.bytes().map(|b| b as usize).sum::<usize>() % self.secchi.len()
    }

    fn put(&mut self, chiave: &str, valore: i32) {
        let i = self.indice(chiave);
        for voce in self.secchi[i].iter_mut() {
            if voce.0 == chiave {
                voce.1 = valore;
                return;
            }
        }
        self.secchi[i].push((chiave.to_string(), valore));
        self.dimensione += 1;
    }

    fn get(&self, chiave: &str) -> i32 {
        let i = self.indice(chiave);
        self.secchi[i].iter().find(|v| v.0 == chiave).map_or(-1, |v| v.1)
    }

    fn rimuovi(&mut self, chiave: &str) {
        let i = self.indice(chiave);
        if let Some(p) = self.secchi[i].iter().position(|v| v.0 == chiave) {
            self.secchi[i].remove(p);
            self.dimensione -= 1;
        }
    }

    fn stato(&self) -> String {
        let lunghezze: Vec<String> = self.secchi.iter().map(|s| s.len().to_string()).collect();
        format!("{} {}", self.dimensione, lunghezze.join(" "))
    }
}

fn main() {
    let mut t = TabellaHash::new(4);
    t.put("Anna", 34);
    t.put("Marco", 29);
    t.put("Giulia", 41);
    t.put("Anna", 35);
    println!("{} {}", t.get("Anna"), t.get("Luca"));
    println!("{}", t.stato());
    t.rimuovi("Marco");
    println!("{}", t.stato());
}
```

```uscita
35 -1
3 0 0 2 1
2 0 0 1 1
```
