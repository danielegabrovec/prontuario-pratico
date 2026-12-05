---
argomento: rust-diesel
titolo: Rust con Diesel
intro: Diesel è un ORM sincrono con le query controllate dal compilatore: lo schema (macro table!) diventa tipi Rust, e un nome di colonna sbagliato o un tipo che non combacia è un errore di compilazione. Gli esempi usano SQLite.
---

## Descrivere le tabelle con table! {#rust-diesel-schema}
sintassi: diesel::table! { tabella (chiave) { colonna -> Tipo, … } } · SqliteConnection::establish(percorso)?
cosa: La macro `table!` dichiara colonne e tipi SQL (`Integer`, `Text`, `Nullable<Text>`) e crea un modulo con la tabella e le sue colonne. Di solito la genera `diesel print-schema` dal database.
cerca: table! schema.rs diesel print-schema Nullable Integer Text establish SqliteConnection connessione tabella
concetto: dbcodice.modello
livello: base
vedi: dbcodice.rust-apri, dbcodice.cs-ef-modello

`establish` apre la connessione; per PostgreSQL si usa `PgConnection::establish(&url)`.

```rust
use diesel::prelude::*;

diesel::table! {
    contatti (id) {
        id -> Integer,
        nome -> Text,
        citta -> Nullable<Text>,
    }
}

let mut conn = SqliteConnection::establish("rubrica.sqlite")?;
let totale: i64 = contatti::table.count().get_result(&mut conn)?;
println!("{totale} contatti");
```

```uscita
8 contatti
```

## Leggere righe in struct con load {#rust-diesel-struct}
sintassi: #[derive(Queryable, Selectable)] struct T { … } · tabella::table.select(T::as_select()).load(&mut conn)
cosa: Con `Queryable` e `Selectable` Diesel riempie una `struct` dalle righe: `as_select()` sceglie le colonne giuste e `load` restituisce un `Vec`. Le colonne `Nullable` sono `Option` nella struct.
cerca: Queryable Selectable as_select load Vec struct mapping colonne campi Option riga
concetto: dbcodice.mappa-oggetti
livello: base
vedi: dbcodice.rust-oggetti, dbcodice.rust-sqlx-struct

I campi della `struct` vanno nello stesso ordine delle colonne di `table!` se non usi `Selectable`; con `Selectable` l’ordine non conta.

```rust prepara
diesel::table! {
    contatti (id) {
        id -> Integer,
        nome -> Text,
        citta -> Nullable<Text>,
    }
}

#[derive(Queryable, Selectable)]
#[diesel(table_name = contatti)]
struct Contatto {
    id: i32,
    nome: String,
    citta: Option<String>,
}
```

```rust
use diesel::prelude::*;

let mut conn = SqliteConnection::establish("rubrica.sqlite")?;
let elenco: Vec<Contatto> = contatti::table
    .select(Contatto::as_select())
    .filter(contatti::id.eq_any([1, 5]))
    .order(contatti::id)
    .load(&mut conn)?;
for c in elenco {
    println!("{} {} {:?}", c.id, c.nome, c.citta);
}
```

```uscita
1 Anna Some("Roma")
5 Sara None
```

## Inserire una riga e ottenere l’id {#rust-diesel-inserisci}
sintassi: diesel::insert_into(tabella::table).values(&nuovo).returning(tabella::id).get_result(&mut conn)
cosa: Una struct con `Insertable` descrive la riga nuova. `insert_into(…).values(…)` la scrive e con `returning` ottieni l’id assegnato; `execute` invece restituisce solo quante righe ha scritto.
cerca: insert_into values Insertable returning get_result execute id generato scrivere riga nuova
concetto: dbcodice.inserisci
livello: base
vedi: dbcodice.rust-inserisci, dbcodice.rust-sqlx-inserisci

`SQLite` supporta `RETURNING` da Diesel 2 (feature `returning_clauses_for_sqlite_3_35`).

```rust prepara
diesel::table! {
    contatti (id) {
        id -> Integer,
        nome -> Text,
        citta -> Nullable<Text>,
    }
}

#[derive(Insertable)]
#[diesel(table_name = contatti)]
struct NuovoContatto<'a> {
    nome: &'a str,
    citta: Option<&'a str>,
}
```

```rust
use diesel::prelude::*;

let mut conn = SqliteConnection::establish("rubrica.sqlite")?;
let nuovo = NuovoContatto { nome: "Irene", citta: Some("Genova") };
let id: i32 = diesel::insert_into(contatti::table)
    .values(&nuovo)
    .returning(contatti::id)
    .get_result(&mut conn)?;
println!("id nuovo: {id}");
```

