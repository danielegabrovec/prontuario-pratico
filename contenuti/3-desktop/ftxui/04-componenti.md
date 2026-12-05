---
argomento: componenti
titolo: Componenti interattivi
intro: Pulsanti, campi di testo, caselle, scelte, menu, interruttori e cursori. Gli esempi simulano i tasti con OnEvent, senza aprire il terminale.
---

## Pulsante da terminale con Button {#button}
sintassi: Button("etichetta", [&] { … })
cosa: `Button` esegue la funzione quando l’utente preme Invio o clicca. Con `ButtonOption::Animated()` come terzo argomento il pulsante cambia colore al passaggio del mouse.
cerca: Button pulsante bottone on_click ButtonOption Animated Simple Border clic Invio
concetto: gui.pulsante
livello: base
vedi: ftxui.renderer, ftxui.ricetta-contatore, qt.pulsante-crea, slint.button

`OnEvent(Event::Return)` simula il tasto: nei programmi veri l’evento arriva dal ciclo di `ScreenInteractive`.

```cpp
#include <ftxui/component/component.hpp>
#include <ftxui/component/event.hpp>
#include <iostream>
using namespace ftxui;
int main() {
  int clic = 0;
  auto pulsante = Button("Salva", [&] { ++clic; });
  pulsante->OnEvent(Event::Return);
  pulsante->OnEvent(Event::Return);
  std::cout << "Clic: " << clic << '\n';
}
```

## Campo di testo con Input {#input}
sintassi: Input(&stringa)
cosa: `Input` modifica una `std::string` mentre l’utente digita: frecce, Backspace e Canc funzionano. Il testo è sempre nella variabile, senza chiamate di lettura.
cerca: Input campo testo digitare std::string content Backspace modifica riga edit
concetto: gui.campo-testo
livello: base
vedi: ftxui.input-segnaposto, ftxui.input-password, qt.campo-testo, slint.line-edit

Per impostazione predefinita `Input` accetta più righe; per una riga sola imposta `multiline = false` in `InputOption`.

```cpp
#include <ftxui/component/component.hpp>
#include <ftxui/component/event.hpp>
#include <iostream>
#include <string>
using namespace ftxui;
int main() {
  std::string nome;
  auto campo = Input(&nome);
  for (char c : std::string("Anna")) campo->OnEvent(Event::Character(c));
  campo->OnEvent(Event::Backspace);
  std::cout << nome << '\n';
}
```

```uscita
Ann
```

## Campo Input con testo segnaposto {#input-segnaposto}
sintassi: Input(&stringa, "segnaposto")
cosa: Il secondo argomento è il testo, in grigio, che il campo mostra finché è vuoto: dice all’utente cosa scrivere. Sparisce alla prima lettera.
cerca: placeholder segnaposto suggerimento Input vuoto hint etichetta campo testo grigio
concetto: gui.campo-testo
livello: base
vedi: ftxui.input, ftxui.input-password

Il segnaposto non è nella stringa: `nome.empty()` resta vero finché non si scrive.

```cpp
#include <ftxui/component/component.hpp>
#include <ftxui/dom/elements.hpp>
#include <ftxui/screen/screen.hpp>
#include <iostream>
#include <string>
using namespace ftxui;
int main() {
  std::string nome;
  auto campo = Input(&nome, "Scrivi il nome");
  auto documento = campo->Render() | border;
  auto schermo = Screen::Create(Dimension::Fixed(24), Dimension::Fit(documento));
  Render(schermo, documento);
  std::cout << schermo.ToString() << '\n';
}
```

## Campo password con Input {#input-password}
sintassi: InputOption opzioni; opzioni.password = true;
cosa: Con `password = true` il campo mostra un pallino per ogni carattere: la stringa resta quella vera, solo la vista è nascosta.
cerca: password nascondere asterischi InputOption segreto credenziali masked campo riservato
concetto: gui.campo-testo
livello: base
vedi: ftxui.input, ftxui.input-segnaposto

Per un campo a riga singola aggiungi anche `opzioni.multiline = false`.

```cpp
#include <ftxui/component/component.hpp>
#include <ftxui/component/event.hpp>
#include <ftxui/screen/screen.hpp>
#include <iostream>
#include <string>
using namespace ftxui;
int main() {
  std::string segreta;
  InputOption opzioni; opzioni.content = &segreta; opzioni.password = true;
  auto campo = Input(opzioni);
  for (char c : std::string("abc123")) campo->OnEvent(Event::Character(c));
  auto schermo = Screen::Create(Dimension::Fixed(10), Dimension::Fixed(1));
  Render(schermo, campo->Render());
  std::cout << schermo.ToString() << '\n';
}
```

## Casella di spunta da terminale con Checkbox {#checkbox}
sintassi: Checkbox("etichetta", &bool)
cosa: `Checkbox` mostra `[ ]` o `[X]` e inverte la `bool` collegata quando l’utente preme Invio o clicca. Lo stato sta nella variabile.
cerca: Checkbox casella spunta bool selezionato toggle opzione flag CheckboxOption X
concetto: gui.casella-spunta
livello: base
vedi: ftxui.radiobox, ftxui.toggle, qt.casella-spunta, slint.check-box

Il componente tiene solo un puntatore alla `bool`, non una copia: la variabile deve vivere almeno quanto lui.

```cpp
#include <ftxui/component/component.hpp>
#include <ftxui/component/event.hpp>
#include <ftxui/dom/elements.hpp>
#include <ftxui/screen/screen.hpp>
#include <iostream>
using namespace ftxui;
int main() {
  bool preferito = false;
  auto casella = Checkbox("Preferito", &preferito);
  casella->OnEvent(Event::Return);
  auto schermo = Screen::Create(Dimension::Fixed(16), Dimension::Fixed(1));
  Render(schermo, casella->Render());
  std::cout << schermo.ToString() << '\n' << std::boolalpha << preferito << '\n';
}
```

