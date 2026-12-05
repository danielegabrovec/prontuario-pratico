---
argomento: stringhe
titolo: Algoritmi sulle stringhe
intro: Palindromi, anagrammi, ricerca di un testo dentro un altro, pile di parentesi, compressione e numeri romani.
---

## Controllare un palindromo ignorando punteggiatura {#stringa-palindromo}
tipo: algoritmo
cosa: Confronta il primo e l’ultimo carattere utile, poi il secondo e il penultimo, e così via, saltando tutto ciò che non è lettera o cifra e ignorando le maiuscole.
tempo: O(n)
spazio: O(1)
cerca: palindrome palindroma frase punteggiatura virgole apostrofi alfanumerici specchio isPalindrome
livello: base
vedi: algoritmi.puntatori-palindromo, algoritmi.puntatori-inverti

Va bene per frasi vere, con virgole e apostrofi. Con due indici che si avvicinano non serve creare una copia rovesciata del testo.

### Passi

1. Metti un indice all’inizio e uno alla fine del testo.
2. Se il carattere a sinistra non è una lettera o una cifra, avanza a destra.
3. Se quello a destra non lo è, arretra a sinistra.
4. Se i due caratteri, in minuscolo, sono diversi, non è un palindromo.
5. Altrimenti avvicina entrambi gli indici e ripeti finché non si incrociano.

```js
function palindromo(testo) {
  let i = 0
  let j = testo.length - 1
  while (i < j) {
    if (!/[a-z0-9]/i.test(testo[i])) {
      i++
    } else if (!/[a-z0-9]/i.test(testo[j])) {
      j--
    } else if (testo[i].toLowerCase() !== testo[j].toLowerCase()) {
      return false
    } else {
      i++
      j--
    }
  }
  return true
}

console.log(palindromo('I topi non avevano nipoti') ? 'si' : 'no')
console.log(palindromo('Ciao mondo') ? 'si' : 'no')
```

```python
def palindromo(testo):
    i, j = 0, len(testo) - 1
    while i < j:
        if not testo[i].isalnum():
            i += 1
        elif not testo[j].isalnum():
            j -= 1
        elif testo[i].lower() != testo[j].lower():
            return False
        else:
            i += 1
            j -= 1
    return True


print('si' if palindromo('I topi non avevano nipoti') else 'no')
print('si' if palindromo('Ciao mondo') else 'no')
```

```c
#include <ctype.h>
#include <stdbool.h>
#include <stdio.h>
#include <string.h>

static bool palindromo(const char *testo) {
    int i = 0, j = (int)strlen(testo) - 1;
    while (i < j) {
        if (!isalnum((unsigned char)testo[i])) {
            i++;
        } else if (!isalnum((unsigned char)testo[j])) {
            j--;
        } else if (tolower((unsigned char)testo[i]) != tolower((unsigned char)testo[j])) {
            return false;
        } else {
            i++;
            j--;
        }
    }
    return true;
}

int main(void) {
    puts(palindromo("I topi non avevano nipoti") ? "si" : "no");
    puts(palindromo("Ciao mondo") ? "si" : "no");
    return 0;
}
```

```cpp
#include <cctype>
#include <iostream>
#include <string>

char minuscola(char c) {
    return static_cast<char>(std::tolower(static_cast<unsigned char>(c)));
}

bool palindromo(const std::string& testo) {
    int i = 0, j = static_cast<int>(testo.size()) - 1;
    while (i < j) {
        if (!std::isalnum(static_cast<unsigned char>(testo[i]))) {
            i++;
        } else if (!std::isalnum(static_cast<unsigned char>(testo[j]))) {
            j--;
        } else if (minuscola(testo[i]) != minuscola(testo[j])) {
            return false;
        } else {
            i++;
            j--;
        }
    }
    return true;
}

int main() {
    std::cout << (palindromo("I topi non avevano nipoti") ? "si" : "no") << '\n';
    std::cout << (palindromo("Ciao mondo") ? "si" : "no") << '\n';
}
```

```csharp
Console.WriteLine(Palindromo("I topi non avevano nipoti") ? "si" : "no");
Console.WriteLine(Palindromo("Ciao mondo") ? "si" : "no");

bool Palindromo(string testo)
{
    var i = 0;
    var j = testo.Length - 1;
    while (i < j)
    {
        if (!char.IsLetterOrDigit(testo[i]))
            i++;
        else if (!char.IsLetterOrDigit(testo[j]))
            j--;
        else if (char.ToLower(testo[i]) != char.ToLower(testo[j]))
            return false;
        else
        {
            i++;
            j--;
        }
    }
    return true;
}
```

```java
boolean palindromo(String testo) {
    int i = 0, j = testo.length() - 1;
    while (i < j) {
        if (!Character.isLetterOrDigit(testo.charAt(i))) {
            i++;
        } else if (!Character.isLetterOrDigit(testo.charAt(j))) {
            j--;
        } else if (Character.toLowerCase(testo.charAt(i)) != Character.toLowerCase(testo.charAt(j))) {
            return false;
        } else {
            i++;
            j--;
        }
    }
    return true;
}

void main() {
    System.out.println(palindromo("I topi non avevano nipoti") ? "si" : "no");
    System.out.println(palindromo("Ciao mondo") ? "si" : "no");
}
```

```rust
fn palindromo(testo: &str) -> bool {
    let c: Vec<char> = testo.chars().collect();
    if c.is_empty() {
        return true;
    }
    let (mut i, mut j) = (0, c.len() - 1);
    while i < j {
        if !c[i].is_alphanumeric() {
            i += 1;
        } else if !c[j].is_alphanumeric() {
            j -= 1;
        } else if c[i].to_lowercase().ne(c[j].to_lowercase()) {
            return false;
        } else {
            i += 1;
            j -= 1;
        }
    }
    true
}

fn main() {
    println!("{}", if palindromo("I topi non avevano nipoti") { "si" } else { "no" });
    println!("{}", if palindromo("Ciao mondo") { "si" } else { "no" });
}
```

