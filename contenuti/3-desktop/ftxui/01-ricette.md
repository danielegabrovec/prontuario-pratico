---
argomento: ricette
titolo: Ricette pronte
intro: Programmi completi con FTXUI: riquadro, modulo, menu, barra di avanzamento, tabella dei contatti e contatore.
---

## Riquadro con titolo e testo {#ricetta-riquadro}
tipo: ricetta
cosa: Una scheda di contatto disegnata con `window`: titolo in grassetto, righe di testo e un separatore. Il risultato si stampa su uno `Screen` di misura fissa.
cerca: window box titolo riquadro scheda vbox separator Screen Render ToString bordo
concetto: gui.etichetta
livello: base
vedi: ftxui.window, ftxui.vbox, ftxui.screen-fisso

### 1. Costruire il contenuto
cosa: `vbox` impila le righe; `separator()` disegna una linea che occupa tutta la larghezza.

```cpp
auto righe = vbox({
    text("Anna Bianchi"),
    separator(),
    text("anna@example.com"),
});
```

### 2. Metterlo in una finestra con titolo
cosa: `window(titolo, contenuto)` disegna un bordo arrotondato e scrive il titolo sul lato superiore.

```cpp
auto scheda = window(text(" Contatto ") | bold, righe);
```

### 3. Disegnare su uno schermo
cosa: `Screen::Create` prepara una griglia di caratteri; `Render` ci disegna l’elemento e `ToString()` la trasforma in testo. Con `Dimension::Full()` la larghezza sarebbe quella del terminale.

```cpp
auto schermo = Screen::Create(Dimension::Fixed(30), Dimension::Fit(scheda));
Render(schermo, scheda);
std::cout << schermo.ToString() << '\n';
```

### Completo

```cpp
#include <ftxui/dom/elements.hpp>
#include <ftxui/screen/screen.hpp>
#include <iostream>

using namespace ftxui;

int main() {
  auto scheda = window(
      text(" Contatto ") | bold,
      vbox({
          text("Anna Bianchi"),
          separator(),
          text("anna@example.com"),
          text("333 000 0101"),
      }));
  auto schermo = Screen::Create(Dimension::Fixed(30), Dimension::Fit(scheda));
  Render(schermo, scheda);
  std::cout << schermo.ToString() << '\n';
}
```

```uscita
╭ Contatto ──────────────────╮
│Anna Bianchi                │
├────────────────────────────┤
│anna@example.com            │
│333 000 0101                │
╰────────────────────────────╯
```

## Modulo da terminale con campi e pulsanti {#ricetta-modulo}
tipo: ricetta
cosa: Due campi di testo, nome ed email, e due pulsanti. Salva scrive un messaggio sotto il modulo, Esci chiude il programma.
cerca: form input pulsante Container Vertical Renderer ScreenInteractive Loop campo testo Button interattivo
concetto: gui.modulo
livello: medio
prova: compila
vedi: ftxui.input, ftxui.button, ftxui.container-vertical, slint.ricetta-modulo, qt.ricetta-modulo

### 1. Creare i componenti
cosa: `Input` modifica una `std::string`; il secondo argomento è il segnaposto. Con `multiline = false` Invio non va a capo. `Button` esegue la funzione quando premi Invio.

```cpp
InputOption riga;
riga.multiline = false;
auto campo_nome = Input(&nome, "Nome", riga);
auto salva = Button("Salva", [&] { esito = "Salvato: " + nome; });
```

### 2. Raggrupparli in un contenitore
cosa: `Container::Vertical` sposta il focus fra i figli con le frecce e il tasto Tab.

```cpp
auto form = Container::Vertical({campo_nome, campo_email, Container::Horizontal({salva, esci})});
```

### 3. Disegnare con Renderer
cosa: `Renderer(contenitore, funzione)` decide l’aspetto: dentro si chiama `Render()` di ogni figlio e si compone il documento.

```cpp
auto vista = Renderer(form, [&] { return vbox({campo_nome->Render(), salva->Render()}) | border; });
```

### 4. Avviare il ciclo degli eventi
cosa: `Loop` disegna, aspetta i tasti e gestisce il focus finché non scatta la funzione di `ExitLoopClosure()`, qui legata al pulsante Esci.

```cpp
schermo.Loop(vista);
```

### Completo

