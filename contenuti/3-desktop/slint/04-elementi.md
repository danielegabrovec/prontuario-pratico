---
argomento: elementi
titolo: Elementi e controlli standard
intro: Gli elementi di base (Text, Rectangle, Image, TouchArea) e i controlli di std-widgets: pulsanti, campi, liste, tabelle, schede, popup.
---

## Mostrare un testo con Text {#text}
sintassi: Text { text: "…"; font-size: 16px; color: …; }
cosa: `Text` disegna una o più righe. `wrap` manda a capo, `overflow: elide` tronca con i puntini e `horizontal-alignment` allinea.
cerca: Text etichetta label font-size font-weight color wrap elide allineamento testo
concetto: gui.etichetta
livello: base
prova: compila
vedi: slint.font-testo, slint.rectangle, qt.etichetta-testo

Senza larghezza esplicita `Text` prende quella necessaria; dentro un layout si adatta allo spazio che riceve.

```rust
slint::slint! {
    #[edition = "1.19"]
    export component Finestra inherits Window {
        Text {
            text: "Rubrica di Anna Bianchi e dei suoi amici più cari";
            font-size: 20px;
            font-weight: 700;
            color: #1565c0;
            horizontal-alignment: center;
            wrap: word-wrap;
        }
    }
}
fn main() { Finestra::new().unwrap().run().unwrap(); }
```

## Disegnare un riquadro con Rectangle {#rectangle}
sintassi: Rectangle { background: …; border-radius: …; border-width: …; }
cosa: `Rectangle` è il mattone grafico: sfondo, bordo, angoli arrotondati e ombra. Gli elementi al suo interno vi si appoggiano e `clip: true` li ritaglia.
cerca: Rectangle riquadro sfondo background bordo border-radius arrotondato clip ombra drop-shadow
concetto: gui.disegno
livello: base
prova: compila
vedi: slint.touch-area, slint.colori-sfumature

Un `Rectangle` senza `width` e `height` riempie lo spazio del genitore; se contiene un layout prende la misura che quel layout richiede.

```rust
slint::slint! {
    #[edition = "1.19"]
    export component Finestra inherits Window {
        Rectangle {
            width: 160px;
            height: 80px;
            background: #fff3e0;
            border-width: 2px;
            border-color: #ef6c00;
            border-radius: 12px;
            Text { text: "Scheda"; }
        }
    }
}
fn main() { Finestra::new().unwrap().run().unwrap(); }
```

## Mostrare un’immagine con Image {#image}
sintassi: Image { source: @image-url("file"); image-fit: contain; }
cosa: `@image-url` incorpora l’immagine nel programma a compilazione; il percorso è relativo al file che contiene la macro. `image-fit` dice come adattarla al riquadro.
cerca: Image immagine @image-url png svg source image-fit contain cover colorize icona
concetto: gui.immagine
livello: base
prova: compila
vedi: slint.rectangle, slint.colori-sfumature, qt.etichetta-immagine

Questo esempio usa un SVG inline come URI `data:`, così non serve nessun file: con un file scrivi `@image-url("icona.png")`.

```rust
slint::slint! {
    #[edition = "1.19"]
    export component Finestra inherits Window {
        Image {
            source: @image-url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16'><circle cx='8' cy='8' r='7' fill='orange'/></svg>");
            width: 64px;
            height: 64px;
            image-fit: contain;
        }
    }
}
fn main() { Finestra::new().unwrap().run().unwrap(); }
```

## Rendere cliccabile un’area con TouchArea {#touch-area}
sintassi: TouchArea { clicked => { … } }
cosa: `TouchArea` è invisibile e cattura il mouse e il tocco sull’elemento in cui sta. Espone `clicked`, `pressed`, `has-hover`, `mouse-x`, `mouse-y` e `mouse-cursor`.
cerca: TouchArea clic mouse hover pressed has-hover cursore pointer tocco area cliccabile
concetto: gui.clic
livello: base
prova: compila
vedi: slint.stati, slint.button

