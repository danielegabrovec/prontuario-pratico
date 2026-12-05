---
argomento: moduli
titolo: Moduli e Cargo
intro: mod, pub e use, i percorsi crate, super e self, i moduli in file e cartelle, Cargo.toml, le dipendenze e i workspace.
---

## Raggruppare il codice in un modulo {#mod-inline}
sintassi: mod nome { … }
cosa: `mod` crea uno spazio dei nomi: le funzioni dentro si chiamano con `modulo::funzione`. Tutto ciò che contiene è privato finché non lo rendi `pub`.
cerca: mod module modulo namespace spazio dei nomi raggruppare path ::
concetto: modulo.pacchetto
livello: base
vedi: rust.mod-pub, rust.mod-file

I nomi dei moduli sono in `snake_case`, come le funzioni.

```rust
mod geometria {
    pub fn area_rettangolo(base: f64, altezza: f64) -> f64 {
        base * altezza
    }
}

println!("{}", geometria::area_rettangolo(3.0, 4.5));
```

```uscita
13.5
```

## Rendere visibile un nome con pub {#mod-pub}
sintassi: pub fn · pub struct · pub campo: Tipo · pub(crate)
cosa: In Rust tutto è privato di default; `pub` espone una funzione, un tipo o un campo fuori dal modulo. `pub(crate)` lo limita al crate corrente.
cerca: pub public privato visibilità campo privato pub(crate) esporre incapsulamento
concetto: modulo.esporta
livello: base
vedi: rust.mod-inline, rust.mod-pub-use

Un campo senza `pub` non si legge né si scrive da fuori: provare `c.saldo` dà l’errore E0616.

```rust
mod conto {
    pub struct Conto {
        pub titolare: String,
        saldo: i32,
    }
    impl Conto {
        pub fn nuovo(titolare: &str) -> Conto {
            Conto { titolare: titolare.to_string(), saldo: 100 }
        }
    }
}
let c = conto::Conto::nuovo("Anna");
println!("{}", c.titolare);
```

```uscita
Anna
```

## Importare un nome con use {#mod-use-percorso}
sintassi: use percorso::Nome;
cosa: `use` porta un nome nell’ambito corrente, così non devi scrivere il percorso completo a ogni uso.
cerca: use import importare HashMap std percorso path scope ambito
concetto: modulo.importa
livello: base
vedi: rust.mod-use-gruppo, rust.mod-use-alias

Per le funzioni si importa di solito il modulo (`use std::fs;` e poi `fs::read`), per i tipi il tipo stesso.

```rust
use std::collections::HashMap;

let mut voti = HashMap::new();
voti.insert("Anna", 28);
println!("{:?}", voti.get("Anna"));
```

```uscita
Some(28)
```

## Importare più nomi con le graffe {#mod-use-gruppo}
sintassi: use std::{collections::HashMap, io::{self, Write}};
cosa: Le graffe raggruppano i nomi con lo stesso inizio del percorso; `self` dentro le graffe importa il modulo stesso.
cerca: use graffe nested import annidati self glob * più nomi gruppo
concetto: modulo.importa-nome
livello: base
vedi: rust.mod-use-percorso

Il glob `use modulo::*;` importa tutto: evitalo, tranne nei test e nei prelude.

```rust
use std::collections::{HashMap, HashSet};
use std::io::{self, Write};

let mut mappa: HashMap<&str, i32> = HashMap::new();
mappa.insert("uno", 1);
let insieme: HashSet<i32> = mappa.values().copied().collect();
let mut uscita = io::stdout();
writeln!(uscita, "{:?}", insieme).unwrap();
```

```uscita
{1}
```

## Dare un altro nome a un import con as {#mod-use-alias}
sintassi: use percorso::Nome as Alias;
cosa: `as` rinomina il nome importato: serve quando due moduli hanno un nome uguale, come i due `Result` di `fmt` e `io`.
cerca: as alias rinominare import conflitto nomi Result fmt io
concetto: modulo.alias
livello: medio
vedi: rust.mod-use-percorso

L’alias vale solo nel file in cui lo scrivi.

```rust
use std::collections::HashMap as Mappa;
use std::fmt::Result as FmtResult;
use std::io::Result as IoResult;

fn a() -> FmtResult {
    Ok(())
}
fn b() -> IoResult<u8> {
    Ok(7)
}
let mut m: Mappa<&str, u32> = Mappa::new();
m.insert("Anna", 3);
println!("{:?} {:?} {:?}", a(), b(), m);
```

```uscita
Ok(()) Ok(7) {"Anna": 3}
```

## Muoversi tra i moduli con crate, super e self {#mod-super-crate}
sintassi: crate::percorso · super::nome · self::nome
cosa: `crate::` parte dalla radice del crate, `super::` sale al modulo genitore, `self::` indica il modulo corrente.
cerca: crate super self percorso assoluto relativo genitore radice modulo path
livello: medio
vedi: rust.mod-inline

`super::` è utile nei moduli di test, per usare le funzioni del modulo che stai provando.

```rust
const COGNOME: &str = "Bianchi";

mod rubrica {
    pub fn completo() -> String {
        format!("Anna {}", super::COGNOME)
    }
    pub mod stampa {
        pub fn riga() -> String {
            format!("-> {}", crate::rubrica::completo())
        }
    }
}
fn main() {
    println!("{}", rubrica::stampa::riga());
}
```

```uscita
-> Anna Bianchi
```

