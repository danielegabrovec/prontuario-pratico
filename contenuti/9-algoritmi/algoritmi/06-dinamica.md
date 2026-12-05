---
argomento: dinamica
titolo: Programmazione dinamica
intro: Spezzare un problema in sottoproblemi che si ripetono e salvarne i risultati in una tabella: scale, zaino, sottosequenze, distanza di modifica, monete.
---

## Fibonacci con una tabella {#dinamica-fibonacci}
tipo: algoritmo
cosa: Il primo esempio di programmazione dinamica dal basso: riempie una tabella da fib(0) in su, così ogni valore si calcola una volta sola.
tempo: O(n)
spazio: O(n)
cerca: dynamic programming tabulation bottom-up tabella fibonacci sottoproblemi ripetuti
livello: base
vedi: algoritmi.ricorsione-fibonacci-memo, algoritmi.ricorsione-fibonacci-iterativo, algoritmi.dinamica-scale

La memoizzazione parte dall’alto (ricorsione con cache), la tabella dal basso (ciclo): stesso costo, e la tabella non usa lo stack.

### Passi

1. Definisci il sottoproblema: `tabella[i]` è il valore di fib(i).
2. Riempi i casi base: `tabella[0] = 0` e `tabella[1] = 1`.
3. Per i da 2 a n: `tabella[i] = tabella[i - 1] + tabella[i - 2]`.
4. La risposta è `tabella[n]`.

```js
function fibonacci(n) {
  const tabella = [0, 1]
  for (let i = 2; i <= n; i++) tabella.push(tabella[i - 1] + tabella[i - 2])
  return tabella[n]
}

console.log(fibonacci(10), fibonacci(50))
```

```python
def fibonacci(n):
    tabella = [0, 1]
    for i in range(2, n + 1):
        tabella.append(tabella[i - 1] + tabella[i - 2])
    return tabella[n]


print(fibonacci(10), fibonacci(50))
```

```c
#include <stdio.h>

long long fibonacci(int n) {
    long long tabella[n + 2];
    tabella[0] = 0;
    tabella[1] = 1;
    for (int i = 2; i <= n; i++) tabella[i] = tabella[i - 1] + tabella[i - 2];
    return tabella[n];
}

int main(void) {
    printf("%lld %lld\n", fibonacci(10), fibonacci(50));
}
```

```cpp
#include <print>
#include <vector>

long long fibonacci(int n) {
    std::vector<long long> tabella(n + 2, 0);
    tabella[1] = 1;
    for (int i = 2; i <= n; ++i) tabella[i] = tabella[i - 1] + tabella[i - 2];
    return tabella[n];
}

int main() {
    std::println("{} {}", fibonacci(10), fibonacci(50));
}
```

```csharp
static long Fibonacci(int n)
{
    var tabella = new long[n + 2];
    tabella[1] = 1;
    for (int i = 2; i <= n; i++) tabella[i] = tabella[i - 1] + tabella[i - 2];
    return tabella[n];
}

Console.WriteLine($"{Fibonacci(10)} {Fibonacci(50)}");
```

```java
long fibonacci(int n) {
    long[] tabella = new long[n + 2];
    tabella[1] = 1;
    for (int i = 2; i <= n; i++) tabella[i] = tabella[i - 1] + tabella[i - 2];
    return tabella[n];
}

void main() {
    System.out.println(fibonacci(10) + " " + fibonacci(50));
}
```

```rust
fn fibonacci(n: usize) -> u64 {
    let mut tabella = vec![0u64; n + 2];
    tabella[1] = 1;
    for i in 2..=n {
        tabella[i] = tabella[i - 1] + tabella[i - 2];
    }
    tabella[n]
}

fn main() {
    println!("{} {}", fibonacci(10), fibonacci(50));
}
```

```go
package main

import "fmt"

func fibonacci(n int) int {
	tabella := make([]int, n+2)
	tabella[1] = 1
	for i := 2; i <= n; i++ {
		tabella[i] = tabella[i-1] + tabella[i-2]
	}
	return tabella[n]
}

func main() {
	fmt.Println(fibonacci(10), fibonacci(50))
}
```

```uscita
55 12586269025
```

## Salire le scale {#dinamica-scale}
tipo: algoritmo
cosa: In quanti modi si sale una scala di n gradini facendo passi da 1 o da 2? Il numero di modi per arrivare a un gradino è la somma dei modi per i due precedenti.
tempo: O(n)
spazio: O(n)
cerca: climbing stairs scalini gradini passi uno o due modi contare percorsi dp
livello: base
vedi: algoritmi.dinamica-fibonacci, algoritmi.dinamica-monete-modi

### Passi

1. Definisci `modi[i]` come il numero di modi per arrivare al gradino i.
2. Casi base: un solo modo per restare a terra (`modi[0] = 1`) e uno per il primo gradino (`modi[1] = 1`).
3. All’ultimo passo si arriva da i - 1 con un passo o da i - 2 con due passi: `modi[i] = modi[i - 1] + modi[i - 2]`.
4. La risposta è `modi[n]`.

```js
function modiPerSalire(n) {
  const modi = [1, 1]
  for (let i = 2; i <= n; i++) modi.push(modi[i - 1] + modi[i - 2])
  return modi[n]
}

console.log(modiPerSalire(10), modiPerSalire(45))
```

```python
def modi_per_salire(n):
    modi = [1, 1]
    for i in range(2, n + 1):
        modi.append(modi[i - 1] + modi[i - 2])
    return modi[n]


print(modi_per_salire(10), modi_per_salire(45))
```

```c
#include <stdio.h>

long long modi_per_salire(int n) {
    long long modi[n + 2];
    modi[0] = 1;
    modi[1] = 1;
    for (int i = 2; i <= n; i++) modi[i] = modi[i - 1] + modi[i - 2];
    return modi[n];
}

int main(void) {
    printf("%lld %lld\n", modi_per_salire(10), modi_per_salire(45));
}
```

```cpp
#include <print>
#include <vector>

long long modi_per_salire(int n) {
    std::vector<long long> modi(n + 2, 1);
    for (int i = 2; i <= n; ++i) modi[i] = modi[i - 1] + modi[i - 2];
    return modi[n];
}

int main() {
    std::println("{} {}", modi_per_salire(10), modi_per_salire(45));
}
```

```csharp
static long ModiPerSalire(int n)
{
    var modi = new long[n + 2];
    modi[0] = modi[1] = 1;
    for (int i = 2; i <= n; i++) modi[i] = modi[i - 1] + modi[i - 2];
    return modi[n];
}

Console.WriteLine($"{ModiPerSalire(10)} {ModiPerSalire(45)}");
```

