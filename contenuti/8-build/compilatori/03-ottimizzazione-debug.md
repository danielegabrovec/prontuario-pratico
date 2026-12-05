---
argomento: ottimizzazione-debug
titolo: Ottimizzazione e debug
intro: Con quali opzioni compilare per cercare gli errori e con quali per avere un programma veloce o piccolo.
---

## Aggiungere i simboli di debug con -g {#debug-simboli}
sintassi: gcc -g -O0 sorgente.c -o programma
cosa: `-g` aggiunge al programma nomi di funzioni, variabili e numeri di riga, che il debugger usa. `-O0` evita che l’ottimizzatore riordini il codice, così gdb mostra quello che hai scritto.
cerca: -g -O0 simboli debug informazioni debugger gdb lldb numeri riga build debug
livello: base
vedi: c.debug-gdb-avvia, cpp.debug-simboli, compilatori.gdb-avvia
prova: esegui

```c prepara
// file: ciao.c
#include <stdio.h>

int main(void) {
    puts("Ciao dalla rubrica");
    return 0;
}
```

```bash
gcc -g -O0 ciao.c -o ciao
./ciao
```

```uscita
Ciao dalla rubrica
```

## Compilare per la velocità {#ottimizza-o2}
sintassi: gcc -O2 sorgente.c -o programma
cosa: `-O2` è il livello consigliato per i programmi finiti. Gli altri: `-O0` nessuna ottimizzazione, `-O1` poche, `-O3` più aggressiva, `-Os` per la dimensione, `-Og` per il debug.
cerca: -O2 -O1 -O0 -O3 ottimizzazione livelli velocità release performance ottimizzare
concetto: build.compila-release
livello: base
vedi: compilatori.ottimizza-os, compilatori.ottimizza-o3
prova: esegui

Senza alcuna opzione `-O` GCC non ottimizza: la stessa cosa di `-O0`.

```c prepara
// file: ciao.c
#include <stdio.h>

int main(void) {
    puts("Ciao dalla rubrica");
    return 0;
}
```

```bash
gcc -O2 ciao.c -o ciao
./ciao
```

```uscita
Ciao dalla rubrica
```

## Compilare per avere un programma piccolo {#ottimizza-os}
sintassi: gcc -Os sorgente.c -o programma
cosa: `-Os` ottimizza come `-O2` ma evita ciò che fa crescere il codice. Serve nei sistemi con poca memoria. `-Oz` di Clang riduce ancora di più.
cerca: -Os -Oz dimensione piccolo size ridurre eseguibile embedded memoria compatto
livello: medio
vedi: compilatori.ottimizza-o2, compilatori.ottimizza-strip
prova: esegui

```c prepara
// file: ciao.c
#include <stdio.h>

int main(void) {
    puts("Ciao dalla rubrica");
    return 0;
}
```

```bash
gcc -Os ciao.c -o ciao
./ciao
```

```uscita
Ciao dalla rubrica
```

## Ottimizzare senza ostacolare il debug {#ottimizza-og}
sintassi: gcc -Og -g sorgente.c -o programma
cosa: `-Og` attiva solo le ottimizzazioni che non disturbano gdb: il programma è più veloce di `-O0` e le variabili restano leggibili.
cerca: -Og debug ottimizzazione leggera gdb variabili ottimizzate away compromesso
livello: medio
vedi: compilatori.debug-simboli
prova: esegui

```c prepara
// file: ciao.c
#include <stdio.h>

int main(void) {
    puts("Ciao dalla rubrica");
    return 0;
}
```

```bash
gcc -Og -g ciao.c -o ciao
./ciao
```

```uscita
Ciao dalla rubrica
```

## Usare le ottimizzazioni più spinte {#ottimizza-o3}
sintassi: gcc -O3 · gcc -Ofast
cosa: `-O3` vettorizza e inserisce le funzioni nel punto di chiamata: non è sempre più veloce di `-O2`. `-Ofast` aggiunge `-ffast-math`, che rompe le regole dei numeri in virgola mobile.
cerca: -O3 -Ofast -ffast-math vettorizzazione inline aggressiva velocità massima virgola mobile
livello: avanzato
vedi: compilatori.ottimizza-o2
prova: esegui