Metti `TouchArea` come ultimo figlio: un altro elemento interattivo dichiarato dopo (un `Button`, un’altra `TouchArea`) sta sopra e riceve il clic al suo posto.

```rust
slint::slint! {
    #[edition = "1.19"]
    export component Finestra inherits Window {
        in-out property <int> conta;
        Rectangle {
            background: area.has-hover ? #90caf9 : #e3f2fd;
            Text { text: "Clic: " + root.conta; }
            area := TouchArea { mouse-cursor: pointer; clicked => { root.conta += 1; } }
        }
    }
}
fn main() { Finestra::new().unwrap().run().unwrap(); }
```

## Pulsante con Button {#button}
sintassi: Button { text: "…"; primary: true; enabled: …; clicked => { … } }
cosa: Il pulsante standard dello stile attivo. `primary` lo evidenzia come azione principale, `enabled: false` lo disattiva e `icon` aggiunge un’icona.
cerca: Button pulsante bottone clicked primary enabled disabilitato std-widgets Unknown element
concetto: gui.pulsante
livello: base
prova: compila
vedi: slint.touch-area, slint.callback-nel-slint, qt.pulsante-crea

`clicked` non riceve parametri: per sapere quale pulsante è stato premuto usa un callback diverso per ognuno. Senza `import { Button } from "std-widgets.slint"` il compilatore risponde «Unknown element».

```rust
slint::slint! {
    #[edition = "1.19"]
    import { Button } from "std-widgets.slint";
    export component Finestra inherits Window {
        in-out property <int> conta;
        VerticalLayout {
            Text { text: "Premuto " + root.conta + " volte"; }
            Button { text: "Premi"; primary: true; clicked => { root.conta += 1; } }
            Button { text: "Disattivato"; enabled: false; }
        }
    }
}
fn main() { Finestra::new().unwrap().run().unwrap(); }
```

## Campo di testo su una riga con LineEdit {#line-edit}
sintassi: LineEdit { text <=> proprietà; placeholder-text: "…"; }
cosa: `LineEdit` è il campo di testo a riga singola: `edited` scatta a ogni modifica, `accepted` quando premi Invio; `input-type: password` nasconde i caratteri.
cerca: LineEdit campo testo input placeholder password edited accepted invio input-type
concetto: gui.campo-testo
livello: base
prova: compila
vedi: slint.collegamento-due-vie, slint.text-edit, qt.campo-testo

Con `text <=> …` il campo e la proprietà restano uguali; senza collegamento il testo si legge solo da `edited(testo)`.

```rust
slint::slint! {
    #[edition = "1.19"]
    import { LineEdit } from "std-widgets.slint";
    export component Finestra inherits Window {
        in-out property <string> nome;
        VerticalLayout {
            LineEdit { text <=> root.nome; placeholder-text: "Nome"; accepted(testo) => { debug(testo); } }
            LineEdit { placeholder-text: "Password"; input-type: password; }
        }
    }
}
fn main() { Finestra::new().unwrap().run().unwrap(); }
```

## Area di testo su più righe con TextEdit {#text-edit}
sintassi: TextEdit { text <=> proprietà; wrap: word-wrap; }
cosa: `TextEdit` è l’editor a più righe con barre di scorrimento. Il testo si legge e si scrive con `text`; `read-only: true` lo rende di sola lettura.
cerca: TextEdit area testo multiriga textarea note editor wrap read-only scorrimento
concetto: gui.area-testo
livello: base
prova: compila
vedi: slint.line-edit, qt.area-testo

Per contare righe o parole lavora sul testo in Rust: nel `.slint` le stringhe hanno poche funzioni (`is-empty`, `character-count`, `to-lowercase`, `to-uppercase`).

