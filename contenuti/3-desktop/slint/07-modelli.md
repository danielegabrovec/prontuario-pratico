---
argomento: modelli
titolo: Struct e modelli di dati
intro: Dichiarare struct nel .slint, passare liste di righe alla finestra e aggiornarle con VecModel, FilterModel e SortModel.
---

## Dichiarare una struct nel .slint {#struct-slint}
sintassi: export struct Nome { campo: tipo, campo: tipo }
cosa: Una `struct` raggruppa più campi in un tipo. Se la esporti, in Rust diventa una struct con gli stessi campi; il testo è `SharedString`, si crea con `.into()`.
cerca: struct export record campi tipo dati Contatto SharedString into dichiarare
concetto: oggetto.struttura-dati
livello: base
prova: esegui
vedi: slint.modello-vec, slint.enum

I campi si separano con la virgola; una proprietà di tipo struct accetta un valore scritto come `{ campo: valore }`.

```rust
slint::slint! {
    #[edition = "1.19"]
    export struct Contatto { nome: string, email: string, preferito: bool }
    export component Finestra inherits Window {
        in property <Contatto> scelto: { nome: "Anna", email: "anna@example.com", preferito: true };
        Text { text: root.scelto.nome; }
    }
}
fn main() {
    let finestra = Finestra::new().unwrap();
    let marco = Contatto { nome: "Marco".into(), email: "marco@example.com".into(), preferito: false };
    finestra.set_scelto(marco);
    println!("{}", finestra.get_scelto().nome);
}
```

```uscita
Marco
```

## Passare una lista alla finestra {#modello-vec}
sintassi: finestra.set_nome(ModelRc::from(Rc::new(VecModel::from(vec))))
cosa: Una proprietà `[T]` si riempie con un `ModelRc`. Tieni una copia dell’`Rc<VecModel>`: se la modifichi dopo, la finestra si aggiorna da sola.
cerca: VecModel ModelRc Rc modello lista proprietà set_ passare dati array finestra
concetto: lista.crea
livello: base
prova: esegui
vedi: slint.aggiungi-riga, slint.ciclo-for, rust.vec-crea

`ModelRc::from(vec)` crea un modello fisso, senza `Rc` da tenere: va bene per dati che non cambiano.

```rust
use slint::{Model, ModelRc, VecModel};
use std::rc::Rc;
slint::slint! {
    #[edition = "1.19"]
    export struct Contatto { nome: string, citta: string }
    export component Finestra inherits Window { in property <[Contatto]> contatti; }
}
fn main() {
    let finestra = Finestra::new().unwrap();
    let modello = Rc::new(VecModel::from(vec![Contatto { nome: "Anna".into(), citta: "Roma".into() }]));
    finestra.set_contatti(ModelRc::from(modello.clone()));
    modello.push(Contatto { nome: "Marco".into(), citta: "Milano".into() });
    println!("{}", finestra.get_contatti().row_count());
}
```

```uscita
2
```

## Aggiungere una riga a un modello {#aggiungi-riga}
sintassi: modello.push(riga) · modello.insert(posizione, riga)
cosa: `push` aggiunge in fondo, `insert` in una posizione. Ogni modifica avvisa la finestra, che disegna solo la riga nuova.
cerca: push insert aggiungere riga VecModel elemento in fondo posizione row_count iter
concetto: lista.aggiungi-fondo
livello: base
prova: esegui
vedi: slint.rimuovi-riga, slint.modello-vec

`iter()` e `row_count()` fanno parte del trait `Model`: va importato con `use slint::Model`.

```rust
use slint::{Model, VecModel};
slint::slint! {
    #[edition = "1.19"]
    export struct Contatto { nome: string }
    export component Finestra inherits Window { in property <Contatto> c; }
}
fn main() {
    let modello = VecModel::from(vec![Contatto { nome: "Anna".into() }]);
    modello.push(Contatto { nome: "Marco".into() });
    modello.insert(0, Contatto { nome: "Giulia".into() });
    for c in modello.iter() { println!("{}", c.nome); }
}
```

```uscita
Giulia
Anna
Marco
```

## Togliere una riga da un modello {#rimuovi-riga}
sintassi: modello.remove(posizione) · modello.clear()
cosa: `remove` toglie la riga alla posizione data e la restituisce; `clear` svuota il modello. Una posizione fuori limite fa andare in panico il programma.
cerca: remove clear rimuovere eliminare riga svuotare VecModel row_count cancellare elemento
concetto: lista.rimuovi-posizione
livello: base
prova: esegui
vedi: slint.aggiungi-riga, slint.modifica-riga

