---
argomento: collezioni
titolo: Array e collezioni
intro: Gli array di C: dimensione fissa, nessun controllo dei limiti, funzioni di ordinamento e ricerca nella libreria standard.
---

## Creare un array {#array-crea}
sintassi: tipo nome[] = {valore, valore, …};
cosa: Un array contiene un numero fisso di elementi dello stesso tipo, uno dopo l’altro in memoria. Se scrivi i valori iniziali, la lunghezza può restare vuota.
cerca: array vettore elenco creare dichiarare inizializzare lista dimensione fissa
concetto: lista.crea
livello: base
vedi: c.array-inizializza, c.memoria-malloc-array

```c
#include <stdio.h>

int voti[] = {27, 30, 24};
double prezzi[4] = {1.5, 2.25, 9.9};
printf("%zu %zu\n", sizeof voti / sizeof voti[0], sizeof prezzi / sizeof prezzi[0]);
printf("%.2f\n", prezzi[3]);
```

```uscita
3 4
0.00
```

## Inizializzare un array con zeri o posizioni {#array-inizializza}
sintassi: int a[5] = {0}; · int a[5] = {[1] = 10, [3] = 30};
cosa: Con meno valori della lunghezza, gli altri diventano zero. Gli inizializzatori designati `[indice] = valore` riempiono solo le posizioni indicate.
cerca: inizializzare array zeri designated initializer azzerare riempire sparso
livello: base

Da C23 anche `{}` vuoto azzera tutto l’array.

```c
#include <stdio.h>

int zeri[4] = {0};
int sparso[5] = {[1] = 10, [3] = 30};
int vuoto[3] = {};
printf("%d %d %d %d\n", zeri[0], sparso[1], sparso[2], vuoto[2]);
```

```uscita
0 10 0 0
```

## Leggere un elemento per posizione {#array-leggi}
sintassi: array[posizione]
cosa: La posizione parte da 0. C non controlla i limiti: leggere oltre la fine non dà errore, ma un valore casuale o un arresto del programma.
cerca: indice posizione elemento leggere accesso primo array subscript
concetto: lista.leggi
livello: base
vedi: c.array-fuori-limiti

```c
#include <stdio.h>

int voti[] = {27, 30, 24};
printf("%d %d\n", voti[0], voti[2]);
```

```uscita
27 24
```

## Modificare un elemento {#array-modifica}
sintassi: array[posizione] = valore;
cosa: Assegna un nuovo valore alla posizione indicata. Gli array non si assegnano interi con `=`: si copiano elemento per elemento o con `memcpy`.
cerca: modificare cambiare sostituire elemento assegnare array indice scrivere
concetto: lista.modifica
livello: base

```c
#include <stdio.h>

int voti[] = {27, 30, 24};
voti[1] = 28;
printf("%d %d %d\n", voti[0], voti[1], voti[2]);
```

```uscita
27 28 24
```

## Contare gli elementi di un array {#array-lunghezza}
sintassi: sizeof array / sizeof array[0]
cosa: Dividi i byte dell’intero array per i byte di un elemento. Funziona solo dove l’array è dichiarato: in una funzione un array diventa un puntatore.
cerca: lunghezza array sizeof numero elementi length size quanti elementi
concetto: lista.lunghezza
livello: base

Per passare un array a una funzione serve passare anche la lunghezza.

```c
#include <stdio.h>

int voti[] = {27, 30, 24, 28};
size_t n = sizeof voti / sizeof voti[0];
printf("%zu\n", n);
```

```uscita
4
```

## Leggere l’ultimo elemento {#array-ultimo}
sintassi: array[n - 1]
cosa: Non ci sono indici negativi: l’ultimo elemento è alla posizione `n - 1`, dove `n` è il numero di elementi. Con `n` uguale a zero l’espressione è un errore.
cerca: ultimo elemento coda fine array n-1 last
concetto: lista.ultimo
livello: base

```c
#include <stdio.h>

int voti[] = {27, 30, 24, 28};
size_t n = sizeof voti / sizeof voti[0];
printf("%d\n", voti[n - 1]);
```

```uscita
28
```

