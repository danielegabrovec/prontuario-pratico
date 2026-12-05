---
argomento: variabili
titolo: Variabili e messaggi
intro: Le variabili di CMake sono testi. Qui: set, cache, opzioni, variabili d’ambiente e le variabili predefinite più usate.
---

## Impostare e leggere una variabile {#variabile-set}
sintassi: set(nome valore) · ${nome}
cosa: `set` crea una variabile, `${nome}` ne legge il valore. Se il valore ha spazi, mettilo fra virgolette.
cerca: set variabile valore ${} leggere assegnare stringa testo variable
concetto: variabile.dichiara
livello: base
vedi: cmake.variabile-lista, cmake.variabile-sparisci
prova: esegui

```cmake
cmake_minimum_required(VERSION 3.28)
project(Esempio LANGUAGES NONE)
set(autore "Anna Bianchi")
message(STATUS "Autore: ${autore}")
```

```uscita
-- Autore: Anna Bianchi
```

## Una variabile con più valori {#variabile-lista}
sintassi: set(nome a b c) · foreach(x IN LISTS nome)
cosa: Una lista è un testo con i valori separati da `;`. `set(nomi Anna Marco)` la crea; stampata intera mostra i punti e virgola.
cerca: lista list punto e virgola elementi array set più valori semicolon
concetto: lista.crea
livello: base
vedi: cmake.condizione-foreach, cmake.condizione-list
prova: esegui

```cmake
cmake_minimum_required(VERSION 3.28)
project(Esempio LANGUAGES NONE)
set(nomi Anna Marco Giulia)
message(STATUS "${nomi}")
```

```uscita
-- Anna;Marco;Giulia
```

## Un’impostazione che l’utente può cambiare {#variabile-cache}
sintassi: set(nome valore CACHE tipo "descrizione")
cosa: Una variabile di cache viene ricordata in `CMakeCache.txt` e si cambia da riga di comando con `-Dnome=valore`. Il valore dato nel file è solo quello iniziale.
cerca: CACHE cache CMakeCache.txt impostazione utente -D STRING PATH BOOL FORCE persistente
livello: medio
vedi: cmake.variabile-opzione, cmake.variabile-riga-comando
prova: esegui

Per sovrascrivere una cache già salvata dal file stesso serve `FORCE`; usalo di rado, perché cancella la scelta dell’utente.

```cmake
cmake_minimum_required(VERSION 3.28)
project(Esempio LANGUAGES NONE)
set(MAX_CONTATTI 100 CACHE STRING "Numero massimo di contatti")
message(STATUS "Massimo: ${MAX_CONTATTI}")
```

```uscita
-- Massimo: 100
```

## Un interruttore acceso o spento {#variabile-opzione}
sintassi: option(NOME "descrizione" ON|OFF)
cosa: Crea una variabile di cache booleana con un valore iniziale. L’utente la cambia con `-DNOME=ON` o dagli strumenti grafici come `cmake-gui`.
cerca: option opzione booleana ON OFF interruttore flag cmake-gui configurazione utente
livello: base
vedi: cmake.ricetta-opzione, cmake.variabile-cache
prova: esegui

```cmake
cmake_minimum_required(VERSION 3.28)
project(Esempio LANGUAGES NONE)
option(USA_COLORI "Stampa a colori" ON)
if(USA_COLORI)
    message(STATUS "Colori attivi")
endif()
```

```uscita
-- Colori attivi
```

## Passare una variabile da riga di comando {#variabile-riga-comando}
sintassi: cmake -S . -B build -DNOME=valore
cosa: `-D` imposta una variabile di cache durante la configurazione. Vale anche per quelle di CMake, come `CMAKE_BUILD_TYPE`.
cerca: -D define variabile riga di comando argomento cache configurare opzione valore
livello: base
vedi: cmake.variabile-cache, cmake.variabile-tipo-build
prova: sintassi

Con `-DNOME:BOOL=ON` indichi anche il tipo. Per vedere le variabili definite usa `cmake -L -N build`.

```bash
cmake -S . -B build -DUSA_COLORI=OFF -DMAX_CONTATTI=250
```

