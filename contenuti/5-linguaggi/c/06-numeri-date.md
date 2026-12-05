---
argomento: numeri-date
titolo: Numeri, matematica e date
intro: Le funzioni di math.h, i numeri casuali, l’overflow e la gestione di date e orari con time.h.
---

## Radice quadrata {#radice-sqrt}
sintassi: sqrt(x)
cosa: Restituisce la radice quadrata di un `double`. Con un numero negativo il risultato non è un numero valido (`nan`).
cerca: sqrt radice quadrata math.h square root undefined reference lm
concetto: numero.radice
livello: base

Su Linux le funzioni di `<math.h>` richiedono `-lm` nel comando di compilazione, altrimenti il linker dà `undefined reference to 'sqrt'`; con MinGW su Windows non serve.

```c
#include <math.h>
#include <stdio.h>

printf("%.2f\n", sqrt(2.0));
printf("%.0f\n", sqrt(81.0));
```

```uscita
1.41
9
```

## Elevare a potenza {#potenza-pow}
sintassi: pow(base, esponente)
cosa: Calcola la base elevata all’esponente, in `double`. Funziona anche con esponenti decimali e negativi.
cerca: pow potenza esponente elevare quadrato cubo math.h power
concetto: numero.potenza
livello: base

Per potenze intere esatte e grandi usa un ciclo con interi: `pow` lavora con decimali e può perdere precisione.

```c
#include <math.h>
#include <stdio.h>

printf("%.0f\n", pow(2, 10));
printf("%.3f\n", pow(9, 0.5));
printf("%.2f\n", pow(10, -2));
```

```uscita
1024
3.000
0.01
```

## Valore assoluto {#valore-assoluto}
sintassi: abs(n) · labs(n) · fabs(x)
cosa: `abs` lavora sugli `int` (in `<stdlib.h>`), `fabs` sui decimali (in `<math.h>`). Il valore assoluto di `INT_MIN` non è rappresentabile.
cerca: abs fabs labs modulo valore assoluto segno negativo positivo
concetto: numero.assoluto
livello: base

```c
#include <math.h>
#include <stdio.h>
#include <stdlib.h>

printf("%d %.1f\n", abs(-7), fabs(-2.5));
```

```uscita
7 2.5
```

## Arrotondare al più vicino {#arrotonda-round}
sintassi: round(x) · lround(x)
cosa: `round` arrotonda al numero intero più vicino e le metà si allontanano dallo zero. `lround` restituisce direttamente un `long`.
cerca: round arrotondare lround intero più vicino mezzo math.h rounding
concetto: numero.arrotonda
livello: base

`printf("%.0f")` con la libreria GNU arrotonda invece le metà verso il pari: `2.5` diventa `2`.

```c
#include <math.h>
#include <stdio.h>

printf("%.0f %.0f %.0f\n", round(2.5), round(-2.5), round(2.4));
printf("%ld\n", lround(7.6));
```

```uscita
3 -3 2
8
```

## Arrotondare per difetto {#arrotonda-giu}
sintassi: floor(x) · trunc(x)
cosa: `floor` restituisce il numero intero più vicino verso il basso; `trunc` scarta la parte decimale, cioè va verso lo zero.
cerca: floor trunc arrotondare per difetto parte intera troncare giù
concetto: numero.arrotonda-giu
livello: base

Con numeri negativi i due risultati sono diversi: `floor(-2.7)` è `-3`, `trunc(-2.7)` è `-2`.

```c
#include <math.h>
#include <stdio.h>

printf("%.0f %.0f %.0f\n", floor(2.7), floor(-2.7), trunc(-2.7));
```

```uscita
2 -3 -2
```

## Arrotondare per eccesso {#arrotonda-su}
sintassi: ceil(x)
cosa: Restituisce il numero intero più vicino verso l’alto. Serve per sapere quante pagine o quante scatole occorrono.
cerca: ceil soffitto arrotondare per eccesso su pagine ceiling
concetto: numero.arrotonda-su
livello: base
vedi: c.divisione-eccesso

```c
#include <math.h>
#include <stdio.h>

printf("%.0f %.0f\n", ceil(2.1), ceil(-2.1));
printf("%.0f\n", ceil(25 / 10.0));
```

```uscita
3 -2
3
```

