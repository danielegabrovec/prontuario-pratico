---
argomento: puntatori-finestra
titolo: Due puntatori e finestra scorrevole
intro: Percorrere un elenco con due indici che si muovono insieme: coppie, finestre, duplicati e fusioni in un solo passaggio.
---

## Coppia con somma data in un elenco ordinato {#puntatori-coppia-somma}
tipo: algoritmo
cosa: Con un indice all’inizio e uno alla fine, trova due valori che sommano al totale cercato in un solo passaggio, senza provare tutte le coppie.
tempo: O(n)
spazio: O(1)
cerca: two sum two pointers coppia somma ordinato due indici estremi target
livello: base
vedi: algoritmi.puntatori-tre-somme, algoritmi.puntatori-contenitore

L’elenco deve essere ordinato. Il programma stampa le posizioni della coppia, oppure `-1 -1`.

### Passi

1. Metti un indice `sx` sul primo elemento e `dx` sull’ultimo.
2. Somma i due valori.
3. Se la somma è quella cercata, hai trovato la coppia.
4. Se è troppo piccola, sposta `sx` a destra per aumentarla; se è troppo grande, sposta `dx` a sinistra.
5. Se i due indici si incontrano, la coppia non esiste.

```js
function coppiaConSomma(a, somma) {
  let sx = 0
  let dx = a.length - 1
  while (sx < dx) {
    const totale = a[sx] + a[dx]
    if (totale === somma) return [sx, dx]
    if (totale < somma) sx++
    else dx--
  }
  return [-1, -1]
}

const eta = [8, 19, 27, 27, 33, 34, 41, 52]
console.log(coppiaConSomma(eta, 61).join(' '))
console.log(coppiaConSomma(eta, 10).join(' '))
```

```python
def coppia_con_somma(a, somma):
    sx, dx = 0, len(a) - 1
    while sx < dx:
        totale = a[sx] + a[dx]
        if totale == somma:
            return sx, dx
        if totale < somma:
            sx += 1
        else:
            dx -= 1
    return -1, -1


eta = [8, 19, 27, 27, 33, 34, 41, 52]
print(*coppia_con_somma(eta, 61))
print(*coppia_con_somma(eta, 10))
```

```c
#include <stdio.h>

void coppia_con_somma(const int a[], int n, int somma, int *primo, int *secondo) {
    int sx = 0, dx = n - 1;
    while (sx < dx) {
        int totale = a[sx] + a[dx];
        if (totale == somma) {
            *primo = sx;
            *secondo = dx;
            return;
        }
        if (totale < somma) sx++;
        else dx--;
    }
    *primo = *secondo = -1;
}

int main(void) {
    int eta[] = {8, 19, 27, 27, 33, 34, 41, 52};
    int n = sizeof eta / sizeof eta[0];
    int p, s;
    coppia_con_somma(eta, n, 61, &p, &s);
    printf("%d %d\n", p, s);
    coppia_con_somma(eta, n, 10, &p, &s);
    printf("%d %d\n", p, s);
}
```

```cpp
#include <print>
#include <utility>
#include <vector>

std::pair<int, int> coppia_con_somma(const std::vector<int>& a, int somma) {
    int sx = 0, dx = static_cast<int>(a.size()) - 1;
    while (sx < dx) {
        int totale = a[sx] + a[dx];
        if (totale == somma) return {sx, dx};
        if (totale < somma) ++sx;
        else --dx;
    }
    return {-1, -1};
}

int main() {
    std::vector<int> eta{8, 19, 27, 27, 33, 34, 41, 52};
    auto [p1, s1] = coppia_con_somma(eta, 61);
    std::println("{} {}", p1, s1);
    auto [p2, s2] = coppia_con_somma(eta, 10);
    std::println("{} {}", p2, s2);
}
```

```csharp
static (int, int) CoppiaConSomma(int[] a, int somma)
{
    int sx = 0, dx = a.Length - 1;
    while (sx < dx)
    {
        int totale = a[sx] + a[dx];
        if (totale == somma) return (sx, dx);
        if (totale < somma) sx++;
        else dx--;
    }
    return (-1, -1);
}

int[] eta = [8, 19, 27, 27, 33, 34, 41, 52];
var (p1, s1) = CoppiaConSomma(eta, 61);
Console.WriteLine($"{p1} {s1}");
var (p2, s2) = CoppiaConSomma(eta, 10);
Console.WriteLine($"{p2} {s2}");
```

