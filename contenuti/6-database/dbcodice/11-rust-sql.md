---
argomento: rust-sql
titolo: Rust con rusqlite
intro: Le stesse operazioni con il crate rusqlite, il modo più diretto per usare SQLite da Rust: serve un progetto Cargo con la dipendenza. Senza `fn main`, il codice va in un `main` che restituisce `Result`.
---

## Aprire il database {#rust-apri}
sintassi: Connection::open("file.db") · Connection::open_in_memory()
cosa: `open` apre il file, o lo crea se manca; `open_in_memory` crea un database temporaneo che sparisce alla chiusura. Restituiscono un `Result`.
cerca: rusqlite Connection open open_in_memory sqlite connessione bundled Cargo.toml aprire file
concetto: dbcodice.connetti
livello: medio
vedi: rust.db-apri, dbcodice.go-apri

Aggiungi il crate con `cargo add rusqlite --features bundled`: `bundled` compila SQLite insieme al programma, senza installarlo.

```rust
use rusqlite::Connection;

fn main() -> rusqlite::Result<()> {
    let conn = Connection::open_in_memory()?;
    let versione: String = conn.query_row("SELECT sqlite_version()", [], |riga| riga.get(0))?;
    println!("SQLite {versione}");
    Ok(())
}
```

## Creare la tabella {#rust-crea-tabella}
sintassi: conn.execute_batch("CREATE TABLE …")
cosa: `execute_batch` esegue uno o più comandi separati da `;` senza parametri e senza risultato: va bene per lo schema.
cerca: execute_batch CREATE TABLE schema if not exists ddl inizializzare struttura rusqlite
concetto: dbcodice.crea-tabella
livello: base
vedi: dbcodice.go-crea-tabella, dbcodice.node-sqlite-crea-tabella

```rust
use rusqlite::Connection;

let conn = Connection::open_in_memory()?;
conn.execute_batch(
    "CREATE TABLE IF NOT EXISTS contatti (
        id INTEGER PRIMARY KEY,
        nome TEXT NOT NULL,
        telefono TEXT
    )",
)?;
println!("tabella pronta");
```

```uscita
tabella pronta
```

## Inserire una riga con parametri {#rust-inserisci}
sintassi: conn.execute("INSERT … VALUES (?1, ?2)", params![a, b])
cosa: `execute` restituisce il numero di righe scritte. I valori passano da `params!` e non vanno mai incollati nel testo SQL; `last_insert_rowid` dà l’id nuovo.
cerca: execute params! insert parametri ?1 last_insert_rowid scrivere riga nuova id nuovo
concetto: dbcodice.inserisci
livello: base
vedi: rust.db-inserisci, dbcodice.go-inserisci

```rust
use rusqlite::{params, Connection};

let conn = Connection::open_in_memory()?;
conn.execute("CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT, telefono TEXT)", [])?;
conn.execute(
    "INSERT INTO contatti (nome, telefono) VALUES (?1, ?2)",
    params!["Anna", "333 000 0101"],
)?;
println!("id nuovo: {}", conn.last_insert_rowid());
```

```uscita
id nuovo: 1
```

## Leggere tutte le righe {#rust-tutte}
sintassi: stmt.query_map(params, |riga| …)?.collect::<Result<Vec<_>, _>>()
cosa: `prepare` compila la query, `query_map` applica una closure a ogni riga e restituisce un iteratore di `Result`. `collect` li raccoglie in un `Vec`.
cerca: prepare query_map collect Vec Row get leggere righe select elenco iteratore closure
concetto: dbcodice.interroga
livello: base
vedi: rust.db-query-map, dbcodice.go-tutte

L’indice di `get` parte da 0; il tipo si indica a sinistra (`let nome: String`) o con `get::<_, String>(0)`.

```rust
use rusqlite::Connection;

let conn = Connection::open("rubrica.db")?;
let mut stmt = conn.prepare("SELECT nome, citta FROM contatti ORDER BY nome")?;
let contatti = stmt
    .query_map([], |riga| Ok((riga.get::<_, String>(0)?, riga.get::<_, Option<String>>(1)?)))?
    .collect::<Result<Vec<_>, _>>()?;
for (nome, citta) in contatti {
    println!("{nome} ({})", citta.unwrap_or_default());
}
```

```uscita
Anna (Roma)
Davide (Roma)
Elena (Bologna)
Giulia (Torino)
Luca (Milano)
Marco (Milano)
Paolo (Napoli)
Sara ()
```

## Leggere una riga per id {#rust-per-id}
sintassi: conn.query_row(sql, params, |riga| …) · .optional()
cosa: `query_row` esegue una query che deve dare una riga. Se non c’è, restituisce `QueryReturnedNoRows`; con `.optional()` diventa `Ok(None)`.
cerca: query_row optional OptionalExtension QueryReturnedNoRows riga singola non trovata parametro ?1
concetto: dbcodice.parametri
livello: medio
vedi: rust.db-query-row, dbcodice.sicurezza-injection

