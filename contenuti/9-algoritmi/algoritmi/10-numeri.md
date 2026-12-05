---
argomento: numeri
titolo: Algoritmi sui numeri
intro: Divisori, numeri primi, potenze, cambi di base e altri calcoli classici sugli interi.
---

## Calcolare MCD e mcm con l’algoritmo di Euclide {#numero-mcd-mcm}
tipo: algoritmo
cosa: Il massimo comun divisore si trova sostituendo la coppia `(a, b)` con `(b, a % b)` finché `b` non diventa zero; il minimo comune multiplo segue da `a / mcd * b`.
tempo: O(log min(a, b))
spazio: O(1)
cerca: gcd lcm massimo comun divisore minimo comune multiplo euclide resto frazioni
livello: base
vedi: algoritmi.numero-mcd-esteso

Dividi prima e moltiplica dopo (`a / mcd * b`): moltiplicare prima può superare il limite degli interi. In C++ c’è `std::gcd`, in Python `math.gcd`.

### Passi

1. Parti con i due numeri `a` e `b`.
2. Finché `b` non è zero, calcola il resto di `a` diviso `b`.
3. Sposta `b` al posto di `a` e il resto al posto di `b`.
4. Quando `b` è zero, `a` è il massimo comun divisore.
5. Il minimo comune multiplo è `a / mcd * b`.

```js
function mcd(a, b) {
  while (b !== 0) [a, b] = [b, a % b]
  return a
}

const mcm = (a, b) => a / mcd(a, b) * b

console.log('mcd', mcd(84, 36))
console.log('mcm', mcm(84, 36))
```

```python
def mcd(a, b):
    while b != 0:
        a, b = b, a % b
    return a


def mcm(a, b):
    return a // mcd(a, b) * b


print('mcd', mcd(84, 36))
print('mcm', mcm(84, 36))
```

```c
#include <stdio.h>

static int mcd(int a, int b) {
    while (b != 0) {
        int resto = a % b;
        a = b;
        b = resto;
    }
    return a;
}

int main(void) {
    int a = 84, b = 36;
    printf("mcd %d\n", mcd(a, b));
    printf("mcm %d\n", a / mcd(a, b) * b);
    return 0;
}
```

```cpp
#include <iostream>

int mcd(int a, int b) {
    while (b != 0) {
        int resto = a % b;
        a = b;
        b = resto;
    }
    return a;
}

int main() {
    int a = 84, b = 36;
    std::cout << "mcd " << mcd(a, b) << '\n';
    std::cout << "mcm " << a / mcd(a, b) * b << '\n';
}
```

```csharp
Console.WriteLine($"mcd {Mcd(84, 36)}");
Console.WriteLine($"mcm {84 / Mcd(84, 36) * 36}");

int Mcd(int a, int b)
{
    while (b != 0)
    {
        (a, b) = (b, a % b);
    }
    return a;
}
```

```java
int mcd(int a, int b) {
    while (b != 0) {
        int resto = a % b;
        a = b;
        b = resto;
    }
    return a;
}

void main() {
    int a = 84, b = 36;
    System.out.println("mcd " + mcd(a, b));
    System.out.println("mcm " + a / mcd(a, b) * b);
}
```

```rust
fn mcd(mut a: u64, mut b: u64) -> u64 {
    while b != 0 {
        (a, b) = (b, a % b);
    }
    a
}

fn main() {
    let (a, b) = (84, 36);
    println!("mcd {}", mcd(a, b));
    println!("mcm {}", a / mcd(a, b) * b);
}
```

```go
package main

import "fmt"

func mcd(a, b int) int {
	for b != 0 {
		a, b = b, a%b
	}
	return a
}

func main() {
	a, b := 84, 36
	fmt.Println("mcd", mcd(a, b))
	fmt.Println("mcm", a/mcd(a, b)*b)
}
```

```uscita
mcd 12
mcm 252
```

## Controllare se un numero è primo {#numero-primo}
tipo: algoritmo
cosa: Prova a dividere il numero per 2 e per i dispari fino alla sua radice quadrata: se nessuno divide, è primo.
tempo: O(√n)
spazio: O(1)
cerca: prime number primalità divisione di prova trial division radice quadrata divisori
livello: base
vedi: algoritmi.numero-crivello, algoritmi.numero-fattorizzazione

Ci si ferma a `√n` perché ogni divisore più grande ha un compagno più piccolo. Per numeri enormi si usano test probabilistici come Miller-Rabin.

### Passi

1. Se `n` è minore di 2, non è primo.
2. Se `n` è pari, è primo solo se vale 2.
3. Prova i divisori dispari `d` da 3 finché `d * d` non supera `n`.
4. Se un `d` divide `n`, non è primo.
5. Se nessun divisore funziona, è primo.

