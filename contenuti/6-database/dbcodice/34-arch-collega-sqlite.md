---
argomento: arch-collega-sqlite
titolo: Atlante dati · Connessioni a SQLite
intro: Segui i passaggi nel laboratorio scaricabile. Esegui le prove soltanto su un archivio locale nuovo con i dati sintetici.
---

## Connessione Python a SQLite {#arch-py-sqlite}
sintassi: sqlite3
cosa: Apri SQLite con sqlite3 e cerca il nome del prodotto 2.
cerca: python sqlite database py sqlite3 connessione connettere collegare
livello: medio
prova: esegui

Il context manager esegue commit o rollback per i motori SQL e chiude sempre la risorsa. Con FastAPI la funzione sincrona viene eseguita nel pool di thread.

```python
def apri_sqlite():
    db = sqlite3.connect(env["ATLANTE_FILE"], timeout=5)
    db.execute("PRAGMA foreign_keys=ON")
    return db
```

```uscita
Penna
```

## Connessione JavaScript a SQLite {#arch-js-sqlite}
sintassi: node:sqlite
cosa: Apri SQLite con node:sqlite e cerca il nome del prodotto 2.
cerca: javascript sqlite database js node connessione connettere collegare
livello: medio
prova: esegui

Attendi la risposta prima di chiudere. In un processo che serve molte richieste crea un pool all’avvio, prendi in prestito una connessione e restituiscila in finally.

```js
async function sqlite(id) {
  const db = new DatabaseSync(env.ATLANTE_FILE,{readOnly:true})
  try {
    const r = db.prepare('SELECT nome FROM atlante_prodotti WHERE id=?').get(id)
    return typeof r?.nome === 'string' ? r.nome : undefined
  } finally { db.close() }
}
```

```uscita
Penna
```

## Connessione TypeScript a SQLite {#arch-ts-sqlite}
sintassi: node:sqlite
cosa: Apri SQLite con node:sqlite e cerca il nome del prodotto 2.
cerca: typescript sqlite database ts node connessione connettere collegare
livello: medio
prova: esegui

Il controllo statico non verifica il formato effettivo del JSON. Controlla la risposta anche a runtime. Rilascia connessioni e cursori nel blocco finally.

```ts
async function sqlite(id:number) {
  const db = new DatabaseSync(env.ATLANTE_FILE!,{readOnly:true})
  try {
    const r = db.prepare('SELECT nome FROM atlante_prodotti WHERE id=?').get(id)
    return typeof r?.nome === 'string' ? r.nome : undefined
  } finally { db.close() }
}
```

```uscita
Penna
```

## Connessione C# a SQLite {#arch-cs-sqlite}
sintassi: Microsoft.Data.Sqlite
cosa: Apri SQLite con Microsoft.Data.Sqlite e cerca il nome del prodotto 2.
cerca: c# sqlite database cs microsoft data connessione connettere collegare
livello: medio
prova: esegui

Per SQL il blocco await using rilascia il comando e la connessione. Qui il pool è disabilitato per provare le riaperture. In un server condividi client Mongo, multiplexer Redis e HttpClient, abilita il pooling SQL e limita i tempi.

```csharp
static SqliteConnection SQLite() => new(new SqliteConnectionStringBuilder
{
    DataSource = Variabile("FILE"), Mode = SqliteOpenMode.ReadOnly,
    DefaultTimeout = 5, Pooling = false
}.ConnectionString);
```

```uscita
Penna
```

## Connessione Rust a SQLite {#arch-rust-sqlite}
sintassi: SQLx SQLite
cosa: Apri SQLite con SQLx SQLite e cerca il nome del prodotto 2.
cerca: rust sqlite database sqlx connessione connettere collegare
livello: medio
prova: esegui

SQLx restituisce Option quando manca la riga. I driver sincroni Redis e ODBC sono isolati con spawn_blocking. In un servizio ad alto traffico inizializza un pool all’avvio e limita i task bloccanti.

```rust
async fn sqlite(id: i32) -> Ris<Option<String>> {
    let opzioni = SqliteConnectOptions::new().filename(leggi("FILE")?).read_only(true);
    let mut db = sqlx::SqliteConnection::connect_with(&opzioni).await?;
    let nome = sqlx::query_scalar::<Sqlite, String>("SELECT nome FROM atlante_prodotti WHERE id=?")
        .bind(id).fetch_optional(&mut db).await?;
    db.close().await?;
    Ok(nome)
}
```

```uscita
Penna
```

## Connessione C++ a SQLite {#arch-cpp-sqlite}
sintassi: Qt SQL QSQLITE
cosa: Apri SQLite con Qt SQL QSQLITE e cerca il nome del prodotto 2.
cerca: c++ sqlite database cpp qt sql qsqlite connessione connettere collegare
livello: medio
prova: esegui

Ogni connessione Qt SQL resta nel proprio thread. Distruggi i cursori prima di removeDatabase. I puntatori ai driver nativi sono gestiti con unique_ptr e un distruttore specifico.

```cpp
if (motore == "sqlite") {
    db.setConnectOptions("QSQLITE_OPEN_READONLY");
    db.setDatabaseName(env("ATLANTE_FILE"));
```

```uscita
Penna
```
