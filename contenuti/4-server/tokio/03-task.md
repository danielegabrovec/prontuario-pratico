---
argomento: task
titolo: Task
intro: Lanciare lavori concorrenti con spawn, aspettarli, annullarli e gestirne gli errori.
---

## Lanciare un task con spawn {#task-spawn}
sintassi: tokio::spawn(async { … })
cosa: Avvia un lavoro asincrono in parallelo agli altri: parte subito, anche se non lo aspetti, e restituisce un `JoinHandle`.
cerca: spawn task concorrente parallelo background thread leggero green thread
concetto: asincrono.thread
livello: base
prova: esegui
vedi: tokio.futuro-pigro

Un task è molto più leggero di un thread: puoi lanciarne decine di migliaia.

```rust
use tokio::time::{Duration, sleep};

#[tokio::main]
async fn main() {
    let task = tokio::spawn(async {
        sleep(Duration::from_millis(20)).await;
        println!("task finito");
    });
    println!("main continua");
    task.await.unwrap();
}
```

```uscita
main continua
task finito
```

## Ottenere il risultato di un task {#task-risultato}
sintassi: let valore = handle.await?;
cosa: Aspettare il `JoinHandle` restituisce un `Result`: `Ok` con il valore del task, `Err(JoinError)` se è andato in panico o è stato annullato.
cerca: JoinHandle await risultato join valore restituito JoinError Result
concetto: asincrono.attendi-thread
livello: base
prova: esegui
vedi: tokio.task-spawn

Il `?` esterno gestisce il `JoinError`; il valore interno può essere a sua volta un `Result` del tuo codice.

```rust
#[tokio::main]
async fn main() {
    let task = tokio::spawn(async { "Anna Bianchi".len() });
    match task.await {
        Ok(lunghezza) => println!("lunghezza {lunghezza}"),
        Err(errore) => println!("errore: {errore}"),
    }
}
```

```uscita
lunghezza 12
```

## Lanciare molti task e raccoglierli {#task-molti}
sintassi: let mut task = Vec::new(); task.push(tokio::spawn(…))
cosa: Conserva gli handle in un `Vec` e aspettali uno dopo l’altro: i task girano insieme, i risultati arrivano nell’ordine in cui li leggi.
cerca: vec handle spawn ciclo raccogliere risultati ordine molti task for
livello: base
prova: esegui
vedi: tokio.task-risultato

Aspettare in sequenza non rallenta niente: i task sono già partiti tutti.

```rust
#[tokio::main]
async fn main() {
    let mut task = Vec::new();
    for numero in 1..=3 {
        task.push(tokio::spawn(async move { numero * 10 }));
    }
    for t in task {
        println!("{}", t.await.unwrap());
    }
}
```

```uscita
10
20
30
```

## Passare dati a un task con move {#task-move}
sintassi: tokio::spawn(async move { … })
cosa: Il task può sopravvivere alla funzione che lo crea, quindi deve possedere i suoi dati: `async move` li sposta dentro; per condividerli clona un `Arc`.
cerca: static move closure Arc clone lifetime dati condivisi async block may outlive
livello: base
prova: esegui
vedi: tokio.task-spawn, tokio.arc-condiviso

L’errore «async block may outlive the current function» si risolve con `move`; se serve usare il dato anche dopo, passa al task un clone (o un `Arc`).

```rust
use std::sync::Arc;

#[tokio::main]
async fn main() {
    let nome = String::from("Marco Conti");
    let contatti = Arc::new(vec!["Anna", "Giulia"]);
    let copia = Arc::clone(&contatti);
    let task = tokio::spawn(async move { format!("{nome} e {} contatti", copia.len()) });
    println!("{}", task.await.unwrap());
    println!("{}", contatti.len());
}
```

```uscita
Marco Conti e 2 contatti
2
```

