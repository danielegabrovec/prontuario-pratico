---
argomento: bit
titolo: Operazioni sui bit
intro: AND, OR, XOR, spostamenti e maschere: contare, controllare e cambiare i singoli bit di un intero.
---

## Usare AND, OR, XOR e NOT sui bit {#bit-operatori-logici}
tipo: algoritmo
cosa: Gli operatori `&`, `|`, `^` e `~` lavorano su ogni bit separatamente: 1 se entrambi sono 1 (AND), almeno uno (OR), uno solo (XOR); NOT inverte tutti i bit.
tempo: O(1)
spazio: O(1)
cerca: bitwise and or xor not operatori bit a bit complemento tabella verità
livello: base
vedi: algoritmi.bit-spostamenti, algoritmi.bit-accendi-spegni-inverti

`~` inverte anche i bit a sinistra, che in un intero con segno diventano un numero negativo: con `& 0xFF` si tiene solo un byte.

### Passi

1. Scrivi i due numeri in binario: 12 è `1100` e 10 è `1010`.
2. AND: ogni bit è 1 solo dove lo sono entrambi (`1000`, cioè 8).
3. OR: ogni bit è 1 dove lo è almeno uno (`1110`, cioè 14).
4. XOR: ogni bit è 1 dove i due bit sono diversi (`0110`, cioè 6).
5. NOT: inverte ogni bit; con `& 0xFF` il risultato su un byte è 243.

```js
const a = 12 // 1100
const b = 10 // 1010
console.log('and', a & b)
console.log('or', a | b)
console.log('xor', a ^ b)
console.log('not', ~a & 0xff)
```

```python
a = 12  # 1100
b = 10  # 1010
print('and', a & b)
print('or', a | b)
print('xor', a ^ b)
print('not', ~a & 0xFF)
```

```c
#include <stdio.h>

int main(void) {
    int a = 12, b = 10;
    printf("and %d\n", a & b);
    printf("or %d\n", a | b);
    printf("xor %d\n", a ^ b);
    printf("not %d\n", ~a & 0xFF);
    return 0;
}
```

```uscita
and 8
or 14
xor 6
not 243
```

## Spostare i bit a sinistra e a destra {#bit-spostamenti}
tipo: algoritmo
cosa: `x << k` sposta i bit di `k` posti a sinistra, cioè moltiplica per 2ᵏ; `x >> k` li sposta a destra, cioè divide per 2ᵏ scartando il resto. Serve anche a estrarre un gruppo di bit.
tempo: O(1)
spazio: O(1)
cerca: shift left right spostamento moltiplicare dividere potenze di due estrarre byte
livello: base
vedi: algoritmi.bit-operatori-logici, algoritmi.bit-leggi-bit

Con numeri negativi lo spostamento a destra può riempire con il segno o con zeri a seconda del linguaggio: usa numeri senza segno quando conta.

### Passi

1. `3 << 4` sposta `11` di quattro posti: diventa `110000`, cioè 3 × 16 = 48.
2. `200 >> 3` toglie gli ultimi tre bit: equivale a 200 diviso 8, cioè 25.
3. Per estrarre il byte alto di `0xABCD`, spostalo a destra di 8 posti.
4. Poi azzera il resto con `& 0xFF`: ottieni `0xAB`, cioè 171.

```js
console.log(3 << 4)
console.log(200 >> 3)
console.log((0xabcd >> 8) & 0xff)
```

```python
print(3 << 4)
print(200 >> 3)
print((0xABCD >> 8) & 0xFF)
```

```c
#include <stdio.h>

int main(void) {
    printf("%d\n", 3 << 4);
    printf("%d\n", 200 >> 3);
    printf("%d\n", (0xABCD >> 8) & 0xFF);
    return 0;
}
```

```uscita
48
25
171
```

