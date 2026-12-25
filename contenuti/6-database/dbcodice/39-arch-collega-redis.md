---
argomento: arch-collega-redis
titolo: Atlante dati · Connessioni a Redis
intro: Segui i passaggi nel laboratorio scaricabile. Esegui le prove soltanto su un archivio locale nuovo con i dati sintetici.
---

## Connessione Python a Redis {#arch-py-redis}
sintassi: redis
cosa: Apri Redis con redis e cerca il nome del prodotto 2.
cerca: python redis database py connessione connettere collegare
livello: medio
prova: esegui

Il context manager esegue commit o rollback per i motori SQL e chiude sempre la risorsa. Con FastAPI la funzione sincrona viene eseguita nel pool di thread.

```python
def apri_redis():
    return Redis(protocol=2, host=host, port=int(env["ATLANTE_PORTA"]), decode_responses=True,
                 socket_timeout=5, socket_connect_timeout=5)
```

```uscita
Penna
```

## Connessione JavaScript a Redis {#arch-js-redis}
sintassi: redis
cosa: Apri Redis con redis e cerca il nome del prodotto 2.
cerca: javascript redis database js connessione connettere collegare
livello: medio
prova: esegui

Attendi la risposta prima di chiudere. In un processo che serve molte richieste crea un pool all’avvio, prendi in prestito una connessione e restituiscila in finally.

```js
async function redis(id) {
  const client = createClient({socket:{host,port,connectTimeout:5000,reconnectStrategy:false}})
  client.on('error',()=>console.error('Connessione Redis interrotta'))
  await client.connect()
  try {
    return await client.hGet('atlante:'+id,'nome') ?? undefined
  } finally { await client.close() }
}
```

```uscita
Penna
```

## Connessione TypeScript a Redis {#arch-ts-redis}
sintassi: redis
cosa: Apri Redis con redis e cerca il nome del prodotto 2.
cerca: typescript redis database ts connessione connettere collegare
livello: medio
prova: esegui

Il controllo statico non verifica il formato effettivo del JSON. Controlla la risposta anche a runtime. Rilascia connessioni e cursori nel blocco finally.

```ts
async function redis(id:number) {
  const client = createClient({socket:{host,port,connectTimeout:5000,reconnectStrategy:false}})
  client.on('error',()=>console.error('Connessione Redis interrotta'))
  await client.connect()
  try {
    return await client.hGet('atlante:'+id,'nome') ?? undefined
  } finally { await client.close() }
}
```

```uscita
Penna
```

## Connessione C# a Redis {#arch-cs-redis}
sintassi: StackExchange.Redis
cosa: Apri Redis con StackExchange.Redis e cerca il nome del prodotto 2.
cerca: c# redis database cs stackexchange connessione connettere collegare
livello: medio
prova: esegui

Per SQL il blocco await using rilascia il comando e la connessione. Qui il pool è disabilitato per provare le riaperture. In un server condividi client Mongo, multiplexer Redis e HttpClient, abilita il pooling SQL e limita i tempi.

```csharp
static async Task<string?> Redis(int id)
{
    var opzioni = new ConfigurationOptions { ConnectTimeout = 5000, ConnectRetry = 0 };
    opzioni.EndPoints.Add("127.0.0.1", int.Parse(Variabile("PORTA")));
    using var rete = await ConnectionMultiplexer.ConnectAsync(opzioni);
    var nome = await rete.GetDatabase().HashGetAsync($"atlante:{id}", "nome");
    return nome.IsNull ? null : nome.ToString();
}
```

```uscita
Penna
```

## Connessione Rust a Redis {#arch-rust-redis}
sintassi: redis
cosa: Apri Redis con redis e cerca il nome del prodotto 2.
cerca: rust redis database connessione connettere collegare
livello: medio
prova: esegui

SQLx restituisce Option quando manca la riga. I driver sincroni Redis e ODBC sono isolati con spawn_blocking. In un servizio ad alto traffico inizializza un pool all’avvio e limita i task bloccanti.

```rust
fn cache(id: i32) -> Ris<Option<String>> {
    let client = redis::Client::open(format!("redis://127.0.0.1:{}/",porta()?))?;
    let mut db = client.get_connection_with_timeout(Duration::from_secs(5))?;
    db.set_read_timeout(Some(Duration::from_secs(5)))?;
    Ok(db.hget(format!("atlante:{id}"),"nome")?)
}
```

```uscita
Penna
```

## Connessione C++ a Redis {#arch-cpp-redis}
sintassi: hiredis
cosa: Apri Redis con hiredis e cerca il nome del prodotto 2.
cerca: c++ redis database cpp hiredis connessione connettere collegare
livello: medio
prova: esegui

Ogni connessione Qt SQL resta nel proprio thread. Distruggi i cursori prima di removeDatabase. I puntatori ai driver nativi sono gestiti con unique_ptr e un distruttore specifico.

```cpp
std::string cache(int porta,int id) {
    timeval timeout{5,0};
    std::unique_ptr<redisContext,decltype(&redisFree)> conn(
        redisConnectWithTimeout("127.0.0.1",porta,timeout),redisFree);
    if (!conn || conn->err) throw std::runtime_error("Redis non disponibile");
    redisSetTimeout(conn.get(),timeout);
    auto* raw = static_cast<redisReply*>(redisCommand(conn.get(),"HGET atlante:%d nome",id));
    std::unique_ptr<redisReply,decltype(&freeReplyObject)> r(raw,freeReplyObject);
    if (!r || r->type == REDIS_REPLY_ERROR) throw std::runtime_error("HGET fallita");
    return r->type == REDIS_REPLY_STRING ? std::string(r->str,r->len) : "assente";
}
```

```uscita
Penna
```