## Raccogliere i task nell’ordine di fine con JoinSet {#joinset-ordine}
sintassi: gruppo.spawn(futuro); gruppo.join_next().await
cosa: `JoinSet` tiene un gruppo di task; `join_next` restituisce il primo che termina, in ordine di completamento e non di avvio.
cerca: JoinSet join_next gruppo task completamento ordine while let attendi tutti
concetto: asincrono.attendi-tutte
livello: base
prova: esegui
vedi: tokio.task-molti

Quando il `JoinSet` viene distrutto, i task rimasti vengono annullati.

```rust
use tokio::time::{Duration, sleep};

#[tokio::main]
async fn main() {
    let mut gruppo = tokio::task::JoinSet::new();
    for (nome, ms) in [("lento", 150), ("veloce", 10), ("medio", 80)] {
        gruppo.spawn(async move {
            sleep(Duration::from_millis(ms)).await;
            nome
        });
    }
    while let Some(esito) = gruppo.join_next().await {
        println!("{}", esito.unwrap());
    }
}
```

```uscita
veloce
medio
lento
```

## Annullare tutti i task di un JoinSet {#joinset-annulla}
sintassi: gruppo.shutdown().await
cosa: Annulla tutti i task del gruppo e aspetta che siano davvero fermi; `abort_all()` li annulla senza aspettare.
cerca: shutdown abort_all JoinSet annullare gruppo cancellare tutti len
livello: medio
prova: esegui
vedi: tokio.joinset-ordine

Dopo `shutdown` il gruppo è vuoto e puoi riusarlo.

```rust
use tokio::task::JoinSet;
use tokio::time::{Duration, sleep};

#[tokio::main]
async fn main() {
    let mut gruppo = JoinSet::new();
    for _ in 0..3 {
        gruppo.spawn(sleep(Duration::from_secs(60)));
    }
    println!("in corso: {}", gruppo.len());
    gruppo.shutdown().await;
    println!("dopo shutdown: {}", gruppo.len());
}
```

```uscita
in corso: 3
dopo shutdown: 0
```

## Annullare un task con abort {#task-abort}
sintassi: handle.abort()
cosa: Ferma il task al prossimo `.await`; aspettando l’handle ottieni `Err` con `is_cancelled()` vero.
cerca: abort cancellare fermare task kill is_cancelled JoinError annullamento
concetto: asincrono.annulla
livello: base
prova: esegui
vedi: tokio.task-risultato

L’annullamento avviene solo nei punti `.await`: un ciclo senza attese non si ferma.

```rust
use tokio::time::{Duration, sleep};

#[tokio::main]
async fn main() {
    let task = tokio::spawn(async {
        sleep(Duration::from_secs(60)).await;
        "mai"
    });
    sleep(Duration::from_millis(10)).await;
    task.abort();
    let esito = task.await;
    println!("annullato: {}", esito.unwrap_err().is_cancelled());
}
```

```uscita
annullato: true
```

## Sapere se un task è finito {#task-finito}
sintassi: handle.is_finished()
cosa: Restituisce `true` quando il task ha terminato, senza aspettarlo e senza consumare l’handle.
cerca: is_finished controllare stato task terminato polling completato
livello: base
prova: esegui
vedi: tokio.task-spawn

Il valore del task si ottiene comunque solo con `.await`.

```rust
use tokio::time::{Duration, sleep};

#[tokio::main]
async fn main() {
    let task = tokio::spawn(async { sleep(Duration::from_millis(30)).await });
    println!("subito: {}", task.is_finished());
    sleep(Duration::from_millis(150)).await;
    println!("dopo: {}", task.is_finished());
}
```

```uscita
subito: false
dopo: true
```

## Eseguire codice bloccante con spawn_blocking {#spawn-blocking}
sintassi: tokio::task::spawn_blocking(|| { … }).await
cosa: Sposta un calcolo lungo o una chiamata bloccante su un thread dedicato, così i task asincroni non restano fermi.
cerca: spawn_blocking bloccante calcolo pesante cpu thread pool block_in_place
livello: base
prova: esegui
vedi: tokio.task-risultato, tokio.ric-calcolo-blocking

Dentro una funzione `async` un ciclo lungo senza `.await` blocca il thread del runtime: spostalo qui.

