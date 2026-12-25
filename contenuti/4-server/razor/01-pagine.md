---
argomento: pagine
titolo: Pagine, percorsi e modelli
intro: Ogni pagina .cshtml ha una classe PageModel separata in un file .cshtml.cs. I casi si provano con una richiesta HTTP locale.
---

## Leggere il nome dalla query {#saluto}
sintassi: OnGet(string? nome)
cosa: Mostra nella vista il valore calcolato dal modello della pagina e usa un testo di ripiego se manca il nome.
cerca: razor pages cshtml aspnet nome query parametro
livello: base

Apri `/saluto?nome=Ada` dopo aver avviato il laboratorio Razor. Il file `Vista_saluto.cshtml.cs` contiene la logica di questa richiesta.

```csharp prepara
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
namespace Laboratorio.Pages;

public class Vista_salutoModel : PageModel
{
    public string Messaggio { get; private set; } = "";
    public void OnGet(string? nome)
    {
        Messaggio = string.IsNullOrWhiteSpace(nome) ? "Ciao" : $"Ciao {nome.Trim()}";
    }
}
```

```html
@page "/saluto"
@model Laboratorio.Pages.Vista_salutoModel
<h1>Leggere il nome dalla query</h1>
<output>@Model.Messaggio</output>
```

```uscita
Ciao Ada
```

## Ricevere un intero nel percorso {#rotta}
sintassi: @page "{id:int}"
cosa: Aggiungi alla rotta un segmento obbligatorio per l’identificatore. Il vincolo int scarta i percorsi non numerici.
cerca: razor pages cshtml aspnet route id vincolo percorso
livello: base

Apri `/rotta/42` dopo aver avviato il laboratorio Razor. Il file `Vista_rotta.cshtml.cs` contiene la logica di questa richiesta.

```csharp prepara
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
namespace Laboratorio.Pages;

public class Vista_rottaModel : PageModel
{
    public int Id { get; private set; }
    public void OnGet(int id) => Id = id;
}
```

```html
@page "/rotta/{id:int}"
@model Laboratorio.Pages.Vista_rottaModel
<h1>Ricevere un intero nel percorso</h1>
<output>Scheda @Model.Id</output>
```

```uscita
Scheda 42
```

## Associare un filtro alle richieste GET {#parametri}
sintassi: [BindProperty(SupportsGet = true)]
cosa: Popola una proprietà della pagina con il valore del parametro Filtro.
cerca: razor pages cshtml aspnet binding filtro supportsget richiesta
livello: base

Apri `/parametri?Filtro=anna` dopo aver avviato il laboratorio Razor. Il file `Vista_parametri.cshtml.cs` contiene la logica di questa richiesta.

```csharp prepara
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
namespace Laboratorio.Pages;

public class Vista_parametriModel : PageModel
{
    [BindProperty(SupportsGet = true)]
    public string? Filtro { get; set; }
}
```

```html
@page "/parametri"
@model Laboratorio.Pages.Vista_parametriModel
<h1>Associare un filtro alle richieste GET</h1>
<output>@(Model.Filtro?.ToUpperInvariant() ?? "Tutte")</output>
```

```uscita
ANNA
```

## Separare calcolo e presentazione {#modello}
sintassi: @model e PageModel
cosa: Calcola il totale nel modello C# e mostra il risultato nella pagina. Il prezzo viene moltiplicato per una quantità non negativa.
cerca: razor pages cshtml aspnet pagemodel calcolo totale formattare
livello: base

Apri `/modello?pezzi=3` dopo aver avviato il laboratorio Razor. Il file `Vista_modello.cshtml.cs` contiene la logica di questa richiesta.

```csharp prepara
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
namespace Laboratorio.Pages;

public class Vista_modelloModel : PageModel
{
    public decimal Totale { get; private set; }
    public void OnGet(int pezzi) => Totale = Math.Max(0, pezzi) * 2.50m;
}
```

```html
@page "/modello"
@model Laboratorio.Pages.Vista_modelloModel
<h1>Separare calcolo e presentazione</h1>
<output>@Model.Totale.ToString("F2", System.Globalization.CultureInfo.InvariantCulture)</output>
```

```uscita
7.50
```

## Mostrare un contenuto condizionale {#scelta}
sintassi: @if (Model.Disponibile) { … }
cosa: Scegli un solo testo in base alla disponibilità indicata nella richiesta.
cerca: razor pages cshtml aspnet if else condizione vista
livello: base

Apri `/scelta?quantita=0` dopo aver avviato il laboratorio Razor. Il file `Vista_scelta.cshtml.cs` contiene la logica di questa richiesta.

```csharp prepara
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
namespace Laboratorio.Pages;

public class Vista_sceltaModel : PageModel
{
    public bool Disponibile { get; private set; }
    public void OnGet(int quantita) => Disponibile = quantita > 0;
}
```

```html
@page "/scelta"
@model Laboratorio.Pages.Vista_sceltaModel
<h1>Mostrare un contenuto condizionale</h1>
<output>@if (Model.Disponibile) { <text>Disponibile</text> }
else { <text>Esaurito</text> }</output>
```

