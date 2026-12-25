---
argomento: elenchi
titolo: Elenchi e dati
intro: Cerca, aggiungi e riordina dati sintetici senza usare servizi esterni.
---

## Filtrare i nomi mentre si digita {#filtro-live}
sintassi: @oninput="Filtra"
cosa: Filtra i nomi a ogni modifica, confrontando le lettere senza distinguere maiuscole e minuscole.
cerca: blazor filtro ricerca live elenco oninput TextChanged
livello: medio
concetto: gui.filtro-elenco
prova: esegui

Digita an, poi zz e cancella tutto. Il filtro riparte sempre dalla sequenza completa.

```html prepara
<label>Cerca <input id="campo" @oninput="Filtra" /></label>
<ul>@foreach (var n in visibili) { <li>@n</li> }</ul>
<output aria-live="polite">@esito</output>
```

```csharp
private string esito = "";
private readonly string[] nomi = { "Anna", "Carlo", "Gianni" };
private string[] visibili = { "Anna", "Carlo", "Gianni" };
private void Filtra(ChangeEventArgs e)
{
    var q = e.Value?.ToString() ?? "";
    visibili = nomi.Where(x => x.Contains(q, StringComparison.OrdinalIgnoreCase)).ToArray();
    esito = visibili.Length.ToString();
}
```

```uscita
2
0
3
```

## Aggiungere un nome alla raccolta {#aggiungi}
sintassi: @onclick="Conferma" · @bind
cosa: Inserisci un nome alla volta e aggiorna il numero degli elementi presenti.
cerca: blazor collectionview observablecollection lista aggiungere nuovo elemento foreach
livello: medio
concetto: gui.elenco
prova: esegui

Scrivi Ada e premi Conferma, poi fai lo stesso con Leo. Nel primo progetto la raccolta notifica le modifiche, nel secondo il componente ridisegna la lista dopo il clic.

```html prepara
<label>Nome <input id="campo" @bind="campo" /></label>
<ul>@foreach (var n in nomi) { <li>@n</li> }</ul>
<button id="azione" @onclick="Conferma">Conferma</button>
<output aria-live="polite">@esito</output>
```

```csharp
private string esito = "";
private readonly List<string> nomi = new();
private string campo = "";
private void Conferma()
{
    var nome = campo.Trim();
    if (nome.Length > 0) nomi.Add(nome);
    esito = nomi.Count.ToString();
}
```

```uscita
1
2
```

## Eliminare l’ultima voce in sicurezza {#elimina}
sintassi: @onclick="Conferma"
cosa: Rimuovi l’ultimo nome soltanto se la lista contiene almeno un elemento.
cerca: blazor rimuovere ultima riga removeat lista vuota
livello: medio
concetto: gui.elenco
prova: esegui

Premi Conferma tre volte. Al terzo tentativo il messaggio spiega che la lista era già vuota.

```html prepara
<ol>@foreach (var n in nomi) { <li>@n</li> }</ol>
<button id="azione" @onclick="Conferma">Conferma</button>
<output aria-live="polite">@esito</output>
```

```csharp
private string esito = "";
private readonly List<string> nomi = new() { "Ada", "Leo" };
private void Conferma()
{
    if (nomi.Count == 0) { esito = "Già vuota"; return; }
    nomi.RemoveAt(nomi.Count - 1);
    esito = $"Rimasti: {nomi.Count}";
}
```

```uscita
Rimasti: 1
Rimasti: 0
Già vuota
```

## Aggiornare le opzioni del secondo menu {#dipendenti}
sintassi: @onchange="Cambia"
cosa: Sostituisci le opzioni disponibili quando cambia il gruppo selezionato.
cerca: blazor picker select onchange menu collegati dipendenti filtri
livello: medio
concetto: gui.menu-tendina
prova: esegui

Scegli Frutta e poi Verdura. Il secondo menu cambia e la prima alternativa diventa quella corrente.

```html prepara
<label>Gruppo <select id="scelta" @onchange="Cambia">
  <option value="">Scegli</option><option>Frutta</option><option>Verdura</option>
</select></label>
<label>Prodotto <select @key="prodotti">@foreach (var p in prodotti) { <option>@p</option> }</select></label>
<output aria-live="polite">@esito</output>
```

```csharp
private string esito = "";
private string[] prodotti = Array.Empty<string>();
private void Cambia(ChangeEventArgs e)
{
    prodotti = e.Value?.ToString() switch
    {
        "Frutta" => new[] { "Mela", "Pera" },
        "Verdura" => new[] { "Carota", "Patata" },
        _ => Array.Empty<string>()
    };
    esito = prodotti.FirstOrDefault() ?? "";
}
```

```uscita
Mela
Carota
```

## Alternare ordine crescente e decrescente {#ordina}
sintassi: @onclick="Conferma"
cosa: Inverti la direzione dell’ordinamento dopo ogni pressione senza alterare la sequenza originale.
cerca: blazor ordinare sort alfabetico list orderby reverse
livello: medio
concetto: gui.elenco
prova: esegui

Premi Conferma due volte. Il primo elenco è crescente e il secondo decrescente.

```html prepara
<p>Alternare ordine crescente e decrescente</p>
<button id="azione" @onclick="Conferma">Conferma</button>
<output aria-live="polite">@esito</output>
```

