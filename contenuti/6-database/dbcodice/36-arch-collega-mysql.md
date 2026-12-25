---
argomento: arch-collega-mysql
titolo: Atlante dati · Connessioni a MySQL
intro: Segui i passaggi nel laboratorio scaricabile. Esegui le prove soltanto su un archivio locale nuovo con i dati sintetici.
---

## Connessione Python a MySQL {#arch-py-mysql}
sintassi: mysql.connector
cosa: Apri MySQL con mysql.connector e cerca il nome del prodotto 2.
cerca: python mysql database py connector connessione connettere collegare
livello: medio
prova: esegui

Il context manager esegue commit o rollback per i motori SQL e chiude sempre la risorsa. Con FastAPI la funzione sincrona viene eseguita nel pool di thread.

```python
def apri_mysql():
    return mysql.connector.connect(host=host, port=int(env["ATLANTE_PORTA"]),
                                   database=env["ATLANTE_DB"], user=env["ATLANTE_UTENTE"],
                                   password=env["ATLANTE_PASSWORD"], charset="utf8mb4",
                                   connection_timeout=5, use_pure=True)
```

```uscita
Penna
```

## Connessione JavaScript a MySQL {#arch-js-mysql}
sintassi: mysql2/promise
cosa: Apri MySQL con mysql2/promise e cerca il nome del prodotto 2.
cerca: javascript mysql database js mysql2 promise connessione connettere collegare
livello: medio
prova: esegui

Attendi la risposta prima di chiudere. In un processo che serve molte richieste crea un pool all’avvio, prendi in prestito una connessione e restituiscila in finally.

```js
async function mySql(id) {
  const db = await mysql.createConnection({host,port,database,user,password,connectTimeout:5000})
  try {
    const [righe] = await db.execute('SELECT nome FROM atlante_prodotti WHERE id=?',[id])
    return righe[0]?.nome
  } finally { await db.end() }
}
```

```uscita
Penna
```

## Connessione TypeScript a MySQL {#arch-ts-mysql}
sintassi: mysql2/promise
cosa: Apri MySQL con mysql2/promise e cerca il nome del prodotto 2.
cerca: typescript mysql database ts mysql2 promise connessione connettere collegare
livello: medio
prova: esegui

Il controllo statico non verifica il formato effettivo del JSON. Controlla la risposta anche a runtime. Rilascia connessioni e cursori nel blocco finally.

```ts
async function mySql(id:number) {
  const db = await mysql.createConnection({host,port,database,user,password,connectTimeout:5000})
  try {
    const [righe] = await db.execute<(mysql.RowDataPacket & Riga)[]>('SELECT nome FROM atlante_prodotti WHERE id=?',[id])
    return righe[0]?.nome
  } finally { await db.end() }
}
```

```uscita
Penna
```

## Connessione C# a MySQL {#arch-cs-mysql}
sintassi: MySqlConnector
cosa: Apri MySQL con MySqlConnector e cerca il nome del prodotto 2.
cerca: c# mysql database cs mysqlconnector connessione connettere collegare
livello: medio
prova: esegui

Per SQL il blocco await using rilascia il comando e la connessione. Qui il pool è disabilitato per provare le riaperture. In un server condividi client Mongo, multiplexer Redis e HttpClient, abilita il pooling SQL e limita i tempi.

```csharp
static MySqlConnection MySql() => new(new MySqlConnectionStringBuilder
{
    Server = "127.0.0.1", Port = uint.Parse(Variabile("PORTA")), Database = Variabile("DB"),
    UserID = Variabile("UTENTE"), Password = Variabile("PASSWORD"),
    ConnectionTimeout = 5, Pooling = false
}.ConnectionString);
```

```uscita
Penna
```

## Connessione Rust a MySQL {#arch-rust-mysql}
sintassi: SQLx MySQL
cosa: Apri MySQL con SQLx MySQL e cerca il nome del prodotto 2.
cerca: rust mysql database sqlx connessione connettere collegare
livello: medio
prova: esegui

SQLx restituisce Option quando manca la riga. I driver sincroni Redis e ODBC sono isolati con spawn_blocking. In un servizio ad alto traffico inizializza un pool all’avvio e limita i task bloccanti.

```rust
async fn mysql(id: i32) -> Ris<Option<String>> {
    let opzioni = MySqlConnectOptions::new().host("127.0.0.1").port(porta()?)
        .username(&leggi("UTENTE")?).password(&leggi("PASSWORD")?).database(&leggi("DB")?);
    let mut db = sqlx::MySqlConnection::connect_with(&opzioni).await?;
    let nome = sqlx::query_scalar::<MySql, String>("SELECT nome FROM atlante_prodotti WHERE id=?")
        .bind(id).fetch_optional(&mut db).await?;
    db.close().await?;
    Ok(nome)
}
```

```uscita
Penna
```

## Connessione C++ a MySQL {#arch-cpp-mysql}
sintassi: Qt SQL QMYSQL
cosa: Apri MySQL con Qt SQL QMYSQL e cerca il nome del prodotto 2.
cerca: c++ mysql database cpp qt sql qmysql connessione connettere collegare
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