```uscita
id nuovo: 9
```

## Aggiornare ed eliminare righe {#rust-diesel-aggiorna}
sintassi: diesel::update(tabella::table.filter(…)).set(colonna.eq(valore)).execute(&mut conn) · diesel::delete(…)
cosa: `update` e `delete` prendono una query con `filter`; `set` indica le nuove colonne. `execute` restituisce quante righe sono state toccate: 0 se nessuna corrisponde.
cerca: update set delete filter eq execute righe toccate modificare eliminare Diesel
concetto: dbcodice.aggiorna
livello: base
vedi: dbcodice.rust-aggiorna, dbcodice.rust-elimina

Senza `filter` il comando tocca tutta la tabella: Diesel non lo impedisce.

```rust prepara
diesel::table! {
    contatti (id) {
        id -> Integer,
        nome -> Text,
        citta -> Nullable<Text>,
    }
}
```

```rust
use diesel::prelude::*;

let mut conn = SqliteConnection::establish("rubrica.sqlite")?;
let cambiate = diesel::update(contatti::table.filter(contatti::citta.eq("Milano")))
    .set(contatti::citta.eq("Monza"))
    .execute(&mut conn)?;
let eliminate = diesel::delete(contatti::table.filter(contatti::id.eq(8))).execute(&mut conn)?;
println!("cambiate {cambiate}, eliminate {eliminate}");
```

```uscita
cambiate 2, eliminate 1
```

## Filtrare, ordinare e leggere a pagine {#rust-diesel-pagina}
sintassi: tabella::table.filter(colonna.eq(valore)).order(colonna.asc()).limit(n).offset(salto)
cosa: I metodi si concatenano come in SQL: `filter` per il `WHERE`, `order` per l’ordinamento, `limit` e `offset` per la pagina. Il salto è `(pagina - 1) * dimensione`.
cerca: filter order limit offset paginazione pagina asc desc select Vec elenco
concetto: dbcodice.pagina
livello: base
vedi: dbcodice.rust-sqlx-query, dbcodice.node-sqlite-pagina

Senza `order` le pagine non sono stabili. Con `offset` grande riparti dall’ultimo `id` letto: `filter(id.gt(ultimo))`.

```rust prepara
diesel::table! {
    contatti (id) {
        id -> Integer,
        nome -> Text,
        citta -> Nullable<Text>,
    }
}
```

```rust
use diesel::prelude::*;

let (pagina, dimensione) = (2_i64, 3_i64);
let mut conn = SqliteConnection::establish("rubrica.sqlite")?;
let nomi: Vec<String> = contatti::table
    .select(contatti::nome)
    .order(contatti::nome.asc())
    .limit(dimensione)
    .offset((pagina - 1) * dimensione)
    .load(&mut conn)?;
println!("{nomi:?}");
```

```uscita
["Giulia", "Luca", "Marco"]
```

## Fare più scritture tutto o niente {#rust-diesel-transazione}
sintassi: conn.transaction::<_, diesel::result::Error, _>(|conn| { … Ok(valore) })
cosa: `transaction` esegue la closure dentro una transazione: con `Ok` fa il commit, con `Err` (anche `Error::RollbackTransaction`) annulla tutto. Dentro usa la connessione che riceve la closure.
cerca: transaction RollbackTransaction commit rollback transazione atomica tutto o niente closure Error
concetto: dbcodice.transazione
livello: medio
vedi: dbcodice.rust-transazione, dbcodice.rust-sqlx-transazione

Se la closure va in panico la transazione viene annullata: nessuna scrittura resta a metà.

```rust prepara
diesel::table! {
    gruppi (id) {
        id -> Integer,
        nome -> Text,
    }
}
```

```rust
use diesel::prelude::*;
use diesel::result::Error;

let mut conn = SqliteConnection::establish("rubrica.sqlite")?;
let esito = conn.transaction::<(), Error, _>(|conn| {
    diesel::insert_into(gruppi::table).values(gruppi::nome.eq("Sport")).execute(conn)?;
    Err(Error::RollbackTransaction)
});
let n: i64 = gruppi::table.count().get_result(&mut conn)?;
println!("{esito:?}, gruppi: {n}");
```

```uscita
Err(RollbackTransaction), gruppi: 3
```