```java
long modiPerSalire(int n) {
    long[] modi = new long[n + 2];
    modi[0] = modi[1] = 1;
    for (int i = 2; i <= n; i++) modi[i] = modi[i - 1] + modi[i - 2];
    return modi[n];
}

void main() {
    System.out.println(modiPerSalire(10) + " " + modiPerSalire(45));
}
```

```rust
fn modi_per_salire(n: usize) -> u64 {
    let mut modi = vec![1u64; n + 2];
    for i in 2..=n {
        modi[i] = modi[i - 1] + modi[i - 2];
    }
    modi[n]
}

fn main() {
    println!("{} {}", modi_per_salire(10), modi_per_salire(45));
}
```

```go
package main

import "fmt"

func modiPerSalire(n int) int {
	modi := make([]int, n+2)
	modi[0], modi[1] = 1, 1
	for i := 2; i <= n; i++ {
		modi[i] = modi[i-1] + modi[i-2]
	}
	return modi[n]
}

func main() {
	fmt.Println(modiPerSalire(10), modiPerSalire(45))
}
```

```uscita
89 1836311903
```

## Zaino 0/1 {#dinamica-zaino}
tipo: algoritmo
cosa: Scegli quali oggetti mettere nello zaino, ognuno al massimo una volta, per ottenere il valore più alto senza superare la capacità.
tempo: O(n · C)
spazio: O(C)
cerca: knapsack 0/1 zaino capacità peso valore ottimizzazione oggetti scegliere sottoinsieme
livello: medio
vedi: algoritmi.dinamica-sottoinsieme-somma, algoritmi.dinamica-monete

Con n oggetti e capacità C. La tabella ha una sola riga e si riempie dalla capacità più alta alla più bassa: così ogni oggetto è usato una volta sola.

### Passi

1. Definisci `migliore[c]` come il valore massimo ottenibile con capacità c (all’inizio 0 per tutte).
2. Per ogni oggetto, scorri le capacità da C giù fino al peso dell’oggetto.
3. Confronta due scelte: non prenderlo (`migliore[c]`) oppure prenderlo (`migliore[c - peso] + valore`).
4. Tieni la scelta migliore.
5. La risposta è `migliore[C]`.

```js
function zaino(pesi, valori, capacita) {
  const migliore = new Array(capacita + 1).fill(0)
  for (let i = 0; i < pesi.length; i++) {
    for (let c = capacita; c >= pesi[i]; c--) {
      migliore[c] = Math.max(migliore[c], migliore[c - pesi[i]] + valori[i])
    }
  }
  return migliore[capacita]
}

console.log(zaino([1, 3, 4, 5], [1, 4, 5, 7], 7))
```

```python
def zaino(pesi, valori, capacita):
    migliore = [0] * (capacita + 1)
    for peso, valore in zip(pesi, valori):
        for c in range(capacita, peso - 1, -1):
            migliore[c] = max(migliore[c], migliore[c - peso] + valore)
    return migliore[capacita]


print(zaino([1, 3, 4, 5], [1, 4, 5, 7], 7))
```

```c
#include <stdio.h>

int zaino(const int pesi[], const int valori[], int n, int capacita) {
    int migliore[capacita + 1];
    for (int c = 0; c <= capacita; c++) migliore[c] = 0;
    for (int i = 0; i < n; i++) {
        for (int c = capacita; c >= pesi[i]; c--) {
            int con = migliore[c - pesi[i]] + valori[i];
            if (con > migliore[c]) migliore[c] = con;
        }
    }
    return migliore[capacita];
}

int main(void) {
    int pesi[] = {1, 3, 4, 5}, valori[] = {1, 4, 5, 7};
    printf("%d\n", zaino(pesi, valori, 4, 7));
}
```

```cpp
#include <algorithm>
#include <print>
#include <vector>

int zaino(const std::vector<int>& pesi, const std::vector<int>& valori, int capacita) {
    std::vector<int> migliore(capacita + 1, 0);
    for (std::size_t i = 0; i < pesi.size(); ++i) {
        for (int c = capacita; c >= pesi[i]; --c) {
            migliore[c] = std::max(migliore[c], migliore[c - pesi[i]] + valori[i]);
        }
    }
    return migliore[capacita];
}

int main() {
    std::println("{}", zaino({1, 3, 4, 5}, {1, 4, 5, 7}, 7));
}
```

```csharp
static int Zaino(int[] pesi, int[] valori, int capacita)
{
    var migliore = new int[capacita + 1];
    for (int i = 0; i < pesi.Length; i++)
    {
        for (int c = capacita; c >= pesi[i]; c--)
        {
            migliore[c] = Math.Max(migliore[c], migliore[c - pesi[i]] + valori[i]);
        }
    }
    return migliore[capacita];
}

Console.WriteLine(Zaino([1, 3, 4, 5], [1, 4, 5, 7], 7));
```

```java
int zaino(int[] pesi, int[] valori, int capacita) {
    int[] migliore = new int[capacita + 1];
    for (int i = 0; i < pesi.length; i++) {
        for (int c = capacita; c >= pesi[i]; c--) {
            migliore[c] = Math.max(migliore[c], migliore[c - pesi[i]] + valori[i]);
        }
    }
    return migliore[capacita];
}

void main() {
    System.out.println(zaino(new int[] {1, 3, 4, 5}, new int[] {1, 4, 5, 7}, 7));
}
```

```rust
fn zaino(pesi: &[usize], valori: &[u32], capacita: usize) -> u32 {
    let mut migliore = vec![0; capacita + 1];
    for (&peso, &valore) in pesi.iter().zip(valori) {
        for c in (peso..=capacita).rev() {
            migliore[c] = migliore[c].max(migliore[c - peso] + valore);
        }
    }
    migliore[capacita]
}

fn main() {
    println!("{}", zaino(&[1, 3, 4, 5], &[1, 4, 5, 7], 7));
}
```

```go
package main

import "fmt"

func zaino(pesi, valori []int, capacita int) int {
	migliore := make([]int, capacita+1)
	for i := range pesi {
		for c := capacita; c >= pesi[i]; c-- {
			migliore[c] = max(migliore[c], migliore[c-pesi[i]]+valori[i])
		}
	}
	return migliore[capacita]
}

func main() {
	fmt.Println(zaino([]int{1, 3, 4, 5}, []int{1, 4, 5, 7}, 7))
}
```

```uscita
9
```

