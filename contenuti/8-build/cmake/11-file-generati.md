---
argomento: file-generati
titolo: File generati e comandi personalizzati
intro: Creare file durante la configurazione, generare sorgenti durante la build e lanciare comandi portabili.
---

## Generare un file da un modello {#file-configure}
sintassi: configure_file(modello.in uscita @ONLY)
cosa: Copia il modello nella cartella di build sostituendo `@VARIABILE@` con il valore della variabile. Con `@ONLY` i `${…}` restano com’erano.
cerca: configure_file @VAR@ @ONLY modello .in versione.hpp header generato sostituzione
livello: medio
vedi: cmake.ricetta-versione, cmake.file-cmakedefine
prova: esegui

```cpp prepara
// file: versione.hpp.in
#define VERSIONE "@PROJECT_VERSION@"
```

```cpp prepara
// file: main.cpp
#include "versione.hpp"

int main() {
    return VERSIONE[0] == '1' ? 0 : 1;
}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica VERSION 1.2.0 LANGUAGES CXX)
configure_file(versione.hpp.in versione.hpp @ONLY)
add_executable(rubrica main.cpp)
target_include_directories(rubrica PRIVATE ${PROJECT_BINARY_DIR})
```

## Attivare o togliere una #define con #cmakedefine {#file-cmakedefine}
sintassi: #cmakedefine NOME · #cmakedefine01 NOME
cosa: Nel modello, `#cmakedefine NOME` diventa `#define NOME` se la variabile è vera, e `/* #undef NOME */` altrimenti. `#cmakedefine01` scrive sempre `0` o `1`.
cerca: cmakedefine cmakedefine01 configure_file define opzione header config.h interruttore
livello: avanzato
vedi: cmake.file-configure, cmake.variabile-opzione
prova: esegui

```cpp prepara
// file: config.hpp.in
#cmakedefine USA_COLORI
#cmakedefine01 MODALITA_DEMO
```

```cpp prepara
// file: main.cpp
#include "config.hpp"

int main() {
    return MODALITA_DEMO;
}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
set(USA_COLORI ON)
set(MODALITA_DEMO OFF)
configure_file(config.hpp.in config.hpp)
add_executable(rubrica main.cpp)
target_include_directories(rubrica PRIVATE ${PROJECT_BINARY_DIR})
```

## Scrivere e leggere file in configurazione {#file-scrivi}
sintassi: file(WRITE percorso testo) · file(APPEND …) · file(READ percorso variabile)
cosa: `WRITE` crea o sovrascrive, `APPEND` aggiunge in fondo, `READ` carica il contenuto in una variabile. Avvengono mentre CMake legge il file, non durante la build.
cerca: file WRITE APPEND READ scrivere leggere file configurazione contenuto variabile
concetto: file.scrivi
livello: medio
vedi: cmake.file-righe
prova: esegui

```cmake
cmake_minimum_required(VERSION 3.28)
project(Esempio LANGUAGES NONE)
file(WRITE "${PROJECT_BINARY_DIR}/nota.txt" "Rubrica pronta")
file(READ "${PROJECT_BINARY_DIR}/nota.txt" contenuto)
message(STATUS "${contenuto}")
```

```uscita
-- Rubrica pronta
```

## Leggere un file riga per riga {#file-righe}
sintassi: file(STRINGS percorso variabile)
cosa: Mette ogni riga del file in un elemento di una lista. Con `REGEX` tiene solo le righe che corrispondono. Le righe con `;` o `[` richiedono attenzione.
cerca: file STRINGS righe lista leggere file riga per riga REGEX LIMIT_COUNT elenco
concetto: file.leggi-righe
livello: medio
vedi: cmake.file-scrivi
prova: esegui

```text prepara
# file: contatti.txt
Anna Bianchi
Marco Conti
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Esempio LANGUAGES NONE)
file(STRINGS contatti.txt righe)
list(LENGTH righe quante)
message(STATUS "${quante} righe: ${righe}")
```

