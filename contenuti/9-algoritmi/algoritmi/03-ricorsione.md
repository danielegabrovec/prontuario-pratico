---
argomento: ricorsione
titolo: Ricorsione
intro: Funzioni che richiamano se stesse: fattoriale, Fibonacci e i suoi costi, torre di Hanoi, potenza veloce, e i limiti dello stack.
---

## Fattoriale ricorsivo {#ricorsione-fattoriale}
tipo: algoritmo
cosa: Calcola n! come n per il fattoriale di n - 1: l’esempio più semplice di funzione con caso base e passo ricorsivo.
tempo: O(n)
spazio: O(n)
cerca: factorial n! caso base passo ricorsivo prodotto stack
livello: base
vedi: algoritmi.ricorsione-coda, algoritmi.ricorsione-fibonacci

Lo spazio è O(n) perché ogni chiamata aspetta il risultato della successiva sullo stack.

### Passi

1. Caso base: il fattoriale di 0 (e di 1) è 1.
2. Altrimenti richiama la funzione con n - 1.
3. Moltiplica il risultato per n e restituiscilo.

```js
function fattoriale(n) {
  if (n <= 1) return 1
  return n * fattoriale(n - 1)
}

console.log(fattoriale(5), fattoriale(10))
```

```python
def fattoriale(n):
    if n <= 1:
        return 1
    return n * fattoriale(n - 1)


print(fattoriale(5), fattoriale(10))
```

```c
#include <stdio.h>

long long fattoriale(int n) {
    if (n <= 1) return 1;
    return n * fattoriale(n - 1);
}

int main(void) {
    printf("%lld %lld\n", fattoriale(5), fattoriale(10));
}
```

```cpp
#include <print>

long long fattoriale(int n) {
    if (n <= 1) return 1;
    return n * fattoriale(n - 1);
}

int main() {
    std::println("{} {}", fattoriale(5), fattoriale(10));
}
```

```csharp
static long Fattoriale(int n)
{
    if (n <= 1) return 1;
    return n * Fattoriale(n - 1);
}

Console.WriteLine($"{Fattoriale(5)} {Fattoriale(10)}");
```

```java
long fattoriale(int n) {
    if (n <= 1) return 1;
    return n * fattoriale(n - 1);
}

void main() {
    System.out.println(fattoriale(5) + " " + fattoriale(10));
}
```

```rust
fn fattoriale(n: u64) -> u64 {
    if n <= 1 {
        return 1;
    }
    n * fattoriale(n - 1)
}

fn main() {
    println!("{} {}", fattoriale(5), fattoriale(10));
}
```

```go
package main

import "fmt"

func fattoriale(n int) int {
	if n <= 1 {
		return 1
	}
	return n * fattoriale(n-1)
}

func main() {
	fmt.Println(fattoriale(5), fattoriale(10))
}
```

```uscita
120 3628800
```

## Fibonacci ricorsivo {#ricorsione-fibonacci}
tipo: algoritmo
cosa: La definizione tradotta in codice: fib(n) è fib(n-1) più fib(n-2). Chiarissimo, ma ricalcola gli stessi valori e il costo esplode.
tempo: O(2ⁿ)
spazio: O(n)
cerca: fibonacci ricorsione esponenziale chiamate ripetute albero delle chiamate lento
livello: base
vedi: algoritmi.ricorsione-fibonacci-memo, algoritmi.ricorsione-fibonacci-iterativo

Il programma conta le chiamate: per `fib(20)` sono 21891, per `fib(40)` più di 300 milioni.

### Passi

1. Caso base: fib(0) è 0 e fib(1) è 1.
2. Altrimenti calcola fib(n - 1) e fib(n - 2) con due chiamate separate.
3. Somma i due risultati.
4. Le due chiamate rifanno lo stesso lavoro dei sottoproblemi in comune: è lo spreco.

```js
let chiamate = 0

function fibonacci(n) {
  chiamate++
  if (n < 2) return n
  return fibonacci(n - 1) + fibonacci(n - 2)
}

const risultato = fibonacci(20)
console.log(risultato, chiamate)
```