## Leggere il valore di un bit {#bit-leggi-bit}
tipo: algoritmo
cosa: Sposta il bit che ti interessa in ultima posizione con `n >> k` e azzera tutti gli altri con `& 1`: il risultato è 0 o 1.
tempo: O(1)
spazio: O(1)
cerca: test bit leggere bit controllare posizione maschera shift and bit impostato
livello: base
vedi: algoritmi.bit-accendi-spegni-inverti, algoritmi.bit-spostamenti

I bit si contano da destra, partendo da 0: il bit 0 è quello delle unità.

### Passi

1. Scegli la posizione `k` del bit, contando da destra a partire da 0.
2. Sposta `n` a destra di `k` posti: il bit scelto arriva in ultima posizione.
3. Applica `& 1`: restano solo l’ultimo bit e il risultato è 0 o 1.

```js
const n = 45 // 101101
const bit = []
for (let k = 0; k < 6; k++) bit.push((n >> k) & 1)
console.log(bit.join(' '))
```

```python
n = 45  # 101101
print(*((n >> k) & 1 for k in range(6)))
```

```c
#include <stdio.h>

int main(void) {
    int n = 45; /* 101101 */
    for (int k = 0; k < 6; k++) printf("%s%d", k ? " " : "", (n >> k) & 1);
    printf("\n");
    return 0;
}
```

```uscita
1 0 1 1 0 1
```

## Accendere, spegnere e invertire un bit {#bit-accendi-spegni-inverti}
tipo: algoritmo
cosa: Con la maschera `1 << k` si accende un bit con OR, si spegne con AND della maschera invertita e si inverte con XOR; gli altri bit non cambiano.
tempo: O(1)
spazio: O(1)
cerca: set clear toggle bit accendere spegnere invertire maschera flag bitmask
livello: base
vedi: algoritmi.bit-leggi-bit, algoritmi.bit-permessi-flag

### Passi

1. Costruisci la maschera con un solo bit a 1: `1 << k`.
2. Per accendere il bit: `n | maschera`.
3. Per spegnerlo: `n & ~maschera`.
4. Per invertirlo: `n ^ maschera`.

```js
const n = 10 // 1010
console.log('accendi', n | (1 << 0))
console.log('spegni', n & ~(1 << 1))
console.log('inverti', n ^ (1 << 3))
```

```python
n = 10  # 1010
print('accendi', n | (1 << 0))
print('spegni', n & ~(1 << 1))
print('inverti', n ^ (1 << 3))
```

```c
#include <stdio.h>

int main(void) {
    int n = 10; /* 1010 */
    printf("accendi %d\n", n | (1 << 0));
    printf("spegni %d\n", n & ~(1 << 1));
    printf("inverti %d\n", n ^ (1 << 3));
    return 0;
}
```

```uscita
accendi 11
spegni 8
inverti 2
```

## Contare i bit a 1 di un numero {#bit-conta-uni}
tipo: algoritmo
cosa: `n & (n - 1)` spegne l’ultimo bit a 1 di `n`: ripetendo l’operazione finché `n` non diventa zero, il numero di giri è il numero di bit a 1.
tempo: O(k), k = bit a 1
spazio: O(1)
cerca: popcount population count hamming weight kernighan bit set contare uni bitCount
livello: medio
vedi: algoritmi.bit-ultimo-uno, algoritmi.bit-potenza-di-due

Quasi tutti i linguaggi hanno la funzione già pronta: `Integer.bitCount`, `std::popcount`, `u32::count_ones`, `bits.OnesCount`, `BitOperations.PopCount`, `int.bit_count()`.

### Passi

1. Parti con il contatore a zero.
2. Finché `n` è diverso da zero, calcola `n & (n - 1)`: toglie il bit a 1 più a destra.
3. Aumenta il contatore.
4. Quando `n` è zero, il contatore è il numero di bit a 1.

```js
function contaUni(n) {
  let conta = 0
  while (n !== 0) {
    n &= n - 1
    conta++
  }
  return conta
}

console.log([0, 45, 255, 1023, 65536].map(contaUni).join(' '))
```

```python
def conta_uni(n):
    conta = 0
    while n != 0:
        n &= n - 1
        conta += 1
    return conta


print(*(conta_uni(n) for n in [0, 45, 255, 1023, 65536]))
```

