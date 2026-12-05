---
argomento: proprieta
titolo: Proprietà dei bersagli
intro: Le funzioni target_* dicono a ogni bersaglio che cartelle, opzioni e librerie usare. Preferiscile sempre alle variabili globali.
---

## Aggiungere una cartella di intestazioni {#proprieta-include}
sintassi: target_include_directories(bersaglio PRIVATE cartella)
cosa: Dice al compilatore dove cercare i `#include`. Il percorso relativo parte dalla cartella del `CMakeLists.txt` corrente.
cerca: include directories cartella header hpp -I percorso intestazioni target_include_directories
livello: base
vedi: cmake.proprieta-visibilita, cmake.bersaglio-interface
prova: esegui

```cpp prepara
// file: include/rubrica.hpp
#pragma once

constexpr int massimo = 100;
```

```cpp prepara
// file: main.cpp
#include "rubrica.hpp"

int main() {
    return massimo == 100 ? 0 : 1;
}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_executable(rubrica main.cpp)
target_include_directories(rubrica PRIVATE include)
```

## Collegare una o più librerie {#proprieta-collega}
sintassi: target_link_libraries(bersaglio PRIVATE libreria…)
cosa: Collega al bersaglio librerie interne al progetto o importate. CMake aggiunge da solo cartelle di include, definizioni e ordine di collegamento.
cerca: target_link_libraries collegare link libreria lib -l linker dipendenza
livello: base
vedi: cmake.proprieta-visibilita, cmake.bersaglio-statica
prova: esegui

```cpp prepara
// file: contatti.cpp
int conta() { return 8; }
```

```cpp prepara
// file: gruppi.cpp
int gruppi() { return 3; }
```

```cpp prepara
// file: main.cpp
int conta();
int gruppi();

int main() {
    return conta() + gruppi() == 11 ? 0 : 1;
}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_library(contatti STATIC contatti.cpp)
add_library(gruppi STATIC gruppi.cpp)
add_executable(rubrica main.cpp)
target_link_libraries(rubrica PRIVATE contatti gruppi)
```

## PUBLIC, PRIVATE e INTERFACE {#proprieta-visibilita}
sintassi: target_*(bersaglio PUBLIC|PRIVATE|INTERFACE …)
cosa: `PRIVATE` vale solo per il bersaglio; `INTERFACE` solo per chi lo usa; `PUBLIC` per tutti e due. Qui `include` è `PUBLIC`: anche `rubrica` vede `contatti.hpp`.
cerca: PUBLIC PRIVATE INTERFACE visibilità propagazione transitiva usage requirements
livello: medio
vedi: cmake.proprieta-include, cmake.proprieta-collega
prova: esegui

Regola pratica: ciò che compare nelle intestazioni pubbliche della libreria è `PUBLIC`, ciò che sta solo nei `.cpp` è `PRIVATE`.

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

```cpp prepara
// file: main.cpp
#include "contatti.hpp"

int main() {
    return conta() == 8 ? 0 : 1;
}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_library(contatti STATIC contatti.cpp)
target_include_directories(contatti PUBLIC include)
add_executable(rubrica main.cpp)
target_link_libraries(rubrica PRIVATE contatti)
```

## Scegliere lo standard C++ {#proprieta-standard}
sintassi: target_compile_features(bersaglio PRIVATE cxx_std_23)
cosa: Chiede almeno C++23: CMake aggiunge `-std=gnu++23` o l’equivalente del compilatore. Se il compilatore non lo supporta, la configurazione fallisce.
cerca: cxx_std_23 c++23 standard compile_features -std gnu++23 versione linguaggio c_std_23
livello: base
vedi: cmake.proprieta-estensioni, cmake.variabile-standard
prova: esegui

```cpp prepara
// file: main.cpp
#include <iostream>

int main() {
    std::cout << __cplusplus << '\n';
}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_executable(rubrica main.cpp)
target_compile_features(rubrica PRIVATE cxx_std_23)
```

