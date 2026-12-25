//! Esempi Tokio isolati. Nessuna porta né connessione al database.
use tokio::{
    sync::{Mutex, mpsc, oneshot, watch},
    task::JoinSet,
    time::{Duration, timeout},
};

#[tokio::test]
async fn sposta() {
    let righe = nucleo::campione();
    let lavoro = tokio::spawn(async move { righe.iter().map(|p| p.pezzi).sum::<i64>() });
    let totale = lavoro.await.unwrap();
    assert_eq!(totale, 6);
    println!("sposta={totale}");
}

#[tokio::test]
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

#[tokio::test]
async fn scadenza() {
    let attesa = std::future::pending::<()>();
    let scaduto = timeout(Duration::from_millis(10), attesa).await.is_err();
    assert!(scaduto);
    println!("scadenza={scaduto}");
}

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

#[tokio::test]
async fn annulla() {
    let lavoro = tokio::spawn(std::future::pending::<()>());
    lavoro.abort();
    let annullato = lavoro.await.unwrap_err().is_cancelled();
    assert!(annullato);
    println!("annulla={annullato}");
}
