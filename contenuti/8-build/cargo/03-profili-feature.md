---
argomento: profili-feature
titolo: Profili, feature e cfg
intro: Regolare l’ottimizzazione con i profili, attivare parti di codice con le feature e adattare il programma alla piattaforma.
---

## Scegliere il livello di ottimizzazione {#profile-opt}
sintassi: [profile.release] opt-level = 0 | 1 | 2 | 3 | "s" | "z"
cosa: Un numero più alto produce codice più veloce e compilazioni più lunghe. `"s"` e `"z"` puntano a un eseguibile piccolo. Predefiniti: 0 per `dev`, 3 per `release`.
cerca: opt-level ottimizzazione profile release velocità dimensione piccolo compilazione livello
livello: medio
vedi: cargo.release, cargo.profile-lto
prova: sintassi

Il profilo `dev` è usato da `cargo build` e `cargo run`; `release` da `--release`.

```toml
[profile.release]
opt-level = "s"
```

## Ottimizzare tutto il programma con lto {#profile-lto}
sintassi: [profile.release] lto = true · codegen-units = 1
cosa: Con `lto` (link time optimization) il compilatore ottimizza anche fra una libreria e l’altra. `codegen-units = 1` toglie la compilazione parallela e migliora ancora il risultato.
cerca: lto link time optimization codegen-units release ottimizzare fat thin velocità eseguibile
livello: avanzato
vedi: cargo.profile-opt, cargo.profile-strip
prova: sintassi

Il costo è un tempo di compilazione molto più lungo: attivalo solo per la versione che distribuisci.

```toml
[profile.release]
lto = true
codegen-units = 1
```

## Ridurre l’eseguibile con strip {#profile-strip}
sintassi: [profile.release] strip = true
cosa: Toglie dall’eseguibile i simboli e le informazioni di debug, che servono ai debugger e non al programma. Il file diventa molto più piccolo.
cerca: strip simboli dimensione eseguibile ridurre piccolo debug panic abort peso binario
livello: medio
vedi: cargo.profile-lto, cargo.release
prova: sintassi

Aggiungendo `panic = "abort"` l’eseguibile si riduce ancora, ma i panic non svolgono più lo stack e `catch_unwind` non funziona.

```toml
[profile.release]
strip = true
```

## Rendere più veloce la build di sviluppo {#profile-dev}
sintassi: [profile.dev.package."*"] opt-level = 3
cosa: Ottimizza le librerie esterne ma non il tuo codice: le compili una volta sola, e il programma in debug resta più veloce e ricompila rapidamente quando cambi i tuoi file.
cerca: dev profile package opt-level dipendenze ottimizzate debug veloce lento giochi immagini
livello: avanzato
vedi: cargo.profile-opt
prova: sintassi

È utile quando un programma di sviluppo è troppo lento, per esempio con immagini o simulazioni.

```toml
[profile.dev]
opt-level = 1

[profile.dev.package."*"]
opt-level = 3
```

## Creare un profilo personalizzato {#profile-personalizzato}
sintassi: [profile.nome] inherits = "release" · cargo build --profile nome
cosa: Un profilo nuovo parte da `dev` o `release` con `inherits` e cambia solo ciò che indichi. Lo usi con `--profile nome`; i file vanno in `target/nome/`.
cerca: profile personalizzato custom inherits profilo nuovo profiling release debug simboli misurare
livello: avanzato
vedi: cargo.profile-opt
prova: sintassi

Per profilare un programma serve un profilo che sia ottimizzato e che mantenga i simboli di debug.

```toml
[profile.profilo]
inherits = "release"
debug = true
```

## Definire le feature del pacchetto {#features}
sintassi: [features] nome = [altre feature o dep:crate]
cosa: Una feature è un interruttore, scritto in `[features]`, che attiva codice o dipendenze facoltative. `default` elenca quelle accese per impostazione predefinita.
cerca: features feature interruttore default opzionale cargo toml definire attivare compilazione condizionale
livello: medio
vedi: cargo.cfg-feature, cargo.features-cli
prova: sintassi

Una feature può accenderne altre: qui `tutto` accende `colori` e `verboso`.

```toml
[features]
default = ["colori"]
colori = []
verboso = []
tutto = ["colori", "verboso"]
```

## Compilare codice solo con una feature {#cfg-feature}
sintassi: #[cfg(feature = "nome")]
cosa: L’attributo `cfg` include l’elemento solo se la feature è accesa; con `not(...)` scrivi l’alternativa. Il codice escluso non viene compilato.
cerca: cfg feature compilazione condizionale attributo not alternativa codice opzionale rustc
livello: medio
vedi: cargo.features, rust.debug-cfg
prova: esegui

