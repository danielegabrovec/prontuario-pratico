---
argomento: errori
titolo: Errori
intro: In C non ci sono eccezioni: gli errori si segnalano con valori di ritorno, errno, assert e uscita dal programma.
---

## Segnalare un errore con il valore di ritorno {#errore-codice-ritorno}
sintassi: int funzione(…, tipo *risultato)  // 0 = ok, altro = errore
cosa: Convenzione più diffusa in C: la funzione restituisce 0 se va bene e un codice di errore altrimenti; il risultato vero esce da un puntatore.
cerca: codice ritorno return error code status successo fallimento parametro uscita out
concetto: errore.risultato
livello: base
vedi: c.errno-strerror, c.errore-goto-pulizia

Il chiamante deve controllare il valore: nessun meccanismo lo obbliga e un errore ignorato passa inosservato.

```c
#include <stdio.h>

int dividi(int a, int b, int *risultato) {
    if (b == 0) return -1;
    *risultato = a / b;
    return 0;
}

int main(void) {
    int r;
    if (dividi(10, 0, &r) != 0) puts("divisione per zero");
    if (dividi(10, 2, &r) == 0) printf("%d\n", r);
}
```

```uscita
divisione per zero
5
```

## Leggere il codice di errore con errno {#errno-perror}
sintassi: errno · perror(prefisso)
cosa: Dopo una chiamata di libreria fallita, `errno` contiene il codice dell’errore e `perror` stampa su stderr il prefisso seguito dal messaggio.
cerca: errno perror stderr ENOENT errno.h codice errore libreria fopen messaggio sistema
livello: base
vedi: c.errno-strerror, c.errno-azzera

`errno` ha senso solo subito dopo una chiamata che ha fallito: una chiamata riuscita può lasciare un valore qualsiasi.

```c
#include <errno.h>
#include <stdio.h>

int main(void) {
    FILE *f = fopen("manca.txt", "r");
    if (f == NULL) {
        printf("errno = %d\n", errno);
        perror("manca.txt");
    }
}
```

```uscita
errno = 2
```

## Ottenere il testo di un errore con strerror {#errno-strerror}
sintassi: strerror(errno)
cosa: Converte un codice `errno` in un messaggio leggibile, utile per stamparlo dove vuoi tu invece che su stderr.
cerca: strerror messaggio errore testo errno string.h descrizione codice leggibile
concetto: errore.messaggio
livello: base
vedi: c.errno-perror

Il messaggio è in inglese e può cambiare da un sistema all’altro: non confrontarlo con un testo fisso.

```c
#include <errno.h>
#include <stdio.h>
#include <string.h>

int main(void) {
    FILE *f = fopen("manca.txt", "r");
    if (f == NULL) {
        printf("%s\n", strerror(errno));
    }
}
```

```uscita
No such file or directory
```

## Azzerare errno prima della chiamata {#errno-azzera}
sintassi: errno = 0; chiamata(); if (errno != 0) …
cosa: Alcune funzioni, come `strtol`, segnalano l’errore solo con `errno`: va azzerato prima, altrimenti si legge un errore vecchio.
cerca: errno zero reset ERANGE strtol overflow intervallo errno.h controllo
livello: medio
vedi: c.errno-perror

`ERANGE` indica che il risultato non entra nel tipo; `EDOM` che l’argomento è fuori dal dominio della funzione.

```c
#include <errno.h>
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    errno = 0;
    strtol("99999999999999999999", NULL, 10);
    if (errno == ERANGE) puts("numero fuori intervallo");
}
```

```uscita
numero fuori intervallo
```

## Controllare una condizione con assert {#errore-assert}
sintassi: assert(condizione)
cosa: Se la condizione è falsa, stampa file e riga e termina il programma con `abort`. Serve a trovare errori del programmatore, non dell’utente.
cerca: assert assert.h abort condizione invariante precondizione NDEBUG debug fallisce
concetto: test.vero
livello: base
atteso: errore
vedi: c.errore-static-assert, c.test-assert-base

Compilando con `-DNDEBUG` tutti gli `assert` spariscono: non metterci dentro codice che deve essere eseguito.

```c
#include <assert.h>
#include <stdio.h>

int main(void) {
    int quantita = -3;
    assert(quantita > 0);
    puts("non si arriva qui");
}
```

```uscita
Assertion failed
```

## Verificare a compilazione con static_assert {#errore-static-assert}
sintassi: static_assert(condizione, "messaggio")
cosa: Il compilatore controlla la condizione e si ferma con un errore se è falsa; non costa niente a runtime. In C23 è una parola chiave.
cerca: static_assert _Static_assert compilazione sizeof dimensione controllo statico assert.h
livello: medio
da: C11
vedi: c.errore-assert

```c
#include <stdio.h>

static_assert(sizeof(int) >= 4, "servono int di almeno 4 byte");

int main(void) {
    printf("%zu\n", sizeof(int));
}
```

```uscita
4
```

## Liberare le risorse con goto {#errore-goto-pulizia}
sintassi: if (errore) goto pulizia; … pulizia: libera(); return esito;
cosa: Con più risorse da rilasciare, un solo punto di uscita con `goto` evita di ripetere `free` e `fclose` in ogni ramo d’errore.
cerca: goto cleanup pulizia rilascio risorse free fclose etichetta uscita unica finally
concetto: errore.finalmente
livello: medio
vedi: c.errore-codice-ritorno

È l’uso di `goto` più accettato in C. Salta solo in avanti e solo verso il fondo della funzione.

```text prepara
file: dati.txt
Anna Bianchi
```

```c
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int esito = 1;
    char *buffer = malloc(64);
    FILE *f = fopen("dati.txt", "r");
    if (buffer == NULL || f == NULL) goto pulizia;
    if (fgets(buffer, 64, f) != NULL) printf("%s", buffer);
    esito = 0;
pulizia:
    if (f != NULL) fclose(f);
    free(buffer);
    return esito;
}
```

```uscita
Anna Bianchi
```
