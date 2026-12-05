---
argomento: bersagli
titolo: Bersagli: eseguibili e librerie
intro: Un bersaglio (target) è qualcosa da costruire: un eseguibile, una libreria o un comando personalizzato.
---

## Creare un eseguibile {#bersaglio-eseguibile}
sintassi: add_executable(nome sorgenti…)
cosa: Dichiara un programma costruito a partire dai sorgenti elencati. Il nome è quello del bersaglio e anche, di solito, del file prodotto.
cerca: add_executable eseguibile programma exe target main sorgente
livello: base
vedi: cmake.bersaglio-piu-sorgenti, cmake.bersaglio-piu-eseguibili
prova: esegui

```cpp prepara
// file: main.cpp
int main() {}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_executable(rubrica main.cpp)
```

## Un eseguibile con più sorgenti {#bersaglio-piu-sorgenti}
sintassi: add_executable(nome main.cpp altro.cpp…)
cosa: Elenca tutti i `.cpp` del programma. Le intestazioni `.hpp` non vanno elencate: CMake le trova da solo dalle dipendenze.
cerca: più file sorgenti cpp elenco sorgente multiplo unità di traduzione
livello: base
vedi: cmake.bersaglio-sorgenti-dopo
prova: esegui

```cpp prepara
// file: main.cpp
#include <iostream>

void saluta();

int main() {
    saluta();
}
```

```cpp prepara
// file: saluta.cpp
#include <iostream>

void saluta() {
    std::cout << "Ciao Anna\n";
}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_executable(rubrica main.cpp saluta.cpp)
```

## Creare una libreria statica {#bersaglio-statica}
sintassi: add_library(nome STATIC sorgenti…)
cosa: Raccoglie i sorgenti in un archivio (`.a` o `.lib`) che viene copiato dentro ogni programma che lo usa.
cerca: add_library static libreria statica archivio .a .lib collegare
livello: base
vedi: cmake.bersaglio-condivisa, cmake.proprieta-collega
prova: esegui

```cpp prepara
// file: contatti.cpp
int conta() { return 8; }
```

```cpp prepara
// file: main.cpp
#include <iostream>

int conta();

int main() {
    std::cout << conta() << " contatti\n";
}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_library(contatti STATIC contatti.cpp)
add_executable(rubrica main.cpp)
target_link_libraries(rubrica PRIVATE contatti)
```

## Creare una libreria condivisa {#bersaglio-condivisa}
sintassi: add_library(nome SHARED sorgenti…)
cosa: Produce una libreria caricata a runtime: `.so` su Linux, `.dll` su Windows, `.dylib` su macOS. Il programma ne contiene solo un riferimento.
cerca: add_library shared dll so dylib libreria dinamica condivisa runtime
livello: medio
vedi: cmake.bersaglio-statica, cmake.proprieta-esporta-simboli
prova: esegui

Con MSVC le funzioni vanno esportate (`__declspec(dllexport)`) oppure serve `WINDOWS_EXPORT_ALL_SYMBOLS`. Se non scrivi né `STATIC` né `SHARED`, decide la variabile `BUILD_SHARED_LIBS`.

```cpp prepara
// file: contatti.cpp
int conta() { return 8; }
```

```cpp prepara
// file: main.cpp
int conta();

int main() {
    return conta() == 8 ? 0 : 1;
}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_library(contatti SHARED contatti.cpp)
add_executable(rubrica main.cpp)
target_link_libraries(rubrica PRIVATE contatti)
```

## Una libreria di sole intestazioni {#bersaglio-interface}
sintassi: add_library(nome INTERFACE)
cosa: Un bersaglio senza file da compilare: porta con sé cartelle di include, opzioni e requisiti per chi lo usa. È il modo giusto per le librerie header-only.
cerca: interface header-only intestazioni hpp libreria senza sorgenti INTERFACE
livello: medio
vedi: cmake.proprieta-include
prova: esegui

```cpp prepara
// file: include/utili.hpp
#pragma once

inline int doppio(int n) { return n * 2; }
```

```cpp prepara
// file: main.cpp
#include "utili.hpp"

int main() {
    return doppio(2) == 4 ? 0 : 1;
}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_library(utili INTERFACE)
target_include_directories(utili INTERFACE include)
add_executable(rubrica main.cpp)
target_link_libraries(rubrica PRIVATE utili)
```

## Una libreria di soli oggetti {#bersaglio-oggetti}
sintassi: add_library(nome OBJECT sorgenti…)
cosa: Compila i sorgenti in file oggetto senza archiviarli. Utile per condividere gli stessi oggetti fra più bersagli senza compilarli due volte.
cerca: OBJECT library oggetti .o .obj condividere compilazione TARGET_OBJECTS
livello: avanzato
vedi: cmake.bersaglio-statica
prova: esegui

```cpp prepara
// file: contatti.cpp
int conta() { return 8; }
```

```cpp prepara
// file: main.cpp
int conta();

int main() {
    return conta() == 8 ? 0 : 1;
}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_library(parti OBJECT contatti.cpp)
add_executable(rubrica main.cpp)
target_link_libraries(rubrica PRIVATE parti)
```

