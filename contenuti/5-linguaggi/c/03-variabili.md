---
argomento: variabili
titolo: Variabili, costanti e tipi
intro: Tipi interi e decimali, costanti, conversioni e le novità di C23 per i tipi.
---

## Dichiarare una variabile {#variabile-dichiara}
sintassi: tipo nome = valore;
cosa: In C ogni variabile ha un tipo fisso, scelto alla dichiarazione. Senza valore iniziale una variabile locale contiene un valore casuale.
cerca: dichiarare variabile int double char tipo assegnare inizializzare
concetto: variabile.dichiara
livello: base
vedi: c.valore-iniziale

```c
#include <stdio.h>

int quantita = 3;
double prezzo = 1.5;
char iniziale = 'A';
printf("%d %.1f %c\n", quantita, prezzo, iniziale);
```

```uscita
3 1.5 A
```

## Scegliere il tipo intero {#tipi-interi}
sintassi: char · short · int · long · long long (con o senza unsigned)
cosa: I tipi interi si differenziano per dimensione. `int` è quello di uso generale; con `unsigned` non ammettono valori negativi.
cerca: int short long byte dimensione unsigned signed numeri interi tipi
livello: base
vedi: c.stdint-larghezza-fissa

Le dimensioni cambiano con la piattaforma: `long` ha 4 byte su Windows e 8 su Linux a 64 bit.

```c
#include <stdio.h>

printf("char: %zu\n", sizeof(char));
printf("short: %zu\n", sizeof(short));
printf("int: %zu\n", sizeof(int));
printf("long long: %zu\n", sizeof(long long));
```

```uscita
char: 1
short: 2
int: 4
long long: 8
```

## Interi a larghezza fissa con stdint.h {#stdint-larghezza-fissa}
sintassi: int8_t … int64_t · uint8_t … uint64_t
cosa: Con `<stdint.h>` scegli esattamente quanti bit occupa un intero. Per stamparli servono le macro `PRI…` di `<inttypes.h>`.
cerca: int32_t uint8_t uint64_t inttypes PRId32 larghezza fissa portabile bit
livello: medio

```c
#include <inttypes.h>
#include <stdint.h>
#include <stdio.h>

uint8_t byte = 255;
int32_t saldo = -42;
uint64_t grande = 10000000000ULL;
printf("%" PRIu8 " %" PRId32 " %" PRIu64 "\n", byte, saldo, grande);
```

```uscita
255 -42 10000000000
```

## float, double e imprecisione {#float-double}
sintassi: float · double · printf("%f", valore)
cosa: `double` ha circa 15 cifre significative, `float` circa 7. Molti decimali, come `0.1`, non sono rappresentabili esattamente.
cerca: virgola mobile decimali float double precisione arrotondamento 0.1 0.2 confronto
livello: base

Non confrontare decimali con `==`: controlla che la differenza sia minore di una tolleranza.

```c
#include <stdio.h>

float f = 0.1f;
double d = 0.1;
printf("%.10f\n%.10f\n", f, d);
printf("%d\n", 0.1 + 0.2 == 0.3);
```

```uscita
0.1000000015
0.1000000000
0
```

## Il tipo char e i caratteri {#char-carattere}
sintassi: char lettera = 'A';
cosa: `char` è un intero piccolo che contiene il codice di un carattere. Con `%c` si stampa il carattere, con `%d` il codice.
cerca: carattere ascii codice char apici singoli lettera byte
livello: base

Il carattere si scrive fra apici singoli (`'A'`), il testo fra doppi (`"A"`): sono tipi diversi.

```c
#include <stdio.h>

char lettera = 'A';
printf("%c %d\n", lettera, lettera);
printf("%c\n", lettera + 2);
```

```uscita
A 65
C
```

## I booleani con bool, true e false {#bool-c23}
sintassi: bool · true · false
cosa: Da C23 `bool`, `true` e `false` sono parole chiave del linguaggio. Una conversione a `bool` dà `1` per qualunque valore diverso da zero.
cerca: booleano bool stdbool true false vero falso _Bool
livello: base
da: C23

Prima di C23 serviva `#include <stdbool.h>`, che resta valido.

