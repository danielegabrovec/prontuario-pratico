---
argomento: ricette
titolo: Ricette pronte
intro: Finestre complete in Slint: contatore, modulo con validazione, elenco con ricerca, dialogo di conferma, lavoro in un thread, tema scuro.
---

## Finestra con contatore e pulsanti {#ricetta-contatore}
tipo: ricetta
cosa: Una finestra con un numero e tre pulsanti: aumenta, diminuisce e azzera. Tutta la logica sta nel `.slint`, il Rust apre solo la finestra.
cerca: counter incrementa decrementa pulsanti clic proprietà in-out esempio completo
concetto: gui.clic
livello: base
vedi: slint.proprieta-in-out, slint.button, slint.callback-nel-slint

### 1. Dichiarare il valore
cosa: Una `in-out property` è letta e scritta sia dal `.slint` sia dal Rust; il valore iniziale si scrive dopo i due punti.

```rust
export component Contatore inherits Window {
    in-out property <int> valore: 0;
}
```

### 2. Mostrare il valore
cosa: Un `Text` legato alla proprietà si aggiorna da solo a ogni cambio; un numero intero diventa testo senza conversioni.

```rust
Text {
    text: root.valore;
    font-size: 32px;
    horizontal-alignment: center;
}
```

### 3. Cambiare il valore con i pulsanti
cosa: Il gestore `clicked => { … }` modifica la proprietà con gli operatori `+=`, `-=` e `=`.

```rust
Button { text: "+"; clicked => { root.valore += 1; } }
Button { text: "Azzera"; clicked => { root.valore = 0; } }
```

### 4. Aprire la finestra
cosa: `new()` crea il componente, `run()` lo mostra e resta in ascolto fino alla chiusura.

```rust
fn main() -> Result<(), slint::PlatformError> {
    Contatore::new()?.run()
}
```

### Completo

```rust
slint::slint! {
    #[edition = "1.19"]
    import { Button } from "std-widgets.slint";

    export component Contatore inherits Window {
        title: "Contatore";
        in-out property <int> valore: 0;

        VerticalLayout {
            padding: 16px;
            spacing: 12px;
            Text {
                text: root.valore;
                font-size: 32px;
                horizontal-alignment: center;
            }
            HorizontalLayout {
                spacing: 8px;
                Button { text: "-"; clicked => { root.valore -= 1; } }
                Button { text: "+"; clicked => { root.valore += 1; } }
                Button { text: "Azzera"; clicked => { root.valore = 0; } }
            }
        }
    }
}

fn main() -> Result<(), slint::PlatformError> {
    Contatore::new()?.run()
}
```

## Modulo con validazione {#ricetta-modulo}
tipo: ricetta
cosa: Due campi, nome ed email. Il pulsante Salva si abilita solo se i dati sono validi; la regola per l’email è una funzione Rust chiamata dal `.slint`.
cerca: form validazione email campo obbligatorio enabled pure callback LineEdit errore
concetto: gui.modulo
livello: medio
vedi: slint.line-edit, slint.callback-puri, slint.callback-figlio, qt.ricetta-modulo

### 1. Legare i campi alle proprietà
cosa: `text <=> root.nome` è un collegamento a due vie: il campo e la proprietà restano sempre uguali.

```rust
in-out property <string> nome;
in-out property <string> email;
LineEdit { placeholder-text: "Nome"; text <=> root.nome; }
```

### 2. Dichiarare la regola come callback pura
cosa: Una `pure callback` non ha effetti collaterali, quindi si può usare dentro un binding: il pulsante si aggiorna quando cambia l’email.

```rust
pure callback email-valida(string) -> bool;
out property <bool> valido: !nome.is-empty && email-valida(email);
```

### 3. Abilitare il pulsante
cosa: `enabled` è un normale binding: se `valido` è falso il pulsante resta grigio e non emette `clicked`.

```rust
Button {
    text: "Salva";
    enabled: root.valido;
    clicked => { root.salva(root.nome, root.email); }
}
```

### 4. Implementare la regola in Rust
cosa: `on_email_valida` registra la funzione; i parametri sono `SharedString`, che si usano come `&str`.

```rust
finestra.on_email_valida(|email| email.contains('@') && email.contains('.'));
```

