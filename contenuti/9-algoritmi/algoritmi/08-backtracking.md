---
argomento: backtracking
titolo: Backtracking
intro: Si costruisce la soluzione un pezzo alla volta e, quando una scelta non porta da nessuna parte, la si annulla e se ne prova un’altra.
---

## Generare tutte le permutazioni {#backtracking-permutazioni}
tipo: algoritmo
cosa: Costruisce ogni ordinamento possibile di un elenco scegliendo un elemento non ancora usato a ogni posizione, poi lo toglie e prova il successivo.
tempo: O(n · n!)
spazio: O(n)
cerca: permutations ordinamenti anagrammi tutte le combinazioni ricorsione scegli esplora annulla
livello: medio
vedi: algoritmi.ricorsione-permutazioni, algoritmi.backtracking-combinazioni

Con n elementi le permutazioni sono n!: già con 10 elementi sono più di tre milioni.

### Passi

1. Tieni la sequenza corrente e un segno «usato» per ogni elemento.
2. Se la sequenza ha la lunghezza dell’elenco, è una permutazione: registrala.
3. Altrimenti passa in rassegna gli elementi non usati.
4. Segna l’elemento come usato, aggiungilo alla sequenza e ripeti dal passo 2.
5. Al ritorno toglilo dalla sequenza e rimettilo tra i non usati.

```js
function permutazioni(elementi) {
  const risultato = []
  const corrente = []
  const usati = new Array(elementi.length).fill(false)
  function scegli() {
    if (corrente.length === elementi.length) {
      risultato.push([...corrente])
      return
    }
    for (let i = 0; i < elementi.length; i++) {
      if (usati[i]) continue
      usati[i] = true
      corrente.push(elementi[i])
      scegli()
      corrente.pop()
      usati[i] = false
    }
  }
  scegli()
  return risultato
}

for (const p of permutazioni([1, 2, 3])) console.log(p.join(' '))
```

```python
def permutazioni(elementi):
    risultato = []
    corrente = []
    usati = [False] * len(elementi)

    def scegli():
        if len(corrente) == len(elementi):
            risultato.append(corrente.copy())
            return
        for i, elemento in enumerate(elementi):
            if usati[i]:
                continue
            usati[i] = True
            corrente.append(elemento)
            scegli()
            corrente.pop()
            usati[i] = False

    scegli()
    return risultato


for p in permutazioni([1, 2, 3]):
    print(*p)
```

```c
#include <stdbool.h>
#include <stdio.h>

#define N 3

static int elementi[N] = {1, 2, 3};
static int corrente[N];
static bool usati[N];

static void scegli(int livello) {
    if (livello == N) {
        for (int i = 0; i < N; i++) printf("%s%d", i ? " " : "", corrente[i]);
        printf("\n");
        return;
    }
    for (int i = 0; i < N; i++) {
        if (usati[i]) continue;
        usati[i] = true;
        corrente[livello] = elementi[i];
        scegli(livello + 1);
        usati[i] = false;
    }
}

int main(void) {
    scegli(0);
    return 0;
}
```

```cpp
#include <iostream>
#include <vector>

void scegli(const std::vector<int>& elementi, std::vector<int>& corrente, std::vector<bool>& usati) {
    if (corrente.size() == elementi.size()) {
        for (std::size_t i = 0; i < corrente.size(); i++) std::cout << (i ? " " : "") << corrente[i];
        std::cout << '\n';
        return;
    }
    for (std::size_t i = 0; i < elementi.size(); i++) {
        if (usati[i]) continue;
        usati[i] = true;
        corrente.push_back(elementi[i]);
        scegli(elementi, corrente, usati);
        corrente.pop_back();
        usati[i] = false;
    }
}

int main() {
    std::vector<int> elementi{1, 2, 3}, corrente;
    std::vector<bool> usati(elementi.size());
    scegli(elementi, corrente, usati);
}
```

```csharp
var elementi = new[] { 1, 2, 3 };
var corrente = new List<int>();
var usati = new bool[elementi.Length];
Scegli();

void Scegli()
{
    if (corrente.Count == elementi.Length)
    {
        Console.WriteLine(string.Join(' ', corrente));
        return;
    }
    for (var i = 0; i < elementi.Length; i++)
    {
        if (usati[i]) continue;
        usati[i] = true;
        corrente.Add(elementi[i]);
        Scegli();
        corrente.RemoveAt(corrente.Count - 1);
        usati[i] = false;
    }
}
```

```java
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

void scegli(int[] elementi, List<Integer> corrente, boolean[] usati) {
    if (corrente.size() == elementi.length) {
        System.out.println(corrente.stream().map(String::valueOf).collect(Collectors.joining(" ")));
        return;
    }
    for (int i = 0; i < elementi.length; i++) {
        if (usati[i]) continue;
        usati[i] = true;
        corrente.add(elementi[i]);
        scegli(elementi, corrente, usati);
        corrente.removeLast();
        usati[i] = false;
    }
}

void main() {
    int[] elementi = {1, 2, 3};
    scegli(elementi, new ArrayList<>(), new boolean[elementi.length]);
}
```