```java
int[] coppiaConSomma(int[] a, int somma) {
    int sx = 0, dx = a.length - 1;
    while (sx < dx) {
        int totale = a[sx] + a[dx];
        if (totale == somma) return new int[] {sx, dx};
        if (totale < somma) sx++;
        else dx--;
    }
    return new int[] {-1, -1};
}

void main() {
    int[] eta = {8, 19, 27, 27, 33, 34, 41, 52};
    int[] r1 = coppiaConSomma(eta, 61);
    System.out.println(r1[0] + " " + r1[1]);
    int[] r2 = coppiaConSomma(eta, 10);
    System.out.println(r2[0] + " " + r2[1]);
}
```

```rust
fn coppia_con_somma(a: &[i32], somma: i32) -> Option<(usize, usize)> {
    let (mut sx, mut dx) = (0, a.len() - 1);
    while sx < dx {
        let totale = a[sx] + a[dx];
        if totale == somma {
            return Some((sx, dx));
        }
        if totale < somma {
            sx += 1;
        } else {
            dx -= 1;
        }
    }
    None
}

fn main() {
    let eta = [8, 19, 27, 27, 33, 34, 41, 52];
    for somma in [61, 10] {
        match coppia_con_somma(&eta, somma) {
            Some((sx, dx)) => println!("{} {}", sx, dx),
            None => println!("-1 -1"),
        }
    }
}
```

```go
package main

import "fmt"

func coppiaConSomma(a []int, somma int) (int, int) {
	sx, dx := 0, len(a)-1
	for sx < dx {
		totale := a[sx] + a[dx]
		if totale == somma {
			return sx, dx
		}
		if totale < somma {
			sx++
		} else {
			dx--
		}
	}
	return -1, -1
}

func main() {
	eta := []int{8, 19, 27, 27, 33, 34, 41, 52}
	fmt.Println(coppiaConSomma(eta, 61))
	fmt.Println(coppiaConSomma(eta, 10))
}
```

```uscita
2 5
-1 -1
```

## Somma massima di k elementi consecutivi {#finestra-scorrevole}
tipo: algoritmo
cosa: Fa scorrere una finestra di k elementi: a ogni passo aggiunge il nuovo valore in coda e toglie quello uscito, senza risommare tutto da capo.
tempo: O(n)
spazio: O(1)
cerca: sliding window finestra fissa somma massima sottoarray lunghezza k media mobile
livello: base
vedi: algoritmi.finestra-variabile, algoritmi.dinamica-kadane

Rifare la somma a ogni posizione costerebbe O(n · k). Serve k minore o uguale al numero di elementi.

### Passi

1. Calcola la somma dei primi k elementi: è la finestra iniziale e la migliore finora.
2. Fai avanzare la finestra di una posizione.
3. Aggiorna la somma: aggiungi l’elemento che entra e togli quello che esce.
4. Se la somma supera la migliore, tienila.
5. Ripeti fino a fine elenco.

```js
function sommaMassimaFinestra(a, k) {
  let somma = 0
  for (let i = 0; i < k; i++) somma += a[i]
  let massima = somma
  for (let i = k; i < a.length; i++) {
    somma += a[i] - a[i - k]
    massima = Math.max(massima, somma)
  }
  return massima
}

const minuti = [12, 4, 7, 25, 3, 18, 9]
console.log(sommaMassimaFinestra(minuti, 3))
```

```python
def somma_massima_finestra(a, k):
    somma = sum(a[:k])
    massima = somma
    for i in range(k, len(a)):
        somma += a[i] - a[i - k]
        massima = max(massima, somma)
    return massima


minuti = [12, 4, 7, 25, 3, 18, 9]
print(somma_massima_finestra(minuti, 3))
```

```c
#include <stdio.h>

int somma_massima_finestra(const int a[], int n, int k) {
    int somma = 0;
    for (int i = 0; i < k; i++) somma += a[i];
    int massima = somma;
    for (int i = k; i < n; i++) {
        somma += a[i] - a[i - k];
        if (somma > massima) massima = somma;
    }
    return massima;
}

int main(void) {
    int minuti[] = {12, 4, 7, 25, 3, 18, 9};
    int n = sizeof minuti / sizeof minuti[0];
    printf("%d\n", somma_massima_finestra(minuti, n, 3));
}
```

```cpp
#include <algorithm>
#include <print>
#include <vector>

int somma_massima_finestra(const std::vector<int>& a, std::size_t k) {
    int somma = 0;
    for (std::size_t i = 0; i < k; ++i) somma += a[i];
    int massima = somma;
    for (std::size_t i = k; i < a.size(); ++i) {
        somma += a[i] - a[i - k];
        massima = std::max(massima, somma);
    }
    return massima;
}

int main() {
    std::vector<int> minuti{12, 4, 7, 25, 3, 18, 9};
    std::println("{}", somma_massima_finestra(minuti, 3));
}
```

