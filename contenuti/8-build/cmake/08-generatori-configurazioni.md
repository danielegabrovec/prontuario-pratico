---
argomento: generatori-configurazioni
titolo: Generatori e tipi di build
intro: Il generatore decide quale strumento compila (Ninja, Make, Visual Studio). Il tipo di build decide ottimizzazioni e simboli di debug.
---

## Configurare con Ninja {#generatore-ninja}
sintassi: cmake -S . -B build -G Ninja
cosa: `-G` sceglie il generatore. Ninja è veloce, funziona su ogni sistema e lascia fare a CMake tutto il resto. Con un solo comando passi da Visual Studio a Ninja.
cerca: -G Ninja generatore build.ninja veloce scegliere generator ninja cmake
livello: base
vedi: cmake.generatori-tipi, cmake.generatore-variabile
prova: sintassi

Il generatore si sceglie alla prima configurazione: per cambiarlo usa un’altra cartella di build o `--fresh`.

```bash
cmake -S . -B build -G Ninja
```

## Configurare per Visual Studio {#generatore-vs}
sintassi: cmake -S . -B build -G "Visual Studio 18 2026" -A x64
cosa: Genera una soluzione per Visual Studio 2026. `-A` sceglie l’architettura: `x64`, `Win32` o `ARM64`. Il nome del generatore va fra virgolette perché ha spazi.
cerca: Visual Studio 18 2026 17 2022 sln msvc windows generatore x64 ARM64
livello: base
vedi: cmake.generatori-tipi
prova: sintassi

Per Visual Studio 2022 il generatore è `"Visual Studio 17 2022"`. L’elenco di quelli disponibili sul tuo computer lo dà `cmake --help`.

```bash
cmake -S . -B build -G "Visual Studio 18 2026" -A x64
```

## Generatori a uno o più tipi di build {#generatori-tipi}
sintassi: -DCMAKE_BUILD_TYPE=tipo · --config tipo
cosa: Ninja e Make fissano il tipo alla configurazione: una cartella per tipo. Visual Studio e `Ninja Multi-Config` lo scelgono in fase di build, nella stessa cartella.
cerca: single-config multi-config CMAKE_BUILD_TYPE --config Debug Release generatori differenza cartelle
livello: medio
vedi: cmake.generatore-multi, cmake.variabile-tipo-build
prova: sintassi

Su Visual Studio `CMAKE_BUILD_TYPE` viene ignorata: con `--config` si sceglie al momento della build.

```bash
cmake -S . -B build/debug -G Ninja -DCMAKE_BUILD_TYPE=Debug
cmake -S . -B build/release -G Ninja -DCMAKE_BUILD_TYPE=Release
cmake -S . -B build -G "Ninja Multi-Config"
cmake --build build --config Release
```

## Scegliere il tipo con un generatore multi-config {#generatore-multi}
sintassi: cmake --build build --config Release
cosa: Con `Ninja Multi-Config` o Visual Studio configuri una volta e poi scegli il tipo a ogni build. I risultati finiscono in sottocartelle `Debug` e `Release`.
cerca: Ninja Multi-Config --config Release Debug multi-config tipo build sottocartelle msbuild
concetto: build.compila-release
livello: medio
vedi: cmake.generatori-tipi, cmake.test-config
prova: esegui

```cpp prepara
// file: main.cpp
int main() {}
```

```cmake prepara
# file: CMakeLists.txt
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_executable(rubrica main.cpp)
```

```bash prepara
cmake -S . -B build -G "Ninja Multi-Config"
```

```bash
cmake --build build --config Release
```

## Compilare in modalità Release con Ninja {#generatore-release}
sintassi: cmake -S . -B build -G Ninja -DCMAKE_BUILD_TYPE=Release
cosa: Attiva le ottimizzazioni (`-O3 -DNDEBUG` con GCC). Usa una cartella a parte per non perdere la build di debug.
cerca: Release ottimizzata -O3 NDEBUG build veloce produzione CMAKE_BUILD_TYPE RelWithDebInfo MinSizeRel
concetto: build.compila-release
livello: base
vedi: cmake.ricetta-debug-release, cmake.variabile-tipo-build
prova: sintassi

Gli altri tipi sono `RelWithDebInfo` (ottimizzato con simboli di debug) e `MinSizeRel` (il più piccolo possibile).

