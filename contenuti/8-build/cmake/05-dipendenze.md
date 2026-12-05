---
argomento: dipendenze
titolo: Dipendenze e pacchetti
intro: Trovare una libreria già installata, scaricarla durante la configurazione o includerla nel progetto. Gli esempi che scaricano dalla rete non vengono eseguiti.
---

## Trovare una libreria installata {#dipendenze-find-config}
sintassi: find_package(Pacchetto CONFIG REQUIRED)
cosa: Cerca i file `PacchettoConfig.cmake` che la libreria installa con sé e ne importa i bersagli (`fmt::fmt`). È il modo moderno e il più affidabile.
cerca: find_package config fmt libreria installata importare pacchetto REQUIRED CMAKE_PREFIX_PATH
concetto: build.aggiungi-dipendenza
livello: base
vedi: cmake.dipendenze-find-modulo, cmake.dipendenze-prefisso
prova: fermo

Senza `REQUIRED` un pacchetto mancante non ferma la configurazione: controlla `Pacchetto_FOUND`.

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
find_package(fmt CONFIG REQUIRED)
add_executable(rubrica main.cpp)
target_link_libraries(rubrica PRIVATE fmt::fmt)
```

## Usare un modulo Find di CMake {#dipendenze-find-modulo}
sintassi: find_package(Pacchetto REQUIRED COMPONENTS componenti…)
cosa: Per molti pacchetti noti (Threads, Python3, ZLIB, OpenSSL) CMake contiene un modulo `FindPacchetto.cmake` che sa dove cercarli e definisce variabili e bersagli.
cerca: find_package module FindPython3 FindZLIB COMPONENTS modulo find variabili Python3_EXECUTABLE
livello: medio
vedi: cmake.dipendenze-find-config, cmake.proprieta-thread
prova: esegui

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES NONE)
find_package(Python3 REQUIRED COMPONENTS Interpreter QUIET)
message(STATUS "Python ${Python3_VERSION_MAJOR}")
```

```uscita
-- Python 3
```

## Chiedere una versione minima {#dipendenze-versione}
sintassi: find_package(Pacchetto 3.10 REQUIRED)
cosa: Il numero dopo il nome è la versione minima accettata. Con `EXACT` deve essere proprio quella. Se la versione trovata è troppo vecchia, la ricerca fallisce.
cerca: find_package versione minima EXACT version range 3.10 compatibile pacchetto vecchio
livello: medio
vedi: cmake.dipendenze-find-modulo
prova: esegui

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES NONE)
find_package(Python3 3.10 REQUIRED COMPONENTS Interpreter QUIET)
message(STATUS "Trovato: ${Python3_FOUND}")
```

```uscita
-- Trovato: TRUE
```

## Una dipendenza facoltativa {#dipendenze-facoltativa}
sintassi: find_package(Pacchetto QUIET) · if(Pacchetto_FOUND)
cosa: Con `QUIET` e senza `REQUIRED` il pacchetto mancante non è un errore. Controlli `Pacchetto_FOUND` e attivi la funzione solo se c’è.
cerca: find_package QUIET opzionale facoltativa FOUND ZLIB se presente funzione condizionale
livello: medio
vedi: cmake.dipendenze-find-modulo, cmake.condizione-if
prova: esegui
uscita: varia

```cpp prepara
// file: main.cpp
int main() {}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
find_package(ZLIB QUIET)
add_executable(rubrica main.cpp)
if(ZLIB_FOUND)
    target_link_libraries(rubrica PRIVATE ZLIB::ZLIB)
    message(STATUS "Compressione attiva")
else()
    message(STATUS "Compressione disattivata")
endif()
```

## Indicare dove cercare i pacchetti {#dipendenze-prefisso}
sintassi: cmake -S . -B build -DCMAKE_PREFIX_PATH=cartella
cosa: Aggiunge cartelle alla ricerca di `find_package`. Serve quando la libreria è installata fuori dai percorsi standard, per esempio in `C:/librerie`.
cerca: CMAKE_PREFIX_PATH percorso ricerca pacchetto non trovato could not find fmt_DIR prefisso
livello: medio
vedi: cmake.dipendenze-find-config
prova: sintassi

Il messaggio «Could not find a package configuration file» si risolve quasi sempre così, oppure con `-Dfmt_DIR=cartella-con-il-file-config`.

```bash
cmake -S . -B build -DCMAKE_PREFIX_PATH=C:/librerie/fmt
```

## Scaricare una libreria con FetchContent {#dipendenze-fetch}
sintassi: FetchContent_Declare(nome GIT_REPOSITORY url GIT_TAG tag)
cosa: Scarica il sorgente durante la configurazione e lo compila insieme al tuo progetto. `FetchContent_MakeAvailable` lo rende disponibile come se fosse una sottocartella.
cerca: FetchContent_Declare FetchContent_MakeAvailable git scaricare libreria github dipendenza sorgente
livello: base
vedi: cmake.ricetta-fetchcontent, cmake.dipendenze-fetch-url
prova: fermo

Indica sempre un tag preciso e mai `main`: la build resta riproducibile.

```cmake
include(FetchContent)
FetchContent_Declare(fmt
    GIT_REPOSITORY https://github.com/fmtlib/fmt.git
    GIT_TAG 11.0.2)
