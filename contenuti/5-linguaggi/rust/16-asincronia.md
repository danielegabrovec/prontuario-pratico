---
argomento: asincronia
titolo: Thread e concorrenza
intro: std::thread, move e scope, Arc con Mutex e RwLock, canali mpsc, atomici, Send e Sync; un cenno ad async e await.
---

## Eseguire codice in un thread {#thread-spawn}
sintassi: thread::spawn(|| { … })
cosa: `thread::spawn` avvia una closure in un nuovo thread e restituisce un `JoinHandle`; il risultato della closure si legge con `join()`.
cerca: thread spawn JoinHandle thread parallelo avviare nuovo thread std::thread
concetto: asincrono.thread
livello: base
vedi: rust.thread-join, rust.thread-move

Quando `main` termina, tutti gli altri thread vengono fermati: aspetta quelli che ti servono con `join`.

```rust
use std::thread;

let maniglia = thread::spawn(|| {
    println!("sono nel thread");
    21 * 2
});
let risultato = maniglia.join().unwrap();
println!("risultato: {risultato}");
```

```uscita
sono nel thread
risultato: 42
```

## Aspettare più thread e raccogliere i risultati {#thread-join}
sintassi: maniglia.join() → Result<T, …>
cosa: `join()` blocca finché il thread finisce e restituisce il suo valore; raccogliere i `JoinHandle` in un vettore permette di attenderli tutti, nell’ordine che vuoi.
cerca: join JoinHandle attendere thread vettore risultati collect più thread
concetto: asincrono.attendi-thread
livello: base
vedi: rust.thread-spawn, rust.thread-panico

I thread girano in parallelo, ma leggendo i risultati con `join` in sequenza l’ordine di stampa è sempre lo stesso.

```rust
use std::thread;

let maniglie: Vec<_> = (1..=3)
    .map(|i| thread::spawn(move || i * i))
    .collect();
for m in maniglie {
    println!("{}", m.join().unwrap());
}
```

```uscita
1
4
9
```

## Passare dati a un thread con move {#thread-move}
sintassi: thread::spawn(move || { … })
cosa: Un thread può vivere più a lungo della funzione che lo avvia, quindi la closure deve possedere i dati: `move` li sposta al suo interno.
cerca: move closure ownership thread dati possesso spostare borrowed value outlive E0373
livello: base
vedi: rust.thread-scope, rust.thread-spawn

Senza `move` il compilatore protesta («may outlive borrowed value»): dopo lo spostamento la variabile non si può più usare nel thread principale.

```rust
use std::thread;

let nomi = vec!["Anna", "Marco"];
let m = thread::spawn(move || {
    for n in &nomi {
        println!("ciao {n}");
    }
    nomi.len()
});
println!("{}", m.join().unwrap());
```

```uscita
ciao Anna
ciao Marco
2
```

## Prestare i dati ai thread con thread::scope {#thread-scope}
sintassi: thread::scope(|s| { s.spawn(|| …); })
cosa: I thread dello `scope` finiscono prima che lo `scope` termini, quindi possono prendere in prestito variabili locali senza `move` e senza `Arc`.
cerca: scope scoped threads prestito riferimento senza Arc parallelo dividere slice
livello: medio
vedi: rust.thread-move, rust.thread-arc-mutex

Più thread possono leggere lo stesso dato; per scrivere dallo stesso punto serve comunque un `Mutex` o un atomico.

```rust
use std::thread;

let numeri = vec![1, 2, 3, 4, 5, 6];
let (sinistra, destra) = numeri.split_at(3);
let (a, b) = thread::scope(|s| {
    let t1 = s.spawn(|| sinistra.iter().sum::<i32>());
    let t2 = s.spawn(|| destra.iter().sum::<i32>());
    (t1.join().unwrap(), t2.join().unwrap())
});
println!("{a} {b}");
```

```uscita
6 15
```