```js
function primo(n) {
  if (n < 2) return false
  if (n % 2 === 0) return n === 2
  for (let d = 3; d * d <= n; d += 2) {
    if (n % d === 0) return false
  }
  return true
}

for (const n of [1, 2, 91, 97, 7919]) console.log(n, primo(n) ? 'si' : 'no')
```

```python
def primo(n):
    if n < 2:
        return False
    if n % 2 == 0:
        return n == 2
    d = 3
    while d * d <= n:
        if n % d == 0:
            return False
        d += 2
    return True


for n in [1, 2, 91, 97, 7919]:
    print(n, 'si' if primo(n) else 'no')
```

```c
#include <stdbool.h>
#include <stdio.h>

static bool primo(long long n) {
    if (n < 2) return false;
    if (n % 2 == 0) return n == 2;
    for (long long d = 3; d * d <= n; d += 2) {
        if (n % d == 0) return false;
    }
    return true;
}

int main(void) {
    long long prove[] = {1, 2, 91, 97, 7919};
    for (int i = 0; i < 5; i++) printf("%lld %s\n", prove[i], primo(prove[i]) ? "si" : "no");
    return 0;
}
```

```uscita
1 no
2 si
91 no
97 si
7919 si
```

## Trovare i primi con il crivello di Eratostene {#numero-crivello}
tipo: algoritmo
cosa: Parte da una tabella di numeri tutti candidati primi e, per ogni primo trovato, cancella i suoi multipli: ciò che resta sono i primi fino a `n`.
tempo: O(n log log n)
spazio: O(n)
cerca: sieve eratosthenes eratostene primi fino a n multipli tabella cancellare lista primi
livello: medio
vedi: algoritmi.numero-primo, algoritmi.numero-fattorizzazione

Il ciclo interno parte da `i * i` perché i multipli più piccoli sono già stati cancellati da primi minori.

### Passi

1. Crea una tabella di `n + 1` valori «primo», con 0 e 1 segnati come non primi.
2. Per ogni `i` da 2 finché `i * i` non supera `n`, salta se `i` è già cancellato.
3. Altrimenti segna come non primi i multipli di `i`, da `i * i` fino a `n`.
4. I numeri ancora segnati come primi sono il risultato.

```js
function crivello(n) {
  const primo = new Array(n + 1).fill(true)
  primo[0] = primo[1] = false
  for (let i = 2; i * i <= n; i++) {
    if (!primo[i]) continue
    for (let j = i * i; j <= n; j += i) primo[j] = false
  }
  return primo.flatMap((e, i) => (e ? [i] : []))
}

const primi = crivello(50)
console.log(primi.join(' '))
console.log(`${primi.length} primi`)
```

```python
def crivello(n):
    primo = [True] * (n + 1)
    primo[0] = primo[1] = False
    for i in range(2, int(n ** 0.5) + 1):
        if primo[i]:
            for j in range(i * i, n + 1, i):
                primo[j] = False
    return [i for i, e in enumerate(primo) if e]


primi = crivello(50)
print(*primi)
print(f'{len(primi)} primi')
```

```c
#include <stdbool.h>
#include <stdio.h>

#define N 50

int main(void) {
    bool primo[N + 1];
    int quanti = 0;
    for (int i = 0; i <= N; i++) primo[i] = i >= 2;
    for (int i = 2; i * i <= N; i++) {
        if (!primo[i]) continue;
        for (int j = i * i; j <= N; j += i) primo[j] = false;
    }
    for (int i = 2; i <= N; i++) {
        if (!primo[i]) continue;
        printf("%s%d", quanti ? " " : "", i);
        quanti++;
    }
    printf("\n%d primi\n", quanti);
    return 0;
}
```

```cpp
#include <iostream>
#include <vector>

int main() {
    const int n = 50;
    std::vector<bool> primo(n + 1, true);
    primo[0] = primo[1] = false;
    for (int i = 2; i * i <= n; i++) {
        if (!primo[i]) continue;
        for (int j = i * i; j <= n; j += i) primo[j] = false;
    }
    int quanti = 0;
    for (int i = 2; i <= n; i++) {
        if (!primo[i]) continue;
        std::cout << (quanti ? " " : "") << i;
        quanti++;
    }
    std::cout << '\n' << quanti << " primi\n";
}
```

```csharp
const int n = 50;
var primo = new bool[n + 1];
Array.Fill(primo, true);
primo[0] = primo[1] = false;
for (var i = 2; i * i <= n; i++)
{
    if (!primo[i]) continue;
    for (var j = i * i; j <= n; j += i) primo[j] = false;
}
var primi = Enumerable.Range(0, n + 1).Where(i => primo[i]).ToList();
Console.WriteLine(string.Join(' ', primi));
Console.WriteLine($"{primi.Count} primi");
```

