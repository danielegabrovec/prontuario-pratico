---
argomento: canali
titolo: Canali
intro: Far comunicare i task con mpsc, oneshot, broadcast e watch.
---

## Mandare messaggi tra task con mpsc {#canale-mpsc}
sintassi: let (invia, mut ricevi) = mpsc::channel(capacità)
cosa: Un canale con più produttori e un solo consumatore: `send().await` mette in coda, `recv().await` prende il prossimo messaggio.
cerca: mpsc channel Sender Receiver send recv messaggi coda produttore consumatore
concetto: asincrono.canale
livello: base
prova: esegui
vedi: tokio.canale-chiusura, rust.thread-mpsc

La capacità è il numero di messaggi in coda: quando è piena `send` aspetta, e questo frena i produttori troppo veloci.

```rust
use tokio::sync::mpsc;

#[tokio::main]
async fn main() {
    let (invia, mut ricevi) = mpsc::channel(8);
    tokio::spawn(async move {
        for numero in 1..=3 {
            invia.send(numero).await.unwrap();
        }
    });
    while let Some(numero) = ricevi.recv().await {
        println!("ricevuto {numero}");
    }
}
```

```uscita
ricevuto 1
ricevuto 2
ricevuto 3
```

## Sapere quando il canale è chiuso {#canale-chiusura}
sintassi: while let Some(messaggio) = ricevi.recv().await { … }
cosa: `recv` restituisce `None` quando tutti i `Sender` sono stati distrutti e la coda è vuota: è il segnale per finire il ciclo.
cerca: recv None chiusura drop sender fine canale terminare ciclo closed
livello: base
prova: esegui
vedi: tokio.canale-mpsc

Se un `Sender` resta vivo da qualche parte, il ciclo non finisce mai: è la causa classica dei programmi che si bloccano.

```rust
use tokio::sync::mpsc;

#[tokio::main]
async fn main() {
    let (invia, mut ricevi) = mpsc::channel::<i32>(4);
    invia.send(1).await.unwrap();
    drop(invia);
    println!("{:?}", ricevi.recv().await);
    println!("{:?}", ricevi.recv().await);
}
```

```uscita
Some(1)
None
```

## Più produttori con clone del Sender {#canale-piu-produttori}
sintassi: let invia2 = invia.clone()
cosa: Ogni task produttore riceve il proprio clone del `Sender`; il canale si chiude quando sono stati distrutti tutti, compreso l’originale.
cerca: clone Sender produttori multipli fan-in molti task drop originale
livello: base
prova: esegui
vedi: tokio.canale-chiusura

Dimenticare `drop(invia)` dell’originale lascia il ricevitore in attesa per sempre.

```rust
#[tokio::main]
async fn main() {
    let (invia, mut ricevi) = tokio::sync::mpsc::channel(8);
    for id in 1..=3 {
        let invia = invia.clone();
        tokio::spawn(async move { invia.send(id * 10).await.unwrap() });
    }
    drop(invia);
    let mut totale = 0;
    while let Some(valore) = ricevi.recv().await {
        totale += valore;
    }
    println!("somma {totale}");
}
```

```uscita
somma 60
```

## Inviare senza aspettare con try_send {#canale-try-send}
sintassi: invia.try_send(valore)
cosa: Prova a mettere il messaggio in coda subito: se il canale è pieno restituisce `Err(Full)` invece di aspettare.
cerca: try_send Full pieno backpressure scartare non bloccante TrySendError
livello: base
prova: esegui
vedi: tokio.canale-mpsc

È il modo di scartare i messaggi in eccesso invece di rallentare chi li produce.

```rust
use tokio::sync::mpsc::{self, error::TrySendError};

#[tokio::main]
async fn main() {
    let (invia, _ricevi) = mpsc::channel(1);
    println!("primo: {:?}", invia.try_send("a"));
    match invia.try_send("b") {
        Err(TrySendError::Full(messaggio)) => println!("pieno, scartato {messaggio}"),
        altro => println!("{altro:?}"),
    }
}
```

```uscita
primo: Ok(())
pieno, scartato b
```

## Canale senza limite con unbounded_channel {#canale-unbounded}
sintassi: let (invia, mut ricevi) = mpsc::unbounded_channel()
cosa: Come `mpsc`, ma la coda non ha limite: `send` è una funzione normale (senza `.await`) e non aspetta mai.
cerca: unbounded_channel UnboundedSender coda illimitata send sincrono memoria
livello: base
prova: esegui
vedi: tokio.canale-mpsc

