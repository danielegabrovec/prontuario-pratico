---
argomento: ricerca
titolo: Ricerca
intro: Trovare un valore in un elenco: scorrendolo, dimezzandolo, o cercando il primo punto che rispetta una condizione.
---

## Ricerca lineare {#ricerca-lineare}
tipo: algoritmo
cosa: Scorre l’elenco dall’inizio e si ferma al primo elemento uguale a quello cercato; funziona su qualsiasi elenco, anche non ordinato.
tempo: O(n)
spazio: O(1)
cerca: linear search sequenziale scorrere indexOf trovare posizione elenco non ordinato
livello: base
vedi: algoritmi.ricerca-binaria

In media guarda metà dell’elenco, nel caso peggiore tutto. Per pochi elementi o dati non ordinati è la scelta giusta: ordinare costerebbe di più.

### Passi

1. Parti dal primo elemento.
2. Confrontalo con il valore cercato: se è uguale, restituisci la posizione.
3. Altrimenti passa al successivo.
4. Se arrivi in fondo senza trovarlo, restituisci -1.

```js
function ricercaLineare(elenco, cercato) {
  for (let i = 0; i < elenco.length; i++) {
    if (elenco[i] === cercato) return i
  }
  return -1
}

const nomi = ['Anna', 'Marco', 'Giulia', 'Luca', 'Sara']
console.log(ricercaLineare(nomi, 'Giulia'), ricercaLineare(nomi, 'Elena'))
```

```python
def ricerca_lineare(elenco, cercato):
    for i, valore in enumerate(elenco):
        if valore == cercato:
            return i
    return -1


nomi = ['Anna', 'Marco', 'Giulia', 'Luca', 'Sara']
print(ricerca_lineare(nomi, 'Giulia'), ricerca_lineare(nomi, 'Elena'))
```

```c
#include <stdio.h>
#include <string.h>

int ricerca_lineare(const char *elenco[], int n, const char *cercato) {
    for (int i = 0; i < n; i++) {
        if (strcmp(elenco[i], cercato) == 0) return i;
    }
    return -1;
}

int main(void) {
    const char *nomi[] = {"Anna", "Marco", "Giulia", "Luca", "Sara"};
    int n = sizeof nomi / sizeof nomi[0];
    printf("%d %d\n", ricerca_lineare(nomi, n, "Giulia"), ricerca_lineare(nomi, n, "Elena"));
}
```

```cpp
#include <print>
#include <string>
#include <vector>

int ricerca_lineare(const std::vector<std::string>& elenco, const std::string& cercato) {
    for (std::size_t i = 0; i < elenco.size(); ++i) {
        if (elenco[i] == cercato) return static_cast<int>(i);
    }
    return -1;
}

int main() {
    std::vector<std::string> nomi{"Anna", "Marco", "Giulia", "Luca", "Sara"};
    std::println("{} {}", ricerca_lineare(nomi, "Giulia"), ricerca_lineare(nomi, "Elena"));
}
```

```csharp
static int RicercaLineare(string[] elenco, string cercato)
{
    for (int i = 0; i < elenco.Length; i++)
    {
        if (elenco[i] == cercato) return i;
    }
    return -1;
}

string[] nomi = ["Anna", "Marco", "Giulia", "Luca", "Sara"];
Console.WriteLine($"{RicercaLineare(nomi, "Giulia")} {RicercaLineare(nomi, "Elena")}");
```

```java
int ricercaLineare(String[] elenco, String cercato) {
    for (int i = 0; i < elenco.length; i++) {
        if (elenco[i].equals(cercato)) return i;
    }
    return -1;
}

void main() {
    String[] nomi = {"Anna", "Marco", "Giulia", "Luca", "Sara"};
    System.out.println(ricercaLineare(nomi, "Giulia") + " " + ricercaLineare(nomi, "Elena"));
}
```

```rust
fn ricerca_lineare(elenco: &[&str], cercato: &str) -> Option<usize> {
    for (i, &nome) in elenco.iter().enumerate() {
        if nome == cercato {
            return Some(i);
        }
    }
    None
}

fn main() {
    let nomi = ["Anna", "Marco", "Giulia", "Luca", "Sara"];
    let indice = |r: Option<usize>| r.map_or(-1, |i| i as i32);
    println!(
        "{} {}",
        indice(ricerca_lineare(&nomi, "Giulia")),
        indice(ricerca_lineare(&nomi, "Elena"))
    );
}
```

```go
package main

import "fmt"

func ricercaLineare(elenco []string, cercato string) int {
	for i, nome := range elenco {
		if nome == cercato {
			return i
		}
	}
	return -1
}

func main() {
	nomi := []string{"Anna", "Marco", "Giulia", "Luca", "Sara"}
	fmt.Println(ricercaLineare(nomi, "Giulia"), ricercaLineare(nomi, "Elena"))
}
```

```uscita
2 -1
```

