---
argomento: avvio
titolo: Avvio e configurazione del progetto
intro: Installare FTXUI, collegare le tre librerie con CMake o con g++ e scrivere il primo programma.
---

## Installare FTXUI con MSYS2 {#installa-msys2}
sintassi: pacman -S mingw-w64-ucrt-x86_64-ftxui
cosa: Con MSYS2 UCRT64 la libreria si installa come pacchetto di sistema: intestazioni in `ucrt64/include/ftxui`, librerie e file CMake pronti per `find_package`.
cerca: pacman msys2 ucrt64 installare pacchetto mingw ftxui windows libreria
concetto: build.installa-dipendenze
livello: base
prova: fermo
vedi: ftxui.cmake-find-package, ftxui.compila-gpp

Su Linux e macOS trovi il pacchetto `ftxui` o `libftxui-dev` nel gestore della distribuzione, oppure usi `FetchContent`.

```bash
pacman -S mingw-w64-ucrt-x86_64-ftxui
```

## Scaricare FTXUI con FetchContent {#cmake-fetchcontent}
sintassi: FetchContent_Declare(ftxui GIT_REPOSITORY … GIT_TAG …)
cosa: CMake scarica FTXUI da GitHub a configurazione e lo compila insieme al progetto: non serve installare niente. Fissa sempre `GIT_TAG` a una versione.
cerca: FetchContent_Declare FetchContent_MakeAvailable GIT_TAG GitHub scaricare dipendenza cmake CMakeLists
concetto: build.aggiungi-dipendenza
livello: base
prova: fermo
vedi: ftxui.cmake-find-package, ftxui.cmake-solo-dom, cmake.dipendenze-fetch, cmake.ricetta-fetchcontent

La prima configurazione richiede la rete e qualche minuto; le successive riusano la cartella `_deps` della build.

```cmake
cmake_minimum_required(VERSION 3.24)
project(rubrica LANGUAGES CXX)

include(FetchContent)
FetchContent_Declare(ftxui
  GIT_REPOSITORY https://github.com/ArthurSonzogni/FTXUI
  GIT_TAG v7.0.3)
FetchContent_MakeAvailable(ftxui)

add_executable(rubrica main.cpp)
target_compile_features(rubrica PRIVATE cxx_std_23)
target_link_libraries(rubrica PRIVATE ftxui::component ftxui::dom ftxui::screen)
```

## Usare FTXUI già installato con find_package {#cmake-find-package}
sintassi: find_package(ftxui REQUIRED)
cosa: Se la libreria è installata nel sistema, `find_package` la trova e crea i target `ftxui::screen`, `ftxui::dom` e `ftxui::component` da collegare con `target_link_libraries`.
cerca: find_package ftxui REQUIRED target_link_libraries ftxui::component pacchetto sistema CMake installato
concetto: build.aggiungi-dipendenza
livello: base
prova: esegui
vedi: ftxui.cmake-solo-dom, ftxui.installa-msys2, cmake.dipendenze-find-config

I tre target dipendono uno dall’altro: collegando `ftxui::component` CMake porta con sé anche `dom` e `screen`; elencarli tutti è però più chiaro.

```cpp prepara
#include <ftxui/dom/elements.hpp>
#include <ftxui/screen/screen.hpp>
#include <iostream>

int main() {
  auto documento = ftxui::text("FTXUI pronto");
  auto schermo = ftxui::Screen::Create(ftxui::Dimension::Fit(documento));
  ftxui::Render(schermo, documento);
  std::cout << schermo.ToString() << '\n';
}
```

```cmake
cmake_minimum_required(VERSION 3.24)
project(rubrica LANGUAGES CXX)

find_package(ftxui REQUIRED)

add_executable(rubrica main.cpp)
target_compile_features(rubrica PRIVATE cxx_std_23)
target_link_libraries(rubrica PRIVATE ftxui::component ftxui::dom ftxui::screen)
```

## Collegare solo dom e screen {#cmake-solo-dom}
sintassi: target_link_libraries(app PRIVATE ftxui::dom ftxui::screen)
cosa: Un programma che disegna solo testo, senza tasti né mouse, non ha bisogno di `ftxui::component`: collega `dom` e `screen` e l’eseguibile resta più piccolo.
cerca: ftxui::dom ftxui::screen senza component solo disegno statico link undefined reference ftxui::Button
livello: medio
prova: esegui
vedi: ftxui.cmake-find-package, ftxui.compila-gpp, cmake.proprieta-collega

Se aggiungi un `Button` o un `ScreenInteractive` il linker segnala simboli mancanti: serve `ftxui::component`.

```cpp prepara
#include <ftxui/dom/elements.hpp>
#include <ftxui/screen/screen.hpp>
#include <iostream>

int main() {
  auto documento = ftxui::text("Solo disegno") | ftxui::border;
  auto schermo = ftxui::Screen::Create(ftxui::Dimension::Fit(documento));
  ftxui::Render(schermo, documento);
  std::cout << schermo.ToString() << '\n';
}
```

```cmake
cmake_minimum_required(VERSION 3.24)
project(solo_dom LANGUAGES CXX)

find_package(ftxui REQUIRED)

add_executable(solo_dom main.cpp)
target_compile_features(solo_dom PRIVATE cxx_std_23)
target_link_libraries(solo_dom PRIVATE ftxui::dom ftxui::screen)
```

## Compilare a mano con g++ {#compila-gpp}
sintassi: g++ -std=c++23 main.cpp -o app -lftxui-component -lftxui-dom -lftxui-screen
cosa: Senza CMake serve solo g++ con le tre librerie. L’ordine conta: prima `component`, che usa `dom`, che usa `screen`.
cerca: g++ compilare linker -l lftxui ordine librerie MinGW undefined reference to ftxui::
concetto: build.compila
livello: base
prova: fermo
vedi: ftxui.installa-msys2, ftxui.primo-programma, cpp.compila-gpp, compilatori.librerie-ordine

Gli errori `undefined reference to ftxui::…` indicano quasi sempre una libreria mancante o in ordine sbagliato.

```bash
g++ -std=c++23 -Wall -Wextra main.cpp -o rubrica \
    -lftxui-component -lftxui-dom -lftxui-screen
./rubrica
```

## Il primo programma con FTXUI {#primo-programma}
sintassi: Render(schermo, elemento); std::cout << schermo.ToString();
cosa: Un elemento si disegna su uno `Screen` e si stampa come testo. `elements.hpp` porta gli elementi, `screen.hpp` lo schermo; `using namespace ftxui` accorcia i nomi.
cerca: hello world primo programma include elements.hpp screen.hpp using namespace Render ToString
concetto: avvio.ciao-mondo
livello: base
vedi: ftxui.compila-gpp, ftxui.screen-fisso, ftxui.terminal-output

Qui lo schermo ha la misura del contenuto e il risultato si stampa una volta. Per un’interfaccia interattiva servono anche `component.hpp` e `screen_interactive.hpp`, con `ScreenInteractive` e `Loop`.

```cpp
#include <ftxui/dom/elements.hpp>
#include <ftxui/screen/screen.hpp>
#include <iostream>
using namespace ftxui;
int main() {
  auto saluto = text("Ciao dalla rubrica") | border;
  auto schermo = Screen::Create(Dimension::Fit(saluto));
  Render(schermo, saluto);
  std::cout << schermo.ToString() << '\n';
}
```

```uscita
╭──────────────────╮
│Ciao dalla rubrica│
╰──────────────────╯
```
