---
argomento: debug
titolo: Debug e strumenti
intro: RUST_BACKTRACE, backtrace e panic hook, cfg di debug, clippy, fmt, miri e flamegraph, il debugger e i log con log ed env_logger.
---

## Vedere la traccia di un panico con RUST_BACKTRACE {#debug-backtrace}
sintassi: RUST_BACKTRACE=1 cargo run
cosa: Con la variabile d’ambiente `RUST_BACKTRACE=1` un panico stampa anche la catena delle funzioni chiamate; con `full` aggiunge i dettagli dei frame.
cerca: RUST_BACKTRACE backtrace panic traccia stack variabile ambiente full env PowerShell
concetto: errore.traccia
livello: base
prova: sintassi
vedi: rust.debug-backtrace-codice, rust.dbg-macro

In PowerShell si imposta con `$env:RUST_BACKTRACE = "1"` prima di `cargo run`.

```bash
RUST_BACKTRACE=1 cargo run
RUST_BACKTRACE=full cargo run
```

## Catturare lo stack di chiamate nel codice {#debug-backtrace-codice}
sintassi: Backtrace::force_capture()
cosa: `std::backtrace::Backtrace` raccoglie la catena di chiamate in un punto qualsiasi, anche senza panico: si può stampare nei log o allegare a un errore.
cerca: Backtrace force_capture capture stack trace chiamate log diagnostica std::backtrace
concetto: errore.traccia
livello: avanzato
vedi: rust.debug-backtrace

`capture()` rispetta `RUST_BACKTRACE`, `force_capture()` no. Il testo cambia da sistema a sistema: non confrontarlo.

```rust
use std::backtrace::Backtrace;

fn interna() -> String {
    Backtrace::force_capture().to_string()
}
let traccia = interna();
println!("traccia non vuota: {}", !traccia.is_empty());
```

```uscita
traccia non vuota: true
```

## Personalizzare il messaggio di panico con un hook {#debug-panic-hook}
sintassi: std::panic::set_hook(Box::new(|info| { … }))
cosa: `set_hook` sostituisce il codice che gira a ogni panico: puoi scrivere il messaggio nel formato che preferisci, in un file di log o in un servizio di segnalazione.
cerca: set_hook panic hook PanicHookInfo messaggio personalizzato take_hook log crash
livello: avanzato
vedi: rust.debug-backtrace-codice, rust.errore-catch-unwind

Il hook non impedisce il panico: serve a segnalarlo. Per annullarlo usa `catch_unwind`.

```rust
std::panic::set_hook(Box::new(|info| {
    let motivo = info.payload().downcast_ref::<&str>().unwrap_or(&"sconosciuto");
    println!("panico: {motivo}");
}));
let _ = std::panic::catch_unwind(|| panic!("guasto"));
```

```uscita
panico: guasto
```

## Eseguire codice solo nelle build di debug {#debug-cfg}
sintassi: cfg!(debug_assertions) · #[cfg(debug_assertions)]
cosa: `debug_assertions` è attivo in `cargo build` e spento in `--release`: `cfg!` lo legge come booleano, `#[cfg]` include o esclude il codice.
cerca: cfg debug_assertions release build condizionale compilazione debug_assert profilo
livello: medio
vedi: rust.test-assert-vero

Le asserzioni `debug_assert!` e i controlli di overflow dei numeri sono attivi solo in questa modalità.

```rust
if cfg!(debug_assertions) {
    println!("build di sviluppo");
} else {
    println!("build release");
}
```

```uscita
build di sviluppo
```

## Trovare problemi di stile con cargo clippy {#debug-clippy}
sintassi: cargo clippy
cosa: `clippy` è un linter con centinaia di controlli: segnala codice poco idiomatico, errori probabili e giri inutili, e spesso propone la correzione.
cerca: clippy lint stile warnings cargo clippy fix deny controllo qualità codice
concetto: build.lint
livello: base
prova: fermo
vedi: rust.debug-fmt, rust.debug-avvisi

Con `-D warnings` ogni avviso diventa un errore: è la forma usata nella CI.

```bash
cargo clippy
cargo clippy --fix
cargo clippy -- -D warnings
```

## Formattare il codice con cargo fmt {#debug-fmt}
sintassi: cargo fmt
cosa: `cargo fmt` riscrive i sorgenti con lo stile ufficiale (`rustfmt`); con `-- --check` non modifica niente e fallisce se c’è codice da riformattare.
cerca: rustfmt cargo fmt formattare stile indentazione check formattazione automatica
concetto: build.formatta
livello: base
prova: fermo
vedi: rust.debug-clippy

Le opzioni (larghezza della riga, per esempio) vanno in un file `rustfmt.toml` nella radice del progetto.

