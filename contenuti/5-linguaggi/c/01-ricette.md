---
argomento: ricette
titolo: Ricette pronte
intro: Le cose che si cercano più spesso in C, ognuna completa e da copiare.
---

## Leggere una riga da tastiera in sicurezza {#leggi-riga-sicura}
tipo: ricetta
cosa: Legge una riga con `fgets` dentro un buffer di dimensione fissa, toglie il newline finale e scarta il resto se la riga è troppo lunga.
cerca: fgets stdin input tastiera buffer overflow gets scanf riga strcspn
concetto: avvio.leggi-input
livello: base
vedi: c.leggi-scanf
prova: compila

### 1. Leggere con fgets
cosa: `fgets` legge al massimo `dimensione - 1` caratteri e aggiunge il terminatore; restituisce `NULL` se non c’è niente da leggere.

```c
char riga[40];
if (fgets(riga, sizeof riga, stdin) == NULL) {
    return 1;
}
```

### 2. Togliere il newline
cosa: `strcspn` dà la posizione del primo `\n`; se c’è, lo sostituisci con il terminatore.

```c
size_t lunghezza = strcspn(riga, "\n");
if (riga[lunghezza] == '\n') {
    riga[lunghezza] = '\0';
}
```

### Completo

```c
#include <stdio.h>
#include <string.h>

int main(void) {
    char riga[40];

    printf("Come ti chiami? ");
    if (fgets(riga, sizeof riga, stdin) == NULL) {
        fprintf(stderr, "Nessun input\n");
        return 1;
    }

    size_t lunghezza = strcspn(riga, "\n");
    if (riga[lunghezza] == '\n') {
        riga[lunghezza] = '\0';
    } else {
        int c;
        while ((c = getchar()) != '\n' && c != EOF) {
        }
        printf("(riga troppo lunga: tagliata)\n");
    }

    printf("Ciao, %s!\n", riga);
    return 0;
}
```

## Convertire un testo in numero con controllo {#testo-in-numero-controllo}
tipo: ricetta
cosa: Usa `strtol` per distinguere un numero valido da testo sbagliato, vuoto o troppo grande, cosa che `atoi` non permette.
cerca: strtol atoi stringa in intero parse validare errno ERANGE endptr
concetto: variabile.testo-in-numero
livello: medio
vedi: c.testo-in-intero

### 1. Azzerare errno e chiamare strtol
cosa: `strtol` scrive in `fine` il punto dove si è fermata; `errno` segnala un numero fuori intervallo.

```c
char *fine;
errno = 0;
long valore = strtol(testo, &fine, 10);
```

### 2. Controllare l’esito
cosa: Il testo è valido se `strtol` ha letto almeno un carattere, è arrivata al terminatore e non c’è stato overflow.

```c
if (fine == testo || *fine != '\0' || errno == ERANGE) {
    return false;
}
```

### Completo

```c
#include <errno.h>
#include <stdio.h>
#include <stdlib.h>

bool converti(const char *testo, long *risultato) {
    char *fine;
    errno = 0;
    long valore = strtol(testo, &fine, 10);
    if (fine == testo || *fine != '\0' || errno == ERANGE) {
        return false;
    }
    *risultato = valore;
    return true;
}

int main(void) {
    const char *prove[] = {"42", "-7", "12abc", "", "99999999999999999999"};
    size_t n = sizeof prove / sizeof prove[0];

    for (size_t i = 0; i < n; ++i) {
        long numero;
        if (converti(prove[i], &numero)) {
            printf("[%s] -> %ld\n", prove[i], numero);
        } else {
            printf("[%s] -> non valido\n", prove[i]);
        }
    }
    return 0;
}
```

```uscita
[42] -> 42
[-7] -> -7
[12abc] -> non valido
[] -> non valido
[99999999999999999999] -> non valido
```