```go
package main

import (
	"fmt"
	"unicode"
)

func alfanumerico(r rune) bool {
	return unicode.IsLetter(r) || unicode.IsDigit(r)
}

func palindromo(testo string) bool {
	c := []rune(testo)
	i, j := 0, len(c)-1
	for i < j {
		switch {
		case !alfanumerico(c[i]):
			i++
		case !alfanumerico(c[j]):
			j--
		case unicode.ToLower(c[i]) != unicode.ToLower(c[j]):
			return false
		default:
			i++
			j--
		}
	}
	return true
}

func main() {
	for _, frase := range []string{"I topi non avevano nipoti", "Ciao mondo"} {
		if palindromo(frase) {
			fmt.Println("si")
		} else {
			fmt.Println("no")
		}
	}
}
```

```uscita
si
no
```

## Controllare se due parole sono anagrammi {#stringa-anagrammi}
tipo: algoritmo
cosa: Conta le lettere della prima parola in più e quelle della seconda in meno: se alla fine tutti i contatori sono a zero, le parole usano le stesse lettere.
tempo: O(n)
spazio: O(1)
cerca: anagram anagramma lettere conteggio frequenze contatori stesse lettere
livello: base
vedi: algoritmi.stringa-frequenze

Il vettore ha 26 posti fissi, quindi lo spazio non cresce con la lunghezza. Per testi con accenti o altri alfabeti usa una mappa al posto del vettore.

### Passi

1. Se le due parole hanno lunghezze diverse, non sono anagrammi.
2. Crea 26 contatori a zero, uno per lettera.
3. Per ogni posizione, aumenta il contatore della lettera della prima parola.
4. Nella stessa posizione, diminuisci il contatore della lettera della seconda.
5. Se tutti i contatori valgono zero, sono anagrammi.

```js
function anagrammi(a, b) {
  if (a.length !== b.length) return false
  const conteggio = new Array(26).fill(0)
  const x = a.toLowerCase()
  const y = b.toLowerCase()
  for (let i = 0; i < x.length; i++) {
    conteggio[x.charCodeAt(i) - 97]++
    conteggio[y.charCodeAt(i) - 97]--
  }
  return conteggio.every((n) => n === 0)
}

console.log(anagrammi('Roma', 'amor') ? 'si' : 'no')
console.log(anagrammi('sole', 'soli') ? 'si' : 'no')
```

```python
def anagrammi(a, b):
    if len(a) != len(b):
        return False
    conteggio = [0] * 26
    for x, y in zip(a.lower(), b.lower()):
        conteggio[ord(x) - ord('a')] += 1
        conteggio[ord(y) - ord('a')] -= 1
    return not any(conteggio)


print('si' if anagrammi('Roma', 'amor') else 'no')
print('si' if anagrammi('sole', 'soli') else 'no')
```

```c
#include <ctype.h>
#include <stdbool.h>
#include <stdio.h>
#include <string.h>

static bool anagrammi(const char *a, const char *b) {
    if (strlen(a) != strlen(b)) return false;
    int conteggio[26] = {0};
    for (size_t i = 0; a[i]; i++) {
        conteggio[tolower((unsigned char)a[i]) - 'a']++;
        conteggio[tolower((unsigned char)b[i]) - 'a']--;
    }
    for (int i = 0; i < 26; i++) {
        if (conteggio[i] != 0) return false;
    }
    return true;
}

int main(void) {
    puts(anagrammi("Roma", "amor") ? "si" : "no");
    puts(anagrammi("sole", "soli") ? "si" : "no");
    return 0;
}
```

```cpp
#include <algorithm>
#include <array>
#include <cctype>
#include <iostream>
#include <string>

bool anagrammi(const std::string& a, const std::string& b) {
    if (a.size() != b.size()) return false;
    std::array<int, 26> conteggio{};
    for (std::size_t i = 0; i < a.size(); i++) {
        conteggio[std::tolower(static_cast<unsigned char>(a[i])) - 'a']++;
        conteggio[std::tolower(static_cast<unsigned char>(b[i])) - 'a']--;
    }
    return std::ranges::all_of(conteggio, [](int n) { return n == 0; });
}

int main() {
    std::cout << (anagrammi("Roma", "amor") ? "si" : "no") << '\n';
    std::cout << (anagrammi("sole", "soli") ? "si" : "no") << '\n';
}
```

```csharp
Console.WriteLine(Anagrammi("Roma", "amor") ? "si" : "no");
Console.WriteLine(Anagrammi("sole", "soli") ? "si" : "no");

bool Anagrammi(string a, string b)
{
    if (a.Length != b.Length) return false;
    var conteggio = new int[26];
    for (var i = 0; i < a.Length; i++)
    {
        conteggio[char.ToLower(a[i]) - 'a']++;
        conteggio[char.ToLower(b[i]) - 'a']--;
    }
    return conteggio.All(n => n == 0);
}
```

```java
import java.util.Arrays;

boolean anagrammi(String a, String b) {
    if (a.length() != b.length()) return false;
    int[] conteggio = new int[26];
    String x = a.toLowerCase(), y = b.toLowerCase();
    for (int i = 0; i < x.length(); i++) {
        conteggio[x.charAt(i) - 'a']++;
        conteggio[y.charAt(i) - 'a']--;
    }
    return Arrays.stream(conteggio).allMatch(n -> n == 0);
}

void main() {
    System.out.println(anagrammi("Roma", "amor") ? "si" : "no");
    System.out.println(anagrammi("sole", "soli") ? "si" : "no");
}
```

