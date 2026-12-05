---
argomento: dom
titolo: Elementi del DOM
intro: Gli elementi che compongono un documento: testo, layout, bordi, colori, stili, dimensioni e allineamento.
---

## Mostrare un testo con text {#text}
sintassi: text("…") · vtext("…")
cosa: `text` è l’elemento di base: una riga di testo. `vtext` scrive le lettere una sotto l’altra. Il testo non va a capo da solo: per i paragrafi usa `paragraph`.
cerca: text vtext etichetta label riga testo verticale stringa elemento stampare
concetto: gui.etichetta
livello: base
vedi: ftxui.paragraph, ftxui.vbox, qt.etichetta-testo, slint.text

`text` accetta UTF-8: ogni lettera accentata occupa una cella. In un’app interattiva lo stesso documento esce da un `Renderer`; qui lo disegniamo su uno `Screen` per stamparlo.

```cpp
#include <ftxui/dom/elements.hpp>
#include <ftxui/screen/screen.hpp>
#include <iostream>
using namespace ftxui;
int main() {
  auto documento = hbox({text("Nome: "), text("Anna Bianchi  "), vtext("ok")});
  auto schermo = Screen::Create(Dimension::Fit(documento));
  Render(schermo, documento);
  std::cout << schermo.ToString() << '\n';
}
```

## Impilare in colonna con vbox {#vbox}
sintassi: vbox({elemento, elemento, …})
cosa: `vbox` dispone gli elementi dall’alto in basso. La larghezza è quella del figlio più largo; l’altezza è la somma delle altezze.
cerca: vbox verticale colonna impilare layout elementi lista righe
concetto: gui.layout-colonna
livello: base
vedi: ftxui.hbox, ftxui.gridbox, qt.layout-colonna, slint.vertical-layout

Si può anche passare gli elementi senza graffe: `vbox(a, b, c)`.

```cpp
#include <ftxui/dom/elements.hpp>
#include <ftxui/screen/screen.hpp>
#include <iostream>
using namespace ftxui;
int main() {
  auto documento = vbox({text("Anna Bianchi"), text("Marco Conti"), text("Giulia Amato")});
  auto schermo = Screen::Create(Dimension::Fit(documento));
  Render(schermo, documento);
  std::cout << schermo.ToString() << '\n';
}
```

## Affiancare in riga con hbox {#hbox}
sintassi: hbox({elemento, elemento, …})
cosa: `hbox` dispone gli elementi da sinistra a destra. L’altezza è quella del figlio più alto; con `separator()` fra i figli ottieni una linea verticale.
cerca: hbox orizzontale riga affiancare layout colonne separatore verticale
concetto: gui.layout-riga
livello: base
vedi: ftxui.vbox, ftxui.separator, qt.layout-riga, slint.horizontal-layout

Un `separator()` dentro `hbox` è verticale, dentro `vbox` è orizzontale: si adatta al contenitore.

```cpp
#include <ftxui/dom/elements.hpp>
#include <ftxui/screen/screen.hpp>
#include <iostream>
using namespace ftxui;
int main() {
  auto documento = hbox({text("Anna"), separator(), text("Roma"), separator(), text("1990")});
  auto schermo = Screen::Create(Dimension::Fit(documento));
  Render(schermo, documento);
  std::cout << schermo.ToString() << '\n';
}
```

## Disegnare un bordo con border {#border}
sintassi: elemento | border · borderLight · borderDouble · borderHeavy · borderDashed
cosa: `border` circonda un elemento con una cornice ad angoli arrotondati. Le varianti cambiano il tratto e `borderStyled(stile, colore)` sceglie anche il colore.
cerca: border cornice bordo rounded light double heavy dashed borderStyled riquadro linea
livello: base
vedi: ftxui.window, ftxui.colori

Il bordo occupa una cella per lato: un testo di 4 lettere diventa un riquadro di 6 colonne per 3 righe.

```cpp
#include <ftxui/dom/elements.hpp>
#include <ftxui/screen/screen.hpp>
#include <iostream>
using namespace ftxui;
int main() {
  auto documento = hbox({text("A") | border, text("B") | borderLight, text("C") | borderDouble,
                         text("D") | borderHeavy, text("E") | borderDashed});
  auto schermo = Screen::Create(Dimension::Fit(documento));
  Render(schermo, documento);
  std::cout << schermo.ToString() << '\n';
}
```

## Tracciare linee di separazione {#separator}
sintassi: separator() · separatorDouble() · separatorHeavy() · separatorDashed() · separatorLight()
cosa: Il separatore è una linea che occupa tutta la larghezza (in `vbox`) o l’altezza (in `hbox`). Le varianti cambiano il tratto.
cerca: separator separatorDouble separatorHeavy separatorDashed linea divisore tratteggiata doppia
livello: base
vedi: ftxui.vbox, ftxui.hbox