```c
#include <stdio.h>

bool attivo = true;
bool vuoto = false;
printf("%d %d\n", attivo, vuoto);
printf("%d\n", (bool)42);
```

```uscita
1 0
1
```

## Dichiarare una costante con const {#costante-const}
sintassi: const tipo nome = valore;
cosa: `const` impedisce di modificare la variabile dopo l’inizializzazione: il compilatore segnala un errore se provi ad assegnarle un altro valore.
cerca: costante const immutabile sola lettura read only non modificabile
concetto: variabile.costante
livello: base
vedi: c.costante-constexpr, c.prep-define-costante

In C una variabile `const` non è una costante di compilazione: non si può usare come dimensione di un array statico (vedi `constexpr`).

```c
#include <stdio.h>

const int giorni_settimana = 7;
printf("%d\n", giorni_settimana * 4);
```

```uscita
28
```

## Costanti di compilazione con constexpr {#costante-constexpr}
sintassi: constexpr tipo nome = valore;
cosa: Dichiara una vera costante nota al compilatore, utilizzabile ovunque serva un’espressione costante, come la dimensione di un array.
cerca: constexpr costante compile time dimensione array espressione costante
concetto: variabile.costante
livello: medio
da: C23

```c
#include <stdio.h>

constexpr int righe = 3;
int tabella[righe][2] = {{1, 2}, {3, 4}, {5, 6}};
printf("%zu\n", sizeof tabella / sizeof tabella[0]);
```

```uscita
3
```

## Lasciare dedurre il tipo con auto {#auto-c23}
sintassi: auto nome = valore;
cosa: Con `auto` il compilatore deduce il tipo dal valore iniziale. Serve sempre un inizializzatore.
cerca: auto type inference tipo dedotto var inferenza
concetto: variabile.tipo-inferito
livello: medio
da: C23

Prima di C23 `auto` era una parola chiave inutile (classe di memoria): il significato è cambiato.

```c
#include <stdio.h>

auto quantita = 5;
auto prezzo = 2.5;
auto nome = "Anna";
printf("%d %.1f %s\n", quantita, prezzo, nome);
```

```uscita
5 2.5 Anna
```

## Ricavare un tipo con typeof {#typeof-c23}
sintassi: typeof(espressione) · typeof(tipo)
cosa: Diventa il tipo di un’espressione senza valutarla. Utile nelle macro per dichiarare variabili dello stesso tipo di un argomento.
cerca: typeof tipo di espressione macro generica decltype tipo dedotto
concetto: variabile.tipo-di
livello: avanzato
da: C23

```c
#include <stdio.h>

int a = 5;
typeof(a) b = 7;
typeof(a * 1.5) c = 2.5;
printf("%d %.1f %zu\n", b, c, sizeof c);
```

```uscita
7 2.5 8
```

## Misurare le dimensioni con sizeof {#sizeof-misura}
sintassi: sizeof(tipo) · sizeof espressione
cosa: Restituisce la dimensione in byte di un tipo o di una variabile, come `size_t`. Si stampa con `%zu`.
cerca: sizeof dimensione byte size_t memoria quanto occupa
livello: base
vedi: c.array-lunghezza

Su un array dichiarato nello stesso blocco `sizeof` dà i byte di tutto l’array, non di un puntatore.

```c
#include <stdio.h>

int numeri[10];
double d = 0;
printf("%zu %zu %zu\n", sizeof(int), sizeof d, sizeof numeri);
```

```uscita
4 8 40
```

## Convertire un valore con un cast {#cast-conversioni}
sintassi: (tipo)espressione
cosa: Converte un valore in un altro tipo. Tra due interi la divisione scarta i decimali; con un cast a `double` il risultato è esatto.
cerca: cast conversione tipo double int troncamento implicita casting
concetto: variabile.converti-tipo
livello: base
vedi: c.divisione-intera

```c
#include <stdio.h>

int a = 7, b = 2;
double pi = 3.99;
printf("%d\n", a / b);
printf("%.2f\n", (double)a / b);
printf("%d\n", (int)pi);
```

```uscita
3
3.50
3
```

