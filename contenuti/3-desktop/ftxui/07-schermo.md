---
argomento: schermo
titolo: Schermo e ciclo degli eventi
intro: Creare uno Screen di misura fissa o adattata al contenuto, leggerne le celle, avviare l’interfaccia interattiva e chiuderla.
---

## Creare uno schermo di misura fissa {#screen-fisso}
sintassi: Screen::Create(Dimension::Fixed(larghezza), Dimension::Fixed(altezza))
cosa: Uno `Screen` è una griglia di caratteri in memoria. `Render` ci disegna un elemento e `ToString()` restituisce il testo da stampare. Ciò che non entra viene tagliato.
cerca: Screen Create Dimension Fixed larghezza altezza griglia buffer disegnare ToString Render
livello: base
vedi: ftxui.dimension-fit, ftxui.pixel-at

`Dimension::Full()` prende la misura del terminale: va bene in un programma vero, ma l’uscita cambia da un computer all’altro, per questo negli esempi del libro le misure sono fisse.

```cpp
#include <ftxui/dom/elements.hpp>
#include <ftxui/screen/screen.hpp>
#include <iostream>
using namespace ftxui;
int main() {
  auto documento = text("Rubrica di Anna") | border;
  auto schermo = Screen::Create(Dimension::Fixed(12), Dimension::Fixed(3));
  Render(schermo, documento);
  std::cout << schermo.ToString() << '\n';
}
```

## Adattare lo schermo al contenuto {#dimension-fit}
sintassi: Screen::Create(Dimension::Fit(elemento))
cosa: `Dimension::Fit` calcola la misura minima che l’elemento richiede: lo schermo ha le sue esatte dimensioni, senza spazi in più. `dimx()` e `dimy()` le restituiscono.
cerca: Dimension Fit dimx dimy misura contenuto adattare size automatica Screen::Create altezza larghezza
livello: base
vedi: ftxui.screen-fisso, ftxui.paragraph

`Fit` misura l’elemento prima di disegnarlo: un `paragraph` senza limite di larghezza sta su una riga sola, a meno che tu non lo limiti con `size`.

```cpp
#include <ftxui/dom/elements.hpp>
#include <ftxui/screen/screen.hpp>
#include <iostream>
using namespace ftxui;
int main() {
  auto documento = vbox({text("Anna Bianchi"), text("Roma")}) | border;
  auto schermo = Screen::Create(Dimension::Fit(documento));
  Render(schermo, documento);
  std::cout << schermo.dimx() << 'x' << schermo.dimy() << '\n';
}
```

```uscita
14x4
```

## Leggere una cella dello schermo {#pixel-at}
sintassi: schermo.PixelAt(x, y)
cosa: `PixelAt` restituisce la cella alla colonna `x` e riga `y`: il carattere (`character`), i colori e gli attributi (`bold`, `underlined`…). Utile per verificare cosa è stato disegnato.
cerca: PixelAt Cell cella carattere character colore bold pixel leggere schermo verifica
livello: avanzato
vedi: ftxui.colori, ftxui.screen-fisso

Le coordinate partono da 0 in alto a sinistra; fuori dallo schermo restituisce una cella vuota.

```cpp
#include <ftxui/dom/elements.hpp>
#include <ftxui/screen/screen.hpp>
#include <iostream>
using namespace ftxui;
int main() {
  auto documento = text("Anna") | bold | color(Color::Green);
  auto schermo = Screen::Create(Dimension::Fit(documento));
  Render(schermo, documento);
  const auto& cella = schermo.PixelAt(0, 0);
  std::cout << cella.character << ' ' << std::boolalpha << cella.bold << '\n';
}
```

```uscita
A true
```

## Applicazione interattiva nel terminale {#terminal-output}
sintassi: ScreenInteractive::TerminalOutput()  ·  schermo.Loop(componente)
cosa: Crea uno schermo interattivo che occupa solo le righe necessarie, sotto il prompt, e lascia l’output nel terminale alla chiusura. Si avvia con `Loop(componente)`.
cerca: ScreenInteractive TerminalOutput Loop App interattivo terminale righe sotto prompt applicazione TUI
livello: base
prova: compila
vedi: ftxui.fullscreen, ftxui.exit-loop

