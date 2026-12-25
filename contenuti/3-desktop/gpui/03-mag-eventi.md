---
argomento: mag-eventi
titolo: Magazzino · Comandi e collaudo
intro: Laboratorio Rust del magazzino. Scarica il progetto Cargo per trovare il codice nel suo contesto e ripetere le verifiche.
---

## Costruire il comando principale {#mag-pulsante}
sintassi: div().id(id).on_click(...)
cosa: Distingui Esegui dai comandi di navigazione e di ripristino.
cerca: gpui rust magazzino button clic primario hover stile
livello: medio
prova: compila

Il pulsante è un elemento con identità stabile, colori e gestore. La risposta cambia quando il puntatore passa sopra.

```rust
let primario = matches!(comando, Comando::Esegui);
div()
    .id(id)
    .debug_selector(move || id.to_owned())
    .px_4()
    .py_2()
    .rounded_md()
    .cursor_pointer()
    .bg(rgb(if primario { 0x116c68 } else { 0xe3ebf7 }))
    .text_color(rgb(if primario { 0xffffff } else { 0x193b67 }))
    .hover(move |d| d.bg(rgb(if primario { 0x0d5651 } else { 0xd2e1f4 })))
    .child(testo)
    .on_click(cx.listener(move |vista, _, _, cx| vista.azione(comando, cx)))
```

## Tradurre il clic in un comando {#mag-eventi}
sintassi: cx.listener(move |vista, …| …)
cosa: Conserva una sola funzione che modifica lo stato e un solo punto di ingresso per il comando.
cerca: gpui rust magazzino onclick listener callback evento enum
livello: medio
prova: compila

Il listener riceve la vista che possiede il banco. La closure cattura il valore dell’enum scelto alla creazione del pulsante.

```rust
.child(testo)
.on_click(cx.listener(move |vista, _, _, cx| vista.azione(comando, cx)))
```

## Aggiornare dopo un cambiamento {#mag-aggiorna}
sintassi: cx.notify()
cosa: Esegui prima la transizione del modello. Poi aggiorna la rappresentazione della vista.
cerca: gpui rust magazzino notify ridisegno aggiornamento stato
livello: medio
prova: compila

notify segnala che l’entità è cambiata. Il disegno successivo legge i nuovi dati.

```rust
fn azione(&mut self, comando: Comando, cx: &mut Context<Self>) {
    self.banco.esegui(comando);
    cx.notify();
}
```

## Passare i dati alla finestra {#mag-dati}
sintassi: cx.open_window e cx.new
cosa: Le due applicazioni partono dallo stesso insieme di righe e dalla stessa indicazione della sorgente.
cerca: gpui rust magazzino open_window setter origine database api
livello: medio
prova: compila

L’entità della finestra prende possesso del banco. I successivi gesti operano sulla sua copia locale.

```rust
cx.open_window(opzioni, move |_, cx| cx.new(|_| Magazzino { banco })).detach_and_log_err(cx);
cx.activate(true);
```

## Gestire la durata della finestra {#mag-chiusura}
sintassi: cx.on_window_closed(...)
cosa: Separa la vita della finestra da quella delle funzioni che possono aggiornarla.
cerca: gpui rust magazzino chiusura finestra weak riferimenti durata
livello: medio
prova: compila

L’osservatore termina il ciclo quando non restano finestre. detach mantiene attiva la sottoscrizione.

```rust
cx.on_window_closed(|cx, _| {
    if cx.windows().is_empty() {
        cx.quit()
    }
})
.detach();
```

## Gestire contenuto che supera lo spazio {#mag-scorri}
sintassi: overflow_y_scroll()
cosa: Mantieni accessibile l’uscita quando le righe richiedono più spazio.
cerca: gpui rust magazzino scroll contenuto lungo scorrimento
livello: medio
prova: compila

Il pannello ha un identificatore stabile per conservare lo scorrimento. La testata resta fuori dal contenuto scorrevole.

```rust
let contenuto = div()
    .id("lezione")
    .flex_1()
    .overflow_y_scroll()
    .flex()
    .flex_col()
    .p_6()
    .gap_3()
```

## Preparare una prova senza schermo {#mag-ambiente}
sintassi: #[gpui::test]
cosa: Crea una vista nel sistema di prova del framework con gli stessi dati del programma.
cerca: gpui rust magazzino test headless finestra mock prova
livello: medio
prova: compila

Il contesto di prova crea una finestra di test e restituisce il riferimento all’entità e agli strumenti di interazione.

```rust
#[gpui::test]
fn interazione(cx: &mut TestAppContext) {
    let (vista, ui) =
        cx.add_window_view(|_, _| Magazzino { banco: Banco::nuovo(nucleo::campione(), "Test".into()) });
```

## Simulare la pressione di un pulsante {#mag-clic}
sintassi: debug_bounds e simulate_click
cosa: Individua il comando in base alla sua identità prima di inviare il gesto.
cerca: gpui rust magazzino test simulare click mouse selettore
livello: medio
prova: compila

Il banco di prova cerca il rettangolo con il selettore di debug e invia un clic al centro. La coda degli eventi viene elaborata prima di leggere il dato.

```rust
for caso in nucleo::esercizi::CASI {
    for id in ["esegui", "ripristina", "dopo"] {
        let area = ui.debug_bounds(id).expect("Pulsante non disegnato");
        ui.simulate_click(area.center(), Default::default());
        ui.run_until_parked();
```

## Controllare risultato e ripristino {#mag-verifica}
sintassi: vista.read(cx)
cosa: La prova percorre tutti gli esercizi e controlla che il contatore torni a zero.
cerca: gpui rust magazzino assert test risultato verifica
livello: medio
prova: compila

Il controllo legge il banco conservato dall’entità dopo il clic. Il risultato deve coincidere con il valore previsto nel catalogo.

```rust
ui.update(|_, cx| {
    let b = &vista.read(cx).banco;
    if id == "esegui" {
        assert_eq!(b.esito, caso.atteso, "{}", caso.id);
    }
    if id == "ripristina" {
        assert_eq!(b.clic, 0);
    }
});
```

## Tornare all’ultimo esercizio dal primo {#mag-ritorno}
sintassi: simulate_click sul comando prima
cosa: Controlla il passaggio circolare fra gli estremi del percorso con il pulsante Indietro.
cerca: gpui rust magazzino indietro navigazione test posizione
livello: medio
prova: compila

Quando l’indice è all’inizio la transizione porta al caso numero 40. Il test legge la posizione direttamente dal modello.

```rust
let area = ui.debug_bounds("prima").unwrap();
ui.simulate_click(area.center(), Default::default());
ui.update(|_, cx| assert_eq!(vista.read(cx).banco.numero(), 40));
```
