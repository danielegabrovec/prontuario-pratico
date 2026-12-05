---
argomento: workspace
titolo: Workspace
intro: Gestire più pacchetti nello stesso repository, con un solo Cargo.lock e una sola cartella target.
---

## Creare un workspace con [workspace] {#workspace-toml}
sintassi: [workspace] members = ["cartella/*"]
cosa: Il `Cargo.toml` della radice elenca i pacchetti del progetto. Tutti condividono `Cargo.lock` e la cartella `target/`, quindi le librerie comuni si compilano una volta sola.
cerca: workspace members monorepo più pacchetti crate resolver radice virtuale cargo.toml
concetto: build.workspace
livello: medio
vedi: rust.mod-cargo-workspace, npm.workspaces, cargo.workspace-struttura
prova: sintassi

Senza una sezione `[package]` il workspace è «virtuale»: la radice non è un pacchetto.

```toml
[workspace]
resolver = "3"
members = ["crates/*"]
```

## Come è fatto un workspace {#workspace-struttura}
sintassi: radice con [workspace] + una cartella per pacchetto
cosa: La radice contiene solo il `Cargo.toml` del workspace. Ogni pacchetto sta in una sua cartella, con il suo `Cargo.toml` e i suoi sorgenti. `Cargo.lock` e `target/` stanno nella radice.
cerca: struttura cartelle layout workspace crates libreria binario organizzazione progetto grande
livello: medio
vedi: cargo.workspace-toml
prova: doc

Una disposizione comune: le librerie in `crates/` e il programma finale accanto a esse.

```text
rubrica/
├── Cargo.toml
├── Cargo.lock
├── target/
└── crates/
    ├── rubrica-core/
    │   ├── Cargo.toml
    │   └── src/lib.rs
    └── rubrica-cli/
        ├── Cargo.toml
        └── src/main.rs
```

## Condividere nome, versione ed edizione {#workspace-package}
sintassi: [workspace.package] · version.workspace = true
cosa: I dati comuni si scrivono una volta in `[workspace.package]` nella radice. Nei pacchetti si richiamano con `campo.workspace = true`.
cerca: workspace.package version edition license condividere metadati comuni pacchetti ereditare
livello: medio
vedi: cargo.workspace-toml, cargo.metadati
prova: sintassi

Si possono condividere `version`, `edition`, `license`, `authors`, `repository` e altri campi.

```toml
# Cargo.toml della radice
[workspace.package]
version = "0.1.0"
edition = "2024"

# crates/rubrica-cli/Cargo.toml
[package]
name = "rubrica-cli"
version.workspace = true
edition.workspace = true
```

## Dichiarare le dipendenze comuni {#workspace-dependencies}
sintassi: [workspace.dependencies] crate = "versione"
cosa: Nella radice scrivi una sola volta versione e feature di ogni libreria, e anche il percorso dei pacchetti interni. Così tutto il workspace usa la stessa versione.
cerca: workspace.dependencies dipendenze comuni versione unica centralizzare pacchetti interni path
livello: medio
vedi: cargo.workspace-dipendenza, cargo.path-git
prova: sintassi

Questa sezione dichiara soltanto: nessun pacchetto usa la libreria finché non la richiama.

```toml
# Cargo.toml della radice
[workspace.dependencies]
serde = { version = "1", features = ["derive"] }
rubrica-core = { path = "crates/rubrica-core" }
```

## Usare una dipendenza comune in un pacchetto {#workspace-dipendenza}
sintassi: crate = { workspace = true }
cosa: Nel `Cargo.toml` del pacchetto scrivi `workspace = true`: versione e feature arrivano dalla radice. Puoi aggiungere altre feature con `features`; si sommano.
cerca: workspace = true dipendenza ereditata pacchetto membro usare libreria comune feature aggiuntive
livello: medio
vedi: cargo.workspace-dependencies
prova: sintassi

Per un pacchetto interno è il modo di dichiarare la dipendenza dal programma verso la libreria.

```toml
# crates/rubrica-cli/Cargo.toml
[dependencies]
serde = { workspace = true }
rubrica-core = { workspace = true }
```

## Lanciare un pacchetto del workspace con -p {#run-p}
sintassi: cargo run -p nome · cargo build -p nome
cosa: Dalla radice, `-p` (`--package`) sceglie su quale pacchetto lavorare, indicato per nome. Funziona con `run`, `build`, `test`, `check` e gli altri comandi.
cerca: package -p pacchetto run workspace scegliere crate membro nome eseguire singolo
concetto: build.esegui
livello: medio
vedi: cargo.run, cargo.workspace-tutti
prova: sintassi

Dentro la cartella di un pacchetto i comandi lavorano già su quel pacchetto.

```bash
cargo run -p rubrica-cli
cargo test -p rubrica-core
```

## Lavorare su tutti i pacchetti con --workspace {#workspace-tutti}
sintassi: cargo build --workspace [--exclude nome]
cosa: Con `--workspace` il comando riguarda tutti i pacchetti, non solo quello predefinito. Con `--exclude` ne lasci fuori alcuni.
cerca: workspace tutti pacchetti all exclude build test clippy ci intero monorepo
livello: medio
vedi: cargo.default-members, cargo.run-p
prova: sintassi

È la forma da usare nella CI.

```bash
cargo build --workspace
cargo test --workspace
cargo clippy --workspace --exclude rubrica-demo
```

## Scegliere i pacchetti predefiniti {#default-members}
sintassi: default-members = ["cartella"] · exclude = ["cartella"]
cosa: `default-members` indica su quali pacchetti agiscono i comandi lanciati dalla radice senza `-p`. `exclude` toglie cartelle dal workspace, anche se `members` le comprende.
cerca: default-members exclude pacchetti predefiniti radice comandi cartelle escluse workspace virtuale
livello: avanzato
vedi: cargo.workspace-toml, cargo.workspace-tutti
prova: sintassi

Senza `default-members`, in un workspace virtuale i comandi riguardano tutti i membri.

```toml
[workspace]
resolver = "3"
members = ["crates/*"]
default-members = ["crates/rubrica-cli"]
exclude = ["crates/esperimenti"]
```