```rust
slint::slint! {
    #[edition = "1.19"]
    import { TextEdit } from "std-widgets.slint";
    export component Finestra inherits Window {
        in-out property <string> note: "Prima riga\nSeconda riga";
        TextEdit {
            text <=> root.note;
            wrap: word-wrap;
            font-size: 14px;
        }
    }
}
fn main() { Finestra::new().unwrap().run().unwrap(); }
```

## Casella di spunta con CheckBox {#check-box}
sintassi: CheckBox { text: "…"; checked <=> proprietà; toggled => { … } }
cosa: `checked` è lo stato (vero o falso); `toggled` scatta quando l’utente cambia la casella. Con `checked <=> …` lo stato resta in una proprietà.
cerca: CheckBox casella spunta checkbox checked toggled flag opzione booleano
concetto: gui.casella-spunta
livello: base
prova: compila
vedi: slint.collegamento-due-vie, slint.combo-box, qt.casella-spunta

Cambiare `checked` dal codice non fa scattare `toggled`: il callback parte solo dall’azione dell’utente.

```rust
slint::slint! {
    #[edition = "1.19"]
    import { CheckBox } from "std-widgets.slint";
    export component Finestra inherits Window {
        in-out property <bool> preferito;
        VerticalLayout {
            CheckBox { text: "Contatto preferito"; checked <=> root.preferito; }
            Text { text: root.preferito ? "Preferito" : "Normale"; }
        }
    }
}
fn main() { Finestra::new().unwrap().run().unwrap(); }
```

## Menu a tendina con ComboBox {#combo-box}
sintassi: ComboBox { model: ["…", "…"]; current-index <=> proprietà; selected(valore) => { … } }
cosa: `ComboBox` mostra un elenco di stringhe in un menu a tendina. `current-value` è il testo scelto, `current-index` la posizione; `selected` scatta alla scelta.
cerca: ComboBox menu tendina dropdown select model current-index current-value selected scelta
concetto: gui.menu-tendina
livello: base
prova: compila
vedi: slint.modello-vec, slint.collegamento-due-vie, qt.menu-tendina

Il modello può essere un array scritto nel `.slint` o una proprietà `[string]` riempita dal Rust.

```rust
slint::slint! {
    #[edition = "1.19"]
    import { ComboBox } from "std-widgets.slint";
    export component Finestra inherits Window {
        in-out property <string> gruppo: "Famiglia";
        VerticalLayout {
            ComboBox {
                model: ["Famiglia", "Amici", "Lavoro"];
                selected(valore) => { root.gruppo = valore; }
            }
            Text { text: "Gruppo: " + root.gruppo; }
        }
    }
}
fn main() { Finestra::new().unwrap().run().unwrap(); }
```

## Scelta esclusiva con RadioGroup {#radio-group}
sintassi: RadioGroup { RadioButton { text: "…"; } … selected(valore) => { … } }
cosa: `RadioGroup` raccoglie più `RadioButton`: solo uno alla volta è scelto. `current-value` è il testo scelto, `current-index` la posizione, `selected` scatta alla scelta.
cerca: RadioGroup RadioButton radio scelta singola esclusiva opzioni selected current-value gruppo
concetto: gui.scelta-singola
livello: base
prova: compila
vedi: slint.combo-box, slint.check-box, qt.scelta-singola

Con molte opzioni o poco spazio un `ComboBox` occupa meno; i radio mostrano tutte le scelte insieme.

```rust
slint::slint! {
    #[edition = "1.19"]
    import { RadioGroup } from "std-widgets.slint";
    export component Finestra inherits Window {
        in-out property <string> scelta;
        RadioGroup {
            title: "Tipo di telefono";
            RadioButton { text: "Casa"; }
            RadioButton { text: "Cellulare"; }
            selected(valore) => { root.scelta = valore; }
        }
    }
}
fn main() { Finestra::new().unwrap().run().unwrap(); }
```

