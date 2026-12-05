---
argomento: rust-sqlx
titolo: Rust con sqlx
intro: sqlx è asincrono e funziona con SQLite, PostgreSQL e MySQL con la stessa API. Le query sono testo SQL con parametri `bind`; il risultato si legge a riga o in una struct con `FromRow`. Serve un runtime come tokio: `.await` fa da solo diventare `main` asincrona.
---

## Collegarsi a PostgreSQL con sqlx {#rust-sqlx-connetti}
sintassi: PgPool::connect(&url).await? · SqlitePool::connect("sqlite://file.db").await?
cosa: `PgPool::connect` crea un pool di connessioni a PostgreSQL da un URL. Per SQLite si usa `SqlitePool` con `sqlite://file.db` (e `?mode=rwc` per crearlo se manca).
cerca: PgPool connect SqlitePool MySqlPool URL DATABASE_URL pool connessione connettersi collegarsi sqlx tokio
concetto: dbcodice.connetti
livello: base
vedi: dbcodice.rust-apri, dbcodice.node-pg-apri

L’URL arriva da una variabile d’ambiente (qui `DATABASE_URL`): la password non va scritta nel sorgente.

```rust
use sqlx::PgPool;

let url = std::env::var("DATABASE_URL")?;
let pool = PgPool::connect(&url).await?;
let (versione,): (String,) = sqlx::query_as("SHOW server_version").fetch_one(&pool).await?;
println!("PostgreSQL {}", &versione[..2]);
pool.close().await;
```

```uscita
PostgreSQL 18
```

## Leggere righe con parametri {#rust-sqlx-query}
sintassi: sqlx::query(sql).bind(valore).fetch_all(&pool).await? · riga.get("colonna")
cosa: `query` prepara il comando, `bind` riempie i segnaposto in ordine e `fetch_all` restituisce tutte le righe. Con `riga.get("nome")` leggi una colonna nel tipo che scrivi a sinistra.
cerca: query bind fetch_all Row get segnaposto ?1 parametri leggere righe select sqlx
concetto: dbcodice.parametri
livello: base
vedi: dbcodice.rust-tutte, dbcodice.node-sqlite-per-id

Il segnaposto è `?` in SQLite e MySQL, `$1`, `$2` in PostgreSQL. I valori non finiscono mai nel testo SQL.

```rust
use sqlx::{Row, SqlitePool};

let pool = SqlitePool::connect("sqlite://rubrica.sqlite").await?;
let righe = sqlx::query("SELECT nome, citta FROM contatti WHERE citta = ?1 ORDER BY id")
    .bind("Milano")
    .fetch_all(&pool)
    .await?;
for riga in righe {
    let nome: String = riga.get("nome");
    println!("{nome}");
}
```

```uscita
Marco
Luca
```

## Trasformare le righe in struct con FromRow {#rust-sqlx-struct}
sintassi: #[derive(sqlx::FromRow)] struct Tipo { … } · sqlx::query_as::<_, Tipo>(sql)
cosa: Con `FromRow` sqlx riempie la `struct` abbinando le colonne ai campi per nome. `query_as` restituisce direttamente un `Vec<Tipo>`; per le colonne che possono mancare il campo è un `Option`.
cerca: FromRow query_as derive struct mapping colonne campi Vec Option riga oggetto modello
concetto: dbcodice.mappa-oggetti
livello: base
vedi: dbcodice.rust-oggetti

Le colonne devono avere lo stesso nome dei campi: se no usa un alias nell’SQL (`SELECT citta AS luogo`).

```rust
use sqlx::{FromRow, SqlitePool};

#[derive(FromRow)]
struct Contatto {
    id: i64,
    nome: String,
    citta: Option<String>,
}

let pool = SqlitePool::connect("sqlite://rubrica.sqlite").await?;
let sql = "SELECT id, nome, citta FROM contatti WHERE id IN (1, 5) ORDER BY id";
for c in sqlx::query_as::<_, Contatto>(sql).fetch_all(&pool).await? {
    println!("{} {} {:?}", c.id, c.nome, c.citta);
}
```

