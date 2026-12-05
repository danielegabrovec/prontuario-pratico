---
argomento: test
titolo: Test con CTest
intro: CTest esegue i programmi registrati con add_test e considera riuscito quello che termina con codice 0.
---

## Attivare i test {#test-abilita}
sintassi: enable_testing() · include(CTest)
cosa: `enable_testing()` abilita `add_test` e va scritta nel `CMakeLists.txt` principale, prima di `add_subdirectory`. `include(CTest)` fa lo stesso e aggiunge l’opzione `BUILD_TESTING`.
cerca: enable_testing include CTest BUILD_TESTING abilitare test ctest attivare
livello: base
vedi: cmake.test-aggiungi, cmake.test-opzione
prova: esegui

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
enable_testing()
```

## Registrare un test {#test-aggiungi}
sintassi: add_test(NAME nome COMMAND programma argomenti…)
cosa: Registra un test: `ctest` lancia il comando e lo giudica dal codice di uscita. Se `COMMAND` è un bersaglio, CMake ne trova da solo il percorso.
cerca: add_test NAME COMMAND test registrare eseguibile codice di uscita return unit test
concetto: test.crea
livello: base
vedi: cmake.test-esegui, cmake.ricetta-ctest
prova: esegui

Il programma di test deve restituire `0` se tutto va bene e un valore diverso se qualcosa non torna.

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

## Eseguire tutti i test {#test-esegui}
sintassi: ctest --test-dir build --output-on-failure
cosa: Lancia i test registrati. `--output-on-failure` mostra quello che il programma ha scritto, ma solo per i test falliti. Con `-j 4` ne lancia quattro insieme.
cerca: ctest --test-dir output-on-failure eseguire test falliti risultati -j parallelo
concetto: build.esegui-test
livello: base
vedi: cmake.test-aggiungi, cmake.test-filtra
prova: esegui
uscita: varia

Se ctest scrive «No tests were found» manca `enable_testing()` oppure non hai compilato i bersagli dei test.

```cpp prepara
// file: test_somma.cpp
int main() { return 0; }
```

```cmake prepara
# file: CMakeLists.txt
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
enable_testing()
add_executable(test_somma test_somma.cpp)
add_test(NAME somma COMMAND test_somma)
```

```bash prepara
cmake -S . -B build -G Ninja
cmake --build build
```

```bash
ctest --test-dir build --output-on-failure
```

## Eseguire solo alcuni test {#test-filtra}
sintassi: ctest -R espressione · ctest -E espressione
cosa: `-R` lancia i test il cui nome corrisponde all’espressione regolare, `-E` esclude quelli che corrispondono. `--rerun-failed` ripete solo quelli falliti l’ultima volta.
cerca: ctest -R -E regex filtrare selezionare escludere rerun-failed un solo test
concetto: test.esegui-uno
livello: medio
vedi: cmake.test-esegui
prova: esegui
uscita: varia

```cpp prepara
// file: prova.cpp
int main() { return 0; }
```

```cmake prepara
# file: CMakeLists.txt
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
enable_testing()
add_executable(prova prova.cpp)
add_test(NAME somma COMMAND prova)
add_test(NAME differenza COMMAND prova)
```

```bash prepara
cmake -S . -B build -G Ninja
cmake --build build
```

```bash
ctest --test-dir build -R somma
```

## Eseguire i test con Visual Studio {#test-config}
sintassi: ctest --test-dir build -C Debug
cosa: Con i generatori multi-config (Visual Studio, Ninja Multi-Config) ctest deve sapere quale tipo di build provare: senza `-C` i test non vengono trovati o falliscono.
cerca: ctest -C Debug Release config multi-config visual studio configurazione test non trovato
livello: medio
vedi: cmake.test-esegui, cmake.generatore-multi
prova: sintassi

```bash
ctest --test-dir build -C Debug --output-on-failure
```

## Impostare timeout e risultati attesi {#test-proprieta}
sintassi: set_tests_properties(nome PROPERTIES TIMEOUT 5 WILL_FAIL TRUE)
cosa: `TIMEOUT` ferma un test troppo lento, `WILL_FAIL` considera riuscito un test che fallisce, `PASS_REGULAR_EXPRESSION` giudica dall’output invece che dal codice.
cerca: set_tests_properties TIMEOUT WILL_FAIL PASS_REGULAR_EXPRESSION WORKING_DIRECTORY ENVIRONMENT test proprietà
livello: avanzato
vedi: cmake.test-aggiungi
prova: esegui

```cpp prepara
// file: prova.cpp
int main() { return 0; }
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
enable_testing()
add_executable(prova prova.cpp)
add_test(NAME avvio COMMAND prova)
set_tests_properties(avvio PROPERTIES TIMEOUT 5)
```

## Rendere i test facoltativi {#test-opzione}
sintassi: include(CTest) · if(BUILD_TESTING)
cosa: `include(CTest)` crea l’opzione `BUILD_TESTING`, attiva per impostazione predefinita. Chi usa il tuo progetto come dipendenza può spegnerla e non compilare i test.
cerca: BUILD_TESTING include CTest opzione test facoltativi compilare test disattivare dipendenza
livello: medio
vedi: cmake.test-abilita
prova: esegui

```cpp prepara
// file: prova.cpp
int main() { return 0; }
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
include(CTest)
if(BUILD_TESTING)
    add_executable(prova prova.cpp)
    add_test(NAME avvio COMMAND prova)
endif()
```
