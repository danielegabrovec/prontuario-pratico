---
argomento: callback
titolo: Callback ed eventi
intro: Reagire ai clic nel .slint, avvisare il Rust, chiamare il .slint dal Rust, passare eventi tra componenti e leggere la tastiera.
---

## Dichiarare un callback ed emetterlo {#callback-nel-slint}
sintassi: callback nome(tipo, …) -> tipo;  e poi  root.nome(valore);
cosa: Un `callback` è un evento che il componente può emettere. Si dichiara con i tipi dei parametri e si emette chiamandolo come una funzione, di solito da un `clicked`.
cerca: callback dichiarare emettere evento clicked parametri notifica componente root
concetto: gui.segnale-proprio
livello: base
prova: compila
vedi: slint.callback-rust, slint.callback-figlio, qt.segnale-proprio

Chi usa il componente decide cosa succede: nel `.slint` con un gestore, nel Rust con `on_nome`.

```rust
slint::slint! {
    #[edition = "1.19"]
    import { Button, LineEdit } from "std-widgets.slint";
    export component Finestra inherits Window {
        callback salva(string);
        in-out property <string> nome;
        VerticalLayout {
            LineEdit { text <=> root.nome; }
            Button { text: "Salva"; clicked => { root.salva(root.nome); } }
        }
    }
}
fn main() { Finestra::new().unwrap().run().unwrap(); }
```

## Gestire un callback nel codice Rust {#callback-rust}
sintassi: finestra.on_nome(|parametri| risultato)
cosa: Per ogni callback il codice generato ha un metodo `on_nome` che riceve una chiusura. Se il callback restituisce un valore, la chiusura deve restituire lo stesso tipo.
cerca: on_ callback closure chiusura gestore ritorno parametri registrare handler Rust
concetto: web.comunicazione-nativa
livello: base
prova: esegui
vedi: slint.callback-nel-slint, slint.as-weak

I parametri testuali arrivano come `SharedString`; `println!` e `&str` funzionano senza conversioni. In un’app vera il clic sulla `TouchArea` fa scattare i callback: qui `invoke_somma` e `invoke_saluta` lo simulano.

```rust
slint::slint! {
    #[edition = "1.19"]
    export component Finestra inherits Window {
        callback somma(int, int) -> int;
        callback saluta(string);
        TouchArea { clicked => { debug(root.somma(2, 3)); root.saluta("Anna"); } }
    }
}
fn main() {
    let finestra = Finestra::new().unwrap();
    finestra.on_somma(|a, b| a + b);
    finestra.on_saluta(|nome| println!("Ciao {nome}"));
    println!("{}", finestra.invoke_somma(2, 3));
    finestra.invoke_saluta("Anna".into());
}
```

```uscita
5
Ciao Anna
```

## Usare un callback dentro un binding {#callback-puri}
sintassi: pure callback nome(tipo) -> tipo;
cosa: Un callback `pure` non ha effetti collaterali, quindi si può chiamare nei binding (per esempio in `text:`) e il risultato si ricalcola quando cambiano i parametri.
cerca: pure callback binding funzione calcolata validare SharedString impure errore
livello: medio
prova: compila
vedi: slint.callback-rust, slint.funzione

Un callback non `pure` dentro un binding è un errore di compilazione («Call of impure callback»): Slint non sa quando rivalutarlo.

```rust
slint::slint! {
    #[edition = "1.19"]
    export component Finestra inherits Window {
        in-out property <string> nome: "anna bianchi";
        pure callback maiuscolo(string) -> string;
        Text { text: maiuscolo(root.nome); }
    }
}
fn main() {
    let finestra = Finestra::new().unwrap();
    finestra.on_maiuscolo(|testo| testo.to_uppercase().into());
    finestra.run().unwrap();
}
```

