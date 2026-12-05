---
argomento: ricette
titolo: Ricette pronte
intro: I progetti CMake più comuni, completi e provati: dal programma minimo ai test, dalla libreria alla dipendenza scaricata.
---

## Creare un progetto con un eseguibile {#ricetta-progetto-minimo}
tipo: ricetta
cosa: Il progetto più piccolo possibile: un sorgente, un `CMakeLists.txt`, tre comandi per configurare, compilare ed eseguire.
cerca: nuovo progetto cmake hello world primo progetto iniziare eseguibile minimo
concetto: build.crea-progetto
livello: base
vedi: cmake.avvio-project, cmake.avvio-tre-comandi
prova: esegui

### 1. Scrivere il sorgente
cosa: Un programma C++ normale: CMake non chiede niente di speciale al codice.

```cpp
#include <iostream>

int main() {
    std::cout << "Ciao dalla rubrica\n";
}
```

### 2. Descrivere il progetto
cosa: `project` dà il nome, `add_executable` dice quale programma costruire e da quali sorgenti.

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_executable(rubrica main.cpp)
```

### 3. Configurare e compilare
cosa: La cartella `build` tiene separati i file generati dai sorgenti.

```bash
cmake -S . -B build -G Ninja
cmake --build build
```

### 4. Eseguire
cosa: Con Ninja l’eseguibile sta in `build`; su Windows ha l’estensione `.exe`.

```bash
./build/rubrica
```

### Completo

```cpp prepara
// file: main.cpp
#include <iostream>

int main() {
    std::cout << "Ciao dalla rubrica\n";
}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_executable(rubrica main.cpp)
target_compile_features(rubrica PRIVATE cxx_std_23)
```

## Dividere il progetto in libreria ed eseguibile {#ricetta-libreria}
tipo: ricetta
cosa: Il codice riusabile va in una libreria, il programma la collega. Le intestazioni pubbliche stanno in `include` e la libreria le rende visibili a chi la usa.
cerca: libreria statica eseguibile separare codice riusabile include link target_link_libraries struttura
livello: base
vedi: cmake.bersaglio-statica, cmake.proprieta-visibilita
prova: esegui

### 1. Creare la libreria
cosa: `PUBLIC` sulla cartella `include` fa sì che anche l’eseguibile la veda, senza ripeterla.

```cmake
add_library(contatti STATIC src/contatti.cpp)
target_include_directories(contatti PUBLIC include)
```

### 2. Collegare l’eseguibile
cosa: `target_link_libraries` porta con sé le cartelle di include e gli standard richiesti dalla libreria.

```cmake
add_executable(rubrica main.cpp)
target_link_libraries(rubrica PRIVATE contatti)
```

### Completo

```cpp prepara
// file: include/contatti.hpp
#pragma once

#include <string>

std::string primoContatto();
```

```cpp prepara
// file: src/contatti.cpp
#include "contatti.hpp"

std::string primoContatto() {
    return "Anna Bianchi";
}
```

```cpp prepara
// file: main.cpp
#include <iostream>

#include "contatti.hpp"

int main() {
    std::cout << primoContatto() << '\n';
}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)

add_library(contatti STATIC src/contatti.cpp)
target_include_directories(contatti PUBLIC include)
target_compile_features(contatti PUBLIC cxx_std_23)

add_executable(rubrica main.cpp)
target_link_libraries(rubrica PRIVATE contatti)
```

## Usare una libreria scaricata con FetchContent {#ricetta-fetchcontent}
tipo: ricetta
cosa: CMake scarica la libreria alla configurazione e la compila con il tuo progetto. Nessuna installazione a parte, e ogni computer usa la stessa versione.
cerca: FetchContent fmt libreria esterna scaricare github dipendenza git tag MakeAvailable
livello: medio
vedi: cmake.dipendenze-fetch, cmake.dipendenze-fetch-find
prova: fermo

### 1. Dichiarare la dipendenza
cosa: Indica dove scaricarla e quale tag usare. Un tag preciso rende la build ripetibile.

```cmake
include(FetchContent)
FetchContent_Declare(fmt
    GIT_REPOSITORY https://github.com/fmtlib/fmt.git
    GIT_TAG 11.0.2)
