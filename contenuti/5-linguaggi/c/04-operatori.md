---
argomento: operatori
titolo: Operatori
intro: Aritmetici, di confronto, logici e sui bit, con le trappole tipiche di C.
---

## Operatori aritmetici {#aritmetici}
sintassi: + - * / %
cosa: Le quattro operazioni e il resto della divisione. Tra due interi la divisione dà un intero.
cerca: somma sottrazione moltiplicazione divisione modulo operazioni matematiche aritmetica
concetto: operatore.aritmetici
livello: base
vedi: c.divisione-intera, c.resto

```c
#include <stdio.h>

int a = 17, b = 5;
printf("%d %d %d %d %d\n", a + b, a - b, a * b, a / b, a % b);
```

```uscita
22 12 85 3 2
```

## Divisione tra interi {#divisione-intera}
sintassi: a / b · (double)a / b
cosa: Con due interi la divisione scarta la parte decimale, verso lo zero. Perché il risultato sia decimale è sufficiente che uno dei due operandi lo sia.
cerca: divisione intera troncamento decimali double cast risultato sbagliato
livello: base

Dividere per zero un intero è comportamento indefinito e di solito termina il programma.

```c
#include <stdio.h>

printf("%d\n", 7 / 2);
printf("%.1f\n", 7 / 2.0);
printf("%d\n", -7 / 2);
```

```uscita
3
3.5
-3
```

## Il resto della divisione {#resto}
sintassi: a % b
cosa: Restituisce il resto di una divisione tra interi. Il segno del risultato segue quello del dividendo.
cerca: modulo resto modulus remainder pari dispari divisibile percento
concetto: operatore.resto
livello: base
vedi: c.numero-pari

`%` non funziona con i decimali: per quelli esiste `fmod` di `<math.h>`.

```c
#include <stdio.h>

printf("%d %d %d\n", 17 % 5, -7 % 3, 7 % -3);
```

```uscita
2 -1 1
```

## Incrementare e decrementare {#incremento}
sintassi: ++i · i++ · --i · i--
cosa: Aggiunge o toglie uno. In forma prefissa (`++i`) restituisce il valore nuovo, in forma suffissa (`i++`) quello precedente.
cerca: incremento decremento plus plus ++ -- contatore pre post
concetto: operatore.incrementa
livello: base

Evita di usare la stessa variabile più volte nella stessa espressione con `++`: il risultato può essere indefinito.

```c
#include <stdio.h>

int i = 5;
printf("%d\n", i++);
printf("%d\n", i);
printf("%d\n", ++i);
```

```uscita
5
6
7
```

## Assegnazioni composte {#assegnazione-composta}
sintassi: x += y · -= · *= · /= · %= · <<= · >>= · &= · |= · ^=
cosa: `x += y` equivale a `x = x + y`, ma `x` viene valutata una volta sola. Esistono per tutti gli operatori aritmetici e sui bit.
cerca: += -= *= /= assegnazione composta abbreviata aggiornare variabile
livello: base

```c
#include <stdio.h>

int x = 2;
x += 3;
x *= 2;
x -= 4;
x /= 2;
x <<= 3;
printf("%d\n", x);
```

```uscita
24
```

## Confrontare due valori {#confronto}
sintassi: == != < > <= >=
cosa: Gli operatori di confronto restituiscono `1` se il confronto è vero e `0` se è falso, come interi.
cerca: uguale diverso maggiore minore confronto comparison uguaglianza
concetto: operatore.confronto
livello: base
vedi: c.confronta-strcmp

Non confrontare testi con `==`: confronteresti gli indirizzi. Scrivere `if (a = b)` assegna invece di confrontare: il compilatore avvisa con `-Wall`.

```c
#include <stdio.h>

int a = 5, b = 8;
printf("%d %d %d %d %d %d\n", a == b, a != b, a < b, a > b, a <= 5, b >= 9);
```

```uscita
0 1 1 0 1 0
```

## Operatori logici {#logici}
sintassi: a && b · a || b · !a
cosa: `&&` è vero se lo sono entrambi, `||` se lo è almeno uno, `!` inverte. La valutazione si ferma appena il risultato è noto.
cerca: and or not logici booleani cortocircuito short circuit && ||
concetto: operatore.logici
livello: base

Il cortocircuito protegge dagli errori: nell’esempio la divisione non viene mai eseguita.

```c
#include <stdio.h>

int eta = 20, divisore = 0;
bool socio = false;
printf("%d %d %d\n", eta >= 18 && socio, eta >= 18 || socio, !socio);
bool ok = divisore != 0 && 10 / divisore > 1;
printf("%d\n", ok);
```

```uscita
0 1 1
0
```

## Operazioni sui bit {#bit-a-bit}
sintassi: a & b · a | b · a ^ b · ~a · a << n · a >> n
cosa: AND, OR, XOR, NOT e spostamenti lavorano su ogni bit dei numeri interi. Si usano con tipi `unsigned` per evitare sorprese.
cerca: bitwise and or xor not shift maschera bit binario operatori bit
concetto: operatore.bit
livello: medio
vedi: c.flag-bit

```c
#include <stdio.h>

unsigned int a = 0b1100, b = 0b1010;
printf("%u %u %u\n", a & b, a | b, a ^ b);
printf("%u %u\n", a << 2, a >> 2);
printf("%u\n", ~a & 0xF);
```

```uscita
8 14 6
48 3
3
```

## Impostare, togliere e leggere un bit {#flag-bit}
sintassi: x |= 1u << n · x &= ~(1u << n) · x ^= 1u << n
cosa: Con una maschera `1u << n` puoi accendere un bit con `|=`, spegnerlo con `&= ~`, invertirlo con `^=` e leggerlo con `>>` e `& 1`.
cerca: flag bit maschera permessi set clear toggle test bit opzioni
livello: medio

```c
#include <stdio.h>

unsigned int permessi = 0;
permessi |= 1u << 2;
permessi |= 1u << 0;
permessi &= ~(1u << 0);
permessi ^= 1u << 1;
printf("%u %u\n", permessi, (permessi >> 2) & 1);
```

```uscita
6 1
```

## Scegliere un valore in una riga {#ternario}
sintassi: condizione ? valore_se_vera : valore_se_falsa
cosa: L’operatore ternario è un’espressione: valuta la condizione e restituisce uno dei due valori. Va bene per scelte semplici.
cerca: ternario condizione operatore ?: if inline scelta rapida
concetto: operatore.ternario
livello: base

```c
#include <stdio.h>

int eta = 17;
const char *stato = eta >= 18 ? "maggiorenne" : "minorenne";
printf("%s\n", stato);
```

```uscita
minorenne
```

## La precedenza degli operatori {#precedenza}
sintassi: moltiplicativi > additivi > confronto > && > || > ?: > =
cosa: Gli operatori seguono un ordine fisso: `*` e `/` prima di `+` e `-`, i confronti prima di `&&`. Le parentesi lo cambiano e chiariscono l’intento.
cerca: precedenza priorità associatività parentesi ordine di valutazione operatori
livello: medio

Una trappola classica: `==` ha precedenza maggiore di `&`, quindi `x & 1 == 1` significa `x & (1 == 1)`. Metti sempre le parentesi con le operazioni sui bit.

```c
#include <stdio.h>

printf("%d\n", 2 + 3 * 4);
printf("%d\n", (2 + 3) * 4);
printf("%d\n", 1 + 2 == 3 && 4 > 3);
```

```uscita
14
20
1
```