```csharp
static int SommaMassimaFinestra(int[] a, int k)
{
    int somma = 0;
    for (int i = 0; i < k; i++) somma += a[i];
    int massima = somma;
    for (int i = k; i < a.Length; i++)
    {
        somma += a[i] - a[i - k];
        massima = Math.Max(massima, somma);
    }
    return massima;
}

int[] minuti = [12, 4, 7, 25, 3, 18, 9];
Console.WriteLine(SommaMassimaFinestra(minuti, 3));
```

```java
int sommaMassimaFinestra(int[] a, int k) {
    int somma = 0;
    for (int i = 0; i < k; i++) somma += a[i];
    int massima = somma;
    for (int i = k; i < a.length; i++) {
        somma += a[i] - a[i - k];
        massima = Math.max(massima, somma);
    }
    return massima;
}

void main() {
    int[] minuti = {12, 4, 7, 25, 3, 18, 9};
    System.out.println(sommaMassimaFinestra(minuti, 3));
}
```

```rust
fn somma_massima_finestra(a: &[i32], k: usize) -> i32 {
    let mut somma: i32 = a[..k].iter().sum();
    let mut massima = somma;
    for i in k..a.len() {
        somma += a[i] - a[i - k];
        massima = massima.max(somma);
    }
    massima
}

fn main() {
    let minuti = [12, 4, 7, 25, 3, 18, 9];
    println!("{}", somma_massima_finestra(&minuti, 3));
}
```

```go
package main

import "fmt"

func sommaMassimaFinestra(a []int, k int) int {
	somma := 0
	for i := 0; i < k; i++ {
		somma += a[i]
	}
	massima := somma
	for i := k; i < len(a); i++ {
		somma += a[i] - a[i-k]
		massima = max(massima, somma)
	}
	return massima
}

func main() {
	minuti := []int{12, 4, 7, 25, 3, 18, 9}
	fmt.Println(sommaMassimaFinestra(minuti, 3))
}
```

```uscita
46
```

## Rimuovere i duplicati da un elenco ordinato {#puntatori-rimuovi-duplicati}
tipo: algoritmo
cosa: Con un indice di lettura e uno di scrittura compatta sul posto i valori distinti, senza creare un secondo elenco; restituisce la nuova lunghezza.
tempo: O(n)
spazio: O(1)
cerca: remove duplicates in place sorted array lettura scrittura compattare unici dedup
livello: base
vedi: algoritmi.puntatori-lento-veloce

Gli elementi oltre la nuova lunghezza restano nell’elenco con valori qualsiasi: non vanno più letti.

### Passi

1. Il primo elemento è sempre tenuto: l’indice di scrittura parte da 1.
2. Scorri gli altri con l’indice di lettura.
3. Se un elemento è diverso dall’ultimo scritto, copialo nella posizione di scrittura.
4. Avanza la scrittura solo quando copi.
5. Alla fine l’indice di scrittura è il numero di valori distinti.

```js
function rimuoviDuplicati(a) {
  if (a.length === 0) return 0
  let scrittura = 1
  for (let lettura = 1; lettura < a.length; lettura++) {
    if (a[lettura] !== a[scrittura - 1]) {
      a[scrittura] = a[lettura]
      scrittura++
    }
  }
  return scrittura
}

const eta = [8, 19, 27, 27, 33, 33, 34, 52]
const k = rimuoviDuplicati(eta)
console.log(k, `[${eta.slice(0, k).join(', ')}]`)
```

```python
def rimuovi_duplicati(a):
    if not a:
        return 0
    scrittura = 1
    for lettura in range(1, len(a)):
        if a[lettura] != a[scrittura - 1]:
            a[scrittura] = a[lettura]
            scrittura += 1
    return scrittura


eta = [8, 19, 27, 27, 33, 33, 34, 52]
k = rimuovi_duplicati(eta)
print(k, eta[:k])
```

```c
#include <stdio.h>

int rimuovi_duplicati(int a[], int n) {
    if (n == 0) return 0;
    int scrittura = 1;
    for (int lettura = 1; lettura < n; lettura++) {
        if (a[lettura] != a[scrittura - 1]) a[scrittura++] = a[lettura];
    }
    return scrittura;
}

int main(void) {
    int eta[] = {8, 19, 27, 27, 33, 33, 34, 52};
    int k = rimuovi_duplicati(eta, sizeof eta / sizeof eta[0]);
    printf("%d [", k);
    for (int i = 0; i < k; i++) printf("%s%d", i ? ", " : "", eta[i]);
    printf("]\n");
}
```