```rust
fn scegli(elementi: &[i32], corrente: &mut Vec<i32>, usati: &mut [bool]) {
    if corrente.len() == elementi.len() {
        let testo: Vec<String> = corrente.iter().map(|n| n.to_string()).collect();
        println!("{}", testo.join(" "));
        return;
    }
    for i in 0..elementi.len() {
        if usati[i] {
            continue;
        }
        usati[i] = true;
        corrente.push(elementi[i]);
        scegli(elementi, corrente, usati);
        corrente.pop();
        usati[i] = false;
    }
}

fn main() {
    let elementi = [1, 2, 3];
    scegli(&elementi, &mut Vec::new(), &mut [false; 3]);
}
```

```go
package main

import (
	"fmt"
	"strings"
)

func scegli(elementi []int, corrente []int, usati []bool) {
	if len(corrente) == len(elementi) {
		testo := make([]string, len(corrente))
		for i, n := range corrente {
			testo[i] = fmt.Sprint(n)
		}
		fmt.Println(strings.Join(testo, " "))
		return
	}
	for i, elemento := range elementi {
		if usati[i] {
			continue
		}
		usati[i] = true
		scegli(elementi, append(corrente, elemento), usati)
		usati[i] = false
	}
}

func main() {
	elementi := []int{1, 2, 3}
	scegli(elementi, nil, make([]bool, len(elementi)))
}
```

```uscita
1 2 3
1 3 2
2 1 3
2 3 1
3 1 2
3 2 1
```

## Generare le combinazioni di k elementi {#backtracking-combinazioni}
tipo: algoritmo
cosa: Sceglie k numeri da 1 a n senza ripetizioni e senza badare all’ordine: ogni scelta parte dal numero successivo all’ultimo preso.
tempo: O(k · C(n, k))
spazio: O(k)
cerca: combinations n su k binomiale scegliere gruppi lotto senza ripetizione
livello: medio
vedi: algoritmi.backtracking-sottoinsiemi, algoritmi.backtracking-permutazioni

Partire sempre dal numero dopo l’ultimo scelto evita i doppioni: 1 2 e 2 1 contano come la stessa combinazione.

### Passi

1. Tieni la combinazione corrente, all’inizio vuota, e il numero da cui partire.
2. Se la combinazione ha k elementi, registrala e torna indietro.
3. Per ogni numero da quello di partenza fino a n, aggiungilo alla combinazione.
4. Ripeti partendo dal numero successivo.
5. Al ritorno togli l’ultimo numero e passa al seguente.

```js
function combinazioni(n, k) {
  const risultato = []
  const corrente = []
  function scegli(inizio) {
    if (corrente.length === k) {
      risultato.push(corrente.join(' '))
      return
    }
    for (let i = inizio; i <= n; i++) {
      corrente.push(i)
      scegli(i + 1)
      corrente.pop()
    }
  }
  scegli(1)
  return risultato
}

console.log(combinazioni(4, 2).join('\n'))
```

```python
def combinazioni(n, k):
    risultato = []
    corrente = []

    def scegli(inizio):
        if len(corrente) == k:
            risultato.append(' '.join(map(str, corrente)))
            return
        for i in range(inizio, n + 1):
            corrente.append(i)
            scegli(i + 1)
            corrente.pop()

    scegli(1)
    return risultato


print('\n'.join(combinazioni(4, 2)))
```

```c
#include <stdio.h>

#define N 4
#define K 2

static int corrente[K];

static void scegli(int inizio, int dim) {
    if (dim == K) {
        for (int i = 0; i < K; i++) printf("%s%d", i ? " " : "", corrente[i]);
        printf("\n");
        return;
    }
    for (int i = inizio; i <= N; i++) {
        corrente[dim] = i;
        scegli(i + 1, dim + 1);
    }
}

int main(void) {
    scegli(1, 0);
    return 0;
}
```

```uscita
1 2
1 3
1 4
2 3
2 4
3 4
```

## Generare tutti i sottoinsiemi {#backtracking-sottoinsiemi}
tipo: algoritmo
cosa: Ogni sottoinsieme è un prefisso della ricerca: lo registri subito e poi provi ad aggiungere, uno alla volta, gli elementi che seguono.
tempo: O(n · 2ⁿ)
spazio: O(n)
cerca: subsets power set insieme delle parti tutti i sottoinsiemi combinazioni
livello: medio
vedi: algoritmi.bit-maschere-sottoinsiemi, algoritmi.backtracking-combinazioni

Un insieme di n elementi ha 2ⁿ sottoinsiemi, compreso quello vuoto. Per enumerarli senza ricorsione usa le maschere di bit.

### Passi

1. Tieni il sottoinsieme corrente, all’inizio vuoto.
2. Registra il sottoinsieme corrente: ogni stato visitato è un risultato.
3. Per ogni elemento dalla posizione di partenza in poi, aggiungilo al sottoinsieme.
4. Richiama la funzione partendo dalla posizione successiva.
5. Al ritorno togli l’elemento e prova il seguente.

```js
function sottoinsiemi(elementi) {
  const risultato = []
  const corrente = []
  function scegli(inizio) {
    risultato.push(`{${corrente.join(' ')}}`)
    for (let i = inizio; i < elementi.length; i++) {
      corrente.push(elementi[i])
      scegli(i + 1)
      corrente.pop()
    }
  }
  scegli(0)
  return risultato
}

console.log(sottoinsiemi([1, 2, 3]).join('\n'))
```

```python
def sottoinsiemi(elementi):
    risultato = []
    corrente = []

    def scegli(inizio):
        risultato.append('{' + ' '.join(map(str, corrente)) + '}')
        for i in range(inizio, len(elementi)):
            corrente.append(elementi[i])
            scegli(i + 1)
            corrente.pop()

    scegli(0)
    return risultato


print('\n'.join(sottoinsiemi([1, 2, 3])))
```