```python
chiamate = 0


def fibonacci(n):
    global chiamate
    chiamate += 1
    if n < 2:
        return n
    return fibonacci(n - 1) + fibonacci(n - 2)


risultato = fibonacci(20)
print(risultato, chiamate)
```

```c
#include <stdio.h>

long chiamate = 0;

long fibonacci(int n) {
    chiamate++;
    if (n < 2) return n;
    return fibonacci(n - 1) + fibonacci(n - 2);
}

int main(void) {
    long risultato = fibonacci(20);
    printf("%ld %ld\n", risultato, chiamate);
}
```

```cpp
#include <print>

long chiamate = 0;

long fibonacci(int n) {
    ++chiamate;
    if (n < 2) return n;
    return fibonacci(n - 1) + fibonacci(n - 2);
}

int main() {
    long risultato = fibonacci(20);
    std::println("{} {}", risultato, chiamate);
}
```

```csharp
long chiamate = 0;

long Fibonacci(int n)
{
    chiamate++;
    if (n < 2) return n;
    return Fibonacci(n - 1) + Fibonacci(n - 2);
}

long risultato = Fibonacci(20);
Console.WriteLine($"{risultato} {chiamate}");
```

```java
long chiamate = 0;

long fibonacci(int n) {
    chiamate++;
    if (n < 2) return n;
    return fibonacci(n - 1) + fibonacci(n - 2);
}

void main() {
    long risultato = fibonacci(20);
    System.out.println(risultato + " " + chiamate);
}
```

```rust
fn fibonacci(n: u32, chiamate: &mut u32) -> u64 {
    *chiamate += 1;
    if n < 2 {
        return n as u64;
    }
    fibonacci(n - 1, chiamate) + fibonacci(n - 2, chiamate)
}

fn main() {
    let mut chiamate = 0;
    let risultato = fibonacci(20, &mut chiamate);
    println!("{} {}", risultato, chiamate);
}
```

```go
package main

import "fmt"

var chiamate = 0

func fibonacci(n int) int {
	chiamate++
	if n < 2 {
		return n
	}
	return fibonacci(n-1) + fibonacci(n-2)
}

func main() {
	risultato := fibonacci(20)
	fmt.Println(risultato, chiamate)
}
```

```uscita
6765 21891
```

## Fibonacci con memoizzazione {#ricorsione-fibonacci-memo}
tipo: algoritmo
cosa: Stessa ricorsione, ma ogni risultato calcolato viene salvato in una tabella e riusato: le chiamate passano da esponenziali a lineari.
tempo: O(n)
spazio: O(n)
cerca: memoization memo cache tabella top-down programmazione dinamica fibonacci veloce
livello: medio
vedi: algoritmi.ricorsione-fibonacci, algoritmi.dinamica-fibonacci

### Passi

1. Prepara una tabella vuota che associa n al valore di fib(n).
2. Caso base: se n è minore di 2, restituisci n.
3. Se il valore è già nella tabella, restituiscilo senza ricalcolare.
4. Altrimenti calcola fib(n - 1) + fib(n - 2), salvalo nella tabella e restituiscilo.

```js
let chiamate = 0
const memo = new Map()

function fibonacci(n) {
  chiamate++
  if (n < 2) return n
  if (memo.has(n)) return memo.get(n)
  const valore = fibonacci(n - 1) + fibonacci(n - 2)
  memo.set(n, valore)
  return valore
}

const risultato = fibonacci(20)
console.log(risultato, chiamate)
```

```python
chiamate = 0
memo = {}


def fibonacci(n):
    global chiamate
    chiamate += 1
    if n < 2:
        return n
    if n not in memo:
        memo[n] = fibonacci(n - 1) + fibonacci(n - 2)
    return memo[n]


risultato = fibonacci(20)
print(risultato, chiamate)
```

```c
#include <stdio.h>

long chiamate = 0;
long memo[91];

long fibonacci(int n) {
    chiamate++;
    if (n < 2) return n;
    if (memo[n] == 0) memo[n] = fibonacci(n - 1) + fibonacci(n - 2);
    return memo[n];
}

int main(void) {
    long risultato = fibonacci(20);
    printf("%ld %ld\n", risultato, chiamate);
}
```

