---
argomento: generici
titolo: Puntatori generici e callback
intro: In C non ci sono i generici: si usano void *, puntatori a funzione, callback e la selezione _Generic.
---

## Funzione valida per ogni tipo con void * {#generici-void-puntatore}
sintassi: void funzione(void *dato, size_t dimensione)
cosa: Un `void *` può contenere l’indirizzo di qualunque tipo; insieme alla dimensione in byte permette di scrivere funzioni valide per ogni tipo.
cerca: void pointer generico template qualsiasi tipo memcpy byte indirizzo scambia swap
concetto: interfaccia.generico-funzione
livello: medio
vedi: c.generici-generic, c.generici-qsort

Non si può dereferenziare un `void *`: lo si copia byte per byte con `memcpy` o lo si converte prima in un tipo preciso.

```c
#include <stdio.h>
#include <string.h>

void scambia(void *a, void *b, size_t n) {
    char tmp[16];
    memcpy(tmp, a, n);
    memcpy(a, b, n);
    memcpy(b, tmp, n);
}

int main(void) {
    int x = 1, y = 2;
    scambia(&x, &y, sizeof x);
    printf("%d %d\n", x, y);
}
```

```uscita
2 1
```

## Dichiarare un puntatore a funzione {#generici-puntatore-funzione}
sintassi: tipoRitorno (*nome)(tipoParametro, …) = funzione;
cosa: Una variabile può contenere l’indirizzo di una funzione; si chiama con `nome(argomenti)` e si può cambiare in qualsiasi momento.
cerca: function pointer puntatore funzione dichiarare variabile chiamare indirizzo parentesi
concetto: funzione.tipo-funzione
livello: medio
vedi: c.generici-typedef-funzione, c.generici-callback

Le parentesi attorno a `*nome` sono necessarie: senza, `int *nome(int, int)` dichiara una funzione che restituisce un puntatore.

```c
#include <stdio.h>

int somma(int a, int b) { return a + b; }
int prodotto(int a, int b) { return a * b; }

int main(void) {
    int (*operazione)(int, int) = somma;
    printf("%d\n", operazione(3, 4));
    operazione = prodotto;
    printf("%d\n", operazione(3, 4));
}
```

```uscita
7
12
```

## Dare un nome a un tipo funzione con typedef {#generici-typedef-funzione}
sintassi: typedef tipoRitorno (*Nome)(tipoParametro, …);
cosa: `typedef` rende leggibile il tipo di un puntatore a funzione e permette di costruire tabelle di funzioni.
cerca: typedef function pointer tabella array funzioni dispatch menu alias tipo
livello: medio
vedi: c.generici-puntatore-funzione

```c
#include <stdio.h>

typedef int (*Operazione)(int, int);

int somma(int a, int b) { return a + b; }
int differenza(int a, int b) { return a - b; }

int main(void) {
    Operazione tabella[] = {somma, differenza};
    for (int i = 0; i < 2; i++) {
        printf("%d\n", tabella[i](10, 4));
    }
}
```

```uscita
14
6
```

## Passare una funzione come parametro (callback) {#generici-callback}
sintassi: void applica(int *v, int n, int (*f)(int))
cosa: Una funzione riceve un puntatore a funzione e lo chiama: è il modo di C per passare un comportamento invece di un dato.
cerca: callback funzione parametro higher order map applica puntatore comportamento
concetto: funzione.passa-funzione
livello: medio
vedi: c.generici-qsort

In C non esistono funzioni anonime: la callback è sempre una funzione con un nome.

```c
#include <stdio.h>

int raddoppia(int n) { return n * 2; }

void applica(int *v, int n, int (*f)(int)) {
    for (int i = 0; i < n; i++) v[i] = f(v[i]);
}

int main(void) {
    int v[] = {1, 2, 3};
    applica(v, 3, raddoppia);
    printf("%d %d %d\n", v[0], v[1], v[2]);
}
```

```uscita
2 4 6
```

## Ordinare in senso decrescente con qsort {#generici-qsort}
sintassi: return (y > x) - (y < x);
cosa: `qsort` ordina sempre in modo crescente rispetto al confronto: per l’ordine inverso scambi gli operandi nella funzione di confronto.
cerca: qsort decrescente discendente rovescio reverse descending ordine inverso comparatore callback
livello: base
vedi: c.qsort-interi, c.generici-callback

Per confrontare numeri usa `(x > y) - (x < y)` e non `x - y`, che può andare in overflow.

```c
#include <stdio.h>
#include <stdlib.h>

int decrescente(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    return (y > x) - (y < x);
}

int main(void) {
    int v[] = {42, 7, 19, 3};
    qsort(v, 4, sizeof v[0], decrescente);
    printf("%d %d %d %d\n", v[0], v[1], v[2], v[3]);
}
```

```uscita
42 19 7 3
```

## Scegliere in base al tipo con _Generic {#generici-generic}
sintassi: _Generic(espressione, tipo1: valore1, tipo2: valore2, default: valore)
cosa: Il compilatore sceglie un ramo in base al tipo dell’espressione; la scelta avviene a tempo di compilazione, senza costo a runtime.
cerca: generic selection C11 tipo espressione overload sovraccarico type switch
concetto: interfaccia.generico-funzione
livello: avanzato
da: C11
vedi: c.generici-macro-generica

Si usa quasi sempre dentro una macro. Un letterale testo viene trattato come `char *`.

```c
#include <stdio.h>

#define NOME_TIPO(x) _Generic((x), \
    int: "int", double: "double", char *: "testo", default: "altro")

int main(void) {
    printf("%s\n", NOME_TIPO(42));
    printf("%s\n", NOME_TIPO(3.14));
    printf("%s\n", NOME_TIPO("ciao"));
}
```

```uscita
int
double
testo
```

## Simulare l’overload con una macro generica {#generici-macro-generica}
sintassi: #define nome(x) _Generic((x), int: f_int, double: f_double)(x)
cosa: La macro sceglie la funzione giusta in base al tipo dell’argomento: in pratica un sovraccarico di funzione in stile C11.
cerca: overload sovraccarico macro _Generic stampa polimorfismo funzione per tipo dispatch
concetto: funzione.sovraccarico
livello: avanzato
da: C11
vedi: c.generici-generic

```c
#include <stdio.h>

void stampa_int(int n) { printf("intero %d\n", n); }
void stampa_double(double d) { printf("reale %.1f\n", d); }

#define stampa(x) _Generic((x), int: stampa_int, double: stampa_double)(x)

int main(void) {
    stampa(7);
    stampa(2.5);
}
```

```uscita
intero 7
reale 2.5
```