```c
#include <stdio.h>

static void scegli(const int *elementi, int n, int inizio, int *corrente, int dim) {
    printf("{");
    for (int i = 0; i < dim; i++) printf("%s%d", i ? " " : "", corrente[i]);
    printf("}\n");
    for (int i = inizio; i < n; i++) {
        corrente[dim] = elementi[i];
        scegli(elementi, n, i + 1, corrente, dim + 1);
    }
}

int main(void) {
    int elementi[] = {1, 2, 3}, corrente[3];
    scegli(elementi, 3, 0, corrente, 0);
    return 0;
}
```

```cpp
#include <iostream>
#include <vector>

void scegli(const std::vector<int>& elementi, std::size_t inizio, std::vector<int>& corrente) {
    std::cout << '{';
    for (std::size_t i = 0; i < corrente.size(); i++) std::cout << (i ? " " : "") << corrente[i];
    std::cout << "}\n";
    for (std::size_t i = inizio; i < elementi.size(); i++) {
        corrente.push_back(elementi[i]);
        scegli(elementi, i + 1, corrente);
        corrente.pop_back();
    }
}

int main() {
    std::vector<int> corrente;
    scegli({1, 2, 3}, 0, corrente);
}
```

```csharp
var elementi = new[] { 1, 2, 3 };
var corrente = new List<int>();
Scegli(0);

void Scegli(int inizio)
{
    Console.WriteLine("{" + string.Join(' ', corrente) + "}");
    for (var i = inizio; i < elementi.Length; i++)
    {
        corrente.Add(elementi[i]);
        Scegli(i + 1);
        corrente.RemoveAt(corrente.Count - 1);
    }
}
```

```java
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

void scegli(int[] elementi, int inizio, List<Integer> corrente) {
    System.out.println("{" + corrente.stream().map(String::valueOf).collect(Collectors.joining(" ")) + "}");
    for (int i = inizio; i < elementi.length; i++) {
        corrente.add(elementi[i]);
        scegli(elementi, i + 1, corrente);
        corrente.removeLast();
    }
}

void main() {
    scegli(new int[] {1, 2, 3}, 0, new ArrayList<>());
}
```

```rust
fn scegli(elementi: &[i32], inizio: usize, corrente: &mut Vec<i32>) {
    let testo: Vec<String> = corrente.iter().map(|n| n.to_string()).collect();
    println!("{{{}}}", testo.join(" "));
    for i in inizio..elementi.len() {
        corrente.push(elementi[i]);
        scegli(elementi, i + 1, corrente);
        corrente.pop();
    }
}

fn main() {
    scegli(&[1, 2, 3], 0, &mut Vec::new());
}
```

```go
package main

import (
	"fmt"
	"strings"
)

func scegli(elementi []int, inizio int, corrente []string) {
	fmt.Println("{" + strings.Join(corrente, " ") + "}")
	for i := inizio; i < len(elementi); i++ {
		scegli(elementi, i+1, append(corrente, fmt.Sprint(elementi[i])))
	}
}

func main() {
	scegli([]int{1, 2, 3}, 0, nil)
}
```

```uscita
{}
{1}
{1 2}
{1 2 3}
{1 3}
{2}
{2 3}
{3}
```

## Problema delle N regine {#backtracking-n-regine}
tipo: algoritmo
cosa: Piazza una regina per riga su una scacchiera n×n senza che due si attacchino; se una riga non ha caselle libere, torna indietro e sposta la regina precedente.
tempo: O(n!)
spazio: O(n)
cerca: n queens regine scacchiera diagonali scacchi problema classico
livello: medio
vedi: algoritmi.backtracking-permutazioni, algoritmi.backtracking-sudoku-piccolo

Tre vettori di booleani (colonne e due tipi di diagonale) permettono di controllare una casella in tempo costante. Con n = 6 le soluzioni sono 4.

### Passi

1. Parti dalla riga 0 con colonne e diagonali tutte libere.
2. Se hai piazzato n regine, conta una soluzione.
3. Per ogni colonna della riga corrente, salta la casella se colonna o diagonali sono occupate.
4. Occupa colonna e diagonali, scendi alla riga successiva.
5. Al ritorno libera colonna e diagonali e prova la colonna seguente.

```js
const n = 6
const colonne = new Array(n).fill(false)
const diagonale1 = new Array(2 * n).fill(false)
const diagonale2 = new Array(2 * n).fill(false)
const posizione = []
const prima = []
let soluzioni = 0

function piazza(riga) {
  if (riga === n) {
    if (soluzioni++ === 0) prima.push(...posizione)
    return
  }
  for (let c = 0; c < n; c++) {
    if (colonne[c] || diagonale1[riga + c] || diagonale2[riga - c + n]) continue
    colonne[c] = diagonale1[riga + c] = diagonale2[riga - c + n] = true
    posizione.push(c)
    piazza(riga + 1)
    posizione.pop()
    colonne[c] = diagonale1[riga + c] = diagonale2[riga - c + n] = false
  }
}

piazza(0)
console.log(`${soluzioni} soluzioni`)
console.log(`prima: ${prima.join(' ')}`)
```