```bash
cargo fmt
cargo fmt -- --check
```

## Trasformare gli avvisi in errori {#debug-avvisi}
sintassi: RUSTFLAGS="-D warnings" cargo build · #![deny(warnings)]
cosa: Gli avvisi del compilatore non fermano la build; con `-D warnings` (da riga di comando) o `#![deny(warnings)]` (nel codice) diventano errori, così non si accumulano.
cerca: warnings avvisi deny RUSTFLAGS -D warnings allow warn lint compilatore errori
concetto: debug.avvisi
livello: medio
prova: fermo
vedi: rust.debug-clippy

In locale lascia gli avvisi come tali e blocca la build solo nella CI.

```bash
RUSTFLAGS="-D warnings" cargo build
cargo clippy -- -D warnings
```

## Cercare comportamenti indefiniti con Miri {#debug-miri}
sintassi: cargo +nightly miri test
cosa: Miri è un interprete che esegue il codice controllando ogni accesso alla memoria: trova letture fuori limite, uso dopo la liberazione e altri errori nel codice `unsafe`.
cerca: miri unsafe undefined behavior comportamento indefinito memoria nightly sanitizer
livello: avanzato
prova: fermo
vedi: rust.debug-backtrace

Serve il compilatore nightly (`rustup +nightly component add miri`) ed è molto più lento dei test normali.

```bash
rustup +nightly component add miri
cargo +nightly miri test
```

## Trovare le parti lente con un flamegraph {#debug-flamegraph}
sintassi: cargo flamegraph
cosa: `cargo flamegraph` esegue il programma con un profiler e produce un grafico SVG: le barre più larghe sono le funzioni in cui si passa più tempo.
cerca: flamegraph profilo performance profiler lento ottimizzare perf svg release
concetto: debug.profila
livello: avanzato
prova: fermo
vedi: rust.debug-backtrace

Si installa con `cargo install flamegraph`. Profila sempre una build `--release`, con i simboli di debug attivi nel profilo.

```bash
cargo install flamegraph
cargo flamegraph --release
```

## Fermare il programma con un debugger {#debug-debugger}
sintassi: rust-gdb target/debug/programma · rust-lldb …
cosa: `rust-gdb` e `rust-lldb` sono i debugger di sempre con i visualizzatori per `String`, `Vec` e `Option`; in VS Code lo stesso lavoro si fa con l’estensione CodeLLDB e i punti di interruzione.
cerca: debugger gdb lldb breakpoint punto interruzione CodeLLDB VS Code step
concetto: debug.breakpoint
livello: medio
prova: fermo
vedi: rust.dbg-macro

Compila senza `--release`: le ottimizzazioni spostano e cancellano le righe che vuoi seguire.

```bash
cargo build
rust-gdb target/debug/rubrica
```

## Scrivere log con livelli usando log ed env_logger {#debug-log}
sintassi: info!("…") · debug!("…") · error!("…") · env_logger::init()
cosa: Il crate `log` offre le macro `error!`, `warn!`, `info!`, `debug!`, `trace!`; `env_logger` le mostra filtrate dalla variabile `RUST_LOG`.
cerca: log env_logger RUST_LOG livelli info debug error warn trace crate logging
concetto: debug.log-livelli
livello: medio
prova: fermo
vedi: rust.debug-tempo

Aggiungi i crate con `cargo add log env_logger` e lancia `RUST_LOG=debug cargo run`: senza la variabile compaiono solo gli `error!`.

```rust
use log::{debug, error, info};

fn main() {
    env_logger::init();
    info!("avvio");
    debug!("valore = {}", 42);
    error!("qualcosa è andato storto");
}
```

## Misurare un blocco di codice con una funzione {#debug-tempo}
sintassi: fn misura<T>(nome: &str, lavoro: impl FnOnce() -> T) -> T
cosa: Una funzione di aiuto prende il lavoro come closure, lo esegue e stampa quanto ci ha messo: si riusa su qualsiasi pezzo di codice. Per i log strutturati esiste il crate `tracing` con gli span.
cerca: misurare durata blocco closure cronometro performance Instant elapsed log tempo benchmark wrapper
concetto: debug.misura-pezzo
livello: base
uscita: varia
vedi: rust.time-instant

Misura sempre con `--release`: in debug il codice è molto più lento. Per confronti seri usa un benchmark vero (`criterion`).

```rust
use std::time::Instant;

fn misura<T>(nome: &str, lavoro: impl FnOnce() -> T) -> T {
    let inizio = Instant::now();
    let risultato = lavoro();
    println!("{nome}: {:?}", inizio.elapsed());
    risultato
}

let somma: u64 = misura("somma", || (1..=1_000_000).sum());
println!("risultato {somma}");
```
