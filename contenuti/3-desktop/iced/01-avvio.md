---
argomento: avvio
titolo: Widget e messaggi
intro: Modulo Rust con iced tra le dipendenze. Collega il messaggio all’aggiornamento dell’app.
---

## Inviare un messaggio al clic {#esempio}
sintassi: button(testo).on_press(messaggio)
cosa: Costruisci una vista che invia un messaggio quando viene premuto un pulsante.
cerca: Iced Inviare un messaggio al clic Widget e messaggi
livello: base
prova: doc
concetto: gui.pulsante

Il clic produce Msg::Conferma. Definisci nel gestore dello stato l’effetto del messaggio. Senza on_press il pulsante resta inattivo.

```rust
use iced::{widget::button, Element};

#[derive(Debug, Clone)]
enum Msg { Conferma }

fn vista() -> Element<'static, Msg> {
    button("Conferma").on_press(Msg::Conferma).into()
}
```