```java
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

void main() {
    int n = 50;
    boolean[] primo = new boolean[n + 1];
    Arrays.fill(primo, true);
    primo[0] = primo[1] = false;
    for (int i = 2; i * i <= n; i++) {
        if (!primo[i]) continue;
        for (int j = i * i; j <= n; j += i) primo[j] = false;
    }
    List<Integer> primi = new ArrayList<>();
    for (int i = 2; i <= n; i++) {
        if (primo[i]) primi.add(i);
    }
    System.out.println(primi.stream().map(String::valueOf).collect(Collectors.joining(" ")));
    System.out.println(primi.size() + " primi");
}
```

```rust
fn main() {
    let n = 50;
    let mut primo = vec![true; n + 1];
    primo[0] = false;
    primo[1] = false;
    let mut i = 2;
    while i * i <= n {
        if primo[i] {
            for j in (i * i..=n).step_by(i) {
                primo[j] = false;
            }
        }
        i += 1;
    }
    let primi: Vec<String> = (2..=n).filter(|&i| primo[i]).map(|i| i.to_string()).collect();
    println!("{}", primi.join(" "));
    println!("{} primi", primi.len());
}
```

```go
package main

import (
	"fmt"
	"strings"
)

func main() {
	const n = 50
	primo := make([]bool, n+1)
	for i := 2; i <= n; i++ {
		primo[i] = true
	}
	for i := 2; i*i <= n; i++ {
		if !primo[i] {
			continue
		}
		for j := i * i; j <= n; j += i {
			primo[j] = false
		}
	}
	var primi []string
	for i := 2; i <= n; i++ {
		if primo[i] {
			primi = append(primi, fmt.Sprint(i))
		}
	}
	fmt.Println(strings.Join(primi, " "))
	fmt.Println(len(primi), "primi")
}
```

```uscita
2 3 5 7 11 13 17 19 23 29 31 37 41 43 47
15 primi
```

## Scomporre un numero in fattori primi {#numero-fattorizzazione}
tipo: algoritmo
cosa: Divide il numero per 2, poi 3, poi 4 e così via finché si può; ogni divisore trovato è un fattore primo. Se resta un numero maggiore di 1, anche quello è primo.
tempo: O(√n)
spazio: O(log n)
cerca: prime factorization fattori primi scomposizione divisori fattorizzare intero
livello: medio
vedi: algoritmi.numero-primo, algoritmi.numero-crivello

I divisori composti (4, 6, 8…) non compaiono mai: i loro fattori primi sono già stati tolti prima.

### Passi

1. Parti dal divisore `d = 2`.
2. Finché `d * d` non supera `n`, dividi `n` per `d` fin quando `d` lo divide, registrando `d` ogni volta.
3. Passa a `d + 1`.
4. Se alla fine `n` è maggiore di 1, è un fattore primo: registralo.

```js
function fattori(n) {
  const risultato = []
  for (let d = 2; d * d <= n; d++) {
    while (n % d === 0) {
      risultato.push(d)
      n /= d
    }
  }
  if (n > 1) risultato.push(n)
  return risultato
}

console.log(fattori(360).join(' '))
console.log(fattori(97).join(' '))
```

```python
def fattori(n):
    risultato = []
    d = 2
    while d * d <= n:
        while n % d == 0:
            risultato.append(d)
            n //= d
        d += 1
    if n > 1:
        risultato.append(n)
    return risultato


print(*fattori(360))
print(*fattori(97))
```

```c
#include <stdio.h>

static void fattori(long long n) {
    int primo = 1;
    for (long long d = 2; d * d <= n; d++) {
        while (n % d == 0) {
            printf("%s%lld", primo ? "" : " ", d);
            primo = 0;
            n /= d;
        }
    }
    if (n > 1) printf("%s%lld", primo ? "" : " ", n);
    printf("\n");
}

int main(void) {
    fattori(360);
    fattori(97);
    return 0;
}
```

```uscita
2 2 2 3 3 5
97
```

## Calcolare una potenza con l’esponenziazione veloce {#numero-potenza-veloce}
tipo: algoritmo
cosa: Calcola `base^esponente` con poche moltiplicazioni: a ogni passo l’esponente si dimezza e la base si eleva al quadrato.
tempo: O(log e)
spazio: O(1)
cerca: fast power exponentiation by squaring elevamento a potenza quadrati ripetuti esponente
livello: medio
vedi: algoritmi.numero-potenza-modulare, algoritmi.ricorsione-potenza

Con e l’esponente: al posto di e moltiplicazioni ne servono circa log₂ e. Attenzione: la base elevata al quadrato può uscire dai limiti prima della fine.

