---
argomento: 05-rust
titolo: Prova 05-rust
---

## rusqlite {#r-rusqlite}
cosa: rubrica.db.
cerca: rusqlite

```rust
let c = rusqlite::Connection::open("rubrica.db")?;
let n: i64 = c.query_row("SELECT COUNT(*) FROM contatti", [], |r| r.get(0))?;
println!("{n}");
```

## sqlx PostgreSQL {#r-sqlx-pg}
cosa: PG.
cerca: sqlx

```rust
use sqlx::postgres::PgPoolOptions;

let url = std::env::var("DATABASE_URL")?;
let pool = PgPoolOptions::new().max_connections(2).connect(&url).await?;
let (n,): (i64,) = sqlx::query_as("SELECT COUNT(*) FROM contatti").fetch_one(&pool).await?;
println!("{n}");
```

## sqlx MariaDB {#r-sqlx-maria}
cosa: Maria.
cerca: sqlx mysql

```rust
use sqlx::mysql::MySqlPoolOptions;

let url = std::env::var("MARIADB_URL")?;
let pool = MySqlPoolOptions::new().max_connections(2).connect(&url).await?;
let (n,): (i64,) = sqlx::query_as("SELECT COUNT(*) FROM contatti").fetch_one(&pool).await?;
println!("{n}");
```

## tokio-postgres {#r-tokio-pg}
cosa: PG.
cerca: tokio-postgres

```rust
let (client, conn) = tokio_postgres::connect(&format!("{}", std::env::var("DATABASE_URL")?), tokio_postgres::NoTls).await?;
tokio::spawn(async move { let _ = conn.await; });
let riga = client.query_one("SELECT COUNT(*) FROM contatti", &[]).await?;
println!("{}", riga.get::<_, i64>(0));
```

## SeaORM {#r-seaorm}
cosa: SeaORM.
cerca: sea-orm

```rust
use sea_orm::{ConnectionTrait, Database, Statement};

let db = Database::connect("sqlite://rubrica.sqlite?mode=rwc").await?;
let r = db.query_one_raw(Statement::from_string(db.get_database_backend(), "SELECT COUNT(*) AS n FROM contatti")).await?.unwrap();
println!("{}", r.try_get::<i64>("", "n")?);
```

## Diesel {#r-diesel}
cosa: Diesel.
cerca: diesel

```rust
use diesel::prelude::*;
use diesel::sql_types::BigInt;

#[derive(QueryableByName)]
struct Conteggio { #[diesel(sql_type = BigInt)] n: i64 }

let mut c = SqliteConnection::establish("rubrica.sqlite")?;
let r: Vec<Conteggio> = diesel::sql_query("SELECT COUNT(*) AS n FROM contatti").load(&mut c)?;
println!("{}", r[0].n);
```

## mongodb compila {#r-mongodb}
cosa: Solo compila.
cerca: mongodb rust
prova: compila

```rust
use mongodb::{bson::doc, Client};

let client = Client::with_uri_str(std::env::var("MONGODB_URI")?).await?;
let col = client.database("prova").collection::<mongodb::bson::Document>("c");
col.insert_one(doc! { "nome": "Anna" }).await?;
println!("{}", col.count_documents(doc! {}).await?);
```
