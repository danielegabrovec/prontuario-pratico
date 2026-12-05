---
argomento: database
titolo: Database con rusqlite
intro: SQLite dal codice Rust con il crate rusqlite: connessione, parametri, letture, transazioni. Gli esempi richiedono un crate esterno e non vengono eseguiti.
---

## Aprire un database SQLite {#db-apri}
sintassi: Connection::open("file.db") · Connection::open_in_memory()
cosa: `Connection::open` apre il file (lo crea se manca); `open_in_memory` crea un database temporaneo che sparisce alla chiusura, ottimo per i test.
cerca: rusqlite Connection open open_in_memory SQLite database file connessione bundled Cargo.toml
concetto: dbcodice.connetti
livello: base
prova: fermo
vedi: rust.db-inserisci, rust.db-chiudi

Aggiungi il crate con `cargo add rusqlite --features bundled`: la feature `bundled` compila SQLite insieme al programma, senza installarlo.

```rust
use rusqlite::Connection;

fn main() -> rusqlite::Result<()> {
    let conn = Connection::open("rubrica.db")?;
    conn.execute_batch(
        "CREATE TABLE IF NOT EXISTS contatti (
            id INTEGER PRIMARY KEY, nome TEXT NOT NULL, citta TEXT)",
    )?;
    println!("database pronto");
    Ok(())
}
```

## Inserire una riga con parametri {#db-inserisci}
sintassi: conn.execute("INSERT … VALUES (?1, ?2)", params![a, b])
cosa: `execute` esegue un’istruzione e restituisce il numero di righe toccate; i valori passano da `params!` e non vanno mai incollati nel testo SQL.
cerca: execute params! INSERT parametri ?1 SQL injection last_insert_rowid inserire riga
concetto: dbcodice.inserisci
livello: base
prova: fermo
vedi: rust.db-parametri-nomi, rust.db-query-map

Per un’istruzione senza parametri passa `[]` come secondo argomento.

```rust
use rusqlite::{params, Connection};

let conn = Connection::open_in_memory()?;
conn.execute("CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT, citta TEXT)", [])?;
let righe = conn.execute(
    "INSERT INTO contatti (nome, citta) VALUES (?1, ?2)",
    params!["Anna", "Roma"],
)?;
println!("{righe} riga inserita, id {}", conn.last_insert_rowid());
```

## Passare i parametri per nome {#db-parametri-nomi}
sintassi: named_params! { ":nome": valore }
cosa: Con i segnaposto `:nome` e la macro `named_params!` l’ordine dei valori non conta e la query si legge meglio quando i parametri sono tanti.
cerca: named_params segnaposto nominati :nome parametri nome query leggibile rusqlite
concetto: dbcodice.parametri
livello: medio
prova: fermo
vedi: rust.db-inserisci

Il nome include i due punti sia nella query sia nella macro.

```rust
use rusqlite::named_params;

conn.execute(
    "INSERT INTO contatti (nome, citta) VALUES (:nome, :citta)",
    named_params! { ":nome": "Marco", ":citta": "Milano" },
)?;
```

## Leggere più righe con query_map {#db-query-map}
sintassi: stmt.query_map(params, |riga| Ok(valore))
cosa: `query_map` esegue un `SELECT` e converte ogni riga con la closure; `get` legge una colonna per posizione o per nome, e `Option` gestisce i `NULL`.
cerca: query_map prepare Statement SELECT righe get Option NULL leggere risultati iteratore
concetto: dbcodice.interroga
livello: base
prova: fermo
vedi: rust.db-query-row, rust.db-inserisci

Le righe sono lette man mano: ogni elemento dell’iteratore è un `Result`, da trattare con `?`.

```rust
use rusqlite::Connection;

let conn = Connection::open_in_memory()?;
conn.execute_batch(
    "CREATE TABLE contatti (nome TEXT, citta TEXT);
     INSERT INTO contatti VALUES ('Anna', 'Roma'), ('Sara', NULL);",
)?;
let mut stmt = conn.prepare("SELECT nome, citta FROM contatti")?;
let righe = stmt.query_map([], |r| Ok((r.get::<_, String>(0)?, r.get::<_, Option<String>>(1)?)))?;
for riga in righe {
    let (nome, citta) = riga?;
    println!("{nome}: {citta:?}");
}
```

