---
argomento: ordinamento
titolo: Ordinamento
intro: Gli algoritmi che mettono in ordine un elenco, con costi, stabilità e il confronto con la funzione della libreria.
---

## Ordinamento a bolle {#ordina-bolle}
tipo: algoritmo
cosa: Confronta le coppie vicine e le scambia se sono nell’ordine sbagliato; a ogni giro il valore più grande arriva in fondo.
tempo: O(n²), migliore O(n)
spazio: O(1)
cerca: bubble sort scambi coppie adiacenti ordinare elenco numeri
livello: base
vedi: algoritmi.ordina-inserimento, algoritmi.ordina-selezione

È stabile, perché scambia solo se il primo è strettamente più grande. Il caso migliore O(n) vale solo con il controllo «nessuno scambio».

### Passi

1. Scorri l’elenco confrontando ogni elemento con il successivo.
2. Se sono nell’ordine sbagliato, scambiali.
3. A fine giro l’ultimo elemento è al suo posto: accorcia la parte da guardare di uno.
4. Ripeti finché un giro intero non fa scambi.

```js
function ordinaBolle(elenco) {
  const a = [...elenco]
  for (let fine = a.length - 1; fine > 0; fine--) {
    let scambi = false
    for (let i = 0; i < fine; i++) {
      if (a[i] > a[i + 1]) {
        const temp = a[i]
        a[i] = a[i + 1]
        a[i + 1] = temp
        scambi = true
      }
    }
    if (!scambi) break
  }
  return a
}

const eta = [34, 27, 41, 19, 52, 27, 8, 33]
console.log(`[${ordinaBolle(eta).join(', ')}]`)
```

```python
def ordina_bolle(elenco):
    a = list(elenco)
    for fine in range(len(a) - 1, 0, -1):
        scambi = False
        for i in range(fine):
            if a[i] > a[i + 1]:
                a[i], a[i + 1] = a[i + 1], a[i]
                scambi = True
        if not scambi:
            break
    return a


eta = [34, 27, 41, 19, 52, 27, 8, 33]
print(ordina_bolle(eta))
```

```c
#include <stdio.h>

void ordina_bolle(int a[], int n) {
    for (int fine = n - 1; fine > 0; fine--) {
        bool scambi = false;
        for (int i = 0; i < fine; i++) {
            if (a[i] > a[i + 1]) {
                int temp = a[i];
                a[i] = a[i + 1];
                a[i + 1] = temp;
                scambi = true;
            }
        }
        if (!scambi) break;
    }
}

void stampa(const int a[], int n) {
    printf("[");
    for (int i = 0; i < n; i++) printf("%s%d", i ? ", " : "", a[i]);
    printf("]\n");
}

int main(void) {
    int eta[] = {34, 27, 41, 19, 52, 27, 8, 33};
    int n = sizeof eta / sizeof eta[0];
    ordina_bolle(eta, n);
    stampa(eta, n);
}
```

```cpp
#include <print>
#include <utility>
#include <vector>

void ordina_bolle(std::vector<int>& a) {
    for (std::size_t fine = a.size(); fine > 1; --fine) {
        bool scambi = false;
        for (std::size_t i = 0; i + 1 < fine; ++i) {
            if (a[i] > a[i + 1]) {
                std::swap(a[i], a[i + 1]);
                scambi = true;
            }
        }
        if (!scambi) break;
    }
}

int main() {
    std::vector<int> eta{34, 27, 41, 19, 52, 27, 8, 33};
    ordina_bolle(eta);
    std::println("{}", eta);
}
```

```csharp
static void OrdinaBolle(int[] a)
{
    for (int fine = a.Length - 1; fine > 0; fine--)
    {
        bool scambi = false;
        for (int i = 0; i < fine; i++)
        {
            if (a[i] > a[i + 1])
            {
                (a[i], a[i + 1]) = (a[i + 1], a[i]);
                scambi = true;
            }
        }
        if (!scambi) break;
    }
}

int[] eta = [34, 27, 41, 19, 52, 27, 8, 33];
OrdinaBolle(eta);
Console.WriteLine($"[{string.Join(", ", eta)}]");
```

```java
void ordinaBolle(int[] a) {
    for (int fine = a.length - 1; fine > 0; fine--) {
        boolean scambi = false;
        for (int i = 0; i < fine; i++) {
            if (a[i] > a[i + 1]) {
                int temp = a[i];
                a[i] = a[i + 1];
                a[i + 1] = temp;
                scambi = true;
            }
        }
        if (!scambi) break;
    }
}

void main() {
    int[] eta = {34, 27, 41, 19, 52, 27, 8, 33};
    ordinaBolle(eta);
    System.out.println(Arrays.toString(eta));
}
```

```rust
fn ordina_bolle(a: &mut [i32]) {
    for fine in (1..a.len()).rev() {
        let mut scambi = false;
        for i in 0..fine {
            if a[i] > a[i + 1] {
                a.swap(i, i + 1);
                scambi = true;
            }
        }
        if !scambi {
            break;
        }
    }
}

fn main() {
    let mut eta = [34, 27, 41, 19, 52, 27, 8, 33];
    ordina_bolle(&mut eta);
    println!("{:?}", eta);
}
```

```go
package main

import (
	"fmt"
	"strings"
)

func ordinaBolle(a []int) {
	for fine := len(a) - 1; fine > 0; fine-- {
		scambi := false
		for i := 0; i < fine; i++ {
			if a[i] > a[i+1] {
				a[i], a[i+1] = a[i+1], a[i]
				scambi = true
			}
		}
		if !scambi {
			break
		}
	}
}

func main() {
	eta := []int{34, 27, 41, 19, 52, 27, 8, 33}
	ordinaBolle(eta)
	fmt.Println(strings.ReplaceAll(fmt.Sprint(eta), " ", ", "))
}
```

```uscita
[8, 19, 27, 27, 33, 34, 41, 52]
```

## Ordinamento per inserimento {#ordina-inserimento}
tipo: algoritmo
cosa: Prende un elemento alla volta e lo infila al posto giusto nella parte già ordinata, come si ordinano le carte in mano.
tempo: O(n²), migliore O(n)
spazio: O(1)
cerca: insertion sort carte in mano quasi ordinato stabile ordinare elenco
livello: base
vedi: algoritmi.ordina-bolle, algoritmi.ordina-shell

È stabile e va veloce su elenchi piccoli o quasi ordinati: per questo le librerie lo usano per i pezzi corti.

### Passi

1. Considera il primo elemento come una parte già ordinata.
2. Prendi l’elemento successivo e tienilo da parte.
3. Sposta a destra gli elementi ordinati che sono più grandi.
4. Metti l’elemento nel vuoto che resta e ripeti fino alla fine.

```js
function ordinaInserimento(elenco) {
  const a = [...elenco]
  for (let i = 1; i < a.length; i++) {
    const corrente = a[i]
    let j = i - 1
    while (j >= 0 && a[j] > corrente) {
      a[j + 1] = a[j]
      j--
    }
    a[j + 1] = corrente
  }
  return a
}

const eta = [34, 27, 41, 19, 52, 27, 8, 33]
console.log(`[${ordinaInserimento(eta).join(', ')}]`)
```