`optional` viene dal trait `OptionalExtension`, da importare.

```rust
use rusqlite::{params, Connection, OptionalExtension};

let conn = Connection::open("rubrica.db")?;
let nome: Option<String> = conn
    .query_row("SELECT nome FROM contatti WHERE id = ?1", params![99], |riga| riga.get(0))
    .optional()?;
println!("{}", nome.unwrap_or_else(|| "non trovato".to_string()));
```

```uscita
non trovato
```

## Aggiornare una riga {#rust-aggiorna}
sintassi: let righe = conn.execute("UPDATE … WHERE id = ?2", params![…])?
cosa: `execute` restituisce il numero di righe modificate, come `usize`: 0 significa che l’id non esiste.
cerca: execute update modifica righe modificate usize set where aggiornare params
concetto: dbcodice.aggiorna
livello: base
vedi: rust.db-aggiorna-elimina, dbcodice.go-aggiorna

```rust
use rusqlite::{params, Connection};

let conn = Connection::open("rubrica.db")?;
let righe = conn.execute(
    "UPDATE contatti SET citta = ?1 WHERE id = ?2",
    params!["Torino", 5],
)?;
println!("modificate: {righe}");
```

```uscita
modificate: 1
```

## Eliminare una riga {#rust-elimina}
sintassi: conn.execute("DELETE FROM … WHERE id = ?1", params![id])?
cosa: `DELETE` si esegue con `execute`, come `UPDATE`: il risultato è il numero di righe eliminate. Senza `WHERE` svuota la tabella.
cerca: execute delete cancella rimuovi righe usize where eliminare params
concetto: dbcodice.elimina
livello: base
vedi: rust.db-aggiorna-elimina, dbcodice.go-elimina

```rust
use rusqlite::{params, Connection};

let conn = Connection::open("rubrica.db")?;
let eliminate = conn.execute("DELETE FROM contatti WHERE id = ?1", params![8])?;
println!("eliminate: {eliminate}");
```

```uscita
eliminate: 1
```

## Fare più scritture tutto o niente {#rust-transazione}
sintassi: let tx = conn.transaction()?; … tx.commit()?
cosa: `transaction` richiede `conn` mutabile. Se `tx` esce dall’ambito senza `commit` (per esempio per un errore con `?`), la transazione viene annullata.
cerca: transaction commit rollback atomica tutto o niente Transaction drop mut conn rusqlite
concetto: dbcodice.transazione
livello: medio
vedi: rust.db-transazione, dbcodice.go-transazione

```rust
use rusqlite::Connection;

let mut conn = Connection::open("rubrica.db")?;
let tx = conn.transaction()?;
for id in [2, 4] {
    tx.execute("UPDATE contatti SET preferito = 1 WHERE id = ?1", [id])?;
}
tx.commit()?;
println!("confermato");
```

```uscita
confermato
```

## Gestire l’errore del database {#rust-errore}
sintassi: match errore { rusqlite::Error::SqliteFailure(codice, messaggio) => … }
cosa: `rusqlite::Error` è un’enum. `SqliteFailure` porta il codice di SQLite (`codice.code`, per esempio `ConstraintViolation`) e il messaggio, se c’è.
cerca: rusqlite Error SqliteFailure ErrorCode ConstraintViolation match errore vincolo gestire
concetto: dbcodice.errore
livello: avanzato
vedi: dbcodice.go-errore, dbcodice.java-errore

```rust
use rusqlite::{Connection, Error, ErrorCode};

let conn = Connection::open_in_memory()?;
conn.execute("CREATE TABLE contatti (nome TEXT NOT NULL UNIQUE)", [])?;
conn.execute("INSERT INTO contatti VALUES ('Anna')", [])?;
match conn.execute("INSERT INTO contatti VALUES ('Anna')", []) {
    Err(Error::SqliteFailure(e, _)) if e.code == ErrorCode::ConstraintViolation => {
        println!("nome già presente")
    }
    altro => println!("{altro:?}"),
}
```

```uscita
nome già presente
```

## Chiudere la connessione {#rust-chiudi}
sintassi: conn.close() · drop(conn)
cosa: `Connection` chiude il database da sola quando esce dall’ambito (`Drop`). `close()` serve solo per sapere se la chiusura è riuscita: restituisce un `Result`.
cerca: close drop RAII chiudere connessione rilasciare ambito rusqlite Connection
concetto: dbcodice.chiudi
livello: medio
vedi: rust.db-chiudi, dbcodice.go-chiudi

Se `close` fallisce, restituisce la connessione insieme all’errore: `Err((conn, errore))`.

```rust
use rusqlite::Connection;

let conn = Connection::open_in_memory()?;
match conn.close() {
    Ok(()) => println!("chiusa"),
    Err((_conn, errore)) => println!("non chiusa: {errore}"),
}
```

```uscita
chiusa
```
