---
argomento: rust-sql
titolo: Rust con rusqlite
intro: Il crate rusqlite, il modo più diretto per usare SQLite da Rust: serve un progetto Cargo con la dipendenza. Senza `fn main`, il codice va in un `main` che restituisce `Result`. Dopo le operazioni di base: struct, Option, date, blocchi, pagine, upsert, JSON, JOIN, vincoli, savepoint, repository e migrazioni.
---

## Aprire il database {#rust-apri}
sintassi: Connection::open("file.db") · Connection::open_in_memory()
cosa: `open` apre il file, o lo crea se manca; `open_in_memory` crea un database temporaneo che sparisce alla chiusura. Restituiscono un `Result`.
cerca: rusqlite Connection open open_in_memory sqlite connessione connettersi collegarsi bundled Cargo.toml aprire file
concetto: dbcodice.connetti
livello: base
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
cerca: execute params! insert parametri ?1 last_insert_rowid id nuovo query parametrizzata sql injection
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
cerca: query_row optional OptionalExtension QueryReturnedNoRows riga singola non trovata parametro ?1 query parametrizzata
concetto: dbcodice.parametri
livello: base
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
livello: medio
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
livello: base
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

## Trasformare le righe in struct {#rust-oggetti}
sintassi: stmt.query_map([], |riga| Ok(Tipo { campo: riga.get(0)?, … }))
cosa: La closure di `query_map` costruisce una `struct` per ogni riga: `get(n)?` legge la colonna `n` nel tipo del campo. Il risultato è un iteratore di `Result<Tipo>`.
cerca: query_map struct from_row mapping riga oggetto Row get closure collect Vec modello
concetto: dbcodice.mappa-oggetti
livello: base
vedi: dbcodice.rust-tutte, dbcodice.node-sqlite-oggetti

Per le colonne che possono essere `NULL` il campo è un `Option<T>`.

```rust
use rusqlite::Connection;

struct Contatto {
    id: i64,
    nome: String,
    citta: Option<String>,
}

let conn = Connection::open("rubrica.db")?;
let mut stmt = conn.prepare("SELECT id, nome, citta FROM contatti WHERE id IN (1, 5) ORDER BY id")?;
for c in stmt.query_map([], |r| Ok(Contatto { id: r.get(0)?, nome: r.get(1)?, citta: r.get(2)? }))? {
    let c = c?;
    println!("{} {} {:?}", c.id, c.nome, c.citta);
}
```

```uscita
1 Anna Some("Roma")
5 Sara None
```

## Leggere una colonna che può essere NULL {#rust-nullo}
sintassi: riga.get::<_, Option<String>>(n)
cosa: Leggere un `NULL` in un `String` dà l’errore `InvalidColumnType`. Con `Option<String>` il `NULL` diventa `None` e il valore presente `Some(testo)`.
cerca: Option None Some NULL InvalidColumnType valore mancante colonna facoltativa get nullable
concetto: dbcodice.valore-nullo
livello: base
vedi: dbcodice.rust-oggetti

`Option` vale per ogni tipo letto: `Option<i64>`, `Option<f64>`, `Option<Vec<u8>>`.

```rust
use rusqlite::Connection;

let conn = Connection::open("rubrica.db")?;
let sql = "SELECT citta FROM contatti WHERE id = 5";
let come_testo = conn.query_row(sql, [], |r| r.get::<_, String>(0));
let come_opzione = conn.query_row(sql, [], |r| r.get::<_, Option<String>>(0))?;
println!("errore con String: {}", come_testo.is_err());
println!("con Option: {come_opzione:?}");
```

```uscita
errore con String: true
con Option: None
```

## Salvare e leggere le date {#rust-date}
sintassi: data.to_string() · testo.parse::<NaiveDate>()?
cosa: SQLite non ha un tipo data: si salva il testo ISO `aaaa-mm-gg` di una `NaiveDate` (crate `chrono`) e lo si rilegge con `parse`. Il testo ISO si ordina come una data vera.
cerca: chrono NaiveDate parse to_string data nascita testo ISO 8601 giorno settimana format
concetto: dbcodice.date
livello: medio
vedi: dbcodice.node-sqlite-date

Con la feature `chrono` di rusqlite le date si passano e si leggono direttamente, senza passare dal testo.

