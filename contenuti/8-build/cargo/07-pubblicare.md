---
argomento: pubblicare
titolo: Pubblicare su crates.io
intro: Accedere al registro, preparare i metadati e pubblicare una libreria.
---

## Accedere a crates.io con cargo login {#login}
sintassi: cargo login
cosa: Chiede il token di accesso, che crei dalle impostazioni del tuo account su `crates.io`, e lo salva in `~/.cargo/credentials.toml`. Serve una volta sola per computer.
cerca: login token accesso crates.io account autenticazione credenziali api token registro
concetto: build.accedi-registro
livello: base
vedi: cargo.publish, npm.login
prova: fermo

Il token è una password: non scriverlo in `Cargo.toml` e non salvarlo in Git.

```bash
cargo login
```

## Metadati necessari per pubblicare {#metadati}
sintassi: description · license · repository · readme · keywords · categories
cosa: crates.io rifiuta un crate senza `description` e senza `license` (o `license-file`). Gli altri campi sono facoltativi, ma aiutano a trovare e valutare la libreria.
cerca: metadati description license repository readme keywords categories crates.io campi obbligatori pubblicazione
livello: base
vedi: cargo.package, npm.metadati
prova: sintassi

La licenza si scrive con un identificatore SPDX, come `MIT` o `Apache-2.0`; per due licenze usa `MIT OR Apache-2.0`.

```toml
[package]
name = "rubrica-contatti"
version = "0.1.0"
edition = "2024"
description = "Gestione di una rubrica di contatti"
license = "MIT"
repository = "https://example.com/rubrica/rubrica-contatti"
readme = "README.md"
keywords = ["rubrica", "contatti"]
categories = ["command-line-utilities"]
```

## Provare la pubblicazione con --dry-run {#publish-dry-run}
sintassi: cargo publish --dry-run
cosa: Prepara il pacchetto e lo compila in una cartella temporanea, come farebbe la pubblicazione vera, ma non invia niente a crates.io. Segnala metadati mancanti ed errori.
cerca: dry-run prova simulare pubblicazione controllo verifica sicuro pacchetto prima di pubblicare
concetto: build.simula-pubblicazione
livello: base
vedi: cargo.publish, cargo.package-list, npm.publish-dry-run
prova: fermo

Lancialo sempre prima di `cargo publish`: la pubblicazione non si annulla.

```bash
cargo publish --dry-run
```

## Pubblicare con cargo publish {#publish}
sintassi: cargo publish
cosa: Compila il pacchetto per verificarlo e lo invia a crates.io, con il nome e la versione di `Cargo.toml`. Una versione pubblicata non si può modificare né cancellare.
cerca: publish pubblicare crates.io rilascio release versione nuova crate inviare registro
concetto: build.pubblica
livello: base
vedi: cargo.publish-dry-run, cargo.yank, npm.publish
prova: fermo

Per una nuova pubblicazione devi alzare `version`; il nome del crate, una volta preso, resta tuo.

```bash
git status
cargo publish
```

## Vedere quali file finiscono nel pacchetto {#package-list}
sintassi: cargo package --list
cosa: Elenca i file che `cargo publish` invierebbe. `cargo package` crea invece il file `.crate` in `target/package/`, che puoi aprire per controllare il contenuto.
cerca: package list file inclusi crate archivio controllo contenuto pubblicazione anteprima
livello: medio
vedi: cargo.include-exclude, npm.pack
prova: sintassi

Cargo esclude da solo i file ignorati da Git, ma non sempre i file di dati pesanti o riservati.

```bash
cargo package --list
cargo package
```

## Escludere o includere file con exclude e include {#include-exclude}
sintassi: exclude = [modelli] · include = [modelli]
cosa: `exclude` toglie dal pacchetto i file che corrispondono ai modelli; `include` fa il contrario ed elenca soltanto quelli da inviare. Di solito se ne usa uno solo.
cerca: exclude include file pacchetto crate escludere dimensione limite modelli glob
livello: medio
vedi: cargo.package-list, npm.files
prova: sintassi

Il limite di dimensione di crates.io è di 10 MB per versione.

```toml
[package]
name = "rubrica-contatti"
version = "0.1.0"
edition = "2024"
exclude = ["tests/dati/*", ".github/"]
```

## Ritirare una versione con cargo yank {#yank}
sintassi: cargo yank --version versione [--undo]
cosa: Impedisce ai nuovi progetti di usare quella versione, per esempio perché ha un difetto grave. I progetti che l’hanno già nel loro `Cargo.lock` continuano a funzionare. `--undo` annulla il ritiro.
cerca: yank ritirare versione crate difettosa bug sicurezza unpublish cancellare undo crates.io
livello: avanzato
vedi: cargo.publish
prova: fermo

Lo yank non cancella il codice: se la versione conteneva un segreto, cambia subito quel segreto.

```bash
cargo yank --version 0.1.0
cargo yank --version 0.1.0 --undo
```
