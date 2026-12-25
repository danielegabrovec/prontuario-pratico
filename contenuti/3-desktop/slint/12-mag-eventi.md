---
argomento: mag-eventi
titolo: Magazzino · Comandi e collaudo
intro: Laboratorio Rust del magazzino. Scarica il progetto Cargo per trovare il codice nel suo contesto e ripetere le verifiche.
---

## Costruire il comando principale {#mag-pulsante}
sintassi: Button { primary: true; }
cosa: Distingui Esegui dai comandi di navigazione e di ripristino.
cerca: slint rust magazzino button clic primario hover stile
livello: medio
prova: compila

La proprietà primary indica il comando principale al tema. Il clic invoca la callback con il codice 2.

```slint
Button { text: "Esegui"; primary: true; clicked => { root.azione(2); } }
```

## Tradurre il clic in un comando {#mag-eventi}
sintassi: ui.on_azione(move |id| …)
cosa: Conserva una sola funzione che modifica lo stato e un solo punto di ingresso per il comando.
cerca: slint rust magazzino onclick listener callback evento enum
livello: medio
prova: compila

Una corrispondenza esplicita traduce gli indici in varianti Rust. Gli indici sconosciuti vengono ignorati.

```rust
ui.on_azione(move |id| {
    let comando = match id {
        0 => Comando::Indietro,
        1 => Comando::Avanti,
        2 => Comando::Esegui,
        3 => Comando::Ripristina,
        _ => return,
    };
```

## Aggiornare dopo un cambiamento {#mag-aggiorna}
sintassi: stato.borrow_mut() e mostra()
cosa: Esegui prima la transizione del modello. Poi aggiorna la rappresentazione della vista.
cerca: slint rust magazzino notify ridisegno aggiornamento stato
livello: medio
prova: compila

La funzione recupera il componente dal riferimento debole e trasferisce il risultato alle proprietà.

```rust
    let Some(ui) = debole.upgrade() else { return };
    let mut b = stato.borrow_mut();
    b.esegui(comando);
    mostra(&ui, &b);
});
```

## Passare i dati alla finestra {#mag-dati}
sintassi: set_origine e set_righe
cosa: Le due applicazioni partono dallo stesso insieme di righe e dalla stessa indicazione della sorgente.
cerca: slint rust magazzino open_window setter origine database api
livello: medio
prova: compila

I setter sono generati dalle proprietà del file Slint. La funzione mostra li aggiorna insieme.

```rust
fn mostra(ui: &Magazzino, b: &Banco) {
    ui.set_posizione(b.posizione().into());
    ui.set_gruppo(b.caso().gruppo.into());
    ui.set_titolo(b.caso().titolo.into());
    ui.set_descrizione(b.caso().descrizione.into());
    ui.set_origine(b.origine.as_str().into());
    ui.set_righe(b.anteprima().into());
    ui.set_esito(b.esito.as_str().into());
    ui.set_clic(b.clic as i32);
}
```

## Gestire la durata della finestra {#mag-chiusura}
sintassi: ui.as_weak()
cosa: Separa la vita della finestra da quella delle funzioni che possono aggiornarla.
cerca: slint rust magazzino chiusura finestra weak riferimenti durata
livello: medio
prova: compila

Un riferimento debole evita che la callback trattenga per sempre la finestra proprietaria. La chiusura dell’ultima finestra conclude run.

```rust
fn collega(ui: &Magazzino, banco: Banco) {
    mostra(ui, &banco);
    let debole = ui.as_weak();
    let stato = RefCell::new(banco);
```

## Gestire contenuto che supera lo spazio {#mag-scorri}
sintassi: ScrollView
cosa: Mantieni accessibile l’uscita quando le righe richiedono più spazio.
cerca: slint rust magazzino scroll contenuto lungo scorrimento
livello: medio
prova: compila

Il contenitore limita lo scorrimento al risultato. Il resto della finestra rimane nella disposizione iniziale.

```slint
ScrollView {
    Text { text: root.esito; font-size: 18px; color: #0b554a; wrap: word-wrap; }
}
```

## Preparare una prova senza schermo {#mag-ambiente}
sintassi: init_no_event_loop()
cosa: Crea una vista nel sistema di prova del framework con gli stessi dati del programma.
cerca: slint rust magazzino test headless finestra mock prova
livello: medio
prova: compila

Il backend di prova inizializza il componente e lo rende disponibile alle interazioni senza aprire una finestra del sistema.

```rust
#[test]
fn interazione() {
    i_slint_backend_testing::init_no_event_loop();
    let ui = Magazzino::new().unwrap();
    collega(&ui, Banco::nuovo(nucleo::campione(), "Test".into()));
    ui.show().unwrap();
```

## Simulare la pressione di un pulsante {#mag-clic}
sintassi: find_by_accessible_label
cosa: Individua il comando in base alla sua identità prima di inviare il gesto.
cerca: slint rust magazzino test simulare click mouse selettore
livello: medio
prova: compila

Il test trova il pulsante dall’etichetta e simula il clic sul controllo. La compilazione di debug abilita le informazioni necessarie per trovarlo.

```rust
let premi = |nome: &str| {
    let pulsante = i_slint_backend_testing::ElementHandle::find_by_accessible_label(&ui, nome)
        .next()
        .expect("Manca il pulsante indicato");
    pulsante.mock_single_click(slint::platform::PointerEventButton::Left);
};
```

## Controllare risultato e ripristino {#mag-verifica}
sintassi: ui.get_esito()
cosa: La prova percorre tutti gli esercizi e controlla che il contatore torni a zero.
cerca: slint rust magazzino assert test risultato verifica
livello: medio
prova: compila

Il test legge proprietà reali del componente. Verifica prima il titolo, poi l’uscita e infine il contatore.

```rust
for caso in nucleo::esercizi::CASI {
    assert_eq!(ui.get_titolo().as_str(), caso.titolo);
    premi("Esegui");
    assert_eq!(ui.get_esito().as_str(), caso.atteso);
    premi("Ripristina");
    assert_eq!(ui.get_clic(), 0);
    premi("Avanti");
}
```

## Tornare all’ultimo esercizio dal primo {#mag-ritorno}
sintassi: premi("Indietro")
cosa: Controlla il passaggio circolare fra gli estremi del percorso con il pulsante Indietro.
cerca: slint rust magazzino indietro navigazione test posizione
livello: medio
prova: compila

La proprietà posizione mostra 40 / 40. Il test la controlla e nasconde il componente al termine.

```rust
premi("Indietro");
assert_eq!(ui.get_posizione().as_str(), "40 / 40");
ui.hide().unwrap();
```