## Attivare gli avvisi del compilatore {#proprieta-opzioni}
sintassi: target_compile_options(bersaglio PRIVATE opzioni…)
cosa: Passa opzioni al compilatore, solo per questo bersaglio. Le opzioni sono quelle del compilatore: con GCC e Clang `-Wall`, con MSVC `/W4`.
cerca: target_compile_options avvisi warning -Wall -Wextra flags opzioni compilatore /W4
concetto: debug.avvisi
livello: base
vedi: cmake.condizione-compilatore, cmake.ricetta-avvisi
prova: esegui

```cpp prepara
// file: main.cpp
int main() {}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_executable(rubrica main.cpp)
target_compile_options(rubrica PRIVATE -Wall -Wextra -Wpedantic)
```

## Definire una macro per il compilatore {#proprieta-definizioni}
sintassi: target_compile_definitions(bersaglio PRIVATE NOME=valore)
cosa: Equivale a `-DNOME=valore`. Scrivi il nome senza `-D`: CMake lo aggiunge con la sintassi giusta per ogni compilatore.
cerca: compile_definitions define macro -D preprocessore costante definizione
livello: base
vedi: cmake.ricetta-opzione
prova: esegui

```cpp prepara
// file: main.cpp
#include <iostream>

int main() {
    std::cout << MAX_CONTATTI << '\n';
}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_executable(rubrica main.cpp)
target_compile_definitions(rubrica PRIVATE MAX_CONTATTI=100 USA_COLORI)
```

## Collegare i thread del sistema {#proprieta-thread}
sintassi: find_package(Threads REQUIRED) · target_link_libraries(b PRIVATE Threads::Threads)
cosa: Con `std::thread` su Linux serve `-pthread`. Il bersaglio `Threads::Threads` aggiunge l’opzione giusta su ogni sistema.
cerca: Threads::Threads pthread thread std::thread -pthread multithreading concorrenza
livello: medio
vedi: cmake.dipendenze-find-modulo
prova: esegui

```cpp prepara
// file: main.cpp
#include <thread>

int main() {
    std::thread t([] {});
    t.join();
}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
find_package(Threads REQUIRED)
add_executable(rubrica main.cpp)
target_link_libraries(rubrica PRIVATE Threads::Threads)
```

## Cambiare nome e altre proprietà {#proprieta-imposta}
sintassi: set_target_properties(bersaglio PROPERTIES NOME valore…)
cosa: Imposta più proprietà in un colpo solo. `OUTPUT_NAME` cambia il nome del file prodotto senza cambiare il nome del bersaglio.
cerca: set_target_properties PROPERTIES OUTPUT_NAME nome file prodotto proprietà target
livello: medio
vedi: cmake.proprieta-leggi, cmake.proprieta-cartella-uscita
prova: esegui

```cpp prepara
// file: main.cpp
int main() {}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_executable(rubrica main.cpp)
set_target_properties(rubrica PROPERTIES OUTPUT_NAME "rubrica-cli")
```

## Escludere le estensioni del compilatore {#proprieta-estensioni}
sintassi: set_target_properties(b PROPERTIES CXX_STANDARD 23 CXX_EXTENSIONS OFF)
cosa: Con `CXX_EXTENSIONS OFF` GCC riceve `-std=c++23` e non `-std=gnu++23`: il codice resta C++ standard, senza le aggiunte di GNU.
cerca: CXX_EXTENSIONS CXX_STANDARD CXX_STANDARD_REQUIRED gnu++23 estensioni gnu portabile
livello: medio
vedi: cmake.proprieta-standard, cmake.variabile-standard
prova: esegui

```cpp prepara
// file: main.cpp
int main() {}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_executable(rubrica main.cpp)
set_target_properties(rubrica PROPERTIES
    CXX_STANDARD 23
    CXX_STANDARD_REQUIRED ON
    CXX_EXTENSIONS OFF)
```

## Scegliere dove finisce l’eseguibile {#proprieta-cartella-uscita}
sintassi: set_target_properties(b PROPERTIES RUNTIME_OUTPUT_DIRECTORY cartella)
cosa: Mette gli eseguibili (e le DLL su Windows) in una cartella a tua scelta, per esempio `build/bin`, invece che sparsi nelle sottocartelle.
cerca: RUNTIME_OUTPUT_DIRECTORY LIBRARY_OUTPUT_DIRECTORY bin cartella uscita eseguibili dll
livello: medio
vedi: cmake.proprieta-imposta
prova: esegui

