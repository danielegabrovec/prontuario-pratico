---
argomento: ricette
titolo: Ricette pronte
intro: Le cose più cercate con Tokio, ognuna completa e da copiare. Le attese sono brevi, in millisecondi.
---

## Eseguire più richieste in parallelo {#ric-richieste-parallele}
tipo: ricetta
cosa: Lancia più operazioni lente insieme con `spawn` e raccoglie i risultati nell’ordine di partenza: il tempo totale è quello della più lenta.
cerca: parallelo concorrenza richieste http spawn JoinHandle aspettare tutte scaricare più pagine
concetto: asincrono.attendi-tutte
livello: base
prova: esegui
vedi: tokio.task-molti, tokio.joinset-ordine, tokio.join-all

### 1. Simulare la richiesta
cosa: Una funzione `async` che aspetta un po’ e restituisce un testo; al posto di `sleep` ci sarebbe la chiamata di rete vera.

```rust
async fn scarica(indirizzo: &str, ms: u64) -> String {
    sleep(Duration::from_millis(ms)).await;
    format!("{indirizzo}: {} byte", indirizzo.len() * 100)
}
```

### 2. Lanciarle tutte
cosa: Ogni `tokio::spawn` parte subito; conserva gli handle in un `Vec`.

```rust
let mut task = Vec::new();
for (indirizzo, ms) in richieste {
    task.push(tokio::spawn(scarica(indirizzo, ms)));
}
```

### 3. Aspettarle in ordine
cosa: Aspettare gli handle uno dopo l’altro non rallenta niente: i task sono già tutti in corso.

```rust
for t in task {
    println!("{}", t.await.unwrap());
}
```

### Completo

```rust
use tokio::time::{Duration, Instant, sleep};

async fn scarica(indirizzo: &str, ms: u64) -> String {
    sleep(Duration::from_millis(ms)).await;
    format!("{indirizzo}: {} byte", indirizzo.len() * 100)
}

#[tokio::main]
async fn main() {
    let inizio = Instant::now();
    let richieste = [("a.example.com", 100), ("b.example.com", 60), ("c.example.com", 80)];

    let mut task = Vec::new();
    for (indirizzo, ms) in richieste {
        task.push(tokio::spawn(scarica(indirizzo, ms)));
    }
    for t in task {
        println!("{}", t.await.unwrap());
    }

    // 100 + 60 + 80 = 240 ms in fila; in parallelo ne servono circa 100
    let in_parallelo = inizio.elapsed() < Duration::from_millis(240);
    println!("più veloce che in fila: {in_parallelo}");
}
```

```uscita
a.example.com: 1300 byte
b.example.com: 1300 byte
c.example.com: 1300 byte
più veloce che in fila: true
```

## Dare un tempo massimo a un’operazione lenta {#ric-timeout-operazione}
tipo: ricetta
cosa: Avvolge una ricerca con `timeout` e distingue tre esiti: risposta, errore dell’operazione e tempo scaduto.
cerca: timeout scadenza operazione lenta Elapsed match tre esiti limite di tempo risposta
concetto: asincrono.timeout
livello: base
prova: esegui
vedi: tokio.tempo-timeout, tokio.tempo-timeout-result

### 1. L’operazione che può fallire o tardare
cosa: Restituisce `Result` e impiega un tempo variabile.

```rust
async fn cerca_contatto(nome: &str, ritardo_ms: u64) -> Result<String, String> {
    sleep(Duration::from_millis(ritardo_ms)).await;
    if nome == "Anna Bianchi" {
        Ok(format!("{nome}: anna@example.com"))
    } else {
        Err(format!("{nome} non trovato"))
    }
}
```

### 2. Il timeout e i tre esiti
cosa: `timeout` restituisce un `Result` esterno (scadenza) che contiene quello interno (l’operazione).

```rust
match timeout(Duration::from_millis(100), cerca_contatto(nome, ritardo)).await {
    Ok(Ok(testo)) => testo,
    Ok(Err(errore)) => format!("errore: {errore}"),
    Err(_) => format!("{nome}: tempo scaduto"),
}
```

