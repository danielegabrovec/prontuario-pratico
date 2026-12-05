---
argomento: sincronizzazione
titolo: Dati condivisi e sincronizzazione
intro: Mutex, RwLock, semafori, notifiche e valori condivisi tra task.
---

## Proteggere un dato con il Mutex di Tokio {#mutex-tokio}
sintassi: Arc<Mutex<T>> · let mut guardia = dato.lock().await
cosa: Il `Mutex` di Tokio concede il dato a un task alla volta; `lock().await` aspetta il proprio turno senza bloccare il thread.
cerca: Mutex lock await Arc dati condivisi contatore guardia MutexGuard race
concetto: asincrono.mutex
livello: base
prova: esegui
vedi: tokio.task-move, tokio.mutex-std

Il `Mutex` va dentro un `Arc` per poterlo clonare in ogni task. Quello di Tokio serve quando la guardia deve restare viva attraverso un `.await`; per sezioni brevi va bene quello di `std`.

```rust
use std::sync::Arc;
use tokio::sync::Mutex;

#[tokio::main]
async fn main() {
    let contatore = Arc::new(Mutex::new(0));
    let mut gruppo = tokio::task::JoinSet::new();
    for _ in 0..10 {
        let contatore = Arc::clone(&contatore);
        gruppo.spawn(async move { *contatore.lock().await += 1 });
    }
    gruppo.join_all().await;
    println!("{}", *contatore.lock().await);
}
```

```uscita
10
```

## Usare il Mutex standard per sezioni brevi {#mutex-std}
sintassi: std::sync::Mutex · dato.lock().unwrap()
cosa: Se non tieni mai il lock attraverso un `.await`, il `Mutex` di `std` è più veloce di quello di Tokio ed è sufficiente per quasi tutti i casi.
cerca: std Mutex sezione critica lock unwrap guard Send future cannot be sent
livello: base
prova: esegui
vedi: tokio.mutex-tokio

La guardia di `std` non è `Send`: tenerla attraverso un `.await` dentro un task lanciato con `spawn` non compila («future cannot be sent between threads safely»).

```rust
use std::sync::{Arc, Mutex};

#[tokio::main]
async fn main() {
    let nomi = Arc::new(Mutex::new(Vec::new()));
    let copia = Arc::clone(&nomi);
    let task = tokio::spawn(async move {
        copia.lock().unwrap().push("Anna");
    });
    task.await.unwrap();
    println!("{:?}", nomi.lock().unwrap());
}
```

```uscita
["Anna"]
```

## Provare il lock senza aspettare {#mutex-try-lock}
sintassi: dato.try_lock()
cosa: Restituisce `Ok(guardia)` se il `Mutex` è libero e `Err` se qualcuno lo tiene, senza mai aspettare.
cerca: try_lock mutex occupato non bloccante TryLockError libero
livello: medio
prova: esegui
vedi: tokio.mutex-tokio

Utile per saltare un lavoro opzionale quando un altro task sta già lavorando sullo stesso dato.

```rust
use tokio::sync::Mutex;

#[tokio::main]
async fn main() {
    let dati = Mutex::new(1);
    let guardia = dati.lock().await;
    println!("occupato: {}", dati.try_lock().is_err());
    drop(guardia);
    println!("libero: {}", dati.try_lock().is_ok());
}
```

```uscita
occupato: true
libero: true
```

## Molti lettori o uno scrittore con RwLock {#rwlock}
sintassi: dato.read().await · dato.write().await
cosa: `RwLock` permette a molti task di leggere insieme oppure a uno solo di scrivere: conviene quando si legge molto più di quanto si scriva.
cerca: RwLock read write lettori scrittore lock condiviso lettura scrittura
livello: base
prova: esegui
vedi: tokio.mutex-tokio

Le scritture aspettano che tutte le letture siano finite: tieni le guardie di lettura il meno possibile.

```rust
use tokio::sync::RwLock;

#[tokio::main]
async fn main() {
    let rubrica = RwLock::new(vec![String::from("Anna")]);
    {
        let prima = rubrica.read().await;
        let seconda = rubrica.read().await;
        println!("due lettori: {} {}", prima.len(), seconda.len());
    }
    rubrica.write().await.push(String::from("Marco"));
    println!("{:?}", rubrica.read().await);
}
```

```uscita
due lettori: 1 1
["Anna", "Marco"]
```

