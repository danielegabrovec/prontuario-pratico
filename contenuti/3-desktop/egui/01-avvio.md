---
argomento: avvio
titolo: Interfaccia immediata
intro: In un progetto Rust con egui. Passa un riferimento mutabile allo stato dell’applicazione.
---

## Contare i clic con Response {#esempio}
sintassi: ui.button(testo).clicked()
cosa: Leggi la risposta del pulsante nel fotogramma in cui viene premuto.
cerca: egui Contare i clic con Response Interfaccia immediata
livello: base
prova: doc
concetto: gui.pulsante

Richiama la funzione dalla vista. Conserva n tra i fotogrammi, altrimenti ogni aggiornamento azzera il contatore.

```rust
fn contatore(ui: &mut egui::Ui, n: &mut u32) {
    if ui.button("Aggiungi").clicked() {
        *n += 1;
    }
    ui.label(n.to_string());
}
```
