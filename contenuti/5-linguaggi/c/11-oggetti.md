---
argomento: oggetti
titolo: Struct, union, enum e typedef
intro: C non ha classi: i dati si raggruppano con struct, union ed enum e le operazioni sono funzioni che li ricevono.
---

## Definire una struct {#struct-definisci}
sintassi: struct Nome { tipo campo; … };
cosa: Una struct raggruppa campi di tipi diversi sotto un solo nome. Ai campi si accede con il punto: `variabile.campo`.
cerca: struct struttura record campi dati raggruppare classe oggetto
concetto: oggetto.struttura-dati
livello: base
vedi: c.struct-designati, c.typedef-alias

```c
#include <stdio.h>

struct Punto {
    double x;
    double y;
};

struct Punto p = {1.5, 2.0};
p.y = 4.0;
printf("(%.1f, %.1f)\n", p.x, p.y);
```

```uscita
(1.5, 4.0)
```

## Inizializzare una struct per nome {#struct-designati}
sintassi: struct Tipo v = {.campo = valore, …};
cosa: Gli inizializzatori designati indicano il campo per nome, in qualunque ordine. I campi non nominati partono da zero.
cerca: designated initializer inizializzare struct per nome campi creare oggetto costruttore
concetto: oggetto.crea
livello: base

```c
#include <stdio.h>

struct Contatto {
    const char *nome;
    const char *citta;
    int preferito;
};

struct Contatto c = {.nome = "Anna", .citta = "Roma"};
printf("%s %s %d\n", c.nome, c.citta, c.preferito);
```

```uscita
Anna Roma 0
```

## Dare un nome a un tipo con typedef {#typedef-alias}
sintassi: typedef tipo_esistente NuovoNome;
cosa: `typedef` crea un alias: con le struct evita di scrivere `struct` a ogni uso. Non crea un tipo nuovo e non occupa memoria.
cerca: typedef alias nome tipo struct anonima sinonimo definire tipo
livello: base

```c
#include <stdio.h>

typedef unsigned int Eta;
typedef struct {
    const char *nome;
    Eta eta;
} Persona;

Persona p = {"Anna", 34};
printf("%s ha %u anni\n", p.nome, p.eta);
```

```uscita
Anna ha 34 anni
```

## Struct dentro un’altra struct {#struct-annidate}
sintassi: p.campo.sottocampo
cosa: Un campo può essere a sua volta una struct. Si concatenano i punti per arrivare al valore, e l’inizializzatore usa graffe annidate.
cerca: struct annidate nested struct campo struct composizione sottostruttura
livello: base

```c
#include <stdio.h>

typedef struct { const char *via; const char *citta; } Indirizzo;
typedef struct { const char *nome; Indirizzo casa; } Persona;

Persona p = {"Anna", {"Via Roma 1", "Torino"}};
printf("%s abita a %s, %s\n", p.nome, p.casa.citta, p.casa.via);
```

```uscita
Anna abita a Torino, Via Roma 1
```

## Un array di struct {#array-di-struct}
sintassi: Tipo elenco[] = {{…}, {…}};
cosa: Un array di struct è una tabella: ogni elemento è una riga. Si scorre con un indice e `elenco[i].campo`.
cerca: array di struct tabella record elenco lista di oggetti rubrica
livello: base

```c
#include <stdio.h>

typedef struct { const char *nome; int eta; } Persona;

Persona rubrica[] = {{"Anna", 34}, {"Marco", 41}, {"Giulia", 26}};
size_t n = sizeof rubrica / sizeof rubrica[0];
for (size_t i = 0; i < n; ++i) {
    printf("%s: %d\n", rubrica[i].nome, rubrica[i].eta);
}
```

```uscita
Anna: 34
Marco: 41
Giulia: 26
```

## Puntatore a struct e operatore freccia {#struct-puntatore}
sintassi: puntatore->campo · (*puntatore).campo
cosa: Con un puntatore a struct si usa `->` per accedere ai campi: è la forma abbreviata di `(*puntatore).campo`.
cerca: freccia -> puntatore struct accesso campo dereferenziare arrow operator passare indirizzo
livello: base
vedi: c.struct-metodo

Le parentesi in `(*puntatore).campo` servono perché `.` ha precedenza su `*`. Passare l’indirizzo a una funzione evita di copiare la struct.

```c
#include <stdio.h>

typedef struct { const char *nome; int eta; } Persona;

Persona p = {"Anna", 34};
Persona *ptr = &p;
ptr->eta += 1;
printf("%s %d %d\n", ptr->nome, ptr->eta, (*ptr).eta);
```