```python
def ordina_inserimento(elenco):
    a = list(elenco)
    for i in range(1, len(a)):
        corrente = a[i]
        j = i - 1
        while j >= 0 and a[j] > corrente:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = corrente
    return a


eta = [34, 27, 41, 19, 52, 27, 8, 33]
print(ordina_inserimento(eta))
```

```c
#include <stdio.h>

void ordina_inserimento(int a[], int n) {
    for (int i = 1; i < n; i++) {
        int corrente = a[i];
        int j = i - 1;
        while (j >= 0 && a[j] > corrente) {
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = corrente;
    }
}

void stampa(const int a[], int n) {
    printf("[");
    for (int i = 0; i < n; i++) printf("%s%d", i ? ", " : "", a[i]);
    printf("]\n");
}

int main(void) {
    int eta[] = {34, 27, 41, 19, 52, 27, 8, 33};
    int n = sizeof eta / sizeof eta[0];
    ordina_inserimento(eta, n);
    stampa(eta, n);
}
```

```cpp
#include <print>
#include <vector>

void ordina_inserimento(std::vector<int>& a) {
    for (std::size_t i = 1; i < a.size(); ++i) {
        int corrente = a[i];
        std::size_t j = i;
        while (j > 0 && a[j - 1] > corrente) {
            a[j] = a[j - 1];
            --j;
        }
        a[j] = corrente;
    }
}

int main() {
    std::vector<int> eta{34, 27, 41, 19, 52, 27, 8, 33};
    ordina_inserimento(eta);
    std::println("{}", eta);
}
```

```csharp
static void OrdinaInserimento(int[] a)
{
    for (int i = 1; i < a.Length; i++)
    {
        int corrente = a[i];
        int j = i - 1;
        while (j >= 0 && a[j] > corrente)
        {
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = corrente;
    }
}

int[] eta = [34, 27, 41, 19, 52, 27, 8, 33];
OrdinaInserimento(eta);
Console.WriteLine($"[{string.Join(", ", eta)}]");
```

```java
void ordinaInserimento(int[] a) {
    for (int i = 1; i < a.length; i++) {
        int corrente = a[i];
        int j = i - 1;
        while (j >= 0 && a[j] > corrente) {
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = corrente;
    }
}

void main() {
    int[] eta = {34, 27, 41, 19, 52, 27, 8, 33};
    ordinaInserimento(eta);
    System.out.println(Arrays.toString(eta));
}
```

```rust
fn ordina_inserimento(a: &mut [i32]) {
    for i in 1..a.len() {
        let corrente = a[i];
        let mut j = i;
        while j > 0 && a[j - 1] > corrente {
            a[j] = a[j - 1];
            j -= 1;
        }
        a[j] = corrente;
    }
}

fn main() {
    let mut eta = [34, 27, 41, 19, 52, 27, 8, 33];
    ordina_inserimento(&mut eta);
    println!("{:?}", eta);
}
```

```go
package main

import (
	"fmt"
	"strings"
)

func ordinaInserimento(a []int) {
	for i := 1; i < len(a); i++ {
		corrente := a[i]
		j := i - 1
		for j >= 0 && a[j] > corrente {
			a[j+1] = a[j]
			j--
		}
		a[j+1] = corrente
	}
}

func main() {
	eta := []int{34, 27, 41, 19, 52, 27, 8, 33}
	ordinaInserimento(eta)
	fmt.Println(strings.ReplaceAll(fmt.Sprint(eta), " ", ", "))
}
```

```uscita
[8, 19, 27, 27, 33, 34, 41, 52]
```

## Ordinamento per selezione {#ordina-selezione}
tipo: algoritmo
cosa: Cerca il valore più piccolo della parte non ordinata e lo porta in testa con uno scambio; fa pochi scambi ma molti confronti.
tempo: O(n²)
spazio: O(1)
cerca: selection sort minimo scambio non stabile ordinare elenco
livello: base
vedi: algoritmi.ordina-bolle, algoritmi.ordina-heap

È O(n²) anche se l’elenco è già ordinato e, con lo scambio a distanza, non è stabile.

### Passi

1. Parti dalla posizione 0.
2. Cerca il valore minimo da questa posizione fino alla fine.
3. Scambialo con l’elemento della posizione corrente.
4. Avanza di una posizione e ripeti fino a n − 1.

```js
function ordinaSelezione(elenco) {
  const a = [...elenco]
  for (let i = 0; i < a.length - 1; i++) {
    let minimo = i
    for (let j = i + 1; j < a.length; j++) {
      if (a[j] < a[minimo]) minimo = j
    }
    const temp = a[i]
    a[i] = a[minimo]
    a[minimo] = temp
  }
  return a
}

const eta = [34, 27, 41, 19, 52, 27, 8, 33]
console.log(`[${ordinaSelezione(eta).join(', ')}]`)
```

```python
def ordina_selezione(elenco):
    a = list(elenco)
    for i in range(len(a) - 1):
        minimo = i
        for j in range(i + 1, len(a)):
            if a[j] < a[minimo]:
                minimo = j
        a[i], a[minimo] = a[minimo], a[i]
    return a


eta = [34, 27, 41, 19, 52, 27, 8, 33]
print(ordina_selezione(eta))
```

```c
#include <stdio.h>

void ordina_selezione(int a[], int n) {
    for (int i = 0; i < n - 1; i++) {
        int minimo = i;
        for (int j = i + 1; j < n; j++) {
            if (a[j] < a[minimo]) minimo = j;
        }
        int temp = a[i];
        a[i] = a[minimo];
        a[minimo] = temp;
    }
}

void stampa(const int a[], int n) {
    printf("[");
    for (int i = 0; i < n; i++) printf("%s%d", i ? ", " : "", a[i]);
    printf("]\n");
}

int main(void) {
    int eta[] = {34, 27, 41, 19, 52, 27, 8, 33};
    int n = sizeof eta / sizeof eta[0];
    ordina_selezione(eta, n);
    stampa(eta, n);
}
```

```cpp
#include <print>
#include <utility>
#include <vector>

void ordina_selezione(std::vector<int>& a) {
    for (std::size_t i = 0; i + 1 < a.size(); ++i) {
        std::size_t minimo = i;
        for (std::size_t j = i + 1; j < a.size(); ++j) {
            if (a[j] < a[minimo]) minimo = j;
        }
        std::swap(a[i], a[minimo]);
    }
}

int main() {
    std::vector<int> eta{34, 27, 41, 19, 52, 27, 8, 33};
    ordina_selezione(eta);
    std::println("{}", eta);
}
```

```csharp
static void OrdinaSelezione(int[] a)
{
    for (int i = 0; i < a.Length - 1; i++)
    {
        int minimo = i;
        for (int j = i + 1; j < a.Length; j++)
        {
            if (a[j] < a[minimo]) minimo = j;
        }
        (a[i], a[minimo]) = (a[minimo], a[i]);
    }
}

int[] eta = [34, 27, 41, 19, 52, 27, 8, 33];
OrdinaSelezione(eta);
Console.WriteLine($"[{string.Join(", ", eta)}]");
```