```uscita
-- 2 righe: Anna Bianchi;Marco Conti
```

## Generare un sorgente durante la build {#file-custom-command}
sintassi: add_custom_command(OUTPUT file COMMAND comando DEPENDS dipendenze)
cosa: Dice come produrre un file mancante. Quando un bersaglio elenca quel file fra i sorgenti, CMake esegue il comando prima di compilare, e solo se le dipendenze sono cambiate.
cerca: add_custom_command OUTPUT COMMAND DEPENDS generare sorgente codice generato build passo personalizzato
livello: avanzato
vedi: cmake.bersaglio-ordine, cmake.file-post-build
prova: esegui

```cpp prepara
// file: modello.cpp
int valore() { return 8; }
```

```cpp prepara
// file: main.cpp
int valore();

int main() {
    return valore() == 8 ? 0 : 1;
}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
set(generato ${PROJECT_BINARY_DIR}/generato.cpp)
add_custom_command(
    OUTPUT ${generato}
    COMMAND ${CMAKE_COMMAND} -E copy ${PROJECT_SOURCE_DIR}/modello.cpp ${generato}
    DEPENDS modello.cpp)
add_executable(rubrica main.cpp ${generato})
```

## Copiare file dopo la compilazione {#file-post-build}
sintassi: add_custom_command(TARGET b POST_BUILD COMMAND …)
cosa: Esegue un comando subito dopo aver costruito il bersaglio. Tipico: copiare accanto all’eseguibile le risorse e le DLL di cui ha bisogno.
cerca: POST_BUILD PRE_BUILD add_custom_command TARGET copiare risorse dll accanto eseguibile copy_directory
concetto: file.copia
livello: medio
vedi: cmake.ricetta-risorse, cmake.condizione-generatrici-percorso
prova: esegui

```text prepara
# file: risorse/contatti.csv
Anna Bianchi,333 000 0101
```

```cpp prepara
// file: main.cpp
int main() {}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_executable(rubrica main.cpp)
add_custom_command(TARGET rubrica POST_BUILD
    COMMAND ${CMAKE_COMMAND} -E copy_directory
        ${PROJECT_SOURCE_DIR}/risorse $<TARGET_FILE_DIR:rubrica>/risorse)
```

## Eseguire un comando durante la configurazione {#file-execute}
sintassi: execute_process(COMMAND comando OUTPUT_VARIABLE variabile)
cosa: Lancia un programma mentre CMake legge il file e ne cattura l’uscita. Utile per chiedere a Git il numero di commit. Con `OUTPUT_STRIP_TRAILING_WHITESPACE` toglie l’a capo finale.
cerca: execute_process COMMAND OUTPUT_VARIABLE RESULT_VARIABLE eseguire programma git rev-parse configurazione
livello: medio
vedi: cmake.file-comandi-portabili
prova: esegui

```cmake
cmake_minimum_required(VERSION 3.28)
project(Esempio LANGUAGES NONE)
execute_process(
    COMMAND ${CMAKE_COMMAND} -E echo "pronto"
    OUTPUT_VARIABLE risposta
    OUTPUT_STRIP_TRAILING_WHITESPACE)
message(STATUS "Risposta: ${risposta}")
```

```uscita
-- Risposta: pronto
```

## Comandi uguali su ogni sistema {#file-comandi-portabili}
sintassi: cmake -E copy · make_directory · rm · touch · tar
cosa: `cmake -E` offre piccoli comandi che funzionano allo stesso modo su Windows, Linux e macOS. Nei comandi personalizzati scrivi `${CMAKE_COMMAND} -E …`.
cerca: cmake -E copy make_directory rm touch tar echo portabile comandi multipiattaforma cmake_command
livello: medio
vedi: cmake.file-execute, cmake.bersaglio-personalizzato
prova: esegui

```bash
cmake -E make_directory dati
cmake -E touch dati/uno.txt
cmake -E copy dati/uno.txt dati/due.txt
ls dati
```

```uscita
due.txt
uno.txt
```
