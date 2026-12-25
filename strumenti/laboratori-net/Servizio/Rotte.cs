using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Mvc;

namespace Magazzino;

public static class Risposte
{
    public static IResult Errore(int stato, string errore) => Results.Json(new { errore }, statusCode: stato);
    public static IResult Assente() => Errore(404, "Prodotto assente");

    public static void Mappa(WebApplication app)
    {
        app.MapGet("/stato", () => new { pronto = true });
        app.MapGet("/prodotti", (Archivio db, string? q, long? minimo, CancellationToken ct) =>
            db.Elenco(q, minimo, ct));
        app.MapGet("/prodotti/{id:long}", async (Archivio db, long id, CancellationToken ct) =>
            await db.Prodotti.FindAsync([id], ct) is Prodotto p ? Results.Ok(p) : Assente());

        var scrittura = app.MapGroup("").RequireAuthorization("modifica");
        scrittura.MapPost("/prodotti", async (Archivio db, Prodotto dati, CancellationToken ct) =>
        {
            var p = dati.Normalizza();
            await db.Inserisci(p, ct);
            return Results.Created($"/prodotti/{p.Id}", p);
        });
        scrittura.MapPut("/prodotti/{id:long}", async (Archivio db, long id, Prodotto dati, CancellationToken ct) =>
        {
            if (id != dati.Id) return Errore(400, "Codici diversi");
            var p = dati.Normalizza();
            return await db.Sostituisci(p, ct) ? Results.Ok(p) : Assente();
        });
        scrittura.MapDelete("/prodotti/{id:long}", async (Archivio db, long id, CancellationToken ct) =>
        {
            var n = await db.Prodotti.Where(p => p.Id == id).ExecuteDeleteAsync(ct);
            return n > 0 ? Results.NoContent() : Assente();
        });
        scrittura.MapPost("/prodotti/{id:long}/prelievo",
            (Archivio db, long id, Prelievo dati, CancellationToken ct) => db.Preleva(id, dati.Pezzi, ct));
        scrittura.MapPost("/importa", async (Archivio db, Prodotto[] righe, CancellationToken ct) =>
        {
            if (righe.Length is < 1 or > 100) return Errore(400, "Inserisci da 1 a 100 prodotti");
            if (righe.Any(p => p is null)) return Errore(422, "Prodotto non valido");
            await db.Lotto(righe.Select(p => p.Normalizza()).ToArray(), ct);
            return Results.Json(new { inseriti = righe.Length }, statusCode: 201);
        });
    }
}

[ApiController]
[Route("riepilogo")]
public sealed class TotaliController(Archivio db) : ControllerBase
{
    [HttpGet]
    public async Task<Riepilogo> Leggi(CancellationToken ct) =>
        Riepilogo.Calcola(await db.Elenco(null, null, ct));
}
