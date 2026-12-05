---
argomento: avvio
titolo: Avvio e runtime
intro: Aggiungere Tokio al progetto, avviare il runtime e scrivere le prime funzioni asincrone.
---

## Scegliere le feature di Tokio in Cargo.toml {#cargo-toml}
sintassi: tokio = { version = "1", features = [ … ] }
cosa: Tokio è diviso in feature: attivi solo quelle che usi (`rt-multi-thread`, `macros`, `time`, `net`, `fs`, `sync`, `signal`, `process`) oppure `full` per averle tutte.
cerca: dipendenza features full rt-multi-thread macros crate dependencies Cargo.toml
concetto: build.aggiungi-dipendenza
livello: base
prova: sintassi

Per provare conviene `full`; in un progetto vero elenca solo le feature che servono, così compili meno codice.

```toml
[package]
name = "rubrica-async"
version = "0.1.0"
edition = "2024"

[dependencies]
tokio = { version = "1", features = ["rt-multi-thread", "macros", "time"] }
```

## Aggiungere Tokio con cargo add {#cargo-add}
sintassi: cargo add tokio --features full
cosa: Scrive la riga di Tokio in `Cargo.toml` con l’ultima versione compatibile e le feature indicate.
cerca: installare aggiungere dipendenza cargo add features terminale
concetto: build.aggiungi-dipendenza
livello: base
prova: fermo
vedi: tokio.cargo-toml

Le feature si separano con la virgola: `--features rt,macros,time`.

```bash
cargo add tokio --features full
```

## Avviare il runtime con #[tokio::main] {#main-macro}
sintassi: #[tokio::main] async fn main() { … }
cosa: L’attributo trasforma `main` in una funzione asincrona: crea il runtime e vi esegue il corpo, così puoi usare `.await`.
cerca: tokio::main macro async fn main attributo punto di ingresso avvio
concetto: avvio.punto-ingresso
livello: base
prova: esegui
vedi: tokio.cargo-toml

Serve la feature `macros` (e `rt-multi-thread` per il runtime predefinito).

```rust
#[tokio::main]
async fn main() {
    println!("dentro il runtime");
}
```

```uscita
dentro il runtime
```

## Un solo thread con flavor current_thread {#flavor-un-thread}
sintassi: #[tokio::main(flavor = "current_thread")]
cosa: Tutti i task girano nel thread che chiama `main`: niente parallelismo, ma avvio più leggero e ordine di esecuzione facile da prevedere.
cerca: flavor current_thread single thread runtime leggero thread principale
livello: medio
prova: esegui
vedi: tokio.main-macro, tokio.task-locale

Con un thread solo, un calcolo lungo senza `.await` blocca tutti gli altri task. `tokio::spawn` richiede comunque futuri `Send`.

```rust
use std::thread;

#[tokio::main(flavor = "current_thread")]
async fn main() {
    let principale = thread::current().id();
    let nel_task = tokio::spawn(async { thread::current().id() }).await.unwrap();
    println!("stesso thread: {}", principale == nel_task);
}
```

```uscita
stesso thread: true
```

## Scegliere il numero di thread {#flavor-multi-thread}
sintassi: #[tokio::main(flavor = "multi_thread", worker_threads = N)]
cosa: Il runtime multi-thread (predefinito) usa tanti thread quanti sono i core; `worker_threads` fissa il numero.
cerca: multi_thread worker_threads thread lavoratori core parallelismo metrics
livello: medio
prova: esegui
vedi: tokio.flavor-un-thread

Per i test e le macchine piccole un valore basso come 2 è sufficiente.

```rust
#[tokio::main(flavor = "multi_thread", worker_threads = 2)]
async fn main() {
    let lavoratori = tokio::runtime::Handle::current().metrics().num_workers();
    println!("thread del runtime: {lavoratori}");
}
```

```uscita
thread del runtime: 2
```