```rust
fn anagrammi(a: &str, b: &str) -> bool {
    if a.len() != b.len() {
        return false;
    }
    let mut conteggio = [0i32; 26];
    for (x, y) in a.bytes().zip(b.bytes()) {
        conteggio[(x.to_ascii_lowercase() - b'a') as usize] += 1;
        conteggio[(y.to_ascii_lowercase() - b'a') as usize] -= 1;
    }
    conteggio.iter().all(|&n| n == 0)
}

fn main() {
    println!("{}", if anagrammi("Roma", "amor") { "si" } else { "no" });
    println!("{}", if anagrammi("sole", "soli") { "si" } else { "no" });
}
```

```go
package main

import (
	"fmt"
	"strings"
)

func anagrammi(a, b string) bool {
	if len(a) != len(b) {
		return false
	}
	var conteggio [26]int
	a, b = strings.ToLower(a), strings.ToLower(b)
	for i := 0; i < len(a); i++ {
		conteggio[a[i]-'a']++
		conteggio[b[i]-'a']--
	}
	return conteggio == [26]int{}
}

func main() {
	for _, coppia := range [][2]string{{"Roma", "amor"}, {"sole", "soli"}} {
		if anagrammi(coppia[0], coppia[1]) {
			fmt.Println("si")
		} else {
			fmt.Println("no")
		}
	}
}
```

```uscita
si
no
```

## Invertire l’ordine delle parole {#stringa-inverti-parole}
tipo: algoritmo
cosa: Divide la frase in parole e le rimette in ordine inverso; le lettere di ogni parola restano come sono.
tempo: O(n)
spazio: O(n)
cerca: reverse words rovesciare frase split join parole al contrario
livello: base

Non è lo stesso che invertire i caratteri: «il gatto» diventa «gatto il», non «ottag li».

### Passi

1. Dividi il testo negli spazi per ottenere l’elenco delle parole.
2. Rovescia l’elenco.
3. Riunisci le parole con uno spazio in mezzo.

```js
const frase = 'il gatto dorme di notte'
console.log(frase.split(' ').reverse().join(' '))
```

```python
frase = 'il gatto dorme di notte'
print(' '.join(reversed(frase.split())))
```

```c
#include <stdio.h>
#include <string.h>

int main(void) {
    const char *frase = "il gatto dorme di notte";
    int primo = 1;
    for (int i = (int)strlen(frase) - 1; i >= 0; i--) {
        if (frase[i] == ' ') continue;
        int fine = i;
        while (i > 0 && frase[i - 1] != ' ') i--;
        printf("%s%.*s", primo ? "" : " ", fine - i + 1, frase + i);
        primo = 0;
    }
    printf("\n");
    return 0;
}
```

```uscita
notte di dorme gatto il
```

## Contare le vocali di un testo {#stringa-conta-vocali}
tipo: algoritmo
cosa: Scorre il testo una volta e conta i caratteri che appartengono a `aeiou`, senza distinguere maiuscole e minuscole.
tempo: O(n)
spazio: O(1)
cerca: count vowels vocali contare lettere ciclo caratteri minuscolo
livello: base

Le lettere accentate (à, è, ò…) non sono in `aeiou`: aggiungile all’insieme se servono.

### Passi

1. Parti con il contatore a zero.
2. Scorri ogni carattere del testo e portalo in minuscolo.
3. Se il carattere è una delle cinque vocali, aumenta il contatore.
4. Alla fine restituisci il contatore.

```js
function contaVocali(testo) {
  let conta = 0
  for (const c of testo.toLowerCase()) {
    if ('aeiou'.includes(c)) conta++
  }
  return conta
}

console.log(contaVocali('Prontuario Pratico'))
```

```python
def conta_vocali(testo):
    return sum(1 for c in testo.lower() if c in 'aeiou')


print(conta_vocali('Prontuario Pratico'))
```

```c
#include <ctype.h>
#include <stdio.h>
#include <string.h>

static int conta_vocali(const char *testo) {
    int conta = 0;
    for (; *testo; testo++) {
        if (strchr("aeiou", tolower((unsigned char)*testo))) conta++;
    }
    return conta;
}

int main(void) {
    printf("%d\n", conta_vocali("Prontuario Pratico"));
    return 0;
}
```

```uscita
8
```

## Contare quante volte compare ogni carattere {#stringa-frequenze}
tipo: algoritmo
cosa: Tiene un contatore per carattere e lo aumenta a ogni occorrenza; poi stampa i contatori in ordine alfabetico.
tempo: O(n + k log k)
spazio: O(k)
cerca: character frequency istogramma occorrenze contatore dizionario mappa conteggio
livello: base
vedi: algoritmi.stringa-prima-non-ripetuta, algoritmi.stringa-anagrammi

In C un vettore con 256 posti, uno per valore di `char`, evita la mappa. In Python esiste anche `collections.Counter`.

### Passi

1. Crea una mappa dal carattere al numero di occorrenze, vuota.
2. Per ogni carattere del testo, aumenta il suo contatore (parti da zero se manca).
3. Ordina i caratteri.
4. Stampa ogni carattere con il suo contatore.

```js
const testo = 'mississippi'
const conteggio = {}
for (const c of testo) conteggio[c] = (conteggio[c] ?? 0) + 1
console.log(Object.keys(conteggio).sort().map((c) => `${c}=${conteggio[c]}`).join(' '))
```

```python
testo = 'mississippi'
conteggio = {}
for c in testo:
    conteggio[c] = conteggio.get(c, 0) + 1
print(*(f'{c}={conteggio[c]}' for c in sorted(conteggio)))
```

