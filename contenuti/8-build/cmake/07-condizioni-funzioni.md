---
argomento: condizioni-funzioni
titolo: Condizioni, cicli, funzioni e testi
intro: CMake è un piccolo linguaggio di script: condizioni, cicli, funzioni, liste e testi. Tutto viene valutato quando configuri, non quando compili.
---

## Scegliere con if, elseif ed else {#condizione-if}
sintassi: if(condizione) … elseif(condizione) … else() … endif()
cosa: Esegue il primo ramo la cui condizione è vera. Il nome di una variabile senza `${}` viene letto da solo: `if(modalita STREQUAL "demo")`.
cerca: if elseif else endif condizione ramo selezione scelta se altrimenti
concetto: condizione.se
livello: base
vedi: cmake.condizione-confronti
prova: esegui

```cmake
cmake_minimum_required(VERSION 3.28)
project(Esempio LANGUAGES NONE)
set(modalita "demo")
if(modalita STREQUAL "demo")
    message(STATUS "Modalità demo")
elseif(modalita STREQUAL "produzione")
    message(STATUS "Modalità produzione")
else()
    message(STATUS "Modalità sconosciuta")
endif()
```

```uscita
-- Modalità demo
```

## Confrontare testi, espressioni e versioni {#condizione-confronti}
sintassi: STREQUAL · MATCHES · LESS · GREATER · VERSION_GREATER_EQUAL
cosa: `STREQUAL` confronta testi, `MATCHES` usa un’espressione regolare, `LESS` e `GREATER` i numeri, `VERSION_*` i numeri di versione come `3.9` contro `3.28`.
cerca: STREQUAL MATCHES LESS GREATER EQUAL VERSION_LESS confronto uguale maggiore minore regex versione
livello: base
vedi: cmake.condizione-if
prova: esegui

`3.9 LESS 3.28` è falso come numero ma `3.9 VERSION_LESS 3.28` è vero: per le versioni usa sempre `VERSION_*`.

```cmake
cmake_minimum_required(VERSION 3.28)
project(Esempio LANGUAGES NONE)
set(nome "Anna Bianchi")
if(nome MATCHES "^Anna")
    message(STATUS "Comincia con Anna")
endif()
if(CMAKE_VERSION VERSION_GREATER_EQUAL 3.28)
    message(STATUS "CMake recente")
endif()
```

```uscita
-- Comincia con Anna
-- CMake recente
```

## Verificare se esiste una variabile o un file {#condizione-esiste}
sintassi: if(DEFINED nome) · if(TARGET nome) · if(EXISTS percorso)
cosa: `DEFINED` guarda le variabili, `TARGET` i bersagli già dichiarati, `EXISTS` i file e le cartelle (con percorso assoluto), `COMMAND` i comandi di CMake.
cerca: DEFINED TARGET EXISTS COMMAND esiste file bersaglio variabile definita controllo presenza
livello: base
vedi: cmake.condizione-if, cmake.variabile-sparisci
prova: esegui

```cpp prepara
// file: main.cpp
int main() {}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_executable(rubrica main.cpp)
if(TARGET rubrica)
    message(STATUS "Il bersaglio esiste")
endif()
if(EXISTS "${PROJECT_SOURCE_DIR}/main.cpp")
    message(STATUS "main.cpp è presente")
endif()
```

```uscita
-- Il bersaglio esiste
-- main.cpp è presente
```

## Distinguere i sistemi operativi {#condizione-piattaforma}
sintassi: if(WIN32) · if(APPLE) · if(UNIX)
cosa: Variabili booleane predefinite. `UNIX` è vera anche su macOS: controlla `APPLE` prima. Per il nome esatto del sistema c’è `CMAKE_SYSTEM_NAME`.
cerca: WIN32 APPLE UNIX CMAKE_SYSTEM_NAME windows linux macos piattaforma sistema operativo
livello: base
vedi: cmake.condizione-compilatore
prova: esegui
uscita: varia

```cmake
cmake_minimum_required(VERSION 3.28)
project(Esempio LANGUAGES NONE)
if(WIN32)
    message(STATUS "Windows")
elseif(APPLE)
    message(STATUS "macOS")
elseif(UNIX)
    message(STATUS "Linux")
endif()
```

## Distinguere i compilatori {#condizione-compilatore}
sintassi: if(CMAKE_CXX_COMPILER_ID STREQUAL "GNU")
cosa: Il nome del compilatore è `GNU`, `Clang`, `AppleClang` o `MSVC`. Serve per scegliere le opzioni: gli avvisi di MSVC hanno una sintassi diversa da GCC.
cerca: CMAKE_CXX_COMPILER_ID GNU Clang MSVC AppleClang compilatore rilevare gcc msvc opzioni
livello: medio
vedi: cmake.proprieta-opzioni, cmake.ricetta-avvisi
prova: esegui
uscita: varia

```cpp prepara
// file: main.cpp
int main() {}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
if(CMAKE_CXX_COMPILER_ID STREQUAL "MSVC")
    set(avvisi /W4)
else()
    set(avvisi -Wall -Wextra)
endif()
add_executable(rubrica main.cpp)
target_compile_options(rubrica PRIVATE ${avvisi})
message(STATUS "Compilatore: ${CMAKE_CXX_COMPILER_ID}")
```