```uscita
1 Anna Some("Roma")
5 Sara None
```

## Inserire una riga e ottenere l’id {#rust-sqlx-inserisci}
sintassi: sqlx::query_as("INSERT … RETURNING id").bind(valore).fetch_one(&pool).await?
cosa: PostgreSQL non ha un «ultimo id inserito»: con `RETURNING id` l’id nuovo torna nella stessa istruzione e `fetch_one` lo legge. `execute` serve quando non ti serve niente indietro.
cerca: RETURNING fetch_one execute rows_affected insert id generato identity serial query_as
concetto: dbcodice.inserisci
livello: base
vedi: dbcodice.rust-inserisci, dbcodice.node-pg-inserisci

`execute` restituisce un esito con `rows_affected()`: quante righe ha scritto.

```rust
use sqlx::PgPool;

let pool = PgPool::connect(&std::env::var("DATABASE_URL")?).await?;
let (id,): (i32,) = sqlx::query_as("INSERT INTO contatti (nome, citta) VALUES ($1, $2) RETURNING id")
    .bind("Irene")
    .bind("Genova")
    .fetch_one(&pool)
    .await?;
println!("id nuovo: {id}");
```

```uscita
id nuovo: 9
```

## Leggere un solo valore o niente {#rust-sqlx-scalare}
sintassi: sqlx::query_scalar(sql).fetch_one(&pool) · .fetch_optional(&pool)
cosa: `query_scalar` restituisce la prima colonna della prima riga, già convertita. `fetch_optional` dà `None` se la riga non c’è, mentre `fetch_one` in quel caso restituisce l’errore `RowNotFound`.
cerca: query_scalar fetch_one fetch_optional RowNotFound COUNT valore singolo non trovato Option
concetto: dbcodice.interroga
livello: base
vedi: dbcodice.rust-per-id

Per cercare per chiave primaria usa `fetch_optional`: «non trovato» è un caso normale, non un errore.

```rust
use sqlx::SqlitePool;

let pool = SqlitePool::connect("sqlite://rubrica.sqlite").await?;
let totale: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM contatti").fetch_one(&pool).await?;
let nome: Option<String> = sqlx::query_scalar("SELECT nome FROM contatti WHERE id = ?1")
    .bind(99)
    .fetch_optional(&pool)
    .await?;
println!("{totale} contatti, id 99: {nome:?}");
```

```uscita
8 contatti, id 99: None
```

## Fare più scritture tutto o niente {#rust-sqlx-transazione}
sintassi: let mut tx = pool.begin().await?; … .execute(&mut *tx) · tx.commit().await?
cosa: `begin` apre la transazione; i comandi si eseguono su `&mut *tx` invece che sul pool. Con `commit` si conferma, con `rollback` (o lasciando cadere `tx`) si annulla tutto.
cerca: begin commit rollback transazione atomica tutto o niente Transaction execute &mut *tx
concetto: dbcodice.transazione
livello: medio
vedi: dbcodice.rust-transazione, dbcodice.node-pg-transazione

Se `tx` esce dallo scope senza `commit` sqlx annulla da solo: nessuna scrittura resta a metà.

```rust
use sqlx::SqlitePool;

let pool = SqlitePool::connect("sqlite://rubrica.sqlite").await?;
let mut tx = pool.begin().await?;
sqlx::query("INSERT INTO gruppi (nome) VALUES ('Sport')").execute(&mut *tx).await?;
tx.rollback().await?;
let n: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM gruppi").fetch_one(&pool).await?;
println!("gruppi: {n}");
```

```uscita
gruppi: 3
```

