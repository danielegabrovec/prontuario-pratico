---
argomento: tabelle-grafici
titolo: Tabelle e grafici
intro: Tabelle con bordi e stili, barre di avanzamento, grafici a colonne e disegni con la tela di caratteri.
---

## Mostrare dati in una tabella con Table {#table}
sintassi: Table({{"a", "b"}, {"c", "d"}}).Render()
cosa: `Table` prende un elenco di righe di stringhe e le allinea in colonne della larghezza della cella più larga. `Render()` la trasforma in un elemento da disegnare.
cerca: Table tabella righe colonne celle dati ftxui/dom/table.hpp Render griglia vector allineare
concetto: gui.tabella
livello: base
vedi: ftxui.table-stili, ftxui.gridbox, qt.tabella-vista, slint.standard-table-view

Senza decorazioni la tabella non ha bordi: aggiungili con `SelectAll().Border()`.

```cpp
#include <ftxui/dom/elements.hpp>
#include <ftxui/dom/table.hpp>
#include <ftxui/screen/screen.hpp>
#include <iostream>
using namespace ftxui;
int main() {
  Table tabella({{"Nome", "Città"}, {"Anna Bianchi", "Roma"}, {"Marco Conti", "Milano"}});
  auto documento = tabella.Render();
  auto schermo = Screen::Create(Dimension::Fit(documento));
  Render(schermo, documento);
  std::cout << schermo.ToString() << '\n';
}
```

## Bordi e stili di righe e colonne {#table-stili}
sintassi: tabella.SelectRow(n).Decorate(…) · SelectColumn(n) · SelectAll().Border(stile)
cosa: Si sceglie una parte della tabella (`SelectAll`, `SelectRow`, `SelectColumn`, `SelectCell`) e le si applica uno stile, un bordo o un separatore. `DecorateAlternateRow` colora una riga sì e una no.
cerca: SelectRow SelectColumn SelectCell Decorate Border Separator DecorateAlternateRow stile tabella righe alternate
concetto: gui.tabella
livello: medio
vedi: ftxui.table, ftxui.border

Le decorazioni si sommano nell’ordine: prima il bordo esterno doppio, poi le linee interne leggere.

```cpp
#include <ftxui/dom/elements.hpp>
#include <ftxui/dom/table.hpp>
#include <ftxui/screen/screen.hpp>
#include <iostream>
using namespace ftxui;
int main() {
  Table tabella({{"Nome", "Città"}, {"Anna Bianchi", "Roma"}, {"Marco Conti", "Milano"}});
  tabella.SelectAll().Border(DOUBLE);
  tabella.SelectAll().Separator(LIGHT);
  tabella.SelectRow(0).Decorate(bold);
  auto documento = tabella.Render();
  auto schermo = Screen::Create(Dimension::Fit(documento));
  Render(schermo, documento);
  std::cout << schermo.ToString() << '\n';
}
```

## Barra di avanzamento con gauge {#gauge}
sintassi: gauge(frazione) · gaugeRight · gaugeUp · gaugeDown
cosa: `gauge` disegna una barra riempita per la frazione indicata, da 0 a 1. Riempie lo spazio in larghezza; le varianti cambiano la direzione.
cerca: gauge barra progresso avanzamento percentuale progress bar gaugeUp gaugeDirection frazione caricamento
concetto: gui.progresso
livello: base
vedi: ftxui.slider, ftxui.ricetta-avanzamento, qt.barra-progresso, slint.progress-indicator

Usa `| color(Color::Green)` per colorare il riempimento: la parte vuota resta nel colore di sfondo.

```cpp
#include <ftxui/dom/elements.hpp>
#include <ftxui/screen/screen.hpp>
#include <iostream>
using namespace ftxui;
int main() {
  auto documento = vbox({gauge(0.25f), gauge(0.5f), gauge(1.0f)});
  auto schermo = Screen::Create(Dimension::Fixed(20), Dimension::Fit(documento));
  Render(schermo, documento);
  std::cout << schermo.ToString() << '\n';
}
```