```python
def regine(n):
    colonne = [False] * n
    diagonale1 = [False] * (2 * n)
    diagonale2 = [False] * (2 * n)
    posizione = []
    risultato = {'soluzioni': 0, 'prima': []}

    def piazza(riga):
        if riga == n:
            if risultato['soluzioni'] == 0:
                risultato['prima'] = posizione.copy()
            risultato['soluzioni'] += 1
            return
        for c in range(n):
            if colonne[c] or diagonale1[riga + c] or diagonale2[riga - c + n]:
                continue
            colonne[c] = diagonale1[riga + c] = diagonale2[riga - c + n] = True
            posizione.append(c)
            piazza(riga + 1)
            posizione.pop()
            colonne[c] = diagonale1[riga + c] = diagonale2[riga - c + n] = False

    piazza(0)
    return risultato


r = regine(6)
print(f"{r['soluzioni']} soluzioni")
print('prima:', *r['prima'])
```

```c
#include <stdbool.h>
#include <stdio.h>

#define N 6

static bool colonne[N], diagonale1[2 * N], diagonale2[2 * N];
static int posizione[N], prima[N], soluzioni;

static void piazza(int riga) {
    if (riga == N) {
        if (soluzioni++ == 0) {
            for (int i = 0; i < N; i++) prima[i] = posizione[i];
        }
        return;
    }
    for (int c = 0; c < N; c++) {
        if (colonne[c] || diagonale1[riga + c] || diagonale2[riga - c + N]) continue;
        colonne[c] = diagonale1[riga + c] = diagonale2[riga - c + N] = true;
        posizione[riga] = c;
        piazza(riga + 1);
        colonne[c] = diagonale1[riga + c] = diagonale2[riga - c + N] = false;
    }
}

int main(void) {
    piazza(0);
    printf("%d soluzioni\nprima:", soluzioni);
    for (int i = 0; i < N; i++) printf(" %d", prima[i]);
    printf("\n");
    return 0;
}
```

```cpp
#include <iostream>
#include <vector>

struct Regine {
    int n;
    std::vector<bool> colonne, diagonale1, diagonale2;
    std::vector<int> posizione, prima;
    int soluzioni = 0;

    explicit Regine(int n) : n(n), colonne(n), diagonale1(2 * n), diagonale2(2 * n) {}

    void imposta(int riga, int c, bool valore) {
        colonne[c] = valore;
        diagonale1[riga + c] = valore;
        diagonale2[riga - c + n] = valore;
    }

    void piazza(int riga) {
        if (riga == n) {
            if (soluzioni++ == 0) prima = posizione;
            return;
        }
        for (int c = 0; c < n; c++) {
            if (colonne[c] || diagonale1[riga + c] || diagonale2[riga - c + n]) continue;
            imposta(riga, c, true);
            posizione.push_back(c);
            piazza(riga + 1);
            posizione.pop_back();
            imposta(riga, c, false);
        }
    }
};

int main() {
    Regine regine(6);
    regine.piazza(0);
    std::cout << regine.soluzioni << " soluzioni\nprima:";
    for (int c : regine.prima) std::cout << ' ' << c;
    std::cout << '\n';
}
```

```csharp
const int n = 6;
var colonne = new bool[n];
var diagonale1 = new bool[2 * n];
var diagonale2 = new bool[2 * n];
var posizione = new List<int>();
var prima = new List<int>();
var soluzioni = 0;

Piazza(0);
Console.WriteLine($"{soluzioni} soluzioni");
Console.WriteLine($"prima: {string.Join(' ', prima)}");

void Piazza(int riga)
{
    if (riga == n)
    {
        if (soluzioni++ == 0) prima.AddRange(posizione);
        return;
    }
    for (var c = 0; c < n; c++)
    {
        if (colonne[c] || diagonale1[riga + c] || diagonale2[riga - c + n]) continue;
        colonne[c] = diagonale1[riga + c] = diagonale2[riga - c + n] = true;
        posizione.Add(c);
        Piazza(riga + 1);
        posizione.RemoveAt(posizione.Count - 1);
        colonne[c] = diagonale1[riga + c] = diagonale2[riga - c + n] = false;
    }
}
```

```java
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

final int n = 6;
boolean[] colonne = new boolean[n];
boolean[] diagonale1 = new boolean[2 * n];
boolean[] diagonale2 = new boolean[2 * n];
List<Integer> posizione = new ArrayList<>();
List<Integer> prima = new ArrayList<>();
int soluzioni = 0;

void piazza(int riga) {
    if (riga == n) {
        if (soluzioni++ == 0) prima.addAll(posizione);
        return;
    }
    for (int c = 0; c < n; c++) {
        if (colonne[c] || diagonale1[riga + c] || diagonale2[riga - c + n]) continue;
        colonne[c] = diagonale1[riga + c] = diagonale2[riga - c + n] = true;
        posizione.add(c);
        piazza(riga + 1);
        posizione.removeLast();
        colonne[c] = diagonale1[riga + c] = diagonale2[riga - c + n] = false;
    }
}

void main() {
    piazza(0);
    System.out.println(soluzioni + " soluzioni");
    System.out.println("prima: " + prima.stream().map(String::valueOf).collect(Collectors.joining(" ")));
}
```