```bash
cmake -S . -B build-release -G Ninja -DCMAKE_BUILD_TYPE=Release
cmake --build build-release
```

## Scegliere i tipi di build disponibili {#generatore-tipi-elenco}
sintassi: set(CMAKE_CONFIGURATION_TYPES "Debug;Release" CACHE STRING "…")
cosa: Con i generatori multi-config restringe l’elenco dei tipi (per esempio toglie `MinSizeRel`). Va scritta prima di `project()`.
cerca: CMAKE_CONFIGURATION_TYPES tipi configurazioni elenco Debug Release togliere multi-config
livello: avanzato
vedi: cmake.generatore-multi
prova: esegui

```cmake
cmake_minimum_required(VERSION 3.28)
set(CMAKE_CONFIGURATION_TYPES "Debug;Release" CACHE STRING "Tipi disponibili")
project(Esempio LANGUAGES NONE)
message(STATUS "${CMAKE_CONFIGURATION_TYPES}")
```

```uscita
-- Debug;Release
```

## Generare compile_commands.json {#generatore-compile-commands}
sintassi: cmake -S . -B build -DCMAKE_EXPORT_COMPILE_COMMANDS=ON
cosa: Scrive in `build` il file `compile_commands.json`, con il comando di compilazione di ogni sorgente. Lo leggono `clangd`, `clang-tidy` e gli editor. Solo per Ninja e Make.
cerca: compile_commands.json CMAKE_EXPORT_COMPILE_COMMANDS clangd clang-tidy editor completamento database compilazione
livello: medio
vedi: cmake.ricetta-compile-commands, compilatori.clang-tidy
prova: esegui

```cpp prepara
// file: main.cpp
int main() {}
```

```cmake prepara
# file: CMakeLists.txt
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_executable(rubrica main.cpp)
```

```bash
cmake -S . -B build -G Ninja -DCMAKE_EXPORT_COMPILE_COMMANDS=ON > /dev/null
ls build/compile_commands.json
```

```uscita
build/compile_commands.json
```

## Impostare il generatore con una variabile {#generatore-variabile}
sintassi: export CMAKE_GENERATOR=Ninja
cosa: Se `-G` manca, CMake usa il generatore di questa variabile. Comodo per avere Ninja ovunque senza ripeterlo in ogni comando.
cerca: CMAKE_GENERATOR variabile ambiente export generatore predefinito default ninja sempre
livello: medio
vedi: cmake.generatore-ninja
prova: esegui

```cpp prepara
// file: main.cpp
int main() {}
```

```cmake prepara
# file: CMakeLists.txt
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_executable(rubrica main.cpp)
```

```bash
export CMAKE_GENERATOR=Ninja
cmake -S . -B build > /dev/null
ls build/build.ninja
```

```uscita
build/build.ninja
```

## Scegliere il compilatore {#generatore-compilatore}
sintassi: cmake -DCMAKE_CXX_COMPILER=clang++ -DCMAKE_C_COMPILER=clang
cosa: Indica il compilatore a CMake. Va dato alla prima configurazione: dopo, cambiarlo richiede una cartella nuova o `--fresh`.
cerca: CMAKE_CXX_COMPILER CMAKE_C_COMPILER clang++ g++ gcc compilatore scegliere CC CXX
livello: medio
vedi: cmake.avvio-fresh
prova: sintassi

Le variabili d’ambiente `CC` e `CXX` fanno lo stesso e valgono anche per una configurazione nuova.

```bash
cmake -S . -B build -G Ninja -DCMAKE_CXX_COMPILER=clang++
```

## Compilare per un’altra piattaforma {#generatore-toolchain}
sintassi: cmake -DCMAKE_TOOLCHAIN_FILE=file.cmake
cosa: Un file di toolchain indica compilatore e sistema di destinazione (Raspberry Pi, Android, WebAssembly). CMake lo legge prima di tutto il resto.
cerca: CMAKE_TOOLCHAIN_FILE cross compilazione toolchain arm raspberry android emscripten sistema destinazione
livello: avanzato
vedi: cmake.dipendenze-vcpkg
prova: fermo

```bash
cmake -S . -B build-arm -DCMAKE_TOOLCHAIN_FILE=toolchain-arm.cmake
```