```c
#include <stdio.h>

int main(void) {
    int conteggio[256] = {0};
    for (const char *p = "mississippi"; *p; p++) conteggio[(unsigned char)*p]++;
    int primo = 1;
    for (int c = 0; c < 256; c++) {
        if (conteggio[c] == 0) continue;
        printf("%s%c=%d", primo ? "" : " ", c, conteggio[c]);
        primo = 0;
    }
    printf("\n");
    return 0;
}
```

```uscita
i=4 m=1 p=2 s=4
```

## Trovare la prima lettera non ripetuta {#stringa-prima-non-ripetuta}
tipo: algoritmo
cosa: Con due passate: la prima conta le occorrenze di ogni carattere, la seconda cerca il primo carattere del testo che compare una volta sola.
tempo: O(n)
spazio: O(1)
cerca: first non repeating character primo carattere unico lettera singola contatore
livello: base
vedi: algoritmi.stringa-frequenze

La seconda passata scorre il testo originale, non i contatori: così si rispetta l’ordine di apparizione.

### Passi

1. Prima passata: conta quante volte compare ogni carattere.
2. Seconda passata: scorri il testo dall’inizio.
3. Restituisci il primo carattere con contatore uguale a uno.
4. Se nessuno ha contatore uno, rispondi «nessuna».

```js
function primaUnica(testo) {
  const conteggio = {}
  for (const c of testo) conteggio[c] = (conteggio[c] ?? 0) + 1
  return [...testo].find((c) => conteggio[c] === 1) ?? 'nessuna'
}

console.log(primaUnica('abacabad'))
console.log(primaUnica('aabb'))
```

```python
def prima_unica(testo):
    conteggio = {}
    for c in testo:
        conteggio[c] = conteggio.get(c, 0) + 1
    return next((c for c in testo if conteggio[c] == 1), 'nessuna')


print(prima_unica('abacabad'))
print(prima_unica('aabb'))
```

```c
#include <stdio.h>

static void prima_unica(const char *testo) {
    int conteggio[256] = {0};
    for (const char *p = testo; *p; p++) conteggio[(unsigned char)*p]++;
    for (const char *p = testo; *p; p++) {
        if (conteggio[(unsigned char)*p] == 1) {
            printf("%c\n", *p);
            return;
        }
    }
    printf("nessuna\n");
}

int main(void) {
    prima_unica("abacabad");
    prima_unica("aabb");
    return 0;
}
```

```uscita
c
nessuna
```

## Cercare un testo con l’algoritmo KMP {#stringa-kmp}
tipo: algoritmo
cosa: Prima calcola per il modello quanto può riusare dopo un errore (tabella dei prefissi), poi scorre il testo una sola volta senza mai tornare indietro.
tempo: O(n + m)
spazio: O(m)
cerca: knuth morris pratt substring search ricerca sottostringa prefix function lps failure
livello: avanzato
vedi: algoritmi.stringa-ricerca-ingenua, algoritmi.stringa-rabin-karp

La tabella `lps[i]` è la lunghezza del prefisso più lungo del modello che è anche suffisso di `modello[0..i]`. Serve quando il modello ha molte ripetizioni.

### Passi

1. Costruisci `lps` per il modello.
2. Tieni `k`, quanti caratteri del modello coincidono adesso.
3. Per ogni carattere del testo, se non coincide con `modello[k]` ripiega con `k = lps[k - 1]`.
4. Se coincide, aumenta `k`.
5. Se `k` raggiunge la lunghezza del modello, registra la posizione e ripiega con `lps`.

```js
function tabellaPrefissi(modello) {
  const lps = [0]
  let k = 0
  for (let i = 1; i < modello.length; i++) {
    while (k > 0 && modello[i] !== modello[k]) k = lps[k - 1]
    if (modello[i] === modello[k]) k++
    lps[i] = k
  }
  return lps
}

function kmp(testo, modello) {
  const lps = tabellaPrefissi(modello)
  const trovati = []
  let k = 0
  for (let i = 0; i < testo.length; i++) {
    while (k > 0 && testo[i] !== modello[k]) k = lps[k - 1]
    if (testo[i] === modello[k]) k++
    if (k === modello.length) {
      trovati.push(i - k + 1)
      k = lps[k - 1]
    }
  }
  return trovati
}

console.log(kmp('abababcabab', 'abab').join(' '))
```

```python
def tabella_prefissi(modello):
    lps = [0]
    k = 0
    for i in range(1, len(modello)):
        while k > 0 and modello[i] != modello[k]:
            k = lps[k - 1]
        if modello[i] == modello[k]:
            k += 1
        lps.append(k)
    return lps


def kmp(testo, modello):
    lps = tabella_prefissi(modello)
    trovati = []
    k = 0
    for i, c in enumerate(testo):
        while k > 0 and c != modello[k]:
            k = lps[k - 1]
        if c == modello[k]:
            k += 1
        if k == len(modello):
            trovati.append(i - k + 1)
            k = lps[k - 1]
    return trovati


print(*kmp('abababcabab', 'abab'))
```

```c
#include <stdio.h>
#include <string.h>

int main(void) {
    const char *testo = "abababcabab", *modello = "abab";
    int n = (int)strlen(testo), m = (int)strlen(modello);
    int lps[16] = {0}, k = 0, primo = 1;
    for (int i = 1; i < m; i++) {
        while (k > 0 && modello[i] != modello[k]) k = lps[k - 1];
        if (modello[i] == modello[k]) k++;
        lps[i] = k;
    }
    k = 0;
    for (int i = 0; i < n; i++) {
        while (k > 0 && testo[i] != modello[k]) k = lps[k - 1];
        if (testo[i] == modello[k]) k++;
        if (k == m) {
            printf("%s%d", primo ? "" : " ", i - k + 1);
            primo = 0;
            k = lps[k - 1];
        }
    }
    printf("\n");
    return 0;
}
```