## Chiamare dal Rust un callback del .slint {#invoca-callback}
sintassi: finestra.invoke_nome(parametri)
cosa: Un callback con un gestore scritto nel `.slint` si può anche far scattare dal Rust con `invoke_nome`. Serve per reagire a eventi esterni, come un timer o una scorciatoia.
cerca: invoke_ chiamare callback dal Rust gestore slint azzera evento esterno richiamare
livello: medio
prova: esegui
vedi: slint.funzione, slint.callback-rust

Per le funzioni dichiarate `public function` il metodo si chiama allo stesso modo, `invoke_nome`.

```rust
slint::slint! {
    #[edition = "1.19"]
    export component Finestra inherits Window {
        in-out property <int> conta: 5;
        callback azzera();
        azzera => { root.conta = 0; }
        Text { text: root.conta; }
    }
}
fn main() {
    let finestra = Finestra::new().unwrap();
    finestra.invoke_azzera();
    println!("{}", finestra.get_conta());
}
```

```uscita
0
```

## Passare un evento da un componente al suo genitore {#callback-figlio}
sintassi: Figlio { nome-callback(parametri) => { … } }
cosa: Un componente espone un `callback`; chi lo usa scrive il gestore dentro l’elemento, come per `clicked`. Così il figlio non conosce la logica del genitore.
cerca: callback componente figlio genitore propagare evento riusabile TouchArea forward
livello: medio
prova: compila
vedi: slint.componente-nuovo, slint.callback-nel-slint

Il genitore può inoltrare l’evento con un altro callback e così arrivare fino al Rust.

```rust
slint::slint! {
    #[edition = "1.19"]
    component Scheda inherits Rectangle {
        callback premuta(string);
        in property <string> nome;
        Text { text: root.nome; }
        TouchArea { clicked => { root.premuta(root.nome); } }
    }
    export component Finestra inherits Window {
        callback apri(string);
        Scheda { nome: "Anna"; premuta(n) => { root.apri(n); } }
    }
}
fn main() { Finestra::new().unwrap().run().unwrap(); }
```

## Callback in un global {#callback-globale}
sintassi: export global Logica { callback nome(tipo); }
cosa: Un callback nel `global` si emette da qualunque componente senza passare per le proprietà. Dal Rust lo si collega con `finestra.global::<Logica>().on_nome(…)`.
cerca: global callback Logica singleton gestore condiviso on_ global::<> logica applicativa
livello: medio
prova: compila
vedi: slint.globale, slint.callback-rust

Con un solo `global` per la logica, la UI resta separata dal codice dell’applicazione e i componenti restano riusabili.

```rust
slint::slint! {
    #[edition = "1.19"]
    import { Button } from "std-widgets.slint";
    export global Logica { callback aggiungi(string); }
    export component Finestra inherits Window {
        Button { text: "Aggiungi"; clicked => { Logica.aggiungi("Anna"); } }
    }
}
fn main() {
    let finestra = Finestra::new().unwrap();
    finestra.global::<Logica>().on_aggiungi(|nome| println!("Aggiunto {nome}"));
    finestra.run().unwrap();
}
```

## Reagire ai tasti premuti {#tasti}
sintassi: FocusScope { key-pressed(evento) => { … accept | reject } }
cosa: `FocusScope` riceve la tastiera quando ha il focus. `evento.text` contiene il carattere o il tasto speciale (`Key.Escape`, `Key.Return`); `accept` ferma l’evento, `reject` lo lascia passare.
cerca: FocusScope key-pressed tastiera tasto Key.Escape Key.Return scorciatoia focus evento keyboard
concetto: web.evento-tastiera
livello: medio
prova: compila
vedi: slint.callback-nel-slint, ftxui.catch-event

Senza il focus `key-pressed` non scatta: `forward-focus` della finestra lo passa al `FocusScope` all’apertura.

```rust
slint::slint! {
    #[edition = "1.19"]
    export component Finestra inherits Window {
        forward-focus: scope;
        scope := FocusScope {
            key-pressed(evento) => {
                if (evento.text == Key.Escape) { debug("Esc"); accept } else { reject }
            }
        }
    }
}
fn main() { Finestra::new().unwrap().run().unwrap(); }
```