### Completo

```rust
use tokio::time::{Duration, sleep, timeout};

async fn cerca_contatto(nome: &str, ritardo_ms: u64) -> Result<String, String> {
    sleep(Duration::from_millis(ritardo_ms)).await;
    if nome == "Anna Bianchi" {
        Ok(format!("{nome}: anna@example.com"))
    } else {
        Err(format!("{nome} non trovato"))
    }
}

async fn con_limite(nome: &str, ritardo: u64) -> String {
    match timeout(Duration::from_millis(100), cerca_contatto(nome, ritardo)).await {
        Ok(Ok(testo)) => testo,
        Ok(Err(errore)) => format!("errore: {errore}"),
        Err(_) => format!("{nome}: tempo scaduto"),
    }
}

#[tokio::main]
async fn main() {
    println!("{}", con_limite("Anna Bianchi", 10).await);
    println!("{}", con_limite("Luca Ferri", 10).await);
    println!("{}", con_limite("Sara Bruni", 600).await);
}
```

```uscita
Anna Bianchi: anna@example.com
errore: Luca Ferri non trovato
Sara Bruni: tempo scaduto
```

## Lavoratori che prendono i lavori da un canale {#ric-lavoratori-canale}
tipo: ricetta
cosa: Tre task prendono i lavori da una coda condivisa e mandano i risultati su un secondo canale; il programma finisce quando la coda si svuota e si chiude.
cerca: worker pool lavoratori coda canale mpsc Arc Mutex produttore consumatore job
concetto: asincrono.canale
livello: medio
prova: esegui
vedi: tokio.canale-mpsc, tokio.canale-piu-produttori, tokio.mutex-tokio

### 1. Due canali
cosa: Uno porta i lavori ai lavoratori, l’altro riporta i risultati. Il ricevitore dei lavori è unico: va messo in `Arc<Mutex<…>>` per condividerlo.

```rust
let (invia_lavori, ricevi_lavori) = mpsc::channel::<u32>(10);
let (invia_risultati, mut ricevi_risultati) = mpsc::channel::<(u32, u32)>(10);
let ricevi_lavori = Arc::new(Mutex::new(ricevi_lavori));
```

### 2. I lavoratori
cosa: Ogni lavoratore prende il lock solo il tempo di estrarre un lavoro, poi elabora senza tenerlo. `None` significa coda chiusa e vuota.

```rust
tokio::spawn(async move {
    loop {
        let lavoro = coda.lock().await.recv().await;
        let Some(numero) = lavoro else { break };
        risultati.send((numero, numero * numero)).await.unwrap();
    }
});
```

### 3. Chiudere i canali al momento giusto
cosa: Con `drop` dei mittenti originali il ciclo di lettura finisce quando tutti hanno terminato.

```rust
drop(invia_risultati);
// … invio dei lavori …
drop(invia_lavori);
```

### Completo

```rust
use std::sync::Arc;
use tokio::sync::{Mutex, mpsc};

#[tokio::main]
async fn main() {
    let (invia_lavori, ricevi_lavori) = mpsc::channel::<u32>(10);
    let (invia_risultati, mut ricevi_risultati) = mpsc::channel::<(u32, u32)>(10);
    let ricevi_lavori = Arc::new(Mutex::new(ricevi_lavori));

    for _ in 0..3 {
        let coda = Arc::clone(&ricevi_lavori);
        let risultati = invia_risultati.clone();
        tokio::spawn(async move {
            loop {
                let lavoro = coda.lock().await.recv().await;
                let Some(numero) = lavoro else { break };
                risultati.send((numero, numero * numero)).await.unwrap();
            }
        });
    }
    drop(invia_risultati);

    for numero in 1..=6 {
        invia_lavori.send(numero).await.unwrap();
    }
    drop(invia_lavori);

    let mut elenco = Vec::new();
    while let Some(coppia) = ricevi_risultati.recv().await {
        elenco.push(coppia);
    }
    elenco.sort();
    println!("{elenco:?}");
}
```

