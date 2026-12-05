---
argomento: tempo
titolo: Tempo
intro: Attese, timeout, intervalli regolari e misura del tempo con tokio::time.
---

## Aspettare un po’ con sleep {#tempo-sleep}
sintassi: tokio::time::sleep(Duration::from_millis(ms)).await
cosa: Sospende il task per il tempo indicato senza bloccare il thread: gli altri task continuano a lavorare.
cerca: sleep pausa attesa ritardo delay millisecondi Duration thread::sleep
concetto: asincrono.ritardo
livello: base
prova: esegui
vedi: tokio.async-fn-await

Non usare `std::thread::sleep` in codice asincrono: ferma tutto il thread del runtime.

```rust
use tokio::time::{Duration, Instant, sleep};

#[tokio::main]
async fn main() {
    let inizio = Instant::now();
    sleep(Duration::from_millis(50)).await;
    println!("passati almeno 50 ms: {}", inizio.elapsed() >= Duration::from_millis(50));
}
```

```uscita
passati almeno 50 ms: true
```

## Limitare il tempo di un’operazione con timeout {#tempo-timeout}
sintassi: timeout(Duration, futuro).await
cosa: Aspetta il futuro al massimo per la durata data: restituisce `Ok(valore)` se finisce in tempo, `Err(Elapsed)` se scade (e lo annulla).
cerca: timeout Elapsed scaduto tempo massimo limite deadline annullare
concetto: asincrono.timeout
livello: base
prova: esegui
vedi: tokio.tempo-sleep

Allo scadere il futuro viene distrutto: il suo lavoro si ferma al punto dell’ultimo `.await`.

```rust
use tokio::time::{Duration, sleep, timeout};

#[tokio::main]
async fn main() {
    let lenta = sleep(Duration::from_millis(500));
    match timeout(Duration::from_millis(30), lenta).await {
        Ok(()) => println!("finita in tempo"),
        Err(_) => println!("tempo scaduto"),
    }
}
```

```uscita
tempo scaduto
```

## Gestire insieme timeout ed errore dell’operazione {#tempo-timeout-result}
sintassi: timeout(durata, operazione()).await??
cosa: Se l’operazione restituisce un `Result`, il timeout lo avvolge in un altro: i due `?` gestiscono prima la scadenza e poi l’errore vero.
cerca: timeout result annidato doppio punto interrogativo Elapsed io::Error errori
concetto: asincrono.timeout
livello: base
prova: esegui
vedi: tokio.tempo-timeout, tokio.ric-timeout-operazione

`Elapsed` implementa `Error`, quindi entra in un `Box<dyn Error>` senza conversioni.

```rust
use tokio::time::{Duration, timeout};

async fn leggi_contatto() -> Result<String, std::io::Error> {
    Ok(String::from("Anna Bianchi"))
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let nome = timeout(Duration::from_secs(1), leggi_contatto()).await??;
    println!("{nome}");
    Ok(())
}
```

```uscita
Anna Bianchi
```

## Ripetere un’azione ogni intervallo con interval {#tempo-interval}
sintassi: let mut i = interval(Duration); i.tick().await
cosa: `interval` crea un orologio periodico: ogni `tick().await` aspetta il prossimo scatto; il primo scatto è immediato.
cerca: interval tick periodico ripetere timer polling cron ogni secondo setInterval
concetto: asincrono.ripeti
livello: base
prova: esegui
vedi: tokio.tempo-sleep

Rispetto a un ciclo con `sleep`, `interval` compensa il tempo speso nel lavoro e non accumula deriva.

```rust
use tokio::time::{Duration, interval};

#[tokio::main]
async fn main() {
    let mut intervallo = interval(Duration::from_millis(20));
    for numero in 1..=3 {
        intervallo.tick().await;
        println!("tick {numero}");
    }
}
```

```uscita
tick 1
tick 2
tick 3
```

## Iniziare l’intervallo più tardi con interval_at {#tempo-interval-at}
sintassi: interval_at(Instant::now() + ritardo, periodo)
cosa: Come `interval`, ma il primo scatto arriva all’istante indicato invece che subito.
cerca: interval_at primo tick ritardato start delay periodico partenza
livello: medio
prova: esegui
vedi: tokio.tempo-interval

Utile per un lavoro periodico che non deve partire all’avvio.