```cpp
#include <print>
#include <vector>

std::size_t rimuovi_duplicati(std::vector<int>& a) {
    if (a.empty()) return 0;
    std::size_t scrittura = 1;
    for (std::size_t lettura = 1; lettura < a.size(); ++lettura) {
        if (a[lettura] != a[scrittura - 1]) a[scrittura++] = a[lettura];
    }
    return scrittura;
}

int main() {
    std::vector<int> eta{8, 19, 27, 27, 33, 33, 34, 52};
    std::size_t k = rimuovi_duplicati(eta);
    std::println("{} {}", k, std::vector<int>(eta.begin(), eta.begin() + k));
}
```

```csharp
static int RimuoviDuplicati(int[] a)
{
    if (a.Length == 0) return 0;
    int scrittura = 1;
    for (int lettura = 1; lettura < a.Length; lettura++)
    {
        if (a[lettura] != a[scrittura - 1]) a[scrittura++] = a[lettura];
    }
    return scrittura;
}

int[] eta = [8, 19, 27, 27, 33, 33, 34, 52];
int k = RimuoviDuplicati(eta);
Console.WriteLine($"{k} [{string.Join(", ", eta[..k])}]");
```

```java
int rimuoviDuplicati(int[] a) {
    if (a.length == 0) return 0;
    int scrittura = 1;
    for (int lettura = 1; lettura < a.length; lettura++) {
        if (a[lettura] != a[scrittura - 1]) a[scrittura++] = a[lettura];
    }
    return scrittura;
}

void main() {
    int[] eta = {8, 19, 27, 27, 33, 33, 34, 52};
    int k = rimuoviDuplicati(eta);
    System.out.println(k + " " + Arrays.toString(Arrays.copyOf(eta, k)));
}
```

```rust
fn rimuovi_duplicati(a: &mut [i32]) -> usize {
    if a.is_empty() {
        return 0;
    }
    let mut scrittura = 1;
    for lettura in 1..a.len() {
        if a[lettura] != a[scrittura - 1] {
            a[scrittura] = a[lettura];
            scrittura += 1;
        }
    }
    scrittura
}

fn main() {
    let mut eta = [8, 19, 27, 27, 33, 33, 34, 52];
    let k = rimuovi_duplicati(&mut eta);
    println!("{} {:?}", k, &eta[..k]);
}
```

```go
package main

import (
	"fmt"
	"strings"
)

func rimuoviDuplicati(a []int) int {
	if len(a) == 0 {
		return 0
	}
	scrittura := 1
	for lettura := 1; lettura < len(a); lettura++ {
		if a[lettura] != a[scrittura-1] {
			a[scrittura] = a[lettura]
			scrittura++
		}
	}
	return scrittura
}

func main() {
	eta := []int{8, 19, 27, 27, 33, 33, 34, 52}
	k := rimuoviDuplicati(eta)
	fmt.Println(k, strings.ReplaceAll(fmt.Sprint(eta[:k]), " ", ", "))
}
```

```uscita
6 [8, 19, 27, 33, 34, 52]
```

## Sottoarray più corto con somma almeno s {#finestra-variabile}
tipo: algoritmo
cosa: Una finestra che si allarga a destra fino a raggiungere la somma e si stringe a sinistra finché la somma resta sufficiente: trova la lunghezza minima.
tempo: O(n)
spazio: O(1)
cerca: sliding window variabile finestra dinamica sottoarray minimo somma maggiore uguale due indici
livello: medio
vedi: algoritmi.finestra-scorrevole, algoritmi.finestra-senza-ripetizioni

Funziona con valori positivi: se ci sono numeri negativi stringere la finestra non garantisce niente.

### Passi

1. Parti con una finestra vuota e somma 0.
2. Allarga la finestra aggiungendo l’elemento a destra.
3. Finché la somma è almeno `s`, registra la lunghezza e togli l’elemento a sinistra.
4. Passa all’elemento successivo e ripeti.
5. Alla fine restituisci la lunghezza minima, o 0 se la somma non è mai bastata.

```js
function sottoarrayPiuCorto(a, obiettivo) {
  let somma = 0
  let inizio = 0
  let minimo = Infinity
  for (let fine = 0; fine < a.length; fine++) {
    somma += a[fine]
    while (somma >= obiettivo) {
      minimo = Math.min(minimo, fine - inizio + 1)
      somma -= a[inizio]
      inizio++
    }
  }
  return minimo === Infinity ? 0 : minimo
}

console.log(sottoarrayPiuCorto([2, 3, 1, 2, 4, 3], 7))
```

```python
def sottoarray_piu_corto(a, obiettivo):
    somma, inizio, minimo = 0, 0, len(a) + 1
    for fine, valore in enumerate(a):
        somma += valore
        while somma >= obiettivo:
            minimo = min(minimo, fine - inizio + 1)
            somma -= a[inizio]
            inizio += 1
    return 0 if minimo > len(a) else minimo


print(sottoarray_piu_corto([2, 3, 1, 2, 4, 3], 7))
```