```c
#include <stdio.h>

static int conta_uni(unsigned n) {
    int conta = 0;
    while (n != 0) {
        n &= n - 1;
        conta++;
    }
    return conta;
}

int main(void) {
    unsigned prove[] = {0, 45, 255, 1023, 65536};
    for (int i = 0; i < 5; i++) printf("%s%d", i ? " " : "", conta_uni(prove[i]));
    printf("\n");
    return 0;
}
```

```cpp
#include <iostream>

int contaUni(unsigned n) {
    int conta = 0;
    while (n != 0) {
        n &= n - 1;
        conta++;
    }
    return conta;
}

int main() {
    const unsigned prove[] = {0, 45, 255, 1023, 65536};
    for (int i = 0; i < 5; i++) std::cout << (i ? " " : "") << contaUni(prove[i]);
    std::cout << '\n';
}
```

```csharp
Console.WriteLine(string.Join(' ', new[] { 0, 45, 255, 1023, 65536 }.Select(ContaUni)));

int ContaUni(int n)
{
    var conta = 0;
    while (n != 0)
    {
        n &= n - 1;
        conta++;
    }
    return conta;
}
```

```java
import java.util.Arrays;
import java.util.stream.Collectors;

int contaUni(int n) {
    int conta = 0;
    while (n != 0) {
        n &= n - 1;
        conta++;
    }
    return conta;
}

void main() {
    int[] prove = {0, 45, 255, 1023, 65536};
    System.out.println(Arrays.stream(prove).map(this::contaUni).mapToObj(String::valueOf).collect(Collectors.joining(" ")));
}
```

```rust
fn conta_uni(mut n: u32) -> u32 {
    let mut conta = 0;
    while n != 0 {
        n &= n - 1;
        conta += 1;
    }
    conta
}

fn main() {
    let conteggi: Vec<String> = [0, 45, 255, 1023, 65536]
        .iter()
        .map(|&n| conta_uni(n).to_string())
        .collect();
    println!("{}", conteggi.join(" "));
}
```

```go
package main

import "fmt"

func contaUni(n uint32) int {
	conta := 0
	for n != 0 {
		n &= n - 1
		conta++
	}
	return conta
}

func main() {
	for i, n := range []uint32{0, 45, 255, 1023, 65536} {
		if i > 0 {
			fmt.Print(" ")
		}
		fmt.Print(contaUni(n))
	}
	fmt.Println()
}
```

```uscita
0 4 8 10 1
```

## Controllare se un numero è una potenza di 2 {#bit-potenza-di-due}
tipo: algoritmo
cosa: Una potenza di 2 ha un solo bit a 1: quindi `n & (n - 1)` vale zero. Serve anche controllare che `n` sia maggiore di zero.
tempo: O(1)
spazio: O(1)
cerca: power of two potenza di due un solo bit allineamento buffer
livello: base
vedi: algoritmi.bit-conta-uni, algoritmi.bit-ultimo-uno

### Passi

1. Escludi zero e i negativi: una potenza di 2 è maggiore di zero.
2. Calcola `n & (n - 1)`: spegne l’unico bit a 1 di una potenza di 2.
3. Se il risultato è zero, `n` è una potenza di 2.

```js
function potenzaDiDue(n) {
  return n > 0 && (n & (n - 1)) === 0
}

for (const n of [1, 6, 64, 100, 1024]) console.log(n, potenzaDiDue(n) ? 'si' : 'no')
```

```python
def potenza_di_due(n):
    return n > 0 and n & (n - 1) == 0


for n in [1, 6, 64, 100, 1024]:
    print(n, 'si' if potenza_di_due(n) else 'no')
```

```c
#include <stdbool.h>
#include <stdio.h>

static bool potenza_di_due(unsigned n) {
    return n > 0 && (n & (n - 1)) == 0;
}

int main(void) {
    unsigned prove[] = {1, 6, 64, 100, 1024};
    for (int i = 0; i < 5; i++) printf("%u %s\n", prove[i], potenza_di_due(prove[i]) ? "si" : "no");
    return 0;
}
```

