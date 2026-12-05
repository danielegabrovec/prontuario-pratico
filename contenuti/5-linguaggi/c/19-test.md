---
argomento: test
titolo: Test
intro: Testare codice C: assert, un piccolo framework fatto con le macro e cenni alle librerie Unity e Check.
---

## Scrivere un test con assert {#test-assert-base}
sintassi: assert(espressione)
cosa: Il test più semplice: una funzione `main` che chiama il codice e controlla i risultati con `assert`. Se tutto passa il programma arriva in fondo.
cerca: test assert unit test verifica risultato atteso assert.h main programma di prova
concetto: test.crea
livello: base
vedi: c.errore-assert, c.test-macro-uguale

Alla prima verifica fallita il programma si ferma: vedi un errore alla volta. Per averli tutti serve un piccolo framework.

```c
#include <assert.h>
#include <stdio.h>

int somma(int a, int b) { return a + b; }

int main(void) {
    assert(somma(2, 3) == 5);
    assert(somma(-1, 1) == 0);
    puts("test superati");
}
```

```uscita
test superati
```

## Verificare l’uguaglianza con una macro {#test-macro-uguale}
sintassi: #define UGUALE(atteso, ottenuto) …
cosa: Una macro confronta i due valori e, se sono diversi, stampa la riga e i valori senza fermare il programma. `__LINE__` indica quale verifica è fallita.
cerca: macro test uguale expected actual __LINE__ confronto framework minimo verifica contatore
concetto: test.uguale
livello: medio
vedi: c.test-esegui-piu, c.prep-file-line

Le parentesi attorno ai parametri della macro proteggono da espressioni come `a + b`. Usa `do { … } while (0)` perché la macro si comporti come un’istruzione.

```c
#include <stdio.h>

int falliti;
#define UGUALE(atteso, ottenuto) do { if ((atteso) != (ottenuto)) { \
    printf("riga %d: atteso %d, ottenuto %d\n", __LINE__, (atteso), (ottenuto)); falliti++; } } while (0)

int somma(int a, int b) { return a + b; }

int main(void) {
    UGUALE(5, somma(2, 3));
    UGUALE(5, somma(2, 2));
    printf("%d falliti\n", falliti);
}
```

```uscita
riga 11: atteso 5, ottenuto 4
1 falliti
```

## Eseguire più test e contare i risultati {#test-esegui-piu}
sintassi: #define ESEGUI(t) …  // chiama t() e conta
cosa: Ogni test è una funzione che restituisce vero o falso; una macro li lancia, conta quelli eseguiti e fallisce stampando il nome grazie all’operatore `#`.
cerca: test suite runner eseguire più test contatore nome funzione stringify framework
concetto: test.raggruppa
livello: medio
vedi: c.test-macro-uguale, c.prep-stringify

In un programma vero `main` restituisce un valore diverso da zero se qualcosa è fallito, così `make` e l’integrazione continua se ne accorgono.

```c
#include <stdio.h>

int eseguiti, falliti;
#define ESEGUI(t) do { eseguiti++; if (!t()) { falliti++; printf("fallito: %s\n", #t); } } while (0)

int test_somma(void) { return 2 + 3 == 5; }
int test_resto(void) { return 7 % 3 == 2; }

int main(void) {
    ESEGUI(test_somma);
    ESEGUI(test_resto);
    printf("%d eseguiti, %d falliti\n", eseguiti, falliti);
}
```

```uscita
fallito: test_resto
2 eseguiti, 1 falliti
```

## Usare un framework di test come Unity o Check {#test-framework-esterni}
sintassi: TEST_ASSERT_EQUAL_INT(atteso, ottenuto) · RUN_TEST(funzione)
cosa: Unity è un file `.c` e un `.h` da copiare nel progetto; Check si installa come libreria. Offrono asserzioni con messaggi chiari e un resoconto finale.
cerca: unity check cmocka throwtheswitch framework test unitari TEST_ASSERT RUN_TEST libreria esterna
livello: avanzato
prova: fermo
vedi: c.test-esegui-piu

Con Unity servono sempre `setUp` e `tearDown`, anche vuote. Si compila insieme a `unity.c`.

```c
#include "unity.h"

int somma(int a, int b) { return a + b; }
void setUp(void) {}
void tearDown(void) {}

void test_somma(void) { TEST_ASSERT_EQUAL_INT(5, somma(2, 3)); }

int main(void) {
    UNITY_BEGIN();
    RUN_TEST(test_somma);
    return UNITY_END();
}
```