## Cursore con Slider {#slider}
sintassi: Slider { minimum: 0; maximum: 100; value <=> proprietà; }
cosa: `Slider` sceglie un numero tra `minimum` e `maximum` trascinando; `value` è un `float` e `changed(valore)` scatta a ogni variazione.
cerca: Slider cursore barra valore minimum maximum changed volume luminosità range float
concetto: gui.cursore
livello: base
prova: compila
vedi: slint.spin-box, slint.progress-indicator, qt.cursore

`value` è sempre `float`: usa `Math.round(valore)` per mostrarlo come intero.

```rust
slint::slint! {
    #[edition = "1.19"]
    import { Slider } from "std-widgets.slint";
    export component Finestra inherits Window {
        in-out property <float> volume: 40;
        VerticalLayout {
            Slider { minimum: 0; maximum: 100; value <=> root.volume; }
            Text { text: "Volume " + Math.round(root.volume); }
        }
    }
}
fn main() { Finestra::new().unwrap().run().unwrap(); }
```

## Selettore numerico con SpinBox {#spin-box}
sintassi: SpinBox { minimum: 0; maximum: 10; value <=> proprietà; }
cosa: `SpinBox` è un campo numerico intero con frecce su e giù e tastiera. `value` è un `int`; `edited(valore)` scatta quando cambia per azione dell’utente.
cerca: SpinBox numero intero contatore frecce minimum maximum step-size quantità selettore
concetto: gui.selettore-numero
livello: base
prova: compila
vedi: slint.slider, qt.selettore-numero

Le frecce si fermano a `minimum` e `maximum`; un numero digitato fuori da quei limiti viene ignorato. Con `step-size` cambi il passo delle frecce.

```rust
slint::slint! {
    #[edition = "1.19"]
    import { SpinBox } from "std-widgets.slint";
    export component Finestra inherits Window {
        in-out property <int> quantita: 1;
        VerticalLayout {
            SpinBox { minimum: 1; maximum: 20; value <=> root.quantita; }
            Text { text: "Totale: " + root.quantita * 3 + " EUR"; }
        }
    }
}
fn main() { Finestra::new().unwrap().run().unwrap(); }
```

## Barra di avanzamento con ProgressIndicator {#progress-indicator}
sintassi: ProgressIndicator { progress: 0.0 … 1.0; indeterminate: false; }
cosa: `progress` va da 0 a 1; con `indeterminate: true` la barra mostra un’animazione senza percentuale, utile quando non sai quanto dura il lavoro.
cerca: ProgressIndicator progresso barra avanzamento caricamento indeterminate percentuale progress
concetto: gui.progresso
livello: base
prova: compila
vedi: slint.ricetta-avanzamento, slint.slider, qt.barra-progresso

Il valore è una frazione, non una percentuale: 0.25 è il 25 per cento.

```rust
slint::slint! {
    #[edition = "1.19"]
    import { ProgressIndicator } from "std-widgets.slint";
    export component Finestra inherits Window {
        in property <float> avanzamento: 0.25;
        VerticalLayout {
            ProgressIndicator { progress: root.avanzamento; }
            ProgressIndicator { indeterminate: true; }
        }
    }
}
fn main() { Finestra::new().unwrap().run().unwrap(); }
```

## Elenco scorrevole con ListView {#list-view}
sintassi: ListView { for riga in modello : Elemento { … } }
cosa: `ListView` mostra un `for` con barra di scorrimento e disegna solo le righe visibili: regge elenchi lunghi. Le righe devono avere un’altezza.
cerca: ListView elenco lista scorrimento scroll virtualizzata righe for modello StandardListView
concetto: gui.elenco
livello: base
prova: compila
vedi: slint.ciclo-for, slint.modello-vec, qt.modello-lista-testi

Dentro `ListView` usa `for`, non un layout: il layout creerebbe tutte le righe insieme.

