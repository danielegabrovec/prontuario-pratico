---
argomento: puntatori
titolo: Puntatori
intro: Indirizzi, dereferenziazione, puntatori e array, aritmetica, const e restrict.
---

## Ottenere un indirizzo e leggere il valore con * {#puntatore-base}
sintassi: int *p = &variabile; *p
cosa: `&` restituisce l’indirizzo di una variabile; `*` davanti a un puntatore legge o modifica il valore a cui punta.
cerca: puntatore pointer indirizzo address dereferenziare operatore & * dichiarare memoria
livello: base
vedi: c.parametro-puntatore, c.controlla-null

Per stampare un indirizzo usa `%p` con il puntatore convertito in `void *`. Un puntatore non inizializzato contiene un valore casuale: assegnagli sempre qualcosa o `NULL`.

```c
#include <stdio.h>

int numero = 5;
int *p = &numero;
printf("%d\n", *p);
*p = 8;
printf("%d\n", numero);
```

```uscita
5
8
```

## Usare un array come puntatore {#puntatore-array}
sintassi: int *p = array;  p[i]  ·  *(p + i)
cosa: Il nome di un array, nella maggior parte delle espressioni, diventa un puntatore al primo elemento: `p[i]` e `*(p + i)` sono la stessa cosa.
cerca: array puntatore decay primo elemento indice sottoscrizione &v[0] equivalenza
livello: base
vedi: c.puntatore-aritmetica, c.puntatore-sizeof

Un array però non è un puntatore: `sizeof` e `&` danno risultati diversi.

```c
#include <stdio.h>

int v[] = {10, 20, 30};
int *p = v;
printf("%d %d\n", p[1], *(p + 2));
printf("%d\n", p == &v[0]);
```

```uscita
20 30
1
```

## Spostarsi con l’aritmetica dei puntatori {#puntatore-aritmetica}
sintassi: p + n · p - n · fine - inizio
cosa: Sommare `n` a un puntatore lo sposta di `n` elementi, non di `n` byte. La differenza tra due puntatori allo stesso array è il numero di elementi che li separa.
cerca: aritmetica puntatori somma sottrazione ptrdiff_t distanza elementi sizeof incremento
livello: medio
vedi: c.puntatore-scorri

Il risultato di `p - q` ha tipo `ptrdiff_t` e si stampa con `%td`. L’aritmetica è valida solo dentro l’array, o un elemento oltre la fine.

```c
#include <stddef.h>
#include <stdio.h>

int v[] = {10, 20, 30, 40};
int *inizio = v;
int *fine = v + 3;
printf("%d\n", *(inizio + 2));
ptrdiff_t distanza = fine - inizio;
printf("%td\n", distanza);
```

```uscita
30
3
```

## Scorrere un array con un puntatore {#puntatore-scorri}
sintassi: for (int *p = array; p < array + n; p++)
cosa: Un puntatore parte dal primo elemento e avanza finché non raggiunge la fine; `*p` dà l’elemento corrente.
cerca: scorrere iterare array puntatore ciclo for fine sentinella attraversare elementi
livello: medio
vedi: c.puntatore-aritmetica

La condizione usa `<` perché `array + n` punta oltre l’ultimo elemento: confrontarlo è lecito, leggerlo no.

```c
#include <stdio.h>

int v[] = {3, 5, 8};
int totale = 0;
for (int *p = v; p < v + 3; p++) totale += *p;
printf("%d\n", totale);
```

```uscita
16
```

## Usare un puntatore a puntatore {#puntatore-doppio}
sintassi: int **pp = &p;  *pp = …  **pp
cosa: Serve quando una funzione deve modificare un puntatore del chiamante, per esempio per assegnargli memoria appena allocata.
cerca: puntatore a puntatore doppio ** doppio puntatore allocare funzione modificare puntatore pp
livello: medio
vedi: c.parametro-puntatore

Lo stesso schema vale per gli array di testi: `char **argv` è un array di puntatori a `char`.

```c
#include <stdio.h>
#include <stdlib.h>

int crea(int **dove, int valore) {
    *dove = malloc(sizeof **dove);
    if (*dove == NULL) return -1;
    **dove = valore;
    return 0;
}

int main(void) {
    int *p = NULL;
    if (crea(&p, 42) == 0) printf("%d\n", *p);
    free(p);
}
```

```uscita
42
```

