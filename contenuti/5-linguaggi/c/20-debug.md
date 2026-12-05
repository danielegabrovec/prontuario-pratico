---
argomento: debug
titolo: Debug e strumenti
intro: Trovare gli errori in C: stampe di controllo, avvisi del compilatore, il debugger gdb, i sanitizer di GCC e valgrind.
---

## Stampare un valore con funzione e riga {#debug-stampa-posizione}
sintassi: printf("[%s:%d] x = %d\n", __func__, __LINE__, x)
cosa: `__func__` è il nome della funzione e `__LINE__` la riga corrente: mettili davanti al valore per sapere da dove arriva la stampa.
cerca: printf debug stampa __func__ __LINE__ __FILE__ log traccia controllo valore stderr
concetto: debug.stampa-valore
livello: base
vedi: c.prep-file-line, c.debug-gdb-print, c.avvisi-compilatore

Per le stampe di debug usa `stderr`: non si mescola con l’output vero del programma.

```c
#include <stdio.h>

int main(void) {
    int totale = 42;
    printf("[%s:%d] totale = %d\n", __func__, __LINE__, totale);
}
```

```uscita
[main:5] totale = 42
```

## Compilare con i simboli di debug e avviare gdb {#debug-gdb-avvia}
sintassi: gcc -g -O0 file.c -o programma · gdb ./programma
cosa: L’opzione `-g` inserisce nell’eseguibile i nomi di variabili e righe; `-O0` evita che l’ottimizzatore riordini il codice. Senza `-g` gdb vede solo indirizzi.
cerca: gdb gnu debugger -g simboli debug compilare avviare debugger -O0 eseguibile quit
livello: base
prova: fermo
vedi: c.debug-gdb-break

Si esce da gdb con `quit`. Su Windows con MSYS2 gdb si installa con il pacchetto `mingw-w64-ucrt-x86_64-gdb`.

```bash
gcc -std=c23 -g -O0 main.c -o main
gdb ./main
```

## Fermare il programma con un breakpoint {#debug-gdb-break}
sintassi: break funzione · break file.c:riga · run · continue
cosa: Un breakpoint ferma il programma prima di eseguire la riga indicata. `run` lo avvia e `continue` riprende fino al breakpoint successivo.
cerca: gdb break breakpoint run continue info breakpoints delete punto interruzione fermare
concetto: debug.breakpoint
livello: base
prova: fermo
vedi: c.debug-gdb-next-step

Un breakpoint con condizione, `break main.c:12 if i == 5`, ferma solo quando l’espressione è vera.

```text
(gdb) break main
(gdb) break calcola.c:12
(gdb) info breakpoints
(gdb) run
(gdb) continue
```

## Avanzare riga per riga con next e step {#debug-gdb-next-step}
sintassi: next · step · finish · until
cosa: `next` esegue la riga corrente senza entrare nelle funzioni, `step` ci entra, `finish` esce dalla funzione corrente. Un Invio ripete l’ultimo comando.
cerca: gdb next step finish until passo passo stepping entrare funzione uscire
livello: base
prova: fermo
vedi: c.debug-gdb-break, c.debug-gdb-print

```text
(gdb) next
(gdb) step
(gdb) finish
(gdb) until
```

## Guardare il valore delle variabili in gdb {#debug-gdb-print}
sintassi: print espressione · display espressione · info locals · watch variabile
cosa: `print` mostra un valore o un’espressione; `display` la ristampa a ogni stop; `info locals` mostra tutte le variabili locali; `watch` ferma il programma quando una variabile cambia.
cerca: gdb print display info locals watch ispezionare variabile valore puntatore array
livello: medio
prova: fermo
vedi: c.debug-gdb-bt

Con `print voti[1]@3` stampi tre elementi di un array a partire dall’indice 1, e con `print *p` il valore a cui punta `p`.

```text
(gdb) print totale
(gdb) print *p
(gdb) print voti[1]@3
(gdb) display totale
(gdb) info locals
(gdb) watch totale
```

## Vedere la catena di chiamate con backtrace {#debug-gdb-bt}
sintassi: backtrace · frame N · up · down
cosa: `backtrace` (o `bt`) elenca le funzioni attive, dalla più recente: serve soprattutto dopo un crash per sapere come ci si è arrivati.
cerca: gdb bt frame up down stack trace pila chiamate crash segfault
concetto: errore.traccia
livello: medio
prova: fermo
vedi: c.debug-gdb-print

Dopo un segmentation fault lancia `bt` per vedere la riga esatta. Con `frame 1` o `up` guardi le variabili del chiamante.

```text
(gdb) run
(gdb) backtrace
(gdb) frame 1
(gdb) info locals
```

## Trovare errori di memoria con AddressSanitizer {#debug-asan}
sintassi: gcc -g -fsanitize=address file.c
cosa: Il programma controlla ogni accesso alla memoria e si ferma con un resoconto su overflow di buffer, uso dopo `free` e doppio `free`; con `-fsanitize=leak` segnala le perdite.
cerca: asan address sanitizer fsanitize buffer overflow use after free heap leak
livello: medio
prova: fermo
vedi: c.debug-ubsan, c.debug-valgrind

Funziona con GCC su Linux e con clang, ma non con il GCC di MSYS2 su Windows: il collegamento fallisce con `cannot find -lasan`.

```bash
gcc -std=c23 -g -fsanitize=address -fno-omit-frame-pointer main.c -o main
./main
```

## Trovare comportamenti indefiniti con UBSan {#debug-ubsan}
sintassi: gcc -g -fsanitize=undefined file.c
cosa: Segnala a runtime overflow di interi con segno, divisioni per zero, shift errati e accessi con puntatore non allineato o nullo.
cerca: ubsan undefined behavior sanitizer fsanitize=undefined overflow shift comportamento indefinito runtime
livello: medio
prova: fermo
vedi: c.debug-asan

Le due opzioni si combinano: `-fsanitize=address,undefined`. Come AddressSanitizer, non è disponibile nel GCC di MSYS2.

```bash
gcc -std=c23 -g -fsanitize=undefined main.c -o main
./main
```

## Cercare perdite e accessi errati con valgrind {#debug-valgrind}
sintassi: valgrind --leak-check=full ./programma
cosa: Esegue il programma in una macchina virtuale che controlla ogni accesso alla memoria e ogni allocazione: elenca letture non valide e blocchi mai liberati.
cerca: valgrind memcheck leak check memoria perdite invalid read heap linux strumento esterno
livello: avanzato
prova: fermo
vedi: c.debug-asan

Solo Linux e macOS. Compila con `-g` per avere le righe nel resoconto; il programma gira molto più lentamente.

```bash
gcc -std=c23 -g -O0 main.c -o main
valgrind --leak-check=full ./main
```
