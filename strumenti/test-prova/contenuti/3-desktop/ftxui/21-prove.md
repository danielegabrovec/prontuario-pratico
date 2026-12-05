---
argomento: prove
titolo: Prove di FTXUI
---

## Riquadro disegnato su uno Screen {#t-riquadro-ok}
cosa: Deve passare: frammento, schermo a misura del documento, colori tolti dall’uscita.
cerca: prova collaudo ftxui screen tostring

```cpp
#include <ftxui/dom/elements.hpp>
#include <ftxui/screen/screen.hpp>
#include <iostream>
using namespace ftxui;

auto documento = hbox({text("Anna") | border, text("Bianchi") | bold | color(Color::Red)});
auto schermo = Screen::Create(Dimension::Fit(documento));
Render(schermo, documento);
std::cout << schermo.ToString() << '\n';
```

```uscita
╭────╮Bianchi
│Anna│
╰────╯
```

## Funzione inesistente {#t-ftxui-ko}
cosa: Deve fallire: cornice non è un decoratore di FTXUI.
cerca: prova collaudo ftxui errore

```cpp
#include <ftxui/dom/elements.hpp>
using namespace ftxui;

auto documento = text("Anna") | cornice;
```