```uscita
Anna 35 35
```

## Una funzione che lavora su una struct {#struct-metodo}
sintassi: void operazione(Tipo *oggetto, …)
cosa: In C i metodi sono funzioni che ricevono come primo parametro il puntatore alla struct. Passando il puntatore la funzione modifica l’originale.
cerca: metodo funzione su struct oggetto this puntatore operazione modificare campo
concetto: oggetto.metodo
livello: base

```c
#include <stdio.h>

typedef struct { const char *nome; int eta; } Persona;

void compleanno(Persona *p) {
    p->eta += 1;
}

int main(void) {
    Persona anna = {"Anna", 34};
    compleanno(&anna);
    printf("%s ha %d anni\n", anna.nome, anna.eta);
    return 0;
}
```

```uscita
Anna ha 35 anni
```

## Una funzione che crea una struct {#struct-costruttore}
sintassi: Tipo nuovo_tipo(parametri) { return (Tipo){…}; }
cosa: Per simulare un costruttore scrivi una funzione che restituisce la struct già inizializzata, anche con valori di controllo.
cerca: costruttore constructor creare struct funzione new init factory compound literal
concetto: oggetto.costruttore
livello: medio

```c
#include <stdio.h>

typedef struct { const char *nome; int eta; } Persona;

Persona nuova_persona(const char *nome, int eta) {
    return (Persona){.nome = nome, .eta = eta};
}

int main(void) {
    Persona p = nuova_persona("Marco", 41);
    printf("%s %d\n", p.nome, p.eta);
    return 0;
}
```

```uscita
Marco 41
```

## Descrivere una struct come testo {#struct-in-testo}
sintassi: void tipo_in_testo(const Tipo *x, char *buffer, size_t n)
cosa: Una funzione scrive i campi in un buffer con `snprintf`, l’equivalente di `toString`. Passare la dimensione del buffer evita overflow.
cerca: tostring to string stampa struct descrivere oggetto testo snprintf formattare
concetto: oggetto.testo
livello: medio

```c
#include <stdio.h>

typedef struct { const char *nome; int eta; } Persona;

void persona_in_testo(const Persona *p, char *buffer, size_t n) {
    snprintf(buffer, n, "%s (%d anni)", p->nome, p->eta);
}

int main(void) {
    Persona p = {"Giulia", 26};
    char testo[40];
    persona_in_testo(&p, testo, sizeof testo);
    puts(testo);
    return 0;
}
```

```uscita
Giulia (26 anni)
```

## Copiare una struct {#struct-copia}
sintassi: Tipo b = a;
cosa: L’assegnazione copia tutti i campi: le due variabili sono indipendenti. Se un campo è un puntatore, si copia l’indirizzo e non il testo a cui punta.
cerca: copiare struct assegnazione copia superficiale clonare oggetto shallow copy
concetto: oggetto.copia
livello: base

```c
#include <stdio.h>

typedef struct { const char *nome; int eta; } Persona;

Persona a = {"Anna", 34};
Persona b = a;
b.eta = 35;
printf("%d %d\n", a.eta, b.eta);
```

```uscita
34 35
```

## Confrontare due struct {#struct-uguaglianza}
sintassi: confronto campo per campo
cosa: `==` non funziona con le struct. Scrivi una funzione che confronta i campi; per i testi usa `strcmp`. `memcmp` è inaffidabile per via del padding.
cerca: confrontare struct uguali equals uguaglianza memcmp oggetti campo per campo
concetto: oggetto.uguaglianza
livello: medio

```c
#include <stdio.h>
#include <string.h>

typedef struct { const char *nome; int eta; } Persona;

bool uguali(Persona a, Persona b) {
    return strcmp(a.nome, b.nome) == 0 && a.eta == b.eta;
}

int main(void) {
    Persona a = {"Anna", 34}, b = {"Anna", 34}, c = {"Anna", 35};
    printf("%d %d\n", uguali(a, b), uguali(a, c));
    return 0;
}
```

```uscita
1 0
```

## Dimensione di una struct e padding {#struct-padding}
sintassi: sizeof(struct Tipo)
cosa: Il compilatore inserisce byte vuoti per allineare i campi, quindi la struct può essere più grande della somma dei campi. L’ordine dei campi cambia la dimensione.
cerca: padding allineamento sizeof struct dimensione byte vuoti alignment ordine campi
livello: avanzato

