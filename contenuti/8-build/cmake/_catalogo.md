---
catalogo: cmake
titolo: CMake
descrizione: Sistema di configurazione per progetti C e C++: descrivi bersagli e dipendenze in CMakeLists.txt e CMake genera i file per Ninja, Make o Visual Studio.
---

## Scheda

| Voce | Valore |
|---|---|
| Che cos’è | generatore di sistemi di build: non compila, prepara la build per un altro strumento |
| File principali | `CMakeLists.txt` · `CMakePresets.json` |
| Configurare | `cmake -S . -B build` |
| Compilare | `cmake --build build` |
| Provare | `ctest --test-dir build --output-on-failure` |
| Generatori usati nel libro | Ninja (un solo tipo di build alla volta) · Visual Studio (più tipi insieme) |
| Versione collaudata | CMake 4.4 con Ninja 1.13 e GCC 16 |

## Fonti

- [Documentazione di CMake](https://cmake.org/cmake/help/latest/)
- [Elenco dei comandi](https://cmake.org/cmake/help/latest/manual/cmake-commands.7.html)
- [Elenco delle variabili](https://cmake.org/cmake/help/latest/manual/cmake-variables.7.html)
- [Espressioni generatrici](https://cmake.org/cmake/help/latest/manual/cmake-generator-expressions.7.html)
- [Preset](https://cmake.org/cmake/help/latest/manual/cmake-presets.7.html)
- [Tutorial ufficiale](https://cmake.org/cmake/help/latest/guide/tutorial/index.html)