## Leggere il tipo di build {#variabile-tipo-build}
sintassi: CMAKE_BUILD_TYPE
cosa: Con Ninja e Make dice se compili `Debug`, `Release`, `RelWithDebInfo` o `MinSizeRel`. Se non lo imposti è vuota: senza ottimizzazioni e senza simboli di debug.
cerca: CMAKE_BUILD_TYPE Debug Release RelWithDebInfo MinSizeRel tipo build vuoto ottimizzazione
livello: base
vedi: cmake.ricetta-debug-release, cmake.generatori-tipi
prova: esegui

Con Visual Studio la variabile non serve: il tipo si sceglie al momento della build con `--config`.

```cmake
cmake_minimum_required(VERSION 3.28)
project(Esempio LANGUAGES NONE)
message(STATUS "Tipo: [${CMAKE_BUILD_TYPE}]")
```

```uscita
-- Tipo: []
```

## Fissare lo standard C++ per tutto il progetto {#variabile-standard}
sintassi: set(CMAKE_CXX_STANDARD 23)
cosa: Vale per tutti i bersagli creati dopo. Con `CMAKE_CXX_STANDARD_REQUIRED ON` un compilatore troppo vecchio dà errore invece di ripiegare su uno standard minore.
cerca: CMAKE_CXX_STANDARD CMAKE_CXX_STANDARD_REQUIRED CMAKE_CXX_EXTENSIONS c++23 globale standard
livello: base
vedi: cmake.proprieta-standard
prova: esegui

Va scritta prima di `add_executable`. Per una libreria da condividere preferisci `target_compile_features`.

```cpp prepara
// file: main.cpp
int main() {}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)
add_executable(rubrica main.cpp)
```

## Leggere e scrivere variabili d’ambiente {#variabile-ambiente}
sintassi: $ENV{NOME} · set(ENV{NOME} valore)
cosa: `$ENV{NOME}` legge una variabile d’ambiente al momento della configurazione. `set(ENV{NOME} …)` la cambia solo per CMake e i comandi che lancia.
cerca: ENV environment ambiente variabile sistema PATH HOME $ENV set(ENV) configurazione
livello: medio
vedi: cmake.variabile-set
prova: esegui

La lettura avviene a configurazione: se la variabile cambia dopo, devi riconfigurare.

```cmake
cmake_minimum_required(VERSION 3.28)
project(Esempio LANGUAGES NONE)
set(ENV{MODALITA} "demo")
message(STATUS "Modalità: $ENV{MODALITA}")
```

```uscita
-- Modalità: demo
```

## Stampare messaggi {#variabile-messaggio}
sintassi: message(STATUS|NOTICE|VERBOSE|DEBUG "testo")
cosa: `STATUS` stampa con il prefisso `-- ` ed è il solito per le informazioni. `NOTICE` stampa il testo così com’è. `VERBOSE` e `DEBUG` si vedono solo con `--log-level`.
cerca: message STATUS NOTICE VERBOSE DEBUG stampare log output messaggio print echo
concetto: debug.stampa-valore
livello: base
vedi: cmake.variabile-avviso, cmake.variabile-errore-fatale
prova: esegui

```cmake
cmake_minimum_required(VERSION 3.28)
project(Esempio LANGUAGES NONE)
message(STATUS "Configurazione in corso")
message(NOTICE "Testo senza prefisso")
message(VERBOSE "Si vede solo con --log-level=VERBOSE")
```

```uscita
-- Configurazione in corso
Testo senza prefisso
```

## Segnalare un avviso {#variabile-avviso}
sintassi: message(WARNING "testo") · message(AUTHOR_WARNING "testo")
cosa: `WARNING` stampa un avviso e prosegue. `AUTHOR_WARNING` è pensato per chi scrive il progetto e si può spegnere con `-Wno-dev`. `DEPRECATION` segnala codice da non usare più.
cerca: message WARNING AUTHOR_WARNING DEPRECATION avviso attenzione warning cmake configurazione
livello: medio
vedi: cmake.variabile-messaggio
prova: esegui

```cmake
cmake_minimum_required(VERSION 3.28)
project(Esempio LANGUAGES NONE)
message(WARNING "Il file contatti.csv è vuoto")
```