```cpp
#include <ftxui/component/component.hpp>
#include <ftxui/component/screen_interactive.hpp>
#include <ftxui/dom/elements.hpp>
#include <string>

using namespace ftxui;

int main() {
  std::string nome, email, esito;
  auto schermo = ScreenInteractive::TerminalOutput();

  InputOption riga;
  riga.multiline = false;
  auto campo_nome = Input(&nome, "Nome", riga);
  auto campo_email = Input(&email, "Email", riga);
  auto salva = Button("Salva", [&] { esito = "Salvato: " + nome + " <" + email + ">"; });
  auto esci = Button("Esci", schermo.ExitLoopClosure());

  auto form = Container::Vertical({
      campo_nome,
      campo_email,
      Container::Horizontal({salva, esci}),
  });

  auto vista = Renderer(form, [&] {
    return vbox({
               text("Nuovo contatto") | bold,
               separator(),
               hbox(text("Nome:  "), campo_nome->Render()),
               hbox(text("Email: "), campo_email->Render()),
               hbox(salva->Render(), esci->Render()),
               text(esito) | dim,
           }) |
           border;
  });
  schermo.Loop(vista);
}
```

## Menu di scelta nel terminale {#ricetta-menu}
tipo: ricetta
cosa: Un menu verticale con quattro voci. Con le frecce scegli, con Invio chiudi la schermata e il programma stampa la voce selezionata.
cerca: Menu scelta voci frecce Invio on_enter selected MenuOption ExitLoopClosure opzioni elenco
concetto: gui.elenco
livello: base
prova: compila
vedi: ftxui.menu, ftxui.exit-loop

### 1. Elencare le voci e l’indice scelto
cosa: `Menu` legge i testi da un `std::vector<std::string>` e scrive la posizione scelta in un `int`.

```cpp
std::vector<std::string> voci = {"Aggiungi", "Cerca", "Esporta", "Esci"};
int scelta = 0;
```

### 2. Chiudere con Invio
cosa: `on_enter` è la funzione chiamata a Invio: qui è la chiusura che ferma il ciclo.

```cpp
MenuOption opzioni = MenuOption::Vertical();
opzioni.on_enter = schermo.ExitLoopClosure();
```

### 3. Usare la scelta dopo il ciclo
cosa: `Loop` ritorna quando il ciclo finisce: da lì `voci[scelta]` è la voce confermata.

```cpp
std::cout << "Scelto: " << voci[scelta] << '\n';
```

### Completo

```cpp
#include <ftxui/component/component.hpp>
#include <ftxui/component/screen_interactive.hpp>
#include <ftxui/dom/elements.hpp>
#include <iostream>
#include <string>
#include <vector>

using namespace ftxui;

int main() {
  std::vector<std::string> voci = {"Aggiungi", "Cerca", "Esporta", "Esci"};
  int scelta = 0;
  auto schermo = ScreenInteractive::TerminalOutput();

  MenuOption opzioni = MenuOption::Vertical();
  opzioni.on_enter = schermo.ExitLoopClosure();
  auto menu = Menu(&voci, &scelta, opzioni);

  auto vista = Renderer(menu, [&] {
    return vbox({text("Rubrica") | bold, separator(), menu->Render()}) | border;
  });
  schermo.Loop(vista);
  std::cout << "Scelto: " << voci[scelta] << '\n';
}
```

## Barre di avanzamento con gauge {#ricetta-avanzamento}
tipo: ricetta
cosa: Tre barre con percentuali diverse disegnate con `gauge`. Ogni riga ha l’etichetta a sinistra, la barra che occupa lo spazio libero e il numero a destra.
cerca: gauge barra progresso percentuale hbox flex avanzamento caricamento progress bar
concetto: gui.progresso
livello: base
vedi: ftxui.gauge, ftxui.flex, slint.ricetta-avanzamento, ftxui.post-event

### 1. Una riga con etichetta, barra e numero
cosa: `flex` fa espandere la barra; il testo ai lati ha la larghezza che serve.

```cpp
auto riga = hbox({text("Anna  "), gauge(0.3f) | flex, text(" 30%")});
```

### 2. Una funzione per ogni riga
cosa: Una piccola funzione evita di ripetere il codice: riceve il nome e il valore da 0 a 1. In un programma interattivo la chiami dentro un `Renderer` e le barre si aggiornano.

```cpp
auto barra = [](std::string nome, float valore) { /* … */ };
```

### Completo

```cpp
#include <ftxui/dom/elements.hpp>
#include <ftxui/screen/screen.hpp>
#include <iostream>
#include <string>

using namespace ftxui;

Element barra(const std::string& nome, float valore) {
  return hbox({
      text(nome) | size(WIDTH, EQUAL, 8),
      gauge(valore) | flex,
      text(" " + std::to_string(static_cast<int>(valore * 100)) + "%"),
  });
}

int main() {
  auto documento = vbox({barra("Anna", 0.3f), barra("Marco", 0.75f), barra("Giulia", 1.0f)});
  auto schermo = Screen::Create(Dimension::Fixed(36), Dimension::Fit(documento));
  Render(schermo, documento);
  std::cout << schermo.ToString() << '\n';
}
```