```uscita
[(1, 1), (2, 4), (3, 9), (4, 16), (5, 25), (6, 36)]
```

## Scrivere un server TCP eco {#ric-server-eco}
tipo: ricetta
cosa: Un server rimanda indietro ogni byte che riceve, con un task per ogni connessione; un client di prova nello stesso programma lo verifica.
cerca: echo server tcp eco TcpListener accept spawn io::copy client socket split
livello: medio
prova: esegui
vedi: tokio.rete-accept-ciclo, tokio.io-copy-flusso, tokio.rete-shutdown

### 1. Il gestore di una connessione
cosa: `split` dà le due metà del socket e `io::copy` travasa la lettura nella scrittura fino alla fine dei dati.

```rust
async fn eco(mut socket: TcpStream) -> io::Result<()> {
    let (mut lettura, mut scrittura) = socket.split();
    io::copy(&mut lettura, &mut scrittura).await?;
    Ok(())
}
```

### 2. Il ciclo di accettazione
cosa: `accept` in un ciclo e un `spawn` per ogni cliente: così uno lento non blocca gli altri.

```rust
loop {
    let (socket, _) = ascolto.accept().await.unwrap();
    tokio::spawn(eco(socket));
}
```

### 3. Il client di prova
cosa: Invia il messaggio, chiude la scrittura con `shutdown` per dire «ho finito» e legge la risposta fino alla fine.

```rust
client.write_all(messaggio.as_bytes()).await?;
client.shutdown().await?;
client.read_to_string(&mut risposta).await?;
```

### Completo

```rust
use tokio::io::{self, AsyncReadExt, AsyncWriteExt};
use tokio::net::{TcpListener, TcpStream};

async fn eco(mut socket: TcpStream) -> io::Result<()> {
    let (mut lettura, mut scrittura) = socket.split();
    io::copy(&mut lettura, &mut scrittura).await?;
    Ok(())
}

#[tokio::main]
async fn main() -> io::Result<()> {
    let ascolto = TcpListener::bind("127.0.0.1:0").await?;
    let indirizzo = ascolto.local_addr()?;
    tokio::spawn(async move {
        loop {
            let (socket, _) = ascolto.accept().await.unwrap();
            tokio::spawn(eco(socket));
        }
    });

    for messaggio in ["ciao", "Anna Bianchi"] {
        let mut client = TcpStream::connect(indirizzo).await?;
        client.write_all(messaggio.as_bytes()).await?;
        client.shutdown().await?;
        let mut risposta = String::new();
        client.read_to_string(&mut risposta).await?;
        println!("eco: {risposta}");
    }
    Ok(())
}
```

```uscita
eco: ciao
eco: Anna Bianchi
```

## Leggere un file in modo asincrono e analizzarlo {#ric-leggi-file-async}
tipo: ricetta
cosa: Legge un file di testo riga per riga senza caricarlo tutto in memoria e conta righe e parole.
cerca: file async lines BufReader contare righe parole leggere file grande tokio::fs
concetto: file.leggi-righe
livello: base
prova: esegui
vedi: tokio.io-righe, tokio.io-scrivi

### 1. Aprire il file
cosa: `File::open` apre in lettura; `BufReader` aggiunge un buffer così non si legge un byte alla volta.

```rust
let file = File::open("diario.txt").await?;
let mut righe = BufReader::new(file).lines();
```

### 2. Scorrere le righe
cosa: `next_line` restituisce `Some(riga)` finché ce ne sono; ogni riga arriva senza il carattere di fine riga.

```rust
while let Some(riga) = righe.next_line().await? {
    numero_righe += 1;
    numero_parole += riga.split_whitespace().count();
}
```

### Completo

