---
argomento: presets
titolo: Preset di CMake
intro: CMakePresets.json salva nel repository generatore, cartella di build e opzioni. Serve CMake 3.25 o più recente per la versione 6 del formato.
---

## Scrivere un preset di configurazione {#presets-base}
sintassi: CMakePresets.json → "configurePresets": [ { "name": … } ]
cosa: Un preset raccoglie i parametri della configurazione: generatore, cartella di build e variabili di cache. Il file sta accanto al `CMakeLists.txt` e si può versionare.
cerca: CMakePresets.json configurePresets preset configurazione generator binaryDir cacheVariables json
livello: medio
vedi: cmake.presets-configura, cmake.presets-eredita
prova: sintassi

In `binaryDir` puoi usare `${sourceDir}` e `${presetName}`.

```json
{
  "version": 6,
  "configurePresets": [
    {
      "name": "debug",
      "displayName": "Debug con Ninja",
      "generator": "Ninja",
      "binaryDir": "${sourceDir}/build/debug",
      "cacheVariables": { "CMAKE_BUILD_TYPE": "Debug" }
    }
  ]
}
```

## Configurare con un preset {#presets-configura}
sintassi: cmake --preset nome
cosa: Sostituisce `cmake -S . -B … -G … -D…` con un solo nome. Legge `CMakePresets.json` (e `CMakeUserPresets.json`) dalla cartella corrente.
cerca: cmake --preset configurare preset nome comando breve configure
livello: medio
vedi: cmake.presets-base, cmake.presets-build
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

```json prepara
file: CMakePresets.json
{
  "version": 6,
  "configurePresets": [
    {
      "name": "debug",
      "generator": "Ninja",
      "binaryDir": "${sourceDir}/build/debug",
      "cacheVariables": { "CMAKE_BUILD_TYPE": "Debug" }
    }
  ]
}
```

```bash
cmake --preset debug > /dev/null
ls build/debug/build.ninja
```

```uscita
build/debug/build.ninja
```

## Compilare con un preset {#presets-build}
sintassi: cmake --build --preset nome
cosa: Compila usando un preset di tipo `buildPresets`, che punta a un preset di configurazione e può indicare bersagli e parallelismo. Con lo stesso nome del preset di configurazione si ricorda facilmente.
cerca: cmake --build --preset buildPresets build preset compilare configurePreset targets jobs
livello: medio
vedi: cmake.presets-configura, cmake.presets-test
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

```json prepara
file: CMakePresets.json
{
  "version": 6,
  "configurePresets": [
    { "name": "debug", "generator": "Ninja", "binaryDir": "${sourceDir}/build/debug" }
  ],
  "buildPresets": [
    { "name": "debug", "configurePreset": "debug" }
  ]
}
```

```bash prepara
cmake --preset debug
```

```bash
cmake --build --preset debug
```

## Eseguire i test con un preset {#presets-test}
sintassi: ctest --preset nome · "testPresets": [ … ]
cosa: Un `testPreset` fissa le opzioni di ctest. Qui `outputOnFailure` equivale a `--output-on-failure`. Si lancia con `ctest --preset debug`.
cerca: testPresets ctest --preset outputOnFailure test preset configurePreset json esecuzione test
livello: medio
vedi: cmake.presets-build, cmake.test-esegui
prova: sintassi

```json
{
  "version": 6,
  "configurePresets": [
    { "name": "debug", "generator": "Ninja", "binaryDir": "${sourceDir}/build/debug" }
  ],
  "testPresets": [
    {
      "name": "debug",
      "configurePreset": "debug",
      "output": { "outputOnFailure": true }
    }
  ]
}
```

## Riusare impostazioni con inherits {#presets-eredita}
sintassi: "inherits": "nome" · "hidden": true
cosa: Un preset nascosto (`hidden`) contiene le parti comuni e non si può usare da solo. Gli altri lo ereditano e aggiungono solo ciò che cambia.
cerca: inherits hidden preset ereditare base comune ripetizione presetName debug release
livello: medio
vedi: cmake.presets-base
prova: sintassi

```json
{
  "version": 6,
  "configurePresets": [
    { "name": "base", "hidden": true, "generator": "Ninja",
      "binaryDir": "${sourceDir}/build/${presetName}" },
    { "name": "debug", "inherits": "base",
      "cacheVariables": { "CMAKE_BUILD_TYPE": "Debug" } },
    { "name": "release", "inherits": "base",
      "cacheVariables": { "CMAKE_BUILD_TYPE": "Release" } }
  ]
}
```

## Elencare i preset disponibili {#presets-elenco}
sintassi: cmake --list-presets
cosa: Stampa i preset di configurazione con il loro `displayName`. Con `cmake --build --list-presets` e `ctest --list-presets` vedi quelli di build e di test.
cerca: --list-presets elenco preset disponibili quali preset esistono displayName lista
livello: base
vedi: cmake.presets-configura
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

```json prepara
file: CMakePresets.json
{
  "version": 6,
  "configurePresets": [
    { "name": "debug", "displayName": "Debug con Ninja", "generator": "Ninja",
      "binaryDir": "${sourceDir}/build/debug" },
    { "name": "release", "displayName": "Release con Ninja", "generator": "Ninja",
      "binaryDir": "${sourceDir}/build/release" }
  ]
}
```

```bash
cmake --list-presets
```

## Tenere preset personali fuori dal repository {#presets-utente}
sintassi: CMakeUserPresets.json
cosa: Ha lo stesso formato di `CMakePresets.json` ma è pensato per un solo sviluppatore: aggiungilo a `.gitignore`. Può ereditare i preset del progetto.
cerca: CMakeUserPresets.json preset personali utente locale gitignore ccache compilatore launcher
livello: avanzato
vedi: cmake.presets-eredita
prova: sintassi

```json
{
  "version": 6,
  "configurePresets": [
    {
      "name": "mio-debug",
      "inherits": "debug",
      "cacheVariables": { "CMAKE_CXX_COMPILER_LAUNCHER": "ccache" }
    }
  ]
}
```

## Eseguire configurazione, build e test insieme {#presets-workflow}
sintassi: cmake --workflow --preset nome
cosa: Un `workflowPreset` elenca in ordine passi di configurazione, build e test. Un solo comando fa tutto il giro. Il primo passo deve essere una configurazione.
cerca: workflowPresets --workflow preset sequenza configure build test passi automatico giro completo
livello: avanzato
vedi: cmake.presets-build, cmake.presets-test
prova: sintassi

```json
{
  "version": 6,
  "workflowPresets": [
    {
      "name": "completo",
      "steps": [
        { "type": "configure", "name": "debug" },
        { "type": "build", "name": "debug" },
        { "type": "test", "name": "debug" }
      ]
    }
  ]
}
```
