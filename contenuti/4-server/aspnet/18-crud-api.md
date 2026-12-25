---
argomento: crud-api
titolo: Dati · CRUD e concorrenza
intro: Apri il progetto Dati avanzati per provare il frammento nel suo file e verificare il risultato su un archivio locale nuovo.
---

## Proteggere le operazioni HTTP {#crud-autorizza}
sintassi: X-Laboratorio
cosa: Invia la chiave temporanea in ogni richiesta.
cerca: aspnet csharp crud api autorizza x laboratorio
livello: medio
prova: esegui

Il middleware precede gli endpoint e rifiuta la chiave errata. L’header di cache vale anche per le risposte di errore.

```csharp
app.Use(async (http,prossimo)=>{
    http.Response.Headers.CacheControl="no-store";
    var token=Encoding.UTF8.GetBytes(http.Request.Headers["X-Laboratorio"].ToString());
    if(!CryptographicOperations.FixedTimeEquals(token,chiave)){http.Response.StatusCode=401;return;}
    try {await prossimo();}
    catch (JsonException){http.Response.StatusCode=422;}
    catch (Exception) when (!http.Response.HasStarted){http.Response.StatusCode=503;}
});
```

## Rifiutare i campi non ammessi {#crud-valida}
sintassi: 422
cosa: Rifiuta un campo aggiunto dal chiamante e una quantità negativa.
cerca: aspnet csharp crud api valida 422
livello: medio
prova: esegui

Il record di ingresso ha solo quattro proprietà. La deserializzazione rifiuta i campi sconosciuti e i parametri mancanti.

```csharp
[JsonUnmappedMemberHandling(JsonUnmappedMemberHandling.Disallow)]
record Dati(int Id,string Nome,int Pezzi,int Centesimi)
{
    static readonly JsonSerializerOptions Formato = new()
    {
        PropertyNamingPolicy=JsonNamingPolicy.CamelCase,RespectRequiredConstructorParameters=true
    };
    public static async Task<Articolo?> Leggi(HttpRequest r)
    {
        var p=await JsonSerializer.DeserializeAsync<Dati>(r.Body,Formato);
        if(p is null||p.Id<1||p.Pezzi is <0 or >1000000||p.Centesimi is <0 or >100000000)return null;
        var nome=p.Nome?.Trim()??"";
        if(nome.Length==0||nome.EnumerateRunes().Count()>80||nome.Any(char.IsControl))return null;
        return new(p.Id,nome,p.Pezzi,p.Centesimi,Guid.NewGuid().ToString("N"));
    }
```

## Creare un prodotto con versione {#crud-crea}
sintassi: POST /articoli
cosa: Crea il prodotto 4 per 333 centesimi.
cerca: aspnet csharp crud api crea post articoli
livello: medio
prova: esegui

La Minimal API distingue la validazione fallita dal duplicato. La risposta di creazione include la versione della nuova riga.

```csharp
app.MapPost("/articoli",async (HttpContext c)=>{
    var p=await Dati.Leggi(c.Request);
    if(p is null)return Results.StatusCode(422);
    return await Deposito.Scrivi("crea",p)?Risposta(c,p,201):Results.Conflict();
});
```

## Leggere la riga con il suo ETag {#crud-leggi}
sintassi: GET /articoli/4
cosa: Recupera la versione corrente prima della modifica.
cerca: aspnet csharp crud api leggi get articoli 4
livello: medio
prova: esegui

Il vincolo int seleziona la rotta per ID. SingleOrDefault evidenzia un’eventuale violazione di unicità.

```csharp
app.MapGet("/articoli/{id:int}",async (int id,HttpContext c)=>
    Risposta(c,(await Deposito.Lista()).SingleOrDefault(p=>p.Id==id)));
```

## Restituire una versione al client {#crud-etag}
sintassi: ETag
cosa: Restituisci la versione fra virgolette nella risposta.
cerca: aspnet csharp crud api etag
livello: medio
prova: esegui

Assegna il token alla proprietà Headers.ETag prima che il risultato venga serializzato.

```csharp
static IResult Risposta(HttpContext c,Articolo? p,int stato=200)
{
    if (p is null)return Results.NotFound();
    c.Response.Headers.ETag="\""+p.Versione+"\"";
    return Results.Json(p,statusCode:stato);
}
```

## Verificare la versione in ingresso {#crud-condizione}
sintassi: If-Match
cosa: Richiedi l’intestazione prima di aggiornare o eliminare.
cerca: aspnet csharp crud api condizione if match
livello: medio
prova: esegui

PUT e DELETE riusano lo stesso controllo. Leggi IfMatch e conserva il valore atteso separato dal token nuovo.

```csharp
app.MapMethods("/articoli/{id:int}",["PUT","DELETE"],async (HttpContext c,int id)=>{
    var h=c.Request.Headers.IfMatch.ToString();
    if(h.Length==0)return Results.StatusCode(428);
    if(!Regex.IsMatch(h,"^\"[a-f0-9]{32}\"$"))return Results.BadRequest();
    var attesa=h[1..^1];
```

## Aggiornare solo la versione letta {#crud-modifica}
sintassi: PUT /articoli/4
cosa: Invia insieme il nuovo contenuto e la versione precedente.
cerca: aspnet csharp crud api modifica put articoli 4
livello: medio
prova: esegui

Scrivi restituisce un valore booleano. Un aggiornamento superato non restituisce il contenuto proposto come se fosse stato accettato.

```csharp
    var p=await Dati.Leggi(c.Request);
    if(p is null)return Results.StatusCode(422);
    if(p.Id!=id)return Results.BadRequest();
    return await Deposito.Scrivi("modifica",p,attesa)?Risposta(c,p):Results.StatusCode(412);
});
```

## Eliminare senza cancellare dati nuovi {#crud-elimina}
sintassi: DELETE /articoli/4
cosa: Confronta anche la versione prima di cancellare.
cerca: aspnet csharp crud api elimina delete articoli 4
livello: medio
prova: esegui

Il ramo DELETE viene valutato prima di leggere il corpo. La cancellazione non richiede un nuovo oggetto prodotto.

```csharp
app.MapMethods("/articoli/{id:int}",["PUT","DELETE"],async (HttpContext c,int id)=>{
    var h=c.Request.Headers.IfMatch.ToString();
    if(h.Length==0)return Results.StatusCode(428);
    if(!Regex.IsMatch(h,"^\"[a-f0-9]{32}\"$"))return Results.BadRequest();
    var attesa=h[1..^1];
    if(c.Request.Method=="DELETE")
        return await Deposito.Scrivi("elimina",new(id,"",0,0,""),attesa)?Results.NoContent():Results.StatusCode(412);
```