## Conoscere i limiti dei tipi {#limiti-tipi}
sintassi: INT_MAX · INT_MIN · UINT_MAX · DBL_MAX
cosa: `<limits.h>` definisce il minimo e il massimo dei tipi interi, `<float.h>` quelli dei decimali.
cerca: limits.h float.h INT_MAX INT_MIN massimo minimo valore limite intervallo
livello: medio

Superare `INT_MAX` con un `int` ha comportamento indefinito: non fa il giro da solo.

```c
#include <float.h>
#include <limits.h>
#include <stdio.h>

printf("%d\n", INT_MAX);
printf("%d\n", INT_MIN);
printf("%u\n", UINT_MAX);
printf("%d\n", CHAR_BIT);
printf("%e\n", DBL_MAX);
```

```uscita
2147483647
-2147483648
4294967295
8
1.797693e+308
```

## Il valore iniziale delle variabili {#valore-iniziale}
sintassi: int n; · static int n;
cosa: Le variabili globali e `static` partono da zero. Le locali senza inizializzatore contengono un valore indeterminato: leggerle è un errore.
cerca: inizializzazione indeterminato garbage globale static zero non inizializzata
livello: medio

```c
#include <stdio.h>

int contatore;
static double totale;

int main(void) {
    printf("%d %.1f\n", contatore, totale);
    return 0;
}
```

```uscita
0 0.0
```

## Rappresentare l’assenza di valore con nullptr {#nullptr-c23}
sintassi: nullptr
cosa: `nullptr` è il puntatore nullo di C23: ha un tipo suo e non si confonde con l’intero `0`, a differenza di `NULL` nelle versioni precedenti.
cerca: nullptr NULL puntatore nullo vuoto nil nessun valore
concetto: variabile.nullo
livello: base
da: C23
vedi: c.controlla-null

Il tipo di `nullptr` si scrive `typeof(nullptr)` (o `nullptr_t` con `<stddef.h>`). Nel codice che deve compilare anche con standard più vecchi usa `NULL`.

```c
#include <stdio.h>

int *p = nullptr;
if (p == nullptr) {
    puts("puntatore vuoto");
}
```

```uscita
puntatore vuoto
```

## Controllare se un puntatore è NULL {#controlla-null}
sintassi: if (puntatore == NULL)
cosa: Molte funzioni restituiscono `NULL` per dire «non c’è»: `getenv`, `malloc`, `strchr`, `fopen`. Controlla prima di usare il risultato.
cerca: NULL controllo puntatore nullo getenv valore mancante verificare null check segmentation fault
concetto: variabile.controlla-nullo
livello: base
vedi: c.memoria-controlla-null, c.puntatore-restituisci-elemento

Dereferenziare `NULL` è un comportamento indefinito: di solito il programma termina con un segmentation fault.

```c
#include <stdio.h>
#include <stdlib.h>

const char *valore = getenv("VARIABILE_INESISTENTE");
if (valore == NULL) {
    puts("non impostata");
} else {
    puts(valore);
}
```

```uscita
non impostata
```

## Scrivere numeri in binario, esadecimale e ottale {#letterali-numerici}
sintassi: 0b1010 · 0xFF · 017 · 1'000'000
cosa: Il prefisso `0b` dà un binario, `0x` un esadecimale, `0` un ottale. In C23 l’apice singolo separa le cifre per leggerle meglio.
cerca: binario esadecimale ottale letterale prefisso 0x 0b separatore cifre
livello: medio
da: C23

Attenzione: `017` vale 15, non 17. Uno zero iniziale significa ottale.

```c
#include <stdio.h>

int binario = 0b1010;
int esadecimale = 0xFF;
int ottale = 017;
int milione = 1'000'000;
printf("%d %d %d %d\n", binario, esadecimale, ottale, milione);
```

```uscita
10 255 15 1000000
```

## Numeri senza segno e riavvolgimento {#unsigned-riavvolgimento}
sintassi: unsigned int numero;
cosa: Un intero `unsigned` non va mai sotto zero: scendendo da `0` torna al massimo, in modo ben definito. Con `int` l’overflow invece è comportamento indefinito.
cerca: unsigned wraparound underflow overflow senza segno modulo size_t
livello: medio
vedi: c.overflow-controllato

```c
#include <stdio.h>

unsigned int numero = 0;
--numero;
printf("%u\n", numero);
```

```uscita
4294967295
```