## Impedire modifiche ai dati con const {#puntatore-a-const}
sintassi: const int *p
cosa: Un puntatore a `const` può leggere ma non modificare ciò a cui punta; il puntatore stesso può invece essere spostato. Si usa nei parametri di sola lettura.
cerca: const puntatore sola lettura parametro dati costanti const int read only
livello: base
vedi: c.puntatore-const-indirizzo

Scrivere `v[0] = 1` nella funzione sarebbe un errore di compilazione. Qui `const` documenta e fa rispettare la promessa di non toccare l’array.

```c
#include <stdio.h>

int somma(const int *v, int n) {
    int totale = 0;
    for (int i = 0; i < n; i++) totale += v[i];
    return totale;
}

int main(void) {
    int voti[] = {18, 25, 30};
    printf("%d\n", somma(voti, 3));
}
```

```uscita
73
```

## Bloccare l’indirizzo con un puntatore const {#puntatore-const-indirizzo}
sintassi: int *const p = &variabile;
cosa: Con `const` dopo l’asterisco il puntatore non può più essere riassegnato, ma il valore a cui punta resta modificabile.
cerca: const pointer puntatore costante indirizzo fisso int *const riassegnare differenza int const
livello: medio
vedi: c.puntatore-a-const

Si legge da destra a sinistra: `int *const p` è un puntatore costante a `int`; `const int *p` è un puntatore a `int` costante.

```c
#include <stdio.h>

int a = 1, b = 2;
int *const p = &a;
*p = 10;
/* p = &b; darebbe errore: p non si può riassegnare */
printf("%d %d\n", a, b);
```

```uscita
10 2
```

## Escludere la sovrapposizione con restrict {#puntatore-restrict}
sintassi: void f(int *restrict a, const int *restrict b)
cosa: `restrict` dice al compilatore che, durante la funzione, quell’oggetto è raggiunto solo da quel puntatore: può ottimizzare di più. Se la promessa è falsa, il comportamento è indefinito.
cerca: restrict aliasing sovrapposizione ottimizzazione puntatori C99 memcpy alias
livello: avanzato
da: C99
vedi: c.puntatore-a-const

È la differenza tra `memcpy` (restrict, regioni che non si sovrappongono) e `memmove` (regioni anche sovrapposte).

```c
#include <stdio.h>

void copia(int *restrict dest, const int *restrict src, int n) {
    for (int i = 0; i < n; i++) dest[i] = src[i];
}

int main(void) {
    int a[] = {1, 2, 3}, b[3];
    copia(b, a, 3);
    printf("%d %d %d\n", b[0], b[1], b[2]);
}
```

```uscita
1 2 3
```

## Dimensione di un array e di un puntatore {#puntatore-sizeof}
sintassi: sizeof array  ·  sizeof puntatore
cosa: In una funzione un parametro array è in realtà un puntatore: `sizeof` restituisce la dimensione del puntatore, non quella dell’array. La lunghezza va passata a parte.
cerca: sizeof array puntatore parametro decay lunghezza numero elementi dimensione errore classico
livello: medio
vedi: c.puntatore-array

Per contare gli elementi di un array locale usa `sizeof v / sizeof v[0]`. Il valore del puntatore (8 qui) dipende dal sistema: 8 byte su 64 bit.

```c
#include <stdio.h>

void misura(int *v) { printf("parametro: %zu\n", sizeof v); }

int main(void) {
    int voti[3] = {18, 25, 30};
    printf("array: %zu\n", sizeof voti);
    misura(voti);
}
```

```uscita
array: 12
parametro: 8
```

## Restituire un puntatore a un elemento {#puntatore-restituisci-elemento}
sintassi: tipo *trova(…) { … return &v[i]; … return NULL; }
cosa: Una funzione di ricerca può restituire l’indirizzo dell’elemento trovato, o `NULL` se manca: il chiamante lo legge o lo modifica sul posto.
cerca: restituire puntatore ricerca trova elemento NULL non trovato indirizzo array funzione
livello: medio
vedi: c.controlla-null

Non restituire mai l’indirizzo di una variabile locale: sparisce quando la funzione termina e il puntatore resta penzolante.

```c
#include <stdio.h>

int *trova(int *v, int n, int cercato) {
    for (int i = 0; i < n; i++) if (v[i] == cercato) return &v[i];
    return NULL;
}

int main(void) {
    int v[] = {4, 8, 15};
    int *p = trova(v, 3, 8);
    if (p != NULL) { *p = 80; printf("%d\n", v[1]); }
}
```

```uscita
80
```