### Completo

```rust
slint::slint! {
    #[edition = "1.19"]
    import { Button, LineEdit } from "std-widgets.slint";

    export component Modulo inherits Window {
        title: "Nuovo contatto";
        in-out property <string> nome;
        in-out property <string> email;
        out property <bool> valido: !nome.is-empty && email-valida(email);
        pure callback email-valida(string) -> bool;
        callback salva(string, string);

        VerticalLayout {
            padding: 16px;
            spacing: 8px;
            LineEdit { placeholder-text: "Nome"; text <=> root.nome; }
            LineEdit { placeholder-text: "Email"; text <=> root.email; }
            Text {
                text: email.is-empty || email-valida(email) ? "" : "Email non valida";
                color: red;
            }
            Button {
                text: "Salva";
                enabled: root.valido;
                clicked => { root.salva(root.nome, root.email); }
            }
        }
    }
}

fn main() -> Result<(), slint::PlatformError> {
    let finestra = Modulo::new()?;
    finestra.on_email_valida(|email| email.contains('@') && email.contains('.'));
    finestra.on_salva(|nome, email| println!("Salvato: {nome} <{email}>"));
    finestra.run()
}
```

## Elenco di contatti con ricerca (FilterModel) {#ricetta-ricerca}
tipo: ricetta
cosa: Un elenco scorrevole di contatti filtrato mentre scrivi nel campo di ricerca. Il filtro è un `FilterModel` che si ricalcola a ogni modifica del testo.
cerca: filtro cerca lista ListView FilterModel VecModel struct modello ricerca mentre scrivi
concetto: gui.filtro-elenco
livello: medio
vedi: slint.modello-filtrato, slint.list-view, slint.struct-slint, qt.ricetta-elenco-ricerca

### 1. Dichiarare la struct e la proprietà
cosa: Una `struct` del `.slint` diventa una struct Rust; `[Contatto]` è un modello di righe.

```rust
export struct Contatto { nome: string, citta: string }
in property <[Contatto]> contatti;
```

### 2. Disegnare le righe
cosa: `for` dentro `ListView` crea una riga per elemento del modello e usa solo quelle visibili.

```rust
ListView {
    for c in root.contatti : Rectangle {
        height: 32px;
        Text { x: 8px; text: c.nome + " - " + c.citta; }
    }
}
```

### 3. Segnalare il testo digitato
cosa: `edited` scatta a ogni modifica del campo e riceve il testo corrente.

```rust
LineEdit { placeholder-text: "Cerca"; edited(testo) => { root.cerca(testo); } }
```

### 4. Filtrare in Rust
cosa: Il testo cercato sta in una cella condivisa; dopo averlo cambiato `reset()` costringe il `FilterModel` a rivalutare tutte le righe.

```rust
*testo.borrow_mut() = q.to_string();
filtrato.reset();
```

### Completo

```rust
use slint::{FilterModel, VecModel};
use std::{cell::RefCell, rc::Rc};

slint::slint! {
    #[edition = "1.19"]
    import { LineEdit, ListView } from "std-widgets.slint";

    export struct Contatto { nome: string, citta: string }

    export component Rubrica inherits Window {
        title: "Rubrica";
        preferred-width: 320px;
        preferred-height: 280px;
        in property <[Contatto]> contatti;
        callback cerca(string);

        VerticalLayout {
            padding: 12px;
            spacing: 8px;
            LineEdit { placeholder-text: "Cerca per nome"; edited(testo) => { root.cerca(testo); } }
            ListView {
                for c in root.contatti : Rectangle {
                    height: 32px;
                    Text { x: 8px; text: c.nome + " - " + c.citta; }
                }
            }
        }
    }
}

fn main() -> Result<(), slint::PlatformError> {
    let finestra = Rubrica::new()?;
    let persone = [("Anna Bianchi", "Roma"), ("Marco Conti", "Milano"), ("Giulia Amato", "Torino"), ("Luca Ferri", "Milano")];
    let tutti = Rc::new(VecModel::from_iter(
        persone.map(|(nome, citta)| Contatto { nome: nome.into(), citta: citta.into() }),
    ));
    let testo = Rc::new(RefCell::new(String::new()));
    let filtrato = Rc::new(FilterModel::new(tutti, {
        let testo = testo.clone();
        move |c| c.nome.to_lowercase().contains(&testo.borrow().to_lowercase())
    }));
    finestra.set_contatti(filtrato.clone().into());
    finestra.on_cerca(move |q| {
        *testo.borrow_mut() = q.to_string();
        filtrato.reset();
    });
    finestra.run()
}
```