```rust
use chrono::NaiveDate;
use rusqlite::{params, Connection};

let conn = Connection::open("rubrica.db")?;
let nato = NaiveDate::from_ymd_opt(1996, 3, 9).unwrap();
conn.execute("UPDATE contatti SET nato = ?1 WHERE id = 5", params![nato.to_string()])?;
let testo: String = conn.query_row("SELECT nato FROM contatti WHERE id = 5", [], |r| r.get(0))?;
let letto: NaiveDate = testo.parse()?;
println!("{testo} {}", letto.format("%A"));
```

```uscita
1996-03-09 Saturday
```

## Inserire molte righe in un colpo solo {#rust-blocchi}
sintassi: let tx = conn.transaction()?; stmt.execute([valore])? in un ciclo; tx.commit()?
cosa: Dentro una transazione prepari il comando una volta e lo esegui per ogni riga: SQLite compila il testo una volta e scrive su disco una volta sola, al `commit`.
cerca: transaction prepare execute commit bulk insert batch inserimento massivo migliaia righe
concetto: dbcodice.inserisci-blocchi
livello: medio
vedi: dbcodice.rust-transazione, dbcodice.node-sqlite-blocchi

`stmt` prende in prestito `tx`: il blocco `{ … }` lo fa finire prima del `commit`, che consuma la transazione.

```rust
use rusqlite::Connection;

let mut conn = Connection::open("rubrica.db")?;
let tx = conn.transaction()?;
{
    let mut stmt = tx.prepare("INSERT INTO chiamate (contatto_id, giorno, minuti) VALUES (5, '2027-08-01', ?1)")?;
    for minuti in 1..=1000 {
        stmt.execute([minuti])?;
    }
}
tx.commit()?;
let totale: i64 = conn.query_row("SELECT COUNT(*) FROM chiamate WHERE contatto_id = 5", [], |r| r.get(0))?;
println!("{totale}");
```

```uscita
1000
```

## Leggere i risultati a pagine {#rust-pagina}
sintassi: SELECT … ORDER BY … LIMIT ?1 OFFSET ?2
cosa: `LIMIT` dice quante righe e `OFFSET` quante saltarne; il salto è `(pagina - 1) * dimensione`. Senza `ORDER BY` le pagine non sono stabili.
cerca: LIMIT OFFSET paginazione pagina dimensione salta righe elenco lungo params
concetto: dbcodice.pagina
livello: base
vedi: dbcodice.node-sqlite-pagina

Con tabelle grandi `OFFSET` rallenta man mano che il salto cresce: riparti dall’ultimo `id` letto.

```rust
use rusqlite::{params, Connection};

let (pagina, dimensione) = (2, 3);
let conn = Connection::open("rubrica.db")?;
let mut stmt = conn.prepare("SELECT nome FROM contatti ORDER BY nome LIMIT ?1 OFFSET ?2")?;
let nomi = stmt
    .query_map(params![dimensione, (pagina - 1) * dimensione], |r| r.get::<_, String>(0))?
    .collect::<Result<Vec<_>, _>>()?;
println!("{nomi:?}");
```

```uscita
["Giulia", "Luca", "Marco"]
```

## Inserire oppure aggiornare {#rust-upsert}
sintassi: INSERT … ON CONFLICT (colonna) DO UPDATE SET c = excluded.c
cosa: Se la riga con quella chiave esiste la aggiorna, altrimenti la inserisce: un solo comando. `excluded` è la riga che si tentava di inserire.
cerca: upsert ON CONFLICT DO UPDATE excluded merge INSERT OR REPLACE duplicato
concetto: dbcodice.upsert
livello: medio
vedi: dbcodice.node-sqlite-upsert

In MariaDB si scrive `ON DUPLICATE KEY UPDATE`, in PostgreSQL la sintassi è la stessa di SQLite.

```rust
use rusqlite::Connection;

let conn = Connection::open("rubrica.db")?;
let sql = "INSERT INTO contatti (id, nome, telefono) VALUES (?1, 'Nuovo', '333 999 0000') ON CONFLICT (id) DO UPDATE SET telefono = excluded.telefono";
conn.execute(sql, [1])?;
conn.execute(sql, [9])?;
let n: i64 = conn.query_row("SELECT COUNT(*) FROM contatti WHERE telefono = '333 999 0000'", [], |r| r.get(0))?;
println!("{n}");
```

```uscita
2
```