```rust
use tokio::fs::{self, File};
use tokio::io::{AsyncBufReadExt, BufReader};

#[tokio::main]
async fn main() -> std::io::Result<()> {
    fs::write("diario.txt", "oggi ho studiato Tokio\ndomani studio Rust\n\nfine\n").await?;

    let file = File::open("diario.txt").await?;
    let mut righe = BufReader::new(file).lines();
    let (mut numero_righe, mut numero_parole) = (0, 0);
    while let Some(riga) = righe.next_line().await? {
        numero_righe += 1;
        numero_parole += riga.split_whitespace().count();
    }

    let riepilogo = format!("righe: {numero_righe}, parole: {numero_parole}\n");
    fs::write("riepilogo.txt", &riepilogo).await?;
    print!("{}", fs::read_to_string("riepilogo.txt").await?);
    Ok(())
}
```

```uscita
righe: 4, parole: 8
```

## Fermarsi con Ctrl+C in modo ordinato {#ric-ctrl-c}
tipo: ricetta
cosa: I lavoratori girano finché arriva Ctrl+C; il programma avvisa tutti con un canale `watch`, li aspetta e solo allora termina.
cerca: ctrl_c shutdown graceful chiusura ordinata watch segnale lavoratori interval signal
concetto: processo.segnale
livello: medio
prova: esegui
vedi: tokio.spegni-ctrl-c, tokio.spegni-watch, tokio.spegni-limite

### 1. Il lavoratore che ascolta lo stop
cosa: Un `select!` fra il suo lavoro periodico e il cambiamento del canale `watch`: al segnale esce dal ciclo.

```rust
async fn lavoratore(id: u32, mut stop: watch::Receiver<bool>) -> u32 {
    let mut battito = interval(Duration::from_millis(20));
    loop {
        tokio::select! {
            _ = battito.tick() => { /* lavoro periodico */ }
            _ = stop.changed() => break,
        }
    }
    id
}
```

### 2. Aspettare Ctrl+C
cosa: `ctrl_c()` termina alla pressione del tasto. Nell’esempio completo una scadenza fa le sue veci, così la prova finisce da sola.

```rust
tokio::select! {
    _ = tokio::signal::ctrl_c() => println!("Ctrl+C ricevuto"),
    _ = sleep(Duration::from_millis(100)) => println!("tempo di prova finito"),
}
```

### 3. Avvisare e aspettare
cosa: `send(true)` sveglia tutti i lavoratori; `join_next` raccoglie la loro uscita.

```rust
stop_tx.send(true).unwrap();
while let Some(esito) = gruppo.join_next().await { /* … */ }
```

### Completo

```rust
use tokio::sync::watch;
use tokio::task::JoinSet;
use tokio::time::{Duration, interval, sleep};

async fn lavoratore(id: u32, mut stop: watch::Receiver<bool>) -> u32 {
    let mut battito = interval(Duration::from_millis(20));
    loop {
        tokio::select! {
            _ = battito.tick() => {}
            _ = stop.changed() => break,
        }
    }
    id
}

#[tokio::main]
async fn main() {
    let (stop_tx, stop_rx) = watch::channel(false);
    let mut gruppo = JoinSet::new();
    for id in 1..=2 {
        gruppo.spawn(lavoratore(id, stop_rx.clone()));
    }

    tokio::select! {
        _ = tokio::signal::ctrl_c() => println!("Ctrl+C ricevuto"),
        _ = sleep(Duration::from_millis(100)) => println!("tempo di prova finito"),
    }

    stop_tx.send(true).unwrap();
    let mut chiusi = Vec::new();
    while let Some(esito) = gruppo.join_next().await {
        chiusi.push(esito.unwrap());
    }
    chiusi.sort();
    println!("lavoratori chiusi: {chiusi:?}");
}
```

```uscita
tempo di prova finito
lavoratori chiusi: [1, 2]
```

## Limitare quanti task lavorano insieme {#ric-limita-concorrenza}
tipo: ricetta
cosa: Lancia dieci lavori ma ne lascia partire al massimo tre alla volta con un `Semaphore`, e misura il massimo raggiunto.
cerca: semaforo Semaphore limite concorrenza rate limit permessi acquire AtomicUsize throttling
livello: medio
prova: esegui
vedi: tokio.semaforo, tokio.semaforo-owned, tokio.contatore-atomico

