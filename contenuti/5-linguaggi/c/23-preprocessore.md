---
argomento: preprocessore
titolo: Preprocessore e macro
intro: Le direttive che il compilatore elabora prima del codice: #define, macro con parametri, #if, __LINE__, # e ##, #embed.
---

## Definire una costante con #define {#prep-define-costante}
sintassi: #define NOME valore
cosa: Il preprocessore sostituisce `NOME` con `valore` in tutto il file prima di compilare. È testo puro: non ha tipo e non occupa memoria.
cerca: define costante macro simbolica sostituzione testo preprocessore const enum constexpr
concetto: variabile.costante
livello: base
vedi: c.prep-macro-parametri

Per i numeri interi spesso conviene `enum` o, in C23, `constexpr int MAX = 100;`: hanno un tipo e li vede il debugger.

```c
#include <stdio.h>

#define MAX_CONTATTI 100
#define SALUTO "Ciao"

int main(void) {
    int agenda[MAX_CONTATTI];
    printf("%s, posti: %zu\n", SALUTO, sizeof agenda / sizeof agenda[0]);
}
```

```uscita
Ciao, posti: 100
```

## Scrivere una macro con parametri {#prep-macro-parametri}
sintassi: #define NOME(x) ((x) * (x))
cosa: Una macro con parametri sembra una funzione ma sostituisce solo testo: metti sempre ogni parametro tra parentesi e l’intera espansione tra parentesi.
cerca: macro parametri funzione parentesi precedenza operatori espansione quadrato define
livello: medio
vedi: c.prep-macro-doppia-valutazione

Nella prima macro `1 + 2` diventa `1 + 2 * 1 + 2`, cioè 5; nella seconda `(1 + 2) * (1 + 2)`, cioè 9.

```c
#include <stdio.h>

#define QUADRATO_SBAGLIATO(x) x * x
#define QUADRATO(x) ((x) * (x))

int main(void) {
    printf("%d\n", QUADRATO_SBAGLIATO(1 + 2));
    printf("%d\n", QUADRATO(1 + 2));
}
```

```uscita
5
9
```

## Argomenti con effetti collaterali nelle macro {#prep-macro-doppia-valutazione}
sintassi: MASSIMO(a, b) ((a) > (b) ? (a) : (b))
cosa: Una macro scrive due volte il proprio argomento: con `i++` l’incremento avviene due volte. Una funzione, invece, valuta l’argomento una volta sola.
cerca: macro doppia valutazione effetti collaterali i++ MAX MIN gotcha argomento
livello: medio
vedi: c.prep-macro-parametri

Se la macro è davvero necessaria, passa solo variabili e valori semplici; altrimenti scrivi una funzione `static inline`.

```c
#include <stdio.h>

#define MASSIMO(a, b) ((a) > (b) ? (a) : (b))

int main(void) {
    int i = 5;
    int m = MASSIMO(i++, 3);
    printf("%d %d\n", m, i);
}
```

```uscita
6 7
```

## Compilare codice solo in certi casi con #if {#prep-ifdef}
sintassi: #if condizione … #elif … #else … #endif · #ifdef NOME
cosa: Il preprocessore tiene o scarta intere parti di codice in base a una condizione su macro e numeri. `#ifdef NOME` controlla solo che la macro esista.
cerca: ifdef ifndef elif else endif compilazione condizionale defined -D macro debug
livello: base
vedi: c.prep-piattaforma

Una macro si definisce anche dalla riga di comando: `gcc -DDEBUG=1 main.c`. `__STDC_VERSION__` dice quale standard C si sta usando.

```c
#include <stdio.h>

#define DEBUG 1

int main(void) {
#if DEBUG
    puts("debug attivo");
#else
    puts("debug spento");
#endif
#if __STDC_VERSION__ >= 202311L
    puts("almeno C23");
#endif
}
```

```uscita
debug attivo
almeno C23
```

## Scrivere codice diverso per ogni sistema operativo {#prep-piattaforma}
sintassi: #if defined(_WIN32) … #elif defined(__linux__) … #endif
cosa: Il compilatore definisce macro che identificano il sistema: `_WIN32` per Windows, `__linux__` per Linux, `__APPLE__` per macOS. Servono per le parti non portabili.
cerca: _WIN32 __linux__ __APPLE__ piattaforma sistema operativo windows linux macos portabilità defined
livello: medio
uscita: varia
vedi: c.prep-ifdef