## Ripetere per ogni elemento di una lista {#condizione-foreach}
sintassi: foreach(elemento IN LISTS lista) … endforeach()
cosa: Il ciclo passa uno alla volta gli elementi di una lista. `IN ITEMS a b c` fa lo stesso con valori scritti sul posto.
cerca: foreach endforeach ciclo lista elementi IN LISTS ITEMS iterare scorrere for each
concetto: ciclo.per-ogni
livello: base
vedi: cmake.condizione-range, cmake.variabile-lista
prova: esegui

```cmake
cmake_minimum_required(VERSION 3.28)
project(Esempio LANGUAGES NONE)
set(nomi Anna Marco Giulia)
foreach(nome IN LISTS nomi)
    message(STATUS "Contatto: ${nome}")
endforeach()
```

```uscita
-- Contatto: Anna
-- Contatto: Marco
-- Contatto: Giulia
```

## Ripetere con un contatore {#condizione-range}
sintassi: foreach(i RANGE inizio fine)
cosa: Conta da `inizio` a `fine`, estremi compresi. Con un solo numero, `RANGE 3`, conta da 0 a 3. Un ciclo `while(condizione)` ripete finché la condizione è vera.
cerca: foreach RANGE contatore conta numeri for intervallo while ciclo
concetto: ciclo.intervallo
livello: base
vedi: cmake.condizione-foreach
prova: esegui

```cmake
cmake_minimum_required(VERSION 3.28)
project(Esempio LANGUAGES NONE)
foreach(i RANGE 1 3)
    message(STATUS "Passo ${i}")
endforeach()
```

```uscita
-- Passo 1
-- Passo 2
-- Passo 3
```

## Definire una funzione {#condizione-funzione}
sintassi: function(nome parametri…) … endfunction()
cosa: Raccoglie comandi riusabili. Le variabili create dentro restano locali: per restituire un valore scrivi in una variabile del chiamante con `PARENT_SCOPE`.
cerca: function endfunction funzione parametri PARENT_SCOPE ARGV ARGN restituire valore math
concetto: funzione.definisci
livello: base
vedi: cmake.condizione-macro
prova: esegui

```cmake
cmake_minimum_required(VERSION 3.28)
project(Esempio LANGUAGES NONE)
function(somma a b risultato)
    math(EXPR totale "${a} + ${b}")
    set(${risultato} ${totale} PARENT_SCOPE)
endfunction()
somma(2 3 totale_finale)
message(STATUS "Somma: ${totale_finale}")
```

```uscita
-- Somma: 5
```

## Differenza fra funzione e macro {#condizione-macro}
sintassi: macro(nome parametri…) … endmacro()
cosa: Una macro sostituisce il testo nel punto della chiamata e scrive nelle variabili del chiamante. Una funzione ha un ambito suo. Preferisci la funzione.
cerca: macro function differenza ambito scope endmacro sostituzione testo variabili globali
livello: medio
vedi: cmake.condizione-funzione
prova: esegui

Dentro una macro `ARGV` e i parametri sono testi sostituiti, non variabili: `if(parametro)` può comportarsi in modo inatteso.

```cmake
cmake_minimum_required(VERSION 3.28)
project(Esempio LANGUAGES NONE)
function(da_funzione)
    set(x 1)
endfunction()
macro(da_macro)
    set(y 2)
endmacro()
da_funzione()
da_macro()
message(STATUS "x=[${x}] y=[${y}]")
```

```uscita
-- x=[] y=[2]
```

## Aggiungere, contare e leggere gli elementi {#condizione-list}
sintassi: list(APPEND lista elemento) · list(LENGTH lista n) · list(GET lista indice v)
cosa: `list` modifica la variabile direttamente. Gli indici partono da 0 e quelli negativi contano dalla fine.
cerca: list APPEND LENGTH GET lista aggiungere contare elemento indice elementi
concetto: lista.aggiungi-fondo
livello: base
vedi: cmake.condizione-list-ordina, cmake.variabile-lista
prova: esegui

```cmake
cmake_minimum_required(VERSION 3.28)
project(Esempio LANGUAGES NONE)
set(nomi Anna Marco)
list(APPEND nomi Giulia)
list(LENGTH nomi quanti)
list(GET nomi 0 primo)
message(STATUS "${quanti} nomi, primo ${primo}")
```

```uscita
-- 3 nomi, primo Anna
```

## Ordinare, unire e filtrare una lista {#condizione-list-ordina}
sintassi: list(SORT lista) · list(JOIN lista sep var) · list(FILTER lista INCLUDE REGEX re)
cosa: `SORT` ordina sul posto, `JOIN` produce un testo con il separatore scelto, `FILTER` tiene o scarta gli elementi che corrispondono a un’espressione regolare.
cerca: list SORT JOIN FILTER REMOVE_ITEM ordinare unire filtrare regex elementi rimuovere
concetto: lista.ordina
livello: medio
vedi: cmake.condizione-list
prova: esegui