## Più lunga sottosequenza comune (LCS) {#dinamica-lcs}
tipo: algoritmo
cosa: Trova la lunghezza della più lunga sequenza di caratteri che compare nello stesso ordine in due testi, anche non consecutivi: è l’idea alla base di `diff`.
tempo: O(n · m)
spazio: O(n · m)
cerca: longest common subsequence lcs sottosequenza comune diff confronto testi tabella due stringhe
livello: medio
vedi: algoritmi.dinamica-levenshtein

Una sottosequenza non è una sottostringa: i caratteri possono essere distanti, purché in ordine.

### Passi

1. Crea una tabella con una riga in più per il primo testo e una colonna in più per il secondo, tutta a 0.
2. `tabella[i][j]` è la LCS dei primi i caratteri di `a` e dei primi j di `b`.
3. Se `a[i-1]` e `b[j-1]` sono uguali, la LCS cresce di uno rispetto alla diagonale: `tabella[i-1][j-1] + 1`.
4. Altrimenti prendi il massimo tra `tabella[i-1][j]` e `tabella[i][j-1]`.
5. La risposta è nell’angolo in basso a destra.

```js
function lcs(a, b) {
  const tabella = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0))
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) tabella[i][j] = tabella[i - 1][j - 1] + 1
      else tabella[i][j] = Math.max(tabella[i - 1][j], tabella[i][j - 1])
    }
  }
  return tabella[a.length][b.length]
}

console.log(lcs('ABCBDAB', 'BDCABA'))
```

```python
def lcs(a, b):
    tabella = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                tabella[i][j] = tabella[i - 1][j - 1] + 1
            else:
                tabella[i][j] = max(tabella[i - 1][j], tabella[i][j - 1])
    return tabella[len(a)][len(b)]


print(lcs('ABCBDAB', 'BDCABA'))
```

```c
#include <stdio.h>
#include <string.h>

int lcs(const char *a, const char *b) {
    int la = (int)strlen(a), lb = (int)strlen(b);
    int tabella[la + 1][lb + 1];
    for (int i = 0; i <= la; i++) {
        for (int j = 0; j <= lb; j++) {
            if (i == 0 || j == 0) tabella[i][j] = 0;
            else if (a[i - 1] == b[j - 1]) tabella[i][j] = tabella[i - 1][j - 1] + 1;
            else tabella[i][j] = tabella[i - 1][j] > tabella[i][j - 1] ? tabella[i - 1][j] : tabella[i][j - 1];
        }
    }
    return tabella[la][lb];
}

int main(void) {
    printf("%d\n", lcs("ABCBDAB", "BDCABA"));
}
```

```cpp
#include <algorithm>
#include <print>
#include <string>
#include <vector>

int lcs(const std::string& a, const std::string& b) {
    std::vector<std::vector<int>> tabella(a.size() + 1, std::vector<int>(b.size() + 1, 0));
    for (std::size_t i = 1; i <= a.size(); ++i) {
        for (std::size_t j = 1; j <= b.size(); ++j) {
            if (a[i - 1] == b[j - 1]) tabella[i][j] = tabella[i - 1][j - 1] + 1;
            else tabella[i][j] = std::max(tabella[i - 1][j], tabella[i][j - 1]);
        }
    }
    return tabella[a.size()][b.size()];
}

int main() {
    std::println("{}", lcs("ABCBDAB", "BDCABA"));
}
```

```csharp
static int Lcs(string a, string b)
{
    var tabella = new int[a.Length + 1, b.Length + 1];
    for (int i = 1; i <= a.Length; i++)
    {
        for (int j = 1; j <= b.Length; j++)
        {
            if (a[i - 1] == b[j - 1]) tabella[i, j] = tabella[i - 1, j - 1] + 1;
            else tabella[i, j] = Math.Max(tabella[i - 1, j], tabella[i, j - 1]);
        }
    }
    return tabella[a.Length, b.Length];
}

Console.WriteLine(Lcs("ABCBDAB", "BDCABA"));
```

```java
int lcs(String a, String b) {
    int[][] tabella = new int[a.length() + 1][b.length() + 1];
    for (int i = 1; i <= a.length(); i++) {
        for (int j = 1; j <= b.length(); j++) {
            if (a.charAt(i - 1) == b.charAt(j - 1)) tabella[i][j] = tabella[i - 1][j - 1] + 1;
            else tabella[i][j] = Math.max(tabella[i - 1][j], tabella[i][j - 1]);
        }
    }
    return tabella[a.length()][b.length()];
}

void main() {
    System.out.println(lcs("ABCBDAB", "BDCABA"));
}
```

```rust
fn lcs(a: &str, b: &str) -> usize {
    let (a, b) = (a.as_bytes(), b.as_bytes());
    let mut tabella = vec![vec![0; b.len() + 1]; a.len() + 1];
    for i in 1..=a.len() {
        for j in 1..=b.len() {
            tabella[i][j] = if a[i - 1] == b[j - 1] {
                tabella[i - 1][j - 1] + 1
            } else {
                tabella[i - 1][j].max(tabella[i][j - 1])
            };
        }
    }
    tabella[a.len()][b.len()]
}

fn main() {
    println!("{}", lcs("ABCBDAB", "BDCABA"));
}
```

```go
package main

import "fmt"

func lcs(a, b string) int {
	tabella := make([][]int, len(a)+1)
	for i := range tabella {
		tabella[i] = make([]int, len(b)+1)
	}
	for i := 1; i <= len(a); i++ {
		for j := 1; j <= len(b); j++ {
			if a[i-1] == b[j-1] {
				tabella[i][j] = tabella[i-1][j-1] + 1
			} else {
				tabella[i][j] = max(tabella[i-1][j], tabella[i][j-1])
			}
		}
	}
	return tabella[len(a)][len(b)]
}

func main() {
	fmt.Println(lcs("ABCBDAB", "BDCABA"))
}
```

```uscita
4
```

## Distanza di modifica (Levenshtein) {#dinamica-levenshtein}
tipo: algoritmo
cosa: Conta il numero minimo di inserimenti, cancellazioni e sostituzioni di un carattere per trasformare una parola in un’altra: serve per i correttori ortografici.
tempo: O(n · m)
spazio: O(n · m)
cerca: levenshtein edit distance distanza di modifica correttore ortografico fuzzy ricerca approssimata
livello: medio
vedi: algoritmi.dinamica-lcs

### Passi

