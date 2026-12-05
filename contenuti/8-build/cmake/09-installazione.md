---
argomento: installazione
titolo: Installazione e pacchetti
intro: Le regole install() dicono cosa copiare e dove; cmake --install lo esegue; CPack impacchetta il risultato.
---

## Installare un eseguibile {#installa-bersaglio}
sintassi: install(TARGETS bersaglio RUNTIME DESTINATION bin)
cosa: Registra che il file prodotto va copiato in `bin` (relativo al prefisso di installazione) quando lanci `cmake --install`. Non copia niente durante la build.
cerca: install TARGETS RUNTIME DESTINATION bin installare eseguibile copiare regola
livello: base
vedi: cmake.installa-comando, cmake.installa-cartelle-standard
prova: esegui

```cpp prepara
// file: main.cpp
int main() {}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_executable(rubrica main.cpp)
install(TARGETS rubrica RUNTIME DESTINATION bin)
```

## Installare file e cartelle {#installa-file}
sintassi: install(FILES file… DESTINATION cartella) · install(DIRECTORY cartella/ DESTINATION …)
cosa: `FILES` copia file singoli, `DIRECTORY` copia una cartella intera. Una barra finale (`risorse/`) copia il contenuto invece della cartella stessa.
cerca: install FILES DIRECTORY DESTINATION copiare risorse documentazione share licenza readme
livello: base
vedi: cmake.installa-bersaglio
prova: esegui

```cpp prepara
// file: main.cpp
int main() {}
```

```text prepara
# file: risorse/contatti.csv
Anna Bianchi,333 000 0101
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_executable(rubrica main.cpp)
install(TARGETS rubrica RUNTIME DESTINATION bin)
install(DIRECTORY risorse/ DESTINATION share/rubrica)
```

## Eseguire l’installazione {#installa-comando}
sintassi: cmake --install build --prefix cartella
cosa: Copia i file nelle posizioni descritte da `install()`. Con `--prefix` scegli la radice senza riconfigurare: utile per provare in una cartella locale.
cerca: --install prefix installare copiare dist stage destdir cmake install comando
livello: base
vedi: cmake.installa-bersaglio, cmake.installa-prefisso
prova: esegui
uscita: varia

Senza `--prefix` il prefisso predefinito è `/usr/local` su Linux e `C:/Program Files/<progetto>` su Windows.

```cpp prepara
// file: main.cpp
int main() {}
```

```cmake prepara
# file: CMakeLists.txt
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_executable(rubrica main.cpp)
install(TARGETS rubrica RUNTIME DESTINATION bin)
```

```bash prepara
cmake -S . -B build -G Ninja
cmake --build build
```

```bash
cmake --install build --prefix dist
```

## Usare le cartelle standard {#installa-cartelle-standard}
sintassi: include(GNUInstallDirs) · ${CMAKE_INSTALL_BINDIR}
cosa: Il modulo `GNUInstallDirs` definisce i nomi delle cartelle (`bin`, `lib`, `include`, `share`) con le abitudini di ogni sistema, per esempio `lib64` dove serve.
cerca: GNUInstallDirs CMAKE_INSTALL_BINDIR CMAKE_INSTALL_LIBDIR INCLUDEDIR cartelle standard lib64 install
livello: medio
vedi: cmake.installa-bersaglio, cmake.installa-libreria
prova: esegui

```cpp prepara
// file: main.cpp
int main() {}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
include(GNUInstallDirs)
add_executable(rubrica main.cpp)
install(TARGETS rubrica RUNTIME DESTINATION ${CMAKE_INSTALL_BINDIR})
message(STATUS "bin = ${CMAKE_INSTALL_BINDIR}")
```

```uscita
-- bin = bin
```

## Installare una libreria con le sue intestazioni {#installa-libreria}
sintassi: install(TARGETS lib ARCHIVE … LIBRARY … RUNTIME …)
cosa: Una libreria produce file di tre tipi: `ARCHIVE` (`.a`, `.lib`), `LIBRARY` (`.so`) e `RUNTIME` (`.dll`). Le intestazioni si copiano a parte con `install(DIRECTORY)`.
cerca: install TARGETS ARCHIVE LIBRARY RUNTIME libreria intestazioni include DESTINATION lib dll
livello: medio
vedi: cmake.installa-cartelle-standard
prova: esegui

```cpp prepara
// file: include/contatti.hpp
#pragma once

int conta();
```

```cpp prepara
// file: contatti.cpp
#include "contatti.hpp"

int conta() { return 8; }
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Contatti LANGUAGES CXX)
include(GNUInstallDirs)
add_library(contatti STATIC contatti.cpp)
target_include_directories(contatti PUBLIC include)
install(TARGETS contatti
    ARCHIVE DESTINATION ${CMAKE_INSTALL_LIBDIR}
    LIBRARY DESTINATION ${CMAKE_INSTALL_LIBDIR}
    RUNTIME DESTINATION ${CMAKE_INSTALL_BINDIR})
install(DIRECTORY include/ DESTINATION ${CMAKE_INSTALL_INCLUDEDIR})
```

## Cambiare il prefisso di installazione {#installa-prefisso}
sintassi: -DCMAKE_INSTALL_PREFIX=cartella
cosa: Fissa la radice di installazione alla configurazione. `cmake --install --prefix` la sostituisce al momento dell’installazione e non richiede una nuova configurazione.
cerca: CMAKE_INSTALL_PREFIX prefisso installazione /usr/local DESTDIR radice cartella destinazione
livello: medio
vedi: cmake.installa-comando
prova: sintassi

La variabile d’ambiente `DESTDIR` antepone un’altra radice a ogni percorso: serve a chi crea pacchetti per Linux.

```bash
cmake -S . -B build -G Ninja -DCMAKE_INSTALL_PREFIX=C:/rubrica
```

## Creare un pacchetto con CPack {#installa-cpack}
sintassi: include(CPack) · cpack -G ZIP
cosa: CPack costruisce uno `.zip`, un `.tar.gz` o un installer con ciò che `install()` copia. Includi il modulo in fondo al `CMakeLists.txt` principale.
cerca: CPack pacchetto zip tar.gz installer NSIS deb rpm CPACK_GENERATOR impacchettare distribuire
livello: avanzato
vedi: cmake.installa-comando
prova: sintassi

Prima compila, poi dalla cartella di build lancia `cpack -G ZIP`.

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica VERSION 1.2.0 LANGUAGES NONE)
set(CPACK_GENERATOR ZIP)
set(CPACK_PACKAGE_FILE_NAME "rubrica-${PROJECT_VERSION}")
include(CPack)
```
