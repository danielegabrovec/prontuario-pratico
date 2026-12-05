---
argomento: rete
titolo: Rete TCP e UDP
intro: Server e client con TcpListener, TcpStream e UdpSocket; gli esempi usano la porta 0 e l’indirizzo locale.
---

## Mettersi in ascolto con TcpListener {#rete-bind}
sintassi: TcpListener::bind("indirizzo:porta").await?
cosa: Apre una porta TCP per ricevere connessioni; con la porta `0` il sistema ne sceglie una libera, che leggi con `local_addr()`.
cerca: TcpListener bind porta ascolto local_addr server tcp indirizzo address already in use
livello: base
prova: esegui
vedi: tokio.rete-connect, rust.rete-tcp-ascolta

Se la porta è già usata `bind` restituisce l’errore `AddrInUse`.

```rust
use tokio::net::TcpListener;

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let ascolto = TcpListener::bind("127.0.0.1:0").await?;
    let indirizzo = ascolto.local_addr()?;
    println!("indirizzo: {}", indirizzo.ip());
    println!("porta assegnata: {}", indirizzo.port() > 0);
    Ok(())
}
```

```uscita
indirizzo: 127.0.0.1
porta assegnata: true
```

## Collegarsi a un server con TcpStream {#rete-connect}
sintassi: TcpStream::connect(indirizzo).await?
cosa: Apre una connessione TCP verso un server. Il server la riceve con `accept()` e ottiene l’altro lato del collegamento.
cerca: TcpStream connect client collegarsi accept socket connessione tcp
livello: base
prova: esegui
vedi: tokio.rete-bind

La connessione si chiude quando il `TcpStream` viene distrutto: chi legge dall’altra parte riceve la fine dei dati.

```rust
use tokio::io::{AsyncReadExt, AsyncWriteExt};
use tokio::net::{TcpListener, TcpStream};

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let ascolto = TcpListener::bind("127.0.0.1:0").await?;
    let mut client = TcpStream::connect(ascolto.local_addr()?).await?;
    tokio::spawn(async move {
        ascolto.accept().await.unwrap().0.write_all(b"Benvenuta Anna").await.unwrap();
    });
    let mut testo = String::new();
    client.read_to_string(&mut testo).await?;
    println!("{testo}");
    Ok(())
}
```

```uscita
Benvenuta Anna
```

## Accettare connessioni in un ciclo {#rete-accept-ciclo}
sintassi: loop { let (socket, _) = ascolto.accept().await?; tokio::spawn(…) }
cosa: Un server accetta a ripetizione e affida ogni connessione a un task: così può servire molti client insieme senza rallentare l’`accept`.
cerca: accept loop spawn server concorrente client multipli gestire connessioni peer_addr
livello: base
prova: compila
vedi: tokio.rete-connect

Il ciclo non finisce mai: per fermarlo usa `select!` con un segnale di chiusura.

```rust
use tokio::net::{TcpListener, TcpStream};

async fn gestisci(socket: TcpStream) {
    println!("client collegato: {:?}", socket.peer_addr());
}

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let ascolto = TcpListener::bind("127.0.0.1:8080").await?;
    loop {
        let (socket, _) = ascolto.accept().await?;
        tokio::spawn(gestisci(socket));
    }
}
```

## Leggere e scrivere byte su un socket {#rete-leggi-scrivi}
sintassi: socket.write_all(byte).await? · socket.read_exact(&mut buffer).await?
cosa: `write_all` invia tutti i byte; `read_exact` aspetta di averne ricevuti esattamente quanti ne entra nel buffer.
cerca: write_all read_exact read socket byte buffer inviare ricevere tcp
livello: base
prova: esegui
vedi: tokio.rete-connect

`read` invece restituisce quello che è arrivato finora, anche meno del buffer: TCP non conserva i confini dei messaggi.

```rust
use tokio::io::{AsyncReadExt, AsyncWriteExt};
use tokio::net::{TcpListener, TcpStream};

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let ascolto = TcpListener::bind("127.0.0.1:0").await?;
    let mut client = TcpStream::connect(ascolto.local_addr()?).await?;
    let (mut server, _) = ascolto.accept().await?;
    client.write_all(b"ping").await?;
    let mut buffer = [0u8; 4];
    server.read_exact(&mut buffer).await?;
    println!("{}", String::from_utf8_lossy(&buffer));
    Ok(())
}
```

```uscita
ping
```

## Leggere un socket riga per riga {#rete-righe}
sintassi: BufReader::new(socket).lines()
cosa: Con `BufReader` e `lines()` un socket si legge come un file di testo: una riga per ogni `\n`. È la base dei protocolli a righe.
cerca: lines next_line BufReader socket righe protocollo testo newline tcp
livello: base
prova: esegui
vedi: tokio.io-righe

Alla chiusura della connessione `next_line` restituisce `None`.

```rust
use tokio::io::{AsyncBufReadExt, AsyncWriteExt, BufReader};
use tokio::net::{TcpListener, TcpStream};

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let ascolto = TcpListener::bind("127.0.0.1:0").await?;
    let mut client = TcpStream::connect(ascolto.local_addr()?).await?;
    client.write_all(b"Anna\nMarco\n").await?;
    let (server, _) = ascolto.accept().await?;
    let mut righe = BufReader::new(server).lines();
    for _ in 0..2 {
        println!("{}", righe.next_line().await?.unwrap());
    }
    Ok(())
}
```

```uscita
Anna
Marco
```