Misura sempre con il tuo programma prima di preferire `-O3` a `-O2`.

```c prepara
// file: ciao.c
#include <stdio.h>

int main(void) {
    puts("Ciao dalla rubrica");
    return 0;
}
```

```bash
gcc -O3 ciao.c -o ciao
./ciao
```

```uscita
Ciao dalla rubrica
```

## Compilare per il processore in uso {#ottimizza-native}
sintassi: gcc -O2 -march=native sorgente.c
cosa: Usa tutte le istruzioni del processore su cui compili (AVX, per esempio). Il programma può non funzionare su un computer più vecchio: non distribuirlo così.
cerca: -march=native -mtune=native avx istruzioni cpu processore ottimizzazione architettura
livello: avanzato
vedi: compilatori.ottimizza-o2
prova: esegui

```c prepara
// file: ciao.c
#include <stdio.h>

int main(void) {
    puts("Ciao dalla rubrica");
    return 0;
}
```

```bash
gcc -O2 -march=native ciao.c -o ciao
./ciao
```

```uscita
Ciao dalla rubrica
```

## Ottimizzare tutto il programma insieme (LTO) {#ottimizza-lto}
sintassi: gcc -O2 -flto file1.c file2.c -o programma
cosa: Con `-flto` il compilatore rimanda le ottimizzazioni al collegamento, quando vede tutti i file: può inserire funzioni di un file dentro un altro. Va dato sia in compilazione sia in collegamento.
cerca: -flto link time optimization lto ottimizzazione collegamento più file inline cross modulo
livello: avanzato
vedi: cmake.proprieta-lto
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

```bash
gcc -O2 -flto main.c calcolo.c -o app
./app
```

```uscita
5
```

## Spegnere gli assert nella versione finale {#ottimizza-ndebug}
sintassi: gcc -DNDEBUG sorgente.c
cosa: Con la macro `NDEBUG` le chiamate a `assert` spariscono dal programma. In debug gli `assert` fermano il programma, nella versione finale non costano niente.
cerca: NDEBUG assert disattivare controlli release asserzioni -DNDEBUG assert.h
livello: medio
vedi: compilatori.define
prova: esegui

Non mettere nell’`assert` istruzioni che servono davvero: con `NDEBUG` non vengono eseguite.

```c prepara
// file: controllo.c
#include <assert.h>
#include <stdio.h>

int main(void) {
    assert(1 + 1 == 3);
    puts("Controllo saltato");
    return 0;
}
```

```bash
gcc -DNDEBUG controllo.c -o controllo
./controllo
```

```uscita
Controllo saltato
```

## Togliere i simboli dal programma {#ottimizza-strip}
sintassi: gcc -s sorgente.c · strip programma
cosa: `-s` toglie la tabella dei simboli: il file diventa più piccolo e più difficile da analizzare. Per il debug tieni una copia con i simboli.
cerca: -s strip simboli ridurre dimensione eseguibile tabella simboli rilascio release
livello: medio
vedi: compilatori.ottimizza-os
prova: esegui

```c prepara
// file: ciao.c
#include <stdio.h>

int main(void) {
    puts("Ciao dalla rubrica");
    return 0;
}
```

```bash
gcc -O2 -s ciao.c -o ciao
./ciao
```

```uscita
Ciao dalla rubrica
```

## Cercare errori di memoria con i sanitizer {#debug-sanitizer}
sintassi: gcc -g -fsanitize=address,undefined sorgente.c
cosa: Il programma controlla se stesso durante l’esecuzione: accessi fuori limite, memoria liberata due volte, overflow di interi. Rallenta, quindi si usa solo in fase di sviluppo.
cerca: -fsanitize address undefined asan ubsan memoria errori runtime buffer overflow sanitizer
livello: medio
vedi: c.debug-asan, c.debug-ubsan, cpp.debug-sanitizer
prova: doc

Con il GCC di MSYS2 su Windows mancano le librerie (`cannot find -lasan`): usa Linux, macOS o WSL, oppure Clang o MSVC (`/fsanitize=address`).

```bash
gcc -g -fsanitize=address,undefined ciao.c -o ciao
./ciao
```