## Ricerca binaria {#ricerca-binaria}
tipo: algoritmo
cosa: Trova un valore in un elenco ordinato dimezzando ogni volta la parte da guardare: con un milione di elementi bastano circa venti confronti.
tempo: O(log n)
spazio: O(1)
cerca: binary search dicotomica bisezione ordinato dimezzare trovare posizione
livello: base
vedi: algoritmi.ricerca-binaria-ricorsiva, algoritmi.ricerca-lower-bound

L’elenco deve essere già ordinato. L’intervallo è `[basso, alto)`: `alto` non è mai un elemento valido.

### Passi

1. Parti con l’intervallo che copre tutto l’elenco.
2. Guarda l’elemento a metà.
3. Se è quello cercato, hai finito.
4. Se l’elemento a metà è più piccolo del valore cercato, ripeti sulla metà di destra; se è più grande, su quella di sinistra.
5. Se l’intervallo si svuota, il valore non c’è: restituisci -1.

```js
function ricercaBinaria(a, cercato) {
  let basso = 0
  let alto = a.length
  while (basso < alto) {
    const meta = Math.floor((basso + alto) / 2)
    if (a[meta] === cercato) return meta
    if (a[meta] < cercato) basso = meta + 1
    else alto = meta
  }
  return -1
}

const eta = [8, 19, 27, 27, 33, 34, 41, 52]
console.log(ricercaBinaria(eta, 34), ricercaBinaria(eta, 30))
```

```python
def ricerca_binaria(a, cercato):
    basso, alto = 0, len(a)
    while basso < alto:
        meta = (basso + alto) // 2
        if a[meta] == cercato:
            return meta
        if a[meta] < cercato:
            basso = meta + 1
        else:
            alto = meta
    return -1


eta = [8, 19, 27, 27, 33, 34, 41, 52]
print(ricerca_binaria(eta, 34), ricerca_binaria(eta, 30))
```

```c
#include <stdio.h>

int ricerca_binaria(const int a[], int n, int cercato) {
    int basso = 0, alto = n;
    while (basso < alto) {
        int meta = basso + (alto - basso) / 2;
        if (a[meta] == cercato) return meta;
        if (a[meta] < cercato) basso = meta + 1;
        else alto = meta;
    }
    return -1;
}

int main(void) {
    int eta[] = {8, 19, 27, 27, 33, 34, 41, 52};
    int n = sizeof eta / sizeof eta[0];
    printf("%d %d\n", ricerca_binaria(eta, n, 34), ricerca_binaria(eta, n, 30));
}
```

```cpp
#include <print>
#include <vector>

int ricerca_binaria(const std::vector<int>& a, int cercato) {
    std::size_t basso = 0, alto = a.size();
    while (basso < alto) {
        std::size_t meta = basso + (alto - basso) / 2;
        if (a[meta] == cercato) return static_cast<int>(meta);
        if (a[meta] < cercato) basso = meta + 1;
        else alto = meta;
    }
    return -1;
}

int main() {
    std::vector<int> eta{8, 19, 27, 27, 33, 34, 41, 52};
    std::println("{} {}", ricerca_binaria(eta, 34), ricerca_binaria(eta, 30));
}
```

```csharp
static int RicercaBinaria(int[] a, int cercato)
{
    int basso = 0, alto = a.Length;
    while (basso < alto)
    {
        int meta = basso + (alto - basso) / 2;
        if (a[meta] == cercato) return meta;
        if (a[meta] < cercato) basso = meta + 1;
        else alto = meta;
    }
    return -1;
}

int[] eta = [8, 19, 27, 27, 33, 34, 41, 52];
Console.WriteLine($"{RicercaBinaria(eta, 34)} {RicercaBinaria(eta, 30)}");
```

```java
int ricercaBinaria(int[] a, int cercato) {
    int basso = 0, alto = a.length;
    while (basso < alto) {
        int meta = basso + (alto - basso) / 2;
        if (a[meta] == cercato) return meta;
        if (a[meta] < cercato) basso = meta + 1;
        else alto = meta;
    }
    return -1;
}

void main() {
    int[] eta = {8, 19, 27, 27, 33, 34, 41, 52};
    System.out.println(ricercaBinaria(eta, 34) + " " + ricercaBinaria(eta, 30));
}
```

```rust
fn ricerca_binaria(a: &[i32], cercato: i32) -> Option<usize> {
    let (mut basso, mut alto) = (0, a.len());
    while basso < alto {
        let meta = basso + (alto - basso) / 2;
        if a[meta] == cercato {
            return Some(meta);
        }
        if a[meta] < cercato {
            basso = meta + 1;
        } else {
            alto = meta;
        }
    }
    None
}

fn main() {
    let eta = [8, 19, 27, 27, 33, 34, 41, 52];
    let indice = |r: Option<usize>| r.map_or(-1, |i| i as i32);
    println!(
        "{} {}",
        indice(ricerca_binaria(&eta, 34)),
        indice(ricerca_binaria(&eta, 30))
    );
}
```