```uscita
0 2 7
```

## Cercare un testo con Rabin-Karp {#stringa-rabin-karp}
tipo: algoritmo
cosa: Confronta un numero (hash) del modello con quello della finestra di testo, che si aggiorna in tempo costante a ogni scorrimento; solo se coincidono controlla i caratteri.
tempo: O(n + m), peggiore O(n · m)
spazio: O(1)
cerca: rabin karp rolling hash hash scorrevole substring ricerca finestra modulo
livello: avanzato
vedi: algoritmi.stringa-kmp, algoritmi.stringa-ricerca-ingenua

Hash uguali non garantiscono testi uguali (collisione), perciò il confronto dei caratteri è necessario. È comodo per cercare molti modelli insieme.

### Passi

1. Calcola l’hash del modello e quello dei primi `m` caratteri del testo.
2. Se i due hash coincidono, confronta davvero i caratteri e registra la posizione.
3. Per scorrere di uno, togli dall’hash il carattere uscente (peso `base^(m-1)`).
4. Moltiplica per la base e somma il carattere entrante.
5. Tutto in aritmetica modulo un numero primo, per non far crescere l’hash.

```js
function rabinKarp(testo, modello) {
  const base = 31
  const modulo = 1000003
  const m = modello.length
  let peso = 1
  for (let i = 1; i < m; i++) peso = (peso * base) % modulo
  let hashModello = 0
  let hashFinestra = 0
  for (let i = 0; i < m; i++) {
    hashModello = (hashModello * base + modello.charCodeAt(i)) % modulo
    hashFinestra = (hashFinestra * base + testo.charCodeAt(i)) % modulo
  }
  const trovati = []
  for (let i = 0; i + m <= testo.length; i++) {
    if (hashFinestra === hashModello && testo.startsWith(modello, i)) trovati.push(i)
    if (i + m < testo.length) {
      const senzaPrimo = hashFinestra - ((testo.charCodeAt(i) * peso) % modulo) + modulo
      hashFinestra = (senzaPrimo * base + testo.charCodeAt(i + m)) % modulo
    }
  }
  return trovati
}

console.log(rabinKarp('abababcabab', 'abab').join(' '))
```

```python
def rabin_karp(testo, modello):
    base, modulo, m = 31, 1000003, len(modello)
    peso = pow(base, m - 1, modulo)
    hash_modello = hash_finestra = 0
    for i in range(m):
        hash_modello = (hash_modello * base + ord(modello[i])) % modulo
        hash_finestra = (hash_finestra * base + ord(testo[i])) % modulo
    trovati = []
    for i in range(len(testo) - m + 1):
        if hash_finestra == hash_modello and testo.startswith(modello, i):
            trovati.append(i)
        if i + m < len(testo):
            senza_primo = hash_finestra - ord(testo[i]) * peso % modulo + modulo
            hash_finestra = (senza_primo * base + ord(testo[i + m])) % modulo
    return trovati


print(*rabin_karp('abababcabab', 'abab'))
```

```c
#include <stdio.h>
#include <string.h>

int main(void) {
    const char *testo = "abababcabab", *modello = "abab";
    const long base = 31, modulo = 1000003;
    int n = (int)strlen(testo), m = (int)strlen(modello), primo = 1;
    long peso = 1, hash_modello = 0, hash_finestra = 0;
    for (int i = 1; i < m; i++) peso = peso * base % modulo;
    for (int i = 0; i < m; i++) {
        hash_modello = (hash_modello * base + modello[i]) % modulo;
        hash_finestra = (hash_finestra * base + testo[i]) % modulo;
    }
    for (int i = 0; i + m <= n; i++) {
        if (hash_finestra == hash_modello && strncmp(testo + i, modello, m) == 0) {
            printf("%s%d", primo ? "" : " ", i);
            primo = 0;
        }
        if (i + m < n) {
            long senza_primo = hash_finestra - testo[i] * peso % modulo + modulo;
            hash_finestra = (senza_primo * base + testo[i + m]) % modulo;
        }
    }
    printf("\n");
    return 0;
}
```

```uscita
0 2 7
```

## Controllare le parentesi bilanciate con una pila {#stringa-parentesi-bilanciate}
tipo: algoritmo
cosa: Ogni parentesi aperta va sulla pila; ogni chiusa deve corrispondere a quella in cima. Se la pila è vuota alla fine, le parentesi sono bilanciate.
tempo: O(n)
spazio: O(n)
cerca: balanced parentheses brackets stack pila graffe quadre tonde validare espressione
livello: base
vedi: strutture.sd-pila-parentesi, algoritmi.backtracking-parentesi

Un semplice contatore non va bene se ci sono più tipi di parentesi: `([)]` ha i conti giusti ma l’ordine sbagliato.

### Passi

1. Parti con una pila vuota.
2. Per ogni carattere: se è una parentesi aperta, mettila sulla pila.
3. Se è una chiusa, togli la cima della pila e controlla che sia la sua gemella; se non lo è, o la pila è vuota, rispondi no.
4. Ignora gli altri caratteri.
5. Alla fine rispondi sì solo se la pila è vuota.

```js
const coppie = { ')': '(', ']': '[', '}': '{' }

function bilanciate(testo) {
  const pila = []
  for (const c of testo) {
    if ('([{'.includes(c)) pila.push(c)
    else if (c in coppie && pila.pop() !== coppie[c]) return false
  }
  return pila.length === 0
}

for (const t of ['{[()]}', '([)]', '(()']) console.log(bilanciate(t) ? 'si' : 'no')
```