## Dividere un socket in lettura e scrittura {#rete-split}
sintassi: let (lettura, scrittura) = stream.into_split()
cosa: `into_split` separa il `TcpStream` in due metà indipendenti, che puoi spostare in task diversi: uno legge mentre l’altro scrive.
cerca: into_split split OwnedReadHalf OwnedWriteHalf lettura scrittura task separati
livello: medio
prova: esegui
vedi: tokio.rete-leggi-scrivi

`split()` (senza `into_`) presta le due metà senza spostare il socket, ma restano legate a un solo task.

```rust
use tokio::io::{AsyncReadExt, AsyncWriteExt};
use tokio::net::{TcpListener, TcpStream};

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let ascolto = TcpListener::bind("127.0.0.1:0").await?;
    let client = TcpStream::connect(ascolto.local_addr()?).await?;
    let (mut server, _) = ascolto.accept().await?;
    let (_lettura, mut scrittura) = client.into_split();
    tokio::spawn(async move { scrittura.write_all(b"dal task").await });
    let mut testo = [0u8; 8];
    server.read_exact(&mut testo).await?;
    println!("{}", String::from_utf8_lossy(&testo));
    Ok(())
}
```

```uscita
dal task
```

## Dire «ho finito di scrivere» con shutdown {#rete-shutdown}
sintassi: socket.shutdown().await?
cosa: Chiude solo la scrittura: l’altro lato vede la fine dei dati e `read_to_end` termina, ma tu puoi ancora leggere la risposta.
cerca: shutdown half close fine dati EOF read_to_end chiudere scrittura tcp
livello: medio
prova: esegui
vedi: tokio.rete-leggi-scrivi

Senza `shutdown` o `drop`, `read_to_end` dall’altra parte aspetta per sempre.

```rust
use tokio::io::{AsyncReadExt, AsyncWriteExt};
use tokio::net::{TcpListener, TcpStream};

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let ascolto = TcpListener::bind("127.0.0.1:0").await?;
    let mut client = TcpStream::connect(ascolto.local_addr()?).await?;
    let (mut server, _) = ascolto.accept().await?;
    client.write_all(b"Anna Bianchi").await?;
    client.shutdown().await?;
    let mut ricevuto = Vec::new();
    server.read_to_end(&mut ricevuto).await?;
    println!("{} byte", ricevuto.len());
    Ok(())
}
```

```uscita
12 byte
```

## Messaggi con la lunghezza davanti {#rete-lunghezza}
sintassi: socket.write_u32(n).await? · socket.read_u32().await?
cosa: Per delimitare i messaggi su TCP si invia prima la lunghezza (`write_u32`) e poi i dati; chi legge sa quanti byte aspettare con `read_exact`.
cerca: write_u32 read_u32 framing lunghezza prefisso protocollo messaggio binario
livello: avanzato
prova: esegui
vedi: tokio.rete-leggi-scrivi

`write_u32` scrive in big endian; il crate `tokio-util` offre `LengthDelimitedCodec` per automatizzare lo schema.

```rust
use tokio::io::{AsyncReadExt, AsyncWriteExt};
use tokio::net::{TcpListener, TcpStream};

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let ascolto = TcpListener::bind("127.0.0.1:0").await?;
    let mut client = TcpStream::connect(ascolto.local_addr()?).await?;
    let (mut server, _) = ascolto.accept().await?;
    client.write_u32(5).await?;
    client.write_all(b"Marco").await?;
    let mut dati = vec![0u8; server.read_u32().await? as usize];
    server.read_exact(&mut dati).await?;
    println!("{}", String::from_utf8_lossy(&dati));
    Ok(())
}
```

```uscita
Marco
```

## Mandare datagrammi con UdpSocket {#rete-udp}
sintassi: socket.send_to(byte, indirizzo).await? · socket.recv_from(&mut buffer).await?
cosa: UDP spedisce pacchetti singoli senza connessione: `send_to` li invia a un indirizzo, `recv_from` ne riceve uno e dice da chi viene.
cerca: UdpSocket send_to recv_from datagramma udp pacchetto senza connessione
livello: medio
prova: esegui
vedi: tokio.rete-bind

UDP non garantisce consegna né ordine: i pacchetti possono perdersi.

```rust
use tokio::net::UdpSocket;

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let ricevente = UdpSocket::bind("127.0.0.1:0").await?;
    let mittente = UdpSocket::bind("127.0.0.1:0").await?;
    mittente.send_to(b"ciao via UDP", ricevente.local_addr()?).await?;
    let mut buffer = [0u8; 64];
    let (letti, da) = ricevente.recv_from(&mut buffer).await?;
    println!("{}", String::from_utf8_lossy(&buffer[..letti]));
    println!("mittente riconosciuto: {}", da == mittente.local_addr()?);
    Ok(())
}
```

```uscita
ciao via UDP
mittente riconosciuto: true
```

## Gestire una connessione rifiutata {#rete-rifiutata}
sintassi: Err(errore) if errore.kind() == ErrorKind::ConnectionRefused
cosa: Se sulla porta non c’è nessun server, `connect` fallisce: `errore.kind()` distingue il rifiuto da altri problemi, come un timeout.
cerca: ConnectionRefused connect errore kind io::Error porta chiusa server spento
livello: medio
prova: esegui
vedi: tokio.rete-connect

Abbina `connect` a `timeout` per non aspettare a lungo un server che non risponde affatto.

```rust
use tokio::net::{TcpListener, TcpStream};

#[tokio::main]
async fn main() {
    let ascolto = TcpListener::bind("127.0.0.1:0").await.unwrap();
    let indirizzo = ascolto.local_addr().unwrap();
    drop(ascolto);
    match TcpStream::connect(indirizzo).await {
        Ok(_) => println!("connesso"),
        Err(errore) => println!("errore: {:?}", errore.kind()),
    }
}
```

```uscita
errore: ConnectionRefused
```
