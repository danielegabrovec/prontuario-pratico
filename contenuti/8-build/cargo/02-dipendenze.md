---
argomento: dipendenze
titolo: Dipendenze e Cargo.lock
intro: Aggiungere, togliere e aggiornare le librerie (crate), con versioni, feature e albero delle dipendenze.
---

## Aggiungere una dipendenza con cargo add {#add}
sintassi: cargo add crate[@versione]
cosa: Aggiunge la libreria a `[dependencies]` in `Cargo.toml`, con l’ultima versione compatibile; Cargo la scarica alla prima compilazione. Dopo la chiocciola scegli la versione.
cerca: add aggiungere dipendenza crate libreria crates.io installare pacchetto cargo-edit
concetto: build.aggiungi-dipendenza
livello: base
vedi: rust.mod-cargo-aggiungi, npm.install-pacchetto, cargo.dependencies
prova: sintassi

`cargo add` è integrato in Cargo: non serve installare cargo-edit.

```bash
cargo add serde
cargo add rand@0.10
```

## Attivare le feature di una dipendenza {#add-feature}
sintassi: cargo add crate --features nome1,nome2
cosa: Molte librerie hanno parti facoltative chiamate feature. Con `--features` (o `-F`) le accendi; con `--no-default-features` spegni quelle attive per impostazione predefinita.
cerca: features feature opzionali derive full no-default-features -F serde tokio attivare
livello: base
vedi: cargo.dipendenza-feature, cargo.features-cli
prova: sintassi

La derivazione di `Serialize` e `Deserialize` richiede la feature `derive` di serde.

```bash
cargo add serde --features derive
cargo add tokio -F rt,macros
```

## Aggiungere una dipendenza di sviluppo {#add-dev}
sintassi: cargo add --dev crate · cargo add --build crate
cosa: Con `--dev` la libreria va in `[dev-dependencies]`: serve per test, esempi e benchmark, e non entra nel programma finale. Con `--build` va in `[build-dependencies]`, per `build.rs`.
cerca: dev-dependencies dev build-dependencies test sviluppo solo test benchmark build.rs aggiungere
concetto: build.dipendenze-sviluppo
livello: medio
vedi: npm.install-dev, cargo.dependencies
prova: sintassi

Le dev-dependencies non sono visibili da chi usa la tua libreria.

```bash
cargo add --dev pretty_assertions
cargo add --build cc
```

## Togliere una dipendenza con cargo remove {#remove}
sintassi: cargo remove crate [--dev]
cosa: Toglie la libreria da `Cargo.toml`. Senza opzioni cerca in `[dependencies]`; con `--dev` o `--build` nelle altre sezioni.
cerca: remove rimuovere eliminare togliere dipendenza crate cargo rm disinstallare
concetto: build.rimuovi-dipendenza
livello: base
vedi: cargo.add, npm.uninstall
prova: sintassi

Il file `Cargo.lock` si aggiorna alla compilazione successiva.

```bash
cargo remove serde
cargo remove --dev pretty_assertions
```

## Le sezioni delle dipendenze in Cargo.toml {#dependencies}
sintassi: [dependencies] · [dev-dependencies] · [build-dependencies]
cosa: Ogni sezione è una tabella `nome = versione`. Per aggiungere opzioni si scrive una tabella in linea: `{ version = "1", features = ["derive"] }`.
cerca: dependencies dev-dependencies build-dependencies Cargo.toml sezioni tabella crate versione features
livello: base
vedi: rust.mod-cargo-dipendenze, cargo.add, cargo.semver
prova: sintassi

Il nome a sinistra è quello che usi nel codice, con i trattini sostituiti da trattini bassi.

```toml
[dependencies]
serde = { version = "1", features = ["derive"] }
rand = "0.10"

[dev-dependencies]
pretty_assertions = "1"
```

## Scrivere le versioni delle dipendenze {#semver}
sintassi: "1.2.3" · "~1.2.3" · "=1.2.3" · ">=1.2, <2"
cosa: Un numero semplice come `"1.2.3"` vale `^1.2.3`: accetta aggiornamenti compatibili. Con `~` cambiano solo le correzioni, con `=` la versione è bloccata, e un intervallo si scrive con i confronti.
cerca: semver versione caret tilde esatta intervallo compatibile requisito major minor patch
livello: medio
vedi: cargo.update, npm.caret
prova: sintassi

Per le versioni `0.x` la cifra che decide la compatibilità è la seconda: `"0.10.1"` ammette `0.10.3` ma non `0.11.0`.

```toml
[dependencies]
serde = "1.0.200"
rand = "~0.10.1"
regex = "=1.11.1"
chrono = ">=0.4, <0.5"
```

