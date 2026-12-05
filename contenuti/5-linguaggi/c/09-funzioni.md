---
argomento: funzioni
titolo: Funzioni
intro: Definire e dichiarare funzioni, passare i parametri per valore o per puntatore, static, inline e ricorsione.
---

## Definire una funzione {#funzione-definisci}
sintassi: tipo_restituito nome(tipo parametro, …) { … return valore; }
cosa: Una funzione ha un tipo di ritorno, un nome e i parametri con il loro tipo. `return` restituisce il valore e termina la funzione.
cerca: funzione definire function return parametri argomenti chiamata
concetto: funzione.definisci
livello: base
vedi: c.prototipo

```c
#include <stdio.h>

int somma(int a, int b) {
    return a + b;
}

int main(void) {
    printf("%d\n", somma(3, 4));
    return 0;
}
```

```uscita
7
```

## Funzioni senza valore di ritorno o senza parametri {#funzione-void}
sintassi: void nome(parametri) · tipo nome(void)
cosa: `void` come tipo di ritorno dice che la funzione non restituisce niente. Scritto nella lista dei parametri dice che non ne accetta nessuno.
cerca: void procedura funzione senza ritorno senza parametri nessun valore
livello: base

```c
#include <stdio.h>

void saluta(const char *nome) {
    printf("Ciao, %s!\n", nome);
}

int main(void) {
    saluta("Anna");
    return 0;
}
```

```uscita
Ciao, Anna!
```

## Dichiarare una funzione con il prototipo {#prototipo}
sintassi: tipo nome(tipo parametro, …);
cosa: Il prototipo annuncia nome, parametri e tipo di ritorno prima della definizione. Permette di chiamare la funzione da codice scritto sopra di essa.
cerca: prototipo dichiarazione forward declaration funzione usata prima header implicit declaration
livello: base

Nei progetti con più file i prototipi stanno nei file `.h`.

```c
#include <stdio.h>

int quadrato(int n);

int main(void) {
    printf("%d\n", quadrato(7));
    return 0;
}

int quadrato(int n) {
    return n * n;
}
```

```uscita
49
```

## Il passaggio dei parametri per valore {#passaggio-per-valore}
sintassi: void f(int n)
cosa: In C ogni argomento è copiato: modificare il parametro dentro la funzione non cambia la variabile di chi chiama.
cerca: passaggio per valore copia parametri modificare argomento call by value
livello: base
vedi: c.parametro-puntatore

```c
#include <stdio.h>

void raddoppia(int n) {
    n *= 2;
    printf("dentro: %d\n", n);
}

int main(void) {
    int x = 5;
    raddoppia(x);
    printf("fuori: %d\n", x);
    return 0;
}
```

```uscita
dentro: 10
fuori: 5
```

## Modificare una variabile con un puntatore {#parametro-puntatore}
sintassi: void f(int *n) { *n = …; } · f(&variabile)
cosa: Passando l’indirizzo (`&`) la funzione può scrivere nella variabile originale tramite `*`. È il modo in cui C simula il passaggio per riferimento.
cerca: puntatore parametro riferimento modificare variabile originale indirizzo call by reference
livello: base
vedi: c.restituisci-piu-puntatori, c.puntatore-doppio

```c
#include <stdio.h>

void raddoppia(int *n) {
    *n *= 2;
}

int main(void) {
    int x = 5;
    raddoppia(&x);
    printf("%d\n", x);
    return 0;
}
```

```uscita
10
```

## Restituire più valori con i puntatori {#restituisci-piu-puntatori}
sintassi: void f(…, int *risultato1, int *risultato2)
cosa: Una funzione C restituisce un solo valore: per averne di più si passano puntatori alle variabili dove scrivere i risultati.
cerca: restituire più valori output parametri puntatori quoziente resto più risultati
concetto: funzione.restituisci-piu
livello: base
vedi: c.restituisci-struct

```c
#include <stdio.h>

void dividi(int a, int b, int *quoziente, int *resto) {
    *quoziente = a / b;
    *resto = a % b;
}

int main(void) {
    int q, r;
    dividi(17, 5, &q, &r);
    printf("%d resto %d\n", q, r);
    return 0;
}
```

```uscita
3 resto 2
```

## Restituire più valori con una struct {#restituisci-struct}
sintassi: struct Risultato f(…) { return (struct Risultato){…}; }
cosa: Raggruppi i valori in una struct e la restituisci per valore. Il codice che chiama è più chiaro che con i parametri di uscita.
cerca: restituire struct tupla più valori ritorno struct coppia risultato multiplo
concetto: funzione.restituisci-piu
livello: medio

