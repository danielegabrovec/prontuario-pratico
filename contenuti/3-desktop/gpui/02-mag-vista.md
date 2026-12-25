---
argomento: mag-vista
titolo: Magazzino · Costruire la vista
intro: Laboratorio Rust del magazzino. Scarica il progetto Cargo per trovare il codice nel suo contesto e ripetere le verifiche.
---

## Avviare l’applicazione {#mag-avvio}
sintassi: application().run
cosa: La finestra nasce dopo la scelta della sorgente dati. Senza argomenti i due programmi usano lo stesso campione.
cerca: gpui rust magazzino startup main aprire app finestra
livello: medio
prova: compila

L’applicazione riceve una closure che costruisce la finestra nel contesto GPUI.

```rust
fn main() -> Result<(), Box<dyn std::error::Error>> {
    let banco = nucleo::client::avvio()?;
    gpui_platform::application().run(move |cx: &mut App| {
```

## Definire le dimensioni della finestra {#mag-dimensioni}
sintassi: WindowOptions e WindowBounds
cosa: Imposta una dimensione iniziale e una minima per non comprimere troppo le informazioni.
cerca: gpui rust magazzino bounds dimensione finestra larghezza altezza
livello: medio
prova: compila

Calcola i limiti iniziali con Bounds::centered. La dimensione minima è un’opzione della finestra.

```rust
let bounds = Bounds::centered(None, size(px(780.), px(670.)), cx);
let opzioni = WindowOptions {
    window_bounds: Some(WindowBounds::Windowed(bounds)),
    window_min_size: Some(size(px(540.), px(550.))),
    ..Default::default()
};
```

## Separare vista e stato {#mag-stato}
sintassi: struct Magazzino { banco: Banco }
cosa: La struttura Banco gestisce dati e transizioni in entrambi i programmi. La vista traduce i gesti in comandi.
cerca: gpui rust magazzino stato condiviso entity refcell dati
livello: medio
prova: compila

La vista contiene il banco direttamente. Il contesto consegna un riferimento mutabile al gestore del clic.

```rust
struct Magazzino {
    banco: Banco,
}
```

## Scegliere cosa mostrare {#mag-modello}
sintassi: impl Render for Magazzino
cosa: Separa il dato completo dalle informazioni effettivamente necessarie alla finestra.
cerca: gpui rust magazzino render proprietà input callback modello
livello: medio
prova: compila

render legge il caso selezionato e costruisce gli elementi. Non avvia richieste HTTP.

```rust
impl Render for Magazzino {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let stato = &self.banco;
        let caso = stato.caso();
```

## Disporre i pannelli in colonna {#mag-colonna}
sintassi: div().flex().flex_col()
cosa: Mantieni il titolo sopra i dati e i comandi sotto il risultato.
cerca: gpui rust magazzino layout verticale colonna flex margini
livello: medio
prova: compila

La radice occupa tutta la superficie. La catena di metodi definisce l’asse verticale e aggiunge le due sezioni.

```rust
div()
    .size_full()
    .flex()
    .flex_col()
    .bg(rgb(0xf1f6fc))
    .text_color(rgb(0x172f4a))
    .child(testa)
    .child(contenuto)
```

## Allineare titolo e posizione {#mag-testata}
sintassi: justify_between()
cosa: Mostra il nome dell’app a sinistra e il numero dell’esercizio a destra.
cerca: gpui rust magazzino header titolo riga posizione allineamento
livello: medio
prova: compila

Il contenitore flessibile distribuisce lo spazio tra i due figli. L’allineamento centrale opera sull’asse trasversale.

```rust
let testa = div()
    .flex()
    .justify_between()
    .items_center()
    .bg(rgb(0x153765))
    .text_color(rgb(0xffffff))
    .px_6()
    .py_4()
    .child("Prontuario  /  Rust  /  GPUI")
    .child(stato.posizione());
```

## Distinguere titolo e istruzioni {#mag-tipografia}
sintassi: text_sm() e text_xl()
cosa: Cambia la gerarchia visiva senza introdurre nuovi campi nel modello.
cerca: gpui rust magazzino testo carattere titolo font dimensione
livello: medio
prova: compila

Il gruppo usa una dimensione ridotta. Il titolo di ogni esercizio ha una dimensione maggiore.

```rust
.child(div().text_sm().text_color(rgb(0x1559ad)).child(caso.gruppo))
.child(div().text_xl().child(caso.titolo))
.child(caso.descrizione)
```

## Mostrare i dati della tabella {#mag-righe}
sintassi: children(iteratore)
cosa: Visualizza fino a quattro prodotti, con quantità e prezzo, e segnala eventuali righe ulteriori.
cerca: gpui rust magazzino elenco children tabella dati prodotti
livello: medio
prova: compila

L’iteratore genera un elemento per ogni riga dell’anteprima. Ogni stringa è posseduta dall’elemento che la mostra.

```rust
let dati = div()
    .bg(rgb(0xffffff))
    .rounded_lg()
    .p_4()
    .flex()
    .flex_col()
    .gap_1()
    .child(div().text_sm().text_color(rgb(0x116c68)).child(stato.origine.clone()))
    .children(stato.anteprima().lines().map(|r| div().child(r.to_owned())));
```

## Presentare un risultato che cambia {#mag-esito}
sintassi: child(stato.esito.clone())
cosa: Dopo il comando mostra il nuovo valore e il numero di esecuzioni.
cerca: gpui rust magazzino risultato contatore pressione testo
livello: medio
prova: compila

L’aggiornamento ricostruisce testo e contatore a partire dal banco. Il colore del riquadro distingue il risultato.

```rust
let risultato = div()
    .flex()
    .flex_col()
    .gap_1()
    .rounded_lg()
    .bg(rgb(0xd8f2eb))
    .text_color(rgb(0x0b554a))
    .p_4()
    .child(div().text_sm().child(format!("Risultato · {} esecuzioni", stato.clic)))
    .child(div().text_lg().child(stato.esito.clone()));
```

## Affiancare quattro pulsanti {#mag-riga}
sintassi: flex_wrap() e gap_2()
cosa: I comandi hanno lo stesso ordine nelle due viste, per poter ripetere la prova.
cerca: gpui rust magazzino layout pulsante riga comandi orizzontale
livello: medio
prova: compila

Il pannello passa alla riga successiva se i pulsanti non entrano tutti. La spaziatura è comune ai figli.

```rust
let comandi = div()
    .flex()
    .flex_wrap()
    .gap_2()
    .child(self.pulsante("prima", "Indietro", Comando::Indietro, cx))
    .child(self.pulsante("dopo", "Avanti", Comando::Avanti, cx))
    .child(self.pulsante("esegui", "Esegui", Comando::Esegui, cx))
    .child(self.pulsante("ripristina", "Ripristina", Comando::Ripristina, cx));
```
