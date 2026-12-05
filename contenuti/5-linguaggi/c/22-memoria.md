---
argomento: memoria
titolo: Memoria dinamica
intro: malloc, calloc, realloc e free, gli errori classici (perdite, doppio free, uso dopo free) e le funzioni memcpy, memmove e memset.
---

## Allocare memoria con malloc {#memoria-malloc}
sintassi: tipo *p = malloc(sizeof *p);
cosa: `malloc` riserva i byte richiesti nello heap e restituisce un puntatore, o `NULL` se non ce n’è. Il contenuto non è inizializzato.
cerca: malloc allocare memoria heap stdlib.h sizeof dinamica riservare
livello: base
vedi: c.memoria-malloc-array, c.memoria-free

`sizeof *p` calcola da solo la dimensione giusta: se cambi il tipo di `p` non devi toccare la chiamata. In C non serve convertire il risultato di `malloc`.

```c
#include <stdio.h>
#include <stdlib.h>

int *p = malloc(sizeof *p);
if (p == NULL) return 1;
*p = 42;
printf("%d\n", *p);
free(p);
```

```uscita
42
```

## Allocare un array di n elementi {#memoria-malloc-array}
sintassi: tipo *v = malloc(n * sizeof *v);
cosa: Si moltiplica il numero di elementi per la dimensione di uno. Il blocco si usa come un array normale con `v[i]`.
cerca: malloc array dinamico n elementi sizeof vettore allocare lista dimensione variabile
concetto: lista.crea
livello: base
vedi: c.memoria-calloc, c.memoria-realloc

Se `n` arriva dall’esterno, la moltiplicazione può andare in overflow: in quel caso usa `calloc`, che controlla.

```c
#include <stdio.h>
#include <stdlib.h>

int n = 5;
int *v = malloc(n * sizeof *v);
if (v == NULL) return 1;
for (int i = 0; i < n; i++) v[i] = i * i;
printf("%d %d\n", v[2], v[4]);
free(v);
```

```uscita
4 16
```

## Allocare memoria azzerata con calloc {#memoria-calloc}
sintassi: calloc(quanti, dimensioneElemento)
cosa: Come `malloc`, ma riempie il blocco di zeri e riceve numero e dimensione separati, così può rilevare l’overflow del prodotto.
cerca: calloc azzerata zero inizializzata allocare array contatori stdlib.h
livello: base
vedi: c.memoria-malloc-array

Gli zeri sono a livello di byte: per interi e `char` valgono 0; per i puntatori `NULL` su tutti i sistemi reali.

```c
#include <stdio.h>
#include <stdlib.h>

int *v = calloc(4, sizeof *v);
if (v == NULL) return 1;
printf("%d %d\n", v[0], v[3]);
free(v);
```

```uscita
0 0
```

## Ridimensionare un blocco con realloc {#memoria-realloc}
sintassi: nuovo = realloc(vecchio, nuovaDimensione)
cosa: Allarga o restringe il blocco, copiando i dati e restituendo un nuovo puntatore. Il vecchio può non essere più valido: usa il nuovo.
cerca: realloc ridimensionare allargare restringere blocco memoria puntatore temporaneo stdlib.h array dinamico crescere
livello: medio
vedi: c.array-dinamico-cresce

Non scrivere `v = realloc(v, …)`: se fallisce restituisce `NULL` e perdi il puntatore originale; usa una variabile temporanea. Con `NULL` come primo argomento `realloc` equivale a `malloc`.

```c
#include <stdio.h>
#include <stdlib.h>

int *v = malloc(2 * sizeof *v);
if (v == NULL) return 1;
v[0] = 1; v[1] = 2;
int *nuovo = realloc(v, 4 * sizeof *v);
if (nuovo == NULL) { free(v); return 1; }
v = nuovo;
v[2] = 3; v[3] = 4;
printf("%d %d %d %d\n", v[0], v[1], v[2], v[3]);
free(v);
```

```uscita
1 2 3 4
```

## Controllare se l’allocazione è riuscita {#memoria-controlla-null}
sintassi: if (p == NULL) { … }
cosa: Quando la memoria finisce, `malloc` e le sue sorelle restituiscono `NULL`. Controllalo sempre prima di scrivere nel blocco, altrimenti il programma si interrompe.
cerca: malloc NULL memoria esaurita out of memory controllo fallimento allocazione errore ENOMEM
concetto: errore.risultato
livello: base
vedi: c.memoria-malloc

Il controllo non è un dettaglio: un puntatore `NULL` dereferenziato causa un crash o, peggio, un comportamento indefinito.

```c
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    size_t troppo = (size_t)-1 / 2;
    char *p = malloc(troppo);
    if (p == NULL) {
        puts("memoria esaurita: operazione annullata");
    } else {
        free(p);
    }
}
```

```uscita
memoria esaurita: operazione annullata
```

## Liberare la memoria con free {#memoria-free}
sintassi: free(p); p = NULL;
cosa: `free` restituisce il blocco al sistema. Dopo, il puntatore non è più valido: assegnargli `NULL` evita di usarlo per errore. `free(NULL)` non fa niente.
cerca: free liberare memoria deallocare rilasciare puntatore NULL dangling stdlib.h
livello: base
vedi: c.memoria-doppio-free, c.memoria-uso-dopo-free

