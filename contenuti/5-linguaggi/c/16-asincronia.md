---
argomento: asincronia
titolo: Thread e concorrenza
intro: In C la concorrenza si fa con i thread: pthread (POSIX, anche su Windows con MinGW), threads.h di C11, mutex, variabili di condizione e atomiche.
---

## Creare un thread con pthread {#thread-pthread-crea}
sintassi: pthread_create(&thread, NULL, funzione, argomento); pthread_join(thread, NULL);
cosa: `pthread_create` avvia la funzione in un nuovo thread, `pthread_join` aspetta che finisca. La funzione ha forma `void *f(void *)`.
cerca: pthread thread creare avviare join funzione pthread.h parallelo concorrenza
concetto: asincrono.thread
livello: medio
vedi: c.thread-pthread-attendi-piu, c.thread-c11

Con GCC su Linux aggiungi `-pthread` al comando; con MinGW su Windows non serve.

```c
#include <pthread.h>
#include <stdio.h>

void *saluta(void *arg) {
    printf("ciao da %s\n", (const char *)arg);
    return NULL;
}

int main(void) {
    pthread_t t;
    pthread_create(&t, NULL, saluta, "Anna");
    pthread_join(t, NULL);
}
```

```uscita
ciao da Anna
```

## Aspettare più thread {#thread-pthread-attendi-piu}
sintassi: for (…) pthread_join(t[i], NULL);
cosa: Si salvano i thread in un array e li si aspetta tutti con `pthread_join`. Ogni thread riceve l’indirizzo del proprio dato e scrive il risultato lì.
cerca: join attendere thread array parallelo risultati argomento puntatore pthread_t più thread
concetto: asincrono.attendi-thread
livello: medio
vedi: c.thread-pthread-crea, c.thread-mutex

Passa a ogni thread l’indirizzo di un elemento diverso e che esiste ancora quando il thread parte: un `int` locale di un ciclo non va bene.

```c
#include <pthread.h>
#include <stdio.h>

void *quadrato(void *arg) {
    int *n = arg;
    *n = *n * *n;
    return NULL;
}
int main(void) {
    int dati[3] = {2, 3, 4};
    pthread_t t[3];
    for (int i = 0; i < 3; i++) pthread_create(&t[i], NULL, quadrato, &dati[i]);
    for (int i = 0; i < 3; i++) pthread_join(t[i], NULL);
    printf("%d %d %d\n", dati[0], dati[1], dati[2]);
}
```

```uscita
4 9 16
```

## Proteggere un dato condiviso con un mutex {#thread-mutex}
sintassi: pthread_mutex_lock(&m); … pthread_mutex_unlock(&m);
cosa: Un mutex lascia entrare un solo thread alla volta nella sezione critica: senza, due thread che modificano lo stesso dato producono risultati sbagliati.
cerca: mutex lock unlock pthread_mutex_t race condition sezione critica contatore condiviso
concetto: asincrono.mutex
livello: medio
vedi: c.thread-atomic, c.thread-condizione

Tieni il blocco il minor tempo possibile e rilascialo su ogni strada d’uscita, anche in caso di errore.

```c
#include <pthread.h>
#include <stdio.h>
int totale;
pthread_mutex_t m = PTHREAD_MUTEX_INITIALIZER;
void *somma(void *) {
    for (int i = 0; i < 50000; i++) { pthread_mutex_lock(&m); totale++; pthread_mutex_unlock(&m); }
    return NULL;
}
int main(void) {
    pthread_t t[2];
    for (int i = 0; i < 2; i++) pthread_create(&t[i], NULL, somma, NULL);
    for (int i = 0; i < 2; i++) pthread_join(t[i], NULL);
    printf("%d\n", totale);
}
```

```uscita
100000
```

## Aspettare un evento con una condizione {#thread-condizione}
sintassi: while (!pronto) pthread_cond_wait(&cond, &m);
cosa: Un thread dorme finché un altro non lo sveglia con `pthread_cond_signal`. L’attesa è dentro un `while`, che ricontrolla la condizione ad ogni risveglio.
cerca: condition variable pthread_cond_wait signal broadcast attesa evento produttore consumatore cnd_wait
concetto: asincrono.condizione
livello: avanzato
vedi: c.thread-mutex

`pthread_cond_wait` rilascia il mutex mentre dorme e lo riprende prima di tornare. Il `while` serve perché i risvegli spuri esistono.

```c prepara
#include <pthread.h>
int pronto;
pthread_mutex_t m = PTHREAD_MUTEX_INITIALIZER;
pthread_cond_t cond = PTHREAD_COND_INITIALIZER;

void *produce(void *) {
    pthread_mutex_lock(&m);
    pronto = 1;
    pthread_cond_signal(&cond);
    pthread_mutex_unlock(&m);
    return NULL;
}
```

```c
#include <pthread.h>
#include <stdio.h>

int main(void) {
    pthread_t t;
    pthread_create(&t, NULL, produce, NULL);
    pthread_mutex_lock(&m);
    while (!pronto) pthread_cond_wait(&cond, &m);
    pthread_mutex_unlock(&m);
    pthread_join(t, NULL);
    puts("dato pronto");
}
```

```uscita
dato pronto
```

## Contare tra thread senza mutex con le atomiche {#thread-atomic}
sintassi: atomic_int n; atomic_fetch_add(&n, 1);
cosa: Le variabili atomiche di `stdatomic.h` si modificano in modo indivisibile: un contatore condiviso non richiede un mutex.
cerca: atomic stdatomic atomic_int fetch_add lock free contatore thread safe C11 atomiche
concetto: asincrono.atomico
livello: avanzato
da: C11
vedi: c.thread-mutex

Va bene per un singolo valore. Appena devi modificare più dati insieme serve un mutex.

```c
#include <pthread.h>
#include <stdatomic.h>
#include <stdio.h>
atomic_int totale;
void *somma(void *) {
    for (int i = 0; i < 50000; i++) atomic_fetch_add(&totale, 1);
    return NULL;
}
int main(void) {
    pthread_t t[2];
    for (int i = 0; i < 2; i++) pthread_create(&t[i], NULL, somma, NULL);
    for (int i = 0; i < 2; i++) pthread_join(t[i], NULL);
    printf("%d\n", totale);
}
```

```uscita
100000
```

## Usare i thread di C11 con threads.h {#thread-c11}
sintassi: thrd_create(&t, funzione, arg); thrd_join(t, NULL);
cosa: C11 ha un’interfaccia di thread standard (`thrd_*`, `mtx_*`, `cnd_*`). Funziona con glibc su Linux, ma non è inclusa nel GCC di MSYS2.
cerca: threads.h thrd_create thrd_join mtx_lock cnd_wait C11 standard thread portabile
livello: avanzato
da: C11
prova: fermo
vedi: c.thread-pthread-crea

Con MinGW l’intestazione `threads.h` manca: su Windows usa pthread, oppure Windows API. La funzione del thread restituisce un `int`, non un puntatore.

```c
#include <stdio.h>
#include <threads.h>

int lavoro(void *arg) {
    printf("thread: %s\n", (const char *)arg);
    return 0;
}

int main(void) {
    thrd_t t;
    thrd_create(&t, lavoro, "ciao");
    thrd_join(t, NULL);
}
```