## Condividere un dato modificabile con Arc e Mutex {#thread-arc-mutex}
sintassi: Arc<Mutex<T>> · Arc::clone(&x) · x.lock().unwrap()
cosa: `Arc` permette a più thread di possedere lo stesso dato; `Mutex` lascia entrare un thread alla volta con `lock()`. Il blocco si rilascia da solo a fine ambito.
cerca: Arc Mutex lock contatore condiviso dati condivisi sincronizzazione guard race
concetto: asincrono.mutex
livello: base
vedi: rust.thread-rwlock, rust.thread-atomici

Tieni il blocco il meno possibile: finché la guardia è viva, gli altri thread aspettano.

```rust
use std::sync::{Arc, Mutex};
use std::thread;

let contatore = Arc::new(Mutex::new(0));
let maniglie: Vec<_> = (0..4)
    .map(|_| {
        let c = Arc::clone(&contatore);
        thread::spawn(move || *c.lock().unwrap() += 250)
    })
    .collect();
for m in maniglie {
    m.join().unwrap();
}
println!("{}", *contatore.lock().unwrap());
```

```uscita
1000
```

## Molti lettori o uno scrittore con RwLock {#thread-rwlock}
sintassi: lock.read().unwrap() · lock.write().unwrap()
cosa: `RwLock` ammette molti lettori contemporanei oppure uno scrittore solo: conviene quando si legge molto più di quanto si scriva.
cerca: RwLock read write lettori scrittori lock condiviso sola lettura
concetto: asincrono.mutex
livello: medio
vedi: rust.thread-arc-mutex

Non chiedere `write()` mentre hai ancora una guardia di `read()` nello stesso thread: può bloccarsi per sempre (deadlock) o andare in panic.

```rust
use std::sync::RwLock;

let config = RwLock::new(String::from("v1"));
{
    let lettore1 = config.read().unwrap();
    let lettore2 = config.read().unwrap();
    println!("{lettore1} {lettore2}");
}
*config.write().unwrap() = String::from("v2");
println!("{}", config.read().unwrap());
```

```uscita
v1 v1
v2
```

## Scambiare messaggi tra thread con mpsc {#thread-mpsc}
sintassi: let (invia, ricevi) = mpsc::channel();
cosa: Un canale `mpsc` (molti produttori, un consumatore) passa valori da un thread all’altro: `send` li mette in coda, il ricevitore li legge in ordine.
cerca: mpsc channel Sender Receiver send recv messaggi canale coda produttore consumatore
concetto: asincrono.canale
livello: base
vedi: rust.thread-mpsc-produttori, tokio.canale-mpsc

Il ciclo `for` sul ricevitore finisce da solo quando tutti i mittenti sono stati rilasciati.

```rust
use std::sync::mpsc;
use std::thread;

let (invia, ricevi) = mpsc::channel();
thread::spawn(move || {
    for n in 1..=3 {
        invia.send(n * 10).unwrap();
    }
});
for valore in ricevi {
    println!("ricevuto {valore}");
}
```

```uscita
ricevuto 10
ricevuto 20
ricevuto 30
```

## Avere più produttori su un solo canale {#thread-mpsc-produttori}
sintassi: let invia2 = invia.clone();
cosa: Il mittente si clona, uno per thread; il ricevitore finisce solo quando tutte le copie, compreso l’originale, sono state rilasciate con `drop`.
cerca: mpsc clone Sender più produttori drop canale chiuso recv iter blocco infinito
livello: medio
vedi: rust.thread-mpsc

Se dimentichi `drop(invia)` l’originale resta vivo e il ciclo sul ricevitore non termina mai.

```rust
use std::sync::mpsc;
use std::thread;

let (invia, ricevi) = mpsc::channel();
for id in 1..=3 {
    let invia = invia.clone();
    thread::spawn(move || invia.send(id).unwrap());
}
drop(invia);
let mut ricevuti: Vec<i32> = ricevi.iter().collect();
ricevuti.sort();
println!("{ricevuti:?}");
```

```uscita
[1, 2, 3]
```

## Contare tra thread senza lock con gli atomici {#thread-atomici}
sintassi: AtomicUsize::new(0) · fetch_add(1, Ordering::SeqCst) · load(Ordering::SeqCst)
cosa: I tipi atomici (`AtomicUsize`, `AtomicBool`…) si modificano da più thread senza `Mutex`: più veloci per contatori e flag semplici.
cerca: atomic AtomicUsize AtomicBool fetch_add Ordering SeqCst contatore lock-free
concetto: asincrono.atomico
livello: medio
vedi: rust.thread-arc-mutex