```python
COPPIE = {')': '(', ']': '[', '}': '{'}


def bilanciate(testo):
    pila = []
    for c in testo:
        if c in '([{':
            pila.append(c)
        elif c in COPPIE:
            if not pila or pila.pop() != COPPIE[c]:
                return False
    return not pila


for t in ['{[()]}', '([)]', '(()']:
    print('si' if bilanciate(t) else 'no')
```

```c
#include <stdbool.h>
#include <stdio.h>
#include <string.h>

static bool bilanciate(const char *testo) {
    char pila[64];
    int cima = 0;
    for (; *testo; testo++) {
        const char *aperte = "([{", *chiuse = ")]}";
        if (strchr(aperte, *testo)) {
            pila[cima++] = *testo;
        } else if (strchr(chiuse, *testo)) {
            if (cima == 0 || pila[--cima] != aperte[strchr(chiuse, *testo) - chiuse]) return false;
        }
    }
    return cima == 0;
}

int main(void) {
    const char *prove[] = {"{[()]}", "([)]", "(()"};
    for (int i = 0; i < 3; i++) puts(bilanciate(prove[i]) ? "si" : "no");
    return 0;
}
```

```uscita
si
no
no
```

## Comprimere e decomprimere con run-length {#stringa-run-length}
tipo: algoritmo
cosa: Sostituisce ogni serie di caratteri uguali con il carattere e il numero di ripetizioni: `aaab` diventa `a3b1`. La decompressione fa il percorso inverso.
tempo: O(n)
spazio: O(n)
cerca: rle run length encoding compressione ripetizioni sequenze caratteri uguali decode
livello: base

Funziona bene su testi con lunghe ripetizioni e peggiora quelli senza: `abc` diventa `a1b1c1`. Il formato qui non ammette cifre nel testo originale.

### Passi

1. Scorri il testo e, a ogni carattere, conta quanti uguali seguono.
2. Scrivi il carattere seguito dal conteggio e salta la serie.
3. Per decomprimere leggi un carattere non cifra.
4. Leggi le cifre che seguono come numero `n` e scrivi il carattere `n` volte.

```js
function comprimi(testo) {
  let risultato = ''
  for (let i = 0; i < testo.length;) {
    let j = i
    while (testo[j] === testo[i]) j++
    risultato += testo[i] + (j - i)
    i = j
  }
  return risultato
}

function decomprimi(testo) {
  return testo.replace(/(\D)(\d+)/g, (_, c, n) => c.repeat(Number(n)))
}

const compresso = comprimi('aaabccdddd')
console.log(compresso)
console.log(decomprimi(compresso))
```

```python
import re


def comprimi(testo):
    risultato = ''
    i = 0
    while i < len(testo):
        j = i
        while j < len(testo) and testo[j] == testo[i]:
            j += 1
        risultato += testo[i] + str(j - i)
        i = j
    return risultato


def decomprimi(testo):
    return re.sub(r'(\D)(\d+)', lambda m: m[1] * int(m[2]), testo)


compresso = comprimi('aaabccdddd')
print(compresso)
print(decomprimi(compresso))
```

```c
#include <ctype.h>
#include <stdio.h>

int main(void) {
    const char *testo = "aaabccdddd";
    char compresso[64];
    int scritti = 0;
    for (int i = 0; testo[i];) {
        int j = i;
        while (testo[j] == testo[i]) j++;
        scritti += snprintf(compresso + scritti, sizeof compresso - (size_t)scritti, "%c%d", testo[i], j - i);
        i = j;
    }
    printf("%s\n", compresso);
    for (int i = 0; compresso[i];) {
        char c = compresso[i++];
        int n = 0;
        while (isdigit((unsigned char)compresso[i])) n = n * 10 + (compresso[i++] - '0');
        for (int k = 0; k < n; k++) putchar(c);
    }
    printf("\n");
    return 0;
}
```

```uscita
a3b1c2d4
aaabccdddd
```

## Convertire un numero in numero romano {#stringa-intero-in-romano}
tipo: algoritmo
cosa: Scorre una tabella di valori in ordine decrescente, con anche 900, 400, 90, 40, 9 e 4, e per ognuno scrive il simbolo finché il numero lo contiene.
tempo: O(1)
spazio: O(1)
cerca: roman numerals numeri romani convertire intero MCMXCIV tabella simboli
livello: base
vedi: algoritmi.stringa-romano-in-intero, algoritmi.greedy-resto-monete

È un algoritmo greedy: le coppie come `CM` e `IV` nella tabella evitano di gestire a parte la sottrazione. Funziona per numeri da 1 a 3999.

### Passi

1. Prepara la tabella dei valori e dei simboli, dal più grande al più piccolo.
2. Per ogni voce della tabella, finché il numero è almeno quel valore, aggiungi il simbolo.
3. Sottrai il valore dal numero.
4. Quando il numero arriva a zero, il testo ottenuto è il numero romano.

```js
const valori = [1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1]
const simboli = ['M', 'CM', 'D', 'CD', 'C', 'XC', 'L', 'XL', 'X', 'IX', 'V', 'IV', 'I']

function inRomano(numero) {
  let testo = ''
  valori.forEach((valore, i) => {
    while (numero >= valore) {
      testo += simboli[i]
      numero -= valore
    }
  })
  return testo
}

console.log(inRomano(1994))
console.log(inRomano(2024))
```

```python
VALORI = [1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1]
SIMBOLI = ['M', 'CM', 'D', 'CD', 'C', 'XC', 'L', 'XL', 'X', 'IX', 'V', 'IV', 'I']


def in_romano(numero):
    testo = ''
    for valore, simbolo in zip(VALORI, SIMBOLI):
        while numero >= valore:
            testo += simbolo
            numero -= valore
    return testo


print(in_romano(1994))
print(in_romano(2024))
```