## Limitare gli accessi con Semaphore {#semaforo}
sintassi: Semaphore::new(n) · semaforo.acquire().await
cosa: Un semaforo ha un numero fisso di permessi: `acquire` ne prende uno (aspettando se sono finiti) e lo restituisce quando il permesso viene distrutto.
cerca: Semaphore permit acquire permessi limitare concorrenza available_permits
livello: base
prova: esegui
vedi: tokio.mutex-tokio

Con un solo permesso un semaforo si comporta come un `Mutex` senza dato.

```rust
use tokio::sync::Semaphore;

#[tokio::main]
async fn main() {
    let semaforo = Semaphore::new(2);
    println!("liberi: {}", semaforo.available_permits());
    let permesso = semaforo.acquire().await.unwrap();
    println!("dopo acquire: {}", semaforo.available_permits());
    drop(permesso);
    println!("dopo drop: {}", semaforo.available_permits());
}
```

```uscita
liberi: 2
dopo acquire: 1
dopo drop: 2
```

## Passare il permesso a un task con acquire_owned {#semaforo-owned}
sintassi: Arc::clone(&semaforo).acquire_owned().await
cosa: Con un `Arc<Semaphore>` ottieni un permesso che possiede il semaforo: non ha lifetime, quindi si può spostare dentro `tokio::spawn`.
cerca: acquire_owned OwnedSemaphorePermit spawn move limite task Arc permesso
livello: medio
prova: esegui
vedi: tokio.semaforo

Il permesso torna al semaforo quando il task lo distrugge o termina.

```rust
use std::sync::Arc;
use tokio::sync::Semaphore;

#[tokio::main]
async fn main() {
    let semaforo = Arc::new(Semaphore::new(1));
    let permesso = Arc::clone(&semaforo).acquire_owned().await.unwrap();
    let task = tokio::spawn(async move {
        println!("task con permesso");
        drop(permesso);
    });
    task.await.unwrap();
    println!("liberi: {}", semaforo.available_permits());
}
```

```uscita
task con permesso
liberi: 1
```

## Prendere un permesso senza aspettare {#semaforo-try}
sintassi: semaforo.try_acquire()
cosa: Restituisce subito il permesso oppure `Err(NoPermits)` se sono finiti: permette di rifiutare il lavoro invece di accodarlo.
cerca: try_acquire NoPermits rifiutare sovraccarico rate limit non bloccante
livello: avanzato
prova: esegui
vedi: tokio.semaforo

Dopo `Semaphore::close()` l’errore diventa `Closed`.

```rust
use tokio::sync::Semaphore;

#[tokio::main]
async fn main() {
    let semaforo = Semaphore::new(1);
    let _primo = semaforo.try_acquire().unwrap();
    match semaforo.try_acquire() {
        Ok(_) => println!("preso"),
        Err(errore) => println!("rifiutato: {errore:?}"),
    }
}
```

```uscita
rifiutato: NoPermits
```

## Svegliare un task con Notify {#notify}
sintassi: notifica.notified().await · notifica.notify_one()
cosa: Un task aspetta con `notified().await`, un altro lo sveglia con `notify_one()`: un segnale senza dati.
cerca: Notify notified notify_one notify_waiters segnale sveglia condvar evento
livello: medio
prova: esegui
vedi: tokio.canale-oneshot

`notify_waiters()` sveglia tutti quelli in attesa, `notify_one()` uno solo.

```rust
use std::sync::Arc;
use tokio::sync::Notify;

#[tokio::main]
async fn main() {
    let notifica = Arc::new(Notify::new());
    let attesa = Arc::clone(&notifica);
    let task = tokio::spawn(async move {
        attesa.notified().await;
        println!("svegliato");
    });
    println!("notifico");
    notifica.notify_one();
    task.await.unwrap();
}
```

```uscita
notifico
svegliato
```

## Notify ricorda una notifica arrivata in anticipo {#notify-memoria}
sintassi: notifica.notify_one(); notifica.notified().await
cosa: Se `notify_one` arriva prima che qualcuno aspetti, Notify conserva un permesso: il primo `notified().await` successivo termina subito.
cerca: Notify permesso memorizzato notify_one prima race condition segnale perso
livello: avanzato
prova: esegui
vedi: tokio.notify

Il permesso conservato è uno solo: due `notify_one` di fila ne lasciano comunque uno.

```rust
use tokio::sync::Notify;

#[tokio::main]
async fn main() {
    let notifica = Notify::new();
    notifica.notify_one();
    notifica.notified().await;
    println!("notifica già ricevuta");
}
```