```cpp
#include <print>
#include <unordered_map>

long chiamate = 0;
std::unordered_map<int, long> memo;

long fibonacci(int n) {
    ++chiamate;
    if (n < 2) return n;
    if (auto it = memo.find(n); it != memo.end()) return it->second;
    long valore = fibonacci(n - 1) + fibonacci(n - 2);
    memo[n] = valore;
    return valore;
}

int main() {
    long risultato = fibonacci(20);
    std::println("{} {}", risultato, chiamate);
}
```

```csharp
long chiamate = 0;
var memo = new Dictionary<int, long>();

long Fibonacci(int n)
{
    chiamate++;
    if (n < 2) return n;
    if (memo.TryGetValue(n, out long salvato)) return salvato;
    long valore = Fibonacci(n - 1) + Fibonacci(n - 2);
    memo[n] = valore;
    return valore;
}

long risultato = Fibonacci(20);
Console.WriteLine($"{risultato} {chiamate}");
```

```java
long chiamate = 0;
Map<Integer, Long> memo = new HashMap<>();

long fibonacci(int n) {
    chiamate++;
    if (n < 2) return n;
    if (memo.containsKey(n)) return memo.get(n);
    long valore = fibonacci(n - 1) + fibonacci(n - 2);
    memo.put(n, valore);
    return valore;
}

void main() {
    long risultato = fibonacci(20);
    System.out.println(risultato + " " + chiamate);
}
```

```rust
use std::collections::HashMap;

fn fibonacci(n: u32, memo: &mut HashMap<u32, u64>, chiamate: &mut u32) -> u64 {
    *chiamate += 1;
    if n < 2 {
        return n as u64;
    }
    if let Some(&salvato) = memo.get(&n) {
        return salvato;
    }
    let valore = fibonacci(n - 1, memo, chiamate) + fibonacci(n - 2, memo, chiamate);
    memo.insert(n, valore);
    valore
}

fn main() {
    let mut memo = HashMap::new();
    let mut chiamate = 0;
    let risultato = fibonacci(20, &mut memo, &mut chiamate);
    println!("{} {}", risultato, chiamate);
}
```

```go
package main

import "fmt"

var (
	chiamate = 0
	memo     = map[int]int{}
)

func fibonacci(n int) int {
	chiamate++
	if n < 2 {
		return n
	}
	if salvato, ok := memo[n]; ok {
		return salvato
	}
	memo[n] = fibonacci(n-1) + fibonacci(n-2)
	return memo[n]
}

func main() {
	risultato := fibonacci(20)
	fmt.Println(risultato, chiamate)
}
```

```uscita
6765 39
```

## Fibonacci iterativo {#ricorsione-fibonacci-iterativo}
tipo: algoritmo
cosa: Tiene solo gli ultimi due valori e avanza con un ciclo: nessuna ricorsione, nessuna tabella, memoria costante.
tempo: O(n)
spazio: O(1)
cerca: fibonacci ciclo iterativo due variabili senza ricorsione veloce
livello: base
vedi: algoritmi.ricorsione-fibonacci-memo, algoritmi.dinamica-fibonacci, algoritmi.numero-fibonacci-grandi

Con interi a 64 bit con segno il limite è fib(92); in JavaScript, con i `number` normali, è fib(78). Oltre serve un tipo per numeri grandi.

### Passi

1. Parti da due valori: precedente = 0 e corrente = 1.
2. Ripeti n volte: il nuovo corrente è la somma dei due, il precedente è il vecchio corrente.
3. Alla fine il precedente è fib(n).

```js
function fibonacci(n) {
  let precedente = 0
  let corrente = 1
  for (let i = 0; i < n; i++) {
    ;[precedente, corrente] = [corrente, precedente + corrente]
  }
  return precedente
}

console.log(fibonacci(20), fibonacci(50))
```

```python
def fibonacci(n):
    precedente, corrente = 0, 1
    for _ in range(n):
        precedente, corrente = corrente, precedente + corrente
    return precedente


print(fibonacci(20), fibonacci(50))
```