1. `tabella[i][j]` è la distanza tra i primi i caratteri di `a` e i primi j di `b`.
2. Prima riga e prima colonna: trasformare una parola in quella vuota costa tante cancellazioni (o inserimenti) quanti sono i caratteri.
3. Per ogni cella calcola il costo di sostituzione: 0 se i due caratteri sono uguali, 1 altrimenti.
4. Prendi il minimo tra cancellare (sopra + 1), inserire (sinistra + 1) e sostituire (diagonale + costo).
5. La risposta è nell’angolo in basso a destra.

```js
function levenshtein(a, b) {
  const t = Array.from({ length: a.length + 1 }, (_, i) => [i, ...new Array(b.length).fill(0)])
  for (let j = 0; j <= b.length; j++) t[0][j] = j
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const costo = a[i - 1] === b[j - 1] ? 0 : 1
      t[i][j] = Math.min(t[i - 1][j] + 1, t[i][j - 1] + 1, t[i - 1][j - 1] + costo)
    }
  }
  return t[a.length][b.length]
}

console.log(levenshtein('kitten', 'sitting'), levenshtein('Costa', 'Conti'))
```

```python
def levenshtein(a, b):
    t = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(len(a) + 1):
        t[i][0] = i
    for j in range(len(b) + 1):
        t[0][j] = j
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            costo = 0 if a[i - 1] == b[j - 1] else 1
            t[i][j] = min(t[i - 1][j] + 1, t[i][j - 1] + 1, t[i - 1][j - 1] + costo)
    return t[len(a)][len(b)]


print(levenshtein('kitten', 'sitting'), levenshtein('Costa', 'Conti'))
```

```c
#include <stdio.h>
#include <string.h>

int minimo(int x, int y, int z) {
    int m = x < y ? x : y;
    return m < z ? m : z;
}

int levenshtein(const char *a, const char *b) {
    int la = (int)strlen(a), lb = (int)strlen(b);
    int t[la + 1][lb + 1];
    for (int i = 0; i <= la; i++) t[i][0] = i;
    for (int j = 0; j <= lb; j++) t[0][j] = j;
    for (int i = 1; i <= la; i++) {
        for (int j = 1; j <= lb; j++) {
            int costo = a[i - 1] == b[j - 1] ? 0 : 1;
            t[i][j] = minimo(t[i - 1][j] + 1, t[i][j - 1] + 1, t[i - 1][j - 1] + costo);
        }
    }
    return t[la][lb];
}

int main(void) {
    printf("%d %d\n", levenshtein("kitten", "sitting"), levenshtein("Costa", "Conti"));
}
```

```cpp
#include <algorithm>
#include <print>
#include <string>
#include <vector>

int levenshtein(const std::string& a, const std::string& b) {
    std::vector<std::vector<int>> t(a.size() + 1, std::vector<int>(b.size() + 1, 0));
    for (std::size_t i = 0; i <= a.size(); ++i) t[i][0] = static_cast<int>(i);
    for (std::size_t j = 0; j <= b.size(); ++j) t[0][j] = static_cast<int>(j);
    for (std::size_t i = 1; i <= a.size(); ++i) {
        for (std::size_t j = 1; j <= b.size(); ++j) {
            int costo = a[i - 1] == b[j - 1] ? 0 : 1;
            t[i][j] = std::min({t[i - 1][j] + 1, t[i][j - 1] + 1, t[i - 1][j - 1] + costo});
        }
    }
    return t[a.size()][b.size()];
}

int main() {
    std::println("{} {}", levenshtein("kitten", "sitting"), levenshtein("Costa", "Conti"));
}
```

```csharp
static int Levenshtein(string a, string b)
{
    var t = new int[a.Length + 1, b.Length + 1];
    for (int i = 0; i <= a.Length; i++) t[i, 0] = i;
    for (int j = 0; j <= b.Length; j++) t[0, j] = j;
    for (int i = 1; i <= a.Length; i++)
    {
        for (int j = 1; j <= b.Length; j++)
        {
            int costo = a[i - 1] == b[j - 1] ? 0 : 1;
            t[i, j] = Math.Min(Math.Min(t[i - 1, j] + 1, t[i, j - 1] + 1), t[i - 1, j - 1] + costo);
        }
    }
    return t[a.Length, b.Length];
}

Console.WriteLine($"{Levenshtein("kitten", "sitting")} {Levenshtein("Costa", "Conti")}");
```

```java
int levenshtein(String a, String b) {
    int[][] t = new int[a.length() + 1][b.length() + 1];
    for (int i = 0; i <= a.length(); i++) t[i][0] = i;
    for (int j = 0; j <= b.length(); j++) t[0][j] = j;
    for (int i = 1; i <= a.length(); i++) {
        for (int j = 1; j <= b.length(); j++) {
            int costo = a.charAt(i - 1) == b.charAt(j - 1) ? 0 : 1;
            t[i][j] = Math.min(Math.min(t[i - 1][j] + 1, t[i][j - 1] + 1), t[i - 1][j - 1] + costo);
        }
    }
    return t[a.length()][b.length()];
}

void main() {
    System.out.println(levenshtein("kitten", "sitting") + " " + levenshtein("Costa", "Conti"));
}
```

```rust
fn levenshtein(a: &str, b: &str) -> usize {
    let (a, b) = (a.as_bytes(), b.as_bytes());
    let mut t = vec![vec![0; b.len() + 1]; a.len() + 1];
    for i in 0..=a.len() {
        t[i][0] = i;
    }
    for j in 0..=b.len() {
        t[0][j] = j;
    }
    for i in 1..=a.len() {
        for j in 1..=b.len() {
            let costo = if a[i - 1] == b[j - 1] { 0 } else { 1 };
            t[i][j] = (t[i - 1][j] + 1).min(t[i][j - 1] + 1).min(t[i - 1][j - 1] + costo);
        }
    }
    t[a.len()][b.len()]
}

fn main() {
    println!("{} {}", levenshtein("kitten", "sitting"), levenshtein("Costa", "Conti"));
}
```

```go
package main

import "fmt"

func levenshtein(a, b string) int {
	t := make([][]int, len(a)+1)
	for i := range t {
		t[i] = make([]int, len(b)+1)
		t[i][0] = i
	}
	for j := range t[0] {
		t[0][j] = j
	}
	for i := 1; i <= len(a); i++ {
		for j := 1; j <= len(b); j++ {
			costo := 1
			if a[i-1] == b[j-1] {
				costo = 0
			}
			t[i][j] = min(t[i-1][j]+1, t[i][j-1]+1, t[i-1][j-1]+costo)
		}
	}
	return t[len(a)][len(b)]
}

func main() {
	fmt.Println(levenshtein("kitten", "sitting"), levenshtein("Costa", "Conti"))
}
```