Ogni `malloc`, `calloc` o `realloc` riuscito deve avere un solo `free`, sullo stesso puntatore restituito.

```c
#include <stdio.h>
#include <stdlib.h>

int *p = malloc(sizeof *p);
if (p == NULL) return 1;
*p = 7;
free(p);
p = NULL;
free(p);   /* free(NULL) è innocuo */
puts(p == NULL ? "liberato" : "ancora valido");
```

```uscita
liberato
```

## Riconoscere una perdita di memoria {#memoria-perdita}
sintassi: malloc senza free corrispondente
cosa: Una perdita (memory leak) avviene quando l’ultimo puntatore a un blocco sparisce senza `free`. La memoria resta occupata fino alla fine del programma.
cerca: memory leak perdita memoria dimenticare free valgrind AddressSanitizer fuga
livello: medio
prova: fermo
vedi: c.memoria-free, c.debug-valgrind

Il programma sembra funzionare e consuma sempre più memoria: nei processi che durano a lungo è un guasto grave. Gli strumenti `valgrind` e `-fsanitize=leak` le trovano.

```c
#include <stdlib.h>

void funzione(void) {
    int *dati = malloc(100 * sizeof *dati);
    if (dati == NULL) return;
    dati[0] = 1;
}   /* dati esce di visibilità senza free: 400 byte persi */

int main(void) {
    for (int i = 0; i < 1000; i++) funzione();
}
```

## Evitare il doppio free {#memoria-doppio-free}
sintassi: free(p); free(p);   // errore
cosa: Liberare due volte lo stesso blocco è un comportamento indefinito: di solito termina con un errore tipo `double free detected`, a volte corrompe lo heap in silenzio.
cerca: double free doppio errore heap corruzione crash liberare due volte invalid
livello: medio
prova: fermo
vedi: c.memoria-free

La difesa più semplice è impostare `p = NULL` subito dopo `free`: un secondo `free(NULL)` è lecito.

```c
#include <stdlib.h>

int main(void) {
    int *p = malloc(sizeof *p);
    free(p);
    free(p);   /* errore: il blocco è già stato liberato */
}
```

## Evitare di usare memoria dopo free {#memoria-uso-dopo-free}
sintassi: free(p); *p   // errore
cosa: Dopo `free` il puntatore resta con lo stesso indirizzo ma il blocco non è più tuo: leggerlo o scriverlo è un comportamento indefinito, spesso senza errori visibili.
cerca: use after free dangling pointer puntatore penzolante memoria liberata errore indefinito sicurezza
livello: medio
prova: fermo
vedi: c.memoria-free, c.debug-asan

È una delle cause più frequenti di vulnerabilità. AddressSanitizer la segnala subito.

```c
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int *p = malloc(sizeof *p);
    *p = 5;
    free(p);
    printf("%d\n", *p);   /* errore: p punta a memoria liberata */
}
```

## Copiare byte con memcpy {#memoria-memcpy}
sintassi: memcpy(destinazione, origine, byte)
cosa: Copia un numero di byte da una zona di memoria a un’altra. Le due zone non devono sovrapporsi.
cerca: memcpy copiare memoria byte blocco parte string.h porzione copia
livello: base
vedi: c.memoria-memmove, c.array-copia

Il terzo argomento è in byte, non in elementi: per `n` elementi di tipo `int` usa `n * sizeof(int)`.

```c
#include <stdio.h>
#include <string.h>

int origine[] = {1, 2, 3, 4, 5};
int parte[3];
memcpy(parte, origine + 1, sizeof parte);
printf("%d %d %d\n", parte[0], parte[1], parte[2]);
```

```uscita
2 3 4
```

## Spostare byte tra zone sovrapposte con memmove {#memoria-memmove}
sintassi: memmove(destinazione, origine, byte)
cosa: Come `memcpy`, ma funziona anche quando origine e destinazione si sovrappongono. Serve per inserire o togliere elementi in un array.
cerca: memmove sovrapposizione overlap spostare shift inserire elemento array string.h
livello: medio
vedi: c.memoria-memcpy

Se non sei sicuro che le zone siano separate, usa `memmove`: costa poco ed evita comportamenti indefiniti.

```c
#include <stdio.h>
#include <string.h>

char testo[] = "abcdef";
memmove(testo + 2, testo, 4);
printf("%s\n", testo);
```

```uscita
ababcd
```

## Riempire la memoria con memset {#memoria-memset}
sintassi: memset(destinazione, valore, byte)
cosa: Scrive lo stesso valore in ogni byte del blocco. Si usa per azzerare buffer o riempirli di un carattere.
cerca: memset riempire azzerare buffer inizializzare byte string.h zero carattere
livello: base
vedi: c.memoria-calloc

Lavora byte per byte: `memset(v, 1, n * sizeof *v)` su un array di `int` mette 0x01010101 in ogni elemento, non 1. Per valori diversi da 0 e -1 usa un ciclo.

```c
#include <stdio.h>
#include <string.h>

char buffer[8];
memset(buffer, '*', sizeof buffer - 1);
buffer[7] = '\0';
printf("%s\n", buffer);
```

```uscita
*******
```
