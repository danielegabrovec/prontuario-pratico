---
argomento: net-api
titolo: Magazzino · Contratto HTTP
intro: Segui le righe del progetto scaricabile e confronta i risultati sul campione comune di tre prodotti.
---

## Filtrare i prodotti {#net-lista}
sintassi: GET /prodotti?q=PEN&minimo=2
cosa: Filtrare i prodotti.
cerca: aspnet core magazzino lista GET prodotti q PEN minimo 2 api
livello: medio
prova: compila

MapGet associa i parametri della query e passa il token di cancellazione ad EF Core.

```csharp
app.MapGet("/prodotti", (Archivio db, string? q, long? minimo, CancellationToken ct) =>
    db.Elenco(q, minimo, ct));
```

## Leggere un solo articolo {#net-cerca}
sintassi: GET /prodotti/2
cosa: FindAsync riceve la chiave primaria.
cerca: aspnet core magazzino cerca GET prodotti 2 api
livello: medio
prova: compila

Il vincolo long scarta i percorsi non numerici.

```csharp
app.MapGet("/prodotti/{id:long}", async (Archivio db, long id, CancellationToken ct) =>
    await db.Prodotti.FindAsync([id], ct) is Prodotto p ? Results.Ok(p) : Assente());
```

## Inserire un prodotto {#net-crea}
sintassi: POST /prodotti
cosa: Il gruppo richiede il ruolo gestore.
cerca: aspnet core magazzino crea POST prodotti api
livello: medio
prova: compila

Created restituisce anche il percorso della nuova risorsa.

```csharp
var scrittura = app.MapGroup("").RequireAuthorization("modifica");
scrittura.MapPost("/prodotti", async (Archivio db, Prodotto dati, CancellationToken ct) =>
{
    var p = dati.Normalizza();
    await db.Inserisci(p, ct);
    return Results.Created($"/prodotti/{p.Id}", p);
});
```

## Sostituire un prodotto {#net-modifica}
sintassi: PUT /prodotti/4
cosa: Confronta codice nel percorso e nel corpo prima della modifica.
cerca: aspnet core magazzino modifica PUT prodotti 4 api
livello: medio
prova: compila

Un disaccordo produce 400.

```csharp
scrittura.MapPut("/prodotti/{id:long}", async (Archivio db, long id, Prodotto dati, CancellationToken ct) =>
{
    if (id != dati.Id) return Errore(400, "Codici diversi");
    var p = dati.Normalizza();
    return await db.Sostituisci(p, ct) ? Results.Ok(p) : Assente();
});
```

## Eliminare per codice {#net-elimina}
sintassi: DELETE /prodotti/4
cosa: ExecuteDeleteAsync elimina in una sola istruzione.
cerca: aspnet core magazzino elimina DELETE prodotti 4 api
livello: medio
prova: compila

Non serve un secondo SaveChangesAsync.

```csharp
scrittura.MapDelete("/prodotti/{id:long}", async (Archivio db, long id, CancellationToken ct) =>
{
    var n = await db.Prodotti.Where(p => p.Id == id).ExecuteDeleteAsync(ct);
    return n > 0 ? Results.NoContent() : Assente();
});
```

## Prelevare senza perdere aggiornamenti {#net-prelievo}
sintassi: POST /prodotti/1/prelievo
cosa: La rotta delega la verifica al metodo Preleva.
cerca: aspnet core magazzino prelievo POST prodotti 1 prelievo api
livello: medio
prova: compila

La condizione di disponibilità è nella stessa UPDATE della sottrazione.

```csharp
scrittura.MapPost("/prodotti/{id:long}/prelievo",
    (Archivio db, long id, Prelievo dati, CancellationToken ct) => db.Preleva(id, dati.Pezzi, ct));
```

## Importare più articoli insieme {#net-lotto}
sintassi: POST /importa
cosa: Prima di aprire la transazione valida ogni riga.
cerca: aspnet core magazzino lotto POST importa api
livello: medio
prova: compila

Limita la dimensione del lotto a cento articoli.

```csharp
scrittura.MapPost("/importa", async (Archivio db, Prodotto[] righe, CancellationToken ct) =>
{
    if (righe.Length is < 1 or > 100) return Errore(400, "Inserisci da 1 a 100 prodotti");
    if (righe.Any(p => p is null)) return Errore(422, "Prodotto non valido");
    await db.Lotto(righe.Select(p => p.Normalizza()).ToArray(), ct);
    return Results.Json(new { inseriti = righe.Length }, statusCode: 201);
});
```

## Calcolare il totale del magazzino {#net-riepilogo}
sintassi: GET /riepilogo
cosa: Il controller riceve il contesto tramite il costruttore.
cerca: aspnet core magazzino riepilogo GET riepilogo api
livello: medio
prova: compila

L’azione restituisce il record del riepilogo.

```csharp
[ApiController]
[Route("riepilogo")]
public sealed class TotaliController(Archivio db) : ControllerBase
{
    [HttpGet]
    public async Task<Riepilogo> Leggi(CancellationToken ct) =>
        Riepilogo.Calcola(await db.Elenco(null, null, ct));
}
```

## Impedire il riuso delle risposte {#net-middleware}
sintassi: Cache-Control
cosa: Impedire il riuso delle risposte.
cerca: aspnet core magazzino middleware Cache Control api
livello: medio
prova: compila

Il middleware imposta l’intestazione prima di passare il controllo e gestisce gli errori noti del dominio.

```csharp
app.Use(async (http, prossimo) =>
{
    http.Response.Headers.CacheControl = "no-store";
    try { await prossimo(); }
    catch (DbUpdateException e) when (Archivio.Duplicato(e))
    {
        await Risposte.Errore(409, "Codice o nome già presente").ExecuteAsync(http);
    }
    catch (ErroreProdotto e)
    {
        await Risposte.Errore(422, e.Message).ExecuteAsync(http);
    }
});
```

## Riconoscere una violazione di unicità {#net-conflitto}
sintassi: POST /prodotti
cosa: Usa il codice di errore del provider.
cerca: aspnet core magazzino conflitto POST prodotti api
livello: medio
prova: compila

Gli altri problemi del database non vengono presentati come duplicati.

```csharp
public static bool Duplicato(DbUpdateException e) => e.InnerException switch
{
    SqliteException { SqliteExtendedErrorCode: 1555 or 2067 } => true,
    PostgresException { SqlState: "23505" } => true,
    SqlException { Number: 2601 or 2627 } => true,
    MySqlException { Number: 1062 } => true,
    _ => false
};
```