`separatorCharacter("*")` usa un carattere a scelta come linea.

```cpp
#include <ftxui/dom/elements.hpp>
#include <ftxui/screen/screen.hpp>
#include <iostream>
using namespace ftxui;
int main() {
  auto documento = vbox({text("Sopra"), separator(), text("Mezzo"), separatorDouble(),
                         text("Sotto"), separatorDashed(), text("Fine")});
  auto schermo = Screen::Create(Dimension::Fixed(12), Dimension::Fit(documento));
  Render(schermo, documento);
  std::cout << schermo.ToString() << '\n';
}
```

## Cornice con titolo (window) {#window}
sintassi: window(titolo, contenuto, stile)
cosa: `window` disegna una cornice con un titolo nel lato superiore. Il titolo è un elemento, quindi può avere colore e stile; il terzo argomento sceglie il bordo.
cerca: window finestra titolo cornice riquadro con titolo pannello DOUBLE ROUNDED LIGHT
livello: base
vedi: ftxui.border, ftxui.ricetta-riquadro

Il titolo è sul bordo, non dentro: scrivi spazi intorno al testo per staccarlo dalla linea.

```cpp
#include <ftxui/dom/elements.hpp>
#include <ftxui/screen/screen.hpp>
#include <iostream>
using namespace ftxui;
int main() {
  auto documento = window(text(" Gruppo ") | bold, text("Famiglia"), DOUBLE);
  auto schermo = Screen::Create(Dimension::Fixed(20), Dimension::Fit(documento));
  Render(schermo, documento);
  std::cout << schermo.ToString() << '\n';
}
```

## Colorare testo e sfondo {#colori}
sintassi: elemento | color(Color::Red) | bgcolor(Color::Black)
cosa: `color` cambia il colore del testo, `bgcolor` quello dello sfondo. I colori sono quelli a 16 e 256 tinte, `Color::RGB(r, g, b)` o `Color::HSV(h, s, v)`.
cerca: color bgcolor colore sfondo Color::RGB Color::HSV rosso verde palette foreground background
livello: base
vedi: ftxui.stili-testo, ftxui.border

In un terminale `ToString()` e `Print()` includono i codici ANSI dei colori; l’uscita del libro li toglie, quindi qui si controlla la cella con `PixelAt`.

```cpp
#include <ftxui/dom/elements.hpp>
#include <ftxui/screen/screen.hpp>
#include <iostream>
using namespace ftxui;
int main() {
  auto documento = text("Errore") | color(Color::Red) | bgcolor(Color::RGB(30, 30, 30));
  auto schermo = Screen::Create(Dimension::Fit(documento));
  Render(schermo, documento);
  std::cout << schermo.ToString() << '\n';
  std::cout << std::boolalpha << (schermo.PixelAt(0, 0).foreground_color == Color::Red) << '\n';
}
```

## Grassetto, corsivo, sottolineato e altri stili {#stili-testo}
sintassi: elemento | bold | dim | italic | underlined | inverted | strikethrough
cosa: Gli stili sono decoratori che si concatenano con `|`. `inverted` scambia testo e sfondo, utile per evidenziare la voce selezionata.
cerca: bold dim italic underlined inverted strikethrough grassetto corsivo sottolineato barrato
livello: base
vedi: ftxui.colori, ftxui.text

Non tutti i terminali mostrano `italic` o `blink`: il grassetto e il sottolineato sono i più sicuri.

```cpp
#include <ftxui/dom/elements.hpp>
#include <ftxui/screen/screen.hpp>
#include <iostream>
using namespace ftxui;
int main() {
  auto documento = text("Titolo") | bold | underlined;
  auto schermo = Screen::Create(Dimension::Fit(documento));
  Render(schermo, documento);
  const auto& cella = schermo.PixelAt(0, 0);
  std::cout << schermo.ToString() << '\n';
  std::cout << std::boolalpha << cella.bold << ' ' << cella.underlined << ' ' << cella.italic << '\n';
}
```

## Distribuire lo spazio con flex e filler {#flex}
sintassi: elemento | flex · filler() · flex_grow · flex_shrink
cosa: `flex` fa espandere un elemento nello spazio libero del contenitore; `filler()` è uno spazio vuoto espandibile. Più elementi flessibili si dividono lo spazio.
cerca: flex filler flex_grow flex_shrink spazio libero espandere allineare destra sinistra spaziatura
concetto: gui.layout-stretch
livello: base
vedi: ftxui.size, ftxui.center

Dentro un `hbox`, `text("Sinistra"), filler(), text("Destra")` spinge i due testi ai lati opposti.