Controlla `row_count()` prima di chiamare `remove` se l’indice viene dall’utente.

```rust
use slint::{Model, VecModel};
slint::slint! {
    #[edition = "1.19"]
    export struct Contatto { nome: string }
    export component Finestra inherits Window { in property <Contatto> c; }
}
fn main() {
    let nomi = ["Anna", "Marco", "Giulia"];
    let modello = VecModel::from_iter(nomi.map(|n| Contatto { nome: n.into() }));
    let tolto = modello.remove(1);
    println!("tolto {}, restano {}", tolto.nome, modello.row_count());
    modello.clear();
    println!("righe: {}", modello.row_count());
}
```

```uscita
tolto Marco, restano 2
righe: 0
```

## Modificare una riga esistente {#modifica-riga}
sintassi: modello.row_data(i) · modello.set_row_data(i, riga)
cosa: `row_data` restituisce una copia della riga; la cambi e la rimetti con `set_row_data`. Solo così la finestra si accorge della modifica.
cerca: set_row_data row_data modificare aggiornare riga cella VecModel notifica cambiare elemento
concetto: lista.modifica
livello: medio
prova: esegui
vedi: slint.aggiungi-riga, slint.modello-vec

Cambiare la copia senza chiamare `set_row_data` non ha nessun effetto sul modello.

```rust
use slint::{Model, VecModel};
slint::slint! {
    #[edition = "1.19"]
    export struct Contatto { nome: string, preferito: bool }
    export component Finestra inherits Window { in property <Contatto> c; }
}
fn main() {
    let modello = VecModel::from(vec![Contatto { nome: "Anna".into(), preferito: false }]);
    if let Some(mut c) = modello.row_data(0) {
        c.preferito = true;
        modello.set_row_data(0, c);
    }
    println!("{}", modello.row_data(0).unwrap().preferito);
}
```

```uscita
true
```

## Filtrare un modello senza copiarlo {#modello-filtrato}
sintassi: FilterModel::new(modello, |riga| condizione)
cosa: `FilterModel` mostra solo le righe per cui la chiusura restituisce vero. Segue le modifiche del modello di origine; se cambia la condizione chiama `reset()`.
cerca: FilterModel filtro filtrare righe condizione ricerca reset modello derivato vista
concetto: lista.filtra
livello: medio
prova: esegui
vedi: slint.modello-ordinato, slint.ricetta-ricerca, rust.vec-filter

Il filtro non copia i dati: la finestra legge il modello originale attraverso il filtro.

```rust
use slint::{FilterModel, Model, VecModel};
slint::slint! {
    #[edition = "1.19"]
    export struct Contatto { nome: string, citta: string }
    export component Finestra inherits Window { in property <Contatto> c; }
}
fn main() {
    let dati = [("Anna", "Roma"), ("Marco", "Milano"), ("Davide", "Roma")];
    let tutti = VecModel::from_iter(dati.map(|(n, c)| Contatto { nome: n.into(), citta: c.into() }));
    let romani = FilterModel::new(tutti, |c| c.citta == "Roma");
    for c in romani.iter() { println!("{}", c.nome); }
}
```

```uscita
Anna
Davide
```

## Ordinare un modello {#modello-ordinato}
sintassi: SortModel::new(modello, |a, b| a.campo.cmp(&b.campo))
cosa: `SortModel` presenta le righe in ordine senza toccare il modello di origine. La chiusura confronta due righe e restituisce un `Ordering`.
cerca: SortModel ordinare sort ordine cmp Ordering alfabetico modello derivato vista
concetto: lista.ordina-per
livello: medio
prova: esegui
vedi: slint.modello-filtrato, slint.modello-vec, rust.vec-sort-by-key

Per cambiare criterio a runtime chiama `reset()` dopo aver cambiato lo stato che la chiusura legge.

```rust
use slint::{Model, SortModel, VecModel};
slint::slint! {
    #[edition = "1.19"]
    export struct Contatto { nome: string }
    export component Finestra inherits Window { in property <Contatto> c; }
}
fn main() {
    let nomi = ["Marco", "Anna", "Giulia"];
    let tutti = VecModel::from_iter(nomi.map(|n| Contatto { nome: n.into() }));
    let ordinati = SortModel::new(tutti, |a, b| a.nome.cmp(&b.nome));
    for c in ordinati.iter() { println!("{}", c.nome); }
}
```

```uscita
Anna
Giulia
Marco
```