## Scrivere un numero con N decimali {#decimali-printf}
sintassi: printf("%.2f", x) · round(x * 100) / 100
cosa: `%.2f` mostra due decimali senza cambiare il numero. Per arrotondare davvero il valore moltiplica, usa `round` e dividi.
cerca: decimali precisione arrotondare due cifre printf %.2f formattare numero
concetto: numero.decimali
livello: base

```c
#include <math.h>
#include <stdio.h>

double prezzo = 19.987;
printf("%.2f\n", prezzo);
printf("%g\n", round(prezzo * 100) / 100);
```

```uscita
19.99
19.99
```

## Minimo e massimo {#minimo-massimo}
sintassi: a < b ? a : b · fmin(a, b) · fmax(a, b)
cosa: Per gli interi si usa l’operatore ternario; per i decimali `fmin` e `fmax` di `<math.h>`. In C non esistono funzioni `min` e `max` per gli interi.
cerca: min max minimo massimo fmin fmax confrontare due numeri maggiore minore
concetto: numero.massimo
livello: base

```c
#include <math.h>
#include <stdio.h>

int a = 7, b = 12;
printf("%d %d\n", a < b ? a : b, a > b ? a : b);
printf("%.1f %.1f\n", fmin(2.5, 1.5), fmax(2.5, 1.5));
```

```uscita
7 12
1.5 2.5
```

## Limitare un valore a un intervallo {#limita-valore}
sintassi: v < minimo ? minimo : v > massimo ? massimo : v
cosa: Riporta un valore dentro un intervallo con due confronti: sotto il minimo diventa il minimo, sopra il massimo diventa il massimo.
cerca: clamp limitare intervallo range vincolare minimo massimo saturazione
concetto: numero.limita
livello: base

```c
#include <stdio.h>

int minimo = 0, massimo = 100;
int valori[] = {-20, 50, 150};
for (int i = 0; i < 3; ++i) {
    int v = valori[i];
    printf("%d\n", v < minimo ? minimo : v > massimo ? massimo : v);
}
```

```uscita
0
50
100
```

## Verificare se un numero è pari {#numero-pari}
sintassi: n % 2 == 0
cosa: Un numero è pari se il resto della divisione per 2 è zero. Confronta con `0` e non con `1`: con i numeri negativi il resto può essere `-1`.
cerca: pari dispari even odd resto modulo divisibile multiplo
concetto: numero.pari-dispari
livello: base

```c
#include <stdio.h>

for (int n = 1; n <= 4; ++n) {
    printf("%d: %s\n", n, n % 2 == 0 ? "pari" : "dispari");
}
```

```uscita
1: dispari
2: pari
3: dispari
4: pari
```

## Generare un numero casuale {#numero-casuale}
sintassi: srand(seme); rand()
cosa: `rand` restituisce un intero tra 0 e `RAND_MAX`. Inizializza il generatore una sola volta con `srand`, di solito con l’ora, altrimenti la sequenza si ripete uguale.
cerca: random rand srand casuale seed numero a caso stdlib
concetto: numero.casuale
livello: base
uscita: varia
vedi: c.casuale-intervallo

Non adatto a crittografia. `RAND_MAX` vale solo 32767 su Windows.

```c
#include <stdio.h>
#include <stdlib.h>
#include <time.h>

srand((unsigned)time(NULL));
double frazione = (double)rand() / RAND_MAX;
printf("%.3f\n", frazione);
```

## Un intero casuale in un intervallo {#casuale-intervallo}
sintassi: minimo + rand() % (massimo - minimo + 1)
cosa: Il resto della divisione riporta il numero casuale nell’intervallo; aggiungendo il minimo lo sposti. Qui un dado da 1 a 6.
cerca: dado random intervallo range casuale tra min max rand modulo
concetto: numero.casuale-intervallo
livello: base
uscita: varia

Il metodo con `%` è leggermente sbilanciato quando l’intervallo non divide `RAND_MAX + 1`: per giochi va bene, per statistica no.

```c
#include <stdio.h>
#include <stdlib.h>
#include <time.h>

srand((unsigned)time(NULL));
int minimo = 1, massimo = 6;
int dado = minimo + rand() % (massimo - minimo + 1);
printf("%d\n", dado);
```

## Controllare l’overflow degli interi {#overflow-controllato}
sintassi: ckd_add(&risultato, a, b) · ckd_sub · ckd_mul
cosa: Le macro di `<stdckdint.h>` eseguono l’operazione e restituiscono vero se il risultato non sta nel tipo. L’overflow di un `int` normale è comportamento indefinito.
cerca: overflow integer overflow ckd_add stdckdint sicuro aritmetica controllata
concetto: numero.overflow
livello: avanzato
da: C23
vedi: c.unsigned-riavvolgimento