## Ordinare un array con qsort {#ordina-array-qsort}
tipo: ricetta
cosa: Ordina un array di interi con `qsort` della libreria standard, scrivendo la funzione di confronto.
cerca: qsort sort ordinare array comparatore confronto stdlib crescente
livello: base
vedi: c.qsort-interi, c.qsort-stringhe, c.generici-qsort

### 1. Scrivere il confronto
cosa: `qsort` passa due puntatori `const void *`. La funzione restituisce un numero negativo, zero o positivo.

```c
int confronta_interi(const void *a, const void *b) {
    int x = *(const int *)a;
    int y = *(const int *)b;
    return (x > y) - (x < y);
}
```

### 2. Chiamare qsort
cosa: Passi l’array, quanti elementi ha, la dimensione di un elemento e la funzione di confronto.

```c
qsort(eta, n, sizeof eta[0], confronta_interi);
```

### Completo

```c
#include <stdio.h>
#include <stdlib.h>

int confronta_interi(const void *a, const void *b) {
    int x = *(const int *)a;
    int y = *(const int *)b;
    return (x > y) - (x < y);
}

int main(void) {
    int eta[] = {41, 25, 33, 19, 52};
    size_t n = sizeof eta / sizeof eta[0];

    qsort(eta, n, sizeof eta[0], confronta_interi);

    for (size_t i = 0; i < n; ++i) {
        printf("%s%d", i == 0 ? "" : " ", eta[i]);
    }
    printf("\n");
    return 0;
}
```

```uscita
19 25 33 41 52
```

## Contare le parole di un testo {#conta-parole}
tipo: ricetta
cosa: Conta le parole scorrendo i caratteri e aumentando il totale a ogni passaggio da spazio a lettera.
cerca: parole word count isspace contare testo spazi frase wc
livello: base
vedi: c.classifica-caratteri, c.scorri-stringa

### 1. Tenere traccia dello stato
cosa: Una variabile `dentro` ricorda se il carattere precedente faceva parte di una parola.

```c
bool dentro = false;
size_t parole = 0;
```

### 2. Contare gli inizi di parola
cosa: Uno spazio azzera `dentro`; un carattere diverso, se prima eri fuori, apre una parola nuova.

```c
if (isspace((unsigned char)*p)) {
    dentro = false;
} else if (!dentro) {
    dentro = true;
    ++parole;
}
```

### Completo

```c
#include <ctype.h>
#include <stdio.h>

size_t conta_parole(const char *testo) {
    size_t parole = 0;
    bool dentro = false;
    for (const char *p = testo; *p != '\0'; ++p) {
        if (isspace((unsigned char)*p)) {
            dentro = false;
        } else if (!dentro) {
            dentro = true;
            ++parole;
        }
    }
    return parole;
}

int main(void) {
    printf("%zu\n", conta_parole("Il cane  corre   nel parco"));
    printf("%zu\n", conta_parole("   "));
    printf("%zu\n", conta_parole(""));
    return 0;
}
```

```uscita
5
0
0
```

## Un array dinamico che cresce da solo {#array-dinamico-cresce}
tipo: ricetta
cosa: Una struttura con puntatore, numero di elementi e capacità: quando è piena raddoppia lo spazio con `realloc`.
cerca: vector arraylist realloc malloc capacità raddoppia dinamico lista che cresce
concetto: lista.aggiungi-fondo
livello: medio
vedi: c.memoria-realloc, c.memoria-malloc-array

### 1. Definire la struttura
cosa: `dati` punta alla memoria, `quanti` conta gli elementi usati e `capacita` quelli che ci stanno.

```c
typedef struct {
    int *dati;
    size_t quanti;
    size_t capacita;
} Vettore;
```

### 2. Ingrandire quando serve
cosa: Se `quanti` ha raggiunto `capacita`, `realloc` chiede il doppio. Si assegna a un puntatore temporaneo per non perdere la memoria se fallisce.

```c
size_t nuova = v->capacita == 0 ? 4 : v->capacita * 2;
int *nuovi = realloc(v->dati, nuova * sizeof *nuovi);
if (nuovi == NULL) {
    return false;
}
v->dati = nuovi;
v->capacita = nuova;
```