## Dipendenze da una cartella o da Git {#path-git}
sintassi: crate = { path = "..." } · crate = { git = "..." }
cosa: Con `path` usi una libreria che sta sul tuo disco, per esempio un altro pacchetto del progetto. Con `git` la scarichi da un repository, scegliendo `branch`, `tag` o `rev`.
cerca: path git dipendenza locale repository branch tag rev sviluppo libreria propria
concetto: build.dipendenza-locale
livello: medio
vedi: cargo.workspace-dependencies, rust.mod-cargo-dipendenze
prova: sintassi

Per pubblicare su crates.io una dipendenza con `path` deve avere anche una `version`.

```toml
[dependencies]
rubrica-core = { path = "../rubrica-core" }
rubrica-rete = { git = "https://example.com/rubrica/rete.git", branch = "main" }
```

## Gestire le feature di una dipendenza in Cargo.toml {#dipendenza-feature}
sintassi: crate = { version = "...", default-features = false, features = [...] }
cosa: `features` accende parti facoltative della libreria; `default-features = false` spegne quelle predefinite. Scegliere solo quelle che servono accorcia le compilazioni.
cerca: default-features features dipendenza opzionale tokio ridurre tempo compilazione tabella in linea
livello: medio
vedi: cargo.add-feature, cargo.features
prova: sintassi

Le feature si sommano: se due dipendenze chiedono la stessa libreria con feature diverse, Cargo le accende tutte.

```toml
[dependencies]
tokio = { version = "1", default-features = false, features = ["rt", "macros"] }
```

## Aggiornare le dipendenze con cargo update {#update}
sintassi: cargo update [crate]
cosa: Porta `Cargo.lock` alle ultime versioni permesse da `Cargo.toml`. Con il nome di una libreria aggiorna solo quella. Non cambia mai `Cargo.toml`.
cerca: update aggiornare upgrade versioni dipendenze lock ultime compatibili cargo.lock
concetto: build.aggiorna-dipendenze
livello: base
vedi: cargo.update-precise, cargo.lock, npm.update
prova: sintassi

Per superare il limite di `Cargo.toml` cambia la versione a mano, o con `cargo upgrade` di cargo-edit.

```bash
cargo update
cargo update serde
```

## Scegliere una versione precisa con --precise {#update-precise}
sintassi: cargo update crate --precise versione
cosa: Imposta in `Cargo.lock` una versione esatta della libreria, anche più vecchia di quella attuale. Serve per tornare indietro se un aggiornamento rompe qualcosa.
cerca: precise downgrade versione esatta lock tornare indietro regressione bloccare dry-run
livello: avanzato
vedi: cargo.update
prova: sintassi

La versione deve rispettare l’intervallo scritto in `Cargo.toml`. Con `--dry-run` vedi cosa cambierebbe, senza scrivere niente.

```bash
cargo update serde --precise 1.0.200
cargo update --dry-run
```

## Il file Cargo.lock e le versioni bloccate {#lock}
sintassi: cargo build --locked
cosa: `Cargo.lock` registra la versione esatta di ogni libreria usata: tutti compilano con le stesse. Con `--locked` Cargo si ferma con un errore se il file non è aggiornato.
cerca: Cargo.lock locked frozen offline versioni bloccate riproducibile ci git fetch
concetto: build.blocca-versioni
livello: base
vedi: cargo.update, npm.package-lock
prova: sintassi

Per le applicazioni `Cargo.lock` va salvato in Git. `cargo fetch` scarica le dipendenze senza compilare.

```bash
cargo build --locked
cargo test --locked
```

## Vedere l’albero delle dipendenze con cargo tree {#tree}
sintassi: cargo tree [--depth n] [-d]
cosa: Disegna l’albero delle librerie usate dal progetto e da quelle da cui dipendono. Con `-d` (duplicates) mostra le librerie presenti in più versioni.
cerca: tree albero dipendenze transitive duplicati depth elenco versioni crate
concetto: build.albero-dipendenze
livello: medio
vedi: cargo.tree-inverso, npm.ls
prova: sintassi

`--depth 1` lascia solo le dipendenze che hai scelto tu.

```bash
cargo tree
cargo tree --depth 1
cargo tree -d
```

## Scoprire perché una libreria è nel progetto {#tree-inverso}
sintassi: cargo tree --invert crate
cosa: Con `-i` l’albero si rovescia: parte dalla libreria indicata e mostra chi la usa, fino al tuo pacchetto. Utile per capire da dove arriva una dipendenza indesiderata.
cerca: invert inverso chi usa dipendenza arrivata perché why trovare responsabile tree
livello: medio
vedi: cargo.tree
prova: sintassi

Con `-e features` l’albero mostra anche le feature accese.

```bash
cargo tree -i serde
cargo tree -e features -i tokio
```