## Riconoscere il vincolo violato {#rust-diesel-vincolo}
sintassi: Err(Error::DatabaseError(DatabaseErrorKind::UniqueViolation, informazioni))
cosa: Gli errori del database arrivano come `Error::DatabaseError(tipo, info)`: il tipo (`UniqueViolation`, `ForeignKeyViolation`, `NotNullViolation`) evita di conoscere i codici di ogni database.
cerca: DatabaseError DatabaseErrorKind UniqueViolation ForeignKeyViolation NotNullViolation errore vincolo match
concetto: dbcodice.vincolo
livello: medio
vedi: dbcodice.rust-sqlx-vincolo, dbcodice.rust-vincolo

`info.message()` dà il testo del database; `info.constraint_name()` il nome del vincolo, quando il database lo fornisce.

```rust prepara
diesel::table! {
    gruppi (id) {
        id -> Integer,
        nome -> Text,
    }
}
```

```rust
use diesel::prelude::*;
use diesel::result::{DatabaseErrorKind, Error};

let mut conn = SqliteConnection::establish("rubrica.sqlite")?;
let esito = diesel::insert_into(gruppi::table).values(gruppi::nome.eq("Amici")).execute(&mut conn);
match esito {
    Err(Error::DatabaseError(DatabaseErrorKind::UniqueViolation, info)) => println!("doppione: {}", info.message()),
    altro => println!("{altro:?}"),
}
```

```uscita
doppione: UNIQUE constraint failed: gruppi.nome
```

## Unire due tabelle con inner_join {#rust-diesel-join}
sintassi: diesel::joinable!(figlia -> madre (chiave)) · figlia::table.inner_join(madre::table)
cosa: Per unire due tabelle dichiari il legame con `joinable!` e la possibilità di usarle insieme con `allow_tables_to_appear_in_same_query!`. Poi `inner_join` o `left_join` fanno il `JOIN`.
cerca: joinable allow_tables_to_appear_in_same_query inner_join left_join JOIN relazione chiave esterna tabelle
concetto: dbcodice.relazione
livello: avanzato
vedi: dbcodice.rust-join, dbcodice.rust-sqlx-struct

Con `left_join` la colonna dell’altra tabella diventa `Nullable`: leggila come `Option`.

```rust prepara
diesel::table! {
    gruppi (id) {
        id -> Integer,
        nome -> Text,
    }
}

diesel::table! {
    contatti (id) {
        id -> Integer,
        nome -> Text,
        gruppo_id -> Nullable<Integer>,
    }
}

diesel::joinable!(contatti -> gruppi (gruppo_id));
diesel::allow_tables_to_appear_in_same_query!(contatti, gruppi);
```

```rust
use diesel::prelude::*;

let mut conn = SqliteConnection::establish("rubrica.sqlite")?;
let righe: Vec<(String, String)> = contatti::table
    .inner_join(gruppi::table)
    .filter(contatti::id.le(2))
    .order(contatti::id)
    .select((contatti::nome, gruppi::nome))
    .load(&mut conn)?;
println!("{righe:?}");
```

```uscita
[("Anna", "Famiglia"), ("Marco", "Lavoro")]
```

## Riusare le connessioni con r2d2 {#rust-diesel-pool}
sintassi: Pool::builder().max_size(n).build(ConnectionManager::<SqliteConnection>::new(url))? · pool.get()?
cosa: Diesel è sincrono e non ha un pool suo: con la feature `r2d2` crei un `Pool` e ne prendi una connessione con `get()`. La connessione torna al pool quando esce dallo scope.
cerca: r2d2 Pool ConnectionManager max_size get pool connessioni diesel PooledConnection
concetto: dbcodice.pool
livello: medio
vedi: dbcodice.rust-sqlx-pool, dbcodice.node-pg-pool

Con `diesel-async` esiste una versione asincrona con pool `deadpool` o `bb8`.

```rust prepara
diesel::table! {
    contatti (id) {
        id -> Integer,
        nome -> Text,
    }
}
```

```rust
use diesel::prelude::*;
use diesel::r2d2::{ConnectionManager, Pool};

let gestore = ConnectionManager::<SqliteConnection>::new("rubrica.sqlite");
let pool = Pool::builder().max_size(5).build(gestore)?;
let mut conn = pool.get()?;
let totale: i64 = contatti::table.count().get_result(&mut conn)?;
println!("{totale} contatti, pool da {}", pool.max_size());
```

```uscita
8 contatti, pool da 5
```