```c
#include <stdio.h>

long long fibonacci(int n) {
    long long precedente = 0, corrente = 1;
    for (int i = 0; i < n; i++) {
        long long somma = precedente + corrente;
        precedente = corrente;
        corrente = somma;
    }
    return precedente;
}

int main(void) {
    printf("%lld %lld\n", fibonacci(20), fibonacci(50));
}
```

```cpp
#include <print>

long long fibonacci(int n) {
    long long precedente = 0, corrente = 1;
    for (int i = 0; i < n; ++i) {
        long long somma = precedente + corrente;
        precedente = corrente;
        corrente = somma;
    }
    return precedente;
}

int main() {
    std::println("{} {}", fibonacci(20), fibonacci(50));
}
```

```csharp
static long Fibonacci(int n)
{
    long precedente = 0, corrente = 1;
    for (int i = 0; i < n; i++)
    {
        (precedente, corrente) = (corrente, precedente + corrente);
    }
    return precedente;
}

Console.WriteLine($"{Fibonacci(20)} {Fibonacci(50)}");
```

```java
long fibonacci(int n) {
    long precedente = 0, corrente = 1;
    for (int i = 0; i < n; i++) {
        long somma = precedente + corrente;
        precedente = corrente;
        corrente = somma;
    }
    return precedente;
}

void main() {
    System.out.println(fibonacci(20) + " " + fibonacci(50));
}
```

```rust
fn fibonacci(n: u32) -> u64 {
    let (mut precedente, mut corrente) = (0u64, 1u64);
    for _ in 0..n {
        (precedente, corrente) = (corrente, precedente + corrente);
    }
    precedente
}

fn main() {
    println!("{} {}", fibonacci(20), fibonacci(50));
}
```

```go
package main

import "fmt"

func fibonacci(n int) int {
	precedente, corrente := 0, 1
	for range n {
		precedente, corrente = corrente, precedente+corrente
	}
	return precedente
}

func main() {
	fmt.Println(fibonacci(20), fibonacci(50))
}
```

```uscita
6765 12586269025
```

## Torre di Hanoi {#ricorsione-hanoi}
tipo: algoritmo
cosa: Sposta n dischi da un piolo a un altro usando un terzo di appoggio, senza mai mettere un disco grande sopra uno piccolo: la ricorsione la risolve in 2ⁿ - 1 mosse.
tempo: O(2ⁿ)
spazio: O(n)
cerca: hanoi torre dischi pioli mosse minime 2^n-1 classico ricorsione
livello: medio
vedi: algoritmi.ricorsione-fibonacci, algoritmi.ricorsione-permutazioni

Il programma stampa le mosse per tre dischi e il totale; con 20 dischi sarebbero più di un milione.

### Passi

1. Se non ci sono dischi, non c’è niente da fare.
2. Sposta i primi n - 1 dischi dal piolo di partenza a quello di appoggio.
3. Sposta il disco più grande dalla partenza all’arrivo.
4. Sposta gli n - 1 dischi dall’appoggio all’arrivo.

```js
function hanoi(n, da, a, via) {
  if (n === 0) return 0
  const prima = hanoi(n - 1, da, via, a)
  console.log(`${da} -> ${a}`)
  return prima + 1 + hanoi(n - 1, via, a, da)
}

const mosse = hanoi(3, 'A', 'C', 'B')
console.log(`mosse: ${mosse}`)
```

```python
def hanoi(n, da, a, via):
    if n == 0:
        return 0
    prima = hanoi(n - 1, da, via, a)
    print(f'{da} -> {a}')
    return prima + 1 + hanoi(n - 1, via, a, da)


mosse = hanoi(3, 'A', 'C', 'B')
print(f'mosse: {mosse}')
```

```c
#include <stdio.h>

int hanoi(int n, char da, char a, char via) {
    if (n == 0) return 0;
    int prima = hanoi(n - 1, da, via, a);
    printf("%c -> %c\n", da, a);
    return prima + 1 + hanoi(n - 1, via, a, da);
}

int main(void) {
    int mosse = hanoi(3, 'A', 'C', 'B');
    printf("mosse: %d\n", mosse);
}
```