```c
#include <stdio.h>

int sottoarray_piu_corto(const int a[], int n, int obiettivo) {
    int somma = 0, inizio = 0, minimo = n + 1;
    for (int fine = 0; fine < n; fine++) {
        somma += a[fine];
        while (somma >= obiettivo) {
            if (fine - inizio + 1 < minimo) minimo = fine - inizio + 1;
            somma -= a[inizio++];
        }
    }
    return minimo > n ? 0 : minimo;
}

int main(void) {
    int a[] = {2, 3, 1, 2, 4, 3};
    printf("%d\n", sottoarray_piu_corto(a, 6, 7));
}
```

```uscita
2
```

## Sottostringa più lunga senza ripetizioni {#finestra-senza-ripetizioni}
tipo: algoritmo
cosa: Trova la parte di testo più lunga senza lettere ripetute: la finestra cresce a destra e, se incontra una lettera già vista, salta oltre la vecchia posizione.
tempo: O(n)
spazio: O(k)
cerca: longest substring without repeating characters finestra mappa ultima posizione lettere uniche
livello: medio
vedi: algoritmi.finestra-variabile

Lo spazio dipende dal numero k di lettere diverse possibili. In caso di parità tiene la prima sottostringa trovata.

### Passi

1. Tieni una tabella con l’ultima posizione in cui hai visto ogni lettera.
2. Scorri il testo con l’indice destro della finestra.
3. Se la lettera è già dentro la finestra, porta l’inizio subito dopo la sua posizione precedente.
4. Aggiorna la posizione della lettera.
5. Se la finestra è più lunga della migliore, ricorda inizio e lunghezza.

```js
function senzaRipetizioni(testo) {
  const ultima = new Map()
  let inizio = 0
  let migliore = ''
  for (let i = 0; i < testo.length; i++) {
    const lettera = testo[i]
    if (ultima.has(lettera) && ultima.get(lettera) >= inizio) inizio = ultima.get(lettera) + 1
    ultima.set(lettera, i)
    if (i - inizio + 1 > migliore.length) migliore = testo.slice(inizio, i + 1)
  }
  return migliore
}

const parola = senzaRipetizioni('marcoconti')
console.log(parola.length, parola)
```

```python
def senza_ripetizioni(testo):
    ultima = {}
    inizio = 0
    migliore = ''
    for i, lettera in enumerate(testo):
        if lettera in ultima and ultima[lettera] >= inizio:
            inizio = ultima[lettera] + 1
        ultima[lettera] = i
        if i - inizio + 1 > len(migliore):
            migliore = testo[inizio:i + 1]
    return migliore


parola = senza_ripetizioni('marcoconti')
print(len(parola), parola)
```

```c
#include <stdio.h>
#include <string.h>

void senza_ripetizioni(const char *testo, int *inizio_migliore, int *lunghezza) {
    int ultima[256];
    for (int c = 0; c < 256; c++) ultima[c] = -1;
    int inizio = 0;
    *inizio_migliore = 0;
    *lunghezza = 0;
    for (int i = 0; testo[i] != '\0'; i++) {
        unsigned char lettera = testo[i];
        if (ultima[lettera] >= inizio) inizio = ultima[lettera] + 1;
        ultima[lettera] = i;
        if (i - inizio + 1 > *lunghezza) {
            *inizio_migliore = inizio;
            *lunghezza = i - inizio + 1;
        }
    }
}

int main(void) {
    int inizio, lunghezza;
    const char *testo = "marcoconti";
    senza_ripetizioni(testo, &inizio, &lunghezza);
    printf("%d %.*s\n", lunghezza, lunghezza, testo + inizio);
}
```

```uscita
5 marco
```

## Unire due elenchi ordinati {#puntatori-unisci-ordinati}
tipo: algoritmo
cosa: Con un indice per elenco confronta le teste e copia sempre il più piccolo: ottieni un elenco ordinato in un solo passaggio. È il cuore del merge sort.
tempo: O(n + m)
spazio: O(n + m)
cerca: merge sorted arrays fondere unire ordinati due indici teste confronto
livello: base
vedi: algoritmi.ordina-fusione

### Passi

1. Metti un indice all’inizio di ciascun elenco.
2. Confronta i due elementi correnti.
3. Copia il più piccolo nel risultato (a parità, quello del primo elenco) e avanza solo il suo indice.
4. Quando un elenco finisce, copia tutto il resto dell’altro.