```cpp
#include <ftxui/dom/elements.hpp>
#include <ftxui/screen/screen.hpp>
#include <iostream>
using namespace ftxui;
int main() {
  auto documento = hbox({text("Sinistra"), filler(), text("Destra")}) | border;
  auto schermo = Screen::Create(Dimension::Fixed(30), Dimension::Fit(documento));
  Render(schermo, documento);
  std::cout << schermo.ToString() << '\n';
}
```

## Fissare larghezza e altezza con size {#size}
sintassi: elemento | size(WIDTH | HEIGHT, EQUAL | LESS_THAN | GREATER_THAN, valore)
cosa: `size` impone una misura a un elemento: larghezza o altezza uguale, minima o massima. Serve per colonne di larghezza fissa.
cerca: size WIDTH HEIGHT EQUAL LESS_THAN GREATER_THAN larghezza altezza dimensione fissa colonna
livello: base
vedi: ftxui.flex, ftxui.center

Una dimensione fissa più grande dello spazio disponibile viene ridotta: lo schermo ha sempre l’ultima parola.

```cpp
#include <ftxui/dom/elements.hpp>
#include <ftxui/screen/screen.hpp>
#include <iostream>
using namespace ftxui;
int main() {
  auto documento = text("Anna") | size(WIDTH, EQUAL, 12) | size(HEIGHT, EQUAL, 3) | border;
  auto schermo = Screen::Create(Dimension::Fit(documento));
  Render(schermo, documento);
  std::cout << schermo.ToString() << '\n';
}
```

## Centrare un elemento con center {#center}
sintassi: elemento | center · hcenter · vcenter · align_right
cosa: `center` centra l’elemento nello spazio disponibile in orizzontale e verticale; `hcenter` e `vcenter` solo su un asse; `align_right` lo spinge a destra.
cerca: center hcenter vcenter align_right centrare allineare centro destra allineamento
concetto: web.centra-elemento
livello: base
vedi: ftxui.flex, ftxui.size, slint.centra-elemento

Il centro dipende dallo spazio che il genitore dà: dentro un contenitore stretto non c’è niente da centrare.

```cpp
#include <ftxui/dom/elements.hpp>
#include <ftxui/screen/screen.hpp>
#include <iostream>
using namespace ftxui;
int main() {
  auto documento = text("Ciao") | center | border;
  auto schermo = Screen::Create(Dimension::Fixed(20), Dimension::Fixed(5));
  Render(schermo, documento);
  std::cout << schermo.ToString() << '\n';
}
```

## Testo che va a capo con paragraph {#paragraph}
sintassi: paragraph("…") · paragraphAlignLeft · paragraphAlignRight · paragraphAlignCenter · paragraphAlignJustify
cosa: `paragraph` divide un testo lungo in righe adatte alla larghezza disponibile, andando a capo fra le parole. Le varianti scelgono l’allineamento.
cerca: paragraph a capo wrap testo lungo giustificato allineamento paragrafo parole larghezza
livello: base
vedi: ftxui.text, ftxui.size

Per misurare l’altezza con `Dimension::Fit` limita prima la larghezza con `size`: senza limite il testo starebbe su una riga sola.

```cpp
#include <ftxui/dom/elements.hpp>
#include <ftxui/screen/screen.hpp>
#include <iostream>
using namespace ftxui;
int main() {
  auto documento = paragraph("Anna Bianchi vive a Roma e lavora nel gruppo Famiglia.") |
                   size(WIDTH, EQUAL, 24);
  auto schermo = Screen::Create(Dimension::Fit(documento));
  Render(schermo, documento);
  std::cout << schermo.ToString() << '\n';
}
```

## Disporre in griglia con gridbox {#gridbox}
sintassi: gridbox({{elemento, elemento}, {elemento, elemento}})
cosa: `gridbox` riceve un elenco di righe, ognuna un elenco di elementi: le colonne prendono la larghezza della cella più larga, così tutto resta incolonnato.
cerca: gridbox griglia tabella colonne righe allineare celle layout etichette valori
concetto: gui.layout-griglia
livello: medio
vedi: ftxui.table, ftxui.vbox, qt.layout-griglia, slint.grid-layout

Per una tabella con bordi e stili usa invece `Table`: `gridbox` disegna solo le celle.

```cpp
#include <ftxui/dom/elements.hpp>
#include <ftxui/screen/screen.hpp>
#include <iostream>
using namespace ftxui;
int main() {
  auto documento = gridbox({
      {text("Nome: "), text("Anna Bianchi")},
      {text("Città: "), text("Roma")},
      {text("Telefono: "), text("333 000 0101")},
  });
  auto schermo = Screen::Create(Dimension::Fit(documento));
  Render(schermo, documento);
  std::cout << schermo.ToString() << '\n';
}
```