## Aggiungere sorgenti a un bersaglio esistente {#bersaglio-sorgenti-dopo}
sintassi: target_sources(nome PRIVATE sorgenti…)
cosa: Aggiunge file a un bersaglio già dichiarato. Permette a ogni sottocartella di elencare i propri file senza una lista unica.
cerca: target_sources aggiungere file sorgenti dopo sottocartella elenco PRIVATE
livello: medio
vedi: cmake.bersaglio-piu-sorgenti
prova: esegui

```cpp prepara
// file: main.cpp
void saluta();

int main() {
    saluta();
}
```

```cpp prepara
// file: saluta.cpp
void saluta() {}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_executable(rubrica main.cpp)
target_sources(rubrica PRIVATE saluta.cpp)
```

## Dare un secondo nome a una libreria {#bersaglio-alias}
sintassi: add_library(Progetto::nome ALIAS nome)
cosa: Crea un nome alternativo, di solito nella forma `Progetto::nome`. Gli utenti collegano lo stesso nome sia che la libreria sia interna sia che arrivi da `find_package`.
cerca: ALIAS alias nome alternativo namespace :: libreria find_package
livello: medio
vedi: cmake.dipendenze-find-config
prova: esegui

Un nome con `::` che non esiste fa fallire la configurazione, invece di essere scambiato per un file di libreria.

```cpp prepara
// file: nucleo.cpp
int conta() { return 8; }
```

```cpp prepara
// file: main.cpp
int conta();

int main() {
    return conta() == 8 ? 0 : 1;
}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_library(nucleo STATIC nucleo.cpp)
add_library(Rubrica::nucleo ALIAS nucleo)
add_executable(rubrica main.cpp)
target_link_libraries(rubrica PRIVATE Rubrica::nucleo)
```

## Più eseguibili nello stesso progetto {#bersaglio-piu-eseguibili}
sintassi: add_executable(a a.cpp) · add_executable(b b.cpp)
cosa: Ogni chiamata a `add_executable` crea un bersaglio. `cmake --build build` li costruisce tutti, con `--target` ne scegli uno.
cerca: più programmi eseguibili multipli strumenti tool stesso progetto due exe
livello: base
vedi: cmake.bersaglio-costruisci-uno
prova: esegui

```cpp prepara
// file: cerca.cpp
int main() {}
```

```cpp prepara
// file: aggiungi.cpp
int main() {}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_executable(cerca cerca.cpp)
add_executable(aggiungi aggiungi.cpp)
```

## Un bersaglio che esegue solo un comando {#bersaglio-personalizzato}
sintassi: add_custom_target(nome COMMAND comando…)
cosa: Crea un bersaglio che lancia un comando quando lo costruisci. Non fa parte di `all`, a meno che tu non aggiunga `ALL`.
cerca: add_custom_target comando personalizzato script docs formattare target senza sorgenti
concetto: build.script
livello: medio
vedi: cmake.bersaglio-ordine, cmake.file-custom-command
prova: esegui

`${CMAKE_COMMAND} -E` offre comandi uguali su ogni sistema: `echo`, `copy`, `make_directory`, `rm`.

```cpp prepara
// file: main.cpp
int main() {}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_executable(rubrica main.cpp)
add_custom_target(saluto
    COMMAND ${CMAKE_COMMAND} -E echo "Compilazione finita"
    DEPENDS rubrica)
```

## Fissare l’ordine fra due bersagli {#bersaglio-ordine}
sintassi: add_dependencies(bersaglio dipendenza…)
cosa: Dice che `dipendenza` va costruito prima. Serve quando fra i due non c’è un collegamento che lo imponga già, per esempio un generatore di codice.
cerca: add_dependencies ordine costruzione prima dopo dipendenza generatore bersagli
livello: avanzato
vedi: cmake.file-custom-command
prova: esegui

```cpp prepara
// file: main.cpp
int main() {}
```

```cpp prepara
// file: strumento.cpp
int main() {}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_executable(strumento strumento.cpp)
add_executable(rubrica main.cpp)
add_dependencies(rubrica strumento)
```

## Costruire un solo bersaglio {#bersaglio-costruisci-uno}
sintassi: cmake --build build --target nome
cosa: Compila soltanto il bersaglio indicato e quello che gli serve. Con `--target clean` pulisci, con `--target help` vedi l’elenco dei bersagli (Ninja e Make).
cerca: --target singolo bersaglio compilare solo uno rapido build parziale
livello: base
vedi: cmake.bersaglio-piu-eseguibili
prova: esegui

```cpp prepara
// file: cerca.cpp
int main() {}
```

```cpp prepara
// file: aggiungi.cpp
int main() {}
```

```cmake prepara
# file: CMakeLists.txt
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_executable(cerca cerca.cpp)
add_executable(aggiungi aggiungi.cpp)
```

```bash prepara
cmake -S . -B build -G Ninja
```

```bash
cmake --build build --target cerca
```