## Scelta esclusiva con Radiobox {#radiobox}
sintassi: Radiobox(&elenco, &indice)
cosa: `Radiobox` mostra tutte le opzioni e ne segna una sola. Le frecce spostano il cursore e Invio conferma: l’indice scelto finisce nell’`int` collegato.
cerca: Radiobox radio scelta singola esclusiva opzioni indice selected gruppo vector
concetto: gui.scelta-singola
livello: base
vedi: ftxui.menu, ftxui.checkbox, qt.scelta-singola, slint.radio-group

Il cursore e la scelta sono due cose: con le frecce ti muovi, con Invio (o Spazio) scegli.

```cpp
#include <ftxui/component/component.hpp>
#include <ftxui/component/event.hpp>
#include <iostream>
#include <string>
#include <vector>
using namespace ftxui;
int main() {
  std::vector<std::string> tipi = {"Casa", "Cellulare", "Ufficio"};
  int scelto = 0;
  auto radio = Radiobox(&tipi, &scelto);
  radio->OnEvent(Event::ArrowDown);
  radio->OnEvent(Event::Return);
  std::cout << tipi[scelto] << '\n';
}
```

```uscita
Cellulare
```

## Elenco di voci con Menu {#menu}
sintassi: Menu(&voci, &indice)
cosa: `Menu` mostra le voci in colonna e segna quella corrente: le frecce cambiano `indice` subito, senza dover premere Invio.
cerca: Menu elenco voci indice selected frecce MenuOption Vertical Horizontal on_change lista scelta
concetto: gui.elenco
livello: base
vedi: ftxui.radiobox, ftxui.ricetta-menu, qt.modello-lista-testi, slint.list-view

`MenuOption::Horizontal()` mette le voci in riga; `on_change` e `on_enter` avvisano delle scelte.

```cpp
#include <ftxui/component/component.hpp>
#include <ftxui/component/event.hpp>
#include <iostream>
#include <string>
#include <vector>
using namespace ftxui;
int main() {
  std::vector<std::string> voci = {"Anna", "Marco", "Giulia"};
  int indice = 0;
  auto menu = Menu(&voci, &indice);
  menu->OnEvent(Event::ArrowDown);
  menu->OnEvent(Event::ArrowDown);
  std::cout << voci[indice] << '\n';
}
```

```uscita
Giulia
```

## Interruttore a più posizioni con Toggle {#toggle}
sintassi: Toggle(&voci, &indice)
cosa: `Toggle` mostra le opzioni in riga, separate da una barra, con quella attiva evidenziata. Le frecce destra e sinistra cambiano la scelta.
cerca: Toggle interruttore opzioni riga orizzontale scelta frecce destra sinistra selettore
livello: base
vedi: ftxui.menu, ftxui.radiobox

È un `Menu` orizzontale con l’aspetto di un selettore: ideale per due o tre opzioni brevi.

```cpp
#include <ftxui/component/component.hpp>
#include <ftxui/component/event.hpp>
#include <iostream>
#include <string>
#include <vector>
using namespace ftxui;
int main() {
  std::vector<std::string> ordini = {"Nome", "Città", "Data"};
  int indice = 0;
  auto toggle = Toggle(&ordini, &indice);
  toggle->OnEvent(Event::ArrowRight);
  std::cout << "Ordina per " << ordini[indice] << '\n';
}
```

```uscita
Ordina per Città
```

## Cursore da terminale con Slider {#slider}
sintassi: Slider("etichetta", &valore, minimo, massimo, passo)
cosa: `Slider` mostra una barra orizzontale che si regola con le frecce destra e sinistra di un passo alla volta. Il valore resta tra minimo e massimo.
cerca: Slider cursore barra valore minimo massimo passo volume luminosità intervallo
concetto: gui.cursore
livello: base
vedi: ftxui.gauge, ftxui.checkbox, qt.cursore, slint.slider

Il tipo del valore può essere `int`, `float` o `long`: il tipo del `Slider` si adegua.

```cpp
#include <ftxui/component/component.hpp>
#include <ftxui/component/event.hpp>
#include <iostream>
using namespace ftxui;
int main() {
  int volume = 30;
  auto cursore = Slider("Volume", &volume, 0, 100, 10);
  cursore->OnEvent(Event::ArrowRight);
  cursore->OnEvent(Event::ArrowRight);
  std::cout << "Volume: " << volume << '\n';
}
```

```uscita
Volume: 50
```

## Menu a tendina con Dropdown {#dropdown}
sintassi: Dropdown(&voci, &indice)
cosa: `Dropdown` mostra solo la voce scelta; con Invio si apre l’elenco, con le frecce si sceglie e con Invio si conferma e si richiude.
cerca: Dropdown tendina a discesa select combo box ComboBox elenco apri chiudi
concetto: gui.menu-tendina
livello: medio
vedi: ftxui.menu, ftxui.radiobox, qt.menu-tendina, slint.combo-box

A tendina chiusa occupa una riga sola: è la scelta giusta quando lo spazio è poco.

```cpp
#include <ftxui/component/component.hpp>
#include <ftxui/component/event.hpp>
#include <iostream>
#include <string>
#include <vector>
using namespace ftxui;
int main() {
  std::vector<std::string> gruppi = {"Famiglia", "Amici", "Lavoro"};
  int indice = 0;
  auto tendina = Dropdown(&gruppi, &indice);
  for (auto e : {Event::Return, Event::ArrowDown, Event::ArrowDown, Event::Return}) tendina->OnEvent(e);
  std::cout << gruppi[indice] << '\n';
}
```

```uscita
Lavoro
```
