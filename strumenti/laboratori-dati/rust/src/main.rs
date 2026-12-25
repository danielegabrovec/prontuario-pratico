use std::{env, error::Error, time::Duration};
use sqlx::{Connection, Postgres, MySql, Sqlite};
use sqlx::postgres::PgConnectOptions;
use sqlx::mysql::MySqlConnectOptions;
use sqlx::sqlite::SqliteConnectOptions;
use odbc_api::{ConnectionOptions, Cursor, Environment};
use mongodb::{Client, bson::{Document, doc}};
use redis::Commands;

type Ris<T> = Result<T, Box<dyn Error + Send + Sync>>;
fn leggi(k: &str) -> Ris<String> { Ok(env::var(format!("ATLANTE_{k}"))?) }
fn porta() -> Ris<u16> { Ok(leggi("PORTA")?.parse()?) }

async fn sqlite(id: i32) -> Ris<Option<String>> {
    let opzioni = SqliteConnectOptions::new().filename(leggi("FILE")?).read_only(true);
    let mut db = sqlx::SqliteConnection::connect_with(&opzioni).await?;
    let nome = sqlx::query_scalar::<Sqlite, String>("SELECT nome FROM atlante_prodotti WHERE id=?")
        .bind(id).fetch_optional(&mut db).await?;
    db.close().await?;
    Ok(nome)
}

async fn postgres(id: i32) -> Ris<Option<String>> {
    let mut opzioni = PgConnectOptions::new().host("127.0.0.1").port(porta()?)
        .username(&leggi("UTENTE")?).database(&leggi("DB")?);
    if let Ok(p) = leggi("PASSWORD") { opzioni = opzioni.password(&p); }
    let mut db = sqlx::PgConnection::connect_with(&opzioni).await?;
    let nome = sqlx::query_scalar::<Postgres, String>("SELECT nome FROM atlante_prodotti WHERE id=$1")
        .bind(id).fetch_optional(&mut db).await?;
    db.close().await?;
    Ok(nome)
}

async fn mysql(id: i32) -> Ris<Option<String>> {
    let opzioni = MySqlConnectOptions::new().host("127.0.0.1").port(porta()?)
        .username(&leggi("UTENTE")?).password(&leggi("PASSWORD")?).database(&leggi("DB")?);
    let mut db = sqlx::MySqlConnection::connect_with(&opzioni).await?;
    let nome = sqlx::query_scalar::<MySql, String>("SELECT nome FROM atlante_prodotti WHERE id=?")
        .bind(id).fetch_optional(&mut db).await?;
    db.close().await?;
    Ok(nome)
}

fn sqlserver(id: i32) -> Ris<Option<String>> {
    let istanza = leggi("ISTANZA")?;
    if !istanza.chars().all(|c| c.is_ascii_alphanumeric() || c=='_') { return Err("Istanza".into()); }
    let dsn = format!(r"Driver={{ODBC Driver 17 for SQL Server}};Server=(localdb)\{istanza};Database=tempdb;Trusted_Connection=yes;");
    let ambiente = Environment::new()?;
    let db = ambiente.connect_with_connection_string(&dsn, ConnectionOptions::default())?;
    let mut cursore = db.execute("SELECT nome FROM atlante_prodotti WHERE id=?", &id, Some(5))?
        .ok_or("Cursore assente")?;
    let Some(mut riga) = cursore.next_row()? else { return Ok(None) };
    let mut testo = Vec::new();
    riga.get_wide_text(1, &mut testo)?;
    Ok(Some(String::from_utf16(&testo)?))
}

async fn mongo(id: i32) -> Ris<Option<String>> {
    let uri = format!("mongodb://127.0.0.1:{}/?serverSelectionTimeoutMS=5000",porta()?);
    let client = Client::with_uri_str(uri).await?;
    let prodotti = client.database(&leggi("DB")?).collection::<Document>("prodotti");
    let riga = prodotti.find_one(doc!{"_id":id}).await?;
    let nome = riga.map(|p| p.get_str("nome").map(str::to_owned)).transpose()?;
    drop(prodotti);
    client.shutdown().await;
    Ok(nome)
}

fn cache(id: i32) -> Ris<Option<String>> {
    let client = redis::Client::open(format!("redis://127.0.0.1:{}/",porta()?))?;
    let mut db = client.get_connection_with_timeout(Duration::from_secs(5))?;
    db.set_read_timeout(Some(Duration::from_secs(5)))?;
    Ok(db.hget(format!("atlante:{id}"),"nome")?)
}

async fn supabase(id: i32) -> Ris<Option<String>> {
    let http = reqwest::Client::builder().timeout(Duration::from_secs(5))
        .redirect(reqwest::redirect::Policy::none()).build()?;
    let righe = http.get("http://127.0.0.1:58421/rest/v1/scorte_atlante")
        .header("apikey",leggi("PUBBLICA")?).bearer_auth(leggi("SESSIONE")?)
        .query(&[("select","nome"),("id",&format!("eq.{id}"))])
        .send().await?.error_for_status()?.json::<Vec<serde_json::Value>>().await?;
    Ok(righe.first().and_then(|r| r["nome"].as_str()).map(str::to_owned))
}

#[tokio::main]
async fn main() -> Ris<()> {
    if env::args().any(|a| a=="--api") {
        let porta = env::var("ATLANTE_HTTP").unwrap_or("58533".to_owned()).parse::<u16>()?;
        let listener = tokio::net::TcpListener::bind(("127.0.0.1", porta)).await?;
        println!("http://{}", listener.local_addr()?);
        let app = axum::Router::new().route("/prodotti/{id}", axum::routing::get(dettaglio));
        axum::serve(listener, app).await?;
    } else {
        println!("{}", cerca(2).await?.as_deref().unwrap_or("assente"));
    }
    Ok(())
}

async fn cerca(id: i32) -> Ris<Option<String>> {
    match leggi("MOTORE")?.as_str() {
        "sqlite" => sqlite(id).await, "pg" => postgres(id).await, "mysql" => mysql(id).await,
        "sqlserver" => tokio::task::spawn_blocking(move || sqlserver(id)).await?,
        "mongo" => mongo(id).await,
        "redis" => tokio::task::spawn_blocking(move || cache(id)).await?,
        "supabase" => supabase(id).await, _ => Err("Motore sconosciuto".into())
    }
}

async fn dettaglio(axum::extract::Path(id): axum::extract::Path<i32>) -> impl axum::response::IntoResponse {
    use axum::http::{StatusCode,header};
    let (stato,dati) = match cerca(id).await {
        Ok(Some(nome)) => (StatusCode::OK, serde_json::json!({"id":id,"nome":nome})),
        Ok(None) => (StatusCode::NOT_FOUND, serde_json::Value::Null),
        Err(_) => (StatusCode::SERVICE_UNAVAILABLE, serde_json::Value::Null)
    };
    (stato,[(header::CACHE_CONTROL,"no-store")],axum::Json(dati))
}
