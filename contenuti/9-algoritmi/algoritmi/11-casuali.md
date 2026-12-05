---
argomento: casuali
titolo: Numeri casuali e campionamento
intro: Mescolare, estrarre e simulare. Tutti gli esempi usano un generatore con seme scritto a mano, così il risultato è lo stesso in ogni linguaggio e a ogni esecuzione.
---

## Generare numeri pseudocasuali con un seme {#casuale-generatore-seme}
tipo: algoritmo
cosa: Un generatore congruenziale lineare calcola il numero seguente dal precedente con una formula fissa: lo stesso seme dà sempre la stessa sequenza, utile per test e simulazioni ripetibili.
tempo: O(1) per numero
spazio: O(1)
cerca: lcg seed random pseudocasuale generatore congruenziale lineare prng sequenza ripetibile dado
livello: medio
vedi: algoritmi.casuale-intervallo-equo, algoritmi.casuale-fisher-yates

Qui `stato = stato × 1664525 + 1013904223` modulo 2³². I bit alti sono migliori dei bassi: per questo si usa `stato >> 16` e non `stato`. Non va usato per password o sicurezza.

### Passi

1. Scegli il seme e mettilo nello stato.
2. A ogni richiesta calcola il nuovo stato con la formula, modulo 2³².
3. Prendi i 16 bit alti dello stato: `stato >> 16`.
4. Per un intero tra 0 e `n - 1` calcola il resto di quel valore diviso `n`.

```js
let stato = 42

function successivo() {
  stato = (stato * 1664525 + 1013904223) % 4294967296
  return stato
}

function intero(n) {
  return Math.floor(successivo() / 65536) % n
}

const dadi = Array.from({ length: 5 }, () => intero(6) + 1)
console.log(dadi.join(' '))
```

```python
stato = 42


def successivo():
    global stato
    stato = (stato * 1664525 + 1013904223) % 2**32
    return stato


def intero(n):
    return (successivo() >> 16) % n


print(*(intero(6) + 1 for _ in range(5)))
```

```c
#include <stdint.h>
#include <stdio.h>

static uint32_t stato = 42;

static uint32_t intero(uint32_t n) {
    stato = stato * 1664525u + 1013904223u;
    return (stato >> 16) % n;
}

int main(void) {
    for (int i = 0; i < 5; i++) printf("%s%u", i ? " " : "", intero(6) + 1);
    printf("\n");
    return 0;
}
```

```uscita
2 4 3 6 2
```

## Mescolare un elenco con Fisher-Yates {#casuale-fisher-yates}
tipo: algoritmo
cosa: Scorre l’elenco dalla fine e scambia ogni elemento con uno scelto a caso tra quelli che lo precedono (lui compreso): ogni ordine ha la stessa probabilità.
tempo: O(n)
spazio: O(1)
cerca: shuffle fisher yates knuth mescolare rimescolare random permutazione casuale carte
livello: medio
vedi: algoritmi.casuale-campione, algoritmi.casuale-generatore-seme

Ordinare con un confronto casuale (`sort(() => Math.random() - 0.5)`) sembra più breve ma dà risultati distorti. Qui il generatore ha il seme 42, quindi il risultato non cambia.

### Passi

1. Parti dall’ultimo indice `i` e scendi fino a 1.
2. Scegli un indice `j` a caso tra 0 e `i`, estremi inclusi.
3. Scambia l’elemento in posizione `i` con quello in posizione `j`.
4. Alla fine l’elenco è mescolato sul posto.

```js
let stato = 42

function intero(n) {
  stato = (stato * 1664525 + 1013904223) % 4294967296
  return Math.floor(stato / 65536) % n
}

function mescola(elenco) {
  for (let i = elenco.length - 1; i > 0; i--) {
    const j = intero(i + 1)
    ;[elenco[i], elenco[j]] = [elenco[j], elenco[i]]
  }
  return elenco
}

console.log(mescola([1, 2, 3, 4, 5, 6, 7, 8]).join(' '))
```

```python
stato = 42


def intero(n):
    global stato
    stato = (stato * 1664525 + 1013904223) % 2**32
    return (stato >> 16) % n


def mescola(elenco):
    for i in range(len(elenco) - 1, 0, -1):
        j = intero(i + 1)
        elenco[i], elenco[j] = elenco[j], elenco[i]
    return elenco


print(*mescola([1, 2, 3, 4, 5, 6, 7, 8]))
```