Con `ckd_add` lo intercetti prima di usare il risultato; con `ckd_sub` e `ckd_mul` valgono le stesse regole.

```c
#include <limits.h>
#include <stdckdint.h>
#include <stdio.h>

int risultato;
if (ckd_add(&risultato, INT_MAX, 1)) {
    puts("overflow");
} else {
    printf("%d\n", risultato);
}
```

```uscita
overflow
```

## Dividere per eccesso tra interi {#divisione-eccesso}
sintassi: (a + b - 1) / b
cosa: Con soli interi e senza `ceil`, aggiungere `b - 1` al dividendo fa arrotondare il quoziente per eccesso. Serve per calcolare il numero di pagine.
cerca: arrotondare per eccesso pagine divisione intera ceil paginazione blocchi
livello: medio

```c
#include <stdio.h>

int elementi = 25, per_pagina = 10;
int pagine = (elementi + per_pagina - 1) / per_pagina;
printf("%d\n", pagine);
```

```uscita
3
```

## Leggere il timestamp Unix {#timestamp-time}
sintassi: time(NULL)
cosa: Restituisce i secondi trascorsi dal 1° gennaio 1970 UTC come `time_t`. È la base di ogni calcolo con le date.
cerca: time timestamp epoch secondi unix 1970 time_t
concetto: data.timestamp
livello: base

Per stamparlo converti a `long long` e usa `%lld`: la dimensione di `time_t` cambia con la piattaforma.

```c
#include <stdio.h>
#include <time.h>

time_t adesso = time(NULL);
printf("%d\n", (long long)adesso > 1700000000LL);
```

```uscita
1
```

## Data di oggi con localtime {#data-oggi-localtime}
sintassi: struct tm *t = localtime(&secondi);
cosa: Scompone un timestamp in una `struct tm` con anno, mese, giorno, ore. I mesi vanno da 0 a 11 e l’anno conta da 1900.
cerca: oggi data corrente localtime struct tm giorno mese anno tm_mday
concetto: data.oggi
livello: base
uscita: varia
vedi: c.formatta-strftime, c.data-di-oggi

`localtime` restituisce un puntatore a una struttura interna riutilizzata a ogni chiamata: copiala se ti serve dopo. `gmtime` fa lo stesso in UTC.

```c
#include <stdio.h>
#include <time.h>

time_t adesso = time(NULL);
struct tm *t = localtime(&adesso);
printf("%02d/%02d/%d\n", t->tm_mday, t->tm_mon + 1, t->tm_year + 1900);
```

## Scrivere una data in un testo {#formatta-strftime}
sintassi: strftime(buffer, dimensione, "formato", &tm)
cosa: Formatta una `struct tm` secondo un modello: `%d` giorno, `%m` mese, `%Y` anno, `%H` ore, `%M` minuti. Restituisce 0 se il buffer è troppo piccolo.
cerca: strftime formattare data ora formato data in testo %Y-%m-%d tm
concetto: data.formatta
livello: base

I nomi di mesi e giorni (`%B`, `%A`) dipendono dalla lingua impostata con `setlocale`.

```c
#include <stdio.h>
#include <time.h>

struct tm data = {.tm_year = 2027 - 1900, .tm_mon = 4, .tm_mday = 3, .tm_hour = 14, .tm_min = 30};
char testo[40];
strftime(testo, sizeof testo, "%d/%m/%Y alle %H:%M", &data);
puts(testo);
```

```uscita
03/05/2027 alle 14:30
```

## Trovare il giorno della settimana {#giorno-settimana}
sintassi: mktime(&tm); tm.tm_wday
cosa: `mktime` completa la struttura e imposta `tm_wday`: 0 è domenica, 6 sabato. Una tabella di nomi lo trasforma in testo.
cerca: giorno settimana weekday lunedì tm_wday mktime domenica
concetto: data.giorno-settimana
livello: medio

```c
#include <stdio.h>
#include <time.h>

const char *giorni[] = {"domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"};
struct tm data = {.tm_year = 127, .tm_mon = 4, .tm_mday = 3, .tm_hour = 12, .tm_isdst = -1};
mktime(&data);
printf("%s\n", giorni[data.tm_wday]);
```

