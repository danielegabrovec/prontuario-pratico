---
argomento: renderer-eventi
titolo: Renderer, eventi e visibilità
intro: Dare un aspetto ai componenti con Renderer, intercettare tasti con CatchEvent, mostrare e nascondere parti dell’interfaccia.
---

## Disegnare un componente con una funzione {#renderer}
sintassi: Renderer([&] { return elemento; })
cosa: `Renderer` trasforma una funzione in un componente: a ogni disegno la funzione viene richiamata e restituisce il documento, quindi mostra sempre i valori aggiornati.
cerca: Renderer componente funzione lambda disegno Element render vista stato variabile ridisegno
livello: base
vedi: ftxui.renderer-figli, ftxui.catch-event

Il componente non gestisce tasti: per quello serve un figlio o un `CatchEvent`.

```cpp
#include <ftxui/component/component.hpp>
#include <ftxui/dom/elements.hpp>
#include <ftxui/screen/screen.hpp>
#include <iostream>
#include <string>
using namespace ftxui;
int main() {
  int valore = 7;
  auto vista = Renderer([&] { return text("Valore: " + std::to_string(valore)) | border; });
  valore = 42;
  auto schermo = Screen::Create(Dimension::Fixed(14), Dimension::Fixed(3));
  Render(schermo, vista->Render());
  std::cout << schermo.ToString() << '\n';
}
```

## Dare un aspetto a un componente esistente {#renderer-figli}
sintassi: Renderer(figlio, [&] { return elemento; })
cosa: Con un figlio come primo argomento, `Renderer` gli passa tasti e focus e disegna con la tua funzione: dentro chiami `figlio->Render()` dove vuoi.
cerca: Renderer figlio child Container Render layout personalizzato comporre disegno componenti
livello: base
vedi: ftxui.renderer, ftxui.container-vertical

È il modo normale di costruire una schermata: un `Container` per i tasti e un `Renderer` per l’aspetto.

```cpp
#include <ftxui/component/component.hpp>
#include <ftxui/dom/elements.hpp>
#include <ftxui/screen/screen.hpp>
#include <iostream>
using namespace ftxui;
int main() {
  bool attivo = true;
  auto casella = Checkbox("Notifiche", &attivo);
  auto vista = Renderer(casella, [&] { return window(text(" Opzioni "), casella->Render()); });
  auto schermo = Screen::Create(Dimension::Fixed(22), Dimension::Fixed(3));
  Render(schermo, vista->Render());
  std::cout << schermo.ToString() << '\n';
}
```

## Intercettare gli eventi con CatchEvent {#catch-event}
sintassi: CatchEvent(componente, [&](Event evento) { return true | false; })
cosa: `CatchEvent` avvolge un componente e vede ogni evento prima di lui. Restituisci `true` se lo hai gestito (il figlio non lo riceve) e `false` per lasciarlo passare.
cerca: CatchEvent evento tasto intercettare gestire scorciatoia Event handler true false propagare
concetto: web.evento-tastiera
livello: base
vedi: ftxui.event-carattere, ftxui.event-speciali, slint.tasti

Metti `CatchEvent` all’esterno: così le scorciatoie globali funzionano anche quando il focus è su un campo di testo.

```cpp
#include <ftxui/component/component.hpp>
#include <ftxui/component/event.hpp>
#include <iostream>
using namespace ftxui;
int main() {
  bool uscita = false;
  auto vista = CatchEvent(Renderer([] { return emptyElement(); }), [&](Event evento) {
    if (evento == Event::Escape) { uscita = true; return true; }
    return false;
  });
  vista->OnEvent(Event::Escape);
  std::cout << std::boolalpha << uscita << '\n';
}
```

```uscita
true
```

## Leggere i caratteri digitati {#event-carattere}
sintassi: evento.is_character() · evento.character() · evento == Event::Character('q')
cosa: Un tasto di testo diventa un evento carattere. `is_character()` lo riconosce e `character()` dà la stringa UTF-8 del tasto: serve per scorciatoie come `q` per uscire.
cerca: Event::Character is_character character tasto lettera q scorciatoia digitazione carattere UTF-8
concetto: web.evento-tastiera
livello: base
vedi: ftxui.catch-event, ftxui.event-speciali

Le lettere maiuscole sono eventi diversi dalle minuscole: `Event::Character('q')` non cattura `Q`.

```cpp
#include <ftxui/component/component.hpp>
#include <ftxui/component/event.hpp>
#include <iostream>
#include <string>
using namespace ftxui;
int main() {
  std::string digitati;
  auto vista = CatchEvent(Renderer([] { return emptyElement(); }), [&](Event e) {
    if (e.is_character()) { digitati += e.character(); return true; }
    return false;
  });
  for (char c : std::string("Anna")) vista->OnEvent(Event::Character(c));
  std::cout << digitati << '\n';
}
```

```uscita
Anna
```

