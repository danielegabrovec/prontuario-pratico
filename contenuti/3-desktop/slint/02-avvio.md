---
argomento: avvio
titolo: Avvio e struttura del progetto
intro: Creare il progetto, aggiungere Slint, descrivere la finestra nella macro o in un file .slint e aprirla.
---

## Creare un progetto con Slint {#crea-progetto}
sintassi: cargo new nome && cargo add slint
cosa: Un progetto Rust normale con la dipendenza `slint`: non serve altro strumento per compilare ed eseguire.
cerca: cargo new cargo add nuovo progetto iniziare installare primo programma
concetto: build.crea-progetto
livello: base
prova: fermo
vedi: slint.cargo-toml, slint.macro, cargo.new, cargo.add

Le prime compilazioni sono lunghe perché Cargo costruisce anche il motore grafico; quelle successive sono rapide.

```bash
cargo new rubrica
cd rubrica
cargo add slint
cargo run
```

## Dichiarare la dipendenza slint {#cargo-toml}
sintassi: slint = "1"
cosa: In `[dependencies]` serve solo il crate `slint`: finestra, renderer e controlli sono già inclusi nelle feature predefinite.
cerca: Cargo.toml dipendenze crate versione slint-build build-dependencies cannot find macro slint
concetto: build.aggiungi-dipendenza
livello: base
prova: sintassi
vedi: slint.crea-progetto, slint.build-rs, cargo.dependencies, cargo.add-dev

Per l’interfaccia in file `.slint` aggiungi anche `slint-build = "1"` in `[build-dependencies]`.

```toml
[package]
name = "rubrica"
version = "0.1.0"
edition = "2024"

[dependencies]
slint = "1"

[build-dependencies]
slint-build = "1"
```

## Descrivere la finestra con la macro slint! {#macro}
sintassi: slint::slint! { … }
cosa: La macro compila a tempo di compilazione il codice `.slint` scritto dentro il `.rs` e genera una struct con lo stesso nome del componente esportato.
cerca: macro slint! inline hello world finestra ciao mondo edition componente Window
concetto: avvio.ciao-mondo
livello: base
prova: compila
vedi: slint.run-finestra, slint.build-rs

`#[edition = "1.19"]` all’inizio della macro attiva il comportamento del linguaggio della versione 1.19; senza, il compilatore avvisa. Per interfacce grandi passa ai file `.slint`.

```rust
slint::slint! {
    #[edition = "1.19"]
    export component Saluto inherits Window {
        title: "Ciao";
        Text { text: "Ciao dalla rubrica"; }
    }
}

fn main() {
    Saluto::new().unwrap().run().unwrap();
}
```

## Struttura di un progetto con file .slint {#struttura}
cosa: L’interfaccia sta in `ui/*.slint`, `build.rs` la compila e `main.rs` usa le struct generate; `Cargo.toml` elenca `slint` e `slint-build`.
cerca: cartelle struttura progetto ui build.rs main.rs file slint organizzare
livello: base
prova: doc
vedi: slint.build-rs, slint.include-modules

Con una macro non servono né `build.rs` né `slint-build`: scegli il file `.slint` quando l’interfaccia cresce.

```text
rubrica/
├─ Cargo.toml        slint e slint-build
├─ build.rs          compila ui/app.slint
├─ ui/
│  └─ app.slint      componenti, struct, callback
└─ src/
   └─ main.rs        slint::include_modules!()
```

## Compilare i file .slint con build.rs {#build-rs}
sintassi: slint_build::compile_with_config(file, configurazione)
cosa: Lo script di compilazione traduce `ui/app.slint` in codice Rust. `CompilerConfiguration` sceglie edizione e stile dei controlli.
cerca: build.rs slint_build compile CompilerConfiguration with_edition with_style
livello: base
prova: doc
vedi: slint.include-modules, slint.stile-compilazione

Ogni modifica a un file `.slint` fa rieseguire `build.rs`: Cargo sa quali file guardare grazie alle direttive che scrive `slint-build`.

```rust
fn main() {
    let configurazione = slint_build::CompilerConfiguration::new()
        .with_edition((1, 19))
        .with_style("fluent".into());
    slint_build::compile_with_config("ui/app.slint", configurazione)
        .expect("errore nella compilazione di app.slint");
}
```

## Importare i componenti generati {#include-modules}
sintassi: slint::include_modules!();
cosa: Inserisce in `main.rs` il codice generato da `build.rs`: da quel momento i componenti esportati dal `.slint` sono struct Rust.
cerca: include_modules generated codice generato export component MainWindow new cannot find type
livello: base
prova: doc
vedi: slint.build-rs, slint.run-finestra

Nel `.slint` il componente deve essere `export`: solo quelli esportati diventano struct. Se il compilatore dice «cannot find type», manca l’`export` o la riga `include_modules!`.

```rust
slint::include_modules!();

fn main() -> Result<(), slint::PlatformError> {
    let finestra = FinestraPrincipale::new()?;
    finestra.run()
}
```

## Aprire la finestra e restare in ascolto {#run-finestra}
sintassi: finestra.run()
cosa: `run` mostra la finestra e avvia il ciclo degli eventi: ritorna solo quando l’ultima finestra viene chiusa. `new` e `run` restituiscono `Result`.
cerca: run show event loop ciclo eventi PlatformError ritorna chiusura finestra main Result
concetto: avvio.punto-ingresso
livello: base
prova: compila
vedi: slint.mostra-nascondi, slint.macro

Il `?` sul `main` evita gli `unwrap`: se la piattaforma non riesce ad aprire la finestra, il programma termina con l’errore stampato.

```rust
slint::slint! {
    #[edition = "1.19"]
    export component Finestra inherits Window { }
}

fn main() -> Result<(), slint::PlatformError> {
    let finestra = Finestra::new()?;
    finestra.run()
}
```