```go
package main

import "fmt"

func ricercaBinaria(a []int, cercato int) int {
	basso, alto := 0, len(a)
	for basso < alto {
		meta := basso + (alto-basso)/2
		if a[meta] == cercato {
			return meta
		}
		if a[meta] < cercato {
			basso = meta + 1
		} else {
			alto = meta
		}
	}
	return -1
}

func main() {
	eta := []int{8, 19, 27, 27, 33, 34, 41, 52}
	fmt.Println(ricercaBinaria(eta, 34), ricercaBinaria(eta, 30))
}
```

```uscita
5 -1
```

## Ricerca binaria ricorsiva {#ricerca-binaria-ricorsiva}
tipo: algoritmo
cosa: La stessa ricerca binaria scritta come funzione che richiama se stessa sulla metà giusta: più vicina alla definizione, ma usa lo stack.
tempo: O(log n)
spazio: O(log n)
cerca: binary search ricorsiva dicotomica chiamate ricorsive metà intervallo
livello: medio
vedi: algoritmi.ricerca-binaria

### Passi

1. Se l’intervallo `[basso, alto)` è vuoto, restituisci -1.
2. Calcola la posizione a metà.
3. Se il valore a metà è quello cercato, restituisci la posizione.
4. Se l’elemento a metà è più piccolo del valore cercato, richiama la funzione sulla metà di destra.
5. Altrimenti richiamala sulla metà di sinistra.

```js
function ricercaBinariaRic(a, cercato, basso = 0, alto = a.length) {
  if (basso >= alto) return -1
  const meta = Math.floor((basso + alto) / 2)
  if (a[meta] === cercato) return meta
  if (a[meta] < cercato) return ricercaBinariaRic(a, cercato, meta + 1, alto)
  return ricercaBinariaRic(a, cercato, basso, meta)
}

const eta = [8, 19, 27, 27, 33, 34, 41, 52]
console.log(ricercaBinariaRic(eta, 34), ricercaBinariaRic(eta, 30))
```

```python
def ricerca_binaria_ric(a, cercato, basso=0, alto=None):
    if alto is None:
        alto = len(a)
    if basso >= alto:
        return -1
    meta = (basso + alto) // 2
    if a[meta] == cercato:
        return meta
    if a[meta] < cercato:
        return ricerca_binaria_ric(a, cercato, meta + 1, alto)
    return ricerca_binaria_ric(a, cercato, basso, meta)


eta = [8, 19, 27, 27, 33, 34, 41, 52]
print(ricerca_binaria_ric(eta, 34), ricerca_binaria_ric(eta, 30))
```

```c
#include <stdio.h>

int ricerca_binaria_ric(const int a[], int basso, int alto, int cercato) {
    if (basso >= alto) return -1;
    int meta = basso + (alto - basso) / 2;
    if (a[meta] == cercato) return meta;
    if (a[meta] < cercato) return ricerca_binaria_ric(a, meta + 1, alto, cercato);
    return ricerca_binaria_ric(a, basso, meta, cercato);
}

int main(void) {
    int eta[] = {8, 19, 27, 27, 33, 34, 41, 52};
    int n = sizeof eta / sizeof eta[0];
    printf("%d %d\n", ricerca_binaria_ric(eta, 0, n, 34), ricerca_binaria_ric(eta, 0, n, 30));
}
```

```cpp
#include <print>
#include <vector>

int ricerca_binaria_ric(const std::vector<int>& a, std::size_t basso, std::size_t alto, int cercato) {
    if (basso >= alto) return -1;
    std::size_t meta = basso + (alto - basso) / 2;
    if (a[meta] == cercato) return static_cast<int>(meta);
    if (a[meta] < cercato) return ricerca_binaria_ric(a, meta + 1, alto, cercato);
    return ricerca_binaria_ric(a, basso, meta, cercato);
}

int main() {
    std::vector<int> eta{8, 19, 27, 27, 33, 34, 41, 52};
    std::println("{} {}", ricerca_binaria_ric(eta, 0, eta.size(), 34), ricerca_binaria_ric(eta, 0, eta.size(), 30));
}
```

```csharp
static int RicercaBinariaRic(int[] a, int basso, int alto, int cercato)
{
    if (basso >= alto) return -1;
    int meta = basso + (alto - basso) / 2;
    if (a[meta] == cercato) return meta;
    if (a[meta] < cercato) return RicercaBinariaRic(a, meta + 1, alto, cercato);
    return RicercaBinariaRic(a, basso, meta, cercato);
}

int[] eta = [8, 19, 27, 27, 33, 34, 41, 52];
Console.WriteLine($"{RicercaBinariaRic(eta, 0, eta.Length, 34)} {RicercaBinariaRic(eta, 0, eta.Length, 30)}");
```