```c
#include <stdint.h>
#include <stdio.h>

static uint32_t stato = 42;

static uint32_t intero(uint32_t n) {
    stato = stato * 1664525u + 1013904223u;
    return (stato >> 16) % n;
}

int main(void) {
    int elenco[] = {1, 2, 3, 4, 5, 6, 7, 8};
    int n = 8;
    for (int i = n - 1; i > 0; i--) {
        int j = (int)intero((uint32_t)i + 1);
        int temporaneo = elenco[i];
        elenco[i] = elenco[j];
        elenco[j] = temporaneo;
    }
    for (int i = 0; i < n; i++) printf("%s%d", i ? " " : "", elenco[i]);
    printf("\n");
    return 0;
}
```

```cpp
#include <cstdint>
#include <iostream>
#include <utility>
#include <vector>

std::uint32_t stato = 42;

std::uint32_t intero(std::uint32_t n) {
    stato = stato * 1664525u + 1013904223u;
    return (stato >> 16) % n;
}

int main() {
    std::vector<int> elenco{1, 2, 3, 4, 5, 6, 7, 8};
    for (std::size_t i = elenco.size() - 1; i > 0; i--) {
        std::size_t j = intero(static_cast<std::uint32_t>(i) + 1);
        std::swap(elenco[i], elenco[j]);
    }
    for (std::size_t i = 0; i < elenco.size(); i++) std::cout << (i ? " " : "") << elenco[i];
    std::cout << '\n';
}
```

```csharp
uint stato = 42;
var elenco = new[] { 1, 2, 3, 4, 5, 6, 7, 8 };
for (var i = elenco.Length - 1; i > 0; i--)
{
    var j = (int)Intero((uint)i + 1);
    (elenco[i], elenco[j]) = (elenco[j], elenco[i]);
}
Console.WriteLine(string.Join(' ', elenco));

uint Intero(uint n)
{
    stato = unchecked(stato * 1664525u + 1013904223u);
    return (stato >> 16) % n;
}
```

```java
import java.util.Arrays;
import java.util.stream.Collectors;

int stato = 42;

int intero(int n) {
    stato = stato * 1664525 + 1013904223;
    return (stato >>> 16) % n;
}

void main() {
    int[] elenco = {1, 2, 3, 4, 5, 6, 7, 8};
    for (int i = elenco.length - 1; i > 0; i--) {
        int j = intero(i + 1);
        int temporaneo = elenco[i];
        elenco[i] = elenco[j];
        elenco[j] = temporaneo;
    }
    System.out.println(Arrays.stream(elenco).mapToObj(String::valueOf).collect(Collectors.joining(" ")));
}
```

```rust
struct Generatore {
    stato: u32,
}

impl Generatore {
    fn intero(&mut self, n: u32) -> u32 {
        self.stato = self.stato.wrapping_mul(1664525).wrapping_add(1013904223);
        (self.stato >> 16) % n
    }
}

fn main() {
    let mut generatore = Generatore { stato: 42 };
    let mut elenco = [1, 2, 3, 4, 5, 6, 7, 8];
    for i in (1..elenco.len()).rev() {
        let j = generatore.intero(i as u32 + 1) as usize;
        elenco.swap(i, j);
    }
    let testo: Vec<String> = elenco.iter().map(|n| n.to_string()).collect();
    println!("{}", testo.join(" "));
}
```

```go
package main

import "fmt"

var stato uint32 = 42

func intero(n uint32) uint32 {
	stato = stato*1664525 + 1013904223
	return (stato >> 16) % n
}

func main() {
	elenco := []int{1, 2, 3, 4, 5, 6, 7, 8}
	for i := len(elenco) - 1; i > 0; i-- {
		j := intero(uint32(i) + 1)
		elenco[i], elenco[j] = elenco[j], elenco[i]
	}
	for i, n := range elenco {
		if i > 0 {
			fmt.Print(" ")
		}
		fmt.Print(n)
	}
	fmt.Println()
}
```

```uscita
5 6 8 4 7 3 1 2
```

## Estrarre k elementi a caso senza ripetizioni {#casuale-campione}
tipo: algoritmo
cosa: Esegue solo i primi `k` passi di un Fisher-Yates in avanti: a ogni passo scambia l’elemento con uno scelto tra i rimanenti; i primi `k` sono il campione.
tempo: O(n)
spazio: O(n)
cerca: random sample campione estrazione senza ripetizione lotto tombola sorteggio k elementi
livello: medio
vedi: algoritmi.casuale-fisher-yates, algoritmi.casuale-serbatoio