```rust
struct Regine {
    n: usize,
    colonne: Vec<bool>,
    diagonale1: Vec<bool>,
    diagonale2: Vec<bool>,
    posizione: Vec<usize>,
    prima: Vec<usize>,
    soluzioni: u32,
}

impl Regine {
    fn imposta(&mut self, riga: usize, c: usize, valore: bool) {
        self.colonne[c] = valore;
        self.diagonale1[riga + c] = valore;
        self.diagonale2[riga + self.n - c] = valore;
    }

    fn piazza(&mut self, riga: usize) {
        if riga == self.n {
            if self.soluzioni == 0 {
                self.prima = self.posizione.clone();
            }
            self.soluzioni += 1;
            return;
        }
        for c in 0..self.n {
            if self.colonne[c] || self.diagonale1[riga + c] || self.diagonale2[riga + self.n - c] {
                continue;
            }
            self.imposta(riga, c, true);
            self.posizione.push(c);
            self.piazza(riga + 1);
            self.posizione.pop();
            self.imposta(riga, c, false);
        }
    }
}

fn main() {
    let n = 6;
    let mut regine = Regine {
        n,
        colonne: vec![false; n],
        diagonale1: vec![false; 2 * n],
        diagonale2: vec![false; 2 * n],
        posizione: Vec::new(),
        prima: Vec::new(),
        soluzioni: 0,
    };
    regine.piazza(0);
    println!("{} soluzioni", regine.soluzioni);
    let testo: Vec<String> = regine.prima.iter().map(|c| c.to_string()).collect();
    println!("prima: {}", testo.join(" "));
}
```

```go
package main

import "fmt"

func main() {
	const n = 6
	colonne := make([]bool, n)
	diagonale1 := make([]bool, 2*n)
	diagonale2 := make([]bool, 2*n)
	var posizione, prima []int
	soluzioni := 0

	var piazza func(riga int)
	piazza = func(riga int) {
		if riga == n {
			if soluzioni == 0 {
				prima = append([]int(nil), posizione...)
			}
			soluzioni++
			return
		}
		for c := 0; c < n; c++ {
			if colonne[c] || diagonale1[riga+c] || diagonale2[riga-c+n] {
				continue
			}
			colonne[c], diagonale1[riga+c], diagonale2[riga-c+n] = true, true, true
			posizione = append(posizione, c)
			piazza(riga + 1)
			posizione = posizione[:len(posizione)-1]
			colonne[c], diagonale1[riga+c], diagonale2[riga-c+n] = false, false, false
		}
	}

	piazza(0)
	fmt.Println(soluzioni, "soluzioni")
	fmt.Print("prima:")
	for _, c := range prima {
		fmt.Print(" ", c)
	}
	fmt.Println()
}
```

```uscita
4 soluzioni
prima: 1 3 5 0 2 4
```

## Risolvere un sudoku 4×4 {#backtracking-sudoku-piccolo}
tipo: algoritmo
cosa: Riempie le caselle vuote una alla volta con il primo numero lecito; se una casella non ne ammette nessuno, torna alla precedente e ne prova un altro.
tempo: O(4^k), k caselle vuote
spazio: O(k)
cerca: sudoku griglia risolutore caselle vuote vincoli riga colonna riquadro
livello: medio
vedi: algoritmi.backtracking-n-regine, algoritmi.backtracking-colorazione-mappa

Lo stesso schema vale per il sudoku 9×9: cambiano solo le dimensioni e il riquadro 3×3. Per puzzle difficili si ordinano le caselle dalla più vincolata.

### Passi

1. Scorri le caselle in ordine di riga; salta quelle già piene.
2. In una casella vuota prova i numeri da 1 a 4.
3. Accetta un numero solo se non compare nella riga, nella colonna e nel riquadro 2×2.
4. Scrivilo e passa alla casella successiva.
5. Se la ricorsione fallisce, azzera la casella e prova il numero seguente.
6. Se nessun numero va bene, restituisci «fallito» alla casella precedente.

```js
const griglia = [
  [1, 0, 0, 0],
  [0, 0, 3, 0],
  [0, 4, 0, 0],
  [0, 0, 0, 2],
]

function lecito(r, c, v) {
  for (let i = 0; i < 4; i++) {
    if (griglia[r][i] === v || griglia[i][c] === v) return false
  }
  const r0 = r - (r % 2)
  const c0 = c - (c % 2)
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++) {
      if (griglia[r0 + i][c0 + j] === v) return false
    }
  }
  return true
}

function risolvi(pos = 0) {
  if (pos === 16) return true
  const r = Math.floor(pos / 4)
  const c = pos % 4
  if (griglia[r][c] !== 0) return risolvi(pos + 1)
  for (let v = 1; v <= 4; v++) {
    if (!lecito(r, c, v)) continue
    griglia[r][c] = v
    if (risolvi(pos + 1)) return true
    griglia[r][c] = 0
  }
  return false
}

risolvi()
for (const riga of griglia) console.log(riga.join(' '))
```

```python
griglia = [
    [1, 0, 0, 0],
    [0, 0, 3, 0],
    [0, 4, 0, 0],
    [0, 0, 0, 2],
]


def lecito(r, c, v):
    if any(griglia[r][i] == v or griglia[i][c] == v for i in range(4)):
        return False
    r0, c0 = r - r % 2, c - c % 2
    return all(griglia[r0 + i][c0 + j] != v for i in range(2) for j in range(2))


def risolvi(pos=0):
    if pos == 16:
        return True
    r, c = divmod(pos, 4)
    if griglia[r][c] != 0:
        return risolvi(pos + 1)
    for v in range(1, 5):
        if lecito(r, c, v):
            griglia[r][c] = v
            if risolvi(pos + 1):
                return True
            griglia[r][c] = 0
    return False


risolvi()
for riga in griglia:
    print(*riga)
```