```uscita
3 2
```

## Minimo di monete per tagli qualsiasi {#dinamica-monete}
tipo: algoritmo
cosa: Trova il numero minimo di monete che sommano a un importo, per tagli qualsiasi: il metodo goloso (prendi sempre la più grande) può sbagliare, la tabella no.
tempo: O(importo · tagli)
spazio: O(importo)
cerca: coin change minimo monete resto importo tagli programmazione dinamica goloso fallisce
livello: medio
vedi: algoritmi.dinamica-monete-modi, algoritmi.dinamica-zaino, algoritmi.greedy-resto-monete, algoritmi.greedy-controesempio-resto

Con monete da 1, 3 e 4 e importo 6, il goloso dà 4 + 1 + 1 (tre monete); il risultato giusto è 3 + 3 (due).

### Passi

1. `minimo[x]` è il numero minimo di monete per fare x; `minimo[0]` è 0, gli altri partono da «infinito».
2. Per ogni importo x da 1 all’obiettivo, prova ogni moneta m non più grande di x.
3. Con la moneta m si arriva da `minimo[x - m]` aggiungendo una moneta: tieni il valore più basso.
4. Se alla fine `minimo[importo]` è ancora infinito, l’importo non si può fare: restituisci -1.

```js
function menoMonete(monete, importo) {
  const minimo = new Array(importo + 1).fill(Infinity)
  minimo[0] = 0
  for (let x = 1; x <= importo; x++) {
    for (const m of monete) {
      if (m <= x) minimo[x] = Math.min(minimo[x], minimo[x - m] + 1)
    }
  }
  return minimo[importo] === Infinity ? -1 : minimo[importo]
}

console.log(menoMonete([1, 3, 4], 6), menoMonete([5, 10], 3))
```

```python
def meno_monete(monete, importo):
    minimo = [float('inf')] * (importo + 1)
    minimo[0] = 0
    for x in range(1, importo + 1):
        for m in monete:
            if m <= x:
                minimo[x] = min(minimo[x], minimo[x - m] + 1)
    return -1 if minimo[importo] == float('inf') else minimo[importo]


print(meno_monete([1, 3, 4], 6), meno_monete([5, 10], 3))
```

```c
#include <stdio.h>

int meno_monete(const int monete[], int n, int importo) {
    int infinito = importo + 1, minimo[importo + 1];
    minimo[0] = 0;
    for (int x = 1; x <= importo; x++) {
        minimo[x] = infinito;
        for (int k = 0; k < n; k++) {
            if (monete[k] <= x && minimo[x - monete[k]] + 1 < minimo[x]) minimo[x] = minimo[x - monete[k]] + 1;
        }
    }
    return minimo[importo] == infinito ? -1 : minimo[importo];
}

int main(void) {
    int tagli_a[] = {1, 3, 4}, tagli_b[] = {5, 10};
    printf("%d %d\n", meno_monete(tagli_a, 3, 6), meno_monete(tagli_b, 2, 3));
}
```

```cpp
#include <algorithm>
#include <print>
#include <vector>

int meno_monete(const std::vector<int>& monete, int importo) {
    int infinito = importo + 1;
    std::vector<int> minimo(importo + 1, infinito);
    minimo[0] = 0;
    for (int x = 1; x <= importo; ++x) {
        for (int m : monete) {
            if (m <= x) minimo[x] = std::min(minimo[x], minimo[x - m] + 1);
        }
    }
    return minimo[importo] == infinito ? -1 : minimo[importo];
}

int main() {
    std::println("{} {}", meno_monete({1, 3, 4}, 6), meno_monete({5, 10}, 3));
}
```

```csharp
static int MenoMonete(int[] monete, int importo)
{
    int infinito = importo + 1;
    var minimo = new int[importo + 1];
    Array.Fill(minimo, infinito);
    minimo[0] = 0;
    for (int x = 1; x <= importo; x++)
    {
        foreach (int m in monete)
        {
            if (m <= x) minimo[x] = Math.Min(minimo[x], minimo[x - m] + 1);
        }
    }
    return minimo[importo] == infinito ? -1 : minimo[importo];
}

Console.WriteLine($"{MenoMonete([1, 3, 4], 6)} {MenoMonete([5, 10], 3)}");
```

```java
int menoMonete(int[] monete, int importo) {
    int infinito = importo + 1;
    int[] minimo = new int[importo + 1];
    Arrays.fill(minimo, infinito);
    minimo[0] = 0;
    for (int x = 1; x <= importo; x++) {
        for (int m : monete) {
            if (m <= x) minimo[x] = Math.min(minimo[x], minimo[x - m] + 1);
        }
    }
    return minimo[importo] == infinito ? -1 : minimo[importo];
}

void main() {
    System.out.println(menoMonete(new int[] {1, 3, 4}, 6) + " " + menoMonete(new int[] {5, 10}, 3));
}
```

```rust
fn meno_monete(monete: &[usize], importo: usize) -> i32 {
    let infinito = importo as i32 + 1;
    let mut minimo = vec![infinito; importo + 1];
    minimo[0] = 0;
    for x in 1..=importo {
        for &m in monete {
            if m <= x {
                minimo[x] = minimo[x].min(minimo[x - m] + 1);
            }
        }
    }
    if minimo[importo] == infinito { -1 } else { minimo[importo] }
}

fn main() {
    println!("{} {}", meno_monete(&[1, 3, 4], 6), meno_monete(&[5, 10], 3));
}
```

```go
package main

import "fmt"

func menoMonete(monete []int, importo int) int {
	infinito := importo + 1
	minimo := make([]int, importo+1)
	for x := 1; x <= importo; x++ {
		minimo[x] = infinito
		for _, m := range monete {
			if m <= x {
				minimo[x] = min(minimo[x], minimo[x-m]+1)
			}
		}
	}
	if minimo[importo] == infinito {
		return -1
	}
	return minimo[importo]
}

func main() {
	fmt.Println(menoMonete([]int{1, 3, 4}, 6), menoMonete([]int{5, 10}, 3))
}
```

```uscita
2 -1
```

## Sottoarray di somma massima (Kadane) {#dinamica-kadane}
tipo: algoritmo
cosa: Trova la somma più alta di una porzione continua di un elenco con numeri anche negativi, in un solo passaggio: a ogni passo continua la porzione o riparti da qui.
tempo: O(n)
spazio: O(1)
cerca: kadane maximum subarray sottoarray somma massima contigua guadagno massimo negativi
livello: medio
vedi: algoritmi.finestra-scorrevole, algoritmi.dinamica-ladro