```cpp
#include <print>

int hanoi(int n, char da, char a, char via) {
    if (n == 0) return 0;
    int prima = hanoi(n - 1, da, via, a);
    std::println("{} -> {}", da, a);
    return prima + 1 + hanoi(n - 1, via, a, da);
}

int main() {
    int mosse = hanoi(3, 'A', 'C', 'B');
    std::println("mosse: {}", mosse);
}
```

```csharp
static int Hanoi(int n, char da, char a, char via)
{
    if (n == 0) return 0;
    int prima = Hanoi(n - 1, da, via, a);
    Console.WriteLine($"{da} -> {a}");
    return prima + 1 + Hanoi(n - 1, via, a, da);
}

int mosse = Hanoi(3, 'A', 'C', 'B');
Console.WriteLine($"mosse: {mosse}");
```

```java
int hanoi(int n, char da, char a, char via) {
    if (n == 0) return 0;
    int prima = hanoi(n - 1, da, via, a);
    System.out.println(da + " -> " + a);
    return prima + 1 + hanoi(n - 1, via, a, da);
}

void main() {
    int mosse = hanoi(3, 'A', 'C', 'B');
    System.out.println("mosse: " + mosse);
}
```

```rust
fn hanoi(n: u32, da: char, a: char, via: char) -> u32 {
    if n == 0 {
        return 0;
    }
    let prima = hanoi(n - 1, da, via, a);
    println!("{} -> {}", da, a);
    prima + 1 + hanoi(n - 1, via, a, da)
}

fn main() {
    let mosse = hanoi(3, 'A', 'C', 'B');
    println!("mosse: {}", mosse);
}
```

```go
package main

import "fmt"

func hanoi(n int, da, a, via string) int {
	if n == 0 {
		return 0
	}
	prima := hanoi(n-1, da, via, a)
	fmt.Println(da, "->", a)
	return prima + 1 + hanoi(n-1, via, a, da)
}

func main() {
	mosse := hanoi(3, "A", "C", "B")
	fmt.Println("mosse:", mosse)
}
```

```uscita
A -> C
A -> B
C -> B
A -> C
B -> A
B -> C
A -> C
mosse: 7
```

## Potenza veloce ricorsiva {#ricorsione-potenza}
tipo: algoritmo
cosa: Calcola base^esponente elevando al quadrato la metà dell’esponente: servono circa log₂ n moltiplicazioni invece di n.
tempo: O(log n)
spazio: O(log n)
cerca: fast exponentiation esponenziazione rapida quadrati ripetuti pow ricorsiva
livello: medio
vedi: algoritmi.numero-potenza-veloce, algoritmi.numero-potenza-modulare

Vale per esponenti interi non negativi. La versione con ciclo è in `numero-potenza-veloce`.

### Passi

1. Se l’esponente è 0, il risultato è 1.
2. Calcola ricorsivamente la potenza con metà esponente (divisione intera).
3. Se l’esponente è pari, il risultato è il quadrato di quella potenza.
4. Se è dispari, moltiplica ancora per la base.

```js
function potenza(base, esponente) {
  if (esponente === 0) return 1
  const meta = potenza(base, Math.floor(esponente / 2))
  return esponente % 2 === 0 ? meta * meta : meta * meta * base
}

console.log(potenza(2, 10), potenza(3, 13))
```

```python
def potenza(base, esponente):
    if esponente == 0:
        return 1
    meta = potenza(base, esponente // 2)
    return meta * meta if esponente % 2 == 0 else meta * meta * base


print(potenza(2, 10), potenza(3, 13))
```

```c
#include <stdio.h>

long long potenza(long long base, int esponente) {
    if (esponente == 0) return 1;
    long long meta = potenza(base, esponente / 2);
    return esponente % 2 == 0 ? meta * meta : meta * meta * base;
}

int main(void) {
    printf("%lld %lld\n", potenza(2, 10), potenza(3, 13));
}
```

```cpp
#include <print>

long long potenza(long long base, int esponente) {
    if (esponente == 0) return 1;
    long long meta = potenza(base, esponente / 2);
    return esponente % 2 == 0 ? meta * meta : meta * meta * base;
}

int main() {
    std::println("{} {}", potenza(2, 10), potenza(3, 13));
}
```

