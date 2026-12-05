---
argomento: analisi
titolo: Formattazione e analisi del codice
intro: Strumenti che leggono il codice senza eseguirlo: formattano, cercano errori di stile e difetti. Clang-format viene eseguito; gli altri sono descritti.
---

## Formattare il codice con clang-format {#clang-format}
sintassi: clang-format --style=LLVM sorgente.c · clang-format -i sorgente.c
cosa: Riscrive il codice con indentazione e spazi uniformi. Senza `-i` stampa il risultato; con `-i` modifica il file. Gli stili pronti sono `LLVM`, `Google`, `Chromium`, `Mozilla`, `WebKit`.
cerca: clang-format formattare indentazione stile LLVM Google formattatore codice bello -i
concetto: build.formatta
livello: base
vedi: compilatori.clang-format-stile
prova: esegui

```c prepara
// file: brutto.c
int main(void){int x=1;if(x){return 0;}return x;}
```

```bash
clang-format --style=LLVM brutto.c
```

```uscita
int main(void) {
  int x = 1;
  if (x) {
    return 0;
  }
  return x;
}
```

## Fissare lo stile in un file {#clang-format-stile}
sintassi: .clang-format → BasedOnStyle: Google
cosa: Un file `.clang-format` nella radice del progetto vale per tutti i file sotto di esso. Parti da uno stile pronto e cambia solo ciò che ti serve. `--dump-config` stampa la configurazione completa.
cerca: .clang-format BasedOnStyle IndentWidth ColumnLimit stile progetto configurazione dump-config
livello: medio
vedi: compilatori.clang-format
prova: sintassi

```yaml
BasedOnStyle: Google
IndentWidth: 4
ColumnLimit: 100
```

## Cercare difetti con clang-tidy {#clang-tidy}
sintassi: clang-tidy sorgente.c -checks='…' -- opzioni-compilatore
cosa: Analizza il sorgente e segnala errori probabili e stile non coerente. Le opzioni dopo `--` sono quelle di compilazione. Senza `-checks` né `.clang-tidy` usa solo pochi controlli predefiniti.
cerca: clang-tidy analisi statica controlli checks lint bugprone readability warning stile difetti
concetto: build.lint
livello: medio
vedi: compilatori.clang-tidy-config, cmake.generatore-compile-commands
prova: esegui
uscita: varia

Con un `compile_commands.json` scrivi solo `clang-tidy -p build sorgente.cpp`: le opzioni di compilazione le prende da lì.

```c prepara
// file: tidy.c
#include <stdio.h>

int main(void) {
    int n = 3;
    if (n > 2)
        puts("grande");
    return 0;
}
```

```bash
clang-tidy tidy.c -checks='-*,readability-braces-around-statements' -- -std=c17
```

## Scegliere i controlli di clang-tidy {#clang-tidy-config}
sintassi: .clang-tidy → Checks: 'gruppo-*,-controllo'
cosa: Il file `.clang-tidy` elenca i controlli: un `*` ne attiva un gruppo, un `-` davanti ne toglie uno. `WarningsAsErrors` trasforma in errori quelli che indichi.
cerca: .clang-tidy Checks WarningsAsErrors HeaderFilterRegex bugprone readability modernize configurazione controlli
livello: avanzato
vedi: compilatori.clang-tidy
prova: sintassi

```yaml
Checks: 'bugprone-*,readability-*,-readability-magic-numbers'
WarningsAsErrors: ''
HeaderFilterRegex: '.*'
```

## Trovare difetti con cppcheck {#cppcheck}
sintassi: cppcheck --enable=warning,style sorgente.c
cosa: Analizzatore statico indipendente dal compilatore: trova perdite di memoria, indici fuori limite e variabili inutilizzate. Con `--enable=all` attiva anche i controlli sulle prestazioni.
cerca: cppcheck analisi statica memory leak indice fuori limite --enable=all --std difetti sorgente
livello: medio
vedi: compilatori.clang-tidy
prova: doc

```bash
cppcheck --enable=warning,style --std=c11 sorgente.c
```

## Cercare errori di memoria con valgrind {#valgrind}
sintassi: valgrind --leak-check=full ./programma
cosa: Esegue il programma in una macchina virtuale e segnala memoria non liberata, letture non inizializzate e accessi fuori dai limiti. Gira su Linux (e in parte su macOS), non su Windows.
cerca: valgrind memcheck leak-check memoria perdite accessi invalidi linux heap dr memory
livello: medio
vedi: c.debug-valgrind, compilatori.debug-sanitizer
prova: doc

Il programma va compilato con `-g` per avere le righe nei messaggi. Su Windows usa i sanitizer di Clang o di MSVC.

```bash
gcc -g -O0 programma.c -o programma
valgrind --leak-check=full ./programma
```