```java
void ordinaSelezione(int[] a) {
    for (int i = 0; i < a.length - 1; i++) {
        int minimo = i;
        for (int j = i + 1; j < a.length; j++) {
            if (a[j] < a[minimo]) minimo = j;
        }
        int temp = a[i];
        a[i] = a[minimo];
        a[minimo] = temp;
    }
}

void main() {
    int[] eta = {34, 27, 41, 19, 52, 27, 8, 33};
    ordinaSelezione(eta);
    System.out.println(Arrays.toString(eta));
}
```

```rust
fn ordina_selezione(a: &mut [i32]) {
    for i in 0..a.len() - 1 {
        let mut minimo = i;
        for j in i + 1..a.len() {
            if a[j] < a[minimo] {
                minimo = j;
            }
        }
        a.swap(i, minimo);
    }
}

fn main() {
    let mut eta = [34, 27, 41, 19, 52, 27, 8, 33];
    ordina_selezione(&mut eta);
    println!("{:?}", eta);
}
```

```go
package main

import (
	"fmt"
	"strings"
)

func ordinaSelezione(a []int) {
	for i := 0; i < len(a)-1; i++ {
		minimo := i
		for j := i + 1; j < len(a); j++ {
			if a[j] < a[minimo] {
				minimo = j
			}
		}
		a[i], a[minimo] = a[minimo], a[i]
	}
}

func main() {
	eta := []int{34, 27, 41, 19, 52, 27, 8, 33}
	ordinaSelezione(eta)
	fmt.Println(strings.ReplaceAll(fmt.Sprint(eta), " ", ", "))
}
```

```uscita
[8, 19, 27, 27, 33, 34, 41, 52]
```

## Ordinamento per fusione {#ordina-fusione}
tipo: algoritmo
cosa: Divide l’elenco a metà, ordina le due metà con la stessa regola e le fonde: sempre O(n log n) e stabile, ma usa memoria in più.
tempo: O(n log n)
spazio: O(n)
cerca: merge sort divide et impera fondere metà stabile ordinare elenco
livello: medio
vedi: algoritmi.ordina-quick, algoritmi.puntatori-unisci-ordinati

Resta stabile se, a parità, nella fusione prendi dalla metà sinistra (`<=`). La fusione di due elenchi ordinati è la stessa di `algoritmi.puntatori-unisci-ordinati`.

### Passi

1. Se l’intervallo ha meno di due elementi, è già ordinato.
2. Dividi l’intervallo a metà e ordina ricorsivamente le due metà.
3. Scorri le due metà insieme e copia ogni volta il più piccolo dei due.
4. Copia i valori rimasti e riporta il risultato nell’elenco.

```js
function ordinaFusione(a) {
  if (a.length < 2) return a
  const meta = Math.floor(a.length / 2)
  const sinistra = ordinaFusione(a.slice(0, meta))
  const destra = ordinaFusione(a.slice(meta))
  const fuso = []
  let i = 0
  let j = 0
  while (i < sinistra.length && j < destra.length) {
    fuso.push(sinistra[i] <= destra[j] ? sinistra[i++] : destra[j++])
  }
  return [...fuso, ...sinistra.slice(i), ...destra.slice(j)]
}

const eta = [34, 27, 41, 19, 52, 27, 8, 33]
console.log(`[${ordinaFusione(eta).join(', ')}]`)
```

```python
def ordina_fusione(a):
    if len(a) < 2:
        return a
    meta = len(a) // 2
    sinistra = ordina_fusione(a[:meta])
    destra = ordina_fusione(a[meta:])
    fuso = []
    i = j = 0
    while i < len(sinistra) and j < len(destra):
        if sinistra[i] <= destra[j]:
            fuso.append(sinistra[i])
            i += 1
        else:
            fuso.append(destra[j])
            j += 1
    return fuso + sinistra[i:] + destra[j:]


eta = [34, 27, 41, 19, 52, 27, 8, 33]
print(ordina_fusione(eta))
```

```c
#include <stdio.h>

void ordina_fusione(int a[], int tmp[], int sx, int dx) {
    if (dx - sx < 2) return;
    int meta = (sx + dx) / 2;
    ordina_fusione(a, tmp, sx, meta);
    ordina_fusione(a, tmp, meta, dx);
    int i = sx, j = meta, k = sx;
    while (i < meta && j < dx) tmp[k++] = a[i] <= a[j] ? a[i++] : a[j++];
    while (i < meta) tmp[k++] = a[i++];
    while (j < dx) tmp[k++] = a[j++];
    for (k = sx; k < dx; k++) a[k] = tmp[k];
}

void stampa(const int a[], int n) {
    printf("[");
    for (int i = 0; i < n; i++) printf("%s%d", i ? ", " : "", a[i]);
    printf("]\n");
}

int main(void) {
    int eta[] = {34, 27, 41, 19, 52, 27, 8, 33};
    int n = sizeof eta / sizeof eta[0];
    int tmp[8];
    ordina_fusione(eta, tmp, 0, n);
    stampa(eta, n);
}
```

```cpp
#include <algorithm>
#include <print>
#include <vector>

void ordina_fusione(std::vector<int>& a, std::vector<int>& tmp, std::size_t sx, std::size_t dx) {
    if (dx - sx < 2) return;
    std::size_t meta = (sx + dx) / 2;
    ordina_fusione(a, tmp, sx, meta);
    ordina_fusione(a, tmp, meta, dx);
    std::size_t i = sx, j = meta, k = sx;
    while (i < meta && j < dx) tmp[k++] = a[i] <= a[j] ? a[i++] : a[j++];
    while (i < meta) tmp[k++] = a[i++];
    while (j < dx) tmp[k++] = a[j++];
    std::copy(tmp.begin() + sx, tmp.begin() + dx, a.begin() + sx);
}

int main() {
    std::vector<int> eta{34, 27, 41, 19, 52, 27, 8, 33};
    std::vector<int> tmp(eta.size());
    ordina_fusione(eta, tmp, 0, eta.size());
    std::println("{}", eta);
}
```

```csharp
static void OrdinaFusione(int[] a, int[] tmp, int sx, int dx)
{
    if (dx - sx < 2) return;
    int meta = (sx + dx) / 2;
    OrdinaFusione(a, tmp, sx, meta);
    OrdinaFusione(a, tmp, meta, dx);
    int i = sx, j = meta, k = sx;
    while (i < meta && j < dx) tmp[k++] = a[i] <= a[j] ? a[i++] : a[j++];
    while (i < meta) tmp[k++] = a[i++];
    while (j < dx) tmp[k++] = a[j++];
    Array.Copy(tmp, sx, a, sx, dx - sx);
}

int[] eta = [34, 27, 41, 19, 52, 27, 8, 33];
OrdinaFusione(eta, new int[eta.Length], 0, eta.Length);
Console.WriteLine($"[{string.Join(", ", eta)}]");
```