```csharp
private string esito = "";
private bool crescente = true;
private void Conferma()
{
    string[] nomi = { "Ugo", "Ada", "Leo" };
    var ordinati = crescente ? nomi.OrderBy(n => n) : nomi.OrderByDescending(n => n);
    esito = string.Join(", ", ordinati);
    crescente = !crescente;
}
```

```uscita
Ada, Leo, Ugo
Ugo, Leo, Ada
```

## Sfogliare i risultati a due a due {#pagine}
sintassi: @onclick="Conferma"
cosa: Estrai due nomi per volta e ricomincia dalla prima pagina dopo aver mostrato l’ultimo nome.
cerca: blazor paginazione skip take pagina successiva elenco
livello: medio
concetto: gui.elenco
prova: esegui

Premi tre volte. La seconda pagina contiene una sola voce perché i nomi sono tre.

```html prepara
<p>Sfogliare i risultati a due a due</p>
<button id="azione" @onclick="Conferma">Conferma</button>
<output aria-live="polite">@esito</output>
```

```csharp
private string esito = "";
private int inizio = 0;
private void Conferma()
{
    string[] nomi = { "Ada", "Leo", "Ugo" };
    esito = string.Join(", ", nomi.Skip(inizio).Take(2));
    inizio = inizio + 2 >= nomi.Length ? 0 : inizio + 2;
}
```

```uscita
Ada, Leo
Ugo
Ada, Leo
```

## Rimuovere i doppioni senza perdere i nomi {#unici}
sintassi: @onclick="Conferma"
cosa: Considera uguali due nomi che differiscono solo per le maiuscole e mostra il numero di nomi distinti.
cerca: blazor distinct ignorecase doppioni duplicati univoci
livello: medio
concetto: gui.elenco
prova: esegui

Premi Conferma. Ada e ADA corrispondono alla stessa voce nel confronto scelto.

```html prepara
<p>Rimuovere i doppioni senza perdere i nomi</p>
<button id="azione" @onclick="Conferma">Conferma</button>
<output aria-live="polite">@esito</output>
```

```csharp
private string esito = "";
private void Conferma()
{
    string[] nomi = { "Ada", "Leo", "ADA" };
    int n = nomi.Distinct(StringComparer.OrdinalIgnoreCase).Count();
    esito = $"Nomi distinti: {n}";
}
```

```uscita
Nomi distinti: 2
```

## Contare le voci per categoria {#gruppi}
sintassi: @onclick="Conferma"
cosa: Raggruppa le etichette ripetute e visualizza il conteggio di ciascun gruppo.
cerca: blazor groupby categoria conteggio raggruppare righe
livello: medio
concetto: gui.elenco
prova: esegui

Premi Conferma. L’ordinamento esplicito rende confrontabili le righe del riepilogo.

```html prepara
<p>Contare le voci per categoria</p>
<button id="azione" @onclick="Conferma">Conferma</button>
<output aria-live="polite">@esito</output>
```

```csharp
private string esito = "";
private void Conferma()
{
    string[] voci = { "B", "A", "A" };
    var gruppi = voci.GroupBy(x => x).OrderBy(g => g.Key);
    esito = string.Join(", ", gruppi.Select(g => $"{g.Key}: {g.Count()}"));
}
```

```uscita
A: 2, B: 1
```

## Calcolare il totale delle righe {#totale}
sintassi: @onclick="Conferma"
cosa: Moltiplica quantità e prezzo per ogni riga e visualizza la somma con due decimali.
cerca: blazor sum prezzo quantità carrello totale somma decimal
livello: medio
concetto: gui.elenco
prova: esegui

Premi Conferma. La cultura numerica italiana usa la virgola come separatore decimale.

```html prepara
<p>Calcolare il totale delle righe</p>
<button id="azione" @onclick="Conferma">Conferma</button>
<output aria-live="polite">@esito</output>
```

```csharp
private string esito = "";
private void Conferma()
{
    var righe = new[] { (Qta: 2, Prezzo: 3.50m), (Qta: 1, Prezzo: 2.25m) };
    decimal totale = righe.Sum(r => r.Qta * r.Prezzo);
    esito = totale.ToString("F2", CultureInfo.GetCultureInfo("it-IT"));
}
```

```uscita
9,25
```

## Trovare un elemento tramite codice {#cerca-id}
sintassi: @onclick="Conferma"
cosa: Recupera un nome senza generare un’eccezione quando il codice non esiste.
cerca: blazor dictionary chiave id codice lookup TryGetValue
livello: medio
concetto: gui.elenco
prova: esegui

Premi Conferma due volte per cercare prima il codice 7 e poi il codice 8.

```html prepara
<p>Trovare un elemento tramite codice</p>
<button id="azione" @onclick="Conferma">Conferma</button>
<output aria-live="polite">@esito</output>
```

```csharp
private string esito = "";
private int codice = 7;
private void Conferma()
{
    var nomi = new Dictionary<int, string> { [7] = "Ada" };
    esito = nomi.TryGetValue(codice, out var nome) ? nome : "Non trovato";
    codice++;
}
```

```uscita
Ada
Non trovato
```