```rust
use tokio::task::spawn_blocking;

fn somma_pesante(fino_a: u64) -> u64 {
    (1..=fino_a).sum()
}

#[tokio::main]
async fn main() {
    let totale = spawn_blocking(|| somma_pesante(1_000_000)).await.unwrap();
    println!("{totale}");
}
```

```uscita
500000500000
```

## Gestire il panico di un task {#task-panico}
sintassi: handle.await.unwrap_err().is_panic()
cosa: Un panico dentro un task non ferma il programma: l’handle restituisce `Err(JoinError)` e `is_panic()` lo riconosce.
cerca: panic panico JoinError is_panic into_panic task crash errore catch
livello: base
prova: esegui
vedi: tokio.task-risultato

`set_hook` con una funzione vuota toglie il messaggio di panico dall’errore standard.

```rust
#[tokio::main]
async fn main() {
    std::panic::set_hook(Box::new(|_| {}));
    let task = tokio::spawn(async {
        let divisore = "0".parse::<i32>().unwrap();
        100 / divisore
    });
    let esito = task.await;
    println!("panico: {}", esito.unwrap_err().is_panic());
}
```

```uscita
panico: true
```

## Task che non sono Send con LocalSet {#task-locale}
sintassi: tokio::task::spawn_local(futuro)
cosa: `spawn_local` accetta futuri non `Send` (per esempio con `Rc`) perché restano sul thread che esegue il `LocalSet`.
cerca: LocalSet spawn_local Rc non Send thread locale run_until future cannot be sent
livello: avanzato
prova: esegui
vedi: tokio.task-move

Con un `Rc` dentro `tokio::spawn` il compilatore risponde «future cannot be sent between threads safely»; `spawn_local` fuori da un `LocalSet` va in panico.

```rust
use std::rc::Rc;
use tokio::task::{LocalSet, spawn_local};

#[tokio::main(flavor = "current_thread")]
async fn main() {
    let locale = LocalSet::new();
    locale
        .run_until(async {
            let dati = Rc::new(5);
            let copia = Rc::clone(&dati);
            let task = spawn_local(async move { *copia + 1 });
            println!("{}", task.await.unwrap());
        })
        .await;
}
```

```uscita
6
```

## Cedere il turno con yield_now {#task-yield}
sintassi: tokio::task::yield_now().await
cosa: Rimette il task in coda e lascia correre gli altri: serve nei cicli lunghi che non hanno altri `.await`.
cerca: yield_now cooperativo cedere turno scheduler ciclo lungo starvation
livello: avanzato
prova: esegui
vedi: tokio.spawn-blocking

Con un solo thread, senza cedere il turno un ciclo di calcolo affama gli altri task.

```rust
use tokio::task::yield_now;

#[tokio::main(flavor = "current_thread")]
async fn main() {
    let altro = tokio::spawn(async { println!("altro task") });
    println!("prima");
    yield_now().await;
    println!("dopo");
    altro.await.unwrap();
}
```

```uscita
prima
altro task
dopo
```

## Lanciare un task da un thread normale {#handle-da-thread}
sintassi: Handle::current() · handle.spawn(futuro) · handle.block_on(futuro)
cosa: `Handle` è un riferimento al runtime che puoi passare a un thread standard per lanciarvi task o aspettare futuri.
cerca: Handle current runtime thread std spawn block_on sincrono callback no reactor running
livello: avanzato
prova: esegui
vedi: tokio.runtime-block-on

Un thread nato fuori dal runtime non ha il contesto di Tokio: senza l’`Handle` `tokio::spawn` va in panico («there is no reactor running»).

```rust
use tokio::runtime::Handle;

#[tokio::main]
async fn main() {
    let handle = Handle::current();
    let thread = std::thread::spawn(move || {
        let task = handle.spawn(async { "lanciato da un thread normale" });
        handle.block_on(task).unwrap()
    });
    println!("{}", thread.join().unwrap());
}
```

```uscita
lanciato da un thread normale
```
