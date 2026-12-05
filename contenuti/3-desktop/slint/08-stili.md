---
argomento: stili
titolo: Stili, colori e animazioni
intro: Scegliere lo stile dei controlli, usare la palette del tema, colori, sfumature, font e animazioni.
---

## Scegliere lo stile dei controlli {#stile-compilazione}
sintassi: SLINT_STYLE=fluent | material | cupertino | cosmic | qt | native
cosa: I controlli di `std-widgets` hanno più stili grafici. Si sceglie a compilazione con la variabile `SLINT_STYLE` o, con `build.rs`, con `with_style`.
cerca: SLINT_STYLE stile fluent material cupertino cosmic qt native tema controlli aspetto
concetto: gui.stile
livello: base
prova: fermo
vedi: slint.build-rs, slint.palette, qt.stile-fusion

Per la variante chiara o scura aggiungi il suffisso, per esempio `fluent-dark`. In PowerShell la variabile si imposta con `$env:SLINT_STYLE = "material"`.

```bash
SLINT_STYLE=material cargo run
```

## Usare i colori del tema con Palette {#palette}
sintassi: Palette.background · Palette.foreground · Palette.accent-background
cosa: `Palette` espone i colori dello stile attivo: sfondo, testo, accento, bordo. Se li usi al posto di colori fissi, l’interfaccia segue anche il tema chiaro o scuro.
cerca: Palette colori tema background foreground accent-background accent-foreground control-background border
concetto: gui.stile
livello: medio
prova: compila
vedi: slint.ricetta-tema, slint.colori-sfumature, qt.palette

I colori scritti a mano non cambiano con il tema: un testo nero su sfondo scuro diventa illeggibile.

```rust
slint::slint! {
    #[edition = "1.19"]
    import { Palette } from "std-widgets.slint";
    export component Finestra inherits Window {
        background: Palette.background;
        Rectangle {
            background: Palette.accent-background;
            border-color: Palette.border;
            border-width: 1px;
            Text { text: "Accento"; color: Palette.accent-foreground; }
        }
    }
}
fn main() { Finestra::new().unwrap().run().unwrap(); }
```

## Colori, trasparenze e sfumature {#colori-sfumature}
sintassi: #rrggbb · rgb(r, g, b) · colore.brighter(0.2) · @linear-gradient(90deg, c1 0%, c2 100%)
cosa: Un colore si scrive in esadecimale, con `rgb()` o per nome. `brighter`, `darker` e `with-alpha` lo modificano; `@linear-gradient` crea una sfumatura per `background`.
cerca: colore color brighter darker with-alpha rgb linear-gradient radial-gradient trasparenza sfumatura gradient
livello: base
prova: compila
vedi: slint.rectangle, slint.palette

Nella macro `slint!` un colore che comincia con `#0b` (come `#0bf707`) o ha una `e` dopo le cifre (come `#10ea4c`) non passa il lexer di Rust: scrivilo con `rgb()` o usa un file `.slint`.

```rust
slint::slint! {
    #[edition = "1.19"]
    export component Finestra inherits Window {
        Rectangle {
            background: @linear-gradient(90deg, #ff7043 0%, #ffca28 100%);
            border-color: #ff7043.darker(0.3);
            border-width: 2px;
            Text { text: "Sfumatura"; color: white.with-alpha(0.9); }
        }
    }
}
fn main() { Finestra::new().unwrap().run().unwrap(); }
```

## Scegliere carattere, dimensione e peso {#font-testo}
sintassi: font-family · font-size · font-weight · font-italic · letter-spacing
cosa: `Text` e i controlli usano le proprietà `font-*`. Su `Window` `default-font-family` e `default-font-size` valgono per tutti i testi che non li ridefiniscono.
cerca: font carattere family size weight bold grassetto corsivo italic letter-spacing default-font-size tipografia
livello: base
prova: compila
vedi: slint.text, slint.palette

`font-weight` è un numero da 100 a 900: 400 è il normale, 700 il grassetto.

```rust
slint::slint! {
    #[edition = "1.19"]
    export component Finestra inherits Window {
        default-font-size: 16px;
        Text {
            text: "Titolo";
            font-family: "Georgia";
            font-size: 24px;
            font-weight: 700;
            font-italic: true;
            letter-spacing: 1px;
        }
    }
}
fn main() { Finestra::new().unwrap().run().unwrap(); }
```

## Animare il cambio di una proprietà {#animate}
sintassi: animate proprietà { duration: 200ms; easing: ease-out; }
cosa: `animate` fa passare una proprietà dal vecchio al nuovo valore in un tempo dato, qualunque sia la causa del cambio: hover, stato, assegnazione.
cerca: animate animazione transizione duration easing ease-in-out ms hover fluido delay iteration-count
concetto: web.transizione
livello: medio
prova: compila
vedi: slint.stati, slint.touch-area

Più proprietà con la stessa animazione si elencano insieme: `animate width, background { … }`.

```rust
slint::slint! {
    #[edition = "1.19"]
    export component Finestra inherits Window {
        Rectangle {
            width: area.has-hover ? 160px : 100px;
            height: 40px;
            background: area.pressed ? red : blue;
            animate width, background { duration: 200ms; easing: ease-out; }
            area := TouchArea { }
        }
    }
}
fn main() { Finestra::new().unwrap().run().unwrap(); }
```