```java
int ricercaBinariaRic(int[] a, int basso, int alto, int cercato) {
    if (basso >= alto) return -1;
    int meta = basso + (alto - basso) / 2;
    if (a[meta] == cercato) return meta;
    if (a[meta] < cercato) return ricercaBinariaRic(a, meta + 1, alto, cercato);
    return ricercaBinariaRic(a, basso, meta, cercato);
}

void main() {
    int[] eta = {8, 19, 27, 27, 33, 34, 41, 52};
    System.out.println(ricercaBinariaRic(eta, 0, eta.length, 34) + " " + ricercaBinariaRic(eta, 0, eta.length, 30));
}
```

```rust
fn ricerca_binaria_ric(a: &[i32], basso: usize, alto: usize, cercato: i32) -> Option<usize> {
    if basso >= alto {
        return None;
    }
    let meta = basso + (alto - basso) / 2;
    if a[meta] == cercato {
        Some(meta)
    } else if a[meta] < cercato {
        ricerca_binaria_ric(a, meta + 1, alto, cercato)
    } else {
        ricerca_binaria_ric(a, basso, meta, cercato)
    }
}

fn main() {
    let eta = [8, 19, 27, 27, 33, 34, 41, 52];
    let indice = |r: Option<usize>| r.map_or(-1, |i| i as i32);
    let n = eta.len();
    println!(
        "{} {}",
        indice(ricerca_binaria_ric(&eta, 0, n, 34)),
        indice(ricerca_binaria_ric(&eta, 0, n, 30))
    );
}
```

```go
package main

import "fmt"

func ricercaBinariaRic(a []int, basso, alto, cercato int) int {
	if basso >= alto {
		return -1
	}
	meta := basso + (alto-basso)/2
	if a[meta] == cercato {
		return meta
	}
	if a[meta] < cercato {
		return ricercaBinariaRic(a, meta+1, alto, cercato)
	}
	return ricercaBinariaRic(a, basso, meta, cercato)
}

func main() {
	eta := []int{8, 19, 27, 27, 33, 34, 41, 52}
	fmt.Println(ricercaBinariaRic(eta, 0, len(eta), 34), ricercaBinariaRic(eta, 0, len(eta), 30))
}
```

```uscita
5 -1
```

## Primo valore non minore: lower bound {#ricerca-lower-bound}
tipo: algoritmo
cosa: Restituisce la posizione del primo elemento maggiore o uguale al valore dato, o n se non esiste: è il punto dove inserire il valore restando in ordine.
tempo: O(log n)
spazio: O(1)
cerca: lower_bound bisect_left primo uguale o maggiore punto di inserimento duplicati
livello: medio
vedi: algoritmi.ricerca-upper-bound, algoritmi.ricerca-binaria

Con i duplicati dà la posizione del primo; con `upper bound` ottieni la fine del gruppo.

### Passi

1. Parti con l’intervallo `[basso, alto)` su tutto l’elenco.
2. Guarda l’elemento a metà.
3. Se è minore del valore, il risultato sta a destra: `basso` diventa meta + 1.
4. Altrimenti il risultato è qui o a sinistra: `alto` diventa meta.
5. Quando `basso` raggiunge `alto`, è la posizione cercata.

```js
function lowerBound(a, valore) {
  let basso = 0
  let alto = a.length
  while (basso < alto) {
    const meta = Math.floor((basso + alto) / 2)
    if (a[meta] < valore) basso = meta + 1
    else alto = meta
  }
  return basso
}

const eta = [8, 19, 27, 27, 33, 34, 41, 52]
console.log(lowerBound(eta, 27), lowerBound(eta, 30), lowerBound(eta, 60))
```

```python
def lower_bound(a, valore):
    basso, alto = 0, len(a)
    while basso < alto:
        meta = (basso + alto) // 2
        if a[meta] < valore:
            basso = meta + 1
        else:
            alto = meta
    return basso


eta = [8, 19, 27, 27, 33, 34, 41, 52]
print(lower_bound(eta, 27), lower_bound(eta, 30), lower_bound(eta, 60))
```

```c
#include <stdio.h>

int lower_bound(const int a[], int n, int valore) {
    int basso = 0, alto = n;
    while (basso < alto) {
        int meta = basso + (alto - basso) / 2;
        if (a[meta] < valore) basso = meta + 1;
        else alto = meta;
    }
    return basso;
}

int main(void) {
    int eta[] = {8, 19, 27, 27, 33, 34, 41, 52};
    int n = sizeof eta / sizeof eta[0];
    printf("%d %d %d\n", lower_bound(eta, n, 27), lower_bound(eta, n, 30), lower_bound(eta, n, 60));
}
```

