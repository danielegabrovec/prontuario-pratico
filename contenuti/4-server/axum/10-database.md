---
argomento: database
titolo: Database
intro: Un pool di connessioni nello stato, query parametrizzate, transazioni e rusqlite senza bloccare Tokio.
---

## Mettere un pool di connessioni nello stato {#db-pool-sqlx}
sintassi: SqlitePoolOptions::new().max_connections(5).connect(url).await
cosa: Un `Pool` apre poche connessioni e le riusa: è `Clone` a basso costo, quindi si mette direttamente nello stato dell’app.
cerca: sqlx pool connessioni sqlite state with_state max_connections connect database stato
concetto: dbcodice.pool
livello: base
vedi: axum.db-query-sqlx, axum.stato-with-state

Dipendenza: `sqlx = { version = "0.8", features = ["runtime-tokio", "sqlite"] }`. Con `mode=rwc` il file viene creato se manca.

```rust
use axum::{Router, extract::State, routing::get};
use sqlx::{SqlitePool, sqlite::SqlitePoolOptions};
async fn conta(State(pool): State<SqlitePool>) -> String {
    let totale: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM contatti").fetch_one(&pool).await.unwrap();
    format!("{totale} contatti")
}
#[tokio::main]
async fn main() {
    let pool = SqlitePoolOptions::new().max_connections(5).connect("sqlite://rubrica.db?mode=rwc").await.unwrap();
    sqlx::query("CREATE TABLE IF NOT EXISTS contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL)").execute(&pool).await.unwrap();
    let app = Router::new().route("/", get(conta)).with_state(pool);
    let listener = tokio::net::TcpListener::bind("127.0.0.1:3000").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}
```

## Leggere una riga con una query parametrizzata {#db-query-sqlx}
sintassi: sqlx::query_as::<_, Tipo>("… WHERE id = ?").bind(valore).fetch_optional(&pool)
cosa: `bind` passa i valori separati dal testo SQL: è la difesa contro l’SQL injection. `fetch_optional` dà `None` se la riga non c’è, da trasformare in 404.
cerca: sqlx query_as bind fetch_optional fromrow injection parametri select riga struct
concetto: dbcodice.parametri
livello: base
vedi: axum.db-pool-sqlx, axum.err-non-trovato

Mai costruire la query con `format!` e dati dell’utente. Con Postgres i segnaposto sono `$1`, `$2`, non `?`.

```rust
use axum::{Json, extract::{Path, State}, http::StatusCode};
use sqlx::SqlitePool;
#[derive(serde::Serialize, sqlx::FromRow)]
struct Contatto {
    id: i64,
    nome: String,
}
async fn mostra(State(pool): State<SqlitePool>, Path(id): Path<i64>) -> Result<Json<Contatto>, StatusCode> {
    let riga = sqlx::query_as::<_, Contatto>("SELECT id, nome FROM contatti WHERE id = ?").bind(id).fetch_optional(&pool).await;
    riga.map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?.map(Json).ok_or(StatusCode::NOT_FOUND)
}
```

## Inserire una riga e leggere l’id nuovo {#db-insert-sqlx}
sintassi: sqlx::query_scalar("INSERT … RETURNING id").bind(valore).fetch_one(&pool)
cosa: `RETURNING id` fa restituire alla stessa istruzione l’identificatore appena creato, senza una seconda query. Il gestore risponde 201.
cerca: sqlx insert returning id query_scalar crea contatto post 201 scrivere riga nuova
concetto: dbcodice.inserisci
livello: medio
vedi: axum.db-query-sqlx, axum.ricetta-crud

`RETURNING` è disponibile in SQLite dalla 3.35, in PostgreSQL e in MariaDB; in MySQL si legge l’id con `last_insert_id`.