```js
function unisciOrdinati(a, b) {
  const risultato = []
  let i = 0
  let j = 0
  while (i < a.length && j < b.length) {
    risultato.push(a[i] <= b[j] ? a[i++] : b[j++])
  }
  return [...risultato, ...a.slice(i), ...b.slice(j)]
}

const primo = [8, 27, 34, 52]
const secondo = [19, 27, 33, 41]
console.log(`[${unisciOrdinati(primo, secondo).join(', ')}]`)
```

```python
def unisci_ordinati(a, b):
    risultato = []
    i = j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            risultato.append(a[i])
            i += 1
        else:
            risultato.append(b[j])
            j += 1
    return risultato + a[i:] + b[j:]


primo = [8, 27, 34, 52]
secondo = [19, 27, 33, 41]
print(unisci_ordinati(primo, secondo))
```

```c
#include <stdio.h>

int unisci_ordinati(const int a[], int na, const int b[], int nb, int r[]) {
    int i = 0, j = 0, k = 0;
    while (i < na && j < nb) r[k++] = a[i] <= b[j] ? a[i++] : b[j++];
    while (i < na) r[k++] = a[i++];
    while (j < nb) r[k++] = b[j++];
    return k;
}

int main(void) {
    int primo[] = {8, 27, 34, 52};
    int secondo[] = {19, 27, 33, 41};
    int r[8];
    int n = unisci_ordinati(primo, 4, secondo, 4, r);
    printf("[");
    for (int i = 0; i < n; i++) printf("%s%d", i ? ", " : "", r[i]);
    printf("]\n");
}
```

```uscita
[8, 19, 27, 27, 33, 34, 41, 52]
```

## Controllare un palindromo con due puntatori {#puntatori-palindromo}
tipo: algoritmo
cosa: Confronta il primo e l’ultimo carattere e avanza verso il centro, saltando gli spazi e ignorando maiuscole e minuscole.
tempo: O(n)
spazio: O(1)
cerca: palindromo palindrome specchio frase simmetrica due indici estremi isPalindrome
livello: base
vedi: algoritmi.puntatori-inverti, algoritmi.stringa-palindromo

Qui si saltano solo gli spazi; per saltare anche la punteggiatura vedi `stringa-palindromo`. Con lettere accentate o testi Unicode serve prima una normalizzazione: i caratteri qui sono ASCII.

### Passi

1. Metti un indice all’inizio e uno alla fine del testo.
2. Se uno dei due indica uno spazio, spostalo verso il centro.
3. Se i due caratteri (in minuscolo) sono diversi, il testo non è palindromo.
4. Se sono uguali, avanza entrambi.
5. Quando gli indici si incontrano, il testo è palindromo.

```js
function ePalindromo(testo) {
  let sx = 0
  let dx = testo.length - 1
  while (sx < dx) {
    if (testo[sx] === ' ') sx++
    else if (testo[dx] === ' ') dx--
    else if (testo[sx].toLowerCase() !== testo[dx].toLowerCase()) return false
    else {
      sx++
      dx--
    }
  }
  return true
}

for (const frase of ['I topi non avevano nipoti', 'Marco Conti']) {
  console.log(ePalindromo(frase) ? 'palindromo' : 'non palindromo')
}
```

```python
def e_palindromo(testo):
    sx, dx = 0, len(testo) - 1
    while sx < dx:
        if testo[sx] == ' ':
            sx += 1
        elif testo[dx] == ' ':
            dx -= 1
        elif testo[sx].lower() != testo[dx].lower():
            return False
        else:
            sx += 1
            dx -= 1
    return True


for frase in ['I topi non avevano nipoti', 'Marco Conti']:
    print('palindromo' if e_palindromo(frase) else 'non palindromo')
```

```c
#include <ctype.h>
#include <stdio.h>
#include <string.h>

bool e_palindromo(const char *testo) {
    int sx = 0, dx = (int)strlen(testo) - 1;
    while (sx < dx) {
        if (testo[sx] == ' ') sx++;
        else if (testo[dx] == ' ') dx--;
        else if (tolower((unsigned char)testo[sx]) != tolower((unsigned char)testo[dx])) return false;
        else {
            sx++;
            dx--;
        }
    }
    return true;
}

int main(void) {
    const char *frasi[] = {"I topi non avevano nipoti", "Marco Conti"};
    for (int i = 0; i < 2; i++) puts(e_palindromo(frasi[i]) ? "palindromo" : "non palindromo");
}
```

```uscita
palindromo
non palindromo
```

## Invertire un elenco sul posto {#puntatori-inverti}
tipo: algoritmo
cosa: Scambia il primo con l’ultimo elemento, poi il secondo con il penultimo, e così via fino al centro, senza elenchi di appoggio.
tempo: O(n)
spazio: O(1)
cerca: reverse in place invertire rovesciare array scambio estremi due indici
livello: base
vedi: algoritmi.puntatori-palindromo, algoritmi.stringa-inverti-parole

