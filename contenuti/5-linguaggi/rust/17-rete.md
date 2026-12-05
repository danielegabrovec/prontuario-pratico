---
argomento: rete
titolo: Rete e HTTP
intro: std::net per TCP e UDP, gli indirizzi IP e un server HTTP minimo; reqwest per le richieste HTTP vere.
---

## Mettersi in ascolto su una porta TCP {#rete-tcp-ascolta}
sintassi: TcpListener::bind("indirizzo:porta")
cosa: `bind` apre una porta in ascolto; con la porta `0` il sistema ne sceglie una libera, che si legge con `local_addr()`. `accept()` attende un client.
cerca: TcpListener bind accept porta socket server ascolto local_addr porta 0
livello: base
vedi: rust.rete-tcp-eco, tokio.rete-bind

Per accettare i client in ciclo si usa `for flusso in ascoltatore.incoming()`.

```rust
use std::net::TcpListener;

let ascoltatore = TcpListener::bind("127.0.0.1:0")?;
let indirizzo = ascoltatore.local_addr()?;
println!("ip {}", indirizzo.ip());
println!("porta assegnata: {}", indirizzo.port() > 0);
```

```uscita
ip 127.0.0.1
porta assegnata: true
```

## Collegare un client a un server TCP {#rete-tcp-eco}
sintassi: TcpStream::connect(indirizzo)
cosa: `TcpStream::connect` apre la connessione; il flusso si legge con `Read` e si scrive con `Write`. L’esempio avvia un server in un thread e vi si collega da solo.
cerca: TcpStream connect client socket TCP read_to_string write_all localhost thread
livello: medio
vedi: rust.rete-tcp-righe, rust.rete-tcp-ascolta

Il client legge finché il server chiude la connessione: `read_to_string` termina quando riceve la fine del flusso.

```rust
use std::io::{Read, Write};
use std::net::{TcpListener, TcpStream};
use std::thread;

let ascoltatore = TcpListener::bind("127.0.0.1:0")?;
let indirizzo = ascoltatore.local_addr()?;
let server = thread::spawn(move || {
    let (mut cliente, _) = ascoltatore.accept().unwrap();
    cliente.write_all(b"benvenuto").unwrap();
});
let mut socket = TcpStream::connect(indirizzo)?;
let mut testo = String::new();
socket.read_to_string(&mut testo)?;
println!("{testo}");
server.join().unwrap();
```

```uscita
benvenuto
```

## Leggere un flusso TCP riga per riga {#rete-tcp-righe}
sintassi: BufReader::new(flusso).lines()
cosa: Un `TcpStream` si legge come un file: `BufReader` e `lines()` restituiscono una riga alla volta fino alla chiusura della connessione.
cerca: BufReader lines TcpStream protocollo righe socket messaggi newline writeln
livello: medio
vedi: rust.rete-tcp-eco

Il lettore si ferma quando l’altro lato chiude il socket: qui lo fa il `drop(socket)`.

```rust
use std::io::{BufRead, BufReader, Write};
use std::net::{TcpListener, TcpStream};
use std::thread;

let ascoltatore = TcpListener::bind("127.0.0.1:0")?;
let indirizzo = ascoltatore.local_addr()?;
let server = thread::spawn(move || {
    let (cliente, _) = ascoltatore.accept().unwrap();
    BufReader::new(cliente).lines().map(|r| r.unwrap()).collect::<Vec<_>>()
});
let mut socket = TcpStream::connect(indirizzo)?;
writeln!(socket, "Anna")?;
writeln!(socket, "Marco")?;
drop(socket);
println!("{:?}", server.join().unwrap());
```

```uscita
["Anna", "Marco"]
```