```c
#include <stdbool.h>
#include <stdio.h>

static int griglia[4][4] = {{1, 0, 0, 0}, {0, 0, 3, 0}, {0, 4, 0, 0}, {0, 0, 0, 2}};

static bool lecito(int r, int c, int v) {
    for (int i = 0; i < 4; i++) {
        if (griglia[r][i] == v || griglia[i][c] == v) return false;
    }
    int r0 = r - r % 2, c0 = c - c % 2;
    for (int i = 0; i < 2; i++) {
        for (int j = 0; j < 2; j++) {
            if (griglia[r0 + i][c0 + j] == v) return false;
        }
    }
    return true;
}

static bool risolvi(int pos) {
    if (pos == 16) return true;
    int r = pos / 4, c = pos % 4;
    if (griglia[r][c] != 0) return risolvi(pos + 1);
    for (int v = 1; v <= 4; v++) {
        if (!lecito(r, c, v)) continue;
        griglia[r][c] = v;
        if (risolvi(pos + 1)) return true;
        griglia[r][c] = 0;
    }
    return false;
}

int main(void) {
    risolvi(0);
    for (int r = 0; r < 4; r++) {
        for (int c = 0; c < 4; c++) printf("%s%d", c ? " " : "", griglia[r][c]);
        printf("\n");
    }
    return 0;
}
```

```uscita
1 3 2 4
4 2 3 1
2 4 1 3
3 1 4 2
```

## Trovare l’uscita di un labirinto {#backtracking-labirinto}
tipo: algoritmo
cosa: Avanza in una direzione libera segnando il cammino; se arriva a un vicolo cieco cancella il segno e prova un’altra direzione fino a trovare l’uscita.
tempo: O(r · c)
spazio: O(r · c)
cerca: maze path finding dfs vicolo cieco griglia cammino percorso uscita
livello: medio
vedi: algoritmi.grafo-labirinto, algoritmi.grafo-dfs

Trova un cammino, non il più corto: per il cammino minimo si usa la ricerca in ampiezza (BFS). Qui il cammino è segnato con `*`, `#` sono i muri, `E` l’uscita.

### Passi

1. Parti dalla casella di ingresso.
2. Se la casella è fuori griglia, un muro o già nel cammino, restituisci «fallito».
3. Se è l’uscita, restituisci «trovato».
4. Segna la casella come parte del cammino.
5. Prova le quattro direzioni in ordine fisso; se una trova l’uscita, fermati.
6. Se nessuna la trova, togli il segno dalla casella e restituisci «fallito».

```js
const labirinto = [
  'S.#.....',
  '.##.###.',
  '....#...',
  '.####.#.',
  '......#E',
].map((riga) => [...riga])
const mosse = [[1, 0], [0, 1], [-1, 0], [0, -1]]

function cerca(r, c) {
  if (r < 0 || c < 0 || r >= labirinto.length || c >= labirinto[0].length) return false
  if (labirinto[r][c] === 'E') return true
  if (labirinto[r][c] === '#' || labirinto[r][c] === '*') return false
  labirinto[r][c] = '*'
  for (const [dr, dc] of mosse) {
    if (cerca(r + dr, c + dc)) return true
  }
  labirinto[r][c] = '.'
  return false
}

cerca(0, 0)
for (const riga of labirinto) console.log(riga.join(''))
```

```python
labirinto = [list(riga) for riga in (
    'S.#.....',
    '.##.###.',
    '....#...',
    '.####.#.',
    '......#E',
)]
mosse = [(1, 0), (0, 1), (-1, 0), (0, -1)]


def cerca(r, c):
    if not (0 <= r < len(labirinto) and 0 <= c < len(labirinto[0])):
        return False
    if labirinto[r][c] == 'E':
        return True
    if labirinto[r][c] in '#*':
        return False
    labirinto[r][c] = '*'
    for dr, dc in mosse:
        if cerca(r + dr, c + dc):
            return True
    labirinto[r][c] = '.'
    return False


cerca(0, 0)
for riga in labirinto:
    print(''.join(riga))
```

```c
#include <stdbool.h>
#include <stdio.h>

static char labirinto[5][9] = {"S.#.....", ".##.###.", "....#...", ".####.#.", "......#E"};
static const int mosse[4][2] = {{1, 0}, {0, 1}, {-1, 0}, {0, -1}};

static bool cerca(int r, int c) {
    if (r < 0 || c < 0 || r >= 5 || c >= 8) return false;
    if (labirinto[r][c] == 'E') return true;
    if (labirinto[r][c] == '#' || labirinto[r][c] == '*') return false;
    labirinto[r][c] = '*';
    for (int k = 0; k < 4; k++) {
        if (cerca(r + mosse[k][0], c + mosse[k][1])) return true;
    }
    labirinto[r][c] = '.';
    return false;
}

int main(void) {
    cerca(0, 0);
    for (int r = 0; r < 5; r++) printf("%s\n", labirinto[r]);
    return 0;
}
```

```uscita
*.#.....
*##.###.
*...#***
*####*#*
******#E
```

## Trovare un sottoinsieme con una somma data {#backtracking-somma-sottoinsieme}
tipo: algoritmo
cosa: Per ogni numero decide se includerlo o no; scarta il ramo appena la somma supera l’obiettivo e si ferma alla prima combinazione che lo raggiunge.
tempo: O(2ⁿ)
spazio: O(n)
cerca: subset sum somma obiettivo include escludi potatura pruning numeri positivi
livello: medio
vedi: algoritmi.dinamica-sottoinsieme-somma

