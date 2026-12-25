---
argomento: net-inventario
titolo: Magazzino · Filtri con Razor Pages
intro: Segui le righe del progetto scaricabile e confronta i risultati sul campione comune di tre prodotti.
---

## Collegare la pagina al PageModel {#net-pagina}
sintassi: @page
cosa: Associa la radice del sito al modello Indice.
cerca: razor pages magazzino pagina page inventario
livello: medio
prova: compila

Gli helper generano gli attributi del modulo.

```html
@page "/"
@model Magazzino.Pages.Indice
@addTagHelper *, Microsoft.AspNetCore.Mvc.TagHelpers
<!doctype html>
<html lang="it">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Magazzino · Razor Pages</title>
  <link rel="stylesheet" href="/stile.css">
```

## Inviare i filtri con GET {#net-filtro}
sintassi: asp-for
cosa: Conserva i criteri nella URL.
cerca: razor pages magazzino filtro asp for inventario
livello: medio
prova: compila

Dopo una ricarica la stessa ricerca rimane selezionata.

```html
<form method="get">
  <label>Nome prodotto<input asp-for="Cerca" placeholder="Es. Penna"></label>
  <label><input asp-for="Disponibili"> Solo disponibili</label>
  <button type="submit">Cerca</button>
  <a href="/">Azzera</a>
</form>
```

## Legare i parametri della query {#net-parametri}
sintassi: BindProperty
cosa: Abilita esplicitamente il binding sulle richieste GET.
cerca: razor pages magazzino parametri BindProperty inventario
livello: medio
prova: compila

Esponi in lettura le righe destinate alla vista.

```csharp
public sealed class Indice(Archivio archivio) : PageModel
{
    [BindProperty(SupportsGet = true)]
    public string? Cerca { get; set; }
    [BindProperty(SupportsGet = true)]
    public bool Disponibili { get; set; }
    public List<Prodotto> Righe { get; private set; } = [];
```

## Caricare i prodotti in OnGetAsync {#net-lettura}
sintassi: OnGetAsync
cosa: Traduci la casella Solo disponibili in una soglia di un pezzo.
cerca: razor pages magazzino lettura OnGetAsync inventario
livello: medio
prova: compila

Con la casella disattivata ometti il limite.

```csharp
public async Task OnGetAsync(CancellationToken ct)
{
    Righe = await archivio.Elenco(Cerca, Disponibili ? 1 : null, ct);
}
```

## Condividere la tabella con Blazor {#net-componente}
sintassi: component
cosa: Renderizza lo stesso componente in modalità statica.
cerca: razor pages magazzino componente component inventario
livello: medio
prova: compila

La pagina invia al componente le righe già filtrate.

```html
<component type="typeof(Magazzino.Tabella)" render-mode="Static" param-Righe="Model.Righe" />
```
