---
argomento: spegnimento
titolo: Segnali e chiusura ordinata
intro: Reagire a Ctrl+C e ai segnali e fermare i task in modo pulito.
---

## Reagire a Ctrl+C {#spegni-ctrl-c}
sintassi: tokio::signal::ctrl_c().await?
cosa: Aspetta che l’utente prema Ctrl+C. Messa in `select!` accanto al lavoro vero, permette di uscire con ordine invece che di colpo.
cerca: ctrl_c signal SIGINT interruzione Ctrl+C terminale chiudere programma
concetto: processo.segnale
livello: base
prova: esegui
vedi: tokio.select-base

Da quando installi `ctrl_c`, la pressione del tasto non termina più il programma da sola: tocca a te uscire.

```rust
use tokio::time::{Duration, sleep};

#[tokio::main]
async fn main() -> std::io::Result<()> {
    tokio::select! {
        _ = tokio::signal::ctrl_c() => println!("Ctrl+C premuto"),
        _ = sleep(Duration::from_millis(30)) => println!("nessun Ctrl+C"),
    }
    Ok(())
}
```

```uscita
nessun Ctrl+C
```

## Gestire SIGTERM su Linux e macOS {#spegni-sigterm}
sintassi: signal(SignalKind::terminate())?.recv().await
cosa: `tokio::signal::unix` intercetta i segnali Unix come SIGTERM, quello che Docker e systemd mandano per chiedere la chiusura.
cerca: SIGTERM SignalKind signal unix docker systemd segnale terminazione cfg unix
concetto: processo.segnale
livello: medio
prova: compila
vedi: tokio.spegni-ctrl-c

Il modulo esiste solo su Unix: su Windows usa `ctrl_c` o `tokio::signal::windows`.

```rust
#[cfg(unix)]
#[tokio::main]
async fn main() -> std::io::Result<()> {
    use tokio::signal::unix::{SignalKind, signal};
    let mut terminazione = signal(SignalKind::terminate())?;
    terminazione.recv().await;
    println!("SIGTERM ricevuto");
    Ok(())
}

#[cfg(not(unix))]
fn main() {}
```

## Avvisare tutti i task con un canale watch {#spegni-watch}
sintassi: let (stop_tx, stop_rx) = watch::channel(false); stop_rx.changed().await
cosa: Ogni task tiene un clone del ricevitore: quando mandi il segnale tutti lo vedono e possono uscire.
cerca: shutdown watch chiusura ordinata segnale stop task graceful terminare lavoratori
livello: base
prova: esegui
vedi: tokio.canale-watch

Un canale `broadcast` fa lo stesso e permette di portare anche un motivo della chiusura.

```rust
use tokio::sync::watch;

#[tokio::main]
async fn main() {
    let (stop_tx, stop_rx) = watch::channel(false);
    let mut gruppo = tokio::task::JoinSet::new();
    for _ in 0..3 {
        let mut stop = stop_rx.clone();
        gruppo.spawn(async move { stop.changed().await.unwrap() });
    }
    stop_tx.send(true).unwrap();
    let chiusi = gruppo.join_all().await.len();
    println!("task chiusi: {chiusi}");
}
```

```uscita
task chiusi: 3
```

## Fermare i task con CancellationToken {#spegni-token}
sintassi: token.cancel() · token.cancelled().await
cosa: `CancellationToken` (crate `tokio-util`) è un interruttore da clonare: `cancel()` lo accende e `cancelled()` si sblocca per tutti i possessori.
cerca: CancellationToken tokio-util cancel cancelled annullamento cooperativo stop task
concetto: asincrono.annulla
livello: medio
prova: esegui
vedi: tokio.spegni-watch

Si aggiunge con `cargo add tokio-util`.

```rust
use tokio_util::sync::CancellationToken;

#[tokio::main]
async fn main() {
    let token = CancellationToken::new();
    let copia = token.clone();
    let task = tokio::spawn(async move {
        tokio::select! {
            _ = copia.cancelled() => "fermato",
            _ = std::future::pending::<()>() => "mai",
        }
    });
    token.cancel();
    println!("{}", task.await.unwrap());
}
```

```uscita
fermato
```

## Token figli per chiudere a gruppi {#spegni-token-figlio}
sintassi: token.child_token()
cosa: Un token figlio si annulla quando si annulla il padre, ma non il contrario: permette di fermare un singolo gruppo o tutto il programma.
cerca: child_token gerarchia token figlio padre annullare gruppo sottosistema
livello: avanzato
prova: esegui
vedi: tokio.spegni-token

Annullare il padre ferma tutta la catena in un solo punto.

```rust
use tokio_util::sync::CancellationToken;

#[tokio::main]
async fn main() {
    let padre = CancellationToken::new();
    let figlio = padre.child_token();
    figlio.cancel();
    println!("padre annullato: {}", padre.is_cancelled());
    padre.cancel();
    println!("figlio annullato: {}", figlio.is_cancelled());
}
```

```uscita
padre annullato: false
figlio annullato: true
```

## Dare un tempo massimo alla chiusura {#spegni-limite}
sintassi: timeout(durata, gruppo.join_next()).await · gruppo.shutdown().await
cosa: Dopo aver chiesto la chiusura aspetta i task solo per un tempo limitato; quelli che non rispondono vengono annullati con `shutdown`.
cerca: graceful shutdown timeout chiusura forzata task bloccati JoinSet abort limite
livello: avanzato
prova: esegui
vedi: tokio.joinset-annulla

Senza un limite un solo task bloccato impedisce al programma di terminare.

```rust
use tokio::task::JoinSet;
use tokio::time::{Duration, sleep, timeout};

#[tokio::main]
async fn main() {
    let mut gruppo = JoinSet::new();
    gruppo.spawn(sleep(Duration::from_secs(60)));
    if timeout(Duration::from_millis(50), gruppo.join_next()).await.is_err() {
        println!("chiusura forzata");
        gruppo.shutdown().await;
    }
    println!("task rimasti: {}", gruppo.len());
}
```

```uscita
chiusura forzata
task rimasti: 0
```