`SeqCst` è l’ordinamento più rigoroso e il più sicuro da scegliere finché non studi gli altri.

```rust
use std::sync::atomic::{AtomicUsize, Ordering};
use std::thread;

static CONTA: AtomicUsize = AtomicUsize::new(0);
thread::scope(|s| {
    for _ in 0..4 {
        s.spawn(|| CONTA.fetch_add(100, Ordering::SeqCst));
    }
});
println!("{}", CONTA.load(Ordering::SeqCst));
```

```uscita
400
```

## Capire perché un tipo non passa tra thread {#thread-send-sync}
sintassi: T: Send (si può spostare) · T: Sync (si può condividere)
cosa: `Send` e `Sync` sono marcatori automatici: il compilatore rifiuta di mandare in un thread i tipi che non li hanno, come `Rc`, e così elimina le corse sui dati.
cerca: Send Sync Rc cannot be sent between threads safely E0277 marker
livello: avanzato
atteso: errore
vedi: rust.thread-arc-mutex

La soluzione per `Rc` è `Arc`: stesso uso, ma con il contatore atomico.

```rust
use std::rc::Rc;
use std::thread;

let dato = Rc::new(5);
let m = thread::spawn(move || println!("{dato}"));
m.join().unwrap();
```

```uscita
error[E0277]: `Rc<i32>` cannot be sent between threads safely
```

## Accorgersi che un thread è andato in panico {#thread-panico}
sintassi: maniglia.join().is_err()
cosa: Un panico in un thread non ferma gli altri: `join()` restituisce `Err` con il motivo, e il thread principale decide che cosa fare.
cerca: join Err panic thread panico isolato errore thread JoinError poison
livello: medio
vedi: rust.thread-join

Un `Mutex` tenuto da un thread andato in panico diventa «avvelenato»: `lock()` restituisce `Err`.

```rust
use std::thread;

let m = thread::spawn(|| {
    if true {
        panic!("guasto nel thread");
    }
});
println!("{}", m.join().is_err());
```

```uscita
true
```

## Capire che un futuro async non parte da solo {#async-futuro-pigro}
sintassi: async fn nome() -> T · futuro.await
cosa: Una `async fn` restituisce un futuro: un valore che descrive il lavoro ma non lo esegue. Servono `.await` dentro un’altra funzione `async` e un runtime come Tokio.
cerca: async await future futuro pigro lazy runtime Future trait asincrono std
livello: medio
vedi: tokio.async-fn-await, tokio.futuro-pigro

La libreria standard definisce il trait `Future` ma non include un runtime: per eseguire codice `async` si usa un crate.

```rust
async fn saluta(nome: &str) -> String {
    format!("Ciao {nome}")
}

fn main() {
    let futuro = saluta("Anna");
    drop(futuro);
    println!("il futuro non ha fatto niente");
}
```

```uscita
il futuro non ha fatto niente
```

## Eseguire due task async insieme con Tokio {#async-tokio}
sintassi: #[tokio::main] async fn main() · tokio::spawn(async { … })
cosa: Con Tokio `#[tokio::main]` crea il runtime e `tokio::spawn` lancia i task; `.await` sul `JoinHandle` restituisce il risultato. Cargo.toml: `tokio = { version = "1", features = ["full"] }`.
cerca: tokio spawn async await runtime main task asincrono crate Cargo.toml
concetto: asincrono.async-await
livello: medio
vedi: tokio.main-macro, tokio.task-spawn

Per le operazioni di rete o di disco concorrenti i task async costano molto meno dei thread; per il calcolo puro restano i thread.

```rust
#[tokio::main]
async fn main() {
    let a = tokio::spawn(async { 1 + 1 });
    let b = tokio::spawn(async { 2 + 2 });
    println!("{} {}", a.await.unwrap(), b.await.unwrap());
}
```

```uscita
2 4
```