### Passi

1. Metti un indice `sx` all’inizio e uno `dx` alla fine.
2. Scambia i due elementi.
3. Avanza `sx` e arretra `dx`.
4. Ripeti finché `sx` è minore di `dx`.

```js
function inverti(a) {
  let sx = 0
  let dx = a.length - 1
  while (sx < dx) {
    ;[a[sx], a[dx]] = [a[dx], a[sx]]
    sx++
    dx--
  }
}

const eta = [8, 19, 27, 33, 34]
inverti(eta)
console.log(`[${eta.join(', ')}]`)
```

```python
def inverti(a):
    sx, dx = 0, len(a) - 1
    while sx < dx:
        a[sx], a[dx] = a[dx], a[sx]
        sx += 1
        dx -= 1


eta = [8, 19, 27, 33, 34]
inverti(eta)
print(eta)
```

```c
#include <stdio.h>

void inverti(int a[], int n) {
    for (int sx = 0, dx = n - 1; sx < dx; sx++, dx--) {
        int temp = a[sx];
        a[sx] = a[dx];
        a[dx] = temp;
    }
}

int main(void) {
    int eta[] = {8, 19, 27, 33, 34};
    inverti(eta, 5);
    printf("[");
    for (int i = 0; i < 5; i++) printf("%s%d", i ? ", " : "", eta[i]);
    printf("]\n");
}
```

```uscita
[34, 33, 27, 19, 8]
```

## Spostare gli zeri in fondo {#puntatori-lento-veloce}
tipo: algoritmo
cosa: Un indice veloce legge tutto, uno lento segna dove va il prossimo valore non nullo: gli zeri finiscono in fondo e l’ordine degli altri non cambia.
tempo: O(n)
spazio: O(1)
cerca: move zeroes slow fast pointers partizionare stabile compattare filtrare sul posto
livello: medio
vedi: algoritmi.puntatori-rimuovi-duplicati

La stessa tecnica filtra un elenco sul posto con qualsiasi condizione.

### Passi

1. Metti l’indice lento `scrittura` a 0.
2. Scorri l’elenco con l’indice veloce `lettura`.
3. Se l’elemento non è zero, scambialo con quello in posizione `scrittura` e avanza `scrittura`.
4. Alla fine tutti i non zeri sono all’inizio, nell’ordine originale.

```js
function spostaZeri(a) {
  let scrittura = 0
  for (let lettura = 0; lettura < a.length; lettura++) {
    if (a[lettura] !== 0) {
      ;[a[scrittura], a[lettura]] = [a[lettura], a[scrittura]]
      scrittura++
    }
  }
}

const minuti = [0, 12, 0, 7, 25, 0, 3]
spostaZeri(minuti)
console.log(`[${minuti.join(', ')}]`)
```

```python
def sposta_zeri(a):
    scrittura = 0
    for lettura in range(len(a)):
        if a[lettura] != 0:
            a[scrittura], a[lettura] = a[lettura], a[scrittura]
            scrittura += 1


minuti = [0, 12, 0, 7, 25, 0, 3]
sposta_zeri(minuti)
print(minuti)
```

```c
#include <stdio.h>

void sposta_zeri(int a[], int n) {
    int scrittura = 0;
    for (int lettura = 0; lettura < n; lettura++) {
        if (a[lettura] != 0) {
            int temp = a[scrittura];
            a[scrittura++] = a[lettura];
            a[lettura] = temp;
        }
    }
}

int main(void) {
    int minuti[] = {0, 12, 0, 7, 25, 0, 3};
    sposta_zeri(minuti, 7);
    printf("[");
    for (int i = 0; i < 7; i++) printf("%s%d", i ? ", " : "", minuti[i]);
    printf("]\n");
}
```

```uscita
[12, 7, 25, 3, 0, 0, 0]
```

## Terne con somma zero {#puntatori-tre-somme}
tipo: algoritmo
cosa: Ordina l’elenco, fissa un valore e cerca le coppie che completano la terna con la tecnica dei due puntatori: O(n²) invece di O(n³).
tempo: O(n²)
spazio: O(1)
cerca: three sum 3sum terne somma zero tre numeri due puntatori duplicati
livello: medio
vedi: algoritmi.puntatori-coppia-somma

### Passi

1. Ordina l’elenco (qui è già ordinato).
2. Fissa un elemento `a[i]`, saltando i valori uguali al precedente.
3. Cerca con due puntatori nella parte destra una coppia che sommi a `-a[i]`.
4. Se la terna somma zero, stampala e sposta entrambi i puntatori saltando i duplicati.
5. Se la somma è negativa avanza `sx`, se è positiva arretra `dx`.