## Leggere una sola riga con query_row {#db-query-row}
sintassi: conn.query_row(sql, params, |riga| riga.get(0))
cosa: `query_row` restituisce la prima riga convertita dalla closure; se non ci sono righe dà l’errore `QueryReturnedNoRows`, che con `.optional()` diventa `None`.
cerca: query_row optional QueryReturnedNoRows una riga singola WHERE id parametri get
concetto: dbcodice.parametri
livello: base
prova: fermo
vedi: rust.db-query-map

`optional()` si importa con `use rusqlite::OptionalExtension;`.

```rust
use rusqlite::OptionalExtension;

let nome: Option<String> = conn
    .query_row(
        "SELECT nome FROM contatti WHERE id = ?1",
        [7],
        |riga| riga.get(0),
    )
    .optional()?;
println!("{nome:?}");
```

## Modificare ed eliminare righe {#db-aggiorna-elimina}
sintassi: conn.execute("UPDATE …", params) · conn.execute("DELETE …", params)
cosa: `UPDATE` e `DELETE` passano da `execute`, che restituisce quante righe sono state modificate o eliminate: utile per sapere se la condizione ha trovato qualcosa.
cerca: UPDATE DELETE execute righe modificate eliminate cancellare aggiornare rusqlite conteggio
concetto: dbcodice.aggiorna
livello: base
prova: fermo
vedi: rust.db-inserisci

Senza `WHERE` l’istruzione agisce su tutte le righe della tabella.

```rust
let modificate = conn.execute(
    "UPDATE contatti SET citta = ?1 WHERE nome = ?2",
    ["Torino", "Anna"],
)?;
let eliminate = conn.execute("DELETE FROM contatti WHERE citta IS NULL", [])?;
println!("{modificate} modificata, {eliminate} eliminata");
```

## Eseguire più scritture in una transazione {#db-transazione}
sintassi: let tx = conn.transaction()?; … tx.commit()?;
cosa: Le scritture dentro `transaction()` valgono tutte o nessuna: con `commit()` si confermano, se la transazione esce dall’ambito senza commit viene annullata.
cerca: transaction commit rollback transazione atomica più scritture Transaction drop annulla
concetto: dbcodice.transazione
livello: medio
prova: fermo
vedi: rust.db-inserisci

`transaction()` vuole la connessione mutabile (`let mut conn`).

```rust
let mut conn = Connection::open_in_memory()?;
conn.execute("CREATE TABLE conti (nome TEXT, saldo INTEGER)", [])?;
let tx = conn.transaction()?;
tx.execute("INSERT INTO conti VALUES ('Anna', 100)", [])?;
tx.execute("INSERT INTO conti VALUES ('Marco', 50)", [])?;
tx.commit()?;
```

## Chiudere la connessione {#db-chiudi}
sintassi: conn.close() · drop(conn)
cosa: La connessione si chiude da sola quando esce dall’ambito (`Drop`); `close()` la chiude subito e restituisce un `Result`, così puoi vedere un eventuale errore.
cerca: close drop chiudere connessione rusqlite rilascio ambito Connection fine
concetto: dbcodice.chiudi
livello: medio
prova: fermo
vedi: rust.db-apri

Nei programmi lunghi tieni una connessione sola e passala per riferimento invece di riaprirla a ogni operazione.

```rust
use rusqlite::Connection;

let conn = Connection::open("rubrica.db")?;
// … uso della connessione …
conn.close().map_err(|(_, errore)| errore)?;
println!("connessione chiusa");
```

## Usare sqlx con un pool di connessioni {#db-sqlx-cenno}
sintassi: SqlitePool::connect("sqlite:file.db").await?
cosa: `sqlx` è il crate asincrono per i database: ha un pool di connessioni e funziona con Tokio. I casi completi, con Axum, sono nel catalogo `axum`.
cerca: sqlx pool SqlitePool async tokio query_as fetch_one database asincrono postgres
concetto: dbcodice.pool
livello: avanzato
prova: fermo
vedi: axum.db-pool-sqlx, axum.db-query-sqlx

Dipendenza: `sqlx = { version = "0.8", features = ["runtime-tokio", "sqlite"] }`. Per i programmi senza async resta più semplice rusqlite.

```rust
use sqlx::SqlitePool;

#[tokio::main]
async fn main() -> Result<(), sqlx::Error> {
    let pool = SqlitePool::connect("sqlite:rubrica.db?mode=rwc").await?;
    let (n,): (i64,) = sqlx::query_as("SELECT COUNT(*) FROM sqlite_master")
        .fetch_one(&pool)
        .await?;
    println!("{n} oggetti nel database");
    Ok(())
}
```