## Dialogo di conferma prima di eliminare {#ricetta-conferma}
tipo: ricetta
cosa: Il pulsante Elimina apre un riquadro con la domanda; solo il clic su Conferma emette il callback `elimina`, Annulla chiude il riquadro senza fare altro.
cerca: conferma sì no popup PopupWindow elimina annulla dialogo modale cancellare
concetto: gui.conferma
livello: medio
vedi: slint.popup-window, slint.callback-rust, qt.messaggio-domanda

### 1. Dichiarare il popup
cosa: Un `PopupWindow` con un nome (`conferma := …`) resta nascosto finché non lo apri con `show()`.

```rust
conferma := PopupWindow {
    x: 24px;
    y: 56px;
    width: 240px;
}
```

### 2. Riempire il riquadro
cosa: Dentro il popup un `Rectangle` dà sfondo e bordo; un layout dispone domanda e pulsanti.

```rust
Rectangle {
    background: #ffffff;
    border-width: 1px;
    border-color: #808080;
    border-radius: 6px;
}
```

### 3. Aprire e chiudere
cosa: `conferma.show()` apre il popup; `conferma.close()` lo chiude. Un clic fuori dal popup lo chiude comunque.

```rust
Button { text: "Elimina contatto"; clicked => { conferma.show(); } }
Button { text: "Annulla"; clicked => { conferma.close(); } }
```

### 4. Agire solo dopo la conferma
cosa: Il pulsante Conferma chiude il popup e poi emette il callback: il Rust cancella il dato solo qui.

```rust
Button { text: "Conferma"; clicked => { conferma.close(); root.elimina(); } }
```

### Completo

```rust
slint::slint! {
    #[edition = "1.19"]
    import { Button } from "std-widgets.slint";

    export component Finestra inherits Window {
        title: "Contatto";
        preferred-width: 300px;
        preferred-height: 140px;
        callback elimina();

        Button {
            x: 24px;
            y: 16px;
            text: "Elimina Anna Bianchi";
            clicked => { conferma.show(); }
        }

        conferma := PopupWindow {
            x: 24px;
            y: 56px;
            width: 240px;
            Rectangle {
                background: #ffffff;
                border-width: 1px;
                border-color: #808080;
                border-radius: 6px;
                VerticalLayout {
                    padding: 12px;
                    spacing: 8px;
                    Text { text: "Eliminare il contatto?"; color: #202020; }
                    HorizontalLayout {
                        spacing: 8px;
                        Button { text: "Annulla"; clicked => { conferma.close(); } }
                        Button { text: "Conferma"; primary: true; clicked => { conferma.close(); root.elimina(); } }
                    }
                }
            }
        }
    }
}

fn main() -> Result<(), slint::PlatformError> {
    let finestra = Finestra::new()?;
    finestra.on_elimina(|| println!("Contatto eliminato"));
    finestra.run()
}
```

## Barra di avanzamento con un thread {#ricetta-avanzamento}
tipo: ricetta
cosa: Un lavoro lungo gira in un thread e aggiorna la barra di avanzamento senza bloccare la finestra. Il pulsante resta disabilitato finché il lavoro non finisce.
cerca: thread progress ProgressIndicator upgrade_in_event_loop as_weak lavoro lungo spawn sleep
concetto: gui.lavoro-lungo
livello: medio
vedi: slint.upgrade-in-event-loop, slint.progress-indicator, slint.as-weak, rust.thread-spawn, qt.ricetta-lavoro-lungo

### 1. Esporre lo stato dal .slint
cosa: Una proprietà `float` da 0 a 1 per la barra e una `bool` che dice se il lavoro è in corso; `avvia` è il callback del pulsante.

```rust
in property <float> progresso;
in property <bool> occupato;
callback avvia();
```

