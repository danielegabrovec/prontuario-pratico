---
argomento: arch-collega-pg
titolo: Atlante dati · Connessioni a PostgreSQL
intro: Segui i passaggi nel laboratorio scaricabile. Esegui le prove soltanto su un archivio locale nuovo con i dati sintetici.
---

## Connessione Python a PostgreSQL {#arch-py-pg}
sintassi: psycopg
cosa: Apri PostgreSQL con psycopg e cerca il nome del prodotto 2.
cerca: python pg database py psycopg connessione connettere collegare
livello: medio
prova: esegui

Il context manager esegue commit o rollback per i motori SQL e chiude sempre la risorsa. Con FastAPI la funzione sincrona viene eseguita nel pool di thread.

```python
def apri_pg():
    return psycopg.connect(host=host, port=int(env["ATLANTE_PORTA"]),
                           dbname=env["ATLANTE_DB"], user=env["ATLANTE_UTENTE"],
                           password=env.get("ATLANTE_PASSWORD", ""), connect_timeout=5)
```

```uscita
Penna
```

## Connessione JavaScript a PostgreSQL {#arch-js-pg}
sintassi: pg
cosa: Apri PostgreSQL con pg e cerca il nome del prodotto 2.
cerca: javascript pg database js connessione connettere collegare
livello: medio
prova: esegui

Attendi la risposta prima di chiudere. In un processo che serve molte richieste crea un pool all’avvio, prendi in prestito una connessione e restituiscila in finally.

```js
async function postgres(id) {
  const client = new pg.Client({host,port,database,user,password,connectionTimeoutMillis:5000})
  await client.connect()
  try {
    const risultato = await client.query('SELECT nome FROM atlante_prodotti WHERE id=$1',[id])
    return risultato.rows[0]?.nome
  } finally { await client.end() }
}
```

```uscita
Penna
```

## Connessione TypeScript a PostgreSQL {#arch-ts-pg}
sintassi: pg
cosa: Apri PostgreSQL con pg e cerca il nome del prodotto 2.
cerca: typescript pg database ts connessione connettere collegare
livello: medio
prova: esegui

Il controllo statico non verifica il formato effettivo del JSON. Controlla la risposta anche a runtime. Rilascia connessioni e cursori nel blocco finally.

```ts
async function postgres(id:number) {
  const client = new pg.Client({host,port,database,user,password,connectionTimeoutMillis:5000})
  await client.connect()
  try {
    const risultato = await client.query<Riga>('SELECT nome FROM atlante_prodotti WHERE id=$1',[id])
    return risultato.rows[0]?.nome
  } finally { await client.end() }
}
```

```uscita
Penna
```

## Connessione C# a PostgreSQL {#arch-cs-pg}
sintassi: Npgsql
cosa: Apri PostgreSQL con Npgsql e cerca il nome del prodotto 2.
cerca: c# pg database cs npgsql connessione connettere collegare
livello: medio
prova: esegui

Per SQL il blocco await using rilascia il comando e la connessione. Qui il pool è disabilitato per provare le riaperture. In un server condividi client Mongo, multiplexer Redis e HttpClient, abilita il pooling SQL e limita i tempi.

```csharp
static NpgsqlConnection Postgres() => new(new NpgsqlConnectionStringBuilder
{
    Host = "127.0.0.1", Port = int.Parse(Variabile("PORTA")), Database = Variabile("DB"),
    Username = Variabile("UTENTE"), Password = Environment.GetEnvironmentVariable("ATLANTE_PASSWORD"),
    Timeout = 5, Pooling = false
}.ConnectionString);
```

```uscita
Penna
```

## Connessione Rust a PostgreSQL {#arch-rust-pg}
sintassi: SQLx Postgres
cosa: Apri PostgreSQL con SQLx Postgres e cerca il nome del prodotto 2.
cerca: rust pg database sqlx postgres connessione connettere collegare
livello: medio
prova: esegui

SQLx restituisce Option quando manca la riga. I driver sincroni Redis e ODBC sono isolati con spawn_blocking. In un servizio ad alto traffico inizializza un pool all’avvio e limita i task bloccanti.

```rust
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
```

```uscita
Penna
```

## Connessione C++ a PostgreSQL {#arch-cpp-pg}
sintassi: Qt SQL QPSQL
cosa: Apri PostgreSQL con Qt SQL QPSQL e cerca il nome del prodotto 2.
cerca: c++ pg database cpp qt sql qpsql connessione connettere collegare
livello: medio
prova: esegui

Ogni connessione Qt SQL resta nel proprio thread. Distruggi i cursori prima di removeDatabase. I puntatori ai driver nativi sono gestiti con unique_ptr e un distruttore specifico.

```cpp
db.setHostName("127.0.0.1");
db.setPort(env("ATLANTE_PORTA").toInt());
db.setDatabaseName(env("ATLANTE_DB"));
db.setUserName(env("ATLANTE_UTENTE"));
db.setPassword(env("ATLANTE_PASSWORD"));
```

```uscita
Penna
```