In Python esiste già `random.sample`. Se `k` è molto più piccolo di `n` e la copia dell’elenco pesa, conviene un altro metodo (insieme degli indici già usciti).

### Passi

1. Parti dall’elenco completo.
2. Per `i` da 0 a `k - 1`, scegli `j` a caso tra `i` e la fine dell’elenco.
3. Scambia gli elementi in posizione `i` e `j`.
4. I primi `k` elementi dell’elenco sono il campione.

```js
let stato = 42

function intero(n) {
  stato = (stato * 1664525 + 1013904223) % 4294967296
  return Math.floor(stato / 65536) % n
}

function campione(elenco, k) {
  const copia = [...elenco]
  for (let i = 0; i < k; i++) {
    const j = i + intero(copia.length - i)
    ;[copia[i], copia[j]] = [copia[j], copia[i]]
  }
  return copia.slice(0, k)
}

console.log(campione([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 3).join(' '))
```

```python
stato = 42


def intero(n):
    global stato
    stato = (stato * 1664525 + 1013904223) % 2**32
    return (stato >> 16) % n


def campione(elenco, k):
    copia = list(elenco)
    for i in range(k):
        j = i + intero(len(copia) - i)
        copia[i], copia[j] = copia[j], copia[i]
    return copia[:k]


print(*campione(range(1, 11), 3))
```

```c
#include <stdint.h>
#include <stdio.h>

static uint32_t stato = 42;

static uint32_t intero(uint32_t n) {
    stato = stato * 1664525u + 1013904223u;
    return (stato >> 16) % n;
}

int main(void) {
    int elenco[] = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10};
    int n = 10, k = 3;
    for (int i = 0; i < k; i++) {
        int j = i + (int)intero((uint32_t)(n - i));
        int temporaneo = elenco[i];
        elenco[i] = elenco[j];
        elenco[j] = temporaneo;
    }
    for (int i = 0; i < k; i++) printf("%s%d", i ? " " : "", elenco[i]);
    printf("\n");
    return 0;
}
```

```uscita
8 1 3
```

## Campionare da un flusso con il serbatoio {#casuale-serbatoio}
tipo: algoritmo
cosa: Mantiene un serbatoio di `k` elementi: il nuovo elemento numero `i` entra con probabilità `k / i` al posto di uno a caso. Serve quando non conosci la lunghezza del flusso.
tempo: O(n)
spazio: O(k)
cerca: reservoir sampling serbatoio flusso stream campione uniforme righe file grandi algoritmo r
livello: avanzato
vedi: algoritmi.casuale-campione

Ogni elemento del flusso finisce nel campione con la stessa probabilità `k / n`, anche se non sai in anticipo quanti saranno. Per questo si usa su file enormi o dati letti una volta sola.

### Passi

1. Metti nel serbatoio i primi `k` elementi del flusso.
2. Per l’elemento in posizione `i` (da 0), con `i` almeno `k`, scegli `j` a caso tra 0 e `i`.
3. Se `j` è minore di `k`, sostituisci l’elemento `j` del serbatoio con quello nuovo.
4. Alla fine il serbatoio è il campione.

```js
let stato = 42

function intero(n) {
  stato = (stato * 1664525 + 1013904223) % 4294967296
  return Math.floor(stato / 65536) % n
}

const k = 3
const serbatoio = []
for (let x = 1; x <= 20; x++) {
  const i = x - 1
  if (i < k) {
    serbatoio.push(x)
  } else {
    const j = intero(i + 1)
    if (j < k) serbatoio[j] = x
  }
}
console.log(serbatoio.join(' '))
```

```python
stato = 42


def intero(n):
    global stato
    stato = (stato * 1664525 + 1013904223) % 2**32
    return (stato >> 16) % n


k = 3
serbatoio = []
for x in range(1, 21):
    i = x - 1
    if i < k:
        serbatoio.append(x)
    else:
        j = intero(i + 1)
        if j < k:
            serbatoio[j] = x
print(*serbatoio)
```

