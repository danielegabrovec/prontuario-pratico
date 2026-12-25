---
argomento: avvio
titolo: Interrogazioni LINQ
intro: Metodo asincrono con Microsoft.EntityFrameworkCore importato. Il DbContext db espone Prodotti con Id e Nome.
---

## Leggere cinque nomi in ordine {#esempio}
sintassi: OrderBy(...).Select(...).Take(5).ToListAsync()
cosa: Proietta i nomi dei primi cinque prodotti con un ordinamento deterministico.
cerca: Entity Framework Core Leggere cinque nomi in ordine Interrogazioni LINQ
livello: base

Con sei prodotti devono arrivare cinque nomi. ToListAsync avvia la lettura. Non condividere lo stesso contesto tra operazioni simultanee.

```csharp
var nomi = await db.Prodotti
    .OrderBy(p => p.Id)
    .Select(p => p.Nome)
    .Take(5)
    .ToListAsync();
```