```java
void ordinaFusione(int[] a, int[] tmp, int sx, int dx) {
    if (dx - sx < 2) return;
    int meta = (sx + dx) / 2;
    ordinaFusione(a, tmp, sx, meta);
    ordinaFusione(a, tmp, meta, dx);
    int i = sx, j = meta, k = sx;
    while (i < meta && j < dx) tmp[k++] = a[i] <= a[j] ? a[i++] : a[j++];
    while (i < meta) tmp[k++] = a[i++];
    while (j < dx) tmp[k++] = a[j++];
    System.arraycopy(tmp, sx, a, sx, dx - sx);
}

void main() {
    int[] eta = {34, 27, 41, 19, 52, 27, 8, 33};
    ordinaFusione(eta, new int[eta.length], 0, eta.length);
    System.out.println(Arrays.toString(eta));
}
```

```rust
fn ordina_fusione(a: &mut [i32]) {
    let n = a.len();
    if n < 2 {
        return;
    }
    let meta = n / 2;
    ordina_fusione(&mut a[..meta]);
    ordina_fusione(&mut a[meta..]);
    let mut fuso = Vec::with_capacity(n);
    let (mut i, mut j) = (0, meta);
    while i < meta && j < n {
        if a[i] <= a[j] {
            fuso.push(a[i]);
            i += 1;
        } else {
            fuso.push(a[j]);
            j += 1;
        }
    }
    fuso.extend_from_slice(&a[i..meta]);
    fuso.extend_from_slice(&a[j..]);
    a.copy_from_slice(&fuso);
}

fn main() {
    let mut eta = [34, 27, 41, 19, 52, 27, 8, 33];
    ordina_fusione(&mut eta);
    println!("{:?}", eta);
}
```

```go
package main

import (
	"fmt"
	"strings"
)

func ordinaFusione(a []int) {
	if len(a) < 2 {
		return
	}
	meta := len(a) / 2
	ordinaFusione(a[:meta])
	ordinaFusione(a[meta:])
	fuso := make([]int, 0, len(a))
	i, j := 0, meta
	for i < meta && j < len(a) {
		if a[i] <= a[j] {
			fuso = append(fuso, a[i])
			i++
		} else {
			fuso = append(fuso, a[j])
			j++
		}
	}
	fuso = append(fuso, a[i:meta]...)
	fuso = append(fuso, a[j:]...)
	copy(a, fuso)
}

func main() {
	eta := []int{34, 27, 41, 19, 52, 27, 8, 33}
	ordinaFusione(eta)
	fmt.Println(strings.ReplaceAll(fmt.Sprint(eta), " ", ", "))
}
```

```uscita
[8, 19, 27, 27, 33, 34, 41, 52]
```

## Quick sort {#ordina-quick}
tipo: algoritmo
cosa: Sceglie un perno, porta a sinistra i valori più piccoli e a destra i più grandi, poi ordina le due parti: in pratica è il più veloce.
tempo: O(n log n), peggiore O(n²)
spazio: O(log n), peggiore O(n)
cerca: quicksort quick sort perno pivot partizione lomuto divide et impera ordinare elenco
livello: medio
vedi: algoritmi.ordina-fusione, algoritmi.ordina-quickselect

Non è stabile. Con l’ultimo elemento come perno, un elenco già ordinato è il caso peggiore: le librerie scelgono il perno a caso o al centro.

### Passi

1. Se l’intervallo ha meno di due elementi, hai finito.
2. Prendi l’ultimo elemento come perno.
3. Scorri gli altri e porta a sinistra quelli minori del perno.
4. Metti il perno subito dopo i minori: è al suo posto definitivo.
5. Ripeti la procedura sulla parte a sinistra e su quella a destra.

```js
function ordinaQuick(a, sx = 0, dx = a.length) {
  if (dx - sx < 2) return a
  const perno = a[dx - 1]
  let p = sx
  for (let i = sx; i < dx - 1; i++) {
    if (a[i] < perno) {
      ;[a[i], a[p]] = [a[p], a[i]]
      p++
    }
  }
  ;[a[p], a[dx - 1]] = [a[dx - 1], a[p]]
  ordinaQuick(a, sx, p)
  ordinaQuick(a, p + 1, dx)
  return a
}

const eta = [34, 27, 41, 19, 52, 27, 8, 33]
console.log(`[${ordinaQuick([...eta]).join(', ')}]`)
```

```python
def ordina_quick(a, sx=0, dx=None):
    if dx is None:
        dx = len(a)
    if dx - sx < 2:
        return a
    perno = a[dx - 1]
    p = sx
    for i in range(sx, dx - 1):
        if a[i] < perno:
            a[i], a[p] = a[p], a[i]
            p += 1
    a[p], a[dx - 1] = a[dx - 1], a[p]
    ordina_quick(a, sx, p)
    ordina_quick(a, p + 1, dx)
    return a


eta = [34, 27, 41, 19, 52, 27, 8, 33]
print(ordina_quick(list(eta)))
```

```c
#include <stdio.h>

void ordina_quick(int a[], int sx, int dx) {
    if (dx - sx < 2) return;
    int perno = a[dx - 1];
    int p = sx;
    for (int i = sx; i < dx - 1; i++) {
        if (a[i] < perno) {
            int temp = a[i];
            a[i] = a[p];
            a[p++] = temp;
        }
    }
    a[dx - 1] = a[p];
    a[p] = perno;
    ordina_quick(a, sx, p);
    ordina_quick(a, p + 1, dx);
}

void stampa(const int a[], int n) {
    printf("[");
    for (int i = 0; i < n; i++) printf("%s%d", i ? ", " : "", a[i]);
    printf("]\n");
}

int main(void) {
    int eta[] = {34, 27, 41, 19, 52, 27, 8, 33};
    int n = sizeof eta / sizeof eta[0];
    ordina_quick(eta, 0, n);
    stampa(eta, n);
}
```

```cpp
#include <print>
#include <utility>
#include <vector>

void ordina_quick(std::vector<int>& a, std::size_t sx, std::size_t dx) {
    if (dx - sx < 2) return;
    int perno = a[dx - 1];
    std::size_t p = sx;
    for (std::size_t i = sx; i < dx - 1; ++i) {
        if (a[i] < perno) std::swap(a[i], a[p++]);
    }
    std::swap(a[p], a[dx - 1]);
    ordina_quick(a, sx, p);
    ordina_quick(a, p + 1, dx);
}

int main() {
    std::vector<int> eta{34, 27, 41, 19, 52, 27, 8, 33};
    ordina_quick(eta, 0, eta.size());
    std::println("{}", eta);
}
```

```csharp
static void OrdinaQuick(int[] a, int sx, int dx)
{
    if (dx - sx < 2) return;
    int perno = a[dx - 1];
    int p = sx;
    for (int i = sx; i < dx - 1; i++)
    {
        if (a[i] < perno)
        {
            (a[i], a[p]) = (a[p], a[i]);
            p++;
        }
    }
    (a[p], a[dx - 1]) = (a[dx - 1], a[p]);
    OrdinaQuick(a, sx, p);
    OrdinaQuick(a, p + 1, dx);
}

int[] eta = [34, 27, 41, 19, 52, 27, 8, 33];
OrdinaQuick(eta, 0, eta.Length);
Console.WriteLine($"[{string.Join(", ", eta)}]");
```