### 1. Il semaforo
cosa: Con tre permessi, il quarto task che chiede un permesso aspetta che uno dei tre lo restituisca.

```rust
let semaforo = Arc::new(Semaphore::new(3));
```

### 2. Il permesso dentro il task
cosa: Il permesso resta preso finché il task lo tiene: viene restituito alla fine del blocco, anche in caso di errore.

```rust
let _permesso = semaforo.acquire().await.unwrap();
```

### 3. Misurare i task in corso
cosa: Un contatore atomico sale all’ingresso e scende all’uscita; `fetch_max` ricorda il valore più alto toccato.

```rust
let adesso = attivi.fetch_add(1, Ordering::SeqCst) + 1;
massimo.fetch_max(adesso, Ordering::SeqCst);
```

### Completo

```rust
use std::sync::Arc;
use std::sync::atomic::{AtomicUsize, Ordering};
use tokio::sync::Semaphore;
use tokio::task::JoinSet;
use tokio::time::{Duration, sleep};

#[tokio::main]
async fn main() {
    let semaforo = Arc::new(Semaphore::new(3));
    let attivi = Arc::new(AtomicUsize::new(0));
    let massimo = Arc::new(AtomicUsize::new(0));
    let mut gruppo = JoinSet::new();

    for numero in 1..=10 {
        let semaforo = Arc::clone(&semaforo);
        let attivi = Arc::clone(&attivi);
        let massimo = Arc::clone(&massimo);
        gruppo.spawn(async move {
            let _permesso = semaforo.acquire().await.unwrap();
            let adesso = attivi.fetch_add(1, Ordering::SeqCst) + 1;
            massimo.fetch_max(adesso, Ordering::SeqCst);
            sleep(Duration::from_millis(20)).await;
            attivi.fetch_sub(1, Ordering::SeqCst);
            numero
        });
    }

    let completati = gruppo.join_all().await.len();
    println!("lavori completati: {completati}");
    println!("mai più di 3 insieme: {}", massimo.load(Ordering::SeqCst) <= 3);
}
```

```uscita
lavori completati: 10
mai più di 3 insieme: true
```

## Riprovare un’operazione con attesa crescente {#ric-riprova-backoff}
tipo: ricetta
cosa: Ripete un’operazione instabile fino a quattro volte, raddoppiando l’attesa a ogni errore (backoff esponenziale).
cerca: retry riprovare backoff esponenziale tentativi errore attesa raddoppia ripetizione rete
concetto: asincrono.riprova
livello: medio
prova: esegui
vedi: tokio.tempo-sleep, tokio.main-result

### 1. L’operazione che a volte fallisce
cosa: Nell’esempio fallisce per i primi due tentativi; un contatore globale li conta.

```rust
static TENTATIVI: AtomicU32 = AtomicU32::new(0);

async fn operazione_instabile() -> Result<&'static str, String> {
    let numero = TENTATIVI.fetch_add(1, Ordering::SeqCst) + 1;
    if numero < 3 { Err(format!("tentativo {numero} fallito")) } else { Ok("riuscito") }
}
```

### 2. Il ciclo con attesa crescente
cosa: Se l’operazione riesce si esce con il valore; altrimenti si aspetta e si raddoppia l’attesa.

```rust
let mut attesa = Duration::from_millis(10);
for _ in 0..4 {
    match operazione_instabile().await {
        Ok(valore) => return Ok(valore),
        Err(errore) => {
            sleep(attesa).await;
            attesa *= 2;
        }
    }
}
```

### Completo

