---
argomento: arch-contratto
titolo: Atlante dati · Backend e prove HTTP
intro: Segui i passaggi nel laboratorio scaricabile. Esegui le prove soltanto su un archivio locale nuovo con i dati sintetici.
---

## Esporre la query nel server Node.js {#arch-node}
sintassi: createServer
cosa: Il server TypeScript importa la funzione del client diretto.
cerca: dbcodice database node createserver contratto backend
livello: medio
prova: esegui

Accetta solo GET e un percorso numerico. La risposta distingue codice inesistente ed errore del driver.

```ts
const server = createServer(async (req,res) => {
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Content-Type','application/json; charset=utf-8')
  const percorso = req.url?.match(/^\/prodotti\/([1-9]\d*)$/)
  if (req.method !== 'GET' || !percorso || Number(percorso[1]) > 2147483647) {
    res.writeHead(404).end('null')
    return
  }
  const id = Number(percorso[1])
  try {
    const nome = await leggi(id)
    if (nome === undefined) res.writeHead(404).end('null')
    else res.end(JSON.stringify({id,nome}))
  } catch { res.writeHead(503).end('null') }
})
```

## Esporre la query con ASP.NET Core {#arch-aspnet}
sintassi: MapGet
cosa: Usa il medesimo metodo del programma C# da una Minimal API.
cerca: dbcodice database aspnet mapget contratto backend
livello: medio
prova: esegui

Il vincolo sulla rotta richiede un valore positivo. Questo servizio dimostrativo espone solo la lettura locale.

```csharp
var builder = WebApplication.CreateBuilder();
builder.WebHost.ConfigureKestrel(k => k.Listen(System.Net.IPAddress.Loopback,
    int.Parse(Environment.GetEnvironmentVariable("ATLANTE_HTTP") ?? "58532")));
var app = builder.Build();
app.MapGet("/prodotti/{id:int:min(1)}", async (int id, HttpResponse risposta) =>
{
    risposta.Headers.CacheControl = "no-store";
    try
    {
        var nome = await Leggi(id);
        return nome is null ? Results.NotFound() : Results.Ok(new { id, nome });
    }
    catch (Exception) { return Results.StatusCode(503); }
});
await app.RunAsync();
```

## Selezionare il driver nel servizio Axum {#arch-axum}
sintassi: spawn_blocking
cosa: Scegli il driver senza ricevere stringhe di connessione dal chiamante.
cerca: dbcodice database axum spawn_blocking contratto backend
livello: medio
prova: esegui

ODBC e Redis sono sincroni in questo esempio. spawn_blocking isola il lavoro dal runtime asincrono.

```rust
async fn cerca(id: i32) -> Ris<Option<String>> {
    match leggi("MOTORE")?.as_str() {
        "sqlite" => sqlite(id).await, "pg" => postgres(id).await, "mysql" => mysql(id).await,
        "sqlserver" => tokio::task::spawn_blocking(move || sqlserver(id)).await?,
        "mongo" => mongo(id).await,
        "redis" => tokio::task::spawn_blocking(move || cache(id)).await?,
        "supabase" => supabase(id).await, _ => Err("Motore sconosciuto".into())
    }
}
```

## Tradurre il risultato Rust in una risposta {#arch-risposta}
sintassi: IntoResponse
cosa: Converti la presenza del dato in stato HTTP e JSON.
cerca: dbcodice database risposta intoresponse contratto backend
livello: medio
prova: esegui

Distingui la chiave assente da un errore del motore. L’API non restituisce il messaggio interno del driver.

```rust
async fn dettaglio(axum::extract::Path(id): axum::extract::Path<i32>) -> impl axum::response::IntoResponse {
    use axum::http::{StatusCode,header};
    let (stato,dati) = match cerca(id).await {
        Ok(Some(nome)) => (StatusCode::OK, serde_json::json!({"id":id,"nome":nome})),
        Ok(None) => (StatusCode::NOT_FOUND, serde_json::Value::Null),
        Err(_) => (StatusCode::SERVICE_UNAVAILABLE, serde_json::Value::Null)
    };
    (stato,[(header::CACHE_CONTROL,"no-store")],axum::Json(dati))
}
```

## Provare creazione e ricerca fra backend {#arch-verifica}
sintassi: fetch
cosa: Crea un prodotto tramite FastAPI e rileggilo dagli altri servizi.
cerca: dbcodice database verifica fetch contratto backend
livello: medio
prova: esegui

La prova usa un nome con apostrofo, percentuale e trattino basso. Il campo serve a individuare ricerche più ampie del previsto.

```js
assert.deepEqual(await invia('/prodotti/2',200),{id:2,nome:'Penna'})
await invia('/prodotti/98',404)
const p={id:4,nome:"50%_d'oro",pezzi:3,centesimi:125}
if(completo) {
  await invia('/prodotti/2',401,null,false)
  await invia('/prodotti',422,{...p,pezzi:-1})
  await invia('/prodotti',422,{...p,extra:'no'})
  assert.deepEqual(await invia('/ricerca?q=PEN',200),[{id:2,nome:'Penna'}])
  assert.deepEqual(await invia('/ricerca?q=%25',200),[])
  assert.deepEqual(await invia('/prodotti',201,p),p)
  await invia('/prodotti',409,p)
  assert.deepEqual(await invia('/ricerca?q=50%25_',200),[{id:4,nome:p.nome}])
}
assert.deepEqual(await invia('/prodotti/4',200),{id:4,nome:p.nome})
return completo?11:3
```

## Provare due scritture concorrenti {#arch-gara}
sintassi: Barrier
cosa: Sincronizza due connessioni distinte sullo stesso articolo.
cerca: dbcodice database gara barrier contratto backend
livello: medio
prova: esegui

Confronta le righe aggiornate e il valore riletto. La prova ripristina il campione dopo il controllo.

```python
barriera = Barrier(2, timeout=10)
def competi(_):
    with connessione(motore) as db:
        barriera.wait()
        return esegui(db, "preleva")[1]

with ThreadPoolExecutor(2) as pool:
    esiti = sorted(pool.map(competi, range(2)))
    assert esiti == [0, 1], esiti
verifica("totale", [(3, 3, 490)])
verifica("ripristina", [])
verifica("totale", [(3, 6, 1240)])
```

## Provare un rollback reale {#arch-rollback}
sintassi: rollback
cosa: Crea una nuova riga e provoca un conflitto sulla seconda.
cerca: dbcodice database rollback contratto backend
livello: medio
prova: esegui

La riapertura conferma che la prima riga del lotto non è rimasta nel database. Il test richiede un archivio dedicato.

```python
# Un duplicato invalida anche la prima scrittura.
try:
    with connessione(motore) as db:
        cur = db.cursor()
        cur.execute("INSERT INTO atlante_prodotti SELECT 4,'Agenda',1,200,reparto,extra FROM atlante_prodotti WHERE id=2")
        cur.execute("INSERT INTO atlante_prodotti SELECT * FROM atlante_prodotti WHERE id=2")
        raise AssertionError("Il vincolo univoco non ha funzionato")
except AssertionError:
    raise
except Exception as errore:
    if not any(k in str(errore).lower() for k in ("unique", "duplicate", "duplicat", "violazione", "2627", "1062", "23505")):
        raise
```
