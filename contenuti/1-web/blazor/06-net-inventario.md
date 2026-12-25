---
argomento: net-inventario
titolo: Magazzino · Filtri con Blazor Server
intro: Segui le righe del progetto scaricabile e confronta i risultati sul campione comune di tre prodotti.
---

## Attivare il componente interattivo {#net-pagina}
sintassi: InteractiveServer
cosa: La pagina attiva solo la ricerca interattiva.
cerca: blazor magazzino pagina InteractiveServer inventario
livello: medio
prova: compila

Lo script è risolto mediante il registro delle risorse statiche.

```html
<body>
<main>
    <nav aria-label="Tecnologia"><a href="/">Razor Pages</a><a aria-current="page" href="/blazor">Blazor</a></nav>
    <p class="sopra">Inventario · Blazor Server</p>
    <h1>Magazzino</h1>
    <Ricerca @rendermode="RenderMode.InteractiveServer" />
</main>
<script src="@Assets["_framework/blazor.web.js"]"></script>
</body>
```

## Intercettare Invio nel filtro {#net-filtro}
sintassi: @onsubmit
cosa: L’evento di invio chiama Cerca e impedisce la navigazione classica.
cerca: blazor magazzino filtro onsubmit inventario
livello: medio
prova: compila

Il pulsante rimane disabilitato durante la lettura.

```html
@using Microsoft.AspNetCore.Components.Web
<form @onsubmit="Cerca" @onsubmit:preventDefault>
    <label>Nome prodotto<input @bind="filtro" @bind:event="oninput" placeholder="Es. Penna" /></label>
    <label><input type="checkbox" @bind="disponibili" /> Solo disponibili</label>
    <button type="submit" disabled="@(!pronto || attesa)">Cerca</button>
    <button class="link" type="button" disabled="@(!pronto || attesa)" @onclick="Azzera">Azzera</button>
</form>
```

## Abilitare i comandi dopo il rendering {#net-stato}
sintassi: OnAfterRender
cosa: Carica la prima lista durante l’inizializzazione.
cerca: blazor magazzino stato OnAfterRender inventario
livello: medio
prova: compila

I comandi diventano attivi appena la vista è interattiva.

```csharp
protected override Task OnInitializedAsync() => Cerca();
protected override void OnAfterRender(bool primo)
{
    if (primo) { pronto = true; StateHasChanged(); }
}
```

## Leggere con un contesto per operazione {#net-lettura}
sintassi: CreateDbContextAsync
cosa: Evita sovrapposizioni e crea il contesto dal servizio iniettato.
cerca: blazor magazzino lettura CreateDbContextAsync inventario
livello: medio
prova: compila

Il blocco finally sblocca il modulo anche dopo un errore.

```csharp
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
```

## Annullare il lavoro all’uscita {#net-annulla}
sintassi: Dispose
cosa: Il componente annulla le letture quando viene rimosso.
cerca: blazor magazzino annulla Dispose inventario
livello: medio
prova: compila

Il token è lo stesso passato alla query asincrona.

```csharp
public void Dispose()
{
    arresto.Cancel();
    arresto.Dispose();
}
```

## Mantenere la chiave delle righe {#net-tabella}
sintassi: @key
cosa: Associa una chiave stabile alla riga.
cerca: blazor magazzino tabella key inventario
livello: medio
prova: compila

Il nome del prodotto è l’intestazione della riga anche per il lettore di schermo.

```html
<table>
    <caption>Prodotti selezionati</caption>
    <thead><tr><th>Nome</th><th>Pezzi</th><th>Prezzo</th></tr></thead>
    <tbody>
    @foreach (var p in Righe)
    {
        <tr @key="p.Id">
            <th scope="row">@p.Nome</th>
            <td>@p.Pezzi</td>
            <td>@((p.Centesimi / 100m).ToString("F2", System.Globalization.CultureInfo.GetCultureInfo("it-IT"))) €</td>
        </tr>
    }
    </tbody>
</table>
```

## Aggiornare il totale accessibile {#net-totale}
sintassi: aria-live
cosa: Riusa il calcolo del dominio nelle due viste.
cerca: blazor magazzino totale aria live inventario
livello: medio
prova: compila

Una regione dinamica annuncia la variazione quando la ricerca cambia.

```html
@{
    var t = Riepilogo.Calcola(Righe);
}
<section aria-live="polite">
    <div class="dati">
        <p>Articoli <strong>@t.Articoli</strong></p>
        <p>Pezzi <strong>@t.Pezzi</strong></p>
        <p>Valore <strong>@t.Valore</strong></p>
    </div>
    @if (Righe.Count == 0)
    {
        <p>Nessun prodotto trovato.</p>
    }
```
