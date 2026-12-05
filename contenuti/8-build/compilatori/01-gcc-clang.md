---
argomento: gcc-clang
titolo: GCC e Clang
intro: I comandi per tradurre C e C++ in un programma. GCC e Clang accettano quasi le stesse opzioni: qui gli esempi usano gcc e g++, che vengono eseguiti davvero.
---

## Compilare ed eseguire un programma C {#compila-esegui}
sintassi: gcc sorgente.c -o programma
cosa: `gcc` compila e collega in un solo comando. `-o` sceglie il nome del file prodotto: senza, si chiama `a.out` (`a.exe` su Windows).
cerca: gcc compilare eseguire programma C -o eseguibile a.out a.exe linker build
concetto: build.compila
livello: base
vedi: c.compila-gcc, cmake.avvio-compila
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
gcc ciao.c -o ciao
./ciao
```

```uscita
Ciao dalla rubrica
```

## Compilare un programma C++ {#compila-cpp}
sintassi: g++ -std=c++23 sorgente.cpp -o programma
cosa: `g++` è `gcc` con la libreria standard di C++. Se compili un `.cpp` con `gcc` il collegamento fallisce, perché mancano `cout` e gli altri nomi della libreria.
cerca: g++ clang++ compilare C++ cpp libreria standard libstdc++ undefined reference cout
livello: base
vedi: cpp.compila-gpp
prova: esegui

```cpp prepara
// file: ciao.cpp
#include <iostream>

int main() {
    std::cout << "Ciao dalla rubrica\n";
}
```

```bash
g++ -std=c++23 ciao.cpp -o ciao
./ciao
```

```uscita
Ciao dalla rubrica
```

## Compilare più file insieme {#piu-file}
sintassi: gcc main.c altro.c -o programma
cosa: Elenca tutti i `.c` del programma: `gcc` compila ognuno e poi li collega. Le intestazioni `.h` non si elencano, le trova con `#include`.
cerca: più file sorgenti multipli compilare insieme collegare moduli main.c separati
livello: base
vedi: compilatori.oggetto, compilatori.collega
prova: esegui

```c prepara
// file: calcolo.h
int somma(int a, int b);
```

```c prepara
// file: calcolo.c
#include "calcolo.h"

int somma(int a, int b) {
    return a + b;
}
```

```c prepara
// file: main.c
#include <stdio.h>

#include "calcolo.h"

int main(void) {
    printf("%d\n", somma(2, 3));
    return 0;
}
```

```bash
gcc main.c calcolo.c -o app
./app
```

```uscita
5
```

## Scegliere lo standard del linguaggio {#standard}
sintassi: gcc -std=c23 · g++ -std=c++23
cosa: `-std` fissa la versione: `c17`, `c23`, `c++20`, `c++23`. Con `gnu23` e `gnu++23` restano attive le estensioni di GCC; con `c23` solo lo standard.
cerca: -std c23 c17 c11 c++20 c++23 gnu23 standard versione linguaggio __STDC_VERSION__
livello: base
vedi: c.standard-versione, cpp.standard-versione
prova: esegui

```c prepara
// file: versione.c
#include <stdio.h>

int main(void) {
    printf("%ld\n", __STDC_VERSION__);
    return 0;
}
```

```bash
gcc -std=c23 versione.c -o versione
./versione
```

```uscita
202311
```

## Compilare senza collegare {#oggetto}
sintassi: gcc -c sorgente.c
cosa: Con `-c` il compilatore si ferma al file oggetto (`.o`, `.obj` con MSVC): codice macchina non ancora collegato. È il passo che si ripete solo per i file modificati.
cerca: -c oggetto .o object compilare solo senza link compilazione separata incrementale
livello: medio
vedi: compilatori.collega
prova: esegui

```c prepara
// file: calcolo.c
int somma(int a, int b) {
    return a + b;
}
```

```bash
gcc -c calcolo.c -o calcolo.o
ls *.o
```

```uscita
calcolo.o
```

## Collegare i file oggetto {#collega}
sintassi: gcc main.o altro.o -o programma
cosa: Il collegamento unisce gli oggetti in un eseguibile e risolve i nomi: se una funzione manca, il linker segnala `undefined reference`.
cerca: link collegare linker oggetti .o undefined reference unresolved external ld programma finale
livello: medio
vedi: compilatori.oggetto, compilatori.librerie-ordine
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
gcc -c main.c
gcc -c calcolo.c
gcc main.o calcolo.o -o app
./app
```

```uscita
5
```

## Indicare dove cercare le intestazioni {#include}
sintassi: gcc -Icartella sorgente.c
cosa: `-I` aggiunge una cartella alla ricerca degli `#include "file.h"` e `#include <file.h>`. Si può ripetere più volte.
cerca: -I include percorso header cartella intestazioni fatal error file mancante
livello: base
vedi: cmake.proprieta-include
prova: esegui