`_WIN32` è definito anche su Windows a 64 bit. Isola le parti dipendenti dal sistema in poche funzioni, non sparse nel codice.

```c
#include <stdio.h>

int main(void) {
#if defined(_WIN32)
    puts("Windows");
#elif defined(__linux__)
    puts("Linux");
#elif defined(__APPLE__)
    puts("macOS");
#else
    puts("sistema sconosciuto");
#endif
}
```

## Conoscere riga e funzione con __LINE__ e __func__ {#prep-file-line}
sintassi: __FILE__ · __LINE__ · __func__
cosa: `__FILE__` è il nome del file sorgente, `__LINE__` la riga e `__func__` la funzione corrente. In una macro valgono nel punto in cui la macro viene usata.
cerca: __FILE__ __LINE__ __func__ __DATE__ log riga file funzione predefinite macro posizione
livello: medio
vedi: c.prep-stringify, c.debug-stampa-posizione

Mettile dentro una macro di log: se le chiamassi in una funzione di log, vedresti sempre la riga della funzione e non quella del chiamante.

```c
#include <stdio.h>

#define LOG(msg) printf("%s riga %d: %s\n", __func__, __LINE__, msg)

int main(void) {
    LOG("avvio");
    LOG("fine");
}
```

```uscita
main riga 6: avvio
main riga 7: fine
```

## Trasformare un argomento in testo con # {#prep-stringify}
sintassi: #define NOME(x) #x
cosa: Nel corpo di una macro, `#x` trasforma l’argomento nel testo letterale che hai scritto. Serve per stampare il nome di una variabile o di un’espressione.
cerca: stringify # operatore testo nome variabile macro stampa espressione ## incollare token
livello: medio
vedi: c.prep-file-line, c.test-esegui-piu

L’operatore `##` incolla due pezzi in un solo nome: `campo_##n` con `n` uguale a 2 diventa `campo_2`.

```c
#include <stdio.h>

#define MOSTRA(x) printf(#x " = %d\n", x)

int main(void) {
    int eta = 30;
    MOSTRA(eta);
    MOSTRA(eta * 2);
}
```

```uscita
eta = 30
eta * 2 = 60
```

## Scrivere una macro con argomenti variabili {#prep-variadica}
sintassi: #define LOG(formato, ...) printf(formato __VA_OPT__(,) __VA_ARGS__)
cosa: I tre puntini accettano un numero qualsiasi di argomenti, che nel corpo diventano `__VA_ARGS__`. `__VA_OPT__(,)` inserisce la virgola solo se ci sono argomenti.
cerca: variadic macro __VA_ARGS__ __VA_OPT__ argomenti variabili printf log tre puntini
livello: avanzato
da: C23
vedi: c.prep-stringify

Prima di C23 il caso senza argomenti extra si risolveva con l’estensione di GCC `, ##__VA_ARGS__`.

```c
#include <stdio.h>

#define LOG(formato, ...) printf("[log] " formato "\n" __VA_OPT__(,) __VA_ARGS__)

int main(void) {
    LOG("avvio");
    LOG("totale = %d", 42);
}
```

```uscita
[log] avvio
[log] totale = 42
```

## Incorporare un file nel programma con #embed {#prep-embed}
sintassi: #embed "percorso"
cosa: Il preprocessore sostituisce la direttiva con i byte del file, scritti come elenco di numeri interi: ideale per inserire immagini, font o testi nell’eseguibile.
cerca: embed #embed C23 incorporare file risorsa binario array byte incluso nel programma
livello: avanzato
da: C23
vedi: c.file-fread-binario

GCC lo supporta dalla versione 15. Il percorso è relativo al file sorgente; aggiungi `, 0` per ottenere un testo terminato.

```text prepara
file: saluto.txt
Ciao dal file
```

```c
#include <stdio.h>

const char testo[] = {
#embed "saluto.txt"
    , 0
};

int main(void) {
    printf("%s", testo);
}
```

```uscita
Ciao dal file
```