Se il consumatore è più lento del produttore la memoria cresce senza fine: usalo solo quando il volume è sotto controllo.

```rust
use tokio::sync::mpsc;

#[tokio::main]
async fn main() {
    let (invia, mut ricevi) = mpsc::unbounded_channel();
    invia.send("Anna").unwrap();
    invia.send("Marco").unwrap();
    drop(invia);
    while let Some(nome) = ricevi.recv().await {
        println!("{nome}");
    }
}
```

```uscita
Anna
Marco
```

## Accorgersi che il ricevitore non c’è più {#canale-ricevitore-chiuso}
sintassi: invia.send(valore).await.is_err() · invia.is_closed()
cosa: Se il `Receiver` è stato distrutto, `send` restituisce un errore con dentro il valore non consegnato: il produttore può fermarsi.
cerca: SendError is_closed ricevitore chiuso drop send errore produttore fermare
livello: medio
prova: esegui
vedi: tokio.canale-chiusura

Un produttore che ignora l’errore continua a lavorare per nessuno.

```rust
use tokio::sync::mpsc;

#[tokio::main]
async fn main() {
    let (invia, ricevi) = mpsc::channel(4);
    drop(ricevi);
    println!("chiuso: {}", invia.is_closed());
    let esito = invia.send(5).await;
    println!("valore restituito: {}", esito.unwrap_err().0);
}
```

```uscita
chiuso: true
valore restituito: 5
```

## Inviare da un thread normale con blocking_send {#canale-blocking-send}
sintassi: invia.blocking_send(valore)
cosa: Versione sincrona di `send`, da usare in un thread standard o dentro `spawn_blocking`: mai in un task asincrono.
cerca: blocking_send blocking_recv std sincrono ponte spawn_blocking Cannot block current thread
livello: avanzato
prova: esegui
vedi: tokio.spawn-blocking

Chiamarla dentro un task asincrono va in panico («Cannot block the current thread from within a runtime»).

```rust
use tokio::sync::mpsc;

#[tokio::main]
async fn main() {
    let (invia, mut ricevi) = mpsc::channel(4);
    let thread = std::thread::spawn(move || {
        for numero in 1..=3 {
            invia.blocking_send(numero).unwrap();
        }
    });
    while let Some(numero) = ricevi.recv().await {
        print!("{numero} ");
    }
    thread.join().unwrap();
}
```

```uscita
1 2 3
```

## Mandare un solo valore con oneshot {#canale-oneshot}
sintassi: let (invia, ricevi) = oneshot::channel(); invia.send(v); ricevi.await
cosa: Un canale che porta un solo valore, una volta sola: il ricevitore è già un futuro, quindi si aspetta con `.await`.
cerca: oneshot channel un valore risultato singolo Sender Receiver RecvError notifica
livello: base
prova: esegui
vedi: tokio.canale-mpsc

Se il `Sender` viene distrutto senza inviare, il ricevitore restituisce `Err(RecvError)`.

```rust
use tokio::sync::oneshot;

#[tokio::main]
async fn main() {
    let (invia, ricevi) = oneshot::channel();
    tokio::spawn(async move {
        invia.send("elaborato").unwrap();
    });
    println!("{}", ricevi.await.unwrap());
}
```

```uscita
elaborato
```

## Chiedere e ricevere la risposta con mpsc e oneshot {#canale-richiesta-risposta}
sintassi: invia.send((dati, risposta_tx)).await; risposta_rx.await
cosa: Il messaggio porta con sé un `oneshot::Sender`: il task che lo riceve risponde direttamente a chi ha chiesto. È lo schema dell’«attore».
cerca: richiesta risposta actor attore request response oneshot mpsc servizio
livello: medio
prova: esegui
vedi: tokio.canale-oneshot

Un task proprietario dei dati e un canale di comandi evitano i `Mutex`.

```rust
use tokio::sync::{mpsc, oneshot};

#[tokio::main]
async fn main() {
    let (invia, mut ricevi) = mpsc::channel::<(u32, oneshot::Sender<u32>)>(4);
    tokio::spawn(async move {
        while let Some((numero, risposta)) = ricevi.recv().await {
            let _ = risposta.send(numero * 2);
        }
    });
    let (tx, rx) = oneshot::channel();
    invia.send((21, tx)).await.unwrap();
    println!("{}", rx.await.unwrap());
}
```