```rust
use std::sync::atomic::{AtomicU32, Ordering};
use tokio::time::{Duration, sleep};

static TENTATIVI: AtomicU32 = AtomicU32::new(0);

async fn operazione_instabile() -> Result<&'static str, String> {
    let numero = TENTATIVI.fetch_add(1, Ordering::SeqCst) + 1;
    if numero < 3 {
        Err(format!("tentativo {numero} fallito"))
    } else {
        Ok("riuscito")
    }
}

async fn con_ripetizioni() -> Result<&'static str, String> {
    let mut attesa = Duration::from_millis(10);
    for _ in 0..4 {
        match operazione_instabile().await {
            Ok(valore) => return Ok(valore),
            Err(errore) => {
                println!("{errore}, riprovo tra {} ms", attesa.as_millis());
                sleep(attesa).await;
                attesa *= 2;
            }
        }
    }
    Err(String::from("troppi tentativi"))
}

#[tokio::main]
async fn main() {
    println!("{:?}", con_ripetizioni().await);
}
```

```uscita
tentativo 1 fallito, riprovo tra 10 ms
tentativo 2 fallito, riprovo tra 20 ms
Ok("riuscito")
```

## Contare parole in parallelo con una mappa {#ric-mappa-condivisa}
tipo: ricetta
cosa: Più task contano le parole di testi diversi e aggiornano la stessa `HashMap` protetta da un `Mutex` dentro un `Arc`.
cerca: HashMap Mutex Arc condivisa contare parole parallelo entry or_insert conteggio task
livello: medio
prova: esegui
vedi: tokio.mutex-tokio, tokio.arc-condiviso

### 1. La mappa condivisa
cosa: `Arc<Mutex<HashMap<…>>>`: l’`Arc` si clona per ogni task, il `Mutex` serializza le modifiche.

```rust
let conteggi: Arc<Mutex<HashMap<String, u32>>> = Arc::default();
```

### 2. Un task per testo
cosa: Ogni task prende il lock per ogni parola e incrementa il suo contatore con `entry`.

```rust
*conteggi.lock().await.entry(parola.to_string()).or_insert(0) += 1;
```

### 3. Leggere il risultato
cosa: Dopo `join_all` nessun task usa più la mappa: si prende il lock, si ordinano le coppie e si stampano.

```rust
let mappa = conteggi.lock().await;
let mut ordinati: Vec<_> = mappa.iter().collect();
ordinati.sort();
```

### Completo

```rust
use std::collections::HashMap;
use std::sync::Arc;
use tokio::sync::Mutex;
use tokio::task::JoinSet;

#[tokio::main]
async fn main() {
    let conteggi: Arc<Mutex<HashMap<String, u32>>> = Arc::default();
    let documenti = ["rust tokio rust", "tokio async", "rust async async"];

    let mut gruppo = JoinSet::new();
    for testo in documenti {
        let conteggi = Arc::clone(&conteggi);
        gruppo.spawn(async move {
            for parola in testo.split_whitespace() {
                *conteggi.lock().await.entry(parola.to_string()).or_insert(0) += 1;
            }
        });
    }
    gruppo.join_all().await;

    let mappa = conteggi.lock().await;
    let mut ordinati: Vec<_> = mappa.iter().collect();
    ordinati.sort();
    println!("{ordinati:?}");
}
```

```uscita
[("async", 3), ("rust", 3), ("tokio", 2)]
```

## Scrivere un mini server HTTP a mano {#ric-mini-http}
tipo: ricetta
cosa: Legge la riga di richiesta di un client HTTP, salta le intestazioni e risponde con una pagina di testo: serve a capire il protocollo, non per la produzione.
cerca: http server mano TcpListener richiesta risposta Content-Length GET protocollo socket
concetto: rete.server
livello: avanzato
prova: esegui
vedi: tokio.rete-righe, tokio.rete-accept-ciclo

### 1. Leggere la richiesta
cosa: La prima riga è «GET /percorso HTTP/1.1»; le righe successive sono intestazioni e finiscono con una riga vuota.

```rust
lettore.read_line(&mut prima).await?;
loop {
    riga.clear();
    lettore.read_line(&mut riga).await?;
    if riga.trim().is_empty() { break; }
}
```

### 2. Comporre la risposta
cosa: Riga di stato, intestazioni, riga vuota e corpo; `Content-Length` dice al client quanti byte aspettare.