```uscita
Anna    ███████                  30%
Marco   ██████████████████       75%
Giulia  ███████████████████████ 100%
```

## Tabella dei contatti con Table {#ricetta-tabella}
tipo: ricetta
cosa: Una tabella con intestazione in grassetto, bordo, linee fra le colonne e righe alternate in un colore diverso, disegnata con la classe `Table`.
cerca: Table tabella contatti righe colonne intestazione bordo SelectRow DecorateAlternateRow rubrica griglia
concetto: gui.tabella
livello: medio
vedi: ftxui.table, ftxui.table-stili, qt.ricetta-tabella-sqlite

### 1. Creare la tabella dai dati
cosa: `Table` prende un elenco di righe, ognuna un elenco di stringhe; la prima riga è l’intestazione.

```cpp
Table tabella({
    {"Nome", "Città"},
    {"Anna Bianchi", "Roma"},
});
```

### 2. Decorare righe e bordi
cosa: Si seleziona una parte (`SelectRow`, `SelectAll`) e si applica uno stile; `Border` e `Separator` disegnano le linee.

```cpp
tabella.SelectAll().Border(LIGHT);
tabella.SelectRow(0).Decorate(bold);
```

### 3. Disegnare
cosa: `Render()` trasforma la tabella in un `Element`, che si usa come ogni altro.

```cpp
auto documento = tabella.Render();
```

### Completo

```cpp
#include <ftxui/dom/elements.hpp>
#include <ftxui/dom/table.hpp>
#include <ftxui/screen/screen.hpp>
#include <iostream>

using namespace ftxui;

int main() {
  Table tabella({
      {"Nome", "Città", "Telefono"},
      {"Anna Bianchi", "Roma", "333 000 0101"},
      {"Marco Conti", "Milano", "333 000 0102"},
      {"Giulia Amato", "Torino", "333 000 0103"},
  });
  tabella.SelectAll().Border(LIGHT);
  tabella.SelectAll().Separator(LIGHT);
  tabella.SelectRow(0).Decorate(bold);

  auto documento = tabella.Render();
  auto schermo = Screen::Create(Dimension::Fit(documento));
  Render(schermo, documento);
  std::cout << schermo.ToString() << '\n';
}
```

```uscita
┌────────────┬──────┬────────────┐
│Nome        │Città │Telefono    │
├────────────┼──────┼────────────┤
│Anna Bianchi│Roma  │333 000 0101│
├────────────┼──────┼────────────┤
│Marco Conti │Milano│333 000 0102│
├────────────┼──────┼────────────┤
│Giulia Amato│Torino│333 000 0103│
└────────────┴──────┴────────────┘
```

## Contatore da terminale con due pulsanti {#ricetta-contatore}
tipo: ricetta
cosa: Un numero con i pulsanti meno e più. La funzione dei pulsanti modifica la variabile, `Renderer` la ridisegna a ogni evento.
cerca: contatore counter Button on_click Renderer Container Horizontal incrementa decrementa stato variabile
concetto: gui.clic
livello: base
prova: compila
vedi: ftxui.button, ftxui.renderer, slint.ricetta-contatore

### 1. La variabile di stato
cosa: Lo stato sta in una normale variabile; i pulsanti la catturano per riferimento con `[&]`.

```cpp
int valore = 0;
auto meno = Button("-", [&] { --valore; });
auto piu = Button("+", [&] { ++valore; });
```

### 2. Raggruppare i pulsanti e disegnare
cosa: `Container::Horizontal` li mette in riga e passa loro i tasti; `Renderer` legge `valore` a ogni disegno.

```cpp
auto vista = Renderer(Container::Horizontal({meno, piu}), [&] { /* … */ });
```

### Completo

```cpp
#include <ftxui/component/component.hpp>
#include <ftxui/component/screen_interactive.hpp>
#include <ftxui/dom/elements.hpp>
#include <string>

using namespace ftxui;

int main() {
  int valore = 0;
  auto schermo = ScreenInteractive::TerminalOutput();

  auto meno = Button("-", [&] { --valore; });
  auto piu = Button("+", [&] { ++valore; });
  auto esci = Button("Esci", schermo.ExitLoopClosure());
  auto pulsanti = Container::Horizontal({meno, piu, esci});

  auto vista = Renderer(pulsanti, [&] {
    return vbox({
               text("Valore: " + std::to_string(valore)) | bold | hcenter,
               hbox({meno->Render(), piu->Render(), esci->Render()}),
           }) |
           border;
  });
  schermo.Loop(vista);
}
```