```java
void ordinaQuick(int[] a, int sx, int dx) {
    if (dx - sx < 2) return;
    int perno = a[dx - 1];
    int p = sx;
    for (int i = sx; i < dx - 1; i++) {
        if (a[i] < perno) {
            int temp = a[i];
            a[i] = a[p];
            a[p++] = temp;
        }
    }
    a[dx - 1] = a[p];
    a[p] = perno;
    ordinaQuick(a, sx, p);
    ordinaQuick(a, p + 1, dx);
}

void main() {
    int[] eta = {34, 27, 41, 19, 52, 27, 8, 33};
    ordinaQuick(eta, 0, eta.length);
    System.out.println(Arrays.toString(eta));
}
```

```rust
fn ordina_quick(a: &mut [i32]) {
    let n = a.len();
    if n < 2 {
        return;
    }
    let perno = a[n - 1];
    let mut p = 0;
    for i in 0..n - 1 {
        if a[i] < perno {
            a.swap(i, p);
            p += 1;
        }
    }
    a.swap(p, n - 1);
    let (sinistra, destra) = a.split_at_mut(p);
    ordina_quick(sinistra);
    ordina_quick(&mut destra[1..]);
}

fn main() {
    let mut eta = [34, 27, 41, 19, 52, 27, 8, 33];
    ordina_quick(&mut eta);
    println!("{:?}", eta);
}
```

```go
package main

import (
	"fmt"
	"strings"
)

func ordinaQuick(a []int) {
	if len(a) < 2 {
		return
	}
	ultimo := len(a) - 1
	perno := a[ultimo]
	p := 0
	for i := 0; i < ultimo; i++ {
		if a[i] < perno {
			a[i], a[p] = a[p], a[i]
			p++
		}
	}
	a[p], a[ultimo] = a[ultimo], a[p]
	ordinaQuick(a[:p])
	ordinaQuick(a[p+1:])
}

func main() {
	eta := []int{34, 27, 41, 19, 52, 27, 8, 33}
	ordinaQuick(eta)
	fmt.Println(strings.ReplaceAll(fmt.Sprint(eta), " ", ", "))
}
```

```uscita
[8, 19, 27, 27, 33, 34, 41, 52]
```

## Heap sort {#ordina-heap}
tipo: algoritmo
cosa: Trasforma l’elenco in uno heap (il padre è sempre il più grande), poi porta il massimo in fondo e riaggiusta lo heap, un elemento alla volta.
tempo: O(n log n)
spazio: O(1)
cerca: heapsort mucchio albero binario sift down massimo ordinare elenco
livello: avanzato
vedi: algoritmi.ordina-selezione, algoritmi.ordina-quick, strutture.sd-heap-sort, strutture.sd-heap-impl

Garantisce O(n log n) anche nel caso peggiore e non usa memoria in più, ma non è stabile. Lo heap come struttura dati è nel catalogo `strutture`.

### Passi

1. Vedi l’elenco come un albero: i figli di i sono 2i+1 e 2i+2.
2. Costruisci lo heap: da metà elenco verso l’inizio, fai scendere ogni nodo sotto il figlio più grande.
3. Scambia la radice (il massimo) con l’ultimo elemento dello heap.
4. Riduci lo heap di uno e fai scendere la nuova radice.
5. Ripeti finché lo heap non è vuoto.

```js
function scendi(a, n, i) {
  while (true) {
    let massimo = i
    const s = 2 * i + 1
    const d = 2 * i + 2
    if (s < n && a[s] > a[massimo]) massimo = s
    if (d < n && a[d] > a[massimo]) massimo = d
    if (massimo === i) return
    ;[a[i], a[massimo]] = [a[massimo], a[i]]
    i = massimo
  }
}

function ordinaHeap(elenco) {
  const a = [...elenco]
  for (let i = Math.floor(a.length / 2) - 1; i >= 0; i--) scendi(a, a.length, i)
  for (let fine = a.length - 1; fine > 0; fine--) {
    ;[a[0], a[fine]] = [a[fine], a[0]]
    scendi(a, fine, 0)
  }
  return a
}

const eta = [34, 27, 41, 19, 52, 27, 8, 33]
console.log(`[${ordinaHeap(eta).join(', ')}]`)
```

```python
def scendi(a, n, i):
    while True:
        massimo, s, d = i, 2 * i + 1, 2 * i + 2
        if s < n and a[s] > a[massimo]:
            massimo = s
        if d < n and a[d] > a[massimo]:
            massimo = d
        if massimo == i:
            return
        a[i], a[massimo] = a[massimo], a[i]
        i = massimo


def ordina_heap(elenco):
    a = list(elenco)
    for i in range(len(a) // 2 - 1, -1, -1):
        scendi(a, len(a), i)
    for fine in range(len(a) - 1, 0, -1):
        a[0], a[fine] = a[fine], a[0]
        scendi(a, fine, 0)
    return a


eta = [34, 27, 41, 19, 52, 27, 8, 33]
print(ordina_heap(eta))
```

```c
#include <stdio.h>

void scendi(int a[], int n, int i) {
    while (true) {
        int massimo = i, s = 2 * i + 1, d = 2 * i + 2;
        if (s < n && a[s] > a[massimo]) massimo = s;
        if (d < n && a[d] > a[massimo]) massimo = d;
        if (massimo == i) return;
        int temp = a[i];
        a[i] = a[massimo];
        a[massimo] = temp;
        i = massimo;
    }
}

void ordina_heap(int a[], int n) {
    for (int i = n / 2 - 1; i >= 0; i--) scendi(a, n, i);
    for (int fine = n - 1; fine > 0; fine--) {
        int temp = a[0];
        a[0] = a[fine];
        a[fine] = temp;
        scendi(a, fine, 0);
    }
}

void stampa(const int a[], int n) {
    printf("[");
    for (int i = 0; i < n; i++) printf("%s%d", i ? ", " : "", a[i]);
    printf("]\n");
}

int main(void) {
    int eta[] = {34, 27, 41, 19, 52, 27, 8, 33};
    int n = sizeof eta / sizeof eta[0];
    ordina_heap(eta, n);
    stampa(eta, n);
}
```

```cpp
#include <print>
#include <utility>
#include <vector>

void scendi(std::vector<int>& a, std::size_t n, std::size_t i) {
    while (true) {
        std::size_t massimo = i, s = 2 * i + 1, d = 2 * i + 2;
        if (s < n && a[s] > a[massimo]) massimo = s;
        if (d < n && a[d] > a[massimo]) massimo = d;
        if (massimo == i) return;
        std::swap(a[i], a[massimo]);
        i = massimo;
    }
}

void ordina_heap(std::vector<int>& a) {
    std::size_t n = a.size();
    for (std::size_t i = n / 2; i-- > 0;) scendi(a, n, i);
    for (std::size_t fine = n; fine-- > 1;) {
        std::swap(a[0], a[fine]);
        scendi(a, fine, 0);
    }
}

int main() {
    std::vector<int> eta{34, 27, 41, 19, 52, 27, 8, 33};
    ordina_heap(eta);
    std::println("{}", eta);
}
```

