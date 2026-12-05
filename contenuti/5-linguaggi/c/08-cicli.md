---
argomento: cicli
titolo: Cicli
intro: for, while, do-while e il controllo dei cicli con break e continue.
---

## Ripetere un numero di volte {#for}
sintassi: for (inizio; condizione; passo) { … }
cosa: Dichiara un contatore, lo controlla a ogni giro e lo aggiorna. È il ciclo giusto quando sai quante volte ripetere.
cerca: for ciclo contatore ripetere iterazione indice loop
concetto: ciclo.per
livello: base

Dichiarare il contatore dentro il `for` (`int i = 0`) è permesso da C99: la variabile esiste solo nel ciclo.

```c
#include <stdio.h>

for (int i = 1; i <= 3; ++i) {
    printf("giro %d\n", i);
}
```

```uscita
giro 1
giro 2
giro 3
```

## Contare con un passo diverso {#for-passo}
sintassi: for (int i = 10; i > 0; i -= 3)
cosa: Il terzo pezzo del `for` può essere qualunque istruzione: contare a rovescio, di due in due, raddoppiare.
cerca: for decrescente passo step indietro rovescio contare
livello: base

```c
#include <stdio.h>

for (int i = 10; i > 0; i -= 3) {
    printf("%d\n", i);
}
```

```uscita
10
7
4
1
```

## Ripetere finché una condizione è vera {#while}
sintassi: while (condizione) { … }
cosa: Controlla la condizione prima di ogni giro: se è falsa fin dall’inizio il corpo non viene eseguito nemmeno una volta.
cerca: while finché ciclo condizione loop ripetere
concetto: ciclo.finche
livello: base

```c
#include <stdio.h>

int n = 1;
while (n < 100) {
    n *= 2;
}
printf("%d\n", n);
```

```uscita
128
```

## Ripetere almeno una volta {#do-while}
sintassi: do { … } while (condizione);
cosa: Esegue il corpo e solo dopo controlla la condizione, quindi il blocco gira sempre almeno una volta. Ricorda il punto e virgola finale.
cerca: do while ripetere almeno una volta ciclo post condizione menu validare input
concetto: ciclo.fai-finche
livello: base

```c
#include <stdio.h>

int tentativo = 0;
do {
    ++tentativo;
    printf("tentativo %d\n", tentativo);
} while (tentativo < 3);
```

```uscita
tentativo 1
tentativo 2
tentativo 3
```

## Uscire da un ciclo {#break}
sintassi: break;
cosa: Interrompe subito il ciclo più interno che lo contiene e prosegue con l’istruzione dopo il ciclo.
cerca: break uscire interrompere ciclo fermare cercare primo trovato
concetto: ciclo.interrompi
livello: base

```c
#include <stdio.h>

for (int n = 21; n < 100; ++n) {
    if (n % 7 == 0) {
        printf("primo multiplo di 7: %d\n", n);
        break;
    }
}
```

```uscita
primo multiplo di 7: 21
```

## Saltare al giro successivo {#continue}
sintassi: continue;
cosa: Salta il resto del corpo e passa subito al giro seguente. In un `for` il passo di aggiornamento viene comunque eseguito.
cerca: continue saltare iterazione prossimo giro scartare filtrare
concetto: ciclo.continua
livello: base

```c
#include <stdio.h>

for (int n = 1; n <= 7; ++n) {
    if (n % 2 == 0) {
        continue;
    }
    printf("%d\n", n);
}
```

```uscita
1
3
5
7
```

## Cicli annidati {#cicli-annidati}
sintassi: for (…) { for (…) { … } }
cosa: Il ciclo interno ricomincia da capo a ogni giro di quello esterno. È lo schema per righe e colonne, come una tabellina.
cerca: cicli annidati nested loop doppio ciclo tabella matrice righe colonne
livello: base

Un `break` esce solo dal ciclo più interno.

```c
#include <stdio.h>

for (int r = 1; r <= 3; ++r) {
    for (int c = 1; c <= 3; ++c) {
        printf("%s%d", c > 1 ? " " : "", r * c);
    }
    printf("\n");
}
```

```uscita
1 2 3
2 4 6
3 6 9
```