## Creare il runtime a mano con block_on {#runtime-block-on}
sintassi: Runtime::new()?.block_on(futuro)
cosa: `Runtime::new` crea un runtime; `block_on` esegue un futuro fino alla fine e restituisce il suo valore, da codice non asincrono.
cerca: Runtime::new block_on sincrono ponte sync main Cannot start runtime within runtime
concetto: avvio.punto-ingresso
livello: medio
prova: esegui
vedi: tokio.runtime-builder, tokio.handle-da-thread

Non chiamare `block_on` dentro un task già in esecuzione: va in panico con «Cannot start a runtime from within a runtime».

```rust
use tokio::runtime::Runtime;
use tokio::time::{Duration, sleep};

fn main() {
    let runtime = Runtime::new().unwrap();
    let risultato = runtime.block_on(async {
        sleep(Duration::from_millis(10)).await;
        42
    });
    println!("{risultato}");
}
```

```uscita
42
```

## Costruire un runtime su misura {#runtime-builder}
sintassi: Builder::new_current_thread().enable_all().build()
cosa: `Builder` configura il runtime: tipo (un thread o più), driver di tempo e rete con `enable_all`, nome e numero dei thread.
cerca: Builder runtime enable_all new_multi_thread thread_name configurare
livello: avanzato
prova: esegui
vedi: tokio.runtime-block-on

Senza `enable_all` (o `enable_time`, `enable_io`) `sleep` e i socket vanno in panico.

```rust
use tokio::runtime::Builder;

fn main() {
    let runtime = Builder::new_current_thread().enable_all().build().unwrap();
    runtime.block_on(async {
        println!("runtime su misura");
    });
}
```

```uscita
runtime su misura
```

## Funzione async e .await {#async-fn-await}
sintassi: async fn nome() -> T { … } · futuro.await
cosa: Una `async fn` restituisce un futuro; `.await` lo aspetta e libera il thread per gli altri task mentre l’attesa dura.
cerca: async await funzione asincrona futuro attendere future
concetto: asincrono.async-await
livello: base
prova: esegui

`.await` si usa solo dentro una funzione o un blocco `async`.

```rust
use tokio::time::{Duration, sleep};

async fn saluta(nome: &str) -> String {
    sleep(Duration::from_millis(10)).await;
    format!("Ciao {nome}")
}

#[tokio::main]
async fn main() {
    println!("{}", saluta("Anna").await);
}
```

```uscita
Ciao Anna
```

## I futuri partono solo con .await {#futuro-pigro}
sintassi: let futuro = funzione_async(); futuro.await
cosa: Chiamare una `async fn` non esegue niente: crea solo il futuro. Il codice parte quando lo aspetti o lo passi a `spawn`.
cerca: lazy pigro future non parte dimenticato await unused_must_use futures do nothing
livello: base
prova: esegui
vedi: tokio.async-fn-await, rust.async-futuro-pigro

Se dimentichi `.await` il compilatore avvisa con «unused implementer of Future».

```rust
async fn calcola() -> u32 {
    println!("calcolo");
    7
}

#[tokio::main]
async fn main() {
    let futuro = calcola();
    println!("creato, non ancora eseguito");
    let valore = futuro.await;
    println!("risultato {valore}");
}
```

```uscita
creato, non ancora eseguito
calcolo
risultato 7
```

## Restituire un Result da main {#main-result}
sintassi: async fn main() -> Result<(), Box<dyn Error>>
cosa: Con `Result` come tipo di ritorno puoi usare `?` in `main`: un errore viene stampato (come `Error: …`, in formato di debug) e il programma termina con codice 1.
cerca: main result errore punto interrogativo Box dyn Error propagare anyhow
concetto: errore.propaga
livello: base
prova: esegui
vedi: tokio.main-macro

Con il crate `anyhow` puoi scrivere `anyhow::Result<()>` e ottenere messaggi più ricchi.

```rust
use tokio::time::{Duration, sleep};

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    sleep(Duration::from_millis(5)).await;
    let numero: i32 = "42".parse()?;
    println!("numero: {numero}");
    Ok(())
}
```

```uscita
numero: 42
```
