---
argomento: mag-task
titolo: Magazzino · Task e canali
intro: Laboratorio Rust del magazzino. Scarica il progetto Cargo per trovare il codice nel suo contesto e ripetere le verifiche.
---

## Spostare i dati dentro un task {#mag-sposta}
sintassi: tokio::spawn(async move { … })
cosa: Trasferisci il vettore nel task e recupera il valore prodotto tramite il suo JoinHandle.
cerca: tokio rust magazzino task ownership move await spawn
livello: medio
prova: esegui

Dopo il trasferimento il vettore non è più disponibile al chiamante. Il test somma i pezzi del campione.

```rust
#[tokio::test]
async fn sposta() {
    let righe = nucleo::campione();
    let lavoro = tokio::spawn(async move { righe.iter().map(|p| p.pezzi).sum::<i64>() });
    let totale = lavoro.await.unwrap();
    assert_eq!(totale, 6);
    println!("sposta={totale}");
}
```

```uscita
sposta=6
```

## Inviare quantità con un canale limitato {#mag-coda}
sintassi: mpsc::channel(2)
cosa: Passa tre valori attraverso un canale con due posti. Il produttore attende quando non c’è spazio.
cerca: tokio rust magazzino mpsc coda asincrona canale limitato
livello: medio
prova: esegui

Il ciclo ricevente termina quando il produttore lascia cadere il mittente. Conservare una copia del mittente terrebbe aperto il canale.

```rust
async fn coda() {
    let (tx, mut rx) = mpsc::channel(2);
    let invia = tokio::spawn(async move {
        for p in nucleo::campione() {
            tx.send(p.pezzi).await.unwrap();
        }
    });
    let mut ricevuti = vec![];
    while let Some(n) = rx.recv().await {
        ricevuti.push(n);
    }
    invia.await.unwrap();
    assert_eq!(ricevuti, [4, 2, 0]);
    println!("coda={ricevuti:?}");
}
```

```uscita
coda=[4, 2, 0]
```

## Ricevere un solo risultato {#mag-risposta}
sintassi: oneshot::channel()
cosa: Invia il numero degli articoli da un task al suo chiamante con un canale per un singolo valore.
cerca: tokio rust magazzino oneshot risultato inviare canale
livello: medio
prova: esegui

La chiamata send consuma il mittente. Nel test unwrap fa fallire la prova se il canale è chiuso.

```rust
#[tokio::test]
async fn risposta() {
    let (tx, rx) = oneshot::channel();
    let lavoro = tokio::spawn(async move {
        tx.send(nucleo::campione().len()).unwrap();
    });
    let n = rx.await.unwrap();
    lavoro.await.unwrap();
    assert_eq!(n, 3);
    println!("risposta={n}");
}
```

```uscita
risposta=3
```

## Osservare solo il valore più recente {#mag-ultimo}
sintassi: watch::channel(0)
cosa: Leggi l’ultima modifica disponibile e segnala al ricevitore che il valore è stato osservato.
cerca: tokio rust magazzino watch stato aggiornamento ultimo
livello: medio
prova: esegui

Qui le due scritture precedono la lettura. Usa una coda se devi ricevere ogni singolo cambiamento.

```rust
#[tokio::test]
async fn ultimo() {
    let (tx, mut rx) = watch::channel(0);
    tx.send(1).unwrap();
    tx.send(2).unwrap();
    rx.changed().await.unwrap();
    let valore = *rx.borrow_and_update();
    assert_eq!(valore, 2);
    println!("ultimo={valore}");
}
```

```uscita
ultimo=2
```

## Interrompere una lunga attesa {#mag-scadenza}
sintassi: timeout(durata, futuro).await
cosa: Avvolgi una futura operazione che non si completa mai in un limite temporale.
cerca: tokio rust magazzino timeout scadenza attesa future
livello: medio
prova: esegui

Il risultato di timeout indica che il tempo è scaduto. Il test non misura un tempo preciso di esecuzione.

```rust
#[tokio::test]
async fn scadenza() {
    let attesa = std::future::pending::<()>();
    let scaduto = timeout(Duration::from_millis(10), attesa).await.is_err();
    assert!(scaduto);
    println!("scadenza={scaduto}");
}
```

```uscita
scadenza=true
```

## Raccogliere i risultati di più task {#mag-paralleli}
sintassi: JoinSet::new()
cosa: Assegna ogni riga a un task e raccogli le risposte nell’ordine di completamento.
cerca: tokio rust magazzino JoinSet task concorrenti completamento
livello: medio
prova: esegui

La somma non dipende dall’ordine. Il laboratorio usa tre righe per illustrare il meccanismo e non per accelerare questo calcolo.

```rust
#[tokio::test]
async fn paralleli() {
    let mut lavori = JoinSet::new();
    for p in nucleo::campione() {
        lavori.spawn(async move { p.importo() });
    }
    let mut somma = 0;
    while let Some(r) = lavori.join_next().await {
        somma += r.unwrap();
    }
    assert_eq!(somma, 1240);
    println!("paralleli={somma}");
}
```

```uscita
paralleli=1240
```

## Proteggere un contatore condiviso {#mag-condiviso}
sintassi: Mutex::new(0)
cosa: Usa un mutex asincrono per coordinare due incrementi sulla stessa variabile.
cerca: tokio rust magazzino mutex sincronizzazione stato condiviso lock
livello: medio
prova: esegui

Il blocco protetto comprende soltanto l’incremento. Nessuna chiamata di rete trattiene il lock.

```rust
#[tokio::test]
async fn condiviso() {
    let valore = Mutex::new(0);
    let incrementa = || async {
        *valore.lock().await += 1;
    };
    tokio::join!(incrementa(), incrementa());
    let totale = valore.into_inner();
    assert_eq!(totale, 2);
    println!("condiviso={totale}");
}
```

```uscita
condiviso=2
```

## Annullare un task in attesa {#mag-annulla}
sintassi: JoinHandle::abort()
cosa: Chiedi l’annullamento e attendi la conclusione per controllare il tipo di errore ricevuto.
cerca: tokio rust magazzino abort cancellazione task joinhandle
livello: medio
prova: esegui

Il task usa un futuro che rimane in attesa. Le operazioni già concluse non vengono annullate retroattivamente.

```rust
#[tokio::test]
async fn annulla() {
    let lavoro = tokio::spawn(std::future::pending::<()>());
    lavoro.abort();
    let annullato = lavoro.await.unwrap_err().is_cancelled();
    assert!(annullato);
    println!("annulla={annullato}");
}
```

```uscita
annulla=true
```