```

### 2. Renderla disponibile
cosa: `FetchContent_MakeAvailable` scarica, se serve, ed elabora il suo `CMakeLists.txt` come una sottocartella.

```cmake
FetchContent_MakeAvailable(fmt)
```

### 3. Collegarla al programma
cosa: Il bersaglio `fmt::fmt` porta con sé le intestazioni e le opzioni.

```cmake
target_link_libraries(rubrica PRIVATE fmt::fmt)
```

### Completo

```cpp prepara
// file: main.cpp
#include <fmt/core.h>

int main() {
    fmt::print("Ciao {}\n", "Anna");
}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)

include(FetchContent)
FetchContent_Declare(fmt
    GIT_REPOSITORY https://github.com/fmtlib/fmt.git
    GIT_TAG 11.0.2)
FetchContent_MakeAvailable(fmt)

add_executable(rubrica main.cpp)
target_link_libraries(rubrica PRIVATE fmt::fmt)
```

## Aggiungere un’opzione ON/OFF {#ricetta-opzione}
tipo: ricetta
cosa: Una funzione che l’utente accende o spegne in configurazione con `-DUSA_COLORI=OFF`. CMake la trasforma in una macro per il compilatore.
cerca: option ON OFF interruttore funzionalità facoltativa define macro ifdef configurazione utente
livello: base
vedi: cmake.variabile-opzione, cmake.proprieta-definizioni
prova: esegui

### 1. Dichiarare l’opzione
cosa: `option` crea una variabile di cache booleana con il valore iniziale.

```cmake
option(USA_COLORI "Stampa a colori" ON)
```

### 2. Trasformarla in una macro
cosa: Se l’opzione è accesa, il compilatore riceve `-DUSA_COLORI`.

```cmake
if(USA_COLORI)
    target_compile_definitions(rubrica PRIVATE USA_COLORI)
endif()
```

### 3. Usarla nel codice
cosa: Il preprocessore tiene l’uno o l’altro ramo.

```cpp
#ifdef USA_COLORI
    std::cout << "\033[32mRubrica pronta\033[0m\n";
#endif
```

### 4. Spegnerla da riga di comando
cosa: Il valore passato con `-D` rimane nella cache della cartella di build.

```bash
cmake -S . -B build -DUSA_COLORI=OFF
```

### Completo

```cpp prepara
// file: main.cpp
#include <iostream>

int main() {
#ifdef USA_COLORI
    std::cout << "\033[32mRubrica pronta\033[0m\n";
#else
    std::cout << "Rubrica pronta\n";
#endif
}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)

option(USA_COLORI "Stampa a colori" ON)

add_executable(rubrica main.cpp)
if(USA_COLORI)
    target_compile_definitions(rubrica PRIVATE USA_COLORI)
endif()
```

## Compilare in Debug e in Release {#ricetta-debug-release}
tipo: ricetta
cosa: Due cartelle di build, una per tipo. Il progetto sceglie Release da solo se nessuno indica il tipo, così nessuno prova per sbaglio una build senza ottimizzazioni.
cerca: Debug Release CMAKE_BUILD_TYPE due cartelle build tipo predefinito ottimizzazione simboli
livello: base
vedi: cmake.variabile-tipo-build, cmake.generatore-release
prova: esegui

### 1. Fissare un tipo predefinito
cosa: Vale solo per i generatori con un tipo per volta (Ninja, Make); Visual Studio sceglie con `--config`.

```cmake
if(NOT CMAKE_BUILD_TYPE AND NOT CMAKE_CONFIGURATION_TYPES)
    set(CMAKE_BUILD_TYPE Release CACHE STRING "Tipo di build" FORCE)