```csharp
static long Potenza(long baseNum, int esponente)
{
    if (esponente == 0) return 1;
    long meta = Potenza(baseNum, esponente / 2);
    return esponente % 2 == 0 ? meta * meta : meta * meta * baseNum;
}

Console.WriteLine($"{Potenza(2, 10)} {Potenza(3, 13)}");
```

```java
long potenza(long base, int esponente) {
    if (esponente == 0) return 1;
    long meta = potenza(base, esponente / 2);
    return esponente % 2 == 0 ? meta * meta : meta * meta * base;
}

void main() {
    System.out.println(potenza(2, 10) + " " + potenza(3, 13));
}
```

```rust
fn potenza(base: u64, esponente: u32) -> u64 {
    if esponente == 0 {
        return 1;
    }
    let meta = potenza(base, esponente / 2);
    if esponente % 2 == 0 {
        meta * meta
    } else {
        meta * meta * base
    }
}

fn main() {
    println!("{} {}", potenza(2, 10), potenza(3, 13));
}
```

```go
package main

import "fmt"

func potenza(base, esponente int) int {
	if esponente == 0 {
		return 1
	}
	meta := potenza(base, esponente/2)
	if esponente%2 == 0 {
		return meta * meta
	}
	return meta * meta * base
}

func main() {
	fmt.Println(potenza(2, 10), potenza(3, 13))
}
```

```uscita
1024 1594323
```

## Somma delle cifre ricorsiva {#ricorsione-somma-cifre}
tipo: algoritmo
cosa: La somma delle cifre di n è l’ultima cifra più la somma delle cifre del resto: un caso tipico di ricorsione sui numeri.
tempo: O(log n)
spazio: O(log n)
cerca: somma cifre digit sum resto divisione modulo 10 numero ricorsione
livello: base
vedi: algoritmi.numero-somma-cifre, algoritmi.ricorsione-fattoriale

Le cifre di n sono circa log₁₀ n: per questo il costo è logaritmico.

### Passi

1. Caso base: se n è 0, la somma è 0.
2. Prendi l’ultima cifra con `n % 10`.
3. Togli l’ultima cifra con la divisione intera per 10.
4. Restituisci l’ultima cifra più la somma ricorsiva del resto.

```js
function sommaCifre(n) {
  if (n === 0) return 0
  return (n % 10) + sommaCifre(Math.floor(n / 10))
}

console.log(sommaCifre(2027), sommaCifre(9875))
```

```python
def somma_cifre(n):
    if n == 0:
        return 0
    return n % 10 + somma_cifre(n // 10)


print(somma_cifre(2027), somma_cifre(9875))
```

```c
#include <stdio.h>

int somma_cifre(int n) {
    if (n == 0) return 0;
    return n % 10 + somma_cifre(n / 10);
}

int main(void) {
    printf("%d %d\n", somma_cifre(2027), somma_cifre(9875));
}
```

```uscita
11 29
```

## Permutazioni di un testo {#ricorsione-permutazioni}
tipo: algoritmo
cosa: Elenca tutti i modi di ordinare le lettere di una parola: a ogni livello scegli una lettera non ancora usata e prosegui con le altre.
tempo: O(n · n!)
spazio: O(n)
cerca: permutazioni anagrammi ordinamenti possibili fattoriale scelte backtracking
livello: medio
vedi: algoritmi.backtracking-permutazioni, algoritmi.ricorsione-fattoriale

Le permutazioni di n elementi sono n!: già con 10 lettere sono più di tre milioni. Se le lettere si ripetono, la stessa parola esce più volte.

### Passi

1. Se non restano lettere da scegliere, stampa la parola costruita finora.
2. Per ogni lettera ancora disponibile, aggiungila alla parola.
3. Richiama la funzione con le lettere rimaste.
4. Passa alla lettera successiva: così si provano tutte le scelte, in ordine.