## Array a due dimensioni {#array-2d}
sintassi: tipo nome[righe][colonne]
cosa: Una matrice è un array di array: `m[riga][colonna]`. In memoria le righe sono una dopo l’altra. Il numero di colonne va sempre dichiarato.
cerca: matrice array bidimensionale 2d righe colonne tabella multidimensionale
livello: base

```c
#include <stdio.h>

int tabella[2][3] = {{1, 2, 3}, {4, 5, 6}};
size_t righe = sizeof tabella / sizeof tabella[0];
size_t colonne = sizeof tabella[0] / sizeof tabella[0][0];
printf("%d %d\n", tabella[1][2], tabella[0][1]);
printf("%zu x %zu\n", righe, colonne);
```

```uscita
6 2
2 x 3
```

## Passare un array a una funzione {#array-a-funzione}
sintassi: tipo f(const int *array, size_t n)
cosa: L’array arriva come puntatore al primo elemento: la funzione non ne conosce la lunghezza, quindi la ricevi come parametro. Le modifiche valgono per l’originale.
cerca: array parametro funzione puntatore lunghezza decay passare array a funzione
livello: base

`sizeof` dentro la funzione misura il puntatore, non l’array: per questo la lunghezza si passa a parte.

```c
#include <stdio.h>

int somma(const int *v, size_t n) {
    int totale = 0;
    for (size_t i = 0; i < n; ++i) {
        totale += v[i];
    }
    return totale;
}

int main(void) {
    int voti[] = {27, 30, 24};
    printf("%d\n", somma(voti, sizeof voti / sizeof voti[0]));
    return 0;
}
```

```uscita
81
```

## Non uscire dai limiti di un array {#array-fuori-limiti}
sintassi: if (indice < n) { array[indice] }
cosa: Leggere o scrivere fuori dall’array ha comportamento indefinito e causa molti difetti di sicurezza. Controlla sempre l’indice quando non sei sicuro.
cerca: out of bounds fuori limiti buffer overflow indice segfault segmentation fault
livello: base
vedi: c.array-lunghezza

Per trovare questi errori compila con `-fsanitize=address`.

```c
#include <stdio.h>

int voti[3] = {27, 30, 24};
size_t indice = 5;
if (indice < sizeof voti / sizeof voti[0]) {
    printf("%d\n", voti[indice]);
} else {
    puts("indice fuori dai limiti");
}
```

```uscita
indice fuori dai limiti
```

## Trovare la posizione di un valore {#array-cerca-posizione}
sintassi: for (…) { if (a[i] == cercato) … }
cosa: La ricerca lineare scorre l’array fino al primo elemento uguale e ricorda la posizione. Si usa `-1` per dire «non trovato».
cerca: cerca posizione indexOf ricerca lineare trovare valore indice find
concetto: lista.cerca-posizione
livello: base

```c
#include <stdio.h>

int voti[] = {27, 30, 24, 30};
size_t n = sizeof voti / sizeof voti[0];
int posizione = -1;
for (size_t i = 0; i < n; ++i) {
    if (voti[i] == 24) {
        posizione = (int)i;
        break;
    }
}
printf("posizione %d\n", posizione);
```

```uscita
posizione 2
```

## Verificare se un array contiene un valore {#array-contiene}
sintassi: bool trovato = false; for (…) { if (…) trovato = true; }
cosa: Un indicatore booleano segna se hai incontrato il valore. Non c’è una funzione di libreria: si scrive il ciclo.
cerca: contiene includes in membership verificare presenza valore array esiste
concetto: lista.contiene
livello: base

```c
#include <stdio.h>

int voti[] = {27, 30, 24};
bool trovato = false;
for (size_t i = 0; i < 3; ++i) {
    if (voti[i] == 30) {
        trovato = true;
        break;
    }
}
printf("%d\n", trovato);
```

```uscita
1
```

## Trovare l’elemento più grande {#array-massimo}
sintassi: massimo = a[0]; for (…) if (a[i] > massimo) massimo = a[i];
cosa: Parti dal primo elemento e aggiorni il massimo ogni volta che ne trovi uno più grande. Per il minimo cambia il confronto.
cerca: massimo minimo max min maggiore elemento array trovare
concetto: lista.massimo
livello: base

```c
#include <stdio.h>

int voti[] = {27, 30, 24, 28};
int massimo = voti[0];
for (size_t i = 1; i < 4; ++i) {
    if (voti[i] > massimo) {
        massimo = voti[i];
    }
}
printf("%d\n", massimo);
```