```rust
use axum::{Json, extract::State, http::StatusCode};
use serde::Deserialize;
use sqlx::SqlitePool;
#[derive(Deserialize)]
struct NuovoContatto {
    nome: String,
}
async fn crea(State(pool): State<SqlitePool>, Json(dati): Json<NuovoContatto>) -> Result<(StatusCode, Json<i64>), StatusCode> {
    let id: i64 = sqlx::query_scalar("INSERT INTO contatti (nome) VALUES (?) RETURNING id")
        .bind(dati.nome)
        .fetch_one(&pool)
        .await
        .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;
    Ok((StatusCode::CREATED, Json(id)))
}
```

## Eseguire più scritture in una transazione {#db-transazione-sqlx}
sintassi: let mut tx = pool.begin().await?; … tx.commit().await?
cosa: Le istruzioni eseguite su `&mut *tx` riescono tutte o nessuna. Se non chiami `commit` (per esempio per un errore con `?`), `tx` annulla le modifiche quando esce dall’ambito.
cerca: transazione begin commit rollback sqlx atomica scritture multiple tx pool annullare
concetto: dbcodice.transazione
livello: medio
vedi: axum.db-query-sqlx

Non usare `&pool` dentro la transazione: aprirebbe un’altra connessione, fuori dalla transazione.

```rust
use sqlx::SqlitePool;
async fn sposta_in_gruppo(pool: &SqlitePool, contatto: i64, gruppo: &str) -> Result<(), sqlx::Error> {
    let mut tx = pool.begin().await?;
    sqlx::query("INSERT OR IGNORE INTO gruppi (nome) VALUES (?)").bind(gruppo).execute(&mut *tx).await?;
    sqlx::query("UPDATE contatti SET gruppo_id = (SELECT id FROM gruppi WHERE nome = ?) WHERE id = ?")
        .bind(gruppo)
        .bind(contatto)
        .execute(&mut *tx)
        .await?;
    tx.commit().await
}
```

## Creare le tabelle all’avvio con le migrazioni {#db-migrazioni-sqlx}
sintassi: sqlx::migrate!("./migrations").run(&pool).await?
cosa: `migrate!` incorpora i file `.sql` della cartella `migrations` nel programma; `run` applica quelli non ancora eseguiti, in ordine.
cerca: migrate migrazioni sqlx schema tabelle avvio cartella migrations versioni sql sqlx-cli
livello: avanzato
prova: esegui
vedi: axum.db-pool-sqlx

I file si chiamano `0001_crea_contatti.sql`, `0002_…`: il prefisso numerico dà l’ordine. Non modificare mai una migrazione già applicata.

```rust
use sqlx::sqlite::SqlitePoolOptions;

#[tokio::main]
async fn main() -> Result<(), sqlx::Error> {
    let pool = SqlitePoolOptions::new().connect("sqlite://rubrica.db?mode=rwc").await?;
    sqlx::migrate!("./migrations").run(&pool).await?;
    println!("database pronto");
    Ok(())
}
```

## Usare rusqlite senza bloccare Tokio {#db-rusqlite-blocking}
sintassi: tokio::task::spawn_blocking(move || { … }).await
cosa: `rusqlite` è sincrono: dentro un gestore asincrono la query va in `spawn_blocking`, altrimenti blocca il thread del runtime. La connessione sta in `Arc<Mutex<_>>`.
cerca: rusqlite spawn_blocking connection mutex sqlite sincrono thread bloccante arc
concetto: dbcodice.connetti
livello: medio
vedi: axum.db-spawn-blocking, axum.db-rusqlite-query

Dipendenza: `rusqlite = { version = "0.37", features = ["bundled"] }` (la versione cambia spesso: controlla quella attuale). Nello stesso progetto di sqlx 0.8 serve `rusqlite` 0.32, che collega la stessa versione di SQLite.

```rust
use axum::{extract::State, http::StatusCode};
use rusqlite::Connection;
use std::sync::{Arc, Mutex};
async fn conta(State(db): State<Arc<Mutex<Connection>>>) -> Result<String, StatusCode> {
    let risultato = tokio::task::spawn_blocking(move || {
        let conn = db.lock().unwrap();
        conn.query_row("SELECT COUNT(*) FROM contatti", [], |riga| riga.get::<_, i64>(0))
    })
    .await
    .unwrap();
    risultato.map(|n| format!("{n} contatti")).map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)
}
```