```cpp
#include <print>
#include <vector>

std::size_t lower_bound_mio(const std::vector<int>& a, int valore) {
    std::size_t basso = 0, alto = a.size();
    while (basso < alto) {
        std::size_t meta = basso + (alto - basso) / 2;
        if (a[meta] < valore) basso = meta + 1;
        else alto = meta;
    }
    return basso;
}

int main() {
    std::vector<int> eta{8, 19, 27, 27, 33, 34, 41, 52};
    std::println("{} {} {}", lower_bound_mio(eta, 27), lower_bound_mio(eta, 30), lower_bound_mio(eta, 60));
}
```

```csharp
static int LowerBound(int[] a, int valore)
{
    int basso = 0, alto = a.Length;
    while (basso < alto)
    {
        int meta = basso + (alto - basso) / 2;
        if (a[meta] < valore) basso = meta + 1;
        else alto = meta;
    }
    return basso;
}

int[] eta = [8, 19, 27, 27, 33, 34, 41, 52];
Console.WriteLine($"{LowerBound(eta, 27)} {LowerBound(eta, 30)} {LowerBound(eta, 60)}");
```

```java
int lowerBound(int[] a, int valore) {
    int basso = 0, alto = a.length;
    while (basso < alto) {
        int meta = basso + (alto - basso) / 2;
        if (a[meta] < valore) basso = meta + 1;
        else alto = meta;
    }
    return basso;
}

void main() {
    int[] eta = {8, 19, 27, 27, 33, 34, 41, 52};
    System.out.println(lowerBound(eta, 27) + " " + lowerBound(eta, 30) + " " + lowerBound(eta, 60));
}
```

```rust
fn lower_bound(a: &[i32], valore: i32) -> usize {
    let (mut basso, mut alto) = (0, a.len());
    while basso < alto {
        let meta = basso + (alto - basso) / 2;
        if a[meta] < valore {
            basso = meta + 1;
        } else {
            alto = meta;
        }
    }
    basso
}

fn main() {
    let eta = [8, 19, 27, 27, 33, 34, 41, 52];
    println!("{} {} {}", lower_bound(&eta, 27), lower_bound(&eta, 30), lower_bound(&eta, 60));
}
```

```go
package main

import "fmt"

func lowerBound(a []int, valore int) int {
	basso, alto := 0, len(a)
	for basso < alto {
		meta := basso + (alto-basso)/2
		if a[meta] < valore {
			basso = meta + 1
		} else {
			alto = meta
		}
	}
	return basso
}

func main() {
	eta := []int{8, 19, 27, 27, 33, 34, 41, 52}
	fmt.Println(lowerBound(eta, 27), lowerBound(eta, 30), lowerBound(eta, 60))
}
```

```uscita
2 4 8
```

## Primo valore maggiore: upper bound {#ricerca-upper-bound}
tipo: algoritmo
cosa: Restituisce la posizione del primo elemento strettamente maggiore del valore dato; la differenza con lower bound conta i duplicati.
tempo: O(log n)
spazio: O(1)
cerca: upper_bound bisect_right primo maggiore fine gruppo duplicati contare occorrenze
livello: medio
vedi: algoritmi.ricerca-lower-bound

Il numero di occorrenze di `x` è `upperBound(x) - lowerBound(x)`.

### Passi

1. Parti con l’intervallo `[basso, alto)` su tutto l’elenco.
2. Guarda l’elemento a metà.
3. Se è minore o uguale al valore, il risultato sta a destra: `basso` diventa meta + 1.
4. Altrimenti il risultato è qui o a sinistra: `alto` diventa meta.
5. Quando `basso` raggiunge `alto`, è la posizione cercata.

```js
function upperBound(a, valore) {
  let basso = 0
  let alto = a.length
  while (basso < alto) {
    const meta = Math.floor((basso + alto) / 2)
    if (a[meta] <= valore) basso = meta + 1
    else alto = meta
  }
  return basso
}

const eta = [8, 19, 27, 27, 33, 34, 41, 52]
console.log(upperBound(eta, 27), upperBound(eta, 30), upperBound(eta, 60))
```

```python
def upper_bound(a, valore):
    basso, alto = 0, len(a)
    while basso < alto:
        meta = (basso + alto) // 2
        if a[meta] <= valore:
            basso = meta + 1
        else:
            alto = meta
    return basso


eta = [8, 19, 27, 27, 33, 34, 41, 52]
print(upper_bound(eta, 27), upper_bound(eta, 30), upper_bound(eta, 60))
```

```c
#include <stdio.h>

int upper_bound(const int a[], int n, int valore) {
    int basso = 0, alto = n;
    while (basso < alto) {
        int meta = basso + (alto - basso) / 2;
        if (a[meta] <= valore) basso = meta + 1;
        else alto = meta;
    }
    return basso;
}

int main(void) {
    int eta[] = {8, 19, 27, 27, 33, 34, 41, 52};
    int n = sizeof eta / sizeof eta[0];
    printf("%d %d %d\n", upper_bound(eta, n, 27), upper_bound(eta, n, 30), upper_bound(eta, n, 60));
}
```