FetchContent_MakeAvailable(fmt)
target_link_libraries(rubrica PRIVATE fmt::fmt)
```

## Scaricare un archivio con controllo dell’impronta {#dipendenze-fetch-url}
sintassi: FetchContent_Declare(nome URL indirizzo URL_HASH SHA256=impronta)
cosa: Scarica un `.tar.gz` o `.zip` invece di clonare il repository: più veloce e senza Git. L’impronta verifica che il file non sia stato alterato.
cerca: FetchContent URL URL_HASH SHA256 archivio tar.gz zip checksum sicurezza download
livello: medio
vedi: cmake.dipendenze-fetch
prova: fermo

Calcoli l’impronta con `cmake -E sha256sum archivio.tar.gz`.

```cmake
include(FetchContent)
FetchContent_Declare(fmt
    URL https://github.com/fmtlib/fmt/archive/refs/tags/11.0.2.tar.gz
    URL_HASH SHA256=impronta-del-file)
FetchContent_MakeAvailable(fmt)
```

## Usare la libreria di sistema, se c’è {#dipendenze-fetch-find}
sintassi: FetchContent_Declare(nome … FIND_PACKAGE_ARGS CONFIG)
cosa: Prima prova `find_package`; scarica solo se la libreria non è installata. Chi ha già il pacchetto non scarica niente.
cerca: FIND_PACKAGE_ARGS FetchContent find_package prima scaricare dopo fallback installato
livello: avanzato
vedi: cmake.dipendenze-fetch, cmake.dipendenze-find-config
prova: fermo

Serve CMake 3.24 o più recente. Con `-DFETCHCONTENT_TRY_FIND_PACKAGE_MODE=NEVER` forzi sempre il download.

```cmake
include(FetchContent)
FetchContent_Declare(fmt
    GIT_REPOSITORY https://github.com/fmtlib/fmt.git
    GIT_TAG 11.0.2
    FIND_PACKAGE_ARGS CONFIG)
FetchContent_MakeAvailable(fmt)
```

## Includere una libreria nella cartella del progetto {#dipendenze-sottocartella}
sintassi: add_subdirectory(cartella)
cosa: Elabora il `CMakeLists.txt` di una sottocartella e ne aggiunge i bersagli al progetto. Va bene per una libreria copiata nel repository, in `extern` o `lib`.
cerca: add_subdirectory sottocartella extern vendor libreria inclusa copiata submodule
livello: base
vedi: cmake.ricetta-sottocartelle
prova: esegui

```cpp prepara
// file: main.cpp
int conta();

int main() {
    return conta() == 8 ? 0 : 1;
}
```

```cpp prepara
// file: extern/nucleo/nucleo.cpp
int conta() { return 8; }
```

```text prepara
# file: extern/nucleo/CMakeLists.txt
add_library(nucleo STATIC nucleo.cpp)
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_subdirectory(extern/nucleo)
add_executable(rubrica main.cpp)
target_link_libraries(rubrica PRIVATE nucleo)
```

## Trovare una libreria con pkg-config {#dipendenze-pkgconfig}
sintassi: pkg_check_modules(PREFISSO REQUIRED IMPORTED_TARGET nome)
cosa: Interroga `pkg-config` per le librerie che non hanno file CMake. `IMPORTED_TARGET` crea il bersaglio `PkgConfig::PREFISSO` da collegare.
cerca: pkg-config PkgConfig pkg_check_modules IMPORTED_TARGET libreria sqlite3 linux
livello: medio
vedi: cmake.dipendenze-find-config
prova: fermo

Su Windows `pkg-config` è raro: lì conviene vcpkg.

```cmake
find_package(PkgConfig REQUIRED)
pkg_check_modules(SQLITE REQUIRED IMPORTED_TARGET sqlite3)
target_link_libraries(rubrica PRIVATE PkgConfig::SQLITE)
```

## Usare vcpkg {#dipendenze-vcpkg}
sintassi: cmake -DCMAKE_TOOLCHAIN_FILE=…/vcpkg.cmake
cosa: vcpkg installa le librerie; il file di toolchain lo collega a CMake e `find_package` le trova da solo. Nel progetto descrivi le dipendenze in `vcpkg.json`.
cerca: vcpkg toolchain manifest gestore pacchetti microsoft CMAKE_TOOLCHAIN_FILE installare librerie
concetto: build.installa-dipendenze
livello: medio
vedi: cmake.dipendenze-vcpkg-manifest
prova: fermo

Il percorso di `vcpkg` dipende da dove l’hai installato: `VCPKG_ROOT` ne tiene traccia.

```bash
cmake -S . -B build -DCMAKE_TOOLCHAIN_FILE=C:/vcpkg/scripts/buildsystems/vcpkg.cmake
```

## Elencare le dipendenze per vcpkg {#dipendenze-vcpkg-manifest}
sintassi: vcpkg.json → "dependencies": ["nome"]
cosa: Con il manifest accanto a `CMakeLists.txt`, vcpkg installa da solo le librerie elencate durante la configurazione. Ogni progetto ha le sue versioni.
cerca: vcpkg.json manifest dependencies elenco librerie json versioni vcpkg progetto
livello: medio
vedi: cmake.dipendenze-vcpkg
prova: sintassi

```json
{
  "name": "rubrica",
  "version": "1.0.0",
  "dependencies": ["fmt", "sqlite3"]
}
```

## Usare Conan {#dipendenze-conan}
sintassi: conan install . --output-folder=build --build=missing
cosa: Conan scarica o compila le librerie e scrive `conan_toolchain.cmake`. Lo passi a CMake come file di toolchain, e `find_package` le trova.
cerca: conan conanfile gestore pacchetti conan_toolchain install build=missing dipendenze c++
concetto: build.installa-dipendenze
livello: medio
vedi: cmake.dipendenze-vcpkg
prova: fermo

Il percorso del file cambia se nel `conanfile` usi `cmake_layout`: guarda la cartella `generators`.

```bash
conan install . --output-folder=build --build=missing
cmake -S . -B build -DCMAKE_TOOLCHAIN_FILE=build/conan_toolchain.cmake
```
