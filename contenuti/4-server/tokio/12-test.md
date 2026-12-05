---
argomento: test
titolo: Test asincroni
intro: Provare il codice asincrono con #[tokio::test], anche con il tempo simulato. Gli esempi si lanciano con cargo test.
---

## Attivare gli strumenti di test del tempo {#test-cargo-toml}
sintassi: [dev-dependencies] tokio = { version = "1", features = ["test-util", …] }
cosa: Il tempo simulato (`start_paused`, `pause`, `advance`) richiede la feature `test-util`: si attiva solo per i test, nelle `dev-dependencies`.
cerca: test-util dev-dependencies Cargo.toml feature macros rt tempo simulato configurazione
livello: medio
prova: sintassi

`#[tokio::test]` richiede `macros` e `rt`; `test-util` serve solo se simuli il tempo.

```toml
[dependencies]
tokio = { version = "1", features = ["rt-multi-thread", "macros", "time"] }

[dev-dependencies]
tokio = { version = "1", features = ["test-util"] }
```

## Scrivere un test asincrono {#test-base}
sintassi: #[tokio::test] async fn nome() { assert!(…) }
cosa: L’attributo crea un runtime per il test e vi esegue il corpo: dentro puoi usare `.await` e le solite macro `assert!` e `assert_eq!`.
cerca: tokio::test test asincrono assert_eq cargo test async fn prova unitario
concetto: test.asincrono
livello: base
prova: compila
vedi: tokio.main-macro

Lanciali con `cargo test`. Di solito stanno in un modulo `#[cfg(test)] mod test { … }`; qui sono sul file per brevità.

```rust
async fn raddoppia(numero: u32) -> u32 {
    numero * 2
}

#[tokio::main]
async fn main() {
    println!("{}", raddoppia(21).await);
}

#[tokio::test]
async fn raddoppia_21() {
    assert_eq!(raddoppia(21).await, 42);
}
```

## Far scorrere il tempo da solo con start_paused {#test-start-paused}
sintassi: #[tokio::test(start_paused = true)]
cosa: Con il tempo in pausa, quando tutti i task sono in attesa il clock salta in avanti da solo: un `sleep` di un’ora termina all’istante.
cerca: start_paused tempo simulato pausa sleep istantaneo test veloci clock virtuale
concetto: test.simula-tempo
livello: base
prova: compila
vedi: tokio.test-base

Il tempo simulato vale per `tokio::time::Instant`, non per quello di `std`.

```rust
#[cfg(test)]
mod test {
    use tokio::time::{Duration, Instant, sleep};

    #[tokio::test(start_paused = true)]
    async fn un_ora_senza_aspettare() {
        let inizio = Instant::now();
        sleep(Duration::from_secs(3600)).await;
        assert_eq!(inizio.elapsed(), Duration::from_secs(3600));
    }
}

fn main() {}
```

## Provare un timeout senza aspettare {#test-timeout}
sintassi: assert!(timeout(durata, futuro).await.is_err())
cosa: Con `start_paused` un timeout da un minuto scatta subito: il test verifica il comportamento senza rallentare la suite.
cerca: timeout test Elapsed tempo simulato scadenza assert is_err veloce
livello: base
prova: compila
vedi: tokio.test-start-paused

È il modo giusto di provare retry, scadenze e cache con durata.

```rust
#[cfg(test)]
mod test {
    use tokio::time::{Duration, sleep, timeout};

    #[tokio::test(start_paused = true)]
    async fn il_timeout_scade() {
        let lungo = sleep(Duration::from_secs(60));
        assert!(timeout(Duration::from_secs(1), lungo).await.is_err());
    }
}

fn main() {}
```

## Far avanzare il tempo a mano con advance {#test-advance}
sintassi: tokio::time::advance(durata).await
cosa: Sposta il clock simulato in avanti di una durata precisa: lo scatto di un timer da 5 secondi si prova con `advance` di 6, senza aspettare.
cerca: advance pause tempo manuale clock avanzare test sleep task is_finished yield_now
livello: avanzato
prova: compila
vedi: tokio.test-start-paused

Serve il tempo in pausa (`start_paused = true` o `tokio::time::pause()`); `yield_now` lascia ai task il turno per reagire.

```rust
#[cfg(test)]
mod test {
    use tokio::time::{Duration, advance, sleep};

    #[tokio::test(start_paused = true)]
    async fn avanza_il_tempo() {
        let task = tokio::spawn(sleep(Duration::from_secs(5)));
        tokio::task::yield_now().await;
        advance(Duration::from_secs(6)).await;
        tokio::task::yield_now().await;
        assert!(task.is_finished());
    }
}

fn main() {}
```

## Provare un canale con gli assert {#test-canale}
sintassi: assert_eq!(ricevi.recv().await, Some(valore))
cosa: I messaggi si controllano con `assert_eq!` sul risultato di `recv`; alla fine `None` conferma che il canale è chiuso.
cerca: test mpsc recv assert_eq None canale messaggi ordine verificare chiusura
livello: medio
prova: compila
vedi: tokio.canale-chiusura

Se lanci i produttori con `spawn`, aspettali con `.await` prima degli assert.

```rust
#[cfg(test)]
mod test {
    #[tokio::test]
    async fn il_canale_si_chiude() {
        let (invia, mut ricevi) = tokio::sync::mpsc::channel(4);
        invia.send("Anna").await.unwrap();
        drop(invia);
        assert_eq!(ricevi.recv().await, Some("Anna"));
        assert_eq!(ricevi.recv().await, None);
    }
}

fn main() {}
```

## Usare ? e più thread nei test {#test-result-flavor}
sintassi: #[tokio::test(flavor = "multi_thread", worker_threads = 2)] async fn prova() -> Result<(), E>
cosa: Il runtime dei test ha un solo thread; con `flavor = "multi_thread"` ne hai di più. Il test può restituire un `Result` e usare `?`.
cerca: test flavor multi_thread worker_threads Result punto interrogativo errore Box dyn Error
livello: avanzato
prova: compila
vedi: tokio.test-base

Un test che restituisce `Err` fallisce e stampa l’errore.

```rust
#[cfg(test)]
mod test {
    #[tokio::test(flavor = "multi_thread", worker_threads = 2)]
    async fn legge_un_numero() -> Result<(), Box<dyn std::error::Error>> {
        let numero: i32 = tokio::spawn(async { "42" }).await?.parse()?;
        assert_eq!(numero, 42);
        Ok(())
    }
}

fn main() {}
```