```csharp
static void Scendi(int[] a, int n, int i)
{
    while (true)
    {
        int massimo = i, s = 2 * i + 1, d = 2 * i + 2;
        if (s < n && a[s] > a[massimo]) massimo = s;
        if (d < n && a[d] > a[massimo]) massimo = d;
        if (massimo == i) return;
        (a[i], a[massimo]) = (a[massimo], a[i]);
        i = massimo;
    }
}

static void OrdinaHeap(int[] a)
{
    for (int i = a.Length / 2 - 1; i >= 0; i--) Scendi(a, a.Length, i);
    for (int fine = a.Length - 1; fine > 0; fine--)
    {
        (a[0], a[fine]) = (a[fine], a[0]);
        Scendi(a, fine, 0);
    }
}

int[] eta = [34, 27, 41, 19, 52, 27, 8, 33];
OrdinaHeap(eta);
Console.WriteLine($"[{string.Join(", ", eta)}]");
```

```java
void scendi(int[] a, int n, int i) {
    while (true) {
        int massimo = i, s = 2 * i + 1, d = 2 * i + 2;
        if (s < n && a[s] > a[massimo]) massimo = s;
        if (d < n && a[d] > a[massimo]) massimo = d;
        if (massimo == i) return;
        int temp = a[i];
        a[i] = a[massimo];
        a[massimo] = temp;
        i = massimo;
    }
}

void ordinaHeap(int[] a) {
    for (int i = a.length / 2 - 1; i >= 0; i--) scendi(a, a.length, i);
    for (int fine = a.length - 1; fine > 0; fine--) {
        int temp = a[0];
        a[0] = a[fine];
        a[fine] = temp;
        scendi(a, fine, 0);
    }
}

void main() {
    int[] eta = {34, 27, 41, 19, 52, 27, 8, 33};
    ordinaHeap(eta);
    System.out.println(Arrays.toString(eta));
}
```

```rust
fn scendi(a: &mut [i32], n: usize, mut i: usize) {
    loop {
        let (s, d) = (2 * i + 1, 2 * i + 2);
        let mut massimo = i;
        if s < n && a[s] > a[massimo] {
            massimo = s;
        }
        if d < n && a[d] > a[massimo] {
            massimo = d;
        }
        if massimo == i {
            return;
        }
        a.swap(i, massimo);
        i = massimo;
    }
}

fn ordina_heap(a: &mut [i32]) {
    let n = a.len();
    for i in (0..n / 2).rev() {
        scendi(a, n, i);
    }
    for fine in (1..n).rev() {
        a.swap(0, fine);
        scendi(a, fine, 0);
    }
}

fn main() {
    let mut eta = [34, 27, 41, 19, 52, 27, 8, 33];
    ordina_heap(&mut eta);
    println!("{:?}", eta);
}
```

```go
package main

import (
	"fmt"
	"strings"
)

func scendi(a []int, n, i int) {
	for {
		massimo, s, d := i, 2*i+1, 2*i+2
		if s < n && a[s] > a[massimo] {
			massimo = s
		}
		if d < n && a[d] > a[massimo] {
			massimo = d
		}
		if massimo == i {
			return
		}
		a[i], a[massimo] = a[massimo], a[i]
		i = massimo
	}
}

func ordinaHeap(a []int) {
	for i := len(a)/2 - 1; i >= 0; i-- {
		scendi(a, len(a), i)
	}
	for fine := len(a) - 1; fine > 0; fine-- {
		a[0], a[fine] = a[fine], a[0]
		scendi(a, fine, 0)
	}
}

func main() {
	eta := []int{34, 27, 41, 19, 52, 27, 8, 33}
	ordinaHeap(eta)
	fmt.Println(strings.ReplaceAll(fmt.Sprint(eta), " ", ", "))
}
```

```uscita
[8, 19, 27, 27, 33, 34, 41, 52]
```

## Ordinamento per conteggio {#ordina-conteggio}
tipo: algoritmo
cosa: Conta quante volte compare ogni valore e riscrive l’elenco in ordine: non confronta niente, ma vale solo per interi piccoli e non negativi.
tempo: O(n + k)
spazio: O(k)
cerca: counting sort conteggi frequenze interi limitati senza confronti ordinare elenco
livello: medio
vedi: algoritmi.ordina-radix

### Passi

1. Trova il valore massimo k dell’elenco.
2. Crea una tabella di k + 1 contatori a zero.
3. Per ogni elemento, aumenta il contatore del suo valore.
4. Scorri la tabella dal valore 0 in su e scrivi ogni valore tante volte quante dice il contatore.

```js
function ordinaConteggio(elenco) {
  const massimo = Math.max(...elenco)
  const conteggi = new Array(massimo + 1).fill(0)
  for (const x of elenco) conteggi[x]++
  const risultato = []
  conteggi.forEach((quanti, valore) => {
    for (let k = 0; k < quanti; k++) risultato.push(valore)
  })
  return risultato
}

const eta = [34, 27, 41, 19, 52, 27, 8, 33]
console.log(`[${ordinaConteggio(eta).join(', ')}]`)
```

```python
def ordina_conteggio(elenco):
    conteggi = [0] * (max(elenco) + 1)
    for x in elenco:
        conteggi[x] += 1
    risultato = []
    for valore, quanti in enumerate(conteggi):
        risultato.extend([valore] * quanti)
    return risultato


eta = [34, 27, 41, 19, 52, 27, 8, 33]
print(ordina_conteggio(eta))
```

```c
#include <stdio.h>

enum { MASSIMO = 60 };

void ordina_conteggio(int a[], int n) {
    int conteggi[MASSIMO + 1] = {0};
    for (int i = 0; i < n; i++) conteggi[a[i]]++;
    int k = 0;
    for (int valore = 0; valore <= MASSIMO; valore++) {
        while (conteggi[valore]-- > 0) a[k++] = valore;
    }
}

void stampa(const int a[], int n) {
    printf("[");
    for (int i = 0; i < n; i++) printf("%s%d", i ? ", " : "", a[i]);
    printf("]\n");
}

int main(void) {
    int eta[] = {34, 27, 41, 19, 52, 27, 8, 33};
    int n = sizeof eta / sizeof eta[0];
    ordina_conteggio(eta, n);
    stampa(eta, n);
}
```

```cpp
#include <algorithm>
#include <print>
#include <vector>

void ordina_conteggio(std::vector<int>& a) {
    std::vector<int> conteggi(*std::ranges::max_element(a) + 1);
    for (int x : a) ++conteggi[x];
    std::size_t k = 0;
    for (std::size_t valore = 0; valore < conteggi.size(); ++valore) {
        for (int c = 0; c < conteggi[valore]; ++c) a[k++] = static_cast<int>(valore);
    }
}

int main() {
    std::vector<int> eta{34, 27, 41, 19, 52, 27, 8, 33};
    ordina_conteggio(eta);
    std::println("{}", eta);
}
```