Dalla versione 7 la classe si chiama `App`: `ScreenInteractive` resta come alias e il codice vecchio continua a compilare. Ctrl+C chiude il ciclo.

```cpp
#include <ftxui/component/component.hpp>
#include <ftxui/component/screen_interactive.hpp>
#include <ftxui/dom/elements.hpp>
using namespace ftxui;
int main() {
  auto schermo = ScreenInteractive::TerminalOutput();
  auto vista = Renderer([] { return text("Rubrica: premi Ctrl+C per uscire") | border; });
  schermo.Loop(vista);
}
```

## Occupare tutto il terminale {#fullscreen}
sintassi: ScreenInteractive::Fullscreen()
cosa: Usa lo schermo intero del terminale, in un buffer separato: alla chiusura il terminale torna com’era. Si adatta se la finestra viene ridimensionata.
cerca: Fullscreen schermo intero alternate screen terminale tutto schermo ScreenInteractive ridimensiona
livello: base
prova: compila
vedi: ftxui.terminal-output, ftxui.exit-loop

`FitComponent()` crea invece uno schermo grande quanto il componente, utile per widget piccoli.

```cpp
#include <ftxui/component/component.hpp>
#include <ftxui/component/event.hpp>
#include <ftxui/component/screen_interactive.hpp>
#include <ftxui/dom/elements.hpp>
using namespace ftxui;
int main() {
  auto schermo = ScreenInteractive::Fullscreen();
  auto vista = Renderer([] { return text("Premi Esc per uscire") | center; });
  vista |= CatchEvent([&](Event e) {
    if (e == Event::Escape) schermo.Exit();
    return e == Event::Escape;
  });
  schermo.Loop(vista);
}
```

## Chiudere il ciclo degli eventi {#exit-loop}
sintassi: schermo.ExitLoopClosure() · schermo.Exit()
cosa: `ExitLoopClosure()` restituisce una funzione che ferma il ciclo: la passi a un pulsante come azione. `Exit()` fa lo stesso chiamato direttamente da un gestore.
cerca: ExitLoopClosure Exit chiudere uscire fermare ciclo Loop terminare programma pulsante Esci
livello: base
prova: compila
vedi: ftxui.terminal-output, ftxui.button

Dopo `Loop` il programma riprende e può stampare un risultato: la scelta dell’utente resta nelle tue variabili.

```cpp
#include <ftxui/component/component.hpp>
#include <ftxui/component/screen_interactive.hpp>
#include <ftxui/dom/elements.hpp>
#include <iostream>
using namespace ftxui;
int main() {
  auto schermo = ScreenInteractive::TerminalOutput();
  auto esci = Button("Esci", schermo.ExitLoopClosure());
  schermo.Loop(Renderer(esci, [&] { return esci->Render() | border; }));
  std::cout << "Interfaccia chiusa\n";
}
```

## Aggiornare l’interfaccia da un altro thread {#post-event}
sintassi: schermo.PostEvent(Event::Custom) · schermo.Post(funzione)
cosa: L’interfaccia si ridisegna quando arriva un evento. Un thread di lavoro modifica i dati e chiama `PostEvent(Event::Custom)` per far ridisegnare; `Post` esegue una funzione nel thread dell’interfaccia.
cerca: PostEvent Event::Custom thread lavoro sfondo aggiornare ridisegnare Post animazione std::thread progresso
concetto: gui.lavoro-lungo
livello: avanzato
prova: compila
vedi: ftxui.exit-loop, ftxui.gauge, slint.upgrade-in-event-loop, qt.thread-aggiorna-gui, cpp.thread-avvia

Senza `PostEvent` i dati cambiano ma lo schermo resta fermo fino al prossimo tasto.

```cpp
#include <ftxui/component/component.hpp>
#include <ftxui/component/screen_interactive.hpp>
#include <atomic>
#include <thread>
using namespace ftxui;
int main() {
  std::atomic<int> passi = 0;
  auto schermo = ScreenInteractive::TerminalOutput();
  std::thread lavoro([&] {
    std::this_thread::sleep_for(std::chrono::milliseconds(300));
    passi = 5; schermo.PostEvent(Event::Custom);
  });
  schermo.Loop(Renderer([&] { return text("Passi: " + std::to_string(passi) + " (Ctrl+C per uscire)"); }));
  lavoro.join();
}
```