```uscita
1 si
6 no
64 si
100 no
1024 si
```

## Trovare l’elemento senza coppia con lo XOR {#bit-xor-elemento-unico}
tipo: algoritmo
cosa: Lo XOR di un numero con se stesso dà zero e con zero lo lascia invariato: facendo lo XOR di tutti gli elementi, le coppie si annullano e resta quello che compare una volta sola.
tempo: O(n)
spazio: O(1)
cerca: single number xor elemento unico coppie duplicati dispari singolo senza compagno
livello: medio
vedi: algoritmi.bit-operatori-logici

Vale quando ogni altro valore compare esattamente due volte. Lo XOR è commutativo, quindi l’ordine degli elementi non importa.

### Passi

1. Parti con il risultato uguale a zero.
2. Per ogni elemento dell’elenco, calcola lo XOR con il risultato.
3. I numeri che compaiono due volte si annullano a vicenda.
4. Alla fine il risultato è il numero che compare una volta sola.

```js
const numeri = [7, 3, 5, 3, 5, 9, 7]
let unico = 0
for (const n of numeri) unico ^= n
console.log(unico)
```

```python
from functools import reduce
from operator import xor

numeri = [7, 3, 5, 3, 5, 9, 7]
print(reduce(xor, numeri, 0))
```

```c
#include <stdio.h>

int main(void) {
    int numeri[] = {7, 3, 5, 3, 5, 9, 7};
    int unico = 0;
    for (int i = 0; i < 7; i++) unico ^= numeri[i];
    printf("%d\n", unico);
    return 0;
}
```

```uscita
9
```

## Elencare i sottoinsiemi con le maschere di bit {#bit-maschere-sottoinsiemi}
tipo: algoritmo
cosa: Ogni numero da 0 a 2ⁿ − 1 è una maschera: se il bit `i` è acceso, l’elemento `i` fa parte del sottoinsieme. Un solo ciclo li enumera tutti, senza ricorsione.
tempo: O(n · 2ⁿ)
spazio: O(n)
cerca: bitmask subsets power set maschera sottoinsiemi enumerare combinazioni insieme delle parti
livello: medio
vedi: algoritmi.backtracking-sottoinsiemi, algoritmi.bit-leggi-bit

Va bene fino a circa 20-25 elementi, oltre cui i sottoinsiemi sono troppi. La maschera può anche rappresentare l’insieme dentro una programmazione dinamica.

### Passi

1. Con `n` elementi, fai variare la maschera da 0 a `(1 << n) - 1`.
2. Per ogni maschera guarda ogni posizione `i` da 0 a `n - 1`.
3. Se `(maschera >> i) & 1` vale 1, includi l’elemento `i`.
4. Il sottoinsieme ottenuto è quello della maschera.

```js
const elementi = ['a', 'b', 'c']
for (let maschera = 0; maschera < 1 << elementi.length; maschera++) {
  const scelti = elementi.filter((_, i) => (maschera >> i) & 1)
  console.log(`{${scelti.join(' ')}}`)
}
```

```python
elementi = ['a', 'b', 'c']
for maschera in range(1 << len(elementi)):
    scelti = [e for i, e in enumerate(elementi) if (maschera >> i) & 1]
    print('{' + ' '.join(scelti) + '}')
```

```c
#include <stdio.h>

int main(void) {
    const char elementi[] = "abc";
    for (int maschera = 0; maschera < (1 << 3); maschera++) {
        int primo = 1;
        printf("{");
        for (int i = 0; i < 3; i++) {
            if ((maschera >> i) & 1) {
                printf("%s%c", primo ? "" : " ", elementi[i]);
                primo = 0;
            }
        }
        printf("}\n");
    }
    return 0;
}
```

```uscita
{}
{a}
{b}
{a b}
{c}
{a c}
{b c}
{a b c}
```