## Riconoscere Invio, Esc e frecce {#event-speciali}
sintassi: evento == Event::Return · Event::Escape · Event::ArrowUp · Event::Tab · Event::Backspace
cosa: I tasti speciali sono costanti statiche di `Event`, confrontabili con `==`. Le principali sono `Return`, `Escape`, `Tab`, `Backspace`, le quattro frecce e `F1…F12`.
cerca: Event::Return Event::Escape ArrowUp ArrowDown Tab Backspace Delete F1 Home tasti speciali
concetto: web.evento-tastiera
livello: base
vedi: ftxui.catch-event, ftxui.event-carattere

Per i tasti con Ctrl o Alt esistono costanti come `Event::CtrlC` e `Event::AltA`.

```cpp
#include <ftxui/component/component.hpp>
#include <ftxui/component/event.hpp>
#include <iostream>
#include <string>
using namespace ftxui;
int main() {
  std::string registro;
  auto vista = CatchEvent(Renderer([] { return emptyElement(); }), [&](Event e) {
    registro += e == Event::Return ? "invio " : e == Event::ArrowUp ? "su " : "altro ";
    return true;
  });
  for (auto e : {Event::ArrowUp, Event::Return, Event::Escape}) vista->OnEvent(e);
  std::cout << registro << '\n';
}
```

```uscita
su invio altro
```

## Mostrare un componente solo se serve {#maybe}
sintassi: Maybe(componente, &mostra)
cosa: `Maybe` rende il componente visibile e attivo solo se la `bool` è vera. Quando è falso il componente sparisce dal disegno e non riceve più tasti.
cerca: Maybe visibile nascondere mostrare condizionale bool componente if toggle sezione
concetto: web.condizionale
livello: medio
vedi: ftxui.modal, ftxui.collapsible, slint.condizione-if

Passa una funzione al posto del puntatore se la condizione si calcola: `Maybe(componente, [&] { return n > 0; })`.

```cpp
#include <ftxui/component/component.hpp>
#include <ftxui/dom/elements.hpp>
#include <ftxui/screen/screen.hpp>
#include <iostream>
using namespace ftxui;
int main() {
  bool errore = true;
  auto avviso = Maybe(Renderer([] { return text("Email non valida"); }), &errore);
  auto schermo = Screen::Create(Dimension::Fixed(20), Dimension::Fixed(1));
  Render(schermo, avviso->Render());
  std::cout << '[' << schermo.ToString() << "]\n";
}
```

## Finestra modale sopra il contenuto {#modal}
sintassi: Modal(principale, modale, &mostra)
cosa: `Modal` disegna la finestra modale al centro, sopra il componente principale, quando la `bool` è vera. Finché è aperta i tasti vanno solo a lei.
cerca: Modal modale dialogo conferma popup sovrapposto finestra sopra show_modal elimina sì no
concetto: gui.conferma
livello: medio
vedi: ftxui.maybe, ftxui.button, qt.messaggio-domanda, slint.ricetta-conferma

Per chiudere la modale un suo pulsante deve impostare la `bool` a falso.

```cpp
#include <ftxui/component/component.hpp>
#include <ftxui/dom/elements.hpp>
#include <ftxui/screen/screen.hpp>
#include <iostream>
using namespace ftxui;
int main() {
  bool conferma = true;
  auto base = Renderer([] { return vbox({text("Rubrica"), text("Anna Bianchi")}); });
  auto dialogo = Renderer([] { return text(" Eliminare? ") | border; });
  auto vista = Modal(base, dialogo, &conferma);
  auto schermo = Screen::Create(Dimension::Fixed(20), Dimension::Fixed(5));
  Render(schermo, vista->Render());
  std::cout << schermo.ToString() << '\n';
}
```

## Cambiare aspetto quando il componente ha il focus {#focus-aspetto}
sintassi: Renderer([](bool focus) { return elemento; })
cosa: Questa forma di `Renderer` riceve un `bool` che dice se il componente ha il focus: così puoi evidenziare la riga attiva con `inverted` o un colore.
cerca: Renderer focus evidenziare riga attiva inverted focused selezione highlight componente personalizzato
livello: medio
vedi: ftxui.renderer, ftxui.container-vertical

I figli devono stare in un `Container`: è lui a decidere quale dei due ha il focus.

```cpp
#include <ftxui/component/component.hpp>
#include <ftxui/component/event.hpp>
#include <ftxui/screen/screen.hpp>
#include <iostream>
using namespace ftxui;
Component riga(std::string testo) {
  return Renderer([=](bool focus) { return text(focus ? "> " + testo : "  " + testo); });
}
int main() {
  auto elenco = Container::Vertical({riga("Anna"), riga("Marco")});
  elenco->OnEvent(Event::ArrowDown);
  auto schermo = Screen::Create(Dimension::Fixed(10), Dimension::Fixed(2));
  Render(schermo, elenco->Render());
  std::cout << schermo.ToString() << '\n';
}
```