## Scorrere un array con l’indice {#scorri-array}
sintassi: for (size_t i = 0; i < n; ++i) { array[i] }
cosa: C non conosce la lunghezza di un array passato a una funzione: serve un contatore e il numero di elementi, calcolato con `sizeof` dove l’array è dichiarato.
cerca: scorrere array indice for each iterare elementi sizeof lunghezza
concetto: ciclo.per-indice
livello: base
vedi: c.array-lunghezza

```c
#include <stdio.h>

int voti[] = {27, 30, 24};
size_t n = sizeof voti / sizeof voti[0];
for (size_t i = 0; i < n; ++i) {
    printf("%zu: %d\n", i, voti[i]);
}
```

```uscita
0: 27
1: 30
2: 24
```

## Scorrere una stringa carattere per carattere {#scorri-stringa}
sintassi: for (const char *p = testo; *p != '\0'; ++p)
cosa: Un puntatore avanza finché incontra il terminatore: non serve conoscere la lunghezza in anticipo.
cerca: scorrere stringa caratteri puntatore terminatore iterare lettere ciclo char
concetto: ciclo.per-ogni
livello: base

```c
#include <stdio.h>

const char *nome = "Anna";
for (const char *p = nome; *p != '\0'; ++p) {
    printf("%c-", *p);
}
printf("\n");
```

```uscita
A-n-n-a-
```

## Scorrere due array insieme {#scorri-due-array}
sintassi: for (size_t i = 0; i < n; ++i) { a[i], b[i] }
cosa: Con lo stesso indice leggi gli elementi corrispondenti di due array paralleli. Assicurati che abbiano la stessa lunghezza.
cerca: due array paralleli zip coppie stesso indice accoppiare scorrere insieme
concetto: ciclo.coppie
livello: base
vedi: c.array-di-struct

```c
#include <stdio.h>

const char *nomi[] = {"Anna", "Marco", "Giulia"};
int eta[] = {34, 41, 26};
for (size_t i = 0; i < 3; ++i) {
    printf("%s: %d\n", nomi[i], eta[i]);
}
```

```uscita
Anna: 34
Marco: 41
Giulia: 26
```

## Ciclo infinito con uscita {#ciclo-infinito}
sintassi: for (;;) { … break; } · while (true) { … }
cosa: Un ciclo senza condizione gira per sempre finché non incontra un `break` o un `return`. Si usa per attese, menu e letture fino alla fine dell’input.
cerca: ciclo infinito for(;;) while true loop infinito event loop senza fine
livello: medio

```c
#include <stdio.h>

int totale = 0;
for (;;) {
    totale += 10;
    if (totale >= 50) {
        break;
    }
}
printf("%d\n", totale);
```

```uscita
50
```

## Uscire da due cicli annidati {#esci-cicli-annidati}
sintassi: goto etichetta;
cosa: `break` esce solo dal ciclo interno. Per uscire da entrambi in un colpo, un `goto` verso un’etichetta dopo i cicli è l’uso più accettato dell’istruzione.
cerca: goto break doppio uscire cicli annidati etichetta label trovato matrice
livello: medio

```c
#include <stdio.h>

for (int r = 0; r < 5; ++r) {
    for (int c = 0; c < 5; ++c) {
        if (r * c == 6) {
            printf("trovato: riga %d, colonna %d\n", r, c);
            goto fine;
        }
    }
}
fine:
puts("ricerca terminata");
```

```uscita
trovato: riga 2, colonna 3
ricerca terminata
```

## Invertire un array con due contatori nel for {#for-due-contatori}
sintassi: for (int i = 0, j = n - 1; i < j; ++i, --j)
cosa: Con la virgola inizializzi e aggiorni più variabili nello stesso `for`: `i` parte dall’inizio, `j` dalla fine e si scambiano gli elementi fino al centro.
cerca: for due variabili contatori virgola operatore virgola estremi rovesciare reverse doppio indice
concetto: lista.inverti
livello: medio

```c
#include <stdio.h>

int numeri[] = {1, 2, 3, 4, 5};
for (int i = 0, j = 4; i < j; ++i, --j) {
    int temp = numeri[i];
    numeri[i] = numeri[j];
    numeri[j] = temp;
}
printf("%d %d %d %d %d\n", numeri[0], numeri[1], numeri[2], numeri[3], numeri[4]);
```

```uscita
5 4 3 2 1
```
