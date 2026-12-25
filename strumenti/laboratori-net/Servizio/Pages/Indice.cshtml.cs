using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;

namespace Magazzino.Pages;

public sealed class Indice(Archivio archivio) : PageModel
{
    [BindProperty(SupportsGet = true)]
    public string? Cerca { get; set; }
    [BindProperty(SupportsGet = true)]
    public bool Disponibili { get; set; }
    public List<Prodotto> Righe { get; private set; } = [];

    public async Task OnGetAsync(CancellationToken ct)
    {
        Righe = await archivio.Elenco(Cerca, Disponibili ? 1 : null, ct);
    }
}