```cmake
cmake_minimum_required(VERSION 3.28)
project(Esempio LANGUAGES NONE)
set(nomi Marco Anna Giulia Luca)
list(SORT nomi)
list(JOIN nomi ", " testo)
message(STATUS "${testo}")
list(FILTER nomi INCLUDE REGEX "^[A-L]")
message(STATUS "${nomi}")
```

```uscita
-- Anna, Giulia, Luca, Marco
-- Anna;Giulia;Luca
```

## Lavorare con i testi {#condizione-string}
sintassi: string(TOUPPER|REPLACE|LENGTH|SUBSTRING …)
cosa: `string` ha una sottofunzione per ogni operazione: maiuscole, sostituzione, lunghezza, parte di testo. Il risultato va sempre nell’ultima variabile indicata.
cerca: string TOUPPER TOLOWER REPLACE LENGTH SUBSTRING testo stringa maiuscolo sostituire
concetto: testo.sostituisci
livello: base
vedi: cmake.condizione-regex
prova: esegui

```cmake
cmake_minimum_required(VERSION 3.28)
project(Esempio LANGUAGES NONE)
string(TOUPPER "anna" maiuscolo)
string(REPLACE "-" "_" snake "nome-completo")
string(LENGTH "Rubrica" lunghezza)
string(SUBSTRING "Rubrica" 0 3 inizio)
message(STATUS "${maiuscolo} ${snake} ${lunghezza} ${inizio}")
```

```uscita
-- ANNA nome_completo 7 Rub
```

## Cercare e sostituire con le espressioni regolari {#condizione-regex}
sintassi: string(REGEX MATCH re var testo) · string(REGEX REPLACE re nuovo var testo)
cosa: `MATCH` salva la prima corrispondenza, `REPLACE` sostituisce tutte. Il backslash va raddoppiato nelle virgolette: `\\.` per il punto vero.
cerca: string REGEX MATCH REPLACE espressione regolare estrarre numero versione backslash
livello: medio
vedi: cmake.condizione-string
prova: esegui

```cmake
cmake_minimum_required(VERSION 3.28)
project(Esempio LANGUAGES NONE)
string(REGEX MATCH "[0-9]+\\.[0-9]+" versione "gcc versione 16.2")
string(REGEX REPLACE "[^a-z]" "" lettere "a1b2c3")
message(STATUS "${versione} ${lettere}")
```

```uscita
-- 16.2 abc
```

## Raccogliere i sorgenti con file(GLOB) {#condizione-glob}
sintassi: file(GLOB variabile CONFIGURE_DEPENDS "src/*.cpp")
cosa: Riempie una variabile con i file che corrispondono al modello. Da evitare: CMake non si accorge dei file nuovi finché non riconfiguri. Elencare i file a mano è più sicuro.
cerca: file GLOB GLOB_RECURSE CONFIGURE_DEPENDS sorgenti elenco automatico file nuovi evitare
livello: medio
vedi: cmake.bersaglio-sorgenti-dopo
prova: esegui

`CONFIGURE_DEPENDS` fa rileggere l’elenco a ogni build, ma la stessa documentazione di CMake lo sconsiglia per i progetti grandi.

```cpp prepara
// file: src/main.cpp
int main() {}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
file(GLOB sorgenti CONFIGURE_DEPENDS "src/*.cpp")
add_executable(rubrica ${sorgenti})
```

## Valori che cambiano con la configurazione {#condizione-generatrici}
sintassi: $<$<CONFIG:Debug>:valore>
cosa: Le espressioni generatrici sono valutate alla generazione, non alla lettura del file. Qui `MODALITA_DEBUG` viene definita solo nel tipo di build `Debug`.
cerca: generator expression espressioni generatrici $<CONFIG:Debug> $<$<> Debug Release condizionale genex
livello: medio
vedi: cmake.condizione-generatrici-percorso, cmake.generatori-tipi
prova: esegui

Non usare queste espressioni dentro `if()`: lì il tipo di build, con Visual Studio, non è ancora noto.

```cpp prepara
// file: main.cpp
int main() {}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_executable(rubrica main.cpp)
target_compile_definitions(rubrica PRIVATE
    $<$<CONFIG:Debug>:MODALITA_DEBUG>)
```

## Ottenere il percorso di un bersaglio {#condizione-generatrici-percorso}
sintassi: $<TARGET_FILE:bersaglio>
cosa: Si espande nel percorso completo del file prodotto, qualunque sia il generatore. Si usa nei comandi personalizzati, per esempio per copiare o lanciare l’eseguibile.
cerca: TARGET_FILE TARGET_FILE_DIR TARGET_FILE_NAME percorso eseguibile genex POST_BUILD comando
livello: avanzato
vedi: cmake.file-post-build
prova: esegui

```cpp prepara
// file: main.cpp
int main() {}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_executable(rubrica main.cpp)
add_custom_command(TARGET rubrica POST_BUILD
    COMMAND ${CMAKE_COMMAND} -E echo "Creato: $<TARGET_FILE_NAME:rubrica>")
```
