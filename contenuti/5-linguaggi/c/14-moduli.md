---
argomento: moduli
titolo: Moduli: file .h e .c
intro: In C un modulo è una coppia di file: l’intestazione .h dichiara, il file .c definisce. Header guard, extern, static e compilazione.
---

## Dividere il codice in file .h e .c {#modulo-h-c}
sintassi: #include "modulo.h"
cosa: Il file `.h` dichiara cosa offre il modulo; il file `.c` lo definisce e include il proprio `.h`. Chi usa il modulo include solo il `.h`.
cerca: header intestazione modulo prototipo dichiarazione definizione include virgolette file sorgente
concetto: modulo.pacchetto
livello: base
prova: sintassi
vedi: c.modulo-header-guard, c.modulo-compila-piu-file

Le virgolette cercano prima nella cartella del file, le parentesi angolari `<stdio.h>` solo nelle cartelle del sistema.

```c
/* geometria.h: cosa offre il modulo */
#ifndef GEOMETRIA_H
#define GEOMETRIA_H

double area_cerchio(double raggio);
double perimetro_cerchio(double raggio);

#endif
```

## Evitare l’inclusione doppia con #ifndef {#modulo-header-guard}
sintassi: #ifndef NOME_H  #define NOME_H  …  #endif
cosa: La guardia fa leggere il contenuto dell’header una volta sola, anche se viene incluso più volte direttamente o da altri header.
cerca: header guard include guard doppia inclusione redefinition ifndef define endif ridefinizione
livello: base
vedi: c.modulo-pragma-once

Scegli un nome unico, di solito il nome del file in maiuscolo con `_H`. In questo esempio la funzione è `static inline` solo perché non c’è un file `.c` separato.

```text prepara
file: saluto.h
#ifndef SALUTO_H
#define SALUTO_H
static inline const char *saluto(void) { return "Ciao"; }
#endif
```

```c
#include <stdio.h>
#include "saluto.h"
#include "saluto.h"

int main(void) {
    puts(saluto());
}
```

```uscita
Ciao
```

## Evitare l’inclusione doppia con #pragma once {#modulo-pragma-once}
sintassi: #pragma once
cosa: Una sola riga all’inizio dell’header ottiene lo stesso effetto della guardia `#ifndef`, senza dover inventare un nome.
cerca: pragma once header include guard doppia inclusione compilatore gcc clang msvc
livello: base
vedi: c.modulo-header-guard

Non fa parte dello standard C, ma GCC, Clang e MSVC lo supportano. Per codice che deve funzionare ovunque usa la guardia classica.

```text prepara
file: saluto.h
#pragma once
static inline const char *saluto(void) { return "Ciao"; }
```

```c
#include <stdio.h>
#include "saluto.h"
#include "saluto.h"

int main(void) {
    puts(saluto());
}
```

```uscita
Ciao
```

## Condividere una variabile tra file con extern {#modulo-extern}
sintassi: extern tipo nome;
cosa: `extern` dichiara una variabile senza crearla: nell’header metti la dichiarazione, in un solo file `.c` la definizione.
cerca: extern variabile globale condivisa dichiarazione definizione linker undefined reference più file
livello: medio
vedi: c.modulo-static-nascondi

Se definisci la variabile nell’header, ogni file `.c` che lo include ne crea una copia e il linker segnala una definizione multipla.

```c
#include <stdio.h>

extern int contatore;   /* dichiarazione: esiste, ma altrove */
int contatore = 5;      /* definizione: crea la variabile */

int main(void) {
    printf("%d\n", contatore);
}
```

```uscita
5
```

## Nascondere funzioni e variabili con static {#modulo-static-nascondi}
sintassi: static tipo nome
cosa: Una funzione o una variabile globale `static` è visibile solo nel proprio file `.c`: gli altri moduli non possono usarla né entrare in conflitto con il suo nome.
cerca: static funzione privata interna collegamento interno nascondere visibilità file scope encapsulation linker
concetto: oggetto.privato
livello: medio
vedi: c.modulo-extern

È l’equivalente C dei membri privati: se una funzione non serve fuori dal modulo, dichiarala `static` e non metterla nell’header.

```c
#include <stdio.h>

static int quanti = 0;

static void conta(void) { quanti++; }

int main(void) {
    conta();
    conta();
    printf("%d\n", quanti);
}
```

```uscita
2
```

## Compilare più file con gcc {#modulo-compila-piu-file}
sintassi: gcc main.c modulo.c -o programma
cosa: Elenca tutti i file `.c` nello stesso comando: gcc compila ciascuno e li collega in un solo eseguibile. Gli header non si elencano.
cerca: gcc compilare più file sorgenti linker collegare eseguibile undefined reference multipli
concetto: build.compila
livello: base
prova: fermo
vedi: c.modulo-compila-oggetti

Su Windows l’eseguibile prende l’estensione `.exe` e si avvia con `.\programma`.

```bash
gcc -std=c23 -Wall -Wextra main.c geometria.c -o programma
./programma
```

## Compilare i file uno alla volta {#modulo-compila-oggetti}
sintassi: gcc -c file.c  ·  gcc file.o … -o programma
cosa: Con `-c` gcc produce solo il file oggetto `.o`; un secondo comando li collega. Così, cambiando un file, ricompili solo quello.
cerca: gcc -c oggetto object file collegamento linker make ricompilare incrementale
livello: medio
prova: fermo
vedi: c.modulo-libreria-statica

È il lavoro che fa `make`: ricompila solo i file cambiati e poi richiama il linker.

```bash
gcc -std=c23 -Wall -Wextra -c geometria.c
gcc -std=c23 -Wall -Wextra -c main.c
gcc main.o geometria.o -o programma
```

## Creare una libreria statica {#modulo-libreria-statica}
sintassi: ar rcs libnome.a file.o  ·  gcc main.c -L. -lnome
cosa: `ar` raccoglie i file oggetto in un archivio `libnome.a`; con `-L` e `-l` gcc lo cerca e ne copia dentro l’eseguibile il codice che serve.
cerca: libreria statica archivio ar libreria .a static library linker -L -l riusare
livello: avanzato
prova: fermo
vedi: c.modulo-compila-oggetti

Il nome del file inizia con `lib` e finisce con `.a`, ma nell’opzione `-l` si scrive solo la parte centrale.

```bash
gcc -c geometria.c -o geometria.o
ar rcs libgeometria.a geometria.o
gcc main.c -L. -lgeometria -o programma
```