```rust
let risposta = format!(
    "HTTP/1.1 200 OK\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{corpo}",
    corpo.len()
);
```

### Completo

```rust
use tokio::io::{AsyncBufReadExt, AsyncReadExt, AsyncWriteExt, BufReader};
use tokio::net::{TcpListener, TcpStream};

async fn rispondi(socket: TcpStream) -> std::io::Result<()> {
    let mut lettore = BufReader::new(socket);
    let mut prima = String::new();
    lettore.read_line(&mut prima).await?;
    let mut riga = String::new();
    loop {
        riga.clear();
        lettore.read_line(&mut riga).await?;
        if riga.trim().is_empty() {
            break;
        }
    }
    let percorso = prima.split_whitespace().nth(1).unwrap_or("/");
    let corpo = format!("Hai chiesto {percorso}\n");
    let risposta = format!(
        "HTTP/1.1 200 OK\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{corpo}",
        corpo.len()
    );
    lettore.get_mut().write_all(risposta.as_bytes()).await
}

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let ascolto = TcpListener::bind("127.0.0.1:0").await?;
    let indirizzo = ascolto.local_addr()?;
    tokio::spawn(async move {
        let (socket, _) = ascolto.accept().await.unwrap();
        rispondi(socket).await.unwrap();
    });

    let mut client = TcpStream::connect(indirizzo).await?;
    client.write_all(b"GET /contatti HTTP/1.1\r\nHost: localhost\r\n\r\n").await?;
    let mut risposta = String::new();
    client.read_to_string(&mut risposta).await?;
    for riga in risposta.lines() {
        println!("{riga}");
    }
    Ok(())
}
```

```uscita
HTTP/1.1 200 OK
Content-Length: 22
Connection: close

Hai chiesto /contatti
```

## Spostare un calcolo pesante fuori dal runtime {#ric-calcolo-blocking}
tipo: ricetta
cosa: Sposta un lavoro bloccante su un thread dedicato con `spawn_blocking`; un task orologio dimostra che il runtime ha continuato a girare.
cerca: spawn_blocking calcolo cpu bloccante thread runtime fermo current_thread battito orologio
livello: medio
prova: esegui
vedi: tokio.spawn-blocking, tokio.task-yield

### 1. Il lavoro bloccante
cosa: Una funzione normale: qui un `thread::sleep` finge un calcolo lungo o una libreria che blocca.

```rust
fn calcolo_lento() -> u64 {
    std::thread::sleep(Duration::from_millis(100));
    (1..=1000u64).sum()
}
```

### 2. Un orologio per accorgersi dei blocchi
cosa: Un task incrementa un contatore ogni 10 ms. Se il runtime si fermasse, il contatore resterebbe indietro.

```rust
let orologio = tokio::spawn(async move {
    let mut ritmo = interval(Duration::from_millis(10));
    loop {
        ritmo.tick().await;
        conta.fetch_add(1, Ordering::Relaxed);
    }
});
```

### 3. Spostarlo con spawn_blocking
cosa: `spawn_blocking` esegue la funzione su un altro thread e restituisce un handle da aspettare.

```rust
let risultato = spawn_blocking(calcolo_lento).await.unwrap();
```

### Completo

```rust
use std::sync::Arc;
use std::sync::atomic::{AtomicU32, Ordering};
use tokio::task::spawn_blocking;
use tokio::time::{Duration, interval};

fn calcolo_lento() -> u64 {
    std::thread::sleep(Duration::from_millis(100));
    (1..=1000u64).sum()
}

#[tokio::main(flavor = "current_thread")]
async fn main() {
    let battiti = Arc::new(AtomicU32::new(0));
    let conta = Arc::clone(&battiti);
    let orologio = tokio::spawn(async move {
        let mut ritmo = interval(Duration::from_millis(10));
        loop {
            ritmo.tick().await;
            conta.fetch_add(1, Ordering::Relaxed);
        }
    });

    let risultato = spawn_blocking(calcolo_lento).await.unwrap();
    orologio.abort();

    println!("risultato: {risultato}");
    println!("il runtime è rimasto attivo: {}", battiti.load(Ordering::Relaxed) >= 3);
}
```