Il taglio «somma > obiettivo» vale solo con numeri positivi. Esiste una versione a programmazione dinamica molto più veloce quando i numeri sono piccoli.

### Passi

1. Parti dalla posizione 0 con somma 0 e sottoinsieme vuoto.
2. Se la somma è uguale all’obiettivo, hai trovato il sottoinsieme.
3. Se hai finito i numeri o la somma supera l’obiettivo, restituisci «fallito».
4. Prova a includere il numero corrente e prosegui; se non trovi la somma toglilo.
5. Prova senza il numero corrente e prosegui.

```js
const numeri = [3, 34, 4, 12, 5, 2]
const obiettivo = 9
const scelti = []

function cerca(i, somma) {
  if (somma === obiettivo) return true
  if (i === numeri.length || somma > obiettivo) return false
  scelti.push(numeri[i])
  if (cerca(i + 1, somma + numeri[i])) return true
  scelti.pop()
  return cerca(i + 1, somma)
}

console.log(cerca(0, 0) ? scelti.join(' ') : 'nessuno')
```

```python
numeri = [3, 34, 4, 12, 5, 2]
obiettivo = 9
scelti = []


def cerca(i, somma):
    if somma == obiettivo:
        return True
    if i == len(numeri) or somma > obiettivo:
        return False
    scelti.append(numeri[i])
    if cerca(i + 1, somma + numeri[i]):
        return True
    scelti.pop()
    return cerca(i + 1, somma)


print(*scelti if cerca(0, 0) else ['nessuno'])
```

```c
#include <stdbool.h>
#include <stdio.h>

static const int numeri[] = {3, 34, 4, 12, 5, 2};
static const int obiettivo = 9;
static int scelti[6], quanti;

static bool cerca(int i, int somma) {
    if (somma == obiettivo) return true;
    if (i == 6 || somma > obiettivo) return false;
    scelti[quanti++] = numeri[i];
    if (cerca(i + 1, somma + numeri[i])) return true;
    quanti--;
    return cerca(i + 1, somma);
}

int main(void) {
    if (!cerca(0, 0)) {
        printf("nessuno\n");
        return 0;
    }
    for (int i = 0; i < quanti; i++) printf("%s%d", i ? " " : "", scelti[i]);
    printf("\n");
    return 0;
}
```

```uscita
3 4 2
```

## Generare le parentesi ben formate {#backtracking-parentesi}
tipo: algoritmo
cosa: Costruisce tutte le stringhe con n coppie di parentesi tonde bilanciate: aggiunge `(` finché ne restano e `)` solo se ci sono parentesi aperte da chiudere.
tempo: O(4ⁿ / √n)
spazio: O(n)
cerca: generate parentheses parentesi bilanciate catalan stringhe valide
livello: medio
vedi: algoritmi.stringa-parentesi-bilanciate

Il numero di risultati è un numero di Catalan: 5 per n = 3, 14 per n = 4.

### Passi

1. Parti dalla stringa vuota con zero parentesi aperte e zero chiuse.
2. Se la stringa ha lunghezza 2n, registrala.
3. Se le parentesi aperte sono meno di n, aggiungi `(` e ripeti.
4. Se le chiuse sono meno delle aperte, aggiungi `)` e ripeti.

```js
function parentesi(n) {
  const risultato = []
  function genera(testo, aperte, chiuse) {
    if (testo.length === 2 * n) {
      risultato.push(testo)
      return
    }
    if (aperte < n) genera(testo + '(', aperte + 1, chiuse)
    if (chiuse < aperte) genera(testo + ')', aperte, chiuse + 1)
  }
  genera('', 0, 0)
  return risultato
}

console.log(parentesi(3).join(' '))
```

```python
def parentesi(n):
    risultato = []

    def genera(testo, aperte, chiuse):
        if len(testo) == 2 * n:
            risultato.append(testo)
            return
        if aperte < n:
            genera(testo + '(', aperte + 1, chiuse)
        if chiuse < aperte:
            genera(testo + ')', aperte, chiuse + 1)

    genera('', 0, 0)
    return risultato


print(*parentesi(3))
```

```c
#include <stdio.h>

#define N 3

static char testo[2 * N + 1];
static int stampate;

static void genera(int lunghezza, int aperte, int chiuse) {
    if (lunghezza == 2 * N) {
        testo[lunghezza] = '\0';
        printf("%s%s", stampate++ ? " " : "", testo);
        return;
    }
    if (aperte < N) {
        testo[lunghezza] = '(';
        genera(lunghezza + 1, aperte + 1, chiuse);
    }
    if (chiuse < aperte) {
        testo[lunghezza] = ')';
        genera(lunghezza + 1, aperte, chiuse + 1);
    }
}

int main(void) {
    genera(0, 0, 0);
    printf("\n");
    return 0;
}
```

```uscita
((())) (()()) (())() ()(()) ()()()
```

## Colorare una mappa con tre colori {#backtracking-colorazione-mappa}
tipo: algoritmo
cosa: Assegna a ogni regione il primo colore non usato dalle regioni confinanti; se una regione non ha colori disponibili, cambia colore a quella prima.
tempo: O(kⁿ)
spazio: O(n)
cerca: graph coloring colorazione grafo mappa regioni confinanti colori vicini
livello: avanzato
vedi: algoritmi.grafo-bipartito