```uscita
lunedì
```

## Aggiungere giorni a una data {#aggiungi-giorni}
sintassi: tm.tm_mday += n; mktime(&tm);
cosa: Somma i giorni al campo `tm_mday`, anche oltre la fine del mese: `mktime` normalizza la data e sistema mese e anno.
cerca: aggiungere giorni data addDays scadenza tra n giorni mktime normalizzare
concetto: data.aggiungi
livello: medio

```c
#include <stdio.h>
#include <time.h>

struct tm data = {.tm_year = 127, .tm_mon = 4, .tm_mday = 3, .tm_hour = 12, .tm_isdst = -1};
data.tm_mday += 30;
mktime(&data);
printf("%02d/%02d/%d\n", data.tm_mday, data.tm_mon + 1, data.tm_year + 1900);
```

```uscita
02/06/2027
```

## Calcolare la differenza tra due date {#differenza-date}
sintassi: difftime(fine, inizio)
cosa: `difftime` restituisce i secondi tra due `time_t` come `double`. Dividendo per 86400 ottieni i giorni.
cerca: difftime differenza date giorni tra due date intervallo secondi mktime
concetto: data.differenza
livello: medio

Alle ore 12 si evitano problemi con l’ora legale.

```c
#include <stdio.h>
#include <time.h>

struct tm a = {.tm_year = 127, .tm_mon = 4, .tm_mday = 3, .tm_hour = 12, .tm_isdst = -1};
struct tm b = {.tm_year = 127, .tm_mon = 5, .tm_mday = 10, .tm_hour = 12, .tm_isdst = -1};
double secondi = difftime(mktime(&b), mktime(&a));
printf("%.0f giorni\n", secondi / 86400);
```

```uscita
38 giorni
```

## Calcolare l’età da una data di nascita {#eta-da-nascita}
sintassi: anno - nato_anno - (compleanno non ancora passato)
cosa: Sottrai gli anni e togli uno se il compleanno non è ancora arrivato: cioè se il mese è precedente o, nello stesso mese, il giorno è precedente.
cerca: età anni compleanno nascita calcolare age data di nascita
concetto: data.eta
livello: medio

```c
#include <stdio.h>

int eta(int na, int nm, int ng, int anno, int mese, int giorno) {
    int anni = anno - na;
    if (mese < nm || (mese == nm && giorno < ng)) {
        --anni;
    }
    return anni;
}

int main(void) {
    printf("%d\n", eta(1990, 5, 12, 2027, 5, 3));
    printf("%d\n", eta(1990, 5, 12, 2027, 5, 12));
    return 0;
}
```

```uscita
36
37
```

## Sapere quanti giorni ha un mese {#giorni-nel-mese}
sintassi: tm_mday = 0 del mese successivo
cosa: Il giorno 0 di un mese è l’ultimo del mese precedente: `mktime` lo normalizza e `tm_mday` contiene il numero di giorni cercato.
cerca: giorni nel mese ultimo giorno bisestile febbraio mktime fine mese
concetto: data.ultimo-giorno-mese
livello: avanzato

Nell’esempio il mese 2 è marzo: il giorno 0 di marzo 2028 è il 29 febbraio.

```c
#include <stdio.h>
#include <time.h>

struct tm data = {.tm_year = 128, .tm_mon = 2, .tm_mday = 0, .tm_hour = 12, .tm_isdst = -1};
mktime(&data);
printf("%d\n", data.tm_mday);
```

```uscita
29
```

## Misurare il tempo di esecuzione {#misura-tempo-clock}
sintassi: clock() / CLOCKS_PER_SEC
cosa: `clock` restituisce il tempo di processore usato dal programma. Sottrai due letture e dividi per `CLOCKS_PER_SEC` per avere i secondi.
cerca: clock tempo esecuzione benchmark misurare durata cronometro CLOCKS_PER_SEC profilare
concetto: data.misura-tempo
livello: medio
uscita: varia

Misura il tempo di processore, non quello dell’orologio: un programma che dorme non lo fa avanzare. Per i tempi reali usa `time` o, su POSIX, `clock_gettime`.

```c
#include <stdio.h>
#include <time.h>

clock_t inizio = clock();
long long somma = 0;
for (long long i = 0; i < 100000000; ++i) {
    somma += i;
}
double secondi = (double)(clock() - inizio) / CLOCKS_PER_SEC;
printf("somma %lld in %.3f s\n", somma, secondi);
```