endif()
```

### 2. Configurare le due cartelle
cosa: Ogni cartella ricorda il proprio tipo: puoi passare dall’una all’altra senza riconfigurare.

```bash
cmake -S . -B build/debug -G Ninja -DCMAKE_BUILD_TYPE=Debug
cmake -S . -B build/release -G Ninja -DCMAKE_BUILD_TYPE=Release
```

### 3. Compilare
cosa: Debug include i simboli per il debugger; Release attiva le ottimizzazioni.

```bash
cmake --build build/debug
cmake --build build/release
```

### Completo

```cpp prepara
// file: main.cpp
int main() {}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)

if(NOT CMAKE_BUILD_TYPE AND NOT CMAKE_CONFIGURATION_TYPES)
    set(CMAKE_BUILD_TYPE Release CACHE STRING "Tipo di build" FORCE)
endif()
message(STATUS "Tipo di build: ${CMAKE_BUILD_TYPE}")

add_executable(rubrica main.cpp)
```

```uscita
-- Tipo di build: Release
```

## Copiare i file di risorse accanto all’eseguibile {#ricetta-risorse}
tipo: ricetta
cosa: Il programma legge file di dati dalla sua cartella: dopo ogni build CMake copia la cartella `risorse` accanto all’eseguibile.
cerca: copiare risorse file dati assets copy_directory POST_BUILD accanto exe cartella
livello: medio
vedi: cmake.file-post-build, cmake.condizione-generatrici-percorso
prova: esegui

### 1. Mettere le risorse nel progetto
cosa: Una cartella `risorse` accanto al `CMakeLists.txt`, per esempio con la rubrica in CSV.

```text
Anna Bianchi,333 000 0101
Marco Conti,333 000 0102
```

### 2. Copiarle dopo la compilazione
cosa: `POST_BUILD` scatta a ogni build del bersaglio; `$<TARGET_FILE_DIR:rubrica>` è la cartella dove finisce l’eseguibile.

```cmake
add_custom_command(TARGET rubrica POST_BUILD
    COMMAND ${CMAKE_COMMAND} -E copy_directory
        ${PROJECT_SOURCE_DIR}/risorse $<TARGET_FILE_DIR:rubrica>/risorse)
```

### Completo

```text prepara
# file: risorse/contatti.csv
Anna Bianchi,333 000 0101
Marco Conti,333 000 0102
```

```cpp prepara
// file: main.cpp
#include <fstream>

int main() {
    std::ifstream file("risorse/contatti.csv");
    return file ? 0 : 1;
}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)

add_executable(rubrica main.cpp)

add_custom_command(TARGET rubrica POST_BUILD
    COMMAND ${CMAKE_COMMAND} -E copy_directory
        ${PROJECT_SOURCE_DIR}/risorse $<TARGET_FILE_DIR:rubrica>/risorse)
```

## Aggiungere test con CTest {#ricetta-ctest}
tipo: ricetta
cosa: Un programma di test che restituisce 0 se va bene, registrato con `add_test` e lanciato con `ctest`.
cerca: ctest test automatici add_test enable_testing unit test eseguibile di test exit code
livello: base
vedi: cmake.test-aggiungi, cmake.test-esegui
prova: esegui

### 1. Scrivere il test
cosa: Il codice di uscita decide l’esito: `0` riuscito, diverso da zero fallito.

```cpp
int somma(int a, int b) { return a + b; }

int main() {
    return somma(2, 3) == 5 ? 0 : 1;
}
```

### 2. Registrarlo
cosa: `enable_testing` va nel `CMakeLists.txt` principale; `add_test` collega il nome del test al programma.

```cmake
enable_testing()
add_executable(test_somma test_somma.cpp)
add_test(NAME somma COMMAND test_somma)
```

### 3. Compilare ed eseguire
cosa: I test sono programmi: vanno compilati prima di lanciare `ctest`.

```bash
cmake --build build
ctest --test-dir build --output-on-failure
```

### Completo

```cpp prepara
// file: test_somma.cpp
int somma(int a, int b) { return a + b; }