L’elenco non deve essere vuoto. Se tutti i numeri sono negativi, il risultato è il meno negativo (la porzione non può essere vuota).

### Passi

1. `corrente` è la miglior somma di una porzione che finisce nell’elemento attuale; `massimo` è la migliore vista finora. Entrambe partono dal primo elemento.
2. Per ogni elemento successivo scegli: continuare la porzione (`corrente + elemento`) oppure ripartire da lui (`elemento`).
3. Tieni il valore più grande come nuovo `corrente`.
4. Se `corrente` supera `massimo`, aggiorna `massimo`.
5. Alla fine restituisci `massimo`.

```js
function sottoarrayMassimo(a) {
  let corrente = a[0]
  let massimo = a[0]
  for (let i = 1; i < a.length; i++) {
    corrente = Math.max(a[i], corrente + a[i])
    massimo = Math.max(massimo, corrente)
  }
  return massimo
}

console.log(sottoarrayMassimo([-2, 1, -3, 4, -1, 2, 1, -5, 4]))
```

```python
def sottoarray_massimo(a):
    corrente = massimo = a[0]
    for valore in a[1:]:
        corrente = max(valore, corrente + valore)
        massimo = max(massimo, corrente)
    return massimo


print(sottoarray_massimo([-2, 1, -3, 4, -1, 2, 1, -5, 4]))
```

```c
#include <stdio.h>

int sottoarray_massimo(const int a[], int n) {
    int corrente = a[0], massimo = a[0];
    for (int i = 1; i < n; i++) {
        corrente = a[i] > corrente + a[i] ? a[i] : corrente + a[i];
        if (corrente > massimo) massimo = corrente;
    }
    return massimo;
}

int main(void) {
    int a[] = {-2, 1, -3, 4, -1, 2, 1, -5, 4};
    printf("%d\n", sottoarray_massimo(a, 9));
}
```

```cpp
#include <algorithm>
#include <print>
#include <vector>

int sottoarray_massimo(const std::vector<int>& a) {
    int corrente = a[0], massimo = a[0];
    for (std::size_t i = 1; i < a.size(); ++i) {
        corrente = std::max(a[i], corrente + a[i]);
        massimo = std::max(massimo, corrente);
    }
    return massimo;
}

int main() {
    std::println("{}", sottoarray_massimo({-2, 1, -3, 4, -1, 2, 1, -5, 4}));
}
```

```csharp
static int SottoarrayMassimo(int[] a)
{
    int corrente = a[0], massimo = a[0];
    for (int i = 1; i < a.Length; i++)
    {
        corrente = Math.Max(a[i], corrente + a[i]);
        massimo = Math.Max(massimo, corrente);
    }
    return massimo;
}

Console.WriteLine(SottoarrayMassimo([-2, 1, -3, 4, -1, 2, 1, -5, 4]));
```

```java
int sottoarrayMassimo(int[] a) {
    int corrente = a[0], massimo = a[0];
    for (int i = 1; i < a.length; i++) {
        corrente = Math.max(a[i], corrente + a[i]);
        massimo = Math.max(massimo, corrente);
    }
    return massimo;
}

void main() {
    System.out.println(sottoarrayMassimo(new int[] {-2, 1, -3, 4, -1, 2, 1, -5, 4}));
}
```

```rust
fn sottoarray_massimo(a: &[i32]) -> i32 {
    let (mut corrente, mut massimo) = (a[0], a[0]);
    for &valore in &a[1..] {
        corrente = valore.max(corrente + valore);
        massimo = massimo.max(corrente);
    }
    massimo
}

fn main() {
    println!("{}", sottoarray_massimo(&[-2, 1, -3, 4, -1, 2, 1, -5, 4]));
}
```

```go
package main

import "fmt"

func sottoarrayMassimo(a []int) int {
	corrente, massimo := a[0], a[0]
	for _, valore := range a[1:] {
		corrente = max(valore, corrente+valore)
		massimo = max(massimo, corrente)
	}
	return massimo
}

func main() {
	fmt.Println(sottoarrayMassimo([]int{-2, 1, -3, 4, -1, 2, 1, -5, 4}))
}
```

```uscita
6
```

## Sottosequenza crescente più lunga {#dinamica-lis}
tipo: algoritmo
cosa: Trova la lunghezza della più lunga sequenza di valori in ordine crescente, presi dall’elenco nell’ordine in cui compaiono ma non per forza consecutivi.
tempo: O(n²)
spazio: O(n)
cerca: longest increasing subsequence lis sottosequenza crescente più lunga dp quadratico
livello: medio
vedi: algoritmi.dinamica-lcs

Con la ricerca binaria si scende a O(n log n); la versione qui è la più semplice da ricordare.

### Passi

1. `lunghezza[i]` è la lunghezza della più lunga sequenza crescente che finisce nell’elemento i; all’inizio vale 1.
2. Per ogni elemento i, guarda tutti i precedenti j.
3. Se `a[j]` è minore di `a[i]`, la sequenza che finisce in j si può allungare con i: `lunghezza[j] + 1`.
4. Tieni il valore più grande trovato per i.
5. La risposta è il massimo di tutte le lunghezze.

```js
function lis(a) {
  const lunghezza = new Array(a.length).fill(1)
  for (let i = 1; i < a.length; i++) {
    for (let j = 0; j < i; j++) {
      if (a[j] < a[i]) lunghezza[i] = Math.max(lunghezza[i], lunghezza[j] + 1)
    }
  }
  return Math.max(...lunghezza)
}

console.log(lis([10, 9, 2, 5, 3, 7, 101, 18]))
```

```python
def lis(a):
    lunghezza = [1] * len(a)
    for i in range(1, len(a)):
        for j in range(i):
            if a[j] < a[i]:
                lunghezza[i] = max(lunghezza[i], lunghezza[j] + 1)
    return max(lunghezza)


print(lis([10, 9, 2, 5, 3, 7, 101, 18]))
```

```c
#include <stdio.h>

int lis(const int a[], int n) {
    int lunghezza[n], migliore = 1;
    for (int i = 0; i < n; i++) {
        lunghezza[i] = 1;
        for (int j = 0; j < i; j++) {
            if (a[j] < a[i] && lunghezza[j] + 1 > lunghezza[i]) lunghezza[i] = lunghezza[j] + 1;
        }
        if (lunghezza[i] > migliore) migliore = lunghezza[i];
    }
    return migliore;
}

int main(void) {
    int a[] = {10, 9, 2, 5, 3, 7, 101, 18};
    printf("%d\n", lis(a, 8));
}
```