```rust
use tokio::time::{Duration, Instant, interval_at};

#[tokio::main]
async fn main() {
    let inizio = Instant::now();
    let mut intervallo = interval_at(inizio + Duration::from_millis(60), Duration::from_millis(20));
    intervallo.tick().await;
    println!("primo scatto dopo 60 ms: {}", inizio.elapsed() >= Duration::from_millis(60));
}
```

```uscita
primo scatto dopo 60 ms: true
```

## Scegliere come recuperare gli scatti persi {#tempo-scatti-persi}
sintassi: intervallo.set_missed_tick_behavior(MissedTickBehavior::Skip)
cosa: Se il lavoro dura più del periodo, `Burst` (predefinito) recupera gli scatti in fila, `Delay` riparte da adesso, `Skip` salta quelli persi.
cerca: MissedTickBehavior Burst Delay Skip scatti persi ritardo recupero interval
livello: avanzato
prova: esegui
vedi: tokio.tempo-interval

Per il lavoro periodico che non deve accavallarsi di solito si sceglie `Skip` o `Delay`.

```rust
use tokio::time::{Duration, MissedTickBehavior, interval};

#[tokio::main]
async fn main() {
    let mut intervallo = interval(Duration::from_millis(20));
    println!("predefinito: {:?}", intervallo.missed_tick_behavior());
    intervallo.set_missed_tick_behavior(MissedTickBehavior::Skip);
    println!("scelto: {:?}", intervallo.missed_tick_behavior());
}
```

```uscita
predefinito: Burst
scelto: Skip
```

## Misurare il tempo trascorso con Instant {#tempo-instant}
sintassi: let inizio = Instant::now(); inizio.elapsed()
cosa: `tokio::time::Instant` è un istante di tempo monotono; `elapsed()` restituisce la `Duration` da allora. Funziona anche con il tempo in pausa dei test.
cerca: Instant now elapsed durata misurare cronometro benchmark Duration
livello: base
prova: esegui
vedi: tokio.tempo-sleep

Per i tempi nei test usa l’`Instant` di Tokio e non quello di `std`: solo il primo segue il tempo simulato.

```rust
use tokio::time::{Duration, Instant, sleep};

#[tokio::main]
async fn main() {
    let inizio = Instant::now();
    sleep(Duration::from_millis(40)).await;
    let trascorso = inizio.elapsed();
    println!("almeno 40 ms: {}", trascorso >= Duration::from_millis(40));
    println!("meno di 2 s: {}", trascorso < Duration::from_secs(2));
}
```

```uscita
almeno 40 ms: true
meno di 2 s: true
```

## Aspettare fino a un istante con sleep_until {#tempo-sleep-until}
sintassi: sleep_until(istante).await
cosa: Sospende il task fino a un istante preciso invece che per una durata: comodo quando la scadenza è calcolata una volta sola.
cerca: sleep_until deadline istante scadenza timeout_at attendere fino
livello: medio
prova: esegui
vedi: tokio.tempo-instant

Se l’istante è già passato ritorna subito.

```rust
use tokio::time::{Duration, Instant, sleep_until};

#[tokio::main]
async fn main() {
    let inizio = Instant::now();
    let scadenza = inizio + Duration::from_millis(50);
    sleep_until(scadenza).await;
    println!("scadenza raggiunta: {}", Instant::now() >= scadenza);
}
```

```uscita
scadenza raggiunta: true
```

## Rimandare una scadenza con reset {#tempo-reset}
sintassi: tokio::pin!(attesa); attesa.as_mut().reset(nuovo_istante)
cosa: Sposta in avanti la scadenza di un `Sleep` già creato, senza costruirne uno nuovo: è il meccanismo dei timeout di inattività.
cerca: reset Sleep pin timeout inattività idle debounce spostare scadenza
livello: avanzato
prova: esegui
vedi: tokio.tempo-sleep-until

Lo `Sleep` va fissato con `tokio::pin!` perché `reset` richiede un riferimento fissato.

```rust
use tokio::time::{Duration, Instant, sleep};

#[tokio::main]
async fn main() {
    let inizio = Instant::now();
    let attesa = sleep(Duration::from_millis(100));
    tokio::pin!(attesa);
    sleep(Duration::from_millis(60)).await;
    attesa.as_mut().reset(Instant::now() + Duration::from_millis(100));
    attesa.await;
    println!("{}", inizio.elapsed() >= Duration::from_millis(160));
}
```

```uscita
true
```