## Inserire molte righe con QueryBuilder {#rust-sqlx-blocchi}
sintassi: let mut q = QueryBuilder::new("INSERT INTO t (c) "); q.push_values(elenco, |mut riga, x| { riga.push_bind(x); })
cosa: `QueryBuilder` costruisce un solo `INSERT` con tanti gruppi di valori, ognuno con i suoi parametri: un solo comando per centinaia di righe, senza incollare testo.
cerca: QueryBuilder push_values push_bind bulk insert batch inserimento massivo più righe
concetto: dbcodice.inserisci-blocchi
livello: medio
vedi: dbcodice.rust-blocchi, dbcodice.node-pg-blocchi

I database limitano i parametri di un comando (32 766 in SQLite, 65 535 in PostgreSQL): per elenchi molto grandi spezza in gruppi.

```rust
use sqlx::{QueryBuilder, SqlitePool};

let pool = SqlitePool::connect("sqlite://rubrica.sqlite").await?;
let mut query = QueryBuilder::new("INSERT INTO gruppi (nome) ");
query.push_values(0..500, |mut riga, i| {
    riga.push_bind(format!("Gruppo {i}"));
});
let esito = query.build().execute(&pool).await?;
println!("righe scritte: {}", esito.rows_affected());
```

```uscita
righe scritte: 500
```

## Riconoscere il vincolo violato {#rust-sqlx-vincolo}
sintassi: Err(sqlx::Error::Database(e)) → e.is_unique_violation() · e.code() · e.constraint()
cosa: Gli errori del database arrivano come `sqlx::Error::Database`: `is_unique_violation()`, `is_foreign_key_violation()` e `is_check_violation()` rispondono senza conoscere i codici del singolo database.
cerca: sqlx::Error::Database is_unique_violation is_foreign_key_violation DatabaseError code constraint errore vincolo
concetto: dbcodice.vincolo
livello: medio
vedi: dbcodice.rust-errore, dbcodice.node-sqlite-vincolo

`e.code()` restituisce il codice del database (`23505` in PostgreSQL, `2067` in SQLite) e `e.constraint()` il nome del vincolo, se il database lo dà.

```rust
use sqlx::SqlitePool;

let pool = SqlitePool::connect("sqlite://rubrica.sqlite").await?;
let esito = sqlx::query("INSERT INTO gruppi (nome) VALUES ('Amici')").execute(&pool).await;
if let Err(sqlx::Error::Database(e)) = esito {
    println!("{} {:?}", e.is_unique_violation(), e.code());
}
```

```uscita
true Some("2067")
```

## Regolare il pool di connessioni {#rust-sqlx-pool}
sintassi: PgPoolOptions::new().max_connections(n).acquire_timeout(durata).connect(&url).await?
cosa: `PgPoolOptions` fissa quante connessioni il pool può aprire e quanto aspettare per averne una libera. Si crea il pool una volta e si clona (è un `Arc` dentro) per condividerlo.
cerca: PgPoolOptions max_connections min_connections acquire_timeout idle_timeout pool dimensione Pool clone
concetto: dbcodice.pool
livello: medio
vedi: dbcodice.node-pg-pool, dbcodice.rust-diesel-pool

Con troppe richieste insieme le successive aspettano una connessione libera e, scaduto `acquire_timeout`, ricevono un errore.

```rust
use sqlx::postgres::PgPoolOptions;
use std::time::Duration;

let pool = PgPoolOptions::new()
    .max_connections(5)
    .acquire_timeout(Duration::from_secs(3))
    .connect(&std::env::var("DATABASE_URL")?)
    .await?;
println!("massimo {} connessioni", pool.options().get_max_connections());
```

```uscita
massimo 5 connessioni
```

## Leggere date e valori mancanti in PostgreSQL {#rust-sqlx-tipi}
sintassi: query_scalar::<_, Option<NaiveDate>>(sql) · feature "chrono"
cosa: Con la feature `chrono` una colonna `date` si legge come `NaiveDate`, e un valore mancante come `Option`. Il tipo Rust deve combaciare con quello della colonna, altrimenti sqlx dà un errore.
cerca: chrono NaiveDate Option date timestamp tipo colonna NULL uuid Uuid DateTime Utc
concetto: dbcodice.date
livello: medio
vedi: dbcodice.rust-date