```uscita
42
```

## Trasmettere a tutti con broadcast {#canale-broadcast}
sintassi: let (invia, mut ricevi) = broadcast::channel(capacità); invia.subscribe()
cosa: Ogni messaggio inviato arriva a tutti i ricevitori iscritti; si aggiungono nuovi ascoltatori con `subscribe()`.
cerca: broadcast subscribe pubblica sottoscrivi più ricevitori eventi notifica tutti
livello: base
prova: esegui
vedi: tokio.canale-mpsc

Un ricevitore vede solo i messaggi inviati dopo la sua iscrizione, e il valore deve essere `Clone`.

```rust
use tokio::sync::broadcast;

#[tokio::main]
async fn main() {
    let (invia, mut primo) = broadcast::channel(8);
    let mut secondo = invia.subscribe();
    invia.send("Ciao a tutti").unwrap();
    println!("primo: {}", primo.recv().await.unwrap());
    println!("secondo: {}", secondo.recv().await.unwrap());
}
```

```uscita
primo: Ciao a tutti
secondo: Ciao a tutti
```

## Gestire un ricevitore troppo lento in broadcast {#canale-broadcast-lagged}
sintassi: Err(RecvError::Lagged(n))
cosa: Se un ricevitore resta indietro oltre la capacità, i messaggi più vecchi si perdono: `recv` segnala `Lagged(n)` con quanti ne ha saltati.
cerca: Lagged RecvError broadcast ricevitore lento messaggi persi capacità overflow
livello: avanzato
prova: esegui
vedi: tokio.canale-broadcast

Dopo `Lagged` il ricevitore riparte dal messaggio più vecchio ancora disponibile.

```rust
use tokio::sync::broadcast;

#[tokio::main]
async fn main() {
    let (invia, mut ricevi) = broadcast::channel(2);
    for numero in 1..=4 {
        invia.send(numero).unwrap();
    }
    println!("{:?}", ricevi.recv().await);
    println!("{:?}", ricevi.recv().await);
}
```

```uscita
Err(Lagged(2))
Ok(3)
```

## Condividere l’ultimo valore con watch {#canale-watch}
sintassi: let (invia, ricevi) = watch::channel(iniziale); *ricevi.borrow()
cosa: Un canale che conserva solo il valore più recente: chi lo legge con `borrow()` vede sempre l’ultimo, senza coda.
cerca: watch channel ultimo valore stato configurazione borrow send Sender Receiver
livello: base
prova: esegui
vedi: tokio.canale-mpsc

È adatto allo stato condiviso (configurazione, «sto chiudendo»), non ai messaggi che devono arrivare tutti.

```rust
use tokio::sync::watch;

#[tokio::main]
async fn main() {
    let (invia, ricevi) = watch::channel("avvio");
    invia.send("in corso").unwrap();
    invia.send("finito").unwrap();
    println!("ultimo: {}", *ricevi.borrow());
    println!("cambiato: {}", ricevi.has_changed().unwrap());
}
```

```uscita
ultimo: finito
cambiato: true
```

## Reagire a ogni cambiamento con changed {#canale-watch-changed}
sintassi: while ricevi.changed().await.is_ok() { … }
cosa: `changed().await` aspetta un nuovo valore; restituisce `Err` quando il `Sender` è stato distrutto, così il ciclo finisce da solo.
cerca: changed borrow_and_update watch ascolta cambiamento configurazione ciclo
livello: medio
prova: esegui
vedi: tokio.canale-watch

Se più valori arrivano in fretta, `watch` consegna solo l’ultimo.

```rust
use tokio::sync::watch;

#[tokio::main]
async fn main() {
    let (invia, mut ricevi) = watch::channel(0);
    tokio::spawn(async move {
        for numero in 1..=3 {
            invia.send(numero).unwrap();
            tokio::time::sleep(std::time::Duration::from_millis(20)).await;
        }
    });
    while ricevi.changed().await.is_ok() {
        println!("valore {}", *ricevi.borrow_and_update());
    }
}
```

```uscita
valore 1
valore 2
valore 3
```