```uscita
notifica già ricevuta
```

## Farsi aspettare a vicenda con Barrier {#barriera}
sintassi: Barrier::new(n) · barriera.wait().await
cosa: Ogni task che chiama `wait` si ferma finché non sono arrivati tutti gli `n`; poi ripartono insieme. Uno solo risulta «leader».
cerca: Barrier wait is_leader sincronizzare fasi appuntamento rendez-vous
livello: avanzato
prova: esegui
vedi: tokio.semaforo

Se arrivano meno task del previsto, quelli già arrivati restano fermi per sempre.

```rust
use std::sync::Arc;
use tokio::sync::Barrier;

#[tokio::main]
async fn main() {
    let barriera = Arc::new(Barrier::new(3));
    let mut gruppo = tokio::task::JoinSet::new();
    for _ in 0..3 {
        let barriera = Arc::clone(&barriera);
        gruppo.spawn(async move { barriera.wait().await.is_leader() });
    }
    let capi = gruppo.join_all().await.into_iter().filter(|&capo| capo).count();
    println!("leader: {capi}");
}
```

```uscita
leader: 1
```

## Condividere un dato di sola lettura con Arc {#arc-condiviso}
sintassi: let copia = Arc::clone(&dato)
cosa: `Arc` conta i proprietari di un dato immutabile: ogni task ne riceve un clone economico e il dato sparisce quando l’ultimo viene distrutto.
cerca: Arc clone strong_count condividere sola lettura configurazione riferimento contato
livello: base
prova: esegui
vedi: tokio.task-move

Per modificare il dato serve un `Mutex` o un `RwLock` dentro l’`Arc`.

```rust
use std::sync::Arc;

#[tokio::main]
async fn main() {
    let rubrica = Arc::new(vec!["Anna Bianchi", "Marco Conti"]);
    println!("riferimenti: {}", Arc::strong_count(&rubrica));
    let copia = Arc::clone(&rubrica);
    println!("riferimenti: {}", Arc::strong_count(&rubrica));
    let totale = tokio::spawn(async move { copia.len() }).await.unwrap();
    println!("{totale} contatti, riferimenti: {}", Arc::strong_count(&rubrica));
}
```

```uscita
riferimenti: 1
riferimenti: 2
2 contatti, riferimenti: 1
```

## Inizializzare un valore una volta con OnceCell {#once-cell}
sintassi: cella.get_or_init(|| async { … }).await
cosa: `OnceCell` calcola il valore alla prima richiesta, anche asincrona, e lo restituisce a tutte le successive senza ricalcolarlo.
cerca: OnceCell get_or_init const_new static singleton lazy inizializzazione una volta
livello: avanzato
prova: esegui
vedi: tokio.arc-condiviso

Se più task chiedono il valore insieme, solo uno lo calcola e gli altri aspettano.

```rust
use tokio::sync::OnceCell;

static LINGUA: OnceCell<String> = OnceCell::const_new();

async fn lingua() -> &'static String {
    LINGUA.get_or_init(|| async { String::from("it-IT") }).await
}

#[tokio::main]
async fn main() {
    println!("{}", lingua().await);
    println!("valore presente: {}", LINGUA.initialized());
}
```

```uscita
it-IT
valore presente: true
```

## Un contatore senza lock con gli atomici {#contatore-atomico}
sintassi: AtomicUsize::new(0) · contatore.fetch_add(1, Ordering::Relaxed)
cosa: Per un semplice contatore o una bandiera, un tipo atomico evita il `Mutex`: l’incremento è indivisibile e non aspetta nessuno.
cerca: AtomicUsize AtomicBool fetch_add Ordering Relaxed contatore atomico lock-free
livello: medio
prova: esegui
vedi: tokio.mutex-tokio

`Ordering::Relaxed` va bene per i contatori isolati; per sincronizzare altri dati serve un ordinamento più forte.

```rust
use std::sync::Arc;
use std::sync::atomic::{AtomicUsize, Ordering};

#[tokio::main]
async fn main() {
    let contatore = Arc::new(AtomicUsize::new(0));
    let mut gruppo = tokio::task::JoinSet::new();
    for _ in 0..10 {
        let contatore = Arc::clone(&contatore);
        gruppo.spawn(async move { contatore.fetch_add(1, Ordering::Relaxed) });
    }
    gruppo.join_all().await;
    println!("{}", contatore.load(Ordering::Relaxed));
}
```

```uscita
10
```