```csharp
static void OrdinaConteggio(int[] a)
{
    int[] conteggi = new int[a.Max() + 1];
    foreach (int x in a) conteggi[x]++;
    int k = 0;
    for (int valore = 0; valore < conteggi.Length; valore++)
    {
        for (int c = 0; c < conteggi[valore]; c++) a[k++] = valore;
    }
}

int[] eta = [34, 27, 41, 19, 52, 27, 8, 33];
OrdinaConteggio(eta);
Console.WriteLine($"[{string.Join(", ", eta)}]");
```

```java
void ordinaConteggio(int[] a) {
    int massimo = 0;
    for (int x : a) massimo = Math.max(massimo, x);
    int[] conteggi = new int[massimo + 1];
    for (int x : a) conteggi[x]++;
    int k = 0;
    for (int valore = 0; valore <= massimo; valore++) {
        for (int c = 0; c < conteggi[valore]; c++) a[k++] = valore;
    }
}

void main() {
    int[] eta = {34, 27, 41, 19, 52, 27, 8, 33};
    ordinaConteggio(eta);
    System.out.println(Arrays.toString(eta));
}
```

```rust
fn ordina_conteggio(a: &mut [usize]) {
    let massimo = *a.iter().max().unwrap();
    let mut conteggi = vec![0; massimo + 1];
    for &x in a.iter() {
        conteggi[x] += 1;
    }
    let mut k = 0;
    for (valore, &quanti) in conteggi.iter().enumerate() {
        for _ in 0..quanti {
            a[k] = valore;
            k += 1;
        }
    }
}

fn main() {
    let mut eta = [34, 27, 41, 19, 52, 27, 8, 33];
    ordina_conteggio(&mut eta);
    println!("{:?}", eta);
}
```

```go
package main

import (
	"fmt"
	"slices"
	"strings"
)

func ordinaConteggio(a []int) {
	conteggi := make([]int, slices.Max(a)+1)
	for _, x := range a {
		conteggi[x]++
	}
	k := 0
	for valore, quanti := range conteggi {
		for range quanti {
			a[k] = valore
			k++
		}
	}
}

func main() {
	eta := []int{34, 27, 41, 19, 52, 27, 8, 33}
	ordinaConteggio(eta)
	fmt.Println(strings.ReplaceAll(fmt.Sprint(eta), " ", ", "))
}
```

```uscita
[8, 19, 27, 27, 33, 34, 41, 52]
```

## Radix sort {#ordina-radix}
tipo: algoritmo
cosa: Ordina gli interi cifra per cifra, dall’unità in su, ridistribuendo i numeri in dieci gruppi a ogni passaggio senza mai confrontarli.
tempo: O(d · (n + b))
spazio: O(n + b)
cerca: radix lsd cifre secchi bucket interi senza confronti ordinare elenco
livello: avanzato
vedi: algoritmi.ordina-conteggio

Con d cifre e base b = 10. Ogni passaggio deve essere stabile, altrimenti il lavoro dei passaggi precedenti va perso.

### Passi

1. Trova il numero più grande: dice quante cifre servono.
2. Parti dall’ultima cifra (le unità).
3. Distribuisci i numeri in dieci gruppi secondo la cifra, mantenendo l’ordine di arrivo.
4. Rimetti insieme i gruppi da 0 a 9.
5. Passa alla cifra successiva (decine, centinaia…) fino all’ultima.

```js
function ordinaRadix(elenco) {
  let a = [...elenco]
  const massimo = Math.max(...a)
  for (let posto = 1; Math.floor(massimo / posto) > 0; posto *= 10) {
    const gruppi = Array.from({ length: 10 }, () => [])
    for (const x of a) gruppi[Math.floor(x / posto) % 10].push(x)
    a = gruppi.flat()
  }
  return a
}

const eta = [34, 27, 41, 19, 52, 27, 8, 33]
console.log(`[${ordinaRadix(eta).join(', ')}]`)
```

```python
def ordina_radix(elenco):
    a = list(elenco)
    posto = 1
    while max(a) // posto > 0:
        gruppi = [[] for _ in range(10)]
        for x in a:
            gruppi[(x // posto) % 10].append(x)
        a = [x for gruppo in gruppi for x in gruppo]
        posto *= 10
    return a


eta = [34, 27, 41, 19, 52, 27, 8, 33]
print(ordina_radix(eta))
```

```c
#include <stdio.h>

void ordina_radix(int a[], int n) {
    int massimo = a[0];
    for (int i = 1; i < n; i++) {
        if (a[i] > massimo) massimo = a[i];
    }
    int tmp[n];
    for (int posto = 1; massimo / posto > 0; posto *= 10) {
        int conteggi[10] = {0};
        for (int i = 0; i < n; i++) conteggi[(a[i] / posto) % 10]++;
        for (int c = 1; c < 10; c++) conteggi[c] += conteggi[c - 1];
        for (int i = n - 1; i >= 0; i--) tmp[--conteggi[(a[i] / posto) % 10]] = a[i];
        for (int i = 0; i < n; i++) a[i] = tmp[i];
    }
}

void stampa(const int a[], int n) {
    printf("[");
    for (int i = 0; i < n; i++) printf("%s%d", i ? ", " : "", a[i]);
    printf("]\n");
}

int main(void) {
    int eta[] = {34, 27, 41, 19, 52, 27, 8, 33};
    int n = sizeof eta / sizeof eta[0];
    ordina_radix(eta, n);
    stampa(eta, n);
}
```

```uscita
[8, 19, 27, 27, 33, 34, 41, 52]
```

## Shell sort {#ordina-shell}
tipo: algoritmo
cosa: È l’ordinamento per inserimento fatto a salti: prima ordina elementi lontani, poi sempre più vicini, così gli spostamenti sono pochi.
tempo: O(n²), con salti migliori O(n^1,3)
spazio: O(1)
cerca: shellsort gap salti inserimento a distanza ordinare elenco
livello: avanzato
vedi: algoritmi.ordina-inserimento

Il costo dipende dalla sequenza dei salti: qui si dimezza n a ogni giro, la più semplice.

### Passi

1. Parti con un salto uguale a metà della lunghezza.
2. Per ogni elemento, confrontalo con quello a distanza «salto» e spostalo come nell’inserimento.
3. Dimezza il salto e ripeti.
4. Con salto 1 è un inserimento normale, ma su un elenco già quasi ordinato.

```js
function ordinaShell(elenco) {
  const a = [...elenco]
  for (let salto = Math.floor(a.length / 2); salto > 0; salto = Math.floor(salto / 2)) {
    for (let i = salto; i < a.length; i++) {
      const corrente = a[i]
      let j = i
      while (j >= salto && a[j - salto] > corrente) {
        a[j] = a[j - salto]
        j -= salto
      }
      a[j] = corrente
    }
  }
  return a
}

const eta = [34, 27, 41, 19, 52, 27, 8, 33]
console.log(`[${ordinaShell(eta).join(', ')}]`)
```