```uscita
4 4 8
```

## Cercare in una matrice ordinata {#ricerca-matrice}
tipo: algoritmo
cosa: In una matrice con righe e colonne ordinate parte dall’angolo in alto a destra e a ogni passo scarta una riga o una colonna.
tempo: O(righe + colonne)
spazio: O(1)
cerca: matrice ordinata 2d young tableau scala angolo cercare riga colonna
livello: medio
vedi: algoritmi.ricerca-binaria

### Passi

1. Parti dall’angolo in alto a destra.
2. Se il valore lì è quello cercato, restituisci riga e colonna.
3. Se è più grande, scarta la colonna: spostati a sinistra.
4. Se è più piccolo, scarta la riga: scendi.
5. Se esci dalla matrice, il valore non c’è: restituisci -1 -1.

```js
function cercaInMatrice(m, cercato) {
  let riga = 0
  let colonna = m[0].length - 1
  while (riga < m.length && colonna >= 0) {
    const valore = m[riga][colonna]
    if (valore === cercato) return [riga, colonna]
    if (valore > cercato) colonna--
    else riga++
  }
  return [-1, -1]
}

const m = [
  [1, 4, 7, 11],
  [2, 5, 8, 12],
  [3, 6, 9, 16],
  [10, 13, 14, 17],
]
console.log(cercaInMatrice(m, 9).join(' '))
console.log(cercaInMatrice(m, 15).join(' '))
```

```python
def cerca_in_matrice(m, cercato):
    riga, colonna = 0, len(m[0]) - 1
    while riga < len(m) and colonna >= 0:
        valore = m[riga][colonna]
        if valore == cercato:
            return riga, colonna
        if valore > cercato:
            colonna -= 1
        else:
            riga += 1
    return -1, -1


m = [
    [1, 4, 7, 11],
    [2, 5, 8, 12],
    [3, 6, 9, 16],
    [10, 13, 14, 17],
]
print(*cerca_in_matrice(m, 9))
print(*cerca_in_matrice(m, 15))
```

```c
#include <stdio.h>

void cerca_in_matrice(int m[][4], int righe, int cercato, int *r, int *c) {
    int riga = 0, colonna = 3;
    while (riga < righe && colonna >= 0) {
        int valore = m[riga][colonna];
        if (valore == cercato) {
            *r = riga;
            *c = colonna;
            return;
        }
        if (valore > cercato) colonna--;
        else riga++;
    }
    *r = *c = -1;
}

int main(void) {
    int m[4][4] = {{1, 4, 7, 11}, {2, 5, 8, 12}, {3, 6, 9, 16}, {10, 13, 14, 17}};
    int r, c;
    cerca_in_matrice(m, 4, 9, &r, &c);
    printf("%d %d\n", r, c);
    cerca_in_matrice(m, 4, 15, &r, &c);
    printf("%d %d\n", r, c);
}
```

```uscita
2 2
-1 -1
```

## Ricerca per interpolazione {#ricerca-interpolazione}
tipo: algoritmo
cosa: Come la ricerca binaria, ma invece di guardare a metà stima la posizione dal valore cercato: molto veloce se i valori sono distribuiti in modo uniforme.
tempo: O(log log n) su dati uniformi, peggiore O(n)
spazio: O(1)
cerca: interpolation search stima posizione distribuzione uniforme ordinato proporzione
livello: avanzato
vedi: algoritmi.ricerca-binaria

Con valori molto concentrati o a salti diventa lenta come la ricerca lineare; su dati qualsiasi la ricerca binaria è più sicura.

### Passi

1. Prendi i valori agli estremi dell’intervallo.
2. Stima la posizione in proporzione: dove cadrebbe il valore se i dati fossero equidistanti.
3. Se in quella posizione c’è il valore, hai finito.
4. Se il valore trovato è più piccolo del cercato, cerca a destra; se è più grande, a sinistra.
5. Fermati se il cercato esce dall’intervallo dei due estremi.

```js
function ricercaInterpolazione(a, cercato) {
  let basso = 0
  let alto = a.length - 1
  while (basso <= alto && cercato >= a[basso] && cercato <= a[alto]) {
    if (a[alto] === a[basso]) return a[basso] === cercato ? basso : -1
    const pos = basso + Math.floor(((cercato - a[basso]) * (alto - basso)) / (a[alto] - a[basso]))
    if (a[pos] === cercato) return pos
    if (a[pos] < cercato) basso = pos + 1
    else alto = pos - 1
  }
  return -1
}

const prezzi = [10, 20, 30, 40, 50, 60, 70, 80, 90]
console.log(ricercaInterpolazione(prezzi, 70), ricercaInterpolazione(prezzi, 65))
```

