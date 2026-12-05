---
argomento: contenitori
titolo: Contenitori e focus
intro: Raggruppare i componenti, muovere il focus con le frecce, cambiare scheda e scorrere un elenco lungo.
---

## Componenti in colonna con Container::Vertical {#container-vertical}
sintassi: Container::Vertical({componente, componente, …})
cosa: Il contenitore verticale dà il focus a un figlio alla volta e lo sposta con freccia su e freccia giù. I tasti vanno al figlio che ha il focus.
cerca: Container Vertical focus frecce figli componenti gruppo navigazione tastiera ArrowDown
livello: base
vedi: ftxui.container-horizontal, ftxui.container-indice, ftxui.vbox

Un contenitore non disegna e non dispone niente: l’aspetto lo decidi tu in `Renderer`, con `vbox` e `Render()` dei figli.

```cpp
#include <ftxui/component/component.hpp>
#include <ftxui/component/event.hpp>
#include <iostream>
using namespace ftxui;
int main() {
  bool anna = false, marco = false;
  auto elenco = Container::Vertical({Checkbox("Anna", &anna), Checkbox("Marco", &marco)});
  elenco->OnEvent(Event::ArrowDown);
  elenco->OnEvent(Event::Return);
  std::cout << std::boolalpha << "Anna: " << anna << ", Marco: " << marco << '\n';
}
```

```uscita
Anna: false, Marco: true
```

## Componenti in riga con Container::Horizontal {#container-horizontal}
sintassi: Container::Horizontal({componente, componente, …})
cosa: Come il verticale, ma il focus si sposta con freccia destra e freccia sinistra. Si usa per file di pulsanti.
cerca: Container Horizontal riga pulsanti focus frecce destra sinistra barra pulsanti ArrowRight
livello: base
vedi: ftxui.container-vertical, ftxui.button, ftxui.hbox

Per un modulo si annida: un `Vertical` con dentro un `Horizontal` per i pulsanti Salva ed Esci.

```cpp
#include <ftxui/component/component.hpp>
#include <ftxui/component/event.hpp>
#include <iostream>
#include <string>
using namespace ftxui;
int main() {
  std::string premuto;
  auto riga = Container::Horizontal({
      Button("Salva", [&] { premuto = "Salva"; }),
      Button("Annulla", [&] { premuto = "Annulla"; }),
  });
  riga->OnEvent(Event::ArrowRight);
  riga->OnEvent(Event::Return);
  std::cout << premuto << '\n';
}
```

```uscita
Annulla
```

## Leggere e cambiare il focus con un indice {#container-indice}
sintassi: Container::Vertical({…}, &indice)
cosa: Passando un puntatore a `int`, il contenitore scrive lì l’indice del figlio con il focus e lo legge per spostarlo: puoi sapere dov’è il focus o spostarlo dal codice.
cerca: Container selector indice focus figlio attivo sposta focus posizione int puntatore
livello: medio
vedi: ftxui.container-vertical, ftxui.container-tab

Cambiando l’`int` dal codice il focus si sposta al prossimo disegno.

```cpp
#include <ftxui/component/component.hpp>
#include <ftxui/component/event.hpp>
#include <iostream>
using namespace ftxui;
int main() {
  int indice = 0;
  auto elenco = Container::Vertical({Button("Uno", [] {}), Button("Due", [] {}), Button("Tre", [] {})}, &indice);
  elenco->OnEvent(Event::ArrowDown);
  elenco->OnEvent(Event::ArrowDown);
  std::cout << "Focus sul figlio " << indice << '\n';
}
```

```uscita
Focus sul figlio 2
```

## Schede con Container::Tab {#container-tab}
sintassi: Container::Tab({componente, …}, &indice)
cosa: Mostra e attiva un solo figlio alla volta, quello indicato da `indice`. Di solito lo scegli con un `Toggle` o un `Menu` che scrivono nello stesso `int`.
cerca: Container Tab schede pagine pannelli indice scheda attiva Toggle Menu tabs switch
concetto: gui.schede
livello: medio
vedi: ftxui.toggle, ftxui.renderer, qt.schede, slint.tab-widget

Le schede non attive non ricevono tasti né vengono disegnate.

```cpp
#include <ftxui/component/component.hpp>
#include <ftxui/dom/elements.hpp>
#include <ftxui/screen/screen.hpp>
#include <iostream>
using namespace ftxui;
int main() {
  int scheda = 1;
  auto contatti = Renderer([] { return text("Elenco dei contatti"); });
  auto gruppi = Renderer([] { return text("Famiglia, Amici, Lavoro"); });
  auto pagine = Container::Tab({contatti, gruppi}, &scheda);
  auto schermo = Screen::Create(Dimension::Fixed(24), Dimension::Fixed(1));
  Render(schermo, pagine->Render());
  std::cout << schermo.ToString() << '\n';
}
```

```uscita
Famiglia, Amici, Lavoro
```

## Far scorrere un elenco lungo con focus {#focus-scorrimento}
sintassi: elemento | focus  ·  vbox(righe) | yframe
cosa: `yframe` ritaglia un contenuto più alto dello schermo e lo fa scorrere in modo da mostrare l’elemento marcato con `focus`. `vscroll_indicator` aggiunge la barra laterale.
cerca: focus yframe frame scorrimento scroll lista lunga vscroll_indicator elemento visibile scorrere
livello: medio
vedi: ftxui.vbox, ftxui.menu

Nei componenti il focus lo dà `Menu` stesso: `focus` serve quando disegni tu le righe con `Renderer`.

```cpp
#include <ftxui/dom/elements.hpp>
#include <ftxui/screen/screen.hpp>
#include <iostream>
#include <string>
using namespace ftxui;
int main() {
  Elements righe;
  for (int i = 1; i <= 10; ++i) righe.push_back(text("Contatto " + std::to_string(i)) | (i == 8 ? focus : nothing));
  auto documento = vbox(righe) | vscroll_indicator | yframe;
  auto schermo = Screen::Create(Dimension::Fixed(14), Dimension::Fixed(3));
  Render(schermo, documento);
  std::cout << schermo.ToString() << '\n';
}
```

## Sezione che si apre e si chiude con Collapsible {#collapsible}
sintassi: Collapsible("titolo", componente, &aperto)
cosa: `Collapsible` mostra un titolo con una freccia; con Invio la sezione si apre e rivela il contenuto, con un secondo Invio si richiude. Lo stato sta nella `bool`.
cerca: Collapsible sezione espandibile apri chiudi accordion dettagli nascondi mostra freccia
livello: medio
vedi: ftxui.maybe, ftxui.container-vertical

Il contenuto è un componente: può contenere campi, pulsanti o altri contenitori.

```cpp
#include <ftxui/component/component.hpp>
#include <ftxui/component/event.hpp>
#include <ftxui/dom/elements.hpp>
#include <ftxui/screen/screen.hpp>
#include <iostream>
using namespace ftxui;
int main() {
  bool aperta = false;
  auto dettagli = Renderer([] { return text("anna@example.com"); });
  auto sezione = Collapsible("Contatto", dettagli, &aperta);
  sezione->OnEvent(Event::Return);
  auto schermo = Screen::Create(Dimension::Fixed(20), Dimension::Fixed(2));
  Render(schermo, sezione->Render());
  std::cout << schermo.ToString() << '\n';
}
```