```c
#include <stdint.h>
#include <stdio.h>

static uint32_t stato = 42;

static uint32_t intero(uint32_t n) {
    stato = stato * 1664525u + 1013904223u;
    return (stato >> 16) % n;
}

int main(void) {
    enum { K = 3 };
    int serbatoio[K];
    for (int x = 1; x <= 20; x++) {
        int i = x - 1;
        if (i < K) {
            serbatoio[i] = x;
        } else {
            int j = (int)intero((uint32_t)i + 1);
            if (j < K) serbatoio[j] = x;
        }
    }
    for (int i = 0; i < K; i++) printf("%s%d", i ? " " : "", serbatoio[i]);
    printf("\n");
    return 0;
}
```

```uscita
19 15 13
```

## Estrarre un elemento con probabilità diverse {#casuale-estrazione-pesata}
tipo: algoritmo
cosa: Estrae un numero tra 0 e la somma dei pesi e lo confronta con i pesi cumulati: ogni elemento esce con probabilità proporzionale al suo peso.
tempo: O(n) per estrazione
spazio: O(1)
cerca: weighted random pesi probabilità roulette estrazione pesata distribuzione scelta ponderata
livello: medio
vedi: algoritmi.casuale-intervallo-equo, algoritmi.ricerca-lower-bound

Con pesi 1, 3 e 6 su 10, A esce circa una volta su dieci, B tre e C sei. Con molte estrazioni sullo stesso elenco conviene precalcolare le somme cumulate e cercarle in modo binario.

### Passi

1. Somma i pesi per ottenere il totale.
2. Estrai un intero `x` tra 0 e `totale - 1`.
3. Per ogni elemento, se `x` è minore del suo peso, scegli quell’elemento.
4. Altrimenti sottrai il peso da `x` e passa all’elemento seguente.

```js
let stato = 42

function intero(n) {
  stato = (stato * 1664525 + 1013904223) % 4294967296
  return Math.floor(stato / 65536) % n
}

const nomi = ['A', 'B', 'C']
const pesi = [1, 3, 6]
const totale = pesi.reduce((a, b) => a + b)
const uscite = [0, 0, 0]
for (let prova = 0; prova < 10000; prova++) {
  let x = intero(totale)
  let i = 0
  while (x >= pesi[i]) {
    x -= pesi[i]
    i++
  }
  uscite[i]++
}
console.log(nomi.map((nome, i) => `${nome}=${uscite[i]}`).join(' '))
```

```python
stato = 42


def intero(n):
    global stato
    stato = (stato * 1664525 + 1013904223) % 2**32
    return (stato >> 16) % n


nomi = ['A', 'B', 'C']
pesi = [1, 3, 6]
totale = sum(pesi)
uscite = [0, 0, 0]
for _ in range(10000):
    x = intero(totale)
    i = 0
    while x >= pesi[i]:
        x -= pesi[i]
        i += 1
    uscite[i] += 1
print(*(f'{nome}={n}' for nome, n in zip(nomi, uscite)))
```

```c
#include <stdint.h>
#include <stdio.h>

static uint32_t stato = 42;

static uint32_t intero(uint32_t n) {
    stato = stato * 1664525u + 1013904223u;
    return (stato >> 16) % n;
}

int main(void) {
    const char nomi[] = "ABC";
    const int pesi[] = {1, 3, 6};
    int totale = 10, uscite[3] = {0};
    for (int prova = 0; prova < 10000; prova++) {
        int x = (int)intero((uint32_t)totale), i = 0;
        while (x >= pesi[i]) {
            x -= pesi[i];
            i++;
        }
        uscite[i]++;
    }
    for (int i = 0; i < 3; i++) printf("%s%c=%d", i ? " " : "", nomi[i], uscite[i]);
    printf("\n");
    return 0;
}
```

```uscita
A=1019 B=2927 C=6054
```

## Stimare pi greco con il metodo Monte Carlo {#casuale-montecarlo-pi}
tipo: algoritmo
cosa: Lancia punti a caso in un quadrato e conta quanti cadono nel quarto di cerchio inscritto: il rapporto tra i punti dentro e il totale vale circa π/4.
tempo: O(n)
spazio: O(1)
cerca: monte carlo pi greco stima simulazione punti cerchio quadrato approssimazione probabilità
livello: medio

L’errore cala come 1/√n: per guadagnare una cifra decimale servono cento volte più punti. Le coordinate sono intere da 0 a 65535 e il cerchio ha raggio 65536, così il confronto non usa decimali.

### Passi