## Non aspettare per sempre con un timeout {#rete-tcp-timeout}
sintassi: socket.set_read_timeout(Some(Duration::from_millis(ms)))
cosa: Senza timeout una `read` aspetta all’infinito; con `set_read_timeout` restituisce un errore se non arriva niente entro il tempo indicato.
cerca: set_read_timeout set_write_timeout timeout socket ErrorKind WouldBlock TimedOut Duration
concetto: asincrono.timeout
livello: medio
vedi: rust.rete-tcp-eco

Il tipo di errore cambia da sistema a sistema (`WouldBlock` su Linux e macOS, `TimedOut` su Windows): controlla entrambi.

```rust
use std::io::{ErrorKind, Read};
use std::net::{TcpListener, TcpStream};
use std::time::Duration;

let ascoltatore = TcpListener::bind("127.0.0.1:0")?;
let mut socket = TcpStream::connect(ascoltatore.local_addr()?)?;
socket.set_read_timeout(Some(Duration::from_millis(100)))?;
let mut buffer = [0u8; 8];
match socket.read(&mut buffer) {
    Err(e) if matches!(e.kind(), ErrorKind::WouldBlock | ErrorKind::TimedOut) => {
        println!("nessun dato entro il tempo massimo")
    }
    altro => println!("{altro:?}"),
}
```

```uscita
nessun dato entro il tempo massimo
```

## Mandare un datagramma con UDP {#rete-udp}
sintassi: UdpSocket::bind(indirizzo) · send_to(byte, destinazione) · recv_from(&mut buffer)
cosa: UDP spedisce messaggi singoli senza connessione: `send_to` li invia, `recv_from` li riceve insieme all’indirizzo del mittente.
cerca: UdpSocket send_to recv_from datagramma UDP socket messaggio senza connessione
livello: medio
vedi: rust.rete-tcp-eco

UDP non garantisce consegna né ordine: su una rete vera un messaggio può andare perso.

```rust
use std::net::UdpSocket;

let ricevitore = UdpSocket::bind("127.0.0.1:0")?;
let mittente = UdpSocket::bind("127.0.0.1:0")?;
mittente.send_to(b"ping", ricevitore.local_addr()?)?;
let mut buffer = [0u8; 16];
let (n, _) = ricevitore.recv_from(&mut buffer)?;
println!("{}", String::from_utf8_lossy(&buffer[..n]));
```

```uscita
ping
```

## Leggere un indirizzo IP o una porta da un testo {#rete-indirizzo}
sintassi: "127.0.0.1:8080".parse::<SocketAddr>() · "10.0.0.1".parse::<IpAddr>()
cosa: `IpAddr` e `SocketAddr` si ricavano con `parse()` e offrono metodi come `ip()`, `port()` e `is_loopback()`; un testo non valido dà un errore.
cerca: IpAddr SocketAddr parse indirizzo IP porta Ipv4Addr loopback ToSocketAddrs
livello: medio
vedi: rust.rete-tcp-ascolta

Per risolvere un nome di dominio c’è `ToSocketAddrs`, usato anche da `bind` e `connect`.

```rust
use std::net::{IpAddr, SocketAddr};

let ip: IpAddr = "192.168.1.10".parse()?;
let indirizzo: SocketAddr = "127.0.0.1:8080".parse()?;
println!("{ip} loopback: {}", ip.is_loopback());
println!("{} {}", indirizzo.ip(), indirizzo.port());
println!("{}", "non-un-ip".parse::<IpAddr>().is_err());
```

```uscita
192.168.1.10 loopback: false
127.0.0.1 8080
true
```

## Rispondere a una richiesta HTTP con la sola std {#rete-http-std}
sintassi: HTTP/1.1 200 OK\r\nContent-Length: n\r\n\r\ncorpo
cosa: HTTP è testo sopra TCP: un server minimo legge la richiesta e scrive la riga di stato, le intestazioni, una riga vuota e il corpo. Per un server vero si usa `axum`.
cerca: HTTP server std TcpListener richiesta risposta 200 OK Content-Length protocollo a mano
concetto: rete.server
livello: avanzato
vedi: rust.rete-tcp-eco, rust.rete-reqwest-get, axum.rotta-metodi