### Completo

```c
#include <stdio.h>
#include <stdlib.h>

typedef struct {
    int *dati;
    size_t quanti;
    size_t capacita;
} Vettore;

bool aggiungi(Vettore *v, int valore) {
    if (v->quanti == v->capacita) {
        size_t nuova = v->capacita == 0 ? 4 : v->capacita * 2;
        int *nuovi = realloc(v->dati, nuova * sizeof *nuovi);
        if (nuovi == NULL) {
            return false;
        }
        v->dati = nuovi;
        v->capacita = nuova;
    }
    v->dati[v->quanti++] = valore;
    return true;
}

int main(void) {
    Vettore v = {0};
    for (int i = 1; i <= 10; ++i) {
        if (!aggiungi(&v, i * i)) {
            fprintf(stderr, "memoria esaurita\n");
            free(v.dati);
            return 1;
        }
    }
    printf("elementi: %zu, capacita: %zu\n", v.quanti, v.capacita);
    printf("ultimo: %d\n", v.dati[v.quanti - 1]);
    free(v.dati);
    return 0;
}
```

```uscita
elementi: 10, capacita: 16
ultimo: 100
```

## Invertire una stringa {#inverti-stringa}
tipo: ricetta
cosa: Scambia i caratteri a coppie dagli estremi verso il centro, direttamente nella stringa ricevuta.
cerca: reverse strrev invertire testo scambio swap char array rovesciare sul posto
concetto: testo.inverti
livello: base
vedi: c.for-due-contatori, c.lunghezza-strlen

### 1. Scambiare le coppie
cosa: Si scambiano il carattere `i` e il suo speculare `n - 1 - i`, fermandosi a metà.

```c
size_t n = strlen(testo);
for (size_t i = 0; i < n / 2; ++i) {
    char temp = testo[i];
    testo[i] = testo[n - 1 - i];
    testo[n - 1 - i] = temp;
}
```

### Completo

```c
#include <stdio.h>
#include <string.h>

void inverti(char *testo) {
    size_t n = strlen(testo);
    for (size_t i = 0; i < n / 2; ++i) {
        char temp = testo[i];
        testo[i] = testo[n - 1 - i];
        testo[n - 1 - i] = temp;
    }
}

int main(void) {
    char citta[] = "Roma";
    char nome[] = "anna";

    inverti(citta);
    inverti(nome);
    printf("%s %s\n", citta, nome);
    return 0;
}
```

```uscita
amoR anna
```

## Una rubrica con struct e array {#struct-contatti}
tipo: ricetta
cosa: Definisce una struct `Contatto`, ne riempie un array con valori iniziali e stampa la rubrica in colonne.
cerca: struct array di struct rubrica elenco contatti stampa tabella printf
concetto: oggetto.struttura-dati
livello: base
vedi: c.struct-definisci

### 1. Definire la struct
cosa: Una struct raggruppa campi di tipo diverso sotto un solo nome.

```c
struct Contatto {
    char nome[20];
    char citta[20];
    char telefono[16];
};
```

### 2. Riempire l’array e stamparlo
cosa: Ogni coppia di graffe inizializza un contatto; `%-14s` allinea il testo a sinistra in 14 colonne.

```c
struct Contatto rubrica[] = {
    {"Anna Bianchi", "Roma", "333 000 0101"},
    {"Marco Conti", "Milano", "333 000 0102"},
};
```

### Completo

```c
#include <stdio.h>

struct Contatto {
    char nome[20];
    char citta[20];
    char telefono[16];
};

int main(void) {
    struct Contatto rubrica[] = {
        {"Anna Bianchi", "Roma", "333 000 0101"},
        {"Marco Conti", "Milano", "333 000 0102"},
        {"Giulia Amato", "Torino", "333 000 0103"},
    };
    size_t n = sizeof rubrica / sizeof rubrica[0];

    for (size_t i = 0; i < n; ++i) {
        printf("%-14s %-8s %s\n", rubrica[i].nome, rubrica[i].citta, rubrica[i].telefono);
    }
    return 0;
}
```