int main() {
    return somma(2, 3) == 5 ? 0 : 1;
}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)

enable_testing()
add_executable(test_somma test_somma.cpp)
add_test(NAME somma COMMAND test_somma)
```

## Organizzare il progetto in sottocartelle {#ricetta-sottocartelle}
tipo: ricetta
cosa: Ogni cartella ha il suo `CMakeLists.txt` e dichiara i propri bersagli. Il file principale li collega con `add_subdirectory`.
cerca: add_subdirectory sottocartelle src tests struttura progetto più cartelle organizzare
livello: medio
vedi: cmake.dipendenze-sottocartella, cmake.ricetta-libreria
prova: esegui

### 1. Il file principale
cosa: Elenca le sottocartelle da elaborare. `enable_testing` va prima di `add_subdirectory(tests)`.

```cmake
enable_testing()
add_subdirectory(src)
add_subdirectory(tests)
```

### 2. La libreria in src
cosa: I percorsi nei sorgenti sono relativi alla cartella del file.

```cmake
add_library(nucleo STATIC nucleo.cpp)
```

### 3. I test in tests
cosa: I bersagli creati in una sottocartella sono visibili a tutto il progetto.

```cmake
add_executable(prova prova.cpp)
target_link_libraries(prova PRIVATE nucleo)
add_test(NAME prova COMMAND prova)
```

### Completo

```cpp prepara
// file: src/nucleo.cpp
int conta() { return 8; }
```

```text prepara
# file: src/CMakeLists.txt
add_library(nucleo STATIC nucleo.cpp)
```

```cpp prepara
// file: tests/prova.cpp
int conta();

int main() {
    return conta() == 8 ? 0 : 1;
}
```

```text prepara
# file: tests/CMakeLists.txt
add_executable(prova prova.cpp)
target_link_libraries(prova PRIVATE nucleo)
add_test(NAME prova COMMAND prova)
```

```cpp prepara
// file: main.cpp
int conta();

int main() {
    return conta();
}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)

enable_testing()
add_subdirectory(src)
add_subdirectory(tests)

add_executable(rubrica main.cpp)
target_link_libraries(rubrica PRIVATE nucleo)
```

## Passare la versione del progetto al codice {#ricetta-versione}
tipo: ricetta
cosa: La versione si scrive una volta sola, in `project()`. `configure_file` la copia in un’intestazione che il programma include.
cerca: versione configure_file versione.hpp PROJECT_VERSION intestazione generata numero versione programma
livello: medio
vedi: cmake.file-configure, cmake.variabile-versione
prova: esegui

### 1. Scrivere il modello
cosa: Nel file `.in` i nomi fra `@` vengono sostituiti dal valore della variabile.

```cpp
#pragma once

#define VERSIONE "@PROJECT_VERSION@"
```

### 2. Generare l’intestazione
cosa: Il file generato finisce nella cartella di build, che va aggiunta alle cartelle di include.

```cmake
configure_file(versione.hpp.in versione.hpp @ONLY)
target_include_directories(rubrica PRIVATE ${PROJECT_BINARY_DIR})
```

### 3. Usarla nel programma
cosa: Cambi la versione in `project()` e il programma si aggiorna alla prossima build.

```cpp
std::cout << "Rubrica " << VERSIONE << '\n';
```

### Completo

```cpp prepara
// file: versione.hpp.in
#pragma once

#define VERSIONE "@PROJECT_VERSION@"
```

```cpp prepara
// file: main.cpp
#include <iostream>

#include "versione.hpp"

int main() {
    std::cout << "Rubrica " << VERSIONE << '\n';
}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica VERSION 1.2.0 LANGUAGES CXX)

configure_file(versione.hpp.in versione.hpp @ONLY)

