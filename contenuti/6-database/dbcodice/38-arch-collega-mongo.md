---
argomento: arch-collega-mongo
titolo: Atlante dati · Connessioni a MongoDB
intro: Segui i passaggi nel laboratorio scaricabile. Esegui le prove soltanto su un archivio locale nuovo con i dati sintetici.
---

## Connessione Python a MongoDB {#arch-py-mongo}
sintassi: pymongo
cosa: Apri MongoDB con pymongo e cerca il nome del prodotto 2.
cerca: python mongo database py pymongo connessione connettere collegare
livello: medio
prova: esegui

Il context manager esegue commit o rollback per i motori SQL e chiude sempre la risorsa. Con FastAPI la funzione sincrona viene eseguita nel pool di thread.

```python
def apri_mongo():
    return MongoClient(host, int(env["ATLANTE_PORTA"]), serverSelectionTimeoutMS=5000,
                       connectTimeoutMS=5000, socketTimeoutMS=5000)
```

```uscita
Penna
```

## Connessione JavaScript a MongoDB {#arch-js-mongo}
sintassi: mongodb
cosa: Apri MongoDB con mongodb e cerca il nome del prodotto 2.
cerca: javascript mongo database js mongodb connessione connettere collegare
livello: medio
prova: esegui

Attendi la risposta prima di chiudere. In un processo che serve molte richieste crea un pool all’avvio, prendi in prestito una connessione e restituiscila in finally.

```js
async function mongo(id) {
  const client = new MongoClient('mongodb://'+host+':'+port,{serverSelectionTimeoutMS:5000})
  try {
    await client.connect()
    const c = client.db(database).collection('prodotti')
    const p = await c.findOne({_id:id},{projection:{nome:1}})
    return p?.nome
  } finally { await client.close() }
}
```

```uscita
Penna
```

## Connessione TypeScript a MongoDB {#arch-ts-mongo}
sintassi: mongodb
cosa: Apri MongoDB con mongodb e cerca il nome del prodotto 2.
cerca: typescript mongo database ts mongodb connessione connettere collegare
livello: medio
prova: esegui

Il controllo statico non verifica il formato effettivo del JSON. Controlla la risposta anche a runtime. Rilascia connessioni e cursori nel blocco finally.

```ts
async function mongo(id:number) {
  const client = new MongoClient('mongodb://'+host+':'+port,{serverSelectionTimeoutMS:5000})
  try {
    await client.connect()
    const c = client.db(database).collection<Riga & {_id:number}>('prodotti')
    const p = await c.findOne({_id:id},{projection:{nome:1}})
    return p?.nome
  } finally { await client.close() }
}
```

```uscita
Penna
```

## Connessione C# a MongoDB {#arch-cs-mongo}
sintassi: MongoDB.Driver
cosa: Apri MongoDB con MongoDB.Driver e cerca il nome del prodotto 2.
cerca: c# mongo database cs mongodb driver connessione connettere collegare
livello: medio
prova: esegui

Per SQL il blocco await using rilascia il comando e la connessione. Qui il pool è disabilitato per provare le riaperture. In un server condividi client Mongo, multiplexer Redis e HttpClient, abilita il pooling SQL e limita i tempi.

```csharp
static async Task<string?> Mongo(int id)
{
    var dati = new MongoClientSettings
    {
        Server = new MongoServerAddress("127.0.0.1", int.Parse(Variabile("PORTA"))),
        ServerSelectionTimeout = TimeSpan.FromSeconds(5)
    };
    using var client = new MongoClient(dati);
    var prodotti = client.GetDatabase(Variabile("DB")).GetCollection<BsonDocument>("prodotti");
    var p = await prodotti.Find(Builders<BsonDocument>.Filter.Eq("_id", id)).FirstOrDefaultAsync();
    return p?["nome"].AsString;
}
```

```uscita
Penna
```

## Connessione Rust a MongoDB {#arch-rust-mongo}
sintassi: mongodb
cosa: Apri MongoDB con mongodb e cerca il nome del prodotto 2.
cerca: rust mongo database mongodb connessione connettere collegare
livello: medio
prova: esegui

SQLx restituisce Option quando manca la riga. I driver sincroni Redis e ODBC sono isolati con spawn_blocking. In un servizio ad alto traffico inizializza un pool all’avvio e limita i task bloccanti.

```rust
async fn mongo(id: i32) -> Ris<Option<String>> {
    let uri = format!("mongodb://127.0.0.1:{}/?serverSelectionTimeoutMS=5000",porta()?);
    let client = Client::with_uri_str(uri).await?;
    let prodotti = client.database(&leggi("DB")?).collection::<Document>("prodotti");
    let riga = prodotti.find_one(doc!{"_id":id}).await?;
    let nome = riga.map(|p| p.get_str("nome").map(str::to_owned)).transpose()?;
    drop(prodotti);
    client.shutdown().await;
    Ok(nome)
}
```

```uscita
Penna
```

## Connessione C++ a MongoDB {#arch-cpp-mongo}
sintassi: libmongoc
cosa: Apri MongoDB con libmongoc e cerca il nome del prodotto 2.
cerca: c++ mongo database cpp libmongoc connessione connettere collegare
livello: medio
prova: esegui

Ogni connessione Qt SQL resta nel proprio thread. Distruggi i cursori prima di removeDatabase. I puntatori ai driver nativi sono gestiti con unique_ptr e un distruttore specifico.

```cpp
std::string mongo(int porta,int id) {
    Driver ambiente;
    auto uri = "mongodb://127.0.0.1:"+std::to_string(porta)+"/?serverSelectionTimeoutMS=5000";
    std::unique_ptr<mongoc_client_t,decltype(&mongoc_client_destroy)> client(
        mongoc_client_new(uri.c_str()),mongoc_client_destroy);
    if (!client) throw std::runtime_error("MongoDB non disponibile");
    auto db = variabile("ATLANTE_DB");
    std::unique_ptr<mongoc_collection_t,decltype(&mongoc_collection_destroy)> prodotti(
        mongoc_client_get_collection(client.get(),db.c_str(),"prodotti"),mongoc_collection_destroy);
    bson_t filtro = BSON_INITIALIZER;
    BSON_APPEND_INT32(&filtro, "_id", id);
    std::unique_ptr<mongoc_cursor_t,decltype(&mongoc_cursor_destroy)> cursore(
        mongoc_collection_find_with_opts(prodotti.get(),&filtro,nullptr,nullptr),mongoc_cursor_destroy);
    bson_destroy(&filtro);
```

```uscita
Penna
```