## Salvare e interrogare una colonna JSON {#rust-json}
sintassi: json_extract(colonna, '$.chiave')
cosa: SQLite salva il JSON come testo e lo interroga con `json_extract`, usabile in `WHERE` e `ORDER BY`. Da Rust il documento passa come `&str` o `String`.
cerca: json_extract JSON colonna testo documento campo percorso $.chiave serde_json
concetto: dbcodice.json
livello: medio
vedi: dbcodice.node-sqlite-json

Per costruire il testo da una `struct` usa `serde_json::to_string`.

```rust
use rusqlite::Connection;

let conn = Connection::open_in_memory()?;
conn.execute_batch(r#"
    CREATE TABLE eventi (dati TEXT NOT NULL);
    INSERT INTO eventi VALUES ('{"tipo":"riunione","ore":2}'), ('{"tipo":"pranzo","ore":1}');
"#)?;
let sql = "SELECT json_extract(dati, '$.tipo') FROM eventi WHERE json_extract(dati, '$.ore') >= ?1";
let tipo: String = conn.query_row(sql, [2], |r| r.get(0))?;
println!("{tipo}");
```

```uscita
riunione
```

## Contare e raggruppare nel database {#rust-conta}
sintassi: SELECT colonna, COUNT(*) FROM t GROUP BY colonna HAVING COUNT(*) > n
cosa: Contare nel database è molto più veloce che leggere tutte le righe e contarle in Rust. `GROUP BY` raggruppa, `HAVING` filtra i gruppi.
cerca: COUNT GROUP BY HAVING aggregazione raggruppare statistiche conteggio per città SUM
concetto: dbcodice.aggregazione
livello: base
vedi: dbcodice.node-sqlite-conta

`COUNT(*)` conta le righe, `COUNT(colonna)` solo quelle con la colonna non `NULL`.

```rust
use rusqlite::Connection;

let conn = Connection::open("rubrica.db")?;
let mut stmt = conn.prepare("SELECT citta, COUNT(*) FROM contatti GROUP BY citta HAVING COUNT(*) > 1 ORDER BY citta")?;
let righe = stmt.query_map([], |r| Ok((r.get::<_, String>(0)?, r.get::<_, i64>(1)?)))?;
for riga in righe {
    let (citta, n) = riga?;
    println!("{citta}: {n}");
}
```

```uscita
Milano: 2
Roma: 2
```

## Leggere dati di due tabelle con un JOIN {#rust-join}
sintassi: SELECT … FROM a LEFT JOIN b ON b.id = a.b_id
cosa: `JOIN` unisce le righe di due tabelle in una query. Con `LEFT JOIN` i contatti senza gruppo restano nell’elenco e la colonna del gruppo si legge come `Option<String>`.
cerca: JOIN LEFT JOIN INNER JOIN unire tabelle chiave esterna gruppo_id relazione
concetto: dbcodice.relazione
livello: base
vedi: dbcodice.node-sqlite-join, dbcodice.rust-nullo

Con un `INNER JOIN` Davide, che non ha gruppo, sparirebbe dal risultato.

```rust
use rusqlite::Connection;

let conn = Connection::open("rubrica.db")?;
let mut stmt = conn.prepare("SELECT c.nome, g.nome FROM contatti c LEFT JOIN gruppi g ON g.id = c.gruppo_id WHERE c.id IN (1, 8) ORDER BY c.id")?;
let righe = stmt.query_map([], |r| Ok((r.get::<_, String>(0)?, r.get::<_, Option<String>>(1)?)))?;
for riga in righe {
    let (contatto, gruppo) = riga?;
    println!("{contatto} - {}", gruppo.unwrap_or("nessun gruppo".into()));
}
```

```uscita
Anna - Famiglia
Davide - nessun gruppo
```

## Riconoscere il vincolo violato {#rust-vincolo}
sintassi: Err(Error::SqliteFailure(e, _)) if e.code == ErrorCode::ConstraintViolation
cosa: L’errore `SqliteFailure` porta un `code` generale (`ConstraintViolation` per ogni vincolo) e un `extended_code` preciso: 2067 per `UNIQUE`, 787 per una chiave esterna, 1299 per `NOT NULL`.
cerca: SqliteFailure ErrorCode ConstraintViolation extended_code 2067 UNIQUE constraint failed errore vincolo
concetto: dbcodice.vincolo
livello: medio
vedi: dbcodice.rust-errore, dbcodice.node-sqlite-vincolo

Confronta il codice, non il testo del messaggio: il testo può cambiare con la versione di SQLite.

