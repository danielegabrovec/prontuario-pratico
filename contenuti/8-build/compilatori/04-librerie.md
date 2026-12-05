---
argomento: librerie
titolo: Librerie statiche e dinamiche
intro: Come si crea una libreria, come la si collega e che cosa fare quando il linker non trova un nome.
---

## Creare una libreria statica con ar {#librerie-statica}
sintassi: ar rcs libnome.a file.o…
cosa: `ar` raccoglie i file oggetto in un archivio `.a`. Il nome deve cominciare con `lib`, così `-lnome` lo trova. Il codice viene copiato dentro ogni programma che la usa.
cerca: ar rcs .a archivio libreria statica creare static lib oggetti libcalcolo
livello: medio
vedi: cmake.bersaglio-statica, compilatori.librerie-usa
prova: esegui

```c prepara
// file: calcolo.c
int somma(int a, int b) {
    return a + b;
}
```

```bash
gcc -c calcolo.c -o calcolo.o
ar rcs libcalcolo.a calcolo.o
ls libcalcolo.a
```

```uscita
libcalcolo.a
```

## Collegare una libreria con -L e -l {#librerie-usa}
sintassi: gcc sorgente.c -Lcartella -lnome
cosa: `-L` aggiunge una cartella dove cercare le librerie, `-l` indica quale: `-lcalcolo` cerca `libcalcolo.a` o `libcalcolo.so`. Il prefisso `lib` e l’estensione si omettono.
cerca: -L -l collegare libreria linker percorso cartella undefined reference cannot find
livello: medio
vedi: compilatori.librerie-statica, compilatori.librerie-ordine
prova: esegui

```c prepara
// file: calcolo.c
int somma(int a, int b) {
    return a + b;
}
```

```c prepara
// file: main.c
#include <stdio.h>

int somma(int a, int b);

int main(void) {
    printf("%d\n", somma(2, 3));
    return 0;
}
```

```bash prepara
gcc -c calcolo.c -o calcolo.o
ar rcs libcalcolo.a calcolo.o
```

```bash
gcc main.c -L. -lcalcolo -o app
./app
```

```uscita
5
```

## Mettere le librerie dopo i sorgenti {#librerie-ordine}
sintassi: gcc main.c -lnome (non gcc -lnome main.c)
cosa: Il linker legge da sinistra a destra: da una libreria statica prende solo ciò che i file già letti hanno richiesto. Scrivi i `-l` dopo sorgenti e oggetti, o compare `undefined reference`.
cerca: ordine -l undefined reference linker libreria prima dopo sorgenti errore collegamento
livello: medio
vedi: compilatori.librerie-usa, compilatori.collega
prova: esegui
atteso: errore

```c prepara
// file: calcolo.c
int somma(int a, int b) {
    return a + b;
}
```

```c prepara
// file: main.c
#include <stdio.h>

int somma(int a, int b);

int main(void) {
    printf("%d\n", somma(2, 3));
    return 0;
}
```

```bash prepara
gcc -c calcolo.c -o calcolo.o
ar rcs libcalcolo.a calcolo.o
```

```bash
gcc -L. -lcalcolo main.c -o app
```

## Creare una DLL con GCC su Windows {#librerie-dll}
sintassi: gcc -shared -o nome.dll sorgente.c
cosa: `-shared` produce una libreria caricata a runtime. Il programma si collega con `-L. -lnome`, e la DLL deve stare accanto all’eseguibile o in una cartella del `PATH`.
cerca: dll -shared libreria dinamica windows mingw creare dll collegare dynamic link
livello: medio
vedi: cmake.bersaglio-condivisa, compilatori.librerie-so
prova: esegui

Con MSVC le funzioni da esportare vanno marcate con `__declspec(dllexport)`; GCC su MinGW esporta tutto se non scrivi niente.

```c prepara
// file: calcolo.c
int somma(int a, int b) {
    return a + b;
}
```

```c prepara
// file: main.c
#include <stdio.h>

int somma(int a, int b);

int main(void) {
    printf("%d\n", somma(2, 3));
    return 0;
}
```

```bash
gcc -shared -o calcolo.dll calcolo.c
gcc main.c -L. -lcalcolo -o app
./app
```

```uscita
5
```