## Fermare la configurazione con un errore {#variabile-errore-fatale}
sintassi: message(FATAL_ERROR "testo")
cosa: Stampa il messaggio e interrompe la configurazione: non viene generato niente. `SEND_ERROR` segnala l’errore ma continua a leggere il file, poi si ferma.
cerca: FATAL_ERROR SEND_ERROR errore interrompere fermare configurazione controllo requisito
livello: base
vedi: cmake.variabile-messaggio
prova: esegui
atteso: errore

Usalo per i requisiti che non si possono soddisfare, per esempio un compilatore troppo vecchio.

```cmake
cmake_minimum_required(VERSION 3.28)
project(Esempio LANGUAGES NONE)
if(CMAKE_VERSION VERSION_LESS 99.0)
    message(FATAL_ERROR "Serve CMake 99 o più recente")
endif()
```

## Leggere le cartelle del progetto {#variabile-percorsi}
sintassi: CMAKE_SOURCE_DIR · CMAKE_BINARY_DIR · PROJECT_SOURCE_DIR · CMAKE_CURRENT_LIST_DIR
cosa: `PROJECT_SOURCE_DIR` è la cartella del `project()` più vicino, `CMAKE_BINARY_DIR` la cartella di build, `CMAKE_CURRENT_LIST_DIR` quella del file in lettura.
cerca: CMAKE_SOURCE_DIR CMAKE_BINARY_DIR PROJECT_SOURCE_DIR CMAKE_CURRENT_LIST_DIR percorsi cartelle directory
livello: medio
vedi: cmake.file-configure
prova: esegui
uscita: varia

Per compatibilità con i progetti incorporati con `add_subdirectory` o `FetchContent` evita `CMAKE_SOURCE_DIR` e usa `PROJECT_SOURCE_DIR`.

```cmake
cmake_minimum_required(VERSION 3.28)
project(Esempio LANGUAGES NONE)
message(STATUS "Sorgenti: ${PROJECT_SOURCE_DIR}")
message(STATUS "Build: ${PROJECT_BINARY_DIR}")
```

## Leggere nome e versione del progetto {#variabile-versione}
sintassi: PROJECT_NAME · PROJECT_VERSION · PROJECT_VERSION_MAJOR
cosa: `project(… VERSION 1.2.3)` crea `PROJECT_VERSION` e le tre parti `_MAJOR`, `_MINOR`, `_PATCH`. Servono per generare un file di versione o un nome di pacchetto.
cerca: PROJECT_VERSION PROJECT_NAME MAJOR MINOR PATCH versione progetto numero
livello: base
vedi: cmake.avvio-project, cmake.file-configure
prova: esegui

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica VERSION 1.2.3 LANGUAGES NONE)
message(STATUS "${PROJECT_NAME} ${PROJECT_VERSION_MAJOR}.${PROJECT_VERSION_MINOR}")
```

```uscita
-- Rubrica 1.2
```

## Cancellare una variabile {#variabile-sparisci}
sintassi: unset(nome) · if(DEFINED nome)
cosa: `unset` toglie la variabile. Una variabile non definita vale testo vuoto, quindi `if(DEFINED nome)` distingue «vuota» da «inesistente».
cerca: unset DEFINED variabile cancellare rimuovere esiste definita vuota
livello: medio
vedi: cmake.condizione-esiste
prova: esegui

```cmake
cmake_minimum_required(VERSION 3.28)
project(Esempio LANGUAGES NONE)
set(provvisorio "x")
unset(provvisorio)
if(NOT DEFINED provvisorio)
    message(STATUS "Variabile eliminata")
endif()
```

```uscita
-- Variabile eliminata
```

## Stampare più variabili insieme {#variabile-stampa}
sintassi: cmake_print_variables(NOME…)
cosa: Dal modulo `CMakePrintHelpers`: stampa nome e valore di ogni variabile, comodo per controllare cosa vale davvero. Per le proprietà c’è `cmake_print_properties`.
cerca: cmake_print_variables CMakePrintHelpers stampare debug variabili valori controllo
concetto: debug.ispeziona
livello: medio
vedi: cmake.variabile-messaggio
prova: esegui

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica VERSION 1.2.3 LANGUAGES NONE)
include(CMakePrintHelpers)
cmake_print_variables(PROJECT_NAME PROJECT_VERSION)
```

```uscita
-- PROJECT_NAME="Rubrica" ; PROJECT_VERSION="1.2.3"
```