### Passi

1. Parti con il risultato uguale a 1.
2. Finché l’esponente è maggiore di zero, guarda se è dispari.
3. Se lo è, moltiplica il risultato per la base.
4. Eleva la base al quadrato e dimezza l’esponente (divisione intera).
5. Alla fine il risultato è la potenza.

```js
function potenza(base, esponente) {
  let risultato = 1
  while (esponente > 0) {
    if (esponente % 2 === 1) risultato *= base
    base *= base
    esponente = Math.floor(esponente / 2)
  }
  return risultato
}

console.log(potenza(3, 13))
console.log(potenza(2, 30))
```

```python
def potenza(base, esponente):
    risultato = 1
    while esponente > 0:
        if esponente % 2 == 1:
            risultato *= base
        base *= base
        esponente //= 2
    return risultato


print(potenza(3, 13))
print(potenza(2, 30))
```

```c
#include <stdio.h>

static long long potenza(long long base, int esponente) {
    long long risultato = 1;
    while (esponente > 0) {
        if (esponente % 2 == 1) risultato *= base;
        base *= base;
        esponente /= 2;
    }
    return risultato;
}

int main(void) {
    printf("%lld\n%lld\n", potenza(3, 13), potenza(2, 30));
    return 0;
}
```

```uscita
1594323
1073741824
```

## Calcolare una potenza modulo m {#numero-potenza-modulare}
tipo: algoritmo
cosa: Come l’esponenziazione veloce, ma dopo ogni moltiplicazione si prende il resto della divisione per `m`: i numeri restano piccoli anche con esponenti enormi.
tempo: O(log e)
spazio: O(1)
cerca: modular exponentiation pow mod potenza modulo crittografia rsa resto esponente grande
livello: avanzato
vedi: algoritmi.numero-potenza-veloce, algoritmi.numero-mcd-esteso

Il modulo deve stare in 32 bit perché il prodotto di due residui entri in 64 bit. In JavaScript i `number` perdono precisione oltre 2⁵³, quindi qui si usa `BigInt`.

### Passi

1. Parti con il risultato 1 e porta la base al resto modulo `m`.
2. Finché l’esponente è maggiore di zero, se è dispari moltiplica il risultato per la base e riduci modulo `m`.
3. Eleva la base al quadrato e riducila modulo `m`.
4. Dimezza l’esponente.
5. Alla fine il risultato è `base^esponente mod m`.

```js
function potenzaMod(base, esponente, modulo) {
  let risultato = 1n
  base %= modulo
  while (esponente > 0n) {
    if (esponente & 1n) risultato = (risultato * base) % modulo
    base = (base * base) % modulo
    esponente >>= 1n
  }
  return risultato
}

console.log(String(potenzaMod(4n, 13n, 497n)))
console.log(String(potenzaMod(2n, 1000n, 1000000007n)))
```

```python
def potenza_mod(base, esponente, modulo):
    risultato = 1
    base %= modulo
    while esponente > 0:
        if esponente & 1:
            risultato = risultato * base % modulo
        base = base * base % modulo
        esponente >>= 1
    return risultato


print(potenza_mod(4, 13, 497))
print(potenza_mod(2, 1000, 1_000_000_007))
```

```c
#include <stdio.h>

typedef unsigned long long u64;

static u64 potenza_mod(u64 base, u64 esponente, u64 modulo) {
    u64 risultato = 1;
    base %= modulo;
    while (esponente > 0) {
        if (esponente & 1) risultato = risultato * base % modulo;
        base = base * base % modulo;
        esponente >>= 1;
    }
    return risultato;
}

int main(void) {
    printf("%llu\n", potenza_mod(4, 13, 497));
    printf("%llu\n", potenza_mod(2, 1000, 1000000007));
    return 0;
}
```

```cpp
#include <cstdint>
#include <iostream>

std::uint64_t potenzaMod(std::uint64_t base, std::uint64_t esponente, std::uint64_t modulo) {
    std::uint64_t risultato = 1;
    base %= modulo;
    while (esponente > 0) {
        if (esponente & 1) risultato = risultato * base % modulo;
        base = base * base % modulo;
        esponente >>= 1;
    }
    return risultato;
}

int main() {
    std::cout << potenzaMod(4, 13, 497) << '\n';
    std::cout << potenzaMod(2, 1000, 1'000'000'007) << '\n';
}
```

```csharp
Console.WriteLine(PotenzaMod(4, 13, 497));
Console.WriteLine(PotenzaMod(2, 1000, 1_000_000_007));

ulong PotenzaMod(ulong baseNumero, ulong esponente, ulong modulo)
{
    ulong risultato = 1;
    baseNumero %= modulo;
    while (esponente > 0)
    {
        if ((esponente & 1) == 1) risultato = risultato * baseNumero % modulo;
        baseNumero = baseNumero * baseNumero % modulo;
        esponente >>= 1;
    }
    return risultato;
}
```

