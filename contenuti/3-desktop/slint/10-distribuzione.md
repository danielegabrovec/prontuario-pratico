---
argomento: distribuzione
titolo: Distribuzione
intro: Compilare in release, scegliere backend e renderer, nascondere la console su Windows.
---

## Compilare l’applicazione in release {#release}
sintassi: cargo build --release
cosa: La compilazione in release ottimizza il codice: l’eseguibile parte e disegna molto più veloce di quello di debug. Lo trovi in `target/release/`, un solo file.
cerca: release ottimizzata cargo build eseguibile exe target distribuire pubblicare strip lto opt-level
concetto: build.compila-release
livello: base
prova: fermo
vedi: slint.backend-renderer, slint.windows-senza-console, cargo.release, cargo.profile-lto, cargo.profile-strip

In `[profile.release]` di `Cargo.toml` aggiungi `lto = true` e `strip = true` per ridurre la dimensione del file.

```bash
cargo build --release
./target/release/rubrica
```

## Scegliere backend e renderer {#backend-renderer}
sintassi: slint = { default-features = false, features = ["backend-winit", "renderer-femtovg"] }
cosa: Il backend gestisce finestre ed eventi, il renderer disegna. Disattivando le feature predefinite tieni solo ciò che serve: l’eseguibile è più piccolo e dipende da meno librerie.
cerca: backend renderer winit femtovg skia software qt features default-features SLINT_BACKEND dimensione
livello: avanzato
prova: sintassi
vedi: slint.release, slint.stile-compilazione, cargo.dipendenza-feature

Con più renderer compilati, la variabile `SLINT_BACKEND=winit-software` ne sceglie uno all’avvio; `renderer-skia` disegna con Skia e allunga la prima compilazione.

```toml
[dependencies.slint]
version = "1"
default-features = false
features = ["std", "backend-winit", "renderer-femtovg", "compat-1-2"]
```

## Nascondere la console in un’app Slint su Windows {#windows-senza-console}
sintassi: #![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
cosa: Un programma Rust su Windows apre di default una finestra di console accanto all’interfaccia. Questo attributo in cima a `main.rs` la toglie nelle build di release.
cerca: windows_subsystem console nascondere terminale finestra nera cmd release debug_assertions cfg_attr
concetto: build.nascondi-console
livello: base
prova: compila
vedi: slint.release, slint.macro, tauri.nascondi-console, qt.win32-senza-console

Senza console non vedi più `println!` né gli errori: lascia la console nelle build di debug, come fa la condizione `not(debug_assertions)`.

```rust
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

slint::slint! {
    #[edition = "1.19"]
    export component Finestra inherits Window { Text { text: "Rubrica"; } }
}

fn main() -> Result<(), slint::PlatformError> {
    Finestra::new()?.run()
}
```