Con rustc da solo la feature non esiste, e viene compilata la seconda funzione. In un pacchetto Cargo la feature si accende con `--features colori`.

```rust
#[cfg(feature = "colori")]
fn saluto() -> &'static str {
    "\x1b[32mCiao dalla rubrica\x1b[0m"
}

#[cfg(not(feature = "colori"))]
fn saluto() -> &'static str {
    "Ciao dalla rubrica"
}

fn main() {
    println!("{}", saluto());
}
```

```uscita
Ciao dalla rubrica
```

## Rendere opzionale una dipendenza {#features-opzionali}
sintassi: crate = { version = "...", optional = true } · feature = ["dep:crate"]
cosa: Con `optional = true` la libreria viene scaricata e compilata solo se qualche feature la richiede. `dep:` nel nome della feature evita che Cargo ne crei una con il nome della libreria.
cerca: optional dipendenza opzionale dep: feature libreria facoltativa compilare solo se serve json
livello: avanzato
vedi: cargo.features, cargo.dipendenza-feature
prova: sintassi

Nel codice la parte che usa la libreria va dentro `#[cfg(feature = "json")]`.

```toml
[dependencies]
serde_json = { version = "1", optional = true }

[features]
json = ["dep:serde_json"]
```

## Accendere le feature dal comando {#features-cli}
sintassi: cargo build --features a,b · --no-default-features · --all-features
cosa: `--features` (`-F`) accende le feature indicate, `--no-default-features` spegne `default`, `--all-features` le accende tutte. Valgono per build, run, test e check.
cerca: features -F no-default-features all-features comando accendere opzioni cargo build test
livello: medio
vedi: cargo.features, cargo.add-feature
prova: sintassi

Prova il pacchetto anche con `--no-default-features`: è la combinazione che più spesso non compila.

```bash
cargo build --features json
cargo build --no-default-features
cargo test --all-features
cargo run -F colori,json
```

## Scrivere codice diverso per ogni sistema {#cfg-piattaforma}
sintassi: #[cfg(windows)] · #[cfg(unix)] · #[cfg(target_os = "linux")]
cosa: L’attributo `cfg` sceglie quale versione di una funzione compilare in base al sistema operativo, all’architettura o alla famiglia (`unix`, `windows`).
cerca: cfg windows unix target_os linux macos piattaforma sistema operativo multipiattaforma architettura
livello: medio
vedi: cargo.cfg-feature, cargo.cfg-macro
prova: esegui
uscita: varia

Le due funzioni hanno lo stesso nome perché il compilatore ne vede sempre una sola.

```rust
#[cfg(windows)]
fn cartella_dati() -> &'static str {
    "%APPDATA%\\rubrica"
}

#[cfg(unix)]
fn cartella_dati() -> &'static str {
    "~/.config/rubrica"
}

fn main() {
    println!("{}", cartella_dati());
}
```

## Controllare la configurazione con cfg! {#cfg-macro}
sintassi: cfg!(condizione)
cosa: La macro `cfg!` restituisce `true` o `false` in base alla configurazione di compilazione. A differenza dell’attributo, il codice dei due rami viene sempre compilato.
cerca: cfg! macro debug_assertions target_pointer_width booleano condizione compilazione runtime
livello: medio
vedi: cargo.cfg-piattaforma, rust.debug-cfg
prova: esegui
uscita: varia

`debug_assertions` è vera nelle build di debug e falsa con `--release`.

```rust
fn main() {
    if cfg!(debug_assertions) {
        println!("Build di debug");
    } else {
        println!("Build ottimizzata");
    }
    println!("A 64 bit: {}", cfg!(target_pointer_width = "64"));
}
```

## Dipendenze solo per un sistema operativo {#dipendenze-piattaforma}
sintassi: [target.'cfg(windows)'.dependencies]
cosa: Una sezione con `target.'cfg(...)'` elenca le dipendenze scaricate solo quando il bersaglio soddisfa la condizione. Funziona anche per `dev-dependencies` e `build-dependencies`.
cerca: target cfg dependencies windows unix dipendenza piattaforma specifica sistema operativo
livello: avanzato
vedi: cargo.cfg-piattaforma, cargo.dependencies
prova: sintassi

Le virgolette singole attorno a `cfg(...)` sono necessarie: la parola contiene punti e parentesi.

```toml
[target.'cfg(windows)'.dependencies]
windows-sys = "0.59"

[target.'cfg(unix)'.dependencies]
libc = "0.2"
```