```c
#include <stdio.h>

typedef struct { int minimo, massimo; } Estremi;

Estremi estremi(int a, int b) {
    Estremi e = {a < b ? a : b, a > b ? a : b};
    return e;
}

int main(void) {
    Estremi e = estremi(30, 24);
    printf("%d %d\n", e.minimo, e.massimo);
    return 0;
}
```

```uscita
24 30
```

## Una variabile che sopravvive alle chiamate {#static-locale}
sintassi: static int contatore = 0;
cosa: Una variabile locale `static` è inizializzata una sola volta e conserva il valore tra una chiamata e l’altra.
cerca: static locale contatore stato persistente variabile statica memoria chiamate
livello: medio
vedi: c.modulo-static-nascondi

```c
#include <stdio.h>

int prossimo_numero(void) {
    static int contatore = 0;
    return ++contatore;
}

int main(void) {
    for (int i = 0; i < 3; ++i) {
        printf("%d\n", prossimo_numero());
    }
    return 0;
}
```

```uscita
1
2
3
```

## Scrivere una funzione ricorsiva {#funzione-ricorsiva}
sintassi: tipo f(n) { if (caso_base) return …; return … f(n - 1); }
cosa: Una funzione che richiama se stessa deve avere un caso base che interrompe la ricorsione. Ogni chiamata occupa spazio nello stack.
cerca: ricorsione ricorsiva fattoriale caso base recursion stack overflow
concetto: funzione.ricorsione
livello: base

Troppi livelli di ricorsione esauriscono lo stack e il programma termina.

```c
#include <stdio.h>

unsigned long long fattoriale(unsigned int n) {
    return n <= 1 ? 1 : n * fattoriale(n - 1);
}

int main(void) {
    printf("%llu\n", fattoriale(5));
    printf("%llu\n", fattoriale(20));
    return 0;
}
```

```uscita
120
2432902008176640000
```

## Suggerire l’espansione in linea con inline {#funzione-inline}
sintassi: static inline tipo nome(parametri) { … }
cosa: `inline` suggerisce al compilatore di inserire il corpo nel punto di chiamata. Con `static` evita problemi di collegamento tra file.
cerca: inline funzione in linea ottimizzazione macro alternativa static inline
livello: medio

Il compilatore decide da solo: con le ottimizzazioni accese espande molte funzioni piccole anche senza `inline`.

```c
#include <stdio.h>

static inline int quadrato(int n) {
    return n * n;
}

int main(void) {
    printf("%d\n", quadrato(9));
    return 0;
}
```

```uscita
81
```

## Parametri di sola lettura con const {#parametro-const}
sintassi: void f(const char *testo)
cosa: `const` davanti al tipo puntato promette che la funzione non modifica i dati ricevuti. Se provi a scrivere, il compilatore segnala un errore.
cerca: const parametro puntatore sola lettura const correctness non modificare
livello: base

```c
#include <stdio.h>

size_t conta_a(const char *testo) {
    size_t quante = 0;
    for (; *testo != '\0'; ++testo) {
        quante += *testo == 'a';
    }
    return quante;
}

int main(void) {
    printf("%zu\n", conta_a("banana"));
    return 0;
}
```

```uscita
3
```

## Funzioni con un numero variabile di argomenti {#funzione-variadica}
sintassi: tipo f(int quanti, …) · va_start · va_arg · va_end
cosa: I tre puntini accettano un numero qualunque di argomenti. Con `<stdarg.h>` li leggi uno a uno: devi dire tu quanti sono e di che tipo.
cerca: variadica stdarg va_list va_arg parametri variabili printf argomenti multipli
concetto: funzione.parametri-variabili
livello: avanzato

```c
#include <stdarg.h>
#include <stdio.h>

int somma(int quanti, ...) {
    int totale = 0;
    va_list args;
    va_start(args, quanti);
    while (quanti-- > 0) { totale += va_arg(args, int); }
    va_end(args);
    return totale;
}

int main(void) {
    printf("%d\n", somma(3, 10, 20, 30));
}
```

```uscita
60
```

## Segnalare un risultato da non ignorare {#funzione-nodiscard}
sintassi: [[nodiscard]] tipo nome(parametri)
cosa: Se chiami la funzione e scarti il valore restituito, il compilatore emette un avviso. Utile per funzioni che segnalano un errore.
cerca: nodiscard attributo valore ignorato warning risultato codice errore c23
livello: medio
da: C23

```c
#include <stdio.h>

[[nodiscard]] int leggi_valore(void) {
    return 42;
}

int main(void) {
    int valore = leggi_valore();
    printf("%d\n", valore);
    return 0;
}
```

```uscita
42
```