```python
def ricerca_interpolazione(a, cercato):
    basso, alto = 0, len(a) - 1
    while basso <= alto and a[basso] <= cercato <= a[alto]:
        if a[alto] == a[basso]:
            return basso if a[basso] == cercato else -1
        pos = basso + (cercato - a[basso]) * (alto - basso) // (a[alto] - a[basso])
        if a[pos] == cercato:
            return pos
        if a[pos] < cercato:
            basso = pos + 1
        else:
            alto = pos - 1
    return -1


prezzi = [10, 20, 30, 40, 50, 60, 70, 80, 90]
print(ricerca_interpolazione(prezzi, 70), ricerca_interpolazione(prezzi, 65))
```

```c
#include <stdio.h>

int ricerca_interpolazione(const int a[], int n, int cercato) {
    int basso = 0, alto = n - 1;
    while (basso <= alto && cercato >= a[basso] && cercato <= a[alto]) {
        if (a[alto] == a[basso]) return a[basso] == cercato ? basso : -1;
        int pos = basso + (cercato - a[basso]) * (alto - basso) / (a[alto] - a[basso]);
        if (a[pos] == cercato) return pos;
        if (a[pos] < cercato) basso = pos + 1;
        else alto = pos - 1;
    }
    return -1;
}

int main(void) {
    int prezzi[] = {10, 20, 30, 40, 50, 60, 70, 80, 90};
    int n = sizeof prezzi / sizeof prezzi[0];
    printf("%d %d\n", ricerca_interpolazione(prezzi, n, 70), ricerca_interpolazione(prezzi, n, 65));
}
```

```uscita
6 -1
```

## Radice quadrata intera con la ricerca binaria {#ricerca-radice-intera}
tipo: algoritmo
cosa: Cerca il più grande intero il cui quadrato non supera n, dimezzando l’intervallo dei candidati: la ricerca binaria applicata a una risposta, non a un elenco.
tempo: O(log n)
spazio: O(1)
cerca: isqrt radice intera ricerca sulla risposta binary search quadrato monotona
livello: medio
vedi: algoritmi.ricerca-binaria, algoritmi.numero-radice-intera

Il trucco vale ogni volta che puoi dire «questo candidato è troppo grande?» e la risposta cambia una sola volta.

### Passi

1. I candidati vanno da 0 a n.
2. Prendi il candidato a metà (arrotondato per eccesso).
3. Se il suo quadrato non supera n, il risultato è questo o più grande: scarta tutto sotto.
4. Altrimenti il risultato è più piccolo: scarta questo e tutto sopra.
5. Quando resta un solo candidato, è la radice intera.

```js
function radiceIntera(n) {
  let basso = 0
  let alto = n
  while (basso < alto) {
    const meta = Math.floor((basso + alto + 1) / 2)
    if (meta * meta <= n) basso = meta
    else alto = meta - 1
  }
  return basso
}

console.log(radiceIntera(50), radiceIntera(144))
```

```python
def radice_intera(n):
    basso, alto = 0, n
    while basso < alto:
        meta = (basso + alto + 1) // 2
        if meta * meta <= n:
            basso = meta
        else:
            alto = meta - 1
    return basso


print(radice_intera(50), radice_intera(144))
```

```c
#include <stdio.h>

long radice_intera(long n) {
    long basso = 0, alto = n;
    while (basso < alto) {
        long meta = (basso + alto + 1) / 2;
        if (meta * meta <= n) basso = meta;
        else alto = meta - 1;
    }
    return basso;
}

int main(void) {
    printf("%ld %ld\n", radice_intera(50), radice_intera(144));
}
```

```uscita
7 12
```

## Cercare in un elenco ordinato e ruotato {#ricerca-ruotato}
tipo: algoritmo
cosa: Un elenco ordinato è stato ruotato (`41 52 8 19…`): la ricerca binaria funziona ancora, perché una delle due metà è sempre ordinata.
tempo: O(log n)
spazio: O(1)
cerca: rotated sorted array pivot ruotato spostato ciclico ricerca binaria modificata
livello: avanzato
vedi: algoritmi.ricerca-binaria

Ipotesi: nessun valore è ripetuto.

### Passi

1. Guarda l’elemento a metà: se è quello cercato, hai finito.
2. Se il primo elemento è minore o uguale a quello a metà, la metà sinistra è ordinata.
3. Se il valore cade dentro l’intervallo della metà ordinata, cerca lì; altrimenti nell’altra.
4. Se la metà sinistra non è ordinata lo è la destra: stesso controllo.
5. Ripeti finché l’intervallo non si svuota.

```js
function ricercaRuotato(a, cercato) {
  let basso = 0
  let alto = a.length - 1
  while (basso <= alto) {
    const meta = Math.floor((basso + alto) / 2)
    if (a[meta] === cercato) return meta
    if (a[basso] <= a[meta]) {
      if (a[basso] <= cercato && cercato < a[meta]) alto = meta - 1
      else basso = meta + 1
    } else if (a[meta] < cercato && cercato <= a[alto]) {
      basso = meta + 1
    } else {
      alto = meta - 1
    }
  }
  return -1
}

const eta = [41, 52, 8, 19, 27, 33, 34]
console.log(ricercaRuotato(eta, 19), ricercaRuotato(eta, 30))
```

