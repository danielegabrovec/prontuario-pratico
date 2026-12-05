---
argomento: progetto
titolo: Il progetto e Cargo.toml
intro: Creare un progetto, compilarlo ed eseguirlo, e conoscere la sezione package di Cargo.toml.
---

## Creare un progetto con cargo new {#new}
sintassi: cargo new nome
cosa: Crea una cartella `nome` con `Cargo.toml`, `src/main.rs` con un «Hello, world!» e, se non sei già in un repository, anche un repository Git con `.gitignore`.
cerca: new nuovo progetto creare binario applicazione scaffold main.rs inizializza git
concetto: build.crea-progetto
livello: base
vedi: rust.cargo-new, npm.init-veloce, cargo.new-lib
prova: sintassi

Il nome del pacchetto diventa quello dell’eseguibile.

```bash
cargo new rubrica
cd rubrica
cargo run
```

## Creare una libreria con --lib {#new-lib}
sintassi: cargo new --lib nome
cosa: Crea un progetto che contiene `src/lib.rs` al posto di `src/main.rs`: non produce un programma ma una libreria che altri pacchetti possono usare.
cerca: lib libreria crate library creare riutilizzabile lib.rs pacchetto senza main
livello: base
vedi: cargo.new, cargo.struttura
prova: sintassi

Un pacchetto può avere insieme `src/lib.rs` e `src/main.rs`: il programma usa la libreria.

```bash
cargo new --lib rubrica-core
```

## Usare Cargo in una cartella già esistente {#init}
sintassi: cargo init [--lib]
cosa: Come `cargo new`, ma lavora nella cartella corrente: aggiunge `Cargo.toml` e `src/` senza crearne una nuova. Il nome del pacchetto è quello della cartella.
cerca: init cartella esistente corrente inizializzare progetto già iniziato aggiungere cargo
livello: base
vedi: cargo.new
prova: sintassi

I file che esistono già non vengono toccati.

```bash
mkdir rubrica
cd rubrica
cargo init
```

## Come è fatto un progetto Cargo {#struttura}
sintassi: Cargo.toml · src/ · tests/ · examples/ · benches/ · target/
cosa: Cargo si aspetta file in posti precisi: i sorgenti in `src/`, i test di integrazione in `tests/`, gli esempi in `examples/`. Tutto ciò che compila finisce in `target/`.
cerca: struttura cartelle layout src tests examples benches target gitignore file progetto
livello: base
vedi: cargo.new, cargo.clean
prova: doc

`target/` è generata e non va salvata in Git: `cargo new` la mette già nel `.gitignore`.

```text
rubrica/
├── Cargo.toml
├── Cargo.lock
├── src/
│   ├── main.rs
│   ├── lib.rs
│   └── bin/
├── tests/
├── examples/
├── benches/
└── target/
```

## La sezione [package] di Cargo.toml {#package}
sintassi: [package] name · version · edition
cosa: Descrive il pacchetto: `name` e `version` sono obbligatori, `edition` sceglie la versione del linguaggio. È il primo blocco di ogni `Cargo.toml`.
cerca: Cargo.toml package name version edition manifesto configurazione metadati file
concetto: build.configurazione
livello: base
vedi: rust.mod-cargo-toml, npm.package-minimo, cargo.metadati
prova: sintassi

Il nome può contenere lettere, cifre, trattini e trattini bassi.

```toml
[package]
name = "rubrica"
version = "0.1.0"
edition = "2024"

[dependencies]
```

## Scegliere l’edizione 2024 {#edition}
sintassi: edition = "2024" · rust-version = "1.85"
cosa: L’edizione fissa le regole del linguaggio usate dal pacchetto, e si può cambiare per ogni pacchetto. `rust-version` indica il compilatore minimo: la 2024 richiede Rust 1.85.
cerca: edition edizione 2024 2021 2018 rust-version compilatore minimo msrv migrare cargo fix
livello: medio
vedi: cargo.package, cargo.fix
prova: sintassi

Per passare a una nuova edizione lancia `cargo fix --edition`, poi cambia il valore in `Cargo.toml`.

```toml
[package]
name = "rubrica"
version = "0.1.0"
edition = "2024"
rust-version = "1.85"
```

## Compilare con cargo build {#build}
sintassi: cargo build
cosa: Compila il progetto in modalità debug (veloce da compilare, lenta da eseguire) e scrive il risultato in `target/debug/`. Non esegue il programma.
cerca: build compilare debug target eseguibile binario exe compilazione cargo
concetto: build.compila
livello: base
vedi: rust.cargo-build, cargo.release, cargo.check
prova: sintassi

Su Windows l’eseguibile è `target/debug/rubrica.exe`.

```bash
cargo build
```

## Controllare gli errori con cargo check {#check}
sintassi: cargo check
cosa: Analizza il codice e segnala errori e avvisi senza produrre l’eseguibile. È molto più veloce di `cargo build`, quindi è il comando da lanciare mentre scrivi.
cerca: check controllo errori veloce senza compilare tipi borrow checker rapido editor
concetto: build.controlla
livello: base
vedi: rust.cargo-check, cargo.build, cargo.clippy
prova: sintassi

Gli editor come VS Code con rust-analyzer lo lanciano per te a ogni salvataggio.

```bash
cargo check
```

## Compilare e avviare con cargo run {#run}
sintassi: cargo run
cosa: Compila, se serve, e lancia subito il programma. È il comando di tutti i giorni durante lo sviluppo.
cerca: run eseguire avviare lanciare programma compila ed esegue main
concetto: build.esegui
livello: base
vedi: rust.cargo-run, cargo.argomenti, npm.start
prova: sintassi

Cargo stampa su stderr le righe di compilazione: l’output del tuo programma sta su stdout.

```bash
cargo run
```

## Passare argomenti a cargo run {#argomenti}
sintassi: cargo run [opzioni di cargo] -- argomenti
cosa: Ciò che segue `--` arriva al tuo programma, il resto è per Cargo. Con `--bin nome` scegli il programma se il pacchetto ne ha più di uno.
cerca: argomenti argv doppio trattino bin nome release opzioni passare programma
livello: base
vedi: cargo.run, cargo.release
prova: sintassi

Senza `--` Cargo interpreta le opzioni come sue.

```bash
cargo run -- Anna Bianchi
cargo run --release -- --verbose
cargo run --bin esporta
```

## Compilare ottimizzato con --release {#release}
sintassi: cargo build --release
cosa: Compila con le ottimizzazioni e scrive il risultato in `target/release/`. Il programma è molto più veloce, ma la compilazione è più lunga. Si usa per misurare e distribuire.
cerca: release ottimizzato produzione veloce opt-level distribuire build finale target
concetto: build.compila-release
livello: base
vedi: rust.cargo-release, cargo.profile-opt, npm.vite-build
prova: sintassi

Per cambiare le opzioni di ottimizzazione si modifica il profilo `release` in `Cargo.toml`.

```bash
cargo build --release
cargo run --release
```

## Eliminare i file compilati con cargo clean {#clean}
sintassi: cargo clean [--release] [-p pacchetto]
cosa: Cancella la cartella `target/`, o solo una parte di essa. Libera spazio su disco, che nei progetti grandi arriva a diversi gigabyte, e forza una compilazione da zero.
cerca: clean pulire target cancellare spazio disco compilazione da zero cache build
concetto: build.pulisci
livello: base
vedi: cargo.build, cargo.struttura
prova: fermo

Le librerie scaricate restano in cache: dopo `cargo clean` si ricompila tutto, ma non si riscarica niente.

```bash
cargo clean
cargo clean --release
```
