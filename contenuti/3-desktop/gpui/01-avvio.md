---
argomento: avvio
titolo: Elementi e stile
intro: Progetto Rust con gpui. Inserisci il frammento in un modulo di vista.
---

## Creare un elemento con testo {#esempio}
sintassi: div().child(testo)
cosa: Costruisci un elemento testuale con spaziatura interna per il contenuto di una vista.
cerca: GPUI Creare un elemento con testo Elementi e stile
livello: base

Restituisci titolo() dal metodo render di una vista già montata. Deve apparire il testo «Rubrica». Questa funzione da sola non crea la finestra.

```rust
use gpui::{div, prelude::*};

fn titolo() -> impl IntoElement {
    div().p_2().child("Rubrica")
}
```
