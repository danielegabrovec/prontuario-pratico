---
argomento: mag-server
titolo: Magazzino · Server e richieste
intro: Laboratorio Rust del magazzino. Scarica il progetto Cargo per trovare il codice nel suo contesto e ripetere le verifiche.
---

## Aprire il servizio su loopback {#mag-porta}
sintassi: TcpListener::bind(("127.0.0.1", porta)).await
cosa: Acquisisci la porta prima di creare il database e avvia il server con le rotte Axum.
cerca: tokio rust magazzino server asincrono localhost bind api porta
livello: medio
prova: compila

Con ATLANTE_PORTA uguale a 0 il sistema sceglie una porta libera. Leggi il numero effettivo dal terminale.

```rust
#[tokio::main]
async fn main() -> Result<(), Box<dyn Error>> {
    let url = std::env::var("ATLANTE_DATABASE_URL")
        .unwrap_or_else(|_| "sqlite://magazzino-demo.sqlite?mode=rwc".into());
    let porta = std::env::var("ATLANTE_PORTA").unwrap_or_else(|_| "8181".into()).parse::<u16>()?;
    let listener = TcpListener::bind(("127.0.0.1", porta)).await?;
    let pool = archivio::apri(&url).await?;
    if std::env::args().any(|a| a == "--esempio") && archivio::elenco(&pool).await?.is_empty() {
        archivio::lotto(&pool, &nucleo::campione()).await?;
    }
    println!("Magazzino locale http://{}", listener.local_addr()?);
    axum::serve(listener, router(pool)).await?;
    Ok(())
}
```

## Verificare due prelievi concorrenti {#mag-prelievi}
sintassi: tokio::join!(preleva(), preleva())
cosa: Avvia due richieste da tre pezzi contro una disponibilità di quattro. Controlla entrambe le risposte e la giacenza finale.
cerca: tokio rust magazzino concorrenza join scorta simultanei disponibilità
livello: medio
prova: compila

Sono previsti un successo e un conflitto. L’ordine delle risposte può cambiare, perciò il test ordina i codici di stato.

```rust
#[tokio::test]
async fn prelievi_in_concorrenza() {
    let pool = archivio::apri("sqlite::memory:").await.unwrap();
    archivio::lotto(&pool, &nucleo::campione()).await.unwrap();
    let app = router(pool.clone());
    let preleva = || richiesta(&app, "POST", "/prodotti/1/prelievo", json!({"pezzi":3}));
    let (a, b) = tokio::join!(preleva(), preleva());
    let mut stati = [a.0, b.0];
    stati.sort();
    assert_eq!(stati, [200, 409]);
    assert_eq!(archivio::cerca(&pool, 1).await.unwrap().unwrap().pezzi, 1);
}
```