```rust
use rusqlite::{Connection, Error, ErrorCode};

let conn = Connection::open("rubrica.db")?;
match conn.execute("INSERT INTO gruppi (nome) VALUES ('Amici')", []) {
    Err(Error::SqliteFailure(e, _)) if e.code == ErrorCode::ConstraintViolation => {
        println!("vincolo violato, codice {}", e.extended_code);
    }
    altro => println!("{altro:?}"),
}
```

```uscita
vincolo violato, codice 2067
```

## Annullare solo una parte con un savepoint {#rust-savepoint}
sintassi: let sp = tx.savepoint()? · sp.commit()? · (uscita dallo scope senza commit = annullato)
cosa: `savepoint()` apre una transazione annidata: con `sp.commit()` i suoi comandi restano nella transazione, se `sp` esce dallo scope senza `commit` vengono annullati e il resto sopravvive.
cerca: savepoint rollback transazione annidata parziale punto di ritorno Savepoint commit drop
concetto: dbcodice.savepoint
livello: avanzato
vedi: dbcodice.rust-transazione, dbcodice.node-sqlite-savepoint

Il comportamento alla chiusura si cambia con `sp.set_drop_behavior(DropBehavior::Commit)`.

```rust
use rusqlite::Connection;

let mut conn = Connection::open("rubrica.db")?;
let mut tx = conn.transaction()?;
tx.execute("INSERT INTO gruppi (nome) VALUES ('Sport')", [])?;
{
    let sp = tx.savepoint()?;
    sp.execute("INSERT INTO gruppi (nome) VALUES ('Scarto')", [])?;
}
tx.commit()?;
let n: i64 = conn.query_row("SELECT COUNT(*) FROM gruppi", [], |r| r.get(0))?;
println!("{n}");
```

```uscita
4
```

## Incapsulare l’accesso ai dati in un repository {#rust-repository}
sintassi: struct Repository<'a>(&'a Connection) · impl … { fn trova(&self, id: i64) -> Result<Option<T>> }
cosa: Una `struct` che tiene un riferimento alla `Connection` raccoglie le query di una tabella come metodi. Con `.optional()` un «non trovato» diventa `Ok(None)` invece di un errore.
cerca: repository pattern DAO struct impl OptionalExtension optional QueryReturnedNoRows incapsulare
concetto: dbcodice.repository
livello: medio
vedi: dbcodice.rust-per-id, dbcodice.node-sqlite-repository

`optional()` viene dal trait `OptionalExtension`: va importato, altrimenti il metodo non si trova.

```rust
use rusqlite::{Connection, OptionalExtension};

struct Contatti<'a>(&'a Connection);

impl Contatti<'_> {
    fn nome(&self, id: i64) -> rusqlite::Result<Option<String>> {
        self.0.query_row("SELECT nome FROM contatti WHERE id = ?1", [id], |r| r.get(0)).optional()
    }
}

let conn = Connection::open("rubrica.db")?;
let repo = Contatti(&conn);
println!("{:?} {:?}", repo.nome(3)?, repo.nome(99)?);
```

```uscita
Some("Giulia") None
```

## Applicare le migrazioni mancanti {#rust-migrazioni}
sintassi: PRAGMA user_version · conn.pragma_update(None, "user_version", n)
cosa: In SQLite il numero di versione dello schema sta nel database (`user_version`). All’avvio leggi la versione e applichi, in ordine, solo le migrazioni dopo quel numero.
cerca: migrazioni schema versione user_version PRAGMA pragma_update ALTER TABLE refinery rusqlite_migration
concetto: dbcodice.migrazione
livello: avanzato
vedi: dbcodice.sicurezza-migrazioni

Per progetti più grandi esistono i crate `rusqlite_migration` e `refinery`.

```rust
use rusqlite::Connection;

let conn = Connection::open("rubrica.db")?;
let migrazioni = ["CREATE TABLE note (id INTEGER PRIMARY KEY, testo TEXT)", "ALTER TABLE note ADD COLUMN autore TEXT"];
let versione: usize = conn.query_row("PRAGMA user_version", [], |r| r.get(0))?;
for (i, sql) in migrazioni.iter().enumerate().skip(versione) {
    conn.execute_batch(sql)?;
    conn.pragma_update(None, "user_version", i + 1)?;
}
let nuova: usize = conn.query_row("PRAGMA user_version", [], |r| r.get(0))?;
println!("versione {nuova}");
```

```uscita
versione 2
```