```java
long potenzaMod(long base, long esponente, long modulo) {
    long risultato = 1;
    base %= modulo;
    while (esponente > 0) {
        if ((esponente & 1) == 1) risultato = risultato * base % modulo;
        base = base * base % modulo;
        esponente >>= 1;
    }
    return risultato;
}

void main() {
    System.out.println(potenzaMod(4, 13, 497));
    System.out.println(potenzaMod(2, 1000, 1_000_000_007));
}
```

```rust
fn potenza_mod(mut base: u64, mut esponente: u64, modulo: u64) -> u64 {
    let mut risultato = 1;
    base %= modulo;
    while esponente > 0 {
        if esponente & 1 == 1 {
            risultato = risultato * base % modulo;
        }
        base = base * base % modulo;
        esponente >>= 1;
    }
    risultato
}

fn main() {
    println!("{}", potenza_mod(4, 13, 497));
    println!("{}", potenza_mod(2, 1000, 1_000_000_007));
}
```

```go
package main

import "fmt"

func potenzaMod(base, esponente, modulo uint64) uint64 {
	risultato := uint64(1)
	base %= modulo
	for esponente > 0 {
		if esponente&1 == 1 {
			risultato = risultato * base % modulo
		}
		base = base * base % modulo
		esponente >>= 1
	}
	return risultato
}

func main() {
	fmt.Println(potenzaMod(4, 13, 497))
	fmt.Println(potenzaMod(2, 1000, 1_000_000_007))
}
```

```uscita
445
688423210
```

## Convertire un numero in un’altra base {#numero-in-base}
tipo: algoritmo
cosa: Divide ripetutamente per la base: i resti, letti dall’ultimo al primo, sono le cifre del numero nella nuova base.
tempo: O(log n)
spazio: O(log n)
cerca: base conversion binario ottale esadecimale decimale cifre resti toString radix
livello: base
vedi: algoritmi.numero-da-base

Le librerie hanno già la funzione (`toString(2)`, `bin()`, `format`): serve scriverla a mano per capire come funziona o per basi particolari.

### Passi

1. Prepara la stringa delle cifre `0123456789ABCDEF`.
2. Calcola il resto del numero diviso la base: è l’ultima cifra.
3. Metti la cifra davanti al testo già costruito.
4. Dividi il numero per la base (divisione intera).
5. Ripeti finché il numero arriva a zero.

```js
const cifre = '0123456789ABCDEF'

function inBase(numero, base) {
  let testo = ''
  do {
    testo = cifre[numero % base] + testo
    numero = Math.floor(numero / base)
  } while (numero > 0)
  return testo
}

for (const base of [2, 8, 16]) console.log(inBase(255, base))
```

```python
CIFRE = '0123456789ABCDEF'


def in_base(numero, base):
    testo = ''
    while True:
        numero, resto = divmod(numero, base)
        testo = CIFRE[resto] + testo
        if numero == 0:
            return testo


for base in [2, 8, 16]:
    print(in_base(255, base))
```

```c
#include <stdio.h>

static void in_base(unsigned numero, unsigned base) {
    char testo[40];
    int i = 39;
    testo[i] = '\0';
    do {
        testo[--i] = "0123456789ABCDEF"[numero % base];
        numero /= base;
    } while (numero > 0);
    puts(testo + i);
}

int main(void) {
    in_base(255, 2);
    in_base(255, 8);
    in_base(255, 16);
    return 0;
}
```

```uscita
11111111
377
FF
```

## Convertire un testo in numero da una base {#numero-da-base}
tipo: algoritmo
cosa: Legge le cifre da sinistra a destra: a ogni cifra moltiplica il totale per la base e aggiunge il valore della cifra (schema di Horner).
tempo: O(n)
spazio: O(1)
cerca: parse base parseInt radix horner binario esadecimale da testo a intero
livello: base
vedi: algoritmi.numero-in-base

Nelle basi oltre la 10 le cifre sono le lettere: A vale 10, B vale 11 e così via fino a Z che vale 35.

### Passi

1. Parti con il totale a zero.
2. Per ogni cifra del testo, da sinistra a destra, trova il suo valore (0-9, poi A-Z).
3. Moltiplica il totale per la base.
4. Somma il valore della cifra.
5. Alla fine il totale è il numero in base dieci.

```js
const cifre = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'

function daBase(testo, base) {
  let totale = 0
  for (const c of testo.toUpperCase()) totale = totale * base + cifre.indexOf(c)
  return totale
}

console.log(daBase('1010', 2))
console.log(daBase('777', 8))
console.log(daBase('FF', 16))
console.log(daBase('zz', 36))
```

