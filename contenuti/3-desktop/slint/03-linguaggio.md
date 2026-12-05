---
argomento: linguaggio
titolo: Il linguaggio .slint
intro: Componenti, proprietà, binding, espressioni, condizioni, cicli, funzioni, enumerazioni, stati e globali.
---

## Creare un componente .slint riusabile {#componente-nuovo}
sintassi: component Nome inherits Elemento { … }
cosa: Un componente raggruppa elementi e proprietà sotto un nome e si usa come qualsiasi elemento. Solo quello con `export` diventa una struct Rust.
cerca: component inherits riuso scheda widget personalizzato Rectangle export
concetto: web.componente
livello: base
prova: compila
vedi: slint.proprieta-in-out, slint.finestra-radice

`inherits` dice da quale elemento parte il componente: `Rectangle` per un riquadro, `Window` per una finestra.

```rust
slint::slint! {
    #[edition = "1.19"]
    component Scheda inherits Rectangle {
        in property <string> titolo;
        background: #e0e0e0;
        Text { text: root.titolo; }
    }
    export component Finestra inherits Window {
        VerticalLayout { Scheda { titolo: "Famiglia"; } Scheda { titolo: "Lavoro"; } }
    }
}
fn main() { Finestra::new().unwrap().run().unwrap(); }
```

## Proprietà in, out e in-out {#proprieta-in-out}
sintassi: in property <tipo> nome: valore;
cosa: `in` si scrive da fuori, `out` si legge da fuori, `in-out` entrambe; senza parola davanti la proprietà è privata. Dal Rust diventano `set_nome` e `get_nome`.
cerca: property in out in-out private set_ get_ proprietà pubblica accessori kebab snake
concetto: web.proprieta
livello: base
prova: esegui
vedi: slint.tipi-proprieta, slint.as-weak

I nomi con il trattino diventano snake_case in Rust: `testo-ricerca` è `set_testo_ricerca`.

```rust
slint::slint! {
    #[edition = "1.19"]
    export component Finestra inherits Window {
        in property <string> utente;
        out property <int> totale: 42;
        in-out property <bool> attivo: true;
    }
}
fn main() {
    let finestra = Finestra::new().unwrap();
    finestra.set_utente("Anna".into());
    println!("{} {}", finestra.get_totale(), finestra.get_attivo());
}
```

```uscita
42 true
```

## Tipi delle proprietà in Slint {#tipi-proprieta}
sintassi: property <int | float | string | bool | color | length | duration | [tipo]>
cosa: Oltre ai tipi comuni, Slint ha tipi per la grafica: `color`, `brush`, `length` (con unità `px`), `duration` (`ms`), `angle` (`deg`), `image` e modelli `[T]`.
cerca: tipi float color brush length duration angle image array unità px ms
livello: base
prova: compila
vedi: slint.proprieta-in-out, slint.struct-slint

Un `int` e un `float` si convertono da soli quando servono; `length` e `float` no: dividi per `1px` per ottenere un numero.

```rust
slint::slint! {
    #[edition = "1.19"]
    export component Finestra inherits Window {
        in property <int> conteggio: 1;
        in property <float> scala: 1.5;
        in property <string> nome: "Anna";
        in property <bool> attivo: true;
        in property <color> sfondo: #4285f4;
        in property <length> larghezza: 120px;
        in property <duration> durata: 300ms;
        in property <angle> rotazione: 45deg;
        in property <[int]> numeri: [1, 2, 3];
    }
}
fn main() { Finestra::new().unwrap().run().unwrap(); }
```

## Legare una proprietà a un’espressione (binding) {#binding}
sintassi: proprietà: espressione;
cosa: Un binding si ricalcola da solo quando cambia una proprietà che usa: non serve scrivere codice di aggiornamento.
cerca: binding reattivo ricalcolo derivato calcolato dipendenze aggiornamento automatico
concetto: web.stato-derivato
livello: base
prova: compila
vedi: slint.espressioni, slint.collegamento-due-vie

Assegnare un valore con `=` in un callback spezza il binding di quella proprietà: da lì in poi non si ricalcola più.

```rust
slint::slint! {
    #[edition = "1.19"]
    export component Finestra inherits Window {
        in-out property <int> quantita: 1;
        property <float> prezzo: 2.5;
        out property <float> totale: root.quantita * root.prezzo;
        Text { text: "Totale: " + root.totale; }
    }
}
fn main() { Finestra::new().unwrap().run().unwrap(); }
```