```c
#include <stdio.h>

static const int valori[] = {1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1};
static const char *simboli[] = {"M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"};

static void in_romano(int numero) {
    for (int i = 0; i < 13; i++) {
        while (numero >= valori[i]) {
            printf("%s", simboli[i]);
            numero -= valori[i];
        }
    }
    printf("\n");
}

int main(void) {
    in_romano(1994);
    in_romano(2024);
    return 0;
}
```

```uscita
MCMXCIV
MMXXIV
```

## Convertire un numero romano in numero {#stringa-romano-in-intero}
tipo: algoritmo
cosa: Somma il valore di ogni lettera, ma lo sottrae quando la lettera successiva vale di più, come la I in `IV`.
tempo: O(n)
spazio: O(1)
cerca: roman numerals da romano a intero parse MCMXCIV sottrazione valori lettere
livello: base
vedi: algoritmi.stringa-intero-in-romano

Non controlla che il numero romano sia scritto bene: `IIII` e `IC` vengono letti senza errori.

### Passi

1. Prepara una tabella con il valore di I, V, X, L, C, D, M.
2. Scorri il testo da sinistra a destra con un totale a zero.
3. Se il valore della lettera è minore di quello della lettera che segue, sottrailo dal totale.
4. Altrimenti sommalo.

```js
const valori = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }

function daRomano(testo) {
  let totale = 0
  for (let i = 0; i < testo.length; i++) {
    const valore = valori[testo[i]]
    const dopo = valori[testo[i + 1]] ?? 0
    totale += valore < dopo ? -valore : valore
  }
  return totale
}

console.log(daRomano('MCMXCIV'))
console.log(daRomano('MMXXIV'))
```

```python
VALORI = {'I': 1, 'V': 5, 'X': 10, 'L': 50, 'C': 100, 'D': 500, 'M': 1000}


def da_romano(testo):
    totale = 0
    for i, lettera in enumerate(testo):
        valore = VALORI[lettera]
        dopo = VALORI[testo[i + 1]] if i + 1 < len(testo) else 0
        totale += -valore if valore < dopo else valore
    return totale


print(da_romano('MCMXCIV'))
print(da_romano('MMXXIV'))
```

```c
#include <stdio.h>

static int valore(char lettera) {
    switch (lettera) {
        case 'I': return 1;
        case 'V': return 5;
        case 'X': return 10;
        case 'L': return 50;
        case 'C': return 100;
        case 'D': return 500;
        case 'M': return 1000;
        default: return 0;
    }
}

static int da_romano(const char *testo) {
    int totale = 0;
    for (int i = 0; testo[i]; i++) {
        int v = valore(testo[i]), dopo = valore(testo[i + 1]);
        totale += v < dopo ? -v : v;
    }
    return totale;
}

int main(void) {
    printf("%d\n%d\n", da_romano("MCMXCIV"), da_romano("MMXXIV"));
    return 0;
}
```

```uscita
1994
2024
```

## Cifrare un testo con il cifrario di Cesare {#stringa-cifrario-cesare}
tipo: algoritmo
cosa: Sposta ogni lettera di un numero fisso di posti nell’alfabeto, ricominciando da A dopo la Z; maiuscole e minuscole restano tali e gli altri caratteri non cambiano.
tempo: O(n)
spazio: O(n)
cerca: caesar cipher cifrario spostamento rot13 crittografia alfabeto cifrare decifrare
livello: base

Per decifrare usa lo spostamento opposto. Non è sicuro: ci sono solo 25 chiavi da provare. Il doppio modulo gestisce gli spostamenti negativi.

### Passi

1. Per ogni carattere, controlla se è una lettera e se è maiuscola o minuscola.
2. Calcola la posizione nell’alfabeto: lettera meno `A` (o `a`).
3. Aggiungi lo spostamento e riporta il risultato tra 0 e 25 con il modulo.
4. Riconverti la posizione in lettera; gli altri caratteri restano come sono.

```js
function cesare(testo, spostamento) {
  return [...testo].map((c) => {
    const base = c >= 'a' && c <= 'z' ? 97 : c >= 'A' && c <= 'Z' ? 65 : 0
    if (base === 0) return c
    const posizione = (((c.charCodeAt(0) - base + spostamento) % 26) + 26) % 26
    return String.fromCharCode(base + posizione)
  }).join('')
}

console.log(cesare('Ciao Mondo', 3))
console.log(cesare('Fldr Prqgr', -3))
```

```python
def cesare(testo, spostamento):
    risultato = []
    for c in testo:
        base = ord('a') if c.islower() else ord('A') if c.isupper() else None
        if base is None or not c.isascii():
            risultato.append(c)
        else:
            risultato.append(chr(base + (ord(c) - base + spostamento) % 26))
    return ''.join(risultato)


print(cesare('Ciao Mondo', 3))
print(cesare('Fldr Prqgr', -3))
```

```c
#include <ctype.h>
#include <stdio.h>

static void cesare(const char *testo, int spostamento, char *uscita) {
    for (; *testo; testo++, uscita++) {
        int c = (unsigned char)*testo;
        int base = islower(c) ? 'a' : isupper(c) ? 'A' : 0;
        *uscita = base ? (char)(base + ((c - base + spostamento) % 26 + 26) % 26) : (char)c;
    }
    *uscita = '\0';
}

int main(void) {
    char cifrato[32], chiaro[32];
    cesare("Ciao Mondo", 3, cifrato);
    cesare(cifrato, -3, chiaro);
    printf("%s\n%s\n", cifrato, chiaro);
    return 0;
}
```

```uscita
Fldr Prqgr
Ciao Mondo
```