```uscita
risultato: 500500
il runtime è rimasto attivo: true
```

## Isolare un task che va in panico {#ric-task-panico}
tipo: ricetta
cosa: Un task che va in panico non trascina gli altri: aspettando gli handle si distingue chi ha finito bene da chi è caduto.
cerca: panic panico task isolato JoinError is_panic errore gestire resilienza supervisione
livello: medio
prova: esegui
vedi: tokio.task-panico, tokio.task-molti

### 1. Task che possono cadere
cosa: Qui la divisione per zero provoca il panico del secondo task.

```rust
for divisore in divisori {
    task.push(tokio::spawn(async move { 100 / divisore }));
}
```

### 2. Distinguere gli esiti
cosa: `Err(JoinError)` con `is_panic()` vero significa panico del task; il programma continua.

```rust
match t.await {
    Ok(risultato) => println!("task {posizione}: {risultato}"),
    Err(errore) if errore.is_panic() => println!("task {posizione}: panico"),
    Err(errore) => println!("task {posizione}: {errore}"),
}
```

### Completo

```rust
#[tokio::main]
async fn main() {
    std::panic::set_hook(Box::new(|_| {}));
    let divisori: Vec<i32> = "5 0 2".split(' ').map(|testo| testo.parse().unwrap()).collect();

    let mut task = Vec::new();
    for divisore in divisori {
        task.push(tokio::spawn(async move { 100 / divisore }));
    }

    for (posizione, t) in task.into_iter().enumerate() {
        match t.await {
            Ok(risultato) => println!("task {posizione}: {risultato}"),
            Err(errore) if errore.is_panic() => println!("task {posizione}: panico"),
            Err(errore) => println!("task {posizione}: {errore}"),
        }
    }
}
```

```uscita
task 0: 20
task 1: panico
task 2: 50
```

## Costruire una pipeline a due stadi con i canali {#ric-pipeline}
tipo: ricetta
cosa: Un task produce numeri, un secondo li trasforma, il main li raccoglie: ogni stadio è un task collegato al successivo da un canale.
cerca: pipeline stadi canali mpsc produttore trasformatore consumatore catena flusso dati
concetto: asincrono.canale
livello: medio
prova: esegui
vedi: tokio.canale-mpsc, tokio.canale-chiusura

### 1. Il primo stadio
cosa: Produce i numeri e, uscendo dal task, chiude il canale distruggendo il mittente.

```rust
tokio::spawn(async move {
    for numero in 1..=5 {
        invia_numeri.send(numero).await.unwrap();
    }
});
```

### 2. Lo stadio intermedio
cosa: Legge finché il primo canale non si chiude, trasforma e passa al terzo: la chiusura si propaga da sola.

```rust
tokio::spawn(async move {
    while let Some(numero) = ricevi_numeri.recv().await {
        invia_testi.send(format!("n.{}", numero * numero)).await.unwrap();
    }
});
```

### Completo

```rust
use tokio::sync::mpsc;

#[tokio::main]
async fn main() {
    let (invia_numeri, mut ricevi_numeri) = mpsc::channel::<u32>(2);
    let (invia_testi, mut ricevi_testi) = mpsc::channel::<String>(2);

    tokio::spawn(async move {
        for numero in 1..=5 {
            invia_numeri.send(numero).await.unwrap();
        }
    });

    tokio::spawn(async move {
        while let Some(numero) = ricevi_numeri.recv().await {
            invia_testi.send(format!("n.{}", numero * numero)).await.unwrap();
        }
    });

    let mut risultati = Vec::new();
    while let Some(testo) = ricevi_testi.recv().await {
        risultati.push(testo);
    }
    println!("{}", risultati.join(" "));
}
```

```uscita
n.1 n.4 n.9 n.16 n.25
```
