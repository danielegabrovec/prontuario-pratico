---
catalogo: ftxui
titolo: FTXUI
descrizione: Libreria C++ per interfacce da terminale: elementi di testo, componenti interattivi, layout flessibili e grafici in caratteri.
---

## Scheda

| Voce | Valore |
|---|---|
| Linguaggio | C++17 o successivo (negli esempi C++23) |
| Librerie | `ftxui::screen`, `ftxui::dom`, `ftxui::component` |
| Intestazioni | `<ftxui/dom/elements.hpp>`, `<ftxui/screen/screen.hpp>`, `<ftxui/component/component.hpp>` |
| Installare (MSYS2) | `pacman -S mingw-w64-ucrt-x86_64-ftxui` |
| Compilare | `g++ -std=c++23 main.cpp -lftxui-component -lftxui-dom -lftxui-screen` |
| Con CMake | `find_package(ftxui REQUIRED)` oppure `FetchContent`, poi `target_link_libraries(app PRIVATE ftxui::component)` |
| Versione collaudata | 7.0 (la classe `ScreenInteractive` è ora un alias di `App`) |
| Esempi del libro | Disegnano su uno `Screen` di misura fissa e simulano i tasti con `OnEvent`; in un programma vero si usa `ScreenInteractive` e `Loop` |

## Fonti

- [Documentazione di FTXUI](https://arthursonzogni.github.io/FTXUI/)
- [Repository su GitHub](https://github.com/ArthurSonzogni/FTXUI)
- [Esempi ufficiali](https://github.com/ArthurSonzogni/FTXUI/tree/main/examples)