add_executable(rubrica main.cpp)
target_include_directories(rubrica PRIVATE ${PROJECT_BINARY_DIR})
```

## Preparare il progetto per clangd e clang-tidy {#ricetta-compile-commands}
tipo: ricetta
cosa: Gli strumenti di analisi hanno bisogno di sapere come compili ogni file. CMake lo scrive in `compile_commands.json`.
cerca: compile_commands.json clangd clang-tidy editor autocompletamento analisi statica EXPORT_COMPILE_COMMANDS
livello: medio
vedi: cmake.generatore-compile-commands, compilatori.clang-tidy
prova: esegui

### 1. Attivare l’esportazione
cosa: Serve una sola riga prima di creare i bersagli. Funziona con Ninja e Make, non con Visual Studio.

```cmake
set(CMAKE_EXPORT_COMPILE_COMMANDS ON)
```

### 2. Configurare e controllare il file
cosa: Il file compare nella cartella di build.

```bash
cmake -S . -B build -G Ninja
ls build/compile_commands.json
```

### 3. Lanciare clang-tidy
cosa: `-p build` gli dice dove trovare il database di compilazione.

```bash
clang-tidy -p build main.cpp
```

### Completo

```cpp prepara
// file: main.cpp
int main() {}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)

set(CMAKE_EXPORT_COMPILE_COMMANDS ON)

add_executable(rubrica main.cpp)
```

## Attivare gli avvisi su tutti i bersagli {#ricetta-avvisi}
tipo: ricetta
cosa: Una libreria senza sorgenti raccoglie le opzioni di avviso, adatte a ogni compilatore. I bersagli la collegano e le ricevono tutte.
cerca: avvisi warning Wall Wextra W4 INTERFACE compilatori msvc gcc clang opzioni comuni
livello: avanzato
vedi: cmake.proprieta-opzioni, cmake.condizione-compilatore
prova: esegui

### 1. Creare la libreria di avvisi
cosa: Le espressioni scelgono le opzioni per compilatore. Vanno fra virgolette perché contengono punti e virgola.

```cmake
add_library(avvisi INTERFACE)
target_compile_options(avvisi INTERFACE
    "$<$<CXX_COMPILER_ID:MSVC>:/W4>"
    "$<$<CXX_COMPILER_ID:GNU,Clang,AppleClang>:-Wall;-Wextra;-Wpedantic>")
```

### 2. Collegarla ai bersagli
cosa: `PRIVATE` impedisce che gli avvisi passino a chi usa la tua libreria.

```cmake
target_link_libraries(rubrica PRIVATE avvisi)
```

### Completo

```cpp prepara
// file: main.cpp
int main() {}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)

add_library(avvisi INTERFACE)
target_compile_options(avvisi INTERFACE
    "$<$<CXX_COMPILER_ID:MSVC>:/W4>"
    "$<$<CXX_COMPILER_ID:GNU,Clang,AppleClang>:-Wall;-Wextra;-Wpedantic>")

add_executable(rubrica main.cpp)
target_link_libraries(rubrica PRIVATE avvisi)
```

## Lanciare il programma con un solo comando {#ricetta-esegui}
tipo: ricetta
cosa: Un bersaglio `esegui` costruisce il programma e lo avvia: niente più percorsi da ricordare, uguale su ogni sistema.
cerca: add_custom_target run esegui lanciare programma dopo compilazione scorciatoia target comando
livello: medio
vedi: cmake.bersaglio-personalizzato, cmake.bersaglio-costruisci-uno
prova: esegui

### 1. Creare il bersaglio
cosa: Se `COMMAND` è il nome di un eseguibile del progetto, CMake lo sostituisce con il suo percorso.

```cmake
add_custom_target(esegui
    COMMAND rubrica
    DEPENDS rubrica
    COMMENT "Avvio di rubrica")
```

### 2. Usarlo
cosa: `--target esegui` compila, se serve, e poi lancia il programma.

```bash
cmake --build build --target esegui
```

### Completo

```cpp prepara
// file: main.cpp
#include <iostream>

int main() {
    std::cout << "Rubrica avviata\n";
}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)

add_executable(rubrica main.cpp)

add_custom_target(esegui
    COMMAND rubrica
    DEPENDS rubrica
    COMMENT "Avvio di rubrica")
```