```uscita
4
```

## Modi di dare il resto {#dinamica-monete-modi}
tipo: algoritmo
cosa: Conta in quanti modi diversi si può formare un importo con monete di certi tagli, senza contare due volte lo stesso insieme in ordine diverso.
tempo: O(importo · tagli)
spazio: O(importo)
cerca: coin change ways combinazioni modi resto contare monete illimitate tagli
livello: medio
vedi: algoritmi.dinamica-monete, algoritmi.dinamica-scale

L’ordine dei cicli conta: con le monete all’esterno si contano le combinazioni (2+1 e 1+2 sono lo stesso modo), con l’importo all’esterno le sequenze.

### Passi

1. `modi[x]` è il numero di modi per fare x; `modi[0]` è 1 (la combinazione vuota).
2. Per ogni moneta m, scorri gli importi da m all’obiettivo.
3. Aggiungi a `modi[x]` i modi per fare `x - m`: sono tutte le combinazioni che usano anche m.
4. La risposta è `modi[importo]`.

```js
function modiResto(monete, importo) {
  const modi = new Array(importo + 1).fill(0)
  modi[0] = 1
  for (const m of monete) {
    for (let x = m; x <= importo; x++) modi[x] += modi[x - m]
  }
  return modi[importo]
}

console.log(modiResto([1, 2, 5], 5), modiResto([1, 2, 5], 11))
```

```python
def modi_resto(monete, importo):
    modi = [0] * (importo + 1)
    modi[0] = 1
    for m in monete:
        for x in range(m, importo + 1):
            modi[x] += modi[x - m]
    return modi[importo]


print(modi_resto([1, 2, 5], 5), modi_resto([1, 2, 5], 11))
```

```c
#include <stdio.h>

long modi_resto(const int monete[], int n, int importo) {
    long modi[importo + 1];
    for (int x = 0; x <= importo; x++) modi[x] = 0;
    modi[0] = 1;
    for (int k = 0; k < n; k++) {
        for (int x = monete[k]; x <= importo; x++) modi[x] += modi[x - monete[k]];
    }
    return modi[importo];
}

int main(void) {
    int monete[] = {1, 2, 5};
    printf("%ld %ld\n", modi_resto(monete, 3, 5), modi_resto(monete, 3, 11));
}
```

```uscita
4 11
```

## Somma di un sottoinsieme {#dinamica-sottoinsieme-somma}
tipo: algoritmo
cosa: Dice se, scegliendo alcuni numeri di un elenco (ognuno una volta), la loro somma può essere esattamente quella richiesta.
tempo: O(n · S)
spazio: O(S)
cerca: subset sum sottoinsieme somma esatta numeri scegliere partizione np completo pseudo-polinomiale
livello: avanzato
vedi: algoritmi.dinamica-zaino

Il costo dipende dal valore della somma S, non solo dal numero di elementi: per questo è «pseudo-polinomiale».

### Passi

1. `possibile[s]` dice se si può ottenere la somma s; solo `possibile[0]` è vero all’inizio.
2. Per ogni numero n dell’elenco, scorri le somme dall’obiettivo giù fino a n.
3. Se `possibile[s - n]` è vero, allora anche `possibile[s]` diventa vero.
4. La risposta è `possibile[obiettivo]`.

```js
function sommaPossibile(numeri, obiettivo) {
  const possibile = new Array(obiettivo + 1).fill(false)
  possibile[0] = true
  for (const n of numeri) {
    for (let s = obiettivo; s >= n; s--) {
      if (possibile[s - n]) possibile[s] = true
    }
  }
  return possibile[obiettivo]
}

const numeri = [3, 34, 4, 12, 5, 2]
console.log(sommaPossibile(numeri, 9) ? 'esiste' : 'non esiste')
console.log(sommaPossibile(numeri, 30) ? 'esiste' : 'non esiste')
```

```python
def somma_possibile(numeri, obiettivo):
    possibile = [False] * (obiettivo + 1)
    possibile[0] = True
    for n in numeri:
        for s in range(obiettivo, n - 1, -1):
            if possibile[s - n]:
                possibile[s] = True
    return possibile[obiettivo]


numeri = [3, 34, 4, 12, 5, 2]
print('esiste' if somma_possibile(numeri, 9) else 'non esiste')
print('esiste' if somma_possibile(numeri, 30) else 'non esiste')
```

```c
#include <stdio.h>

bool somma_possibile(const int numeri[], int n, int obiettivo) {
    bool possibile[obiettivo + 1];
    for (int s = 0; s <= obiettivo; s++) possibile[s] = false;
    possibile[0] = true;
    for (int i = 0; i < n; i++) {
        for (int s = obiettivo; s >= numeri[i]; s--) {
            if (possibile[s - numeri[i]]) possibile[s] = true;
        }
    }
    return possibile[obiettivo];
}

int main(void) {
    int numeri[] = {3, 34, 4, 12, 5, 2};
    puts(somma_possibile(numeri, 6, 9) ? "esiste" : "non esiste");
    puts(somma_possibile(numeri, 6, 30) ? "esiste" : "non esiste");
}
```

```uscita
esiste
non esiste
```

## Percorsi in una griglia {#dinamica-percorsi-griglia}
tipo: algoritmo
cosa: Conta in quanti modi si va dall’angolo in alto a sinistra a quello in basso a destra muovendosi solo verso destra o verso il basso.
tempo: O(righe · colonne)
spazio: O(righe · colonne)
cerca: unique paths griglia percorsi destra basso robot contare cammini matrice dp
livello: base
vedi: algoritmi.dinamica-scale, algoritmi.grafo-labirinto

### Passi

1. `tabella[r][c]` è il numero di percorsi che arrivano alla cella (r, c).
2. Sulla prima riga e sulla prima colonna c’è un solo percorso: tutto dritto.
3. In ogni altra cella si arriva da sopra o da sinistra: `tabella[r-1][c] + tabella[r][c-1]`.
4. La risposta è nell’angolo in basso a destra.

```js
function percorsi(righe, colonne) {
  const tabella = Array.from({ length: righe }, () => new Array(colonne).fill(1))
  for (let r = 1; r < righe; r++) {
    for (let c = 1; c < colonne; c++) {
      tabella[r][c] = tabella[r - 1][c] + tabella[r][c - 1]
    }
  }
  return tabella[righe - 1][colonne - 1]
}

console.log(percorsi(3, 7), percorsi(4, 4))
```