1. Inizia con il contatore dei punti dentro a zero.
2. Per ogni punto estrai due coordinate `x` e `y` tra 0 e 65535.
3. Se `x² + y²` è minore di 65536², il punto è dentro il cerchio: aumenta il contatore.
4. Dopo `n` punti, π vale circa `4 × dentro / n`.

```js
let stato = 42

function coordinata() {
  stato = (stato * 1664525 + 1013904223) % 4294967296
  return Math.floor(stato / 65536)
}

const n = 100000
let dentro = 0
for (let i = 0; i < n; i++) {
  const x = coordinata()
  const y = coordinata()
  if (x * x + y * y < 65536 * 65536) dentro++
}
console.log(`${dentro} punti dentro`)
console.log(`pi ~ ${(4 * dentro / n).toFixed(3)}`)
```

```python
stato = 42


def coordinata():
    global stato
    stato = (stato * 1664525 + 1013904223) % 2**32
    return stato >> 16


n = 100000
dentro = 0
for _ in range(n):
    x = coordinata()
    y = coordinata()
    if x * x + y * y < 65536 * 65536:
        dentro += 1
print(f'{dentro} punti dentro')
print(f'pi ~ {4 * dentro / n:.3f}')
```

```c
#include <stdint.h>
#include <stdio.h>

static uint32_t stato = 42;

static uint64_t coordinata(void) {
    stato = stato * 1664525u + 1013904223u;
    return stato >> 16;
}

int main(void) {
    const int n = 100000;
    int dentro = 0;
    for (int i = 0; i < n; i++) {
        uint64_t x = coordinata();
        uint64_t y = coordinata();
        if (x * x + y * y < 65536ull * 65536ull) dentro++;
    }
    printf("%d punti dentro\n", dentro);
    printf("pi ~ %.3f\n", 4.0 * dentro / n);
    return 0;
}
```

```uscita
78752 punti dentro
pi ~ 3.150
```

## Evitare la distorsione del resto nei sorteggi {#casuale-intervallo-equo}
tipo: algoritmo
cosa: Con `% n` i valori piccoli escono un po’ più spesso se `n` non divide il numero di valori possibili; scartando i valori oltre l’ultimo multiplo di `n` l’estrazione torna uniforme.
tempo: O(1) in media
spazio: O(1)
cerca: modulo bias rejection sampling scarto distorsione resto uniforme intervallo casuale
livello: avanzato
vedi: algoritmi.casuale-generatore-seme

Il codice conta quante volte ogni resto compare su tutti i 65536 valori a 16 bit: nella pratica si estrae un valore e, se è sopra il limite, se ne estrae un altro.

### Passi

1. I valori possibili sono 65536 (16 bit) e `n` è il numero di esiti.
2. Calcola il limite: 65536 meno il resto di 65536 diviso `n`.
3. Estrai un valore a caso; se è maggiore o uguale al limite, scartalo ed estrai di nuovo.
4. Altrimenti restituisci il resto del valore diviso `n`: ogni esito ha lo stesso numero di valori.

```js
const n = 6
const limite = 65536 - (65536 % n)
const semplice = new Array(n).fill(0)
const equo = new Array(n).fill(0)
for (let v = 0; v < 65536; v++) {
  semplice[v % n]++
  if (v < limite) equo[v % n]++
}
console.log('resto semplice:', semplice.join(' '))
console.log('con scarto:', equo.join(' '))
```

```python
n = 6
limite = 65536 - 65536 % n
semplice = [0] * n
equo = [0] * n
for v in range(65536):
    semplice[v % n] += 1
    if v < limite:
        equo[v % n] += 1
print('resto semplice:', *semplice)
print('con scarto:', *equo)
```

```c
#include <stdio.h>

int main(void) {
    enum { N = 6 };
    int limite = 65536 - 65536 % N, semplice[N] = {0}, equo[N] = {0};
    for (int v = 0; v < 65536; v++) {
        semplice[v % N]++;
        if (v < limite) equo[v % N]++;
    }
    printf("resto semplice:");
    for (int i = 0; i < N; i++) printf(" %d", semplice[i]);
    printf("\ncon scarto:");
    for (int i = 0; i < N; i++) printf(" %d", equo[i]);
    printf("\n");
    return 0;
}
```

```uscita
resto semplice: 10923 10923 10923 10923 10922 10922
con scarto: 10922 10922 10922 10922 10922 10922
```
