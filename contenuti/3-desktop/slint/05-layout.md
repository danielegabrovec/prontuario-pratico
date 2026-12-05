---
argomento: layout
titolo: Layout e dimensioni
intro: Disporre i controlli in colonna, riga e griglia, regolare spazi, allineamento e dimensioni.
---

## Disporre in colonna con VerticalLayout {#vertical-layout}
sintassi: VerticalLayout { spacing: 8px; padding: 12px; … }
cosa: `VerticalLayout` impila i figli dall’alto in basso e li allarga alla larghezza disponibile. `spacing` è lo spazio fra i figli, `padding` il margine interno.
cerca: VerticalLayout VerticalBox colonna verticale impilare spacing padding disporre layout
concetto: gui.layout-colonna
livello: base
prova: compila
vedi: slint.horizontal-layout, slint.alignment, qt.layout-colonna, ftxui.vbox

I figli senza altezza propria si dividono lo spazio; quelli con `height` fissa la tengono. `VerticalBox` di `std-widgets.slint` è lo stesso layout con margini e spazi presi dallo stile.

```rust
slint::slint! {
    #[edition = "1.19"]
    import { Button, LineEdit } from "std-widgets.slint";
    export component Finestra inherits Window {
        VerticalLayout {
            spacing: 8px;
            padding: 12px;
            Text { text: "Nome"; }
            LineEdit { }
            Button { text: "Salva"; }
        }
    }
}
fn main() { Finestra::new().unwrap().run().unwrap(); }
```

## Disporre in riga con HorizontalLayout {#horizontal-layout}
sintassi: HorizontalLayout { spacing: 8px; … }
cosa: `HorizontalLayout` allinea i figli da sinistra a destra e li porta alla stessa altezza. Con `horizontal-stretch` decidi quale figlio prende lo spazio in più.
cerca: HorizontalLayout HorizontalBox riga orizzontale affiancare pulsanti toolbar barra spacing layout
concetto: gui.layout-riga
livello: base
prova: compila
vedi: slint.vertical-layout, slint.dimensioni-stretch, qt.layout-riga, ftxui.hbox

Annidando riga dentro colonna si ottengono quasi tutte le finestre di un’applicazione.

```rust
slint::slint! {
    #[edition = "1.19"]
    import { Button, LineEdit } from "std-widgets.slint";
    export component Finestra inherits Window {
        HorizontalLayout {
            spacing: 8px;
            padding: 8px;
            LineEdit { placeholder-text: "Cerca"; horizontal-stretch: 1; }
            Button { text: "Vai"; }
        }
    }
}
fn main() { Finestra::new().unwrap().run().unwrap(); }
```

## Disporre in griglia con GridLayout {#grid-layout}
sintassi: GridLayout { Row { … } Row { … } }
cosa: `GridLayout` allinea gli elementi in righe e colonne. Ogni `Row` è una riga; `colspan` e `rowspan` fanno occupare più celle; `row` e `col` fissano la posizione.
cerca: GridLayout GridBox griglia Row colspan rowspan col modulo etichetta campo tabella layout
concetto: gui.layout-griglia
livello: base
prova: compila
vedi: slint.vertical-layout, slint.dimensioni-stretch, qt.layout-griglia, ftxui.gridbox

Le colonne prendono la larghezza dell’elemento più largo: etichette e campi risultano incolonnati senza calcoli.

```rust
slint::slint! {
    #[edition = "1.19"]
    import { Button, LineEdit } from "std-widgets.slint";
    export component Finestra inherits Window {
        GridLayout {
            spacing: 8px;
            Row { Text { text: "Nome"; } LineEdit { } }
            Row { Text { text: "Email"; } LineEdit { } }
            Row { Button { text: "Salva"; colspan: 2; } }
        }
    }
}
fn main() { Finestra::new().unwrap().run().unwrap(); }
```

## Allineare i figli di un layout {#alignment}
sintassi: alignment: start | center | end | stretch | space-between | space-around | space-evenly
cosa: Se i figli occupano meno dello spazio, `alignment` decide dove stanno: a un’estremità, al centro o distanziati. Il valore predefinito è `stretch`: li allarga.
cerca: alignment allineamento start center end space-between space-around stretch distribuire layout
livello: base
prova: compila
vedi: slint.centra-elemento, slint.horizontal-layout

`alignment` riguarda l’asse del layout (verticale in `VerticalLayout`); l’altro asse si regola sul singolo figlio.

```rust
slint::slint! {
    #[edition = "1.19"]
    import { Button } from "std-widgets.slint";
    export component Finestra inherits Window {
        HorizontalLayout {
            alignment: space-between;
            padding: 8px;
            Button { text: "Indietro"; }
            Button { text: "Avanti"; }
        }
    }
}
fn main() { Finestra::new().unwrap().run().unwrap(); }
```

## Centrare un elemento nella finestra {#centra-elemento}
sintassi: alignment: center;  oppure  x: (parent.width - self.width) / 2;
cosa: Per centrare un elemento in un layout usa `alignment: center` su entrambi gli assi; fuori da un layout calcola `x` e `y` dalle dimensioni del genitore.
cerca: centrare centro orizzontale verticale center parent.width self.width middle posizione
concetto: web.centra-elemento
livello: base
prova: compila
vedi: slint.alignment, slint.rectangle

Dentro un layout `x` e `y` dei figli vengono ignorati: ci pensa il layout.

```rust
slint::slint! {
    #[edition = "1.19"]
    export component Finestra inherits Window {
        VerticalLayout {
            alignment: center;
            HorizontalLayout {
                alignment: center;
                Text { text: "Al centro"; font-size: 24px; }
            }
        }
    }
}
fn main() { Finestra::new().unwrap().run().unwrap(); }
```

## Dimensioni preferite, minime e proporzioni {#dimensioni-stretch}
sintassi: preferred-width · min-width · max-width · horizontal-stretch · vertical-stretch
cosa: Nei layout `width` e `height` fissano la misura di un figlio; per lasciarlo flessibile usa `min-` e `max-` (limiti), `preferred-` (misura di partenza) e `stretch` (quota di spazio in più).
cerca: min-width max-width preferred-width stretch proporzione ridimensiona colonne uguali larghezza flessibile
concetto: gui.layout-stretch
livello: medio
prova: compila
vedi: slint.horizontal-layout, slint.alignment, ftxui.flex

Due figli con lo stesso `horizontal-stretch` ottengono colonne della stessa larghezza.

```rust
slint::slint! {
    #[edition = "1.19"]
    export component Finestra inherits Window {
        preferred-width: 360px;
        HorizontalLayout {
            Rectangle { background: #ef9a9a; horizontal-stretch: 1; }
            Rectangle { background: #90caf9; horizontal-stretch: 2; }
            Rectangle { background: #a5d6a7; width: 60px; }
        }
    }
}
fn main() { Finestra::new().unwrap().run().unwrap(); }
```