`timestamptz` si legge come `DateTime<Utc>`, `timestamp` come `NaiveDateTime`, `uuid` come `uuid::Uuid`.

```rust
use chrono::NaiveDate;
use sqlx::PgPool;

let pool = PgPool::connect(&std::env::var("DATABASE_URL")?).await?;
for id in [1, 5] {
    let nato: Option<NaiveDate> = sqlx::query_scalar("SELECT nato FROM contatti WHERE id = $1")
        .bind(id)
        .fetch_one(&pool)
        .await?;
    println!("{id}: {nato:?}");
}
```

```uscita
1: Some(1990-05-12)
5: None
```

## Salvare e interrogare una colonna jsonb {#rust-sqlx-json}
sintassi: .bind(Json(valore)) · sqlx::types::Json<T> · dati ->> 'chiave' · dati @> '{…}'
cosa: Con la feature `json` il wrapper `Json(valore)` trasforma un `serde_json::Value` o una `struct` in un `jsonb`. `->>` estrae un campo come testo, `@>` cerca i documenti che lo contengono.
cerca: Json jsonb serde_json json! colonna operatore ->> @> contiene documento JSON PostgreSQL
concetto: dbcodice.json
livello: medio
vedi: dbcodice.node-pg-json

Una tabella `TEMP` esiste solo per la connessione che l’ha creata: per questo qui si usa una `PgConnection` e non un pool.

```rust
use sqlx::{types::Json, Connection, PgConnection};

let mut conn = PgConnection::connect(&std::env::var("DATABASE_URL")?).await?;
sqlx::query("CREATE TEMP TABLE eventi (dati jsonb)").execute(&mut conn).await?;
sqlx::query("INSERT INTO eventi VALUES ($1)")
    .bind(Json(serde_json::json!({ "tipo": "riunione", "ore": 2 })))
    .execute(&mut conn)
    .await?;
let tipo: String = sqlx::query_scalar(r#"SELECT dati ->> 'tipo' FROM eventi WHERE dati @> '{"ore": 2}'"#)
    .fetch_one(&mut conn)
    .await?;
println!("{tipo}");
```

```uscita
riunione
```

## Applicare le migrazioni da una cartella {#rust-sqlx-migrazioni}
sintassi: Migrator::new(Path::new("migrations")).await?.run(&pool).await? · sqlx::migrate!("./migrations")
cosa: Ogni migrazione è un file SQL numerato nella cartella `migrations`. `run` applica solo quelle non ancora eseguite, in ordine, e le segna nella tabella `_sqlx_migrations`.
cerca: Migrator migrate! sqlx migrate add cartella migrations _sqlx_migrations versione schema aggiornare
concetto: dbcodice.migrazione
livello: avanzato
vedi: dbcodice.rust-migrazioni, dbcodice.sicurezza-migrazioni

In un programma vero si scrive `sqlx::migrate!("./migrations").run(&pool).await?`: la macro incorpora i file nell’eseguibile e li crea il comando `sqlx migrate add nome`.

```sql prepara
-- file: migrations/0001_note.sql
CREATE TABLE note (id INTEGER PRIMARY KEY, testo TEXT NOT NULL);
```

```sql prepara
-- file: migrations/0002_autore.sql
ALTER TABLE note ADD COLUMN autore TEXT;
```

```rust
use sqlx::{migrate::Migrator, SqlitePool};
use std::path::Path;

let pool = SqlitePool::connect("sqlite://rubrica.sqlite").await?;
let migrazioni = Migrator::new(Path::new("migrations")).await?;
migrazioni.run(&pool).await?;
let applicate: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM _sqlx_migrations").fetch_one(&pool).await?;
println!("migrazioni applicate: {applicate}");
```

```uscita
migrazioni applicate: 2
```
