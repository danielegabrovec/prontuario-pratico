---
argomento: net-scrittura
titolo: Magazzino · Query e transazioni
intro: Segui le righe del progetto scaricabile e confronta i risultati sul campione comune di tre prodotti.
---

## Filtrare una query senza tracking {#net-lettura}
sintassi: AsNoTracking
cosa: Applica la soglia al database prima di ToListAsync.
cerca: efcore entity framework magazzino lettura AsNoTracking scrittura
livello: medio
prova: compila

Il filtro testuale è locale per uniformare il campione tra provider.

```csharp
public async Task<List<Prodotto>> Elenco(string? q, long? minimo, CancellationToken ct)
{
    var righe = Prodotti.AsNoTracking();
    if (minimo is long n) righe = righe.Where(p => p.Pezzi >= n);
    var dati = await righe.OrderBy(p => p.Id).ToListAsync(ct);
    var filtro = q?.Trim() ?? "";
    return dati.Where(p => p.Nome.Contains(filtro, StringComparison.OrdinalIgnoreCase)).ToList();
}
```

## Salvare un nuovo articolo {#net-salva}
sintassi: SaveChangesAsync
cosa: Aggiungi il record al contesto e salva in modo asincrono.
cerca: efcore entity framework magazzino salva SaveChangesAsync scrittura
livello: medio
prova: compila

Passa il token della richiesta anche al database.

```csharp
public async Task Inserisci(Prodotto p, CancellationToken ct)
{
    Prodotti.Add(p);
    await SaveChangesAsync(ct);
}
```

## Eseguire un lotto con rollback {#net-lotto}
sintassi: BeginTransactionAsync
cosa: Apri una transazione prima del ciclo.
cerca: efcore entity framework magazzino lotto BeginTransactionAsync scrittura
livello: medio
prova: compila

Se un inserimento fallisce il rilascio senza commit annulla le righe precedenti.

```csharp
public async Task Lotto(Prodotto[] righe, CancellationToken ct)
{
    await using var tx = await Database.BeginTransactionAsync(ct);
    foreach (var p in righe)
    {
        await Inserisci(p, ct);
        Entry(p).State = EntityState.Detached;
    }
    await tx.CommitAsync(ct);
}
```

## Staccare una riga già scritta {#net-stacca}
sintassi: EntityState.Detached
cosa: Rilascia il riferimento tracciato dopo il salvataggio.
cerca: efcore entity framework magazzino stacca EntityState Detached scrittura
livello: medio
prova: compila

In questo esercizio il database verifica anche un codice ripetuto nello stesso lotto.

```csharp
foreach (var p in righe)
{
    await Inserisci(p, ct);
    Entry(p).State = EntityState.Detached;
}
```

## Aggiornare i valori tracciati {#net-modifica}
sintassi: CurrentValues.SetValues
cosa: Recupera prima la riga tramite chiave.
cerca: efcore entity framework magazzino modifica CurrentValues SetValues scrittura
livello: medio
prova: compila

Modifica i valori dell’entità già tracciata e salva una sola volta.

```csharp
public async Task<bool> Sostituisci(Prodotto p, CancellationToken ct)
{
    var prima = await Prodotti.FindAsync([p.Id], ct);
    if (prima is null) return false;
    Entry(prima).CurrentValues.SetValues(p);
    await SaveChangesAsync(ct);
    return true;
}
```

## Cancellare senza materializzare {#net-cancella}
sintassi: ExecuteDeleteAsync
cosa: Esegui DELETE con un predicato per codice.
cerca: efcore entity framework magazzino cancella ExecuteDeleteAsync scrittura
livello: medio
prova: compila

Controlla se il comando ha trovato la riga.

```csharp
scrittura.MapDelete("/prodotti/{id:long}", async (Archivio db, long id, CancellationToken ct) =>
{
    var n = await db.Prodotti.Where(p => p.Id == id).ExecuteDeleteAsync(ct);
    return n > 0 ? Results.NoContent() : Assente();
});
```

## Sottrarre con una UPDATE condizionata {#net-preleva}
sintassi: ExecuteUpdateAsync
cosa: Verifica disponibilità e sottrazione in un solo comando SQL.
cerca: efcore entity framework magazzino preleva ExecuteUpdateAsync scrittura
livello: medio
prova: compila

Una nuova lettura dentro la transazione restituisce il saldo.

```csharp
internal async Task<IResult> Preleva(long id, long pezzi, CancellationToken ct)
{
    if (pezzi <= 0) return Risposte.Errore(422, "Quantità non valida");
    await using var tx = await Database.BeginTransactionAsync(ct);
    var n = await Prodotti.Where(p => p.Id == id && p.Pezzi >= pezzi)
        .ExecuteUpdateAsync(set => set.SetProperty(p => p.Pezzi, p => p.Pezzi - pezzi), ct);
    var p = await Prodotti.AsNoTracking().SingleOrDefaultAsync(p => p.Id == id, ct);
    if (p is null) return Risposte.Assente();
    if (n == 0) return Risposte.Errore(409, "Scorta insufficiente");
    await tx.CommitAsync(ct);
    return Results.Ok(p);
}
```

## Distinguere assenza e scorta esaurita {#net-conflitto}
sintassi: SingleOrDefaultAsync
cosa: Rileggi il prodotto dopo il comando.
cerca: efcore entity framework magazzino conflitto SingleOrDefaultAsync scrittura
livello: medio
prova: compila

Un codice assente dà 404 e una quantità insufficiente dà 409.

```csharp
var p = await Prodotti.AsNoTracking().SingleOrDefaultAsync(p => p.Id == id, ct);
if (p is null) return Risposte.Assente();
if (n == 0) return Risposte.Errore(409, "Scorta insufficiente");
await tx.CommitAsync(ct);
return Results.Ok(p);
```

## Provare il rollback con un duplicato {#net-annulla}
sintassi: rollback
cosa: Invia un lotto con la penna già presente.
cerca: efcore entity framework magazzino annulla rollback scrittura
livello: medio
prova: compila

La lettura della prima riga del lotto deve restituire 404.

```js
await invia('POST','/importa',400,[])
await invia('POST','/importa',409,[p,penna])
await get('/prodotti/4',404)
assert.deepEqual(await invia('POST','/importa',201,[p,{...p,id:5,nome:'Agenda'}]),{inseriti:2})
await invia('DELETE','/prodotti/4',204)
await invia('DELETE','/prodotti/5',204)
```

## Verificare due prelievi concorrenti {#net-concorrenza}
sintassi: Promise.all
cosa: Invia contemporaneamente due richieste da tre pezzi.
cerca: efcore entity framework magazzino concorrenza Promise all scrittura
livello: medio
prova: compila

Attendi un successo e un conflitto, poi ripristina il campione.

```js
const ritira=()=>invia('POST','/prodotti/1/prelievo',null,{pezzi:3})
assert.deepEqual((await Promise.all([ritira(),ritira()])).sort(),[200,409])
assert.equal((await get('/prodotti/1')).pezzi,1)
assert.equal((await get('/riepilogo')).valore,'4,90 EUR')
await invia('PUT','/prodotti/1',200,iniziale[0])
assert.deepEqual(await get('/prodotti'),iniziale)
```