## Riesportare un nome con pub use {#mod-pub-use}
sintassi: pub use percorso::Nome;
cosa: `pub use` rende disponibile un nome interno anche da fuori, a un percorso più corto: si usa per costruire l’API pubblica di una libreria.
cerca: pub use re-export riesportare api pubblica facade percorso corto
concetto: modulo.riesporta
livello: medio
vedi: rust.mod-pub, rust.mod-file

In una libreria, `lib.rs` riesporta i tipi principali così gli utenti scrivono `mia_lib::Tipo` senza conoscere la struttura interna.

```rust
mod interno {
    pub mod calcoli {
        pub fn doppio(x: i32) -> i32 {
            x * 2
        }
    }
}
pub use interno::calcoli::doppio;

fn main() {
    println!("{}", doppio(21));
}
```

```uscita
42
```

## Spostare un modulo in un altro file {#mod-file}
sintassi: mod nome; → file nome.rs
cosa: `mod nome;` senza corpo dice al compilatore di cercare il codice in `nome.rs` accanto al file corrente (oppure in `nome/mod.rs`).
cerca: mod file nome.rs mod.rs dichiarare modulo file separato dividere codice
concetto: modulo.pacchetto
livello: base
vedi: rust.mod-cartelle

Senza la riga `mod nome;` il file `nome.rs` viene ignorato: Rust non scopre i moduli da solo.

```text prepara
// file: utile.rs
pub fn saluta(nome: &str) -> String {
    format!("Ciao {nome}")
}
```

```rust
mod utile;

fn main() {
    println!("{}", utile::saluta("Anna"));
}
```

```uscita
Ciao Anna
```

## Organizzare i moduli in cartelle {#mod-cartelle}
sintassi: src/nome.rs + src/nome/figlio.rs
cosa: Un modulo con sotto-moduli prende un file `nome.rs` e una cartella `nome/` con i figli; i moduli si dichiarano con `mod` nel file genitore.
cerca: struttura cartelle src main.rs lib.rs mod.rs layout progetto sotto-moduli albero
livello: medio
prova: doc
vedi: rust.mod-file

Lo stile vecchio con `nome/mod.rs` funziona ancora, ma `nome.rs` più la cartella `nome/` è quello consigliato.

```text
rubrica/
├── Cargo.toml
└── src/
    ├── main.rs         (mod contatti;)
    ├── contatti.rs     (mod modello;)
    └── contatti/
        └── modello.rs
```

## Descrivere il progetto in Cargo.toml {#mod-cargo-toml}
sintassi: [package] · [dependencies]
cosa: `Cargo.toml` contiene nome, versione ed edizione del progetto e l’elenco delle dipendenze con la versione richiesta.
cerca: Cargo.toml manifest package name version edition dependencies configurazione
concetto: build.configurazione
livello: base
prova: sintassi
vedi: rust.mod-cargo-aggiungi, rust.mod-cargo-dipendenze

`rand = "0.10"` significa «0.10 o una versione compatibile»: `cargo update` può salire fino alla 0.11 esclusa.

```toml
[package]
name = "rubrica"
version = "0.1.0"
edition = "2024"

[dependencies]
rand = "0.10"
serde = { version = "1", features = ["derive"] }
```

## Aggiungere una dipendenza con cargo add {#mod-cargo-aggiungi}
sintassi: cargo add crate · cargo add crate --features f · cargo remove crate
cosa: `cargo add` scrive la dipendenza in `Cargo.toml` con l’ultima versione; `--features` attiva le funzioni opzionali e `cargo remove` la toglie.
cerca: cargo add remove dipendenza crate crates.io features installare pacchetto
concetto: build.aggiungi-dipendenza
livello: base
prova: fermo
vedi: rust.mod-cargo-toml, rust.mod-cargo-dipendenze

Il comando scarica da crates.io e aggiorna anche `Cargo.lock`, che fissa le versioni esatte.

```bash
cargo add rand
cargo add serde --features derive
cargo remove rand
```

## Scegliere l’origine delle dipendenze {#mod-cargo-dipendenze}
sintassi: crate = { path = "…" } · { git = "…" } · [dev-dependencies]
cosa: Una dipendenza può venire da crates.io (versione), da una cartella locale (`path`) o da un repository (`git`); `[dev-dependencies]` vale solo per test ed esempi.
cerca: path git dev-dependencies build-dependencies versione locale repository dipendenze
livello: medio
prova: sintassi
vedi: rust.mod-cargo-toml, rust.mod-cargo-workspace

Per i crate pubblicati, `path` e `git` vanno accompagnati da una `version`.

```toml
[dependencies]
regex = "1.10"
utilita = { path = "../utilita" }
rand = { git = "https://github.com/rust-random/rand" }

[dev-dependencies]
pretty_assertions = "1"
```

## Raggruppare più crate in un workspace {#mod-cargo-workspace}
sintassi: [workspace] members = ["a", "b"]
cosa: Un workspace riunisce più crate in un solo repository con un unico `Cargo.lock` e una sola cartella `target`; le dipendenze comuni si dichiarano una volta.
cerca: workspace members monorepo più crate workspace.dependencies resolver condivise
concetto: build.workspace
livello: avanzato
prova: sintassi
vedi: rust.mod-cargo-dipendenze

Un membro usa la dipendenza del workspace con `serde.workspace = true`.

```toml
[workspace]
members = ["app", "libreria"]
resolver = "3"

[workspace.dependencies]
serde = { version = "1", features = ["derive"] }
```