```python
CIFRE = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'


def da_base(testo, base):
    totale = 0
    for c in testo.upper():
        totale = totale * base + CIFRE.index(c)
    return totale


print(da_base('1010', 2))
print(da_base('777', 8))
print(da_base('FF', 16))
print(da_base('zz', 36))
```

```c
#include <ctype.h>
#include <stdio.h>

static long long da_base(const char *testo, int base) {
    long long totale = 0;
    for (; *testo; testo++) {
        int c = toupper((unsigned char)*testo);
        totale = totale * base + (isdigit(c) ? c - '0' : c - 'A' + 10);
    }
    return totale;
}

int main(void) {
    printf("%lld\n", da_base("1010", 2));
    printf("%lld\n", da_base("777", 8));
    printf("%lld\n", da_base("FF", 16));
    printf("%lld\n", da_base("zz", 36));
    return 0;
}
```

```uscita
10
511
255
1295
```

## Calcolare un numero di Fibonacci molto grande {#numero-fibonacci-grandi}
tipo: algoritmo
cosa: Somma di continuo gli ultimi due numeri della serie in un ciclo; con interi a precisione arbitraria (`BigInt`, `int` di Python) il risultato resta esatto, qualunque sia n.
tempo: O(n)
spazio: O(1)
cerca: fibonacci bigint big integer numeri grandi overflow 64 bit precisione arbitraria
livello: medio
vedi: algoritmi.ricorsione-fibonacci-iterativo, algoritmi.dinamica-fibonacci

Con i `number` di JavaScript F(78) è l’ultimo valore esatto: da F(79) si supera 2⁵³ e il risultato si arrotonda. Un intero a 64 bit arriva a F(92) con segno e a F(93) senza segno.

### Passi

1. Parti dalla coppia `(0, 1)`.
2. Ripeti `n` volte: sostituisci la coppia `(a, b)` con `(b, a + b)`.
3. Alla fine `a` è il numero di Fibonacci di posizione `n`.

```js
function fibonacci(n) {
  let a = 0n
  let b = 1n
  for (let i = 0; i < n; i++) [a, b] = [b, a + b]
  return a
}

console.log(String(fibonacci(90)))
```

```python
def fibonacci(n):
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a


print(fibonacci(90))
```

```c
#include <stdio.h>

int main(void) {
    unsigned long long a = 0, b = 1;
    for (int i = 0; i < 90; i++) {
        unsigned long long successivo = a + b;
        a = b;
        b = successivo;
    }
    printf("%llu\n", a);
    return 0;
}
```

```uscita
2880067194370816120
```

## Sommare le cifre di un numero {#numero-somma-cifre}
tipo: algoritmo
cosa: Prende l’ultima cifra con `n % 10`, la somma e toglie la cifra con la divisione intera per 10, finché il numero arriva a zero.
tempo: O(log n)
spazio: O(1)
cerca: digit sum somma delle cifre decimali resto divisione per 10 divisibilità
livello: base
vedi: algoritmi.ricorsione-somma-cifre

### Passi

1. Parti con la somma a zero.
2. Finché il numero è maggiore di zero, calcola `n % 10`: è l’ultima cifra.
3. Aggiungila alla somma.
4. Dividi `n` per 10 con divisione intera.
5. Alla fine restituisci la somma.

```js
function sommaCifre(n) {
  let somma = 0
  while (n > 0) {
    somma += n % 10
    n = Math.floor(n / 10)
  }
  return somma
}

console.log(sommaCifre(98765))
console.log(sommaCifre(2 ** 15))
```

```python
def somma_cifre(n):
    somma = 0
    while n > 0:
        somma += n % 10
        n //= 10
    return somma


print(somma_cifre(98765))
print(somma_cifre(2 ** 15))
```

```c
#include <stdio.h>

static int somma_cifre(long long n) {
    int somma = 0;
    while (n > 0) {
        somma += (int)(n % 10);
        n /= 10;
    }
    return somma;
}

int main(void) {
    printf("%d\n%d\n", somma_cifre(98765), somma_cifre(32768));
    return 0;
}
```

```uscita
35
26
```

## Trovare i numeri perfetti {#numero-perfetti}
tipo: algoritmo
cosa: Un numero è perfetto se è uguale alla somma dei suoi divisori propri (6 = 1 + 2 + 3). Per ogni numero somma i divisori in coppia, arrivando solo fino alla radice quadrata.
tempo: O(n √n)
spazio: O(1)
cerca: perfect numbers numeri perfetti divisori propri 6 28 496 somma divisori
livello: medio
vedi: algoritmi.numero-fattorizzazione, algoritmi.numero-primo

