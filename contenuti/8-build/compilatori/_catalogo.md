---
catalogo: compilatori
titolo: Compilatori
descrizione: Come si traducono i sorgenti C e C++ in un programma con GCC, Clang e MSVC, e come si cercano gli errori con gdb, lldb e gli analizzatori.
---

## Scheda

| Voce | Valore |
|---|---|
| Compilatori | `gcc` e `g++` (GCC) · `clang` e `clang++` (LLVM) · `cl` (Microsoft) |
| Compilare ed eseguire | `gcc ciao.c -o ciao && ./ciao` (su Windows `ciao.exe`) |
| Fasi | preprocessore, compilazione, assemblaggio, collegamento (link) |
| Debugger | `gdb` · `lldb` |
| Analisi del codice | `clang-format` · `clang-tidy` · `cppcheck` |
| Prova degli esempi | GCC 16 con Git Bash: gli esempi con `gcc`, `g++`, `ar` e `nm` vengono eseguiti davvero |
| Non verificato qui | MSVC, Clang su Linux, gdb e lldb interattivi, valgrind |

## Fonti

- [Manuale di GCC](https://gcc.gnu.org/onlinedocs/gcc/)
- [Opzioni di Clang](https://clang.llvm.org/docs/ClangCommandLineReference.html)
- [Opzioni del compilatore MSVC](https://learn.microsoft.com/cpp/build/reference/compiler-options)
- [Documentazione di GDB](https://sourceware.org/gdb/documentation/)
- [Mappa dei comandi di LLDB](https://lldb.llvm.org/use/map.html)
- [ClangFormat](https://clang.llvm.org/docs/ClangFormat.html)
- [Clang-Tidy](https://clang.llvm.org/extra/clang-tidy/)