Con tre colori una soluzione può non esistere: per qualsiasi mappa piana ne bastano quattro. Con k colori e n regioni il caso peggiore prova kⁿ assegnazioni.

### Passi

1. Descrivi la mappa come elenco di regioni, ognuna con l’elenco dei vicini.
2. Parti dalla prima regione senza colore.
3. Per ogni colore, controlla che nessun vicino lo abbia già.
4. Assegna il colore e passa alla regione successiva.
5. Se nessun colore va bene, togli il colore alla regione e restituisci «fallito».

```js
const regioni = ['A', 'B', 'C', 'D', 'E']
const vicini = [[1, 2], [0, 2, 3], [0, 1, 3], [1, 2, 4], [3]]
const colori = ['rosso', 'verde', 'blu']
const scelta = new Array(regioni.length).fill(-1)

function colora(i) {
  if (i === regioni.length) return true
  for (let c = 0; c < colori.length; c++) {
    if (vicini[i].some((v) => scelta[v] === c)) continue
    scelta[i] = c
    if (colora(i + 1)) return true
    scelta[i] = -1
  }
  return false
}

colora(0)
console.log(regioni.map((r, i) => `${r}=${colori[scelta[i]]}`).join(' '))
```

```python
regioni = ['A', 'B', 'C', 'D', 'E']
vicini = [[1, 2], [0, 2, 3], [0, 1, 3], [1, 2, 4], [3]]
colori = ['rosso', 'verde', 'blu']
scelta = [-1] * len(regioni)


def colora(i):
    if i == len(regioni):
        return True
    for c in range(len(colori)):
        if any(scelta[v] == c for v in vicini[i]):
            continue
        scelta[i] = c
        if colora(i + 1):
            return True
        scelta[i] = -1
    return False


colora(0)
print(*(f'{r}={colori[scelta[i]]}' for i, r in enumerate(regioni)))
```

```c
#include <stdbool.h>
#include <stdio.h>

static const char *colori[] = {"rosso", "verde", "blu"};
static const bool confina[5][5] = {
    {0, 1, 1, 0, 0}, {1, 0, 1, 1, 0}, {1, 1, 0, 1, 0}, {0, 1, 1, 0, 1}, {0, 0, 0, 1, 0},
};
static int scelta[5] = {-1, -1, -1, -1, -1};

static bool colora(int i) {
    if (i == 5) return true;
    for (int c = 0; c < 3; c++) {
        bool libero = true;
        for (int v = 0; v < 5; v++) {
            if (confina[i][v] && scelta[v] == c) libero = false;
        }
        if (!libero) continue;
        scelta[i] = c;
        if (colora(i + 1)) return true;
        scelta[i] = -1;
    }
    return false;
}

int main(void) {
    colora(0);
    for (int i = 0; i < 5; i++) printf("%s%c=%s", i ? " " : "", 'A' + i, colori[scelta[i]]);
    printf("\n");
    return 0;
}
```

```uscita
A=rosso B=verde C=blu D=rosso E=verde
```

## Combinazioni di lettere dai tasti del telefono {#backtracking-tastiera-telefono}
tipo: algoritmo
cosa: Data una sequenza di cifre, produce tutte le parole possibili con le lettere associate a ogni tasto: una lettera per cifra, in ordine.
tempo: O(4ⁿ · n)
spazio: O(n)
cerca: letter combinations phone keypad tastierino t9 cifre lettere prodotto cartesiano
livello: medio
vedi: algoritmi.backtracking-combinazioni, algoritmi.backtracking-permutazioni

### Passi

1. Associa a ogni cifra le sue lettere: 2 abc, 3 def e così via.
2. Parti dalla prima cifra con una parola vuota.
3. Per ogni lettera della cifra corrente, aggiungila alla parola.
4. Passa alla cifra successiva con la parola allungata.
5. Quando hai usato tutte le cifre, registra la parola.

```js
const lettere = { 2: 'abc', 3: 'def' }

function combina(cifre) {
  const risultato = []
  function costruisci(i, parola) {
    if (i === cifre.length) {
      risultato.push(parola)
      return
    }
    for (const lettera of lettere[cifre[i]]) costruisci(i + 1, parola + lettera)
  }
  costruisci(0, '')
  return risultato
}

console.log(combina('23').join(' '))
```

```python
lettere = {'2': 'abc', '3': 'def'}


def combina(cifre):
    risultato = []

    def costruisci(i, parola):
        if i == len(cifre):
            risultato.append(parola)
            return
        for lettera in lettere[cifre[i]]:
            costruisci(i + 1, parola + lettera)

    costruisci(0, '')
    return risultato


print(*combina('23'))
```

```c
#include <stdio.h>

static const char *lettere[] = {"abc", "def"};
static char parola[3];
static int stampate;

static void costruisci(const char *cifre, int i) {
    if (cifre[i] == '\0') {
        parola[i] = '\0';
        printf("%s%s", stampate++ ? " " : "", parola);
        return;
    }
    for (const char *l = lettere[cifre[i] - '2']; *l; l++) {
        parola[i] = *l;
        costruisci(cifre, i + 1);
    }
}

int main(void) {
    costruisci("23", 0);
    printf("\n");
    return 0;
}
```

```uscita
ad ae af bd be bf cd ce cf
```