## Leggere più righe con rusqlite {#db-rusqlite-query}
sintassi: conn.prepare(sql)?.query_map([parametri], |riga| riga.get(0))
cosa: `prepare` compila la query, `query_map` la esegue con i parametri e converte ogni riga con la funzione data. `collect` raccoglie i risultati in un `Vec`.
cerca: rusqlite prepare query_map collect riga get parametri elenco select where
concetto: dbcodice.interroga
livello: medio
prova: esegui
vedi: axum.db-rusqlite-blocking

I parametri si passano come array: `["Roma"]` oppure `rusqlite::params![citta, minimo]` se hanno tipi diversi.

```rust
use rusqlite::{Connection, Result};

fn main() -> Result<()> {
    let conn = Connection::open_in_memory()?;
    conn.execute_batch("CREATE TABLE contatti (nome TEXT, citta TEXT); INSERT INTO contatti VALUES ('Anna', 'Roma'), ('Davide', 'Roma'), ('Marco', 'Milano');")?;
    let mut istruzione = conn.prepare("SELECT nome FROM contatti WHERE citta = ?1 ORDER BY nome")?;
    let nomi: Vec<String> = istruzione.query_map(["Roma"], |riga| riga.get(0))?.collect::<Result<_>>()?;
    println!("{nomi:?}");
    Ok(())
}
```

```uscita
["Anna", "Davide"]
```

## Fare un calcolo pesante dentro un gestore {#db-spawn-blocking}
sintassi: tokio::task::spawn_blocking(|| lavoro).await
cosa: Nel gestore un calcolo lungo o una libreria bloccante va in `spawn_blocking`: gira su un thread dedicato e le altre richieste non si fermano.
cerca: spawn_blocking thread bloccante cpu calcolo pesante sincrono gestore runtime lavoro
livello: medio
prova: esegui
vedi: axum.db-rusqlite-blocking, tokio.spawn-blocking

Per calcoli molto lunghi meglio un pool di thread dedicato (come `rayon`): `spawn_blocking` ha un limite di thread.

```rust
use axum::{Router, body::Body, http::Request, routing::get};
use tower::ServiceExt;
async fn pesante() {
    let somma = tokio::task::spawn_blocking(|| (1..=1_000_000u64).sum::<u64>()).await.unwrap();
    println!("somma {somma}");
}
#[tokio::main]
async fn main() {
    let app = Router::new().route("/", get(pesante));
    app.oneshot(Request::get("/").body(Body::empty()).unwrap()).await.unwrap();
}
```

```uscita
somma 500000500000
```

## Nascondere il database dietro un repository {#db-repository}
sintassi: #[derive(Clone)] struct Repository { … } · impl Repository { async fn cerca(&self, id) }
cosa: I gestori parlano solo con `Repository`. Oggi dentro c’è un vettore in memoria; domani un pool di connessioni, senza toccare i gestori.
cerca: repository pattern persistenza astrazione stato memoria database sostituire incapsulare dati
livello: avanzato
prova: esegui
vedi: axum.db-pool-sqlx, axum.stato-with-state

```rust
use axum::{Router, body::Body, extract::{Path, State}, http::Request, routing::get};
use tower::ServiceExt;
#[derive(Clone)]
struct Repository(std::sync::Arc<Vec<&'static str>>);
impl Repository {
    async fn cerca(&self, id: usize) -> Option<&'static str> { self.0.get(id).copied() }
}
async fn mostra(State(repo): State<Repository>, Path(id): Path<usize>) {
    println!("{:?}", repo.cerca(id).await);
}
#[tokio::main]
async fn main() {
    let app = Router::new().route("/{id}", get(mostra)).with_state(Repository(std::sync::Arc::new(vec!["Anna Bianchi"])));
    app.oneshot(Request::get("/0").body(Body::empty()).unwrap()).await.unwrap();
}
```

```uscita
Some("Anna Bianchi")
```