```uscita
Esaurito
```

## Scorrere una raccolta nella vista {#elenco}
sintassi: @foreach (var elemento in Model.Nomi)
cosa: Mostra un nome per riga in elenco. L’uscita di verifica contiene il testo delle righe, senza markup.
cerca: razor pages cshtml aspnet foreach elenco lista array
livello: base

Apri `/elenco` dopo aver avviato il laboratorio Razor. Il file `Vista_elenco.cshtml.cs` contiene la logica di questa richiesta.

```csharp prepara
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
namespace Laboratorio.Pages;

public class Vista_elencoModel : PageModel
{
    public string[] Nomi { get; } = { "Ada", "Leo", "Nora" };
}
```

```html
@page "/elenco"
@model Laboratorio.Pages.Vista_elencoModel
<h1>Scorrere una raccolta nella vista</h1>
<output>@foreach (var nome in Model.Nomi) { <span>@nome </span> }</output>
```

```uscita
Ada Leo Nora
```

## Scegliere un gestore GET per nome {#handler}
sintassi: OnGetRiepilogo()
cosa: Seleziona il metodo della pagina con il parametro handler. Senza parametro viene invocato OnGet.
cerca: razor pages cshtml aspnet handler gestore richiesta get
livello: base

Apri `/handler?handler=Riepilogo` dopo aver avviato il laboratorio Razor. Il file `Vista_handler.cshtml.cs` contiene la logica di questa richiesta.

```csharp prepara
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
namespace Laboratorio.Pages;

public class Vista_handlerModel : PageModel
{
    public string Sezione { get; private set; } = "";
    public void OnGet() => Sezione = "Inizio";
    public void OnGetRiepilogo() => Sezione = "Riepilogo";
}
```

```html
@page "/handler"
@model Laboratorio.Pages.Vista_handlerModel
<h1>Scegliere un gestore GET per nome</h1>
<output>@Model.Sezione</output>
```

```uscita
Riepilogo
```

## Visualizzare testo con caratteri speciali {#codifica}
sintassi: @Model.Testo
cosa: Inserisci il testo come contenuto della pagina. Razor codifica i caratteri del markup.
cerca: razor pages cshtml aspnet escape caratteri speciali html testo
livello: base

Apri `/codifica?testo=A%26B` dopo aver avviato il laboratorio Razor. Il file `Vista_codifica.cshtml.cs` contiene la logica di questa richiesta.

```csharp prepara
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
namespace Laboratorio.Pages;

public class Vista_codificaModel : PageModel
{
    public string Testo { get; private set; } = "";
    public void OnGet(string? testo) => Testo = testo ?? "";
}
```

```html
@page "/codifica"
@model Laboratorio.Pages.Vista_codificaModel
<h1>Visualizzare testo con caratteri speciali</h1>
<output>@Model.Testo</output>
```

```uscita
A&B
```

## Controllare la validità del modello {#validazione}
sintassi: ModelState.IsValid
cosa: Associa e convalida un intero tra 1 e 10. Se il valore non è ammesso, mostra un messaggio nella pagina.
cerca: razor pages cshtml aspnet range validazione input errori
livello: base

Apri `/validazione?Valore=12` dopo aver avviato il laboratorio Razor. Il file `Vista_validazione.cshtml.cs` contiene la logica di questa richiesta.

```csharp prepara
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
namespace Laboratorio.Pages;

public class Vista_validazioneModel : PageModel
{
    [BindProperty(SupportsGet = true)]
    [System.ComponentModel.DataAnnotations.Range(1, 10)]
    public int Valore { get; set; }
}
```

```html
@page "/validazione"
@model Laboratorio.Pages.Vista_validazioneModel
<h1>Controllare la validità del modello</h1>
<output>@(Model.ModelState.IsValid ? "Valido" : "Fuori intervallo")</output>
```

```uscita
Fuori intervallo
```

## Filtrare i nomi dal modello {#cerca}
sintassi: OnGet(string? q)
cosa: Applica una ricerca senza distinzione tra maiuscole e minuscole e mostra i nomi corrispondenti.
cerca: razor pages cshtml aspnet filtrare query ricerca elenco
livello: base

Apri `/cerca?q=AN` dopo aver avviato il laboratorio Razor. Il file `Vista_cerca.cshtml.cs` contiene la logica di questa richiesta.

```csharp prepara
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
namespace Laboratorio.Pages;

public class Vista_cercaModel : PageModel
{
    public string[] Risultati { get; private set; } = [];
    public void OnGet(string? q)
    {
        string[] tutti = ["Anna", "Leo", "Gianni"];
        Risultati = tutti.Where(n => n.Contains(q ?? "",
            StringComparison.OrdinalIgnoreCase)).ToArray();
    }
}
```

```html
@page "/cerca"
@model Laboratorio.Pages.Vista_cercaModel
<h1>Filtrare i nomi dal modello</h1>
<output>@string.Join(", ", Model.Risultati)</output>
```

```uscita
Anna, Gianni
```