```rust
slint::slint! {
    #[edition = "1.19"]
    import { ListView } from "std-widgets.slint";
    export component Finestra inherits Window {
        in property <[string]> nomi: ["Anna", "Marco", "Giulia", "Luca"];
        ListView {
            for nome in root.nomi : Rectangle {
                height: 30px;
                Text { x: 8px; text: nome; }
            }
        }
    }
}
fn main() { Finestra::new().unwrap().run().unwrap(); }
```

## Tabella con StandardTableView {#standard-table-view}
sintassi: StandardTableView { columns: […]; rows: […]; }
cosa: `columns` elenca le intestazioni; `rows` è un array di righe di celle `{ text: "…" }`. `current-row` è la riga scelta; `sort-ascending` e `sort-descending` scattano al clic sull’intestazione.
cerca: StandardTableView tabella table columns rows celle righe colonne griglia dati
concetto: gui.tabella
livello: medio
prova: compila
vedi: slint.modello-vec, slint.list-view, qt.tabella-vista

Le righe sono un modello `[[StandardListViewItem]]`: dal Rust si riempie con `VecModel` di `ModelRc`. L’ordinamento lo fai tu: i due callback avvisano soltanto, non riordinano le righe.

```rust
slint::slint! {
    #[edition = "1.19"]
    import { StandardTableView } from "std-widgets.slint";
    export component Finestra inherits Window {
        StandardTableView {
            columns: [{ title: "Nome" }, { title: "Città" }];
            rows: [
                [{ text: "Anna Bianchi" }, { text: "Roma" }],
                [{ text: "Marco Conti" }, { text: "Milano" }],
            ];
        }
    }
}
fn main() { Finestra::new().unwrap().run().unwrap(); }
```

## Organizzare in schede con TabWidget {#tab-widget}
sintassi: TabWidget { Tab { title: "…"; … } }
cosa: `TabWidget` mostra una scheda alla volta; ogni `Tab` ha un titolo e un contenuto. `current-index` dice quale è aperta.
cerca: TabWidget Tab schede tab pagine scheda current-index navigazione pannelli
concetto: gui.schede
livello: base
prova: compila
vedi: slint.vertical-layout, qt.schede

Le schede si scrivono a mano: `if` e `for` fra i `Tab` non sono ammessi. Per aprire una scheda dal codice imposta `current-index`.

```rust
slint::slint! {
    #[edition = "1.19"]
    import { TabWidget } from "std-widgets.slint";
    export component Finestra inherits Window {
        TabWidget {
            Tab { title: "Contatti"; Text { text: "Elenco dei contatti"; } }
            Tab { title: "Gruppi"; Text { text: "Famiglia, Amici, Lavoro"; } }
        }
    }
}
fn main() { Finestra::new().unwrap().run().unwrap(); }
```

## Riquadro che si apre sopra con PopupWindow {#popup-window}
sintassi: nome := PopupWindow { … }  →  nome.show() · nome.close()
cosa: `PopupWindow` è un riquadro che galleggia sopra la finestra: lo apri con `show()` e si chiude da solo con un clic o con Esc. Serve per menu, suggerimenti e conferme.
cerca: PopupWindow popup menu contestuale tooltip show close riquadro sopra dialogo leggero
concetto: web.portale
livello: medio
vedi: slint.ricetta-conferma, slint.mostra-nascondi
prova: compila

Le coordinate `x` e `y` del popup sono relative al suo elemento genitore, non alla finestra. Con `close-policy` scegli se chiuderlo a ogni clic (predefinito), solo fuori (`close-on-click-outside`) o mai (`no-auto-close`).

```rust
slint::slint! {
    #[edition = "1.19"]
    import { Button } from "std-widgets.slint";
    export component Finestra inherits Window {
        Button { text: "Info"; clicked => { info.show(); } }
        info := PopupWindow {
            x: 10px; y: 40px;
            Rectangle { background: #fffde7; Text { text: "Nessun errore"; color: black; } }
        }
    }
}
fn main() { Finestra::new().unwrap().run().unwrap(); }
```
