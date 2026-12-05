---
argomento: avvio
titolo: Avvio: configurare, compilare, eseguire
intro: Le prime righe di un CMakeLists.txt e i comandi per trasformarlo in un programma.
---

## Indicare la versione minima di CMake {#avvio-versione-minima}
sintassi: cmake_minimum_required(VERSION 3.28)
cosa: Prima riga di ogni `CMakeLists.txt`: dice quale CMake serve e attiva le regole di quella versione. Con un CMake più vecchio la configurazione si ferma subito.
cerca: cmake_minimum_required versione minima policy compatibilità CMakeLists requisito
concetto: build.configurazione
livello: base
vedi: cmake.avvio-project
prova: esegui

CMake 4 rifiuta le versioni minime sotto la 3.5. Un intervallo come `3.28...4.0` dice «almeno la 3.28, ma usa le regole della 4.0 se ci sei».

```cpp prepara
// file: main.cpp
int main() {}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_executable(rubrica main.cpp)
```

## Dichiarare il progetto {#avvio-project}
sintassi: project(nome VERSION 1.2.0 LANGUAGES CXX)
cosa: Dà un nome al progetto, ne fissa la versione e dice quali linguaggi servono. Crea le variabili `PROJECT_NAME` e `PROJECT_VERSION`.
cerca: project languages version descrizione nome progetto C CXX PROJECT_VERSION
livello: base
vedi: cmake.avvio-versione-minima, cmake.variabile-versione
prova: esegui

Con `LANGUAGES CXX` CMake non cerca un compilatore C: la configurazione è più veloce.

```cpp prepara
// file: main.cpp
int main() {}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica VERSION 1.2.0 DESCRIPTION "Rubrica da terminale" LANGUAGES CXX)
message(STATUS "${PROJECT_NAME} ${PROJECT_VERSION}")
add_executable(rubrica main.cpp)
```

```uscita
-- Rubrica 1.2.0
```

## Configurare il progetto {#avvio-configura}
sintassi: cmake -S cartella-sorgenti -B cartella-build
cosa: Legge `CMakeLists.txt` e prepara la build in una cartella separata, di solito `build`. I sorgenti restano puliti.
cerca: configure configurazione cartella build out-of-source -S -B generare
livello: base
vedi: cmake.avvio-compila, cmake.generatore-ninja
prova: sintassi

Senza `-G` CMake sceglie il generatore predefinito del sistema: Visual Studio su Windows, Unix Makefiles su Linux.

```bash
cmake -S . -B build
```

## Compilare il progetto {#avvio-compila}
sintassi: cmake --build cartella-build
cosa: Lancia lo strumento di build scelto in fase di configurazione (Ninja, Make, MSBuild) senza che tu debba conoscerne i comandi.
cerca: build compilare make ninja msbuild --build costruire eseguibile
concetto: build.compila
livello: base
vedi: cmake.avvio-configura, cmake.avvio-esegui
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
cmake -S . -B build -G Ninja
```

```bash
cmake --build build
```

## Eseguire il programma compilato {#avvio-esegui}
sintassi: ./build/programma · build\programma.exe
cosa: Con Ninja e Make l’eseguibile sta direttamente in `build`. Con Visual Studio sta in una sottocartella per tipo di build, per esempio `build/Debug`.
cerca: eseguire lanciare exe avviare programma compilato percorso build Debug
concetto: build.esegui
livello: base
vedi: cmake.avvio-compila, cmake.generatori-tipi
prova: esegui

```cpp prepara
// file: main.cpp
#include <iostream>

int main() {
    std::cout << "Ciao dalla rubrica\n";
}
```

```cmake prepara
# file: CMakeLists.txt
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_executable(rubrica main.cpp)
```

```bash prepara
cmake -S . -B build -G Ninja
cmake --build build
```

```bash
./build/rubrica
```

```uscita
Ciao dalla rubrica
```

## Rifare la configurazione da zero {#avvio-fresh}
sintassi: cmake --fresh -S . -B build
cosa: Cancella la cache (`CMakeCache.txt`) della cartella di build e configura di nuovo. Serve dopo aver cambiato compilatore o generatore.
cerca: fresh cache CMakeCache.txt pulire riconfigurare reset errore generatore diverso
livello: medio
vedi: cmake.avvio-pulisci
prova: sintassi

Prima della 3.24 si cancellava a mano la cartella `build`.

```bash
cmake --fresh -S . -B build -G Ninja
```

## Eliminare i file compilati {#avvio-pulisci}
sintassi: cmake --build build --target clean
cosa: Toglie gli oggetti e gli eseguibili ma lascia la configurazione. Con `--clean-first` pulisce e ricompila in un solo comando.
cerca: clean pulire cancellare oggetti ricompilare clean-first rebuild
concetto: build.pulisci
livello: base
vedi: cmake.avvio-fresh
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
cmake -S . -B build -G Ninja
cmake --build build
```

```bash
cmake --build build --target clean
```

## Compilare in parallelo {#avvio-parallelo}
sintassi: cmake --build build --parallel 4
cosa: Compila più file insieme. Senza numero decide lo strumento di build (Make senza limite, Ninja in base ai processori); Ninja è già parallelo di suo.
cerca: parallel parallelo -j jobs veloce processori thread compilazione
livello: medio
vedi: cmake.avvio-compila
prova: sintassi

Con Make la forma breve è `-j 4`, che CMake passa avanti: `cmake --build build -j 4`.

```bash
cmake --build build --parallel 4
```

## Leggere la versione di CMake {#avvio-versione}
sintassi: cmake --version
cosa: Stampa la versione installata. Confrontala con quella scritta in `cmake_minimum_required`.
cerca: version versione installata controllare quale cmake aggiornare
livello: base
vedi: cmake.avvio-versione-minima
prova: esegui
uscita: varia

```bash
cmake --version
```

## Tutto in tre comandi {#avvio-tre-comandi}
sintassi: cmake -S . -B build -G Ninja && cmake --build build && ./build/programma
cosa: Il giro completo: configura, compila ed esegui. Dopo la prima volta ripeti solo gli ultimi due comandi.
cerca: workflow giro completo configure build run riassunto passi tre comandi
livello: base
vedi: cmake.avvio-configura, cmake.avvio-compila, cmake.avvio-esegui
prova: esegui

```cpp prepara
// file: main.cpp
#include <iostream>

int main() {
    std::cout << "Anna Bianchi, Marco Conti\n";
}
```

```cmake prepara
# file: CMakeLists.txt
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_executable(rubrica main.cpp)
```

```bash
cmake -S . -B build -G Ninja > /dev/null
cmake --build build > /dev/null
./build/rubrica
```

```uscita
Anna Bianchi, Marco Conti
```
