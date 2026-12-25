---
argomento: arch-collega-sqlserver
titolo: Atlante dati · Connessioni a SQL Server
intro: Segui i passaggi nel laboratorio scaricabile. Esegui le prove soltanto su un archivio locale nuovo con i dati sintetici.
---

## Connessione Python a SQL Server {#arch-py-sqlserver}
sintassi: pyodbc
cosa: Apri SQL Server con pyodbc e cerca il nome del prodotto 2.
cerca: python sqlserver database py pyodbc connessione connettere collegare
livello: medio
prova: esegui

Il context manager esegue commit o rollback per i motori SQL e chiude sempre la risorsa. Con FastAPI la funzione sincrona viene eseguita nel pool di thread.

```python
def apri_sqlserver():
    istanza = env["ATLANTE_ISTANZA"]
    if not istanza.replace("_", "").isalnum():
        raise ValueError("Nome istanza non valido")
    return pyodbc.connect("Driver={ODBC Driver 17 for SQL Server};"
                          f"Server=(localdb)\\{istanza};Database=tempdb;Trusted_Connection=yes;",
                          timeout=5)
```

```uscita
Penna
```

## Connessione JavaScript a SQL Server {#arch-js-sqlserver}
sintassi: msnodesqlv8
cosa: Apri SQL Server con msnodesqlv8 e cerca il nome del prodotto 2.
cerca: javascript sqlserver database js msnodesqlv8 connessione connettere collegare
livello: medio
prova: esegui

Attendi la risposta prima di chiudere. In un processo che serve molte richieste crea un pool all’avvio, prendi in prestito una connessione e restituiscila in finally.

```js
async function sqlServer(id) {
  const nome = env.ATLANTE_ISTANZA ?? ''
  if (!/^[a-zA-Z0-9_]+$/.test(nome)) throw Error('Istanza non valida')
  const dsn = 'Driver={ODBC Driver 17 for SQL Server};Server=(localdb)\\'+nome+';Database=tempdb;Trusted_Connection=yes;'
  const db = await odbc.promises.open(dsn)
  try {
    const risultato = await db.promises.query('SELECT nome FROM atlante_prodotti WHERE id=?',[id])
    return (risultato.first[0])?.nome
  } finally { await db.promises.close() }
}
```

```uscita
Penna
```

## Connessione TypeScript a SQL Server {#arch-ts-sqlserver}
sintassi: msnodesqlv8
cosa: Apri SQL Server con msnodesqlv8 e cerca il nome del prodotto 2.
cerca: typescript sqlserver database ts msnodesqlv8 connessione connettere collegare
livello: medio
prova: esegui

Il controllo statico non verifica il formato effettivo del JSON. Controlla la risposta anche a runtime. Rilascia connessioni e cursori nel blocco finally.

```ts
async function sqlServer(id:number) {
  const nome = env.ATLANTE_ISTANZA ?? ''
  if (!/^[a-zA-Z0-9_]+$/.test(nome)) throw Error('Istanza non valida')
  const dsn = 'Driver={ODBC Driver 17 for SQL Server};Server=(localdb)\\'+nome+';Database=tempdb;Trusted_Connection=yes;'
  const db = await odbc.promises.open(dsn)
  try {
    const risultato = await db.promises.query('SELECT nome FROM atlante_prodotti WHERE id=?',[id])
    return (risultato.first[0] as Riga | undefined)?.nome
  } finally { await db.promises.close() }
}
```

```uscita
Penna
```

## Connessione C# a SQL Server {#arch-cs-sqlserver}
sintassi: Microsoft.Data.SqlClient
cosa: Apri SQL Server con Microsoft.Data.SqlClient e cerca il nome del prodotto 2.
cerca: c# sqlserver database cs microsoft data sqlclient connessione connettere collegare
livello: medio
prova: esegui

Per SQL il blocco await using rilascia il comando e la connessione. Qui il pool è disabilitato per provare le riaperture. In un server condividi client Mongo, multiplexer Redis e HttpClient, abilita il pooling SQL e limita i tempi.

```csharp
static SqlConnection SqlServer() => new(new SqlConnectionStringBuilder
{
    DataSource = @"(localdb)\" + Variabile("ISTANZA"), InitialCatalog = "tempdb",
    IntegratedSecurity = true, TrustServerCertificate = true, ConnectTimeout = 5, Pooling = false
}.ConnectionString);
```

```uscita
Penna
```

## Connessione Rust a SQL Server {#arch-rust-sqlserver}
sintassi: odbc-api
cosa: Apri SQL Server con odbc-api e cerca il nome del prodotto 2.
cerca: rust sqlserver database odbc api connessione connettere collegare
livello: medio
prova: esegui

SQLx restituisce Option quando manca la riga. I driver sincroni Redis e ODBC sono isolati con spawn_blocking. In un servizio ad alto traffico inizializza un pool all’avvio e limita i task bloccanti.

```rust
fn sqlserver(id: i32) -> Ris<Option<String>> {
    let istanza = leggi("ISTANZA")?;
    if !istanza.chars().all(|c| c.is_ascii_alphanumeric() || c=='_') { return Err("Istanza".into()); }
    let dsn = format!(r"Driver={{ODBC Driver 17 for SQL Server}};Server=(localdb)\{istanza};Database=tempdb;Trusted_Connection=yes;");
    let ambiente = Environment::new()?;
    let db = ambiente.connect_with_connection_string(&dsn, ConnectionOptions::default())?;
    let mut cursore = db.execute("SELECT nome FROM atlante_prodotti WHERE id=?", &id, Some(5))?
        .ok_or("Cursore assente")?;
    let Some(mut riga) = cursore.next_row()? else { return Ok(None) };
    let mut testo = Vec::new();
    riga.get_wide_text(1, &mut testo)?;
    Ok(Some(String::from_utf16(&testo)?))
}
```

```uscita
Penna
```

## Connessione C++ a SQL Server {#arch-cpp-sqlserver}
sintassi: Qt SQL QODBC
cosa: Apri SQL Server con Qt SQL QODBC e cerca il nome del prodotto 2.
cerca: c++ sqlserver database cpp qt sql qodbc connessione connettere collegare
livello: medio
prova: esegui

Ogni connessione Qt SQL resta nel proprio thread. Distruggi i cursori prima di removeDatabase. I puntatori ai driver nativi sono gestiti con unique_ptr e un distruttore specifico.

```cpp
const auto nome = env("ATLANTE_ISTANZA");
if (!QRegularExpression("^[a-zA-Z0-9_]+$").match(nome).hasMatch())
    throw std::runtime_error("Istanza non valida");
db.setDatabaseName("Driver={ODBC Driver 17 for SQL Server};Server=(localdb)\\" +
                   nome + ";Database=tempdb;Trusted_Connection=Yes;");
```

```uscita
Penna
```