```uscita
Anna Bianchi   Roma     333 000 0101
Marco Conti    Milano   333 000 0102
Giulia Amato   Torino   333 000 0103
```

## Contare quante volte compare ogni lettera {#conta-lettere}
tipo: ricetta
cosa: Usa un array di 26 contatori indicizzato dalla lettera, senza distinguere maiuscole e minuscole.
cerca: frequenza istogramma contatori tolower isalpha lettere occorrenze histogram
concetto: mappa.conta
livello: medio

### 1. Un contatore per lettera
cosa: `tolower(c) - 'a'` trasforma una lettera in un indice da 0 a 25.

```c
int frequenze[26] = {0};
++frequenze[tolower((unsigned char)*p) - 'a'];
```

### Completo

```c
#include <ctype.h>
#include <stdio.h>

int main(void) {
    const char *testo = "Banana e ananas";
    int frequenze[26] = {0};

    for (const char *p = testo; *p != '\0'; ++p) {
        if (isalpha((unsigned char)*p)) {
            ++frequenze[tolower((unsigned char)*p) - 'a'];
        }
    }
    for (int i = 0; i < 26; ++i) {
        if (frequenze[i] > 0) {
            printf("%c: %d\n", 'a' + i, frequenze[i]);
        }
    }
    return 0;
}
```

```uscita
a: 6
b: 1
e: 1
n: 4
s: 1
```

## Minimo, massimo e media di un array {#min-max-media}
tipo: ricetta
cosa: Un solo ciclo calcola minimo, massimo e somma di un array di interi; la media si ottiene dividendo come numero decimale.
cerca: minimo massimo media average somma statistiche array voti
concetto: numero.media
livello: base
vedi: c.array-massimo, c.array-somma

### 1. Partire dal primo elemento
cosa: Minimo e massimo iniziano dal primo valore, non da zero, così funzionano anche con numeri negativi.

```c
int minimo = voti[0];
int massimo = voti[0];
int somma = 0;
```

### Completo

```c
#include <stdio.h>

int main(void) {
    int voti[] = {27, 30, 24, 28, 22};
    size_t n = sizeof voti / sizeof voti[0];

    int minimo = voti[0];
    int massimo = voti[0];
    int somma = 0;
    for (size_t i = 0; i < n; ++i) {
        if (voti[i] < minimo) {
            minimo = voti[i];
        }
        if (voti[i] > massimo) {
            massimo = voti[i];
        }
        somma += voti[i];
    }
    printf("minimo %d, massimo %d, media %.1f\n", minimo, massimo, (double)somma / n);
    return 0;
}
```

```uscita
minimo 22, massimo 30, media 26.2
```

## Trovare i numeri primi con il crivello {#crivello-primi}
tipo: ricetta
cosa: Il crivello di Eratostene segna come composti i multipli di ogni primo; quello che resta senza segno è primo.
cerca: numeri primi eratostene sieve prime algoritmo multipli
livello: medio

### 1. Segnare i multipli
cosa: Per ogni numero non ancora segnato si parte da `n * n`, perché i multipli più piccoli sono già stati segnati.

```c
for (int m = n * n; m <= LIMITE; m += n) {
    composto[m] = true;
}
```

### Completo

```c
#include <stdio.h>

int main(void) {
    enum { LIMITE = 50 };
    bool composto[LIMITE + 1] = {false};

    for (int n = 2; n * n <= LIMITE; ++n) {
        if (!composto[n]) {
            for (int m = n * n; m <= LIMITE; m += n) {
                composto[m] = true;
            }
        }
    }

    const char *separatore = "";
    for (int n = 2; n <= LIMITE; ++n) {
        if (!composto[n]) {
            printf("%s%d", separatore, n);
            separatore = " ";
        }
    }
    printf("\n");
    return 0;
}
```