```c prepara
// file: include/calcolo.h
int somma(int a, int b);
```

```c prepara
// file: calcolo.c
#include "calcolo.h"

int somma(int a, int b) {
    return a + b;
}
```

```c prepara
// file: main.c
#include <stdio.h>

#include "calcolo.h"

int main(void) {
    printf("%d\n", somma(2, 3));
    return 0;
}
```

```bash
gcc -Iinclude main.c calcolo.c -o app
./app
```

```uscita
5
```

## Definire una macro dalla riga di comando {#define}
sintassi: gcc -DNOME=valore sorgente.c
cosa: `-D` crea una macro come se scrivessi `#define` in cima al file. Senza valore, `-DDEBUG` vale `1`. Serve per accendere o spegnere parti del codice.
cerca: -D define macro preprocessore -DDEBUG -DNDEBUG costante compilazione condizionale
livello: base
vedi: cmake.proprieta-definizioni
prova: esegui

```c prepara
// file: versione.c
#include <stdio.h>

int main(void) {
    printf("Versione %d\n", VERSIONE);
    return 0;
}
```

```bash
gcc -DVERSIONE=2 versione.c -o versione
./versione
```

```uscita
Versione 2
```

## Vedere il risultato del preprocessore {#preprocessore}
sintassi: gcc -E -P sorgente.c
cosa: `-E` si ferma dopo il preprocessore e stampa il testo con `#include` e macro già espansi. `-P` toglie le righe di servizio sui numeri di riga.
cerca: -E preprocessore macro espansione include output preprocess cpp debug macro
livello: medio
vedi: c.prep-define-costante
prova: esegui

```c prepara
// file: macro.c
#define MAX 10

int doppio = MAX * 2;
```

```bash
gcc -E -P macro.c
```

```uscita
int doppio = 10 * 2;
```

## Produrre il codice assembly {#assembly}
sintassi: gcc -S sorgente.c
cosa: Con `-S` il compilatore scrive il codice assembly in un file `.s` invece dell’oggetto. Utile per vedere che cosa fa davvero un’ottimizzazione.
cerca: -S assembly asm .s assemblatore codice macchina output compilatore -masm=intel
livello: avanzato
vedi: compilatori.ottimizza-o2
prova: esegui

`-masm=intel` usa la sintassi Intel invece di quella AT&T.

```c prepara
// file: ciao.c
int main(void) {
    return 0;
}
```

```bash
gcc -S ciao.c
ls ciao.s
```

```uscita
ciao.s
```

## Tenere i file intermedi {#salva-temporanei}
sintassi: gcc -save-temps sorgente.c
cosa: Salva accanto al sorgente tutti i passaggi: `.i` dopo il preprocessore, `.s` assembly e `.o` oggetto. Comodo per capire cosa succede in ogni fase.
cerca: -save-temps file intermedi .i .s .o fasi compilazione preprocessore assembly
livello: avanzato
vedi: compilatori.preprocessore, compilatori.assembly
prova: esegui

```c prepara
// file: ciao.c
int main(void) {
    return 0;
}
```

```bash
gcc -save-temps ciao.c -o ciao
ls ciao.i ciao.o ciao.s
```

```uscita
ciao.i
ciao.o
ciao.s
```

## Leggere la versione del compilatore {#versione}
sintassi: gcc --version · gcc -dumpmachine
cosa: `--version` mostra la versione, `-dumpmachine` il sistema per cui il compilatore produce codice (per esempio `x86_64-w64-mingw32`).
cerca: --version versione gcc dumpmachine target architettura quale compilatore installato
livello: base
vedi: cmake.avvio-versione
prova: esegui
uscita: varia

```bash
gcc --version | head -n 1
gcc -dumpmachine
```

## Compilare con Clang {#clang}
sintassi: clang -std=c23 sorgente.c -o programma
cosa: Clang accetta quasi tutte le opzioni di GCC: cambia solo il comando (`clang`, `clang++`). I messaggi di errore sono un po’ diversi, ma si leggono nello stesso modo.
cerca: clang clang++ llvm compilatore alternativo gcc opzioni compatibili macos apple
livello: base
vedi: compilatori.compila-esegui
prova: doc

Su macOS `gcc` è spesso un alias di Clang: controlla con `gcc --version`.

```bash
clang -std=c23 -Wall ciao.c -o ciao
clang++ -std=c++23 -Wall ciao.cpp -o ciao
```