## Grafico a colonne con graph {#graph}
sintassi: graph([](int larghezza, int altezza) { return std::vector<int>{…}; })
cosa: `graph` chiama la tua funzione con la misura disponibile in punti. Lei restituisce un valore da 0 all’altezza per ogni colonna, e il grafico disegna una curva a caratteri braille.
cerca: graph grafico curva colonne serie dati vector int GraphFunction braille andamento sparkline
livello: medio
vedi: ftxui.canvas-punti, ftxui.gauge

La funzione riceve la misura reale: genera tanti valori quanti `larghezza`, così il grafico si adatta se ridimensioni il terminale.

```cpp
#include <ftxui/dom/elements.hpp>
#include <ftxui/screen/screen.hpp>
#include <iostream>
#include <vector>
using namespace ftxui;
int main() {
  auto documento = graph([](int larghezza, int altezza) {
    std::vector<int> valori(larghezza);
    for (int x = 0; x < larghezza; ++x) valori[x] = (x * altezza) / larghezza;
    return valori;
  });
  auto schermo = Screen::Create(Dimension::Fixed(20), Dimension::Fixed(4));
  Render(schermo, documento);
  std::cout << schermo.ToString() << '\n';
}
```

## Disegnare punti e linee con canvas {#canvas-punti}
sintassi: canvas(larghezza, altezza, [](Canvas& c) { c.DrawPointLine(x1, y1, x2, y2); })
cosa: `canvas` offre una griglia di punti: ogni carattere contiene 2×4 punti, resi con i simboli braille. `DrawPointLine`, `DrawPointCircle` e `DrawPoint` disegnano forme.
cerca: canvas Canvas DrawPointLine DrawPointCircle DrawPoint braille punti disegno grafica linee cerchio
concetto: gui.disegno
livello: medio
vedi: ftxui.canvas-blocchi, ftxui.graph

Le misure di `canvas(larghezza, altezza, …)` sono in punti, non in caratteri: un canvas di 40×16 punti occupa 20×4 celle.

```cpp
#include <ftxui/dom/elements.hpp>
#include <ftxui/screen/screen.hpp>
#include <iostream>
using namespace ftxui;
int main() {
  auto documento = canvas(40, 16, [](Canvas& c) {
    c.DrawPointLine(0, 0, 39, 15);
    c.DrawPointCircle(20, 8, 7);
  });
  auto schermo = Screen::Create(Dimension::Fit(documento));
  Render(schermo, documento);
  std::cout << schermo.ToString() << '\n';
}
```

## Disegnare blocchi e testo sul canvas {#canvas-blocchi}
sintassi: c.DrawBlockLine(x1, y1, x2, y2) · c.DrawText(x, y, "testo")
cosa: Oltre ai punti, il canvas disegna con blocchi (2×2 per carattere) e scrive testo in una posizione precisa. Servono per assi ed etichette di un grafico.
cerca: Canvas DrawBlockLine DrawBlock DrawText testo etichette blocchi caratteri grafico assi
concetto: gui.disegno
livello: avanzato
vedi: ftxui.canvas-punti, ftxui.text

Anche per il testo le coordinate sono in punti: `DrawText(4, 8, …)` parte dalla terza colonna di caratteri (4 punti ÷ 2) e dalla terza riga (8 punti ÷ 4).

```cpp
#include <ftxui/dom/elements.hpp>
#include <ftxui/screen/screen.hpp>
#include <iostream>
using namespace ftxui;
int main() {
  auto documento = canvas(40, 16, [](Canvas& c) {
    c.DrawBlockLine(0, 0, 39, 0);
    c.DrawBlockLine(0, 0, 0, 15);
    c.DrawText(4, 8, "Chiamate");
  });
  auto schermo = Screen::Create(Dimension::Fit(documento));
  Render(schermo, documento);
  std::cout << schermo.ToString() << '\n';
}
```