### 2. Legare i controlli
cosa: `ProgressIndicator` mostra `progresso`; `enabled: !root.occupato` impedisce di avviare due lavori insieme.

```rust
ProgressIndicator { progress: root.progresso; }
Button { text: "Avvia"; enabled: !root.occupato; clicked => { root.avvia(); } }
```

### 3. Passare un riferimento debole al thread
cosa: La finestra non si può spostare in un altro thread, il suo `Weak` sì. `as_weak()` lo crea; nel thread si usa `upgrade_in_event_loop`.

```rust
let debole = finestra.as_weak();
std::thread::spawn(move || {
    debole.upgrade_in_event_loop(|ui| ui.set_progresso(0.5)).ok();
});
```

### Completo

```rust
use std::{thread, time::Duration};

slint::slint! {
    #[edition = "1.19"]
    import { Button, ProgressIndicator } from "std-widgets.slint";

    export component Finestra inherits Window {
        title: "Elaborazione";
        in property <float> progresso;
        in property <bool> occupato;
        callback avvia();

        VerticalLayout {
            padding: 16px;
            spacing: 12px;
            ProgressIndicator { progress: root.progresso; }
            Text { text: Math.round(root.progresso * 100) + " %"; horizontal-alignment: center; }
            Button { text: "Avvia"; enabled: !root.occupato; clicked => { root.avvia(); } }
        }
    }
}

fn main() -> Result<(), slint::PlatformError> {
    let finestra = Finestra::new()?;
    let debole = finestra.as_weak();
    finestra.on_avvia(move || {
        debole.unwrap().set_occupato(true);
        let debole = debole.clone();
        thread::spawn(move || {
            for passo in 1..=10 {
                thread::sleep(Duration::from_millis(300));
                let valore = passo as f32 / 10.0;
                debole
                    .upgrade_in_event_loop(move |ui| {
                        ui.set_progresso(valore);
                        ui.set_occupato(valore < 1.0);
                    })
                    .ok();
            }
        });
    });
    finestra.run()
}
```

## Interruttore tema chiaro e scuro {#ricetta-tema}
tipo: ricetta
cosa: Un interruttore cambia lo schema di colori di tutti i controlli. Sfondo e testo seguono la `Palette`, quindi cambiano da soli.
cerca: dark mode tema scuro chiaro Palette color-scheme Switch ColorScheme interruttore
concetto: web.tema-scuro
livello: medio
vedi: slint.palette, slint.stile-compilazione, qt.ricetta-tema-scuro

### 1. Importare Palette
cosa: `Palette` è un oggetto globale di `std-widgets.slint`: contiene i colori correnti e lo schema scelto.

```rust
import { Palette, Switch } from "std-widgets.slint";
```

### 2. Usare i colori della palette
cosa: Con `Palette.background` e `Palette.foreground` la finestra segue lo schema attivo, chiaro o scuro.

```rust
background: Palette.background;
Text { text: "Rubrica"; color: Palette.foreground; }
```

### 3. Cambiare lo schema
cosa: Assegnare un valore di `ColorScheme` a `Palette.color-scheme` cambia i colori di ogni controllo.

```rust
Switch {
    text: "Tema scuro";
    toggled => {
        Palette.color-scheme = self.checked ? ColorScheme.dark : ColorScheme.light;
    }
}
```

### Completo

```rust
slint::slint! {
    #[edition = "1.19"]
    import { Palette, Switch, Button } from "std-widgets.slint";

    export component Finestra inherits Window {
        title: "Tema";
        background: Palette.background;

        VerticalLayout {
            padding: 16px;
            spacing: 12px;
            Text {
                text: "Schema attivo: " + (Palette.color-scheme == ColorScheme.dark ? "scuro" : "chiaro");
                color: Palette.foreground;
            }
            Switch {
                text: "Tema scuro";
                checked: Palette.color-scheme == ColorScheme.dark;
                toggled => {
                    Palette.color-scheme = self.checked ? ColorScheme.dark : ColorScheme.light;
                }
            }
            Button { text: "Un pulsante"; }
        }
    }
}

fn main() -> Result<(), slint::PlatformError> {
    Finestra::new()?.run()
}
```