```uscita
30
```

## Sommare gli elementi {#array-somma}
sintassi: totale += a[i];
cosa: Un accumulatore parte da zero e riceve ogni elemento. Se i valori sono molti usa un tipo più grande di `int` per non andare in overflow.
cerca: somma totale sum accumulare elementi array reduce
concetto: lista.somma
livello: base

```c
#include <stdio.h>

int voti[] = {27, 30, 24, 28};
long long totale = 0;
for (size_t i = 0; i < 4; ++i) {
    totale += voti[i];
}
printf("%lld\n", totale);
```

```uscita
109
```

## Contare gli elementi che rispettano una regola {#array-conta}
sintassi: if (condizione) ++quanti;
cosa: Un contatore cresce solo quando l’elemento soddisfa la condizione. Alla fine contiene quanti elementi la rispettano.
cerca: contare filtrare condizione quanti elementi count if array soddisfano
concetto: lista.conta
livello: base

```c
#include <stdio.h>

int voti[] = {27, 30, 24, 28, 22};
int quanti = 0;
for (size_t i = 0; i < 5; ++i) {
    if (voti[i] >= 28) {
        ++quanti;
    }
}
printf("%d\n", quanti);
```

```uscita
2
```

## Copiare in un nuovo array solo alcuni elementi {#array-filtra}
sintassi: if (condizione) risultato[quanti++] = a[i];
cosa: Scrivi nel nuovo array solo gli elementi che passano il controllo e tieni il conto di quanti sono. Il nuovo array deve avere spazio per il caso peggiore.
cerca: filtrare filter selezionare copiare condizione nuovo array elementi scartare
concetto: lista.filtra
livello: medio

```c
#include <stdio.h>

int voti[] = {27, 30, 24, 28, 22};
int promossi[5];
size_t quanti = 0;
for (size_t i = 0; i < 5; ++i) {
    if (voti[i] >= 24) {
        promossi[quanti++] = voti[i];
    }
}
printf("%zu: %d %d %d %d\n", quanti, promossi[0], promossi[1], promossi[2], promossi[3]);
```

```uscita
4: 27 30 24 28
```

## Trasformare ogni elemento {#array-trasforma}
sintassi: for (…) a[i] = f(a[i]);
cosa: Un ciclo riscrive ogni elemento con il risultato di un’operazione. In C non c’è un `map`: la trasformazione avviene sul posto o in un secondo array.
cerca: map trasformare applicare funzione ogni elemento array modificare tutti
concetto: lista.trasforma
livello: base

```c
#include <stdio.h>

double prezzi[] = {10.0, 25.5, 8.0};
for (size_t i = 0; i < 3; ++i) {
    prezzi[i] *= 1.22;
}
printf("%.2f %.2f %.2f\n", prezzi[0], prezzi[1], prezzi[2]);
```

```uscita
12.20 31.11 9.76
```

## Copiare un array {#array-copia}
sintassi: memcpy(destinazione, origine, sizeof origine)
cosa: Gli array non si copiano con `=`. `memcpy` copia un numero di byte: l’origine e la destinazione devono avere la stessa dimensione e non sovrapporsi.
cerca: copiare array memcpy duplicare clonare copia byte
concetto: lista.copia
livello: base

```c
#include <stdio.h>
#include <string.h>

int originale[] = {1, 2, 3};
int copia[3];
memcpy(copia, originale, sizeof originale);
copia[0] = 99;
printf("%d %d\n", originale[0], copia[0]);
```

```uscita
1 99
```

## Azzerare un array {#array-azzera}
sintassi: memset(array, 0, sizeof array)
cosa: Riempie ogni byte con un valore. Con `0` azzera interi e decimali; con altri valori funziona sui `char` ma non sugli `int`.
cerca: memset azzerare riempire svuotare array reset zero
livello: base

```c
#include <stdio.h>
#include <string.h>

int punteggi[4] = {5, 6, 7, 8};
memset(punteggi, 0, sizeof punteggi);
printf("%d %d\n", punteggi[0], punteggi[3]);
```

```uscita
0 0
```