```cpp prepara
// file: main.cpp
int main() {}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_executable(rubrica main.cpp)
set_target_properties(rubrica PROPERTIES
    RUNTIME_OUTPUT_DIRECTORY ${CMAKE_BINARY_DIR}/bin)
```

## Leggere una proprietà {#proprieta-leggi}
sintassi: get_target_property(variabile bersaglio PROPRIETA)
cosa: Copia il valore di una proprietà in una variabile. Se la proprietà non è impostata la variabile vale `variabile-NOTFOUND`.
cerca: get_target_property leggere proprietà valore variabile NOTFOUND get_property
livello: medio
vedi: cmake.proprieta-imposta
prova: esegui

```cpp prepara
// file: main.cpp
int main() {}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_executable(rubrica main.cpp)
set_target_properties(rubrica PROPERTIES OUTPUT_NAME "rubrica-cli")
get_target_property(nome rubrica OUTPUT_NAME)
message(STATUS "File prodotto: ${nome}")
```

```uscita
-- File prodotto: rubrica-cli
```

## Passare opzioni al linker {#proprieta-opzioni-link}
sintassi: target_link_options(bersaglio PRIVATE opzioni…)
cosa: Opzioni usate solo nel collegamento finale, per esempio `-static-libstdc++` per non dipendere dalla libreria C++ del sistema.
cerca: target_link_options linker opzioni -Wl link flags static libstdc++ ldflags
livello: avanzato
vedi: cmake.proprieta-opzioni
prova: esegui

```cpp prepara
// file: main.cpp
int main() {}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_executable(rubrica main.cpp)
target_link_options(rubrica PRIVATE -static-libgcc -static-libstdc++)
```

## Precompilare le intestazioni pesanti {#proprieta-pch}
sintassi: target_precompile_headers(bersaglio PRIVATE <intestazione>…)
cosa: Compila una volta sola le intestazioni che includi ovunque (`<vector>`, `<string>`) e riusa il risultato: la compilazione di molti file diventa più veloce.
cerca: precompiled headers pch precompilate compilazione veloce intestazioni lente
livello: avanzato
vedi: cmake.proprieta-lto
prova: esegui

```cpp prepara
// file: main.cpp
#include <string>
#include <vector>

int main() {
    std::vector<std::string> nomi{"Anna", "Marco"};
}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_executable(rubrica main.cpp)
target_precompile_headers(rubrica PRIVATE <string> <vector>)
```

## Ottimizzare in fase di collegamento (LTO) {#proprieta-lto}
sintassi: set_target_properties(b PROPERTIES INTERPROCEDURAL_OPTIMIZATION ON)
cosa: Attiva la Link Time Optimization. `check_ipo_supported` prima verifica che il compilatore la gestisca, così la configurazione non si rompe.
cerca: LTO IPO interprocedural optimization check_ipo_supported flto ottimizzazione collegamento
livello: avanzato
vedi: cmake.generatori-tipi
prova: esegui

```cpp prepara
// file: main.cpp
int main() {}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
include(CheckIPOSupported)
check_ipo_supported(RESULT supportato OUTPUT motivo)
add_executable(rubrica main.cpp)
if(supportato)
    set_target_properties(rubrica PROPERTIES INTERPROCEDURAL_OPTIMIZATION ON)
endif()
```

## Esportare tutti i simboli di una DLL {#proprieta-esporta-simboli}
sintassi: set_target_properties(b PROPERTIES WINDOWS_EXPORT_ALL_SYMBOLS ON)
cosa: Su Windows con MSVC una DLL esporta solo ciò che è marcato `dllexport`. Questa proprietà genera l’elenco al posto tuo, utile per portare codice Linux.
cerca: WINDOWS_EXPORT_ALL_SYMBOLS dllexport dll windows msvc simboli esportare lib
livello: avanzato
vedi: cmake.bersaglio-condivisa
prova: esegui

Per una libreria pensata per gli altri è meglio marcare i simboli pubblici con `generate_export_header` e `__declspec(dllexport)`.

```cpp prepara
// file: contatti.cpp
int conta() { return 8; }
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_library(contatti SHARED contatti.cpp)
set_target_properties(contatti PROPERTIES WINDOWS_EXPORT_ALL_SYMBOLS ON)
```
