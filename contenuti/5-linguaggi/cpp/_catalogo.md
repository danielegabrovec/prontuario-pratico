---
catalogo: cpp
titolo: C++
descrizione: Linguaggio compilato e multi-paradigma: controllo totale come il C, più classi, template e una libreria standard ricca.
---

## Scheda

| Voce | Valore |
|---|---|
| Tipizzazione | statica e forte: i tipi si dichiarano o si deducono con `auto` |
| Esecuzione | compilato in codice nativo |
| Estensione dei file | `.cpp` per il codice · `.hpp` per le intestazioni |
| Compilare | `g++ -std=c++23 -Wall -Wextra main.cpp -o main` |
| Eseguire | `./main` (su Windows `main.exe`) |
| Memoria | automatica per default (RAII); `new` e `delete` a mano solo in casi rari |
| Output negli esempi | `std::println` e `std::format` (C++23, `<print>` e `<format>`); `std::cout` solo dove la voce parla di iostream |
| Versione collaudata | GCC 16 (C++23) |

## Fonti

- [Riferimento del linguaggio e della libreria standard](https://en.cppreference.com/w/cpp)
- [Documentazione di GCC](https://gcc.gnu.org/onlinedocs/)
- [Libreria standard C++ di GCC (libstdc++)](https://gcc.gnu.org/onlinedocs/libstdc++/)
- [Stato di C++23 in GCC](https://gcc.gnu.org/projects/cxx-status.html)
- [C++ Core Guidelines](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines)