## Collegare due proprietà con <=> {#collegamento-due-vie}
sintassi: proprietà <=> altra.proprietà;
cosa: Il collegamento a due vie tiene uguali le due proprietà: chi cambia l’una cambia anche l’altra. Si usa per legare un campo di testo a una variabile.
cerca: two-way binding doppia via collegamento campo testo LineEdit stato sincronizzare
concetto: web.input-controllato
livello: base
prova: compila
vedi: slint.line-edit, slint.binding

Il collegamento vale in entrambi i versi, quindi un `Text` che legge `root.nome` mostra subito quello che scrivi.

```rust
slint::slint! {
    #[edition = "1.19"]
    import { LineEdit } from "std-widgets.slint";
    export component Finestra inherits Window {
        in-out property <string> nome: "Anna";
        VerticalLayout {
            LineEdit { text <=> root.nome; }
            Text { text: "Ciao " + root.nome; }
        }
    }
}
fn main() { Finestra::new().unwrap().run().unwrap(); }
```

## Espressioni, operatori e funzioni numeriche {#espressioni}
sintassi: a ? b : c · "testo" + valore · numero.to-fixed(2) · Math.max(a, b)
cosa: Le espressioni usano gli operatori di tutti i giorni, il ternario `? :`, la somma tra testi e numeri e funzioni come `to-fixed`, `round`, `Math.max`.
cerca: operatori ternario concatena Math max min round to-fixed arrotondare decimali percentuale
livello: base
prova: compila
vedi: slint.binding, slint.condizione-if

I numeri si convertono in testo da soli quando li sommi a una stringa; `to-fixed(2)` fissa le cifre decimali.

```rust
slint::slint! {
    #[edition = "1.19"]
    export component Finestra inherits Window {
        in-out property <float> prezzo: 12.5;
        in-out property <int> quantita: 3;
        property <float> totale: prezzo * quantita;
        Text {
            text: (totale > 30 ? "Spedizione gratis: " : "Totale: ") + totale.to-fixed(2);
            color: totale > 30 ? green : black;
        }
    }
}
fn main() { Finestra::new().unwrap().run().unwrap(); }
```

## Mostrare un elemento solo se serve {#condizione-if}
sintassi: if condizione : Elemento { … }
cosa: `if` davanti a un elemento lo crea quando la condizione è vera e lo toglie quando è falsa, e il layout si riadatta.
cerca: if condizionale visibile nascondere mostrare errore messaggio visible elemento dinamico
concetto: web.condizionale
livello: base
prova: compila
vedi: slint.ciclo-for, slint.espressioni

Per nascondere un elemento senza toglierlo dal layout usa invece la proprietà `visible`.

```rust
slint::slint! {
    #[edition = "1.19"]
    export component Finestra inherits Window {
        in property <string> errore: "Campo obbligatorio";
        VerticalLayout {
            Text { text: "Nome:"; }
            if root.errore != "" : Text { text: root.errore; color: red; }
        }
    }
}
fn main() { Finestra::new().unwrap().run().unwrap(); }
```

## Ripetere un elemento per ogni riga {#ciclo-for}
sintassi: for elemento[indice] in modello : Elemento { … }
cosa: `for` crea un elemento per ogni riga di un modello o di un array; l’indice tra parentesi quadre è facoltativo e parte da 0.
cerca: for ciclo repeater ripetere elenco indice array modello foreach
concetto: web.lista
livello: base
prova: compila
vedi: slint.modello-vec, slint.list-view

Il modello può essere una proprietà `[T]` riempita dal Rust: il ciclo si aggiorna quando le righe cambiano.

```rust
slint::slint! {
    #[edition = "1.19"]
    export component Finestra inherits Window {
        VerticalLayout {
            for nome[indice] in ["Anna", "Marco", "Giulia"] : Text {
                text: (indice + 1) + ". " + nome;
            }
        }
    }
}
fn main() { Finestra::new().unwrap().run().unwrap(); }
```

## Definire una funzione nel componente {#funzione}
sintassi: [public] [pure] function nome(parametro: tipo) -> tipo { … }
cosa: Le funzioni riusano la logica nel `.slint`. `pure` non ha effetti collaterali, `public` rende la funzione chiamabile dal Rust con `invoke_nome()`.
cerca: function pure public funzione helper riuso invoke return logica
concetto: funzione.definisci
livello: medio
prova: esegui
vedi: slint.invoca-callback, slint.callback-puri