```python
def ordina_shell(elenco):
    a = list(elenco)
    salto = len(a) // 2
    while salto > 0:
        for i in range(salto, len(a)):
            corrente = a[i]
            j = i
            while j >= salto and a[j - salto] > corrente:
                a[j] = a[j - salto]
                j -= salto
            a[j] = corrente
        salto //= 2
    return a


eta = [34, 27, 41, 19, 52, 27, 8, 33]
print(ordina_shell(eta))
```

```c
#include <stdio.h>

void ordina_shell(int a[], int n) {
    for (int salto = n / 2; salto > 0; salto /= 2) {
        for (int i = salto; i < n; i++) {
            int corrente = a[i];
            int j = i;
            while (j >= salto && a[j - salto] > corrente) {
                a[j] = a[j - salto];
                j -= salto;
            }
            a[j] = corrente;
        }
    }
}

void stampa(const int a[], int n) {
    printf("[");
    for (int i = 0; i < n; i++) printf("%s%d", i ? ", " : "", a[i]);
    printf("]\n");
}

int main(void) {
    int eta[] = {34, 27, 41, 19, 52, 27, 8, 33};
    int n = sizeof eta / sizeof eta[0];
    ordina_shell(eta, n);
    stampa(eta, n);
}
```

```uscita
[8, 19, 27, 27, 33, 34, 41, 52]
```

## Trovare il k-esimo valore più piccolo {#ordina-quickselect}
tipo: algoritmo
cosa: Cerca il valore che starebbe in posizione k se l’elenco fosse ordinato, senza ordinarlo tutto: usa la partizione del quick sort su una sola parte.
tempo: O(n), peggiore O(n²)
spazio: O(1)
cerca: quickselect statistica d’ordine mediana k-esimo elemento selezione partizione
livello: avanzato
vedi: algoritmi.ordina-quick

Le posizioni partono da 0: con `k = 4` ottieni il quinto valore più piccolo.

### Passi

1. Prendi l’ultimo elemento dell’intervallo come perno e partiziona come nel quick sort.
2. Il perno finisce in posizione p, quella definitiva.
3. Se p è uguale a k, hai trovato il valore.
4. Se p è minore di k, ripeti sulla parte a destra; altrimenti su quella a sinistra.

```js
function selezionaK(elenco, k) {
  const a = [...elenco]
  let sx = 0
  let dx = a.length - 1
  while (sx < dx) {
    const perno = a[dx]
    let p = sx
    for (let i = sx; i < dx; i++) {
      if (a[i] < perno) {
        ;[a[i], a[p]] = [a[p], a[i]]
        p++
      }
    }
    ;[a[p], a[dx]] = [a[dx], a[p]]
    if (p === k) return a[p]
    if (p < k) sx = p + 1
    else dx = p - 1
  }
  return a[k]
}

const eta = [34, 27, 41, 19, 52, 27, 8, 33]
console.log(selezionaK(eta, 4))
```

```python
def seleziona_k(elenco, k):
    a = list(elenco)
    sx, dx = 0, len(a) - 1
    while sx < dx:
        perno = a[dx]
        p = sx
        for i in range(sx, dx):
            if a[i] < perno:
                a[i], a[p] = a[p], a[i]
                p += 1
        a[p], a[dx] = a[dx], a[p]
        if p == k:
            return a[p]
        if p < k:
            sx = p + 1
        else:
            dx = p - 1
    return a[k]


eta = [34, 27, 41, 19, 52, 27, 8, 33]
print(seleziona_k(eta, 4))
```

```c
#include <stdio.h>

int seleziona_k(int a[], int n, int k) {
    int sx = 0, dx = n - 1;
    while (sx < dx) {
        int perno = a[dx];
        int p = sx;
        for (int i = sx; i < dx; i++) {
            if (a[i] < perno) {
                int temp = a[i];
                a[i] = a[p];
                a[p++] = temp;
            }
        }
        a[dx] = a[p];
        a[p] = perno;
        if (p == k) return a[p];
        if (p < k) sx = p + 1;
        else dx = p - 1;
    }
    return a[k];
}

int main(void) {
    int eta[] = {34, 27, 41, 19, 52, 27, 8, 33};
    int n = sizeof eta / sizeof eta[0];
    printf("%d\n", seleziona_k(eta, n, 4));
}
```

```uscita
33
```

## Ordinamento stabile {#ordina-stabilita}
sintassi: elenco.sort(key=funzione)
cosa: Un ordinamento è stabile se i valori uguali restano nell’ordine di partenza: serve per ordinare per più criteri uno dopo l’altro.
cerca: stable sort stabilità criteri multipli key lambda uguali ordine relativo
livello: medio
vedi: algoritmi.ordina-libreria-py, algoritmi.ordina-fusione

`sort` di Python, `Array.prototype.sort` di JavaScript e `sort.SliceStable` di Go sono stabili; `qsort` di C e `std::sort` di C++ no.

```python
persone = [('Anna', 30), ('Marco', 25), ('Giulia', 30), ('Luca', 25)]
persone.sort(key=lambda p: p[1])
print(persone)
```

```uscita
[('Marco', 25), ('Luca', 25), ('Anna', 30), ('Giulia', 30)]
```

## Ordinare con la libreria in Python {#ordina-libreria-py}
sintassi: sorted(elenco, key=funzione, reverse=False)
cosa: `sorted` restituisce una nuova lista ordinata, `list.sort` ordina sul posto: nella pratica non scrivi un tuo algoritmo, usi questi.
cerca: sorted sort timsort key reverse casefold funzione di libreria
livello: base
vedi: algoritmi.ordina-stabilita, algoritmi.ordina-libreria-js

Usa un algoritmo ibrido (Timsort), stabile e O(n log n); è quasi sempre più veloce di una tua versione.

```python
eta = [34, 27, 41, 19, 52, 27, 8, 33]
print(sorted(eta))
print(sorted(eta, reverse=True))
nomi = ['Marco', 'anna', 'Giulia']
print(sorted(nomi, key=str.casefold))
```

```uscita
[8, 19, 27, 27, 33, 34, 41, 52]
[52, 41, 34, 33, 27, 27, 19, 8]
['anna', 'Giulia', 'Marco']
```

## Ordinare con la libreria in JavaScript {#ordina-libreria-js}
sintassi: elenco.sort((a, b) => a - b)
cosa: `sort` senza funzione confronta i valori come testo; per i numeri serve la funzione di confronto. `toSorted` lavora su una copia.
cerca: sort toSorted comparatore numeri testo lessicografico funzione di libreria
livello: base
vedi: algoritmi.ordina-libreria-py, algoritmi.ordina-stabilita

`sort` modifica l’array originale: per tenerlo intatto usa `toSorted` oppure copialo prima.

```js
const eta = [34, 27, 41, 9, 52, 27, 8, 33]
console.log(eta.toSorted().join(' '))
console.log(eta.toSorted((a, b) => a - b).join(' '))
```

```uscita
27 27 33 34 41 52 8 9
8 9 27 27 33 34 41 52
```