Le righe di HTTP finiscono con `\r\n` e le intestazioni con una riga vuota.

```rust
use std::io::{Read, Write};
use std::net::{TcpListener, TcpStream};

let ascoltatore = TcpListener::bind("127.0.0.1:0")?;
let indirizzo = ascoltatore.local_addr()?;
std::thread::spawn(move || {
    let (mut cliente, _) = ascoltatore.accept().unwrap();
    cliente.read(&mut [0u8; 512]).unwrap();
    cliente.write_all(b"HTTP/1.1 200 OK\r\nContent-Length: 2\r\n\r\nok").unwrap();
});
let mut socket = TcpStream::connect(indirizzo)?;
socket.write_all(b"GET / HTTP/1.1\r\nHost: x\r\n\r\n")?;
let mut risposta = String::new();
socket.read_to_string(&mut risposta)?;
println!("{}", risposta.lines().next().unwrap());
```

```uscita
HTTP/1.1 200 OK
```

## Scaricare una pagina con reqwest {#rete-reqwest-get}
sintassi: reqwest::blocking::get(url)?.text()?
cosa: Il crate `reqwest` fa le richieste HTTP: la versione `blocking` è la più semplice, senza async. Aggiungilo con `cargo add reqwest --features blocking,json`.
cerca: reqwest get HTTP richiesta scaricare pagina blocking text client crate Cargo.toml
concetto: rete.get
livello: base
prova: fermo
vedi: rust.rete-reqwest-post, rust.rete-reqwest-json

La libreria standard non ha un client HTTP: reqwest è il crate più usato.

```rust
fn main() -> Result<(), reqwest::Error> {
    let risposta = reqwest::blocking::get("https://example.com")?;
    println!("stato: {}", risposta.status());
    let corpo = risposta.text()?;
    println!("{} caratteri", corpo.len());
    Ok(())
}
```

## Inviare dati JSON con una richiesta POST {#rete-reqwest-post}
sintassi: Client::new().post(url).json(&dati).send()?
cosa: Il metodo `json` serializza un valore `serde` nel corpo, imposta `Content-Type` e prepara la richiesta; `send()` la invia e `status()` dà il codice di risposta.
cerca: reqwest post json body serde_json send status Client invio dati
concetto: rete.post
livello: medio
prova: fermo
vedi: rust.rete-reqwest-get, rust.rete-reqwest-json

Servono le feature `blocking` e `json` di reqwest e il crate `serde_json` per la macro `json!`.

```rust
fn main() -> Result<(), reqwest::Error> {
    let risposta = reqwest::blocking::Client::new()
        .post("https://example.com/api/contatti")
        .json(&serde_json::json!({ "nome": "Anna", "citta": "Roma" }))
        .send()?;
    println!("{}", risposta.status());
    Ok(())
}
```

## Leggere una risposta JSON in una struct {#rete-reqwest-json}
sintassi: risposta.json::<Tipo>().await?
cosa: Con `serde::Deserialize` sulla struct, `json()` converte il corpo della risposta direttamente nel tuo tipo; la versione async richiede Tokio.
cerca: reqwest json Deserialize serde risposta struct async await tokio parse corpo
concetto: rete.corpo-json
livello: medio
prova: fermo
vedi: rust.rete-reqwest-get, tokio.main-macro

I campi della struct devono avere lo stesso nome delle chiavi del JSON, oppure `#[serde(rename = "…")]`.

```rust
#[derive(serde::Deserialize, Debug)]
struct Contatto {
    nome: String,
}

#[tokio::main]
async fn main() -> Result<(), reqwest::Error> {
    let url = "https://example.com/api/contatti/1";
    let contatto: Contatto = reqwest::get(url).await?.json().await?;
    println!("{contatto:?}");
    Ok(())
}
```