```python
def ricerca_ruotato(a, cercato):
    basso, alto = 0, len(a) - 1
    while basso <= alto:
        meta = (basso + alto) // 2
        if a[meta] == cercato:
            return meta
        if a[basso] <= a[meta]:
            if a[basso] <= cercato < a[meta]:
                alto = meta - 1
            else:
                basso = meta + 1
        elif a[meta] < cercato <= a[alto]:
            basso = meta + 1
        else:
            alto = meta - 1
    return -1


eta = [41, 52, 8, 19, 27, 33, 34]
print(ricerca_ruotato(eta, 19), ricerca_ruotato(eta, 30))
```

```c
#include <stdio.h>

int ricerca_ruotato(const int a[], int n, int cercato) {
    int basso = 0, alto = n - 1;
    while (basso <= alto) {
        int meta = basso + (alto - basso) / 2;
        if (a[meta] == cercato) return meta;
        if (a[basso] <= a[meta]) {
            if (a[basso] <= cercato && cercato < a[meta]) alto = meta - 1;
            else basso = meta + 1;
        } else if (a[meta] < cercato && cercato <= a[alto]) {
            basso = meta + 1;
        } else {
            alto = meta - 1;
        }
    }
    return -1;
}

int main(void) {
    int eta[] = {41, 52, 8, 19, 27, 33, 34};
    int n = sizeof eta / sizeof eta[0];
    printf("%d %d\n", ricerca_ruotato(eta, n, 19), ricerca_ruotato(eta, n, 30));
}
```

```uscita
3 -1
```

## Trovare un picco in un elenco {#ricerca-picco}
tipo: algoritmo
cosa: Trova un elemento più grande dei vicini senza guardare tutto: confronta la metà con il successivo e segue la salita.
tempo: O(log n)
spazio: O(1)
cerca: peak element picco massimo locale salita discesa ricerca binaria unimodale
livello: avanzato
vedi: algoritmi.ricerca-binaria

Ipotesi: due elementi vicini non sono mai uguali. Con un solo picco (prima sale poi scende) è il massimo; con più picchi ne trova uno qualsiasi.

### Passi

1. Parti con l’intervallo su tutto l’elenco.
2. Guarda l’elemento a metà e il suo successivo.
3. Se il successivo è più grande, si sale: il picco sta a destra.
4. Altrimenti si scende (o sei sul picco): il picco sta a metà o a sinistra.
5. Quando l’intervallo ha un solo elemento, è il picco.

```js
function trovaPicco(a) {
  let basso = 0
  let alto = a.length - 1
  while (basso < alto) {
    const meta = Math.floor((basso + alto) / 2)
    if (a[meta] < a[meta + 1]) basso = meta + 1
    else alto = meta
  }
  return basso
}

const temperature = [1, 3, 8, 12, 9, 4, 2]
console.log(trovaPicco(temperature))
```

```python
def trova_picco(a):
    basso, alto = 0, len(a) - 1
    while basso < alto:
        meta = (basso + alto) // 2
        if a[meta] < a[meta + 1]:
            basso = meta + 1
        else:
            alto = meta
    return basso


temperature = [1, 3, 8, 12, 9, 4, 2]
print(trova_picco(temperature))
```

```c
#include <stdio.h>

int trova_picco(const int a[], int n) {
    int basso = 0, alto = n - 1;
    while (basso < alto) {
        int meta = basso + (alto - basso) / 2;
        if (a[meta] < a[meta + 1]) basso = meta + 1;
        else alto = meta;
    }
    return basso;
}

int main(void) {
    int temperature[] = {1, 3, 8, 12, 9, 4, 2};
    printf("%d\n", trova_picco(temperature, 7));
}
```

```uscita
3
```

## Ricerca binaria con bisect in Python {#ricerca-bisect-py}
sintassi: bisect_left(elenco, valore) · bisect_right(elenco, valore)
cosa: Il modulo `bisect` offre lower bound e upper bound già pronti su un elenco ordinato; `insort` inserisce mantenendo l’ordine.
cerca: bisect insort lower bound upper bound ricerca binaria libreria standard
livello: base
vedi: algoritmi.ricerca-lower-bound, algoritmi.ricerca-upper-bound

Per sapere se un valore c’è, controlla che `bisect_left` non sia a fine elenco e che l’elemento trovato sia uguale.

```python
from bisect import bisect_left, bisect_right, insort

eta = [8, 19, 27, 27, 33, 34, 41, 52]
print(bisect_left(eta, 27), bisect_right(eta, 27))
insort(eta, 30)
print(eta)
```

```uscita
2 4
[8, 19, 27, 27, 30, 33, 34, 41, 52]
```