```uscita
2 3 5 7 11 13 17 19 23 29 31 37 41 43 47
```

## Scrivere un numero in binario {#numero-in-binario}
tipo: ricetta
cosa: Stampa gli 8 bit di un numero dal più significativo al meno significativo con shift e AND.
cerca: binario bit shift stampa binary conversione base 2 maschera
livello: medio
vedi: c.bit-a-bit, c.flag-bit

### 1. Isolare un bit
cosa: `n >> bit` porta il bit voluto in fondo, `& 1` lo isola.

```c
int valore = (n >> bit) & 1;
```

### Completo

```c
#include <stdio.h>

void stampa_binario(unsigned int n) {
    for (int bit = 7; bit >= 0; --bit) {
        putchar(((n >> bit) & 1) ? '1' : '0');
    }
    putchar('\n');
}

int main(void) {
    stampa_binario(5);
    stampa_binario(200);
    stampa_binario(0xFF);
    return 0;
}
```

```uscita
00000101
11001000
11111111
```

## Comporre un testo in un buffer senza sforare {#componi-testo}
tipo: ricetta
cosa: Costruisce un testo con `snprintf` e controlla il valore restituito per accorgersi se non c’è stato spazio.
cerca: snprintf buffer troncamento overflow sprintf comporre concatenare formattare
concetto: testo.interpola
livello: medio
vedi: c.snprintf-troncamento

### 1. Confrontare lunghezza e buffer
cosa: `snprintf` restituisce la lunghezza che il testo avrebbe avuto: se è almeno pari alla dimensione, il testo è stato tagliato.

```c
int n = snprintf(dest, dimensione, "%s %s", nome, cognome);
return n >= 0 && (size_t)n < dimensione;
```

### Completo

```c
#include <stdio.h>

bool componi(char *dest, size_t dimensione, const char *nome, const char *cognome) {
    int n = snprintf(dest, dimensione, "%s %s", nome, cognome);
    return n >= 0 && (size_t)n < dimensione;
}

int main(void) {
    char etichetta[16];

    if (componi(etichetta, sizeof etichetta, "Anna", "Bianchi")) {
        printf("ok: %s\n", etichetta);
    }
    if (!componi(etichetta, sizeof etichetta, "Giulia Maria", "Amato Rossi")) {
        printf("troppo lungo\n");
    }
    return 0;
}
```

```uscita
ok: Anna Bianchi
troppo lungo
```

## Dividere una riga CSV in campi {#dividi-csv}
tipo: ricetta
cosa: Spezza una riga con separatore `;` in campi usando `strtok` su una copia modificabile.
cerca: csv strtok split dividere campi separatore token parsing
concetto: testo.dividi
livello: medio
vedi: c.dividi-strtok

### 1. Primo campo e successivi
cosa: La prima chiamata riceve il testo, le successive `NULL`. Il testo viene modificato: lavora su un array, non su un letterale.

```c
for (char *campo = strtok(riga, ";"); campo != NULL; campo = strtok(NULL, ";")) {
    printf("%s\n", campo);
}
```

### Completo

```c
#include <stdio.h>
#include <string.h>

int main(void) {
    char riga[] = "Anna;Bianchi;Roma;333 000 0101";
    int numero = 0;

    for (char *campo = strtok(riga, ";"); campo != NULL; campo = strtok(NULL, ";")) {
        printf("%d: %s\n", ++numero, campo);
    }
    return 0;
}
```

```uscita
1: Anna
2: Bianchi
3: Roma
4: 333 000 0101
```

## Cercare un contatto per nome {#cerca-contatto}
tipo: ricetta
cosa: Scorre un array di struct, confronta il nome con `strcmp` e restituisce un puntatore al contatto o `NULL`.
cerca: ricerca lineare find struct strcmp puntatore NULL rubrica cercare nome
concetto: lista.trova
livello: medio
vedi: c.puntatore-restituisci-elemento, c.confronta-strcmp