## Trovare il prefisso comune più lungo {#stringa-prefisso-comune}
tipo: algoritmo
cosa: Parte dalla prima parola come prefisso e lo accorcia finché ogni altra parola non comincia con esso.
tempo: O(n · m)
spazio: O(1)
cerca: longest common prefix prefisso comune parole inizio autocompletamento
livello: base
vedi: strutture.sd-trie-completa

Con n parole lunghe al massimo m caratteri. L’elenco non deve essere vuoto.

### Passi

1. Prendi la prima parola come prefisso candidato.
2. Per ogni altra parola, controlla se comincia con il prefisso.
3. Se non comincia, togli l’ultima lettera dal prefisso e ricontrolla.
4. Alla fine il prefisso rimasto, anche vuoto, è quello comune.

```js
function prefissoComune(parole) {
  let prefisso = parole[0]
  for (const parola of parole.slice(1)) {
    while (!parola.startsWith(prefisso)) prefisso = prefisso.slice(0, -1)
  }
  return prefisso
}

console.log(prefissoComune(['fiore', 'fioraio', 'fiorista']))
```

```python
def prefisso_comune(parole):
    prefisso = parole[0]
    for parola in parole[1:]:
        while not parola.startswith(prefisso):
            prefisso = prefisso[:-1]
    return prefisso


print(prefisso_comune(['fiore', 'fioraio', 'fiorista']))
```

```c
#include <stdio.h>
#include <string.h>

int main(void) {
    const char *parole[] = {"fiore", "fioraio", "fiorista"};
    int lunghezza = (int)strlen(parole[0]);
    for (int i = 1; i < 3; i++) {
        int k = 0;
        while (k < lunghezza && parole[i][k] == parole[0][k]) k++;
        lunghezza = k;
    }
    printf("%.*s\n", lunghezza, parole[0]);
    return 0;
}
```

```uscita
fior
```

## Controllare se una parola è una rotazione {#stringa-rotazione}
tipo: algoritmo
cosa: Se `b` è una rotazione di `a`, allora `b` compare dentro `a` scritto due volte di seguito e le due parole hanno la stessa lunghezza.
tempo: O(n)
spazio: O(n)
cerca: rotation string rotazione ciclica ruotata concatenare doppia sottostringa
livello: medio
vedi: algoritmi.stringa-kmp, algoritmi.ricerca-ruotato

Il trucco evita di provare tutte le n rotazioni. Per il test di inclusione conviene una ricerca lineare come KMP.

### Passi

1. Se le lunghezze sono diverse, non è una rotazione.
2. Scrivi `a` due volte di seguito.
3. Cerca `b` dentro la stringa doppia.
4. Se la trovi, `b` è una rotazione di `a`.

```js
function rotazione(a, b) {
  return a.length === b.length && (a + a).includes(b)
}

console.log(rotazione('casale', 'alecas') ? 'si' : 'no')
console.log(rotazione('casale', 'lacase') ? 'si' : 'no')
```

```python
def rotazione(a, b):
    return len(a) == len(b) and b in a + a


print('si' if rotazione('casale', 'alecas') else 'no')
print('si' if rotazione('casale', 'lacase') else 'no')
```

```c
#include <stdbool.h>
#include <stdio.h>
#include <string.h>

static bool rotazione(const char *a, const char *b) {
    char doppia[64];
    if (strlen(a) != strlen(b)) return false;
    snprintf(doppia, sizeof doppia, "%s%s", a, a);
    return strstr(doppia, b) != NULL;
}

int main(void) {
    puts(rotazione("casale", "alecas") ? "si" : "no");
    puts(rotazione("casale", "lacase") ? "si" : "no");
    return 0;
}
```

```uscita
si
no
```

## Cercare una sottostringa con il metodo ingenuo {#stringa-ricerca-ingenua}
tipo: algoritmo
cosa: Prova ogni posizione del testo e confronta il modello carattere per carattere; è il punto di partenza e va bene per testi brevi.
tempo: O(n · m)
spazio: O(1)
cerca: naive string search brute force indexOf find sottostringa occorrenze forza bruta
livello: base
vedi: algoritmi.stringa-kmp, algoritmi.stringa-rabin-karp

Nella pratica usa le funzioni della libreria (`indexOf`, `find`, `strstr`): sono ottimizzate. Per testi molto lunghi o modelli ripetitivi passa a KMP o a Rabin-Karp.

### Passi

1. Per ogni posizione `i` del testo in cui il modello può ancora entrare:
2. confronta i caratteri del modello con quelli del testo a partire da `i`;
3. se tutti coincidono, registra `i`;
4. altrimenti passa alla posizione successiva.

```js
function cerca(testo, modello) {
  const trovati = []
  for (let i = 0; i + modello.length <= testo.length; i++) {
    let j = 0
    while (j < modello.length && testo[i + j] === modello[j]) j++
    if (j === modello.length) trovati.push(i)
  }
  return trovati
}

console.log(cerca('abababcabab', 'abab').join(' '))
```

```python
def cerca(testo, modello):
    trovati = []
    for i in range(len(testo) - len(modello) + 1):
        j = 0
        while j < len(modello) and testo[i + j] == modello[j]:
            j += 1
        if j == len(modello):
            trovati.append(i)
    return trovati


print(*cerca('abababcabab', 'abab'))
```

```c
#include <stdio.h>
#include <string.h>

int main(void) {
    const char *testo = "abababcabab", *modello = "abab";
    int n = (int)strlen(testo), m = (int)strlen(modello), primo = 1;
    for (int i = 0; i + m <= n; i++) {
        int j = 0;
        while (j < m && testo[i + j] == modello[j]) j++;
        if (j == m) {
            printf("%s%d", primo ? "" : " ", i);
            primo = 0;
        }
    }
    printf("\n");
    return 0;
}
```

```uscita
0 2 7
```