I valori dell’esempio valgono per piattaforme con `int` da 4 byte allineato a 4.

```c
#include <stdio.h>

struct A { char c; int n; char d; };
struct B { int n; char c; char d; };

printf("%zu %zu\n", sizeof(struct A), sizeof(struct B));
```

```uscita
12 8
```

## Condividere la memoria con una union {#union-definisci}
sintassi: union Nome { tipo a; tipo b; };
cosa: I membri di una union occupano lo stesso spazio: ne usi uno alla volta. La dimensione è quella del membro più grande.
cerca: union unione memoria condivisa varianti campi sovrapposti tipo variante
livello: medio

```c
#include <stdio.h>

union Valore {
    int intero;
    double decimale;
};

union Valore v;
v.intero = 42;
printf("%d\n", v.intero);
v.decimale = 2.5;
printf("%.1f %zu\n", v.decimale, sizeof v);
```

```uscita
42
2.5 8
```

## Una union con l’etichetta del tipo {#union-etichettata}
sintassi: struct { enum { A, B } tipo; union { … }; }
cosa: Una union non sa quale membro è valido: un campo `enum` accanto alla union lo ricorda. È il modo di costruire valori che possono avere tipi diversi.
cerca: tagged union variante etichetta tipo enum union anonima valore dinamico sum type
livello: avanzato

```c
#include <stdio.h>

typedef struct {
    enum { INTERO, DECIMALE } tipo;
    union { int i; double d; };
} Numero;

Numero n = {.tipo = DECIMALE, .d = 2.5};
if (n.tipo == DECIMALE) {
    printf("decimale %.1f\n", n.d);
} else {
    printf("intero %d\n", n.i);
}
```

```uscita
decimale 2.5
```

## Definire un enum {#enum-definisci}
sintassi: enum Nome { VALORE_A, VALORE_B, … };
cosa: Un enum dà nomi a costanti intere che partono da 0 e crescono di uno. I nomi sono visibili ovunque nel blocco, senza prefisso.
cerca: enum enumerazione costanti nominate elenco valori fissi stati giorni
concetto: variabile.enumerazione
livello: base

I nomi degli enum non hanno un proprio spazio: usa un prefisso o il maiuscolo per evitare collisioni.

```c
#include <stdio.h>

enum Giorno { LUNEDI, MARTEDI, MERCOLEDI };

enum Giorno oggi = MARTEDI;
printf("%d\n", oggi);
if (oggi == MARTEDI) {
    puts("oggi è martedì");
}
```

```uscita
1
oggi è martedì
```

## Dare valori precisi alle costanti di un enum {#enum-valori}
sintassi: enum Nome { A = 10, B = 20, C };
cosa: Puoi assegnare un valore a ogni costante: quelle senza valore proseguono dal numero precedente più uno. Con `typedef` eviti di scrivere `enum` a ogni uso.
cerca: enum valori espliciti typedef enum numeri costanti codici stato
livello: base

```c
#include <stdio.h>

typedef enum { ATTESA = 10, ATTIVO = 20, CHIUSO } Stato;

Stato s = CHIUSO;
printf("%d %d\n", ATTIVO, s);
```

```uscita
20 21
```

## Scegliere il tipo sottostante di un enum {#enum-tipo-c23}
sintassi: enum Nome : tipo { … };
cosa: Da C23 puoi fissare il tipo intero usato dall’enum, per esempio `unsigned char`. Ne controlli la dimensione, utile con file e protocolli.
cerca: enum tipo sottostante underlying type dimensione byte unsigned char c23
livello: avanzato
da: C23

```c
#include <stdio.h>

enum Colore : unsigned char { ROSSO, VERDE, BLU };

printf("%zu %d\n", sizeof(enum Colore), VERDE);
```

```uscita
1 1
```

## Stampare il nome di una costante enum {#enum-nomi}
sintassi: const char *nomi[] = {[COSTANTE] = "nome", …};
cosa: C non conosce i nomi delle costanti a run time: li associ tu con un array indicizzato dall’enum, con inizializzatori designati.
cerca: enum nome in testo stampare enum to string array nomi conversione
livello: medio

```c
#include <stdio.h>

enum Giorno { LUNEDI, MARTEDI, MERCOLEDI };
const char *nomi[] = {[LUNEDI] = "lunedì", [MARTEDI] = "martedì", [MERCOLEDI] = "mercoledì"};

enum Giorno g = MARTEDI;
printf("%s\n", nomi[g]);
```

```uscita
martedì
```