Se `d` divide `n`, lo divide anche `n / d`: per questo si guardano solo i `d` fino a `√n`. Attenzione ai quadrati perfetti, dove `d` e `n / d` coincidono e si sommano una volta sola.

### Passi

1. Per ogni numero `n` da 2 al limite, parti con somma 1 (l’1 divide sempre).
2. Per ogni `d` da 2 finché `d * d` non supera `n`, controlla se `d` divide `n`.
3. Se sì, aggiungi `d` e, se è diverso, anche `n / d`.
4. Se la somma è uguale a `n`, il numero è perfetto.

```js
function sommaDivisori(n) {
  let somma = 1
  for (let d = 2; d * d <= n; d++) {
    if (n % d !== 0) continue
    somma += d
    if (d !== n / d) somma += n / d
  }
  return somma
}

const perfetti = []
for (let n = 2; n < 10000; n++) {
  if (sommaDivisori(n) === n) perfetti.push(n)
}
console.log(perfetti.join(' '))
```

```python
def somma_divisori(n):
    somma = 1
    d = 2
    while d * d <= n:
        if n % d == 0:
            somma += d
            if d != n // d:
                somma += n // d
        d += 1
    return somma


perfetti = [n for n in range(2, 10000) if somma_divisori(n) == n]
print(*perfetti)
```

```c
#include <stdio.h>

static int somma_divisori(int n) {
    int somma = 1;
    for (int d = 2; d * d <= n; d++) {
        if (n % d != 0) continue;
        somma += d;
        if (d != n / d) somma += n / d;
    }
    return somma;
}

int main(void) {
    int primo = 1;
    for (int n = 2; n < 10000; n++) {
        if (somma_divisori(n) != n) continue;
        printf("%s%d", primo ? "" : " ", n);
        primo = 0;
    }
    printf("\n");
    return 0;
}
```

```uscita
6 28 496 8128
```

## Arrotondare alla metà verso il pari (bancario) {#numero-arrotondamento-bancario}
tipo: algoritmo
cosa: Quando il decimale è esattamente 0,5 arrotonda al numero pari più vicino; così gli errori si compensano invece di spingere sempre verso l’alto.
tempo: O(1)
spazio: O(1)
cerca: bankers rounding round half to even arrotondamento bancario pari metà statistica
livello: medio

Le librerie non sono d’accordo: `Math.round(2.5)` in JavaScript dà 3 e `Math.round(-2.5)` dà -2 (la metà va verso l’alto), `round(2.5)` in Python dà 2. Se il risultato conta, scrivi la regola in modo esplicito come qui.

### Passi

1. Calcola il pavimento `f` del numero e il suo decimale `x - f`.
2. Se il decimale è minore di 0,5, il risultato è `f`.
3. Se è maggiore di 0,5, il risultato è `f + 1`.
4. Se vale esattamente 0,5, scegli tra `f` e `f + 1` quello pari.

```js
function arrotondaPari(x) {
  const sotto = Math.floor(x)
  const resto = x - sotto
  if (resto < 0.5) return sotto
  if (resto > 0.5) return sotto + 1
  return sotto % 2 === 0 ? sotto : sotto + 1
}

const valori = [0.5, 1.5, 2.5, 3.5, -2.5]
console.log('bancario', ...valori.map(arrotondaPari))
console.log('classico', ...valori.map((x) => Math.floor(x + 0.5)))
```

```python
import math


def arrotonda_pari(x):
    sotto = math.floor(x)
    resto = x - sotto
    if resto < 0.5:
        return sotto
    if resto > 0.5:
        return sotto + 1
    return sotto if sotto % 2 == 0 else sotto + 1


valori = [0.5, 1.5, 2.5, 3.5, -2.5]
print('bancario', *(arrotonda_pari(x) for x in valori))
print('classico', *(math.floor(x + 0.5) for x in valori))
```

```c
#include <math.h>
#include <stdio.h>

static long long arrotonda_pari(double x) {
    long long sotto = (long long)floor(x);
    double resto = x - (double)sotto;
    if (resto < 0.5) return sotto;
    if (resto > 0.5) return sotto + 1;
    return sotto % 2 == 0 ? sotto : sotto + 1;
}

int main(void) {
    double valori[] = {0.5, 1.5, 2.5, 3.5, -2.5};
    printf("bancario");
    for (int i = 0; i < 5; i++) printf(" %lld", arrotonda_pari(valori[i]));
    printf("\nclassico");
    for (int i = 0; i < 5; i++) printf(" %lld", (long long)floor(valori[i] + 0.5));
    printf("\n");
    return 0;
}
```

```uscita
bancario 0 2 2 4 -2
classico 1 2 3 4 -2
```