### 1. Restituire un puntatore o NULL
cosa: Se il contatto esiste restituisci il suo indirizzo; se manca, `NULL`. Il chiamante deve controllare.

```c
const Contatto *trova(const Contatto *elenco, size_t n, const char *nome) {
    for (size_t i = 0; i < n; ++i) {
        if (strcmp(elenco[i].nome, nome) == 0) {
            return &elenco[i];
        }
    }
    return NULL;
}
```

### Completo

```c
#include <stdio.h>
#include <string.h>

typedef struct {
    const char *nome;
    const char *telefono;
} Contatto;

const Contatto *trova(const Contatto *elenco, size_t n, const char *nome) {
    for (size_t i = 0; i < n; ++i) {
        if (strcmp(elenco[i].nome, nome) == 0) {
            return &elenco[i];
        }
    }
    return NULL;
}

int main(void) {
    const Contatto rubrica[] = {
        {"Anna", "333 000 0101"},
        {"Marco", "333 000 0102"},
        {"Giulia", "333 000 0103"},
    };
    size_t n = sizeof rubrica / sizeof rubrica[0];
    const char *cercati[] = {"Marco", "Zoe"};

    for (size_t i = 0; i < 2; ++i) {
        const Contatto *c = trova(rubrica, n, cercati[i]);
        if (c != NULL) {
            printf("%s: %s\n", c->nome, c->telefono);
        } else {
            printf("%s: non trovato\n", cercati[i]);
        }
    }
    return 0;
}
```

```uscita
Marco: 333 000 0102
Zoe: non trovato
```

## Trasporre una matrice {#matrice-trasposta}
tipo: ricetta
cosa: Costruisce la trasposta di una matrice 2x3 scambiando righe e colonne con due cicli annidati.
cerca: matrice trasposta array bidimensionale righe colonne cicli annidati 2d
livello: base
vedi: c.array-2d, c.cicli-annidati

### 1. Scambiare gli indici
cosa: L’elemento in riga `r` e colonna `c` della matrice finisce in riga `c` e colonna `r` della trasposta.

```c
t[c][r] = m[r][c];
```

### Completo

```c
#include <stdio.h>

int main(void) {
    int m[2][3] = {{1, 2, 3}, {4, 5, 6}};
    int t[3][2];

    for (int r = 0; r < 2; ++r) {
        for (int c = 0; c < 3; ++c) {
            t[c][r] = m[r][c];
        }
    }

    for (int r = 0; r < 3; ++r) {
        printf("%d %d\n", t[r][0], t[r][1]);
    }
    return 0;
}
```

```uscita
1 4
2 5
3 6
```

## Stampare la data e l’ora di oggi {#data-di-oggi}
tipo: ricetta
cosa: Legge l’ora del sistema con `time`, la converte in ora locale con `localtime` e la scrive con `strftime`.
cerca: data ora oggi time localtime strftime now orologio formattare
concetto: data.adesso
livello: base
uscita: varia
vedi: c.data-oggi-localtime, c.formatta-strftime

### 1. Leggere e convertire l’ora
cosa: `time(NULL)` dà i secondi dal 1970; `localtime` li scompone in giorno, mese, ora.

```c
time_t adesso = time(NULL);
struct tm *locale = localtime(&adesso);
```

### 2. Formattare
cosa: `strftime` scrive nel buffer secondo il formato e restituisce 0 se lo spazio è insufficiente.

```c
char testo[32];
strftime(testo, sizeof testo, "%d/%m/%Y %H:%M", locale);
```

### Completo

```c
#include <stdio.h>
#include <time.h>

int main(void) {
    time_t adesso = time(NULL);
    struct tm *locale = localtime(&adesso);
    char testo[32];

    if (locale == NULL || strftime(testo, sizeof testo, "%d/%m/%Y %H:%M", locale) == 0) {
        return 1;
    }
    printf("Oggi: %s\n", testo);
    return 0;
}
```
