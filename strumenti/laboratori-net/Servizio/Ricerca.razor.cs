using Microsoft.AspNetCore.Components;
using Microsoft.EntityFrameworkCore;

namespace Magazzino;

public partial class Ricerca : IDisposable
{
    [Inject] private IDbContextFactory<Archivio> Fabbrica { get; set; } = null!;
    private readonly CancellationTokenSource arresto = new();
    private List<Prodotto> righe = [];
    private string filtro = "";
    private bool disponibili, pronto, attesa, errore;

    protected override Task OnInitializedAsync() => Cerca();
    protected override void OnAfterRender(bool primo)
    {
        if (primo) { pronto = true; StateHasChanged(); }
    }

    private async Task Cerca()
    {
        if (attesa) return;
        attesa = true;
        errore = false;
        try
        {
            await using var db = await Fabbrica.CreateDbContextAsync(arresto.Token);
            righe = await db.Elenco(filtro, disponibili ? 1 : null, arresto.Token);
        }
        catch (OperationCanceledException) when (arresto.IsCancellationRequested) { }
        catch (System.Data.Common.DbException) { errore = true; }
        finally { attesa = false; }
    }

    private Task Azzera()
    {
        filtro = "";
        disponibili = false;
        return Cerca();
    }

    public void Dispose()
    {
        arresto.Cancel();
        arresto.Dispose();
    }
}