## Creare una libreria condivisa su Linux {#librerie-so}
sintassi: gcc -shared -fPIC -o libnome.so sorgente.c
cosa: `-fPIC` genera codice che può stare a qualunque indirizzo, come richiede una `.so`. A runtime il programma trova la libreria con `LD_LIBRARY_PATH` o con `rpath`.
cerca: .so shared object -fPIC libreria condivisa linux LD_LIBRARY_PATH dinamica creare
livello: medio
vedi: compilatori.librerie-dll, compilatori.librerie-rpath
prova: fermo

Su macOS l’estensione è `.dylib` e l’opzione `-dynamiclib`.

```bash
gcc -shared -fPIC -o libcalcolo.so calcolo.c
gcc main.c -L. -lcalcolo -o app
LD_LIBRARY_PATH=. ./app
```

## Far trovare la libreria al programma {#librerie-rpath}
sintassi: gcc … -Wl,-rpath,'$ORIGIN'
cosa: `rpath` scrive nel programma dove cercare le `.so` a runtime. `$ORIGIN` è la cartella dell’eseguibile: così la libreria si può spedire accanto al programma.
cerca: rpath ORIGIN -Wl linker runtime libreria non trovata shared object LD_LIBRARY_PATH
livello: avanzato
vedi: compilatori.librerie-so
prova: fermo

Le virgolette singole impediscono alla shell di sostituire `$ORIGIN`. Su Windows non serve: le DLL si cercano accanto all’eseguibile.

```bash
gcc main.c -L. -lcalcolo -Wl,-rpath,'$ORIGIN' -o app
```

## Vedere che simboli contiene una libreria {#librerie-nm}
sintassi: nm -g libreria.a
cosa: Elenca i simboli di un archivio o di un oggetto. `T` è una funzione definita lì, `U` un simbolo che arriva da un’altra parte. Aiuta a capire un `undefined reference`.
cerca: nm simboli symbols funzioni definite undefined reference libreria oggetto objdump
livello: avanzato
vedi: compilatori.librerie-ordine
prova: esegui

```c prepara
// file: calcolo.c
int somma(int a, int b) {
    return a + b;
}
```

```bash prepara
gcc -c calcolo.c -o calcolo.o
ar rcs libcalcolo.a calcolo.o
```

```bash
nm -g libcalcolo.a
```

```uscita
calcolo.o:
0000000000000000 T somma
```

## Collegare tutto dentro il programma {#librerie-static}
sintassi: gcc -static sorgente.c -o programma
cosa: Copia nel programma anche la libreria C e le altre dipendenze: il file è più grande, ma gira su un computer senza quelle librerie.
cerca: -static collegamento statico libreria C glibc eseguibile autonomo portabile dipendenze
livello: avanzato
vedi: compilatori.librerie-statica
prova: esegui

Con glibc il collegamento statico completo ha limiti (per esempio sui nomi di rete): su Linux Alpine con musl funziona meglio.

```c prepara
// file: ciao.c
#include <stdio.h>

int main(void) {
    puts("Ciao dalla rubrica");
    return 0;
}
```

```bash
gcc -static ciao.c -o ciao
./ciao
```

```uscita
Ciao dalla rubrica
```

## Collegare la libreria matematica {#librerie-matematica}
sintassi: gcc sorgente.c -lm
cosa: Su Linux funzioni come `sqrt` e `pow` stanno in `libm`, che va chiesta con `-lm`, dopo i sorgenti. Su Windows e macOS non serve, ma non dà fastidio.
cerca: -lm math.h sqrt pow libm undefined reference sqrt matematica collegare
livello: base
vedi: compilatori.librerie-ordine
prova: esegui

```c prepara
// file: radice.c
#include <math.h>
#include <stdio.h>

int main(void) {
    printf("%.1f\n", sqrt(16.0));
    return 0;
}
```

```bash
gcc radice.c -lm -o radice
./radice
```

```uscita
4.0
```

## Chiedere a pkg-config opzioni e librerie {#librerie-pkgconfig}
sintassi: gcc $(pkg-config --cflags --libs nome) sorgente.c
cosa: `pkg-config` stampa le opzioni `-I`, `-L` e `-l` di una libreria installata. Evita di scriverle a mano e funziona anche con le dipendenze della libreria.
cerca: pkg-config cflags libs libreria installata sqlite3 opzioni compilazione gtk openssl
livello: medio
vedi: cmake.dipendenze-pkgconfig
prova: fermo

```bash
gcc main.c $(pkg-config --cflags --libs sqlite3) -o app
```
