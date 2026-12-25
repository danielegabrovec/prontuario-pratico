use servizio::{archivio, router};
use std::error::Error;
use tokio::net::TcpListener;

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
