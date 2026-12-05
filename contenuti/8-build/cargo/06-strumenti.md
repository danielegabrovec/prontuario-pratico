---
argomento: strumenti
titolo: Strumenti: fmt, clippy, doc, install e rustup
intro: Formattare, controllare lo stile, generare la documentazione, installare programmi e gestire le versioni di Rust.
---

## Formattare il codice con cargo fmt {#fmt}
sintassi: cargo fmt [--all]
cosa: Riscrive i sorgenti con lo stile ufficiale di Rust, usando `rustfmt`. Le opzioni stanno in un file `rustfmt.toml` nella radice. In un workspace aggiungi `--all`.
cerca: fmt rustfmt formattare stile indentazione codice formattazione automatica rustfmt.toml
concetto: build.formatta
livello: base
vedi: rust.debug-fmt, cargo.fmt-check
prova: sintassi

Lanciarlo prima di ogni commit evita discussioni sullo stile.

```bash
cargo fmt
```

## Controllare la formattazione senza modificare {#fmt-check}
sintassi: cargo fmt --check
cosa: Mostra le differenze rispetto allo stile ufficiale senza scrivere nulla. Se ci sono differenze esce con un errore, quindi è adatto alla CI.
cerca: fmt check ci verifica formattazione differenze diff errore pipeline github actions
livello: medio
vedi: cargo.fmt
prova: sintassi

Il comando richiede il componente `rustfmt`: `rustup component add rustfmt`.

```bash
cargo fmt --check
```

## Cercare problemi di stile con cargo clippy {#clippy}
sintassi: cargo clippy
cosa: Esegue centinaia di controlli in più rispetto al compilatore: codice inutilmente complicato, errori probabili, pratiche poco idiomatiche. Ogni avviso spiega come correggere.
cerca: clippy lint avvisi suggerimenti stile idiomatico analisi statica warning qualità codice
concetto: build.lint
livello: base
vedi: rust.debug-clippy, cargo.clippy-deny
prova: sintassi

Il comando richiede il componente `clippy`: `rustup component add clippy`.

```bash
cargo clippy
```

## Trasformare gli avvisi di clippy in errori {#clippy-deny}
sintassi: cargo clippy --all-targets -- -D warnings
cosa: Con `-D warnings` ogni avviso diventa un errore e il comando fallisce. `--all-targets` controlla anche test, esempi e benchmark, non solo il programma.
cerca: clippy deny warnings errori ci all-targets pipeline avvisi bloccare fallire -D
livello: medio
vedi: cargo.clippy, rust.debug-avvisi
prova: sintassi

Le opzioni dopo `--` vanno al compilatore, non a Cargo.

```bash
cargo clippy --all-targets -- -D warnings
```

## Applicare i suggerimenti con cargo fix {#fix}
sintassi: cargo fix · cargo clippy --fix · cargo fix --edition
cosa: Applica da solo le correzioni che il compilatore (o clippy) è certo di poter fare, come togliere import inutilizzati. Con `--edition` prepara il passaggio all’edizione successiva.
cerca: fix correggere automatico suggerimenti avvisi import inutilizzati edition migrare allow-dirty
livello: medio
vedi: cargo.edition, cargo.clippy
prova: sintassi

Con file non salvati in Git si rifiuta di partire: aggiungi `--allow-dirty` solo se sai cosa stai facendo.

```bash
cargo fix
cargo clippy --fix
```

## Generare la documentazione con cargo doc {#doc}
sintassi: cargo doc [--open] [--no-deps]
cosa: Costruisce il sito di documentazione dai commenti `///` del progetto e delle sue dipendenze, in `target/doc`. Con `--open` lo apre nel browser.
cerca: doc documentazione rustdoc genera sito html open no-deps commenti api docs
concetto: build.documentazione
livello: base
vedi: rust.doc-commento, cargo.doctest
prova: sintassi

Con `--no-deps` si salta la documentazione delle librerie esterne: più veloce.

```bash
cargo doc --open --no-deps
```

## Installare un programma con cargo install {#install}
sintassi: cargo install crate [--locked] · cargo install --path .
cosa: Scarica il crate, lo compila in modalità release e mette il programma nella cartella `~/.cargo/bin` (su Windows `%USERPROFILE%\.cargo\bin`), che deve essere nel `PATH`.
cerca: install installare programma binario strumento globale ripgrep cargo bin path locked uninstall
concetto: build.installa-strumento
livello: medio
vedi: npm.install-globale, cargo.cargo-watch
prova: fermo

Aggiungi `--locked` per usare le versioni delle dipendenze scelte dall’autore. Per togliere il programma usa `cargo uninstall`.

```bash
cargo install ripgrep
cargo install --path .
```

## Gestire le versioni di Rust con rustup {#rustup-toolchain}
sintassi: rustup update · rustup toolchain install nome · cargo +nome comando
cosa: `rustup` installa e aggiorna il compilatore e gli strumenti. `stable` è la versione normale; `nightly` quella sperimentale. Con `cargo +nightly` scegli la versione per un solo comando.
cerca: rustup toolchain stable nightly beta aggiornare update versione compilatore override installare rust
livello: base
vedi: cargo.rustup-target
prova: fermo

`rustup override set nightly` fissa la versione per la cartella corrente.

```bash
rustup update
rustup toolchain list
rustup toolchain install nightly
cargo +nightly build
```

## Compilare per un’altra piattaforma {#rustup-target}
sintassi: rustup target add bersaglio · cargo build --target bersaglio
cosa: Un target è la piattaforma per cui compili. Con `rustup target add` scarichi la libreria standard del bersaglio, poi `--target` lo seleziona. Il risultato va in `target/bersaglio/`.
cerca: target cross compilazione wasm32 wasm webassembly aarch64 linux windows piattaforma architettura
livello: avanzato
vedi: cargo.rustup-toolchain, cargo.cfg-piattaforma
prova: fermo

Per un programma nativo di un altro sistema serve spesso anche il collegatore adatto, e rustup non lo installa.

```bash
rustup target list --installed
rustup target add wasm32-unknown-unknown
cargo build --target wasm32-unknown-unknown
```

## Ricompilare a ogni modifica con cargo-watch {#cargo-watch}
sintassi: cargo watch -x comando
cosa: `cargo-watch` è un programma esterno: osserva i file e rilancia il comando di Cargo a ogni salvataggio. Si installa con `cargo install cargo-watch`.
cerca: watch cargo-watch ricompilare automatico salvataggio hot reload rilanciare osservare bacon
concetto: build.osserva
livello: medio
vedi: cargo.install, cargo.run
prova: fermo

Esiste anche `bacon`, un’alternativa che mostra gli errori in una vista del terminale sempre aggiornata.

```bash
cargo install cargo-watch
cargo watch -x run
cargo watch -x check -x test
```

## Aggiornare le versioni con cargo-edit {#cargo-edit}
sintassi: cargo upgrade [--incompatible] · cargo set-version --bump livello
cosa: `cargo-edit` aggiunge comandi per modificare `Cargo.toml`. `cargo upgrade` riscrive le versioni delle dipendenze con le ultime pubblicate; `cargo set-version` alza la versione del pacchetto.
cerca: cargo-edit upgrade set-version aggiornare versioni cargo.toml bump incompatible strumento esterno
livello: medio
vedi: cargo.update, cargo.add
prova: fermo

`cargo add` e `cargo remove` fanno parte di Cargo: il pacchetto esterno serve per gli altri comandi.

```bash
cargo install cargo-edit
cargo upgrade
cargo set-version --bump minor
```