## Gestire i permessi come flag in un solo intero {#bit-permessi-flag}
tipo: algoritmo
cosa: Ogni permesso è una potenza di 2 (leggi 1, scrivi 2, esegui 4): un solo intero li contiene tutti; si aggiungono con OR, si tolgono con AND e `~`, si controllano con AND.
tempo: O(1)
spazio: O(1)
cerca: flags permessi permissions enum bitmask opzioni chmod rwx combinare opzioni
livello: medio
vedi: algoritmi.bit-accendi-spegni-inverti

È lo stesso schema dei permessi dei file Unix (rwx) e delle opzioni combinabili di molte librerie. Con le potenze di 2 le combinazioni non si confondono mai: 3 è sempre leggi più scrivi.

### Passi

1. Dai a ogni permesso un valore diverso che è una potenza di 2.
2. Combina più permessi con OR: `LEGGI | SCRIVI`.
3. Controlla un permesso con AND: `permessi & SCRIVI` è diverso da zero se c’è.
4. Aggiungi un permesso con OR e togline uno con `& ~PERMESSO`.

```js
const LEGGI = 1
const SCRIVI = 2
const ESEGUI = 4

let permessi = LEGGI | SCRIVI
console.log('permessi:', permessi)
console.log('scrittura:', permessi & SCRIVI ? 'si' : 'no')
permessi = (permessi | ESEGUI) & ~SCRIVI
console.log('permessi:', permessi)
console.log('scrittura:', permessi & SCRIVI ? 'si' : 'no')
```

```python
LEGGI = 1
SCRIVI = 2
ESEGUI = 4

permessi = LEGGI | SCRIVI
print('permessi:', permessi)
print('scrittura:', 'si' if permessi & SCRIVI else 'no')
permessi = (permessi | ESEGUI) & ~SCRIVI
print('permessi:', permessi)
print('scrittura:', 'si' if permessi & SCRIVI else 'no')
```

```c
#include <stdio.h>

enum { LEGGI = 1, SCRIVI = 2, ESEGUI = 4 };

int main(void) {
    int permessi = LEGGI | SCRIVI;
    printf("permessi: %d\n", permessi);
    printf("scrittura: %s\n", permessi & SCRIVI ? "si" : "no");
    permessi = (permessi | ESEGUI) & ~SCRIVI;
    printf("permessi: %d\n", permessi);
    printf("scrittura: %s\n", permessi & SCRIVI ? "si" : "no");
    return 0;
}
```

```uscita
permessi: 3
scrittura: si
permessi: 5
scrittura: no
```

## Isolare o togliere l’ultimo bit a 1 {#bit-ultimo-uno}
tipo: algoritmo
cosa: `n & -n` lascia acceso solo il bit a 1 più a destra; `n & (n - 1)` lo spegne. Sono due trucchi di base per alberi di Fenwick e per scorrere i bit di una maschera.
tempo: O(1)
spazio: O(1)
cerca: lowbit lsb ultimo bit acceso isolare complemento a due fenwick
livello: avanzato
vedi: algoritmi.bit-conta-uni, algoritmi.bit-potenza-di-due

Funziona grazie al complemento a due: `-n` inverte tutti i bit sopra l’ultimo 1 e lascia invariato quel bit e gli zeri a destra.

### Passi

1. Scrivi `n` in binario: 40 è `101000`.
2. `-n` ha gli stessi bit dell’ultimo 1 e dei suoi zeri, e i bit invertiti sopra.
3. `n & -n` lascia solo l’ultimo 1: `001000`, cioè 8.
4. `n & (n - 1)` lo toglie: `100000`, cioè 32.

```js
const n = 40 // 101000
console.log('isolato', n & -n)
console.log('azzerato', n & (n - 1))
```

```python
n = 40  # 101000
print('isolato', n & -n)
print('azzerato', n & (n - 1))
```

```c
#include <stdio.h>

int main(void) {
    int n = 40; /* 101000 */
    printf("isolato %d\n", n & -n);
    printf("azzerato %d\n", n & (n - 1));
    return 0;
}
```

```uscita
isolato 8
azzerato 32
```