```python
def percorsi(righe, colonne):
    tabella = [[1] * colonne for _ in range(righe)]
    for r in range(1, righe):
        for c in range(1, colonne):
            tabella[r][c] = tabella[r - 1][c] + tabella[r][c - 1]
    return tabella[righe - 1][colonne - 1]


print(percorsi(3, 7), percorsi(4, 4))
```

```c
#include <stdio.h>

long percorsi(int righe, int colonne) {
    long tabella[righe][colonne];
    for (int r = 0; r < righe; r++) {
        for (int c = 0; c < colonne; c++) {
            tabella[r][c] = (r == 0 || c == 0) ? 1 : tabella[r - 1][c] + tabella[r][c - 1];
        }
    }
    return tabella[righe - 1][colonne - 1];
}

int main(void) {
    printf("%ld %ld\n", percorsi(3, 7), percorsi(4, 4));
}
```

```uscita
28 20
```

## Tagliare un’asta {#dinamica-asta}
tipo: algoritmo
cosa: Date le tariffe per ogni lunghezza, trova come tagliare un’asta per ottenere il ricavo massimo: prova ogni primo taglio e usa il miglior ricavo del resto.
tempo: O(n²)
spazio: O(n)
cerca: rod cutting taglio asta ricavo massimo tariffe lunghezze dp tagliare corda
livello: avanzato
vedi: algoritmi.dinamica-zaino, algoritmi.dinamica-monete

### Passi

1. `migliore[lun]` è il ricavo massimo per un’asta lunga lun; `migliore[0]` è 0.
2. Per ogni lunghezza lun da 1 a n, prova ogni primo taglio da 1 a lun.
3. Il ricavo è il prezzo del pezzo tagliato più il miglior ricavo del resto: `prezzi[taglio - 1] + migliore[lun - taglio]`.
4. Tieni il ricavo più alto trovato per lun.
5. La risposta è `migliore[n]`.

```js
function tagliaAsta(prezzi, lunghezza) {
  const migliore = new Array(lunghezza + 1).fill(0)
  for (let lun = 1; lun <= lunghezza; lun++) {
    for (let taglio = 1; taglio <= lun; taglio++) {
      migliore[lun] = Math.max(migliore[lun], prezzi[taglio - 1] + migliore[lun - taglio])
    }
  }
  return migliore[lunghezza]
}

console.log(tagliaAsta([1, 5, 8, 9, 10, 17, 17, 20], 8))
```

```python
def taglia_asta(prezzi, lunghezza):
    migliore = [0] * (lunghezza + 1)
    for lun in range(1, lunghezza + 1):
        for taglio in range(1, lun + 1):
            migliore[lun] = max(migliore[lun], prezzi[taglio - 1] + migliore[lun - taglio])
    return migliore[lunghezza]


print(taglia_asta([1, 5, 8, 9, 10, 17, 17, 20], 8))
```

```c
#include <stdio.h>

int taglia_asta(const int prezzi[], int lunghezza) {
    int migliore[lunghezza + 1];
    migliore[0] = 0;
    for (int lun = 1; lun <= lunghezza; lun++) {
        migliore[lun] = 0;
        for (int taglio = 1; taglio <= lun; taglio++) {
            int ricavo = prezzi[taglio - 1] + migliore[lun - taglio];
            if (ricavo > migliore[lun]) migliore[lun] = ricavo;
        }
    }
    return migliore[lunghezza];
}

int main(void) {
    int prezzi[] = {1, 5, 8, 9, 10, 17, 17, 20};
    printf("%d\n", taglia_asta(prezzi, 8));
}
```

```uscita
22
```

## Somma massima senza elementi adiacenti {#dinamica-ladro}
tipo: algoritmo
cosa: Scegli valori da un elenco senza prenderne due vicini, in modo da avere la somma più alta (il «ladro di case»): ogni passo decide se prendere o saltare.
tempo: O(n)
spazio: O(1)
cerca: house robber non adiacenti somma massima salta prendi dp due variabili ladro
livello: medio
vedi: algoritmi.dinamica-kadane

### Passi

1. Tieni due totali: `prima` (migliore fino a due elementi fa) e `dopo` (migliore fino all’elemento precedente). Partono a 0.
2. Per ogni valore, il nuovo totale è il maggiore tra saltarlo (`dopo`) e prenderlo (`prima + valore`).
3. Fai scorrere i totali: `prima` diventa `dopo`, `dopo` diventa il nuovo totale.
4. Alla fine `dopo` è la risposta.

```js
function massimoSenzaAdiacenti(a) {
  let prima = 0
  let dopo = 0
  for (const valore of a) {
    const nuovo = Math.max(dopo, prima + valore)
    prima = dopo
    dopo = nuovo
  }
  return dopo
}

console.log(massimoSenzaAdiacenti([2, 7, 9, 3, 1]))
```

```python
def massimo_senza_adiacenti(a):
    prima = dopo = 0
    for valore in a:
        prima, dopo = dopo, max(dopo, prima + valore)
    return dopo


print(massimo_senza_adiacenti([2, 7, 9, 3, 1]))
```

```c
#include <stdio.h>

int massimo_senza_adiacenti(const int a[], int n) {
    int prima = 0, dopo = 0;
    for (int i = 0; i < n; i++) {
        int nuovo = dopo > prima + a[i] ? dopo : prima + a[i];
        prima = dopo;
        dopo = nuovo;
    }
    return dopo;
}

int main(void) {
    int a[] = {2, 7, 9, 3, 1};
    printf("%d\n", massimo_senza_adiacenti(a, 5));
}
```

```uscita
12
```

## Memoizzare una funzione in Python {#dinamica-cache-py}
sintassi: @functools.cache · @functools.lru_cache(maxsize=128)
cosa: Il decoratore `cache` salva i risultati già calcolati: una ricorsione esponenziale come Fibonacci diventa lineare senza cambiare il corpo della funzione.
cerca: functools cache lru_cache memoization decoratore cache_info ricorsione veloce
livello: medio
vedi: algoritmi.ricorsione-fibonacci-memo, algoritmi.dinamica-fibonacci

Gli argomenti devono essere hashable (numeri, testi, tuple). `cache_info()` mostra quanti valori sono salvati.

```python
from functools import cache


@cache
def fibonacci(n):
    return n if n < 2 else fibonacci(n - 1) + fibonacci(n - 2)


print(fibonacci(80))
print(fibonacci.cache_info().currsize)
```

```uscita
23416728348467685
81
```