```js
function permutazioni(lettere, scelte = '') {
  if (lettere.length === 0) {
    console.log(scelte)
    return
  }
  for (let i = 0; i < lettere.length; i++) {
    const resto = lettere.slice(0, i) + lettere.slice(i + 1)
    permutazioni(resto, scelte + lettere[i])
  }
}

permutazioni('ABC')
```

```python
def permutazioni(lettere, scelte=''):
    if not lettere:
        print(scelte)
        return
    for i, lettera in enumerate(lettere):
        permutazioni(lettere[:i] + lettere[i + 1:], scelte + lettera)


permutazioni('ABC')
```

```c
#include <stdio.h>

void permutazioni(const char *lettere, int n, char scelte[], bool usate[], int livello) {
    if (livello == n) {
        printf("%s\n", scelte);
        return;
    }
    for (int i = 0; i < n; i++) {
        if (usate[i]) continue;
        usate[i] = true;
        scelte[livello] = lettere[i];
        permutazioni(lettere, n, scelte, usate, livello + 1);
        usate[i] = false;
    }
}

int main(void) {
    char scelte[4] = {0};
    bool usate[3] = {false};
    permutazioni("ABC", 3, scelte, usate, 0);
}
```

```uscita
ABC
ACB
BAC
BCA
CAB
CBA
```

## Ricorsione di coda e ciclo equivalente {#ricorsione-coda}
tipo: algoritmo
cosa: Una ricorsione è «di coda» quando la chiamata è l’ultima cosa che fa la funzione: si riscrive facilmente come ciclo, che non fa crescere lo stack.
tempo: O(n)
spazio: O(n) senza ottimizzazione, O(1) con ciclo
cerca: tail recursion accumulatore tail call optimization stack overflow ciclo trasformare
livello: avanzato
vedi: algoritmi.ricorsione-limite-stack

L’ottimizzazione della chiamata di coda non è garantita: GCC e Clang la applicano spesso con le ottimizzazioni attive, Python e Java no, in JavaScript solo Safari.

### Passi

1. Aggiungi un parametro «accumulatore» che porta il risultato parziale.
2. Caso base: restituisci l’accumulatore.
3. Passo: richiama la funzione con n - 1 e il nuovo accumulatore, senza fare altro dopo la chiamata.
4. Il ciclo equivalente aggiorna le stesse variabili e ripete finché n non arriva a 0.

```js
function sommaCoda(n, acc = 0) {
  if (n === 0) return acc
  return sommaCoda(n - 1, acc + n)
}

function sommaCiclo(n) {
  let acc = 0
  while (n > 0) {
    acc += n
    n--
  }
  return acc
}

console.log(sommaCoda(10), sommaCiclo(10))
```

```python
def somma_coda(n, acc=0):
    if n == 0:
        return acc
    return somma_coda(n - 1, acc + n)


def somma_ciclo(n):
    acc = 0
    while n > 0:
        acc += n
        n -= 1
    return acc


print(somma_coda(10), somma_ciclo(10))
```

```c
#include <stdio.h>

long somma_coda(long n, long acc) {
    if (n == 0) return acc;
    return somma_coda(n - 1, acc + n);
}

long somma_ciclo(long n) {
    long acc = 0;
    while (n > 0) {
        acc += n;
        n--;
    }
    return acc;
}

int main(void) {
    printf("%ld %ld\n", somma_coda(10, 0), somma_ciclo(10));
}
```

```uscita
55 55
```

## Limite di ricorsione in Python {#ricorsione-limite-stack}
sintassi: sys.getrecursionlimit() · sys.setrecursionlimit(n)
cosa: Python ferma le funzioni che si richiamano troppe volte con `RecursionError`: il limite predefinito è 1000 chiamate annidate.
cerca: RecursionError stack overflow profondità massima setrecursionlimit sys ricorsione infinita
livello: medio
vedi: algoritmi.ricorsione-coda

Se la ricorsione è profonda per natura, riscrivila come ciclo: alzare il limite non allarga lo stack di sistema e può far chiudere il programma.

```python
import sys


def conta(n):
    return conta(n + 1)


print(sys.getrecursionlimit())
try:
    conta(0)
except RecursionError:
    print('troppo profonda')
```

```uscita
1000
troppo profonda
```