## Ordinare un array di interi con qsort {#qsort-interi}
sintassi: qsort(array, n, sizeof array[0], confronto)
cosa: `qsort` ordina qualunque array se le dai una funzione di confronto. Il confronto restituisce negativo, zero o positivo, come `strcmp`.
cerca: qsort ordinare sort array interi crescente comparatore funzione di confronto
concetto: lista.ordina
livello: base

Evita `return x - y`: con numeri molto grandi la sottrazione va in overflow.

```c
#include <stdio.h>
#include <stdlib.h>

int crescente(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);
}

int main(void) {
    int voti[] = {27, 30, 24, 28};
    qsort(voti, 4, sizeof voti[0], crescente);
    printf("%d %d %d %d\n", voti[0], voti[1], voti[2], voti[3]);
    return 0;
}
```

```uscita
24 27 28 30
```

## Ordinare un array di stringhe {#qsort-stringhe}
sintassi: strcmp(*(const char *const *)a, *(const char *const *)b)
cosa: Gli elementi sono puntatori a `char`: il confronto riceve l’indirizzo di ogni puntatore, quindi va dereferenziato una volta prima di chiamare `strcmp`.
cerca: qsort stringhe ordine alfabetico array di char puntatori strcmp nomi
concetto: lista.ordina
livello: medio

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int per_nome(const void *a, const void *b) {
    return strcmp(*(const char *const *)a, *(const char *const *)b);
}

int main(void) {
    const char *nomi[] = {"Marco", "Anna", "Giulia"};
    qsort(nomi, 3, sizeof nomi[0], per_nome);
    printf("%s %s %s\n", nomi[0], nomi[1], nomi[2]);
    return 0;
}
```

```uscita
Anna Giulia Marco
```

## Ordinare un array di struct per un campo {#qsort-struct}
sintassi: ((const Tipo *)a)->campo
cosa: Il confronto riceve puntatori a due elementi: li converti al tipo della struct e confronti il campo scelto.
cerca: qsort struct ordinare per campo array di struct ordinamento per età nome
concetto: lista.ordina-per
livello: medio
vedi: c.struct-definisci

```c
#include <stdio.h>
#include <stdlib.h>

typedef struct { const char *nome; int eta; } Persona;

int per_eta(const void *a, const void *b) {
    const Persona *x = a, *y = b;
    return (x->eta > y->eta) - (x->eta < y->eta);
}

int main(void) {
    Persona p[] = {{"Marco", 41}, {"Anna", 34}, {"Giulia", 26}};
    qsort(p, 3, sizeof p[0], per_eta);
    printf("%s %s %s\n", p[0].nome, p[1].nome, p[2].nome);
}
```

```uscita
Giulia Anna Marco
```

## Cercare in un array ordinato con bsearch {#bsearch}
sintassi: bsearch(&cercato, array, n, sizeof array[0], confronto)
cosa: Ricerca binaria della libreria standard: richiede un array già ordinato con lo stesso criterio del confronto e restituisce un puntatore all’elemento, o `NULL`.
cerca: bsearch ricerca binaria dicotomica array ordinato trovare logaritmica binary search
concetto: lista.cerca-posizione
livello: medio
vedi: c.qsort-interi, c.array-cerca-posizione

```c
#include <stdio.h>
#include <stdlib.h>

int confronta(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);
}

int main(void) {
    int ordinati[] = {10, 20, 30, 40, 50};
    int cercato = 40;
    int *p = bsearch(&cercato, ordinati, 5, sizeof ordinati[0], confronta);
    printf("%d\n", p != NULL ? (int)(p - ordinati) : -1);
    return 0;
}
```

```uscita
3
```

## Un array di stringhe {#array-di-stringhe}
sintassi: const char *nomi[] = {"uno", "due", …};
cosa: È un array di puntatori a testi: ogni elemento può avere lunghezza diversa. Con `const` dici che i testi non si modificano.
cerca: array di stringhe elenco di testi char puntatori nomi giorni mesi tabella
livello: base

```c
#include <stdio.h>

const char *giorni[] = {"lunedì", "martedì", "mercoledì"};
size_t n = sizeof giorni / sizeof giorni[0];
for (size_t i = 0; i < n; ++i) {
    printf("%zu: %s\n", i + 1, giorni[i]);
}
```

```uscita
1: lunedì
2: martedì
3: mercoledì
```