```js
function treSomme(a) {
  const terne = []
  for (let i = 0; i < a.length - 2; i++) {
    if (i > 0 && a[i] === a[i - 1]) continue
    let sx = i + 1
    let dx = a.length - 1
    while (sx < dx) {
      const totale = a[i] + a[sx] + a[dx]
      if (totale === 0) {
        terne.push([a[i], a[sx], a[dx]])
        sx++
        dx--
        while (sx < dx && a[sx] === a[sx - 1]) sx++
      } else if (totale < 0) sx++
      else dx--
    }
  }
  return terne
}

for (const terna of treSomme([-4, -1, -1, 0, 1, 2])) console.log(terna.join(' '))
```

```python
def tre_somme(a):
    terne = []
    for i in range(len(a) - 2):
        if i > 0 and a[i] == a[i - 1]:
            continue
        sx, dx = i + 1, len(a) - 1
        while sx < dx:
            totale = a[i] + a[sx] + a[dx]
            if totale == 0:
                terne.append((a[i], a[sx], a[dx]))
                sx += 1
                dx -= 1
                while sx < dx and a[sx] == a[sx - 1]:
                    sx += 1
            elif totale < 0:
                sx += 1
            else:
                dx -= 1
    return terne


for terna in tre_somme([-4, -1, -1, 0, 1, 2]):
    print(*terna)
```

```c
#include <stdio.h>

void tre_somme(const int a[], int n) {
    for (int i = 0; i < n - 2; i++) {
        if (i > 0 && a[i] == a[i - 1]) continue;
        int sx = i + 1, dx = n - 1;
        while (sx < dx) {
            int totale = a[i] + a[sx] + a[dx];
            if (totale == 0) {
                printf("%d %d %d\n", a[i], a[sx], a[dx]);
                sx++;
                dx--;
                while (sx < dx && a[sx] == a[sx - 1]) sx++;
            } else if (totale < 0) {
                sx++;
            } else {
                dx--;
            }
        }
    }
}

int main(void) {
    int a[] = {-4, -1, -1, 0, 1, 2};
    tre_somme(a, 6);
}
```

```uscita
-1 -1 2
-1 0 1
```

## Contenitore con più acqua {#puntatori-contenitore}
tipo: algoritmo
cosa: Date altezze di barre, trova le due che con la distanza tra loro formano il contenitore più capiente: sposta sempre il puntatore sulla barra più bassa.
tempo: O(n)
spazio: O(1)
cerca: container with most water area massima barre altezze due puntatori più bassa
livello: medio
vedi: algoritmi.puntatori-coppia-somma

### Passi

1. Metti un puntatore alla prima barra e uno all’ultima.
2. Calcola l’area: distanza per l’altezza della più bassa delle due.
3. Tieni l’area se è la più grande vista.
4. Sposta il puntatore che sta sulla barra più bassa: finché la tieni, ogni contenitore più stretto non può contenere di più.
5. Ripeti finché i puntatori non si incontrano.

```js
function areaMassima(altezze) {
  let sx = 0
  let dx = altezze.length - 1
  let massima = 0
  while (sx < dx) {
    const area = (dx - sx) * Math.min(altezze[sx], altezze[dx])
    massima = Math.max(massima, area)
    if (altezze[sx] < altezze[dx]) sx++
    else dx--
  }
  return massima
}

console.log(areaMassima([1, 8, 6, 2, 5, 4, 8, 3, 7]))
```

```python
def area_massima(altezze):
    sx, dx = 0, len(altezze) - 1
    massima = 0
    while sx < dx:
        area = (dx - sx) * min(altezze[sx], altezze[dx])
        massima = max(massima, area)
        if altezze[sx] < altezze[dx]:
            sx += 1
        else:
            dx -= 1
    return massima


print(area_massima([1, 8, 6, 2, 5, 4, 8, 3, 7]))
```

```c
#include <stdio.h>

int area_massima(const int altezze[], int n) {
    int sx = 0, dx = n - 1, massima = 0;
    while (sx < dx) {
        int bassa = altezze[sx] < altezze[dx] ? altezze[sx] : altezze[dx];
        int area = (dx - sx) * bassa;
        if (area > massima) massima = area;
        if (altezze[sx] < altezze[dx]) sx++;
        else dx--;
    }
    return massima;
}

int main(void) {
    int altezze[] = {1, 8, 6, 2, 5, 4, 8, 3, 7};
    printf("%d\n", area_massima(altezze, 9));
}
```

```uscita
49
```