Una funzione non è un callback: il Rust non può sostituirla; per scambiare codice tra le due parti usa `callback`.

```rust
slint::slint! {
    #[edition = "1.19"]
    export component Finestra inherits Window {
        in-out property <int> conta: 4;
        pure function doppio(x: int) -> int { return x * 2; }
        public function azzera() { root.conta = 0; }
        Text { text: doppio(root.conta); }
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

## Dichiarare una enumerazione {#enum}
sintassi: export enum Nome { valore1, valore2 }
cosa: Un `enum` elenca i valori ammessi per una proprietà. In Rust il tipo generato si chiama come l’enum e i valori diventano varianti in PascalCase.
cerca: enum enumerazione stato valori ammessi variante Stato::Attivo
concetto: variabile.enumerazione
livello: medio
prova: esegui
vedi: slint.struct-slint, slint.proprieta-in-out

Per usare l’enum dal Rust devi esportarlo con `export`, come i componenti.

```rust
slint::slint! {
    #[edition = "1.19"]
    export enum Stato { attivo, sospeso }
    export component Finestra inherits Window {
        in-out property <Stato> stato: Stato.attivo;
        Text { text: root.stato == Stato.attivo ? "Attivo" : "Sospeso"; }
    }
}
fn main() {
    let finestra = Finestra::new().unwrap();
    finestra.set_stato(Stato::Sospeso);
    println!("{}", finestra.get_stato() == Stato::Sospeso);
}
```

```uscita
true
```

## Cambiare aspetto con gli stati {#stati}
sintassi: states [ nome when condizione: { proprietà: valore; } ]
cosa: Uno stato raggruppa i valori di più proprietà e si attiva quando la sua condizione `when` è vera: più chiaro di tanti ternari sparsi.
cerca: states stato when condizione hover pressed cambia aspetto transizione ternario
concetto: web.stile-condizionale
livello: medio
prova: compila
vedi: slint.animate, slint.touch-area

Se più stati sono veri insieme vince il primo dell’elenco.

```rust
slint::slint! {
    #[edition = "1.19"]
    export component Finestra inherits Window {
        Rectangle {
            background: blue;
            area := TouchArea { }
            states [
                premuto when area.pressed: { background: red; }
            ]
        }
    }
}
fn main() { Finestra::new().unwrap().run().unwrap(); }
```

## Condividere dati con un global {#globale}
sintassi: export global Nome { in-out property <tipo> p; }
cosa: Un `global` è un singleton visibile da tutti i componenti, senza passarlo come proprietà. Dal Rust si raggiunge con `finestra.global::<Nome>()`.
cerca: global singleton dati condivisi impostazioni stato globale Logica global::<>
concetto: web.contesto
livello: medio
prova: esegui
vedi: slint.callback-globale, slint.palette

Un global può avere anche callback e funzioni: è il posto giusto per la logica condivisa tra più finestre.

```rust
slint::slint! {
    #[edition = "1.19"]
    export global Impostazioni { in-out property <string> utente: "ospite"; }
    export component Finestra inherits Window {
        Text { text: "Utente: " + Impostazioni.utente; }
    }
}
fn main() {
    let finestra = Finestra::new().unwrap();
    finestra.global::<Impostazioni>().set_utente("Anna".into());
    println!("{}", finestra.global::<Impostazioni>().get_utente());
}
```

```uscita
Anna
```

## Finestra radice e proprietà di Window {#finestra-radice}
sintassi: export component Nome inherits Window { title: …; width: …; }
cosa: Il componente esportato che apri deve ereditare da `Window` (o `Dialog`). `title`, `width`, `height`, `background`, `icon` e `default-font-size` configurano la finestra.
cerca: Window title width height background icon dimensioni finestra titolo preferred-width no-frame
livello: base
prova: compila
vedi: slint.componente-nuovo, slint.mostra-nascondi

Con un layout dentro la finestra puoi dare solo `preferred-width` e `preferred-height`: la finestra si adatta e resta ridimensionabile.

```rust
slint::slint! {
    #[edition = "1.19"]
    export component Finestra inherits Window {
        title: "Rubrica";
        background: #fafafa;
        preferred-width: 400px;
        preferred-height: 300px;
        Text { text: "Contenuto"; }
    }
}
fn main() { Finestra::new().unwrap().run().unwrap(); }
```