## Calcolare la radice quadrata intera {#numero-radice-intera}
tipo: algoritmo
cosa: Con il metodo di Newton parte da una stima alta e la migliora con `(x + n / x) / 2` finché smette di scendere: il risultato è la parte intera della radice.
tempo: O(log n)
spazio: O(1)
cerca: integer square root isqrt newton radice quadrata intera sqrt approssimazione
livello: avanzato
vedi: algoritmi.ricerca-radice-intera

Evita gli errori di arrotondamento di `Math.sqrt` sui numeri grandi. In Python esiste `math.isqrt`.

### Passi

1. Se `n` è minore di 2, la radice è `n` stesso.
2. Parti da una stima `x = n`.
3. Calcola la nuova stima `y = (x + n / x) / 2` con divisione intera.
4. Finché `y` è minore di `x`, ripeti prendendo `y` come nuova stima.
5. Quando la stima smette di scendere, `x` è la radice intera.

```js
function radiceIntera(n) {
  if (n < 2) return n
  let x = n
  let y = Math.floor((x + Math.floor(n / x)) / 2)
  while (y < x) {
    x = y
    y = Math.floor((x + Math.floor(n / x)) / 2)
  }
  return x
}

for (const n of [99, 1000000, 2147483647]) console.log(radiceIntera(n))
```

```python
def radice_intera(n):
    if n < 2:
        return n
    x = n
    y = (x + n // x) // 2
    while y < x:
        x = y
        y = (x + n // x) // 2
    return x


for n in [99, 1000000, 2147483647]:
    print(radice_intera(n))
```

```c
#include <stdio.h>

static long long radice_intera(long long n) {
    if (n < 2) return n;
    long long x = n, y = (x + n / x) / 2;
    while (y < x) {
        x = y;
        y = (x + n / x) / 2;
    }
    return x;
}

int main(void) {
    long long prove[] = {99, 1000000, 2147483647};
    for (int i = 0; i < 3; i++) printf("%lld\n", radice_intera(prove[i]));
    return 0;
}
```

```uscita
9
1000
46340
```

## Trovare l’inverso modulare con Euclide esteso {#numero-mcd-esteso}
tipo: algoritmo
cosa: L’algoritmo di Euclide esteso trova, oltre al MCD, i coefficienti di Bézout; il coefficiente di `a` è l’inverso di `a` modulo `m` quando MCD(a, m) vale 1.
tempo: O(log m)
spazio: O(1)
cerca: extended euclid inverso modulare modular inverse bezout rsa chiave privata
livello: avanzato
vedi: algoritmi.numero-mcd-mcm, algoritmi.numero-potenza-modulare

L’inverso esiste solo se `a` ed `m` sono coprimi. Il coefficiente può uscire negativo: riportalo in `[0, m)` con `((x % m) + m) % m`.

### Passi

1. Tieni due coppie di valori: i resti `(r0, r1) = (a, m)` e i coefficienti `(s0, s1) = (1, 0)`.
2. Finché `r1` non è zero, calcola il quoziente `q = r0 / r1`.
3. Aggiorna `(r0, r1)` con `(r1, r0 - q·r1)`.
4. Aggiorna `(s0, s1)` con `(s1, s0 - q·s1)` nello stesso modo.
5. Se alla fine `r0` vale 1, l’inverso è `s0` riportato modulo `m`.

```js
function inverso(a, m) {
  let [r0, r1] = [a, m]
  let [s0, s1] = [1, 0]
  while (r1 !== 0) {
    const q = Math.floor(r0 / r1)
    ;[r0, r1] = [r1, r0 - q * r1]
    ;[s0, s1] = [s1, s0 - q * s1]
  }
  return r0 === 1 ? ((s0 % m) + m) % m : null
}

console.log(inverso(3, 11))
console.log(inverso(17, 3120))
```

```python
def inverso(a, m):
    r0, r1 = a, m
    s0, s1 = 1, 0
    while r1 != 0:
        q = r0 // r1
        r0, r1 = r1, r0 - q * r1
        s0, s1 = s1, s0 - q * s1
    return s0 % m if r0 == 1 else None


print(inverso(3, 11))
print(inverso(17, 3120))
```

```c
#include <stdio.h>

static long long inverso(long long a, long long m) {
    long long r0 = a, r1 = m, s0 = 1, s1 = 0;
    while (r1 != 0) {
        long long q = r0 / r1, t = r0 - q * r1;
        r0 = r1;
        r1 = t;
        t = s0 - q * s1;
        s0 = s1;
        s1 = t;
    }
    return r0 == 1 ? ((s0 % m) + m) % m : -1;
}

int main(void) {
    printf("%lld\n%lld\n", inverso(3, 11), inverso(17, 3120));
    return 0;
}
```

```uscita
4
2753
```
