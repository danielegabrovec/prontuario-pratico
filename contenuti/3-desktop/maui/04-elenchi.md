---
argomento: elenchi
titolo: Elenchi e dati
intro: Cerca, aggiungi e riordina dati sintetici senza usare servizi esterni.
---

## Filtrare i nomi mentre si digita {#filtro-live}
sintassi: Campo.TextChanged += gestore
cosa: Filtra i nomi a ogni modifica, confrontando le lettere senza distinguere maiuscole e minuscole.
cerca: maui filtro ricerca live elenco oninput TextChanged
livello: medio
concetto: gui.filtro-elenco
prova: esegui

Digita an, poi zz e cancella tutto. Il filtro riparte sempre dalla sequenza completa.

```xml prepara
<VerticalStackLayout Spacing="8">
  <Entry x:Name="Campo" Placeholder="Cerca" />
  <VerticalStackLayout x:Name="Elenco" />
  <Label x:Name="Esito" />
</VerticalStackLayout>
```

```csharp
string[] nomi = { "Anna", "Carlo", "Gianni" };
void Filtra(string q)
{
    Elenco.Children.Clear();
    foreach (var n in nomi.Where(x => x.Contains(q, StringComparison.OrdinalIgnoreCase)))
        Elenco.Children.Add(new Label { Text = n });
    Esito.Text = Elenco.Children.Count.ToString();
}
Campo.TextChanged += (_, e) => Filtra(e.NewTextValue ?? "");
Filtra("");
```

```uscita
2
0
3
```

## Aggiungere un nome alla raccolta {#aggiungi}
sintassi: ItemsSource · Azione.Clicked += gestore
cosa: Inserisci un nome alla volta e aggiorna il numero degli elementi presenti.
cerca: maui collectionview observablecollection lista aggiungere nuovo elemento foreach
livello: medio
concetto: gui.elenco
prova: esegui

Scrivi Ada e premi Conferma, poi fai lo stesso con Leo. Nel primo progetto la raccolta notifica le modifiche, nel secondo il componente ridisegna la lista dopo il clic.

```xml prepara
<VerticalStackLayout Spacing="8">
  <Entry x:Name="Campo" Placeholder="Nome" />
  <CollectionView x:Name="Elenco" HeightRequest="110" />
  <Button x:Name="Azione" Text="Conferma" />
  <Label x:Name="Esito" />
</VerticalStackLayout>
```

```csharp
var nomi = new ObservableCollection<string>();
Elenco.ItemsSource = nomi;
Azione.Clicked += (_, _) =>
{
    var nome = (Campo.Text ?? "").Trim();
    if (nome.Length > 0) nomi.Add(nome);
    Esito.Text = nomi.Count.ToString();
};
```

```uscita
1
2
```

## Eliminare l’ultima voce in sicurezza {#elimina}
sintassi: ItemsSource · Azione.Clicked += gestore
cosa: Rimuovi l’ultimo nome soltanto se la lista contiene almeno un elemento.
cerca: maui rimuovere ultima riga removeat lista vuota
livello: medio
concetto: gui.elenco
prova: esegui

Premi Conferma tre volte. Al terzo tentativo il messaggio spiega che la lista era già vuota.

```xml prepara
<VerticalStackLayout Spacing="8">
  <CollectionView x:Name="Elenco" HeightRequest="100" />
  <Button x:Name="Azione" Text="Conferma" />
  <Label x:Name="Esito" />
</VerticalStackLayout>
```

```csharp
var nomi = new ObservableCollection<string> { "Ada", "Leo" };
Elenco.ItemsSource = nomi;
Azione.Clicked += (_, _) =>
{
    if (nomi.Count == 0) { Esito.Text = "Già vuota"; return; }
    nomi.RemoveAt(nomi.Count - 1);
    Esito.Text = $"Rimasti: {nomi.Count}";
};
```

```uscita
Rimasti: 1
Rimasti: 0
Già vuota
```

## Aggiornare le opzioni del secondo menu {#dipendenti}
sintassi: Picker.SelectedItem · Scelta.SelectedIndexChanged += gestore
cosa: Sostituisci le opzioni disponibili quando cambia il gruppo selezionato.
cerca: maui picker select onchange menu collegati dipendenti filtri
livello: medio
concetto: gui.menu-tendina
prova: esegui

Scegli Frutta e poi Verdura. Il secondo menu cambia e la prima alternativa diventa quella corrente.

```xml prepara
<VerticalStackLayout Spacing="8">
  <Picker x:Name="Scelta" Title="Gruppo" />
  <Picker x:Name="Prodotto" Title="Prodotto" />
  <Label x:Name="Esito" />
</VerticalStackLayout>
```

```csharp
Scelta.ItemsSource = new[] { "Frutta", "Verdura" };
Scelta.SelectedIndexChanged += (_, _) =>
{
    if (Scelta.SelectedIndex < 0) return;
    Prodotto.ItemsSource = Scelta.SelectedIndex == 0
        ? new[] { "Mela", "Pera" } : new[] { "Carota", "Patata" };
    Prodotto.SelectedIndex = 0;
    Esito.Text = Prodotto.SelectedItem?.ToString();
};
```

```uscita
Mela
Carota
```

## Alternare ordine crescente e decrescente {#ordina}
sintassi: Azione.Clicked += gestore
cosa: Inverti la direzione dell’ordinamento dopo ogni pressione senza alterare la sequenza originale.
cerca: maui ordinare sort alfabetico list orderby reverse
livello: medio
concetto: gui.elenco
prova: esegui

Premi Conferma due volte. Il primo elenco è crescente e il secondo decrescente.

```xml prepara
<VerticalStackLayout Spacing="8">
  <Label Text="Alternare ordine crescente e decrescente" />
  <Button x:Name="Azione" Text="Conferma" />
  <Label x:Name="Esito" />
</VerticalStackLayout>
```

```csharp
bool crescente = true;
Azione.Clicked += (_, _) =>
{
    string[] nomi = { "Ugo", "Ada", "Leo" };
    var ordinati = crescente ? nomi.OrderBy(n => n) : nomi.OrderByDescending(n => n);
    Esito.Text = string.Join(", ", ordinati);
    crescente = !crescente;
};
```

```uscita
Ada, Leo, Ugo
Ugo, Leo, Ada
```

## Sfogliare i risultati a due a due {#pagine}
sintassi: Azione.Clicked += gestore
cosa: Estrai due nomi per volta e ricomincia dalla prima pagina dopo aver mostrato l’ultimo nome.
cerca: maui paginazione skip take pagina successiva elenco
livello: medio
concetto: gui.elenco
prova: esegui

Premi tre volte. La seconda pagina contiene una sola voce perché i nomi sono tre.

```xml prepara
<VerticalStackLayout Spacing="8">
  <Label Text="Sfogliare i risultati a due a due" />
  <Button x:Name="Azione" Text="Conferma" />
  <Label x:Name="Esito" />
</VerticalStackLayout>
```

```csharp
int inizio = 0;
Azione.Clicked += (_, _) =>
{
    string[] nomi = { "Ada", "Leo", "Ugo" };
    Esito.Text = string.Join(", ", nomi.Skip(inizio).Take(2));
    inizio = inizio + 2 >= nomi.Length ? 0 : inizio + 2;
};
```

```uscita
Ada, Leo
Ugo
Ada, Leo
```

## Rimuovere i doppioni senza perdere i nomi {#unici}
sintassi: Azione.Clicked += gestore
cosa: Considera uguali due nomi che differiscono solo per le maiuscole e mostra il numero di nomi distinti.
cerca: maui distinct ignorecase doppioni duplicati univoci
livello: medio
concetto: gui.elenco
prova: esegui

Premi Conferma. Ada e ADA corrispondono alla stessa voce nel confronto scelto.

```xml prepara
<VerticalStackLayout Spacing="8">
  <Label Text="Rimuovere i doppioni senza perdere i nomi" />
  <Button x:Name="Azione" Text="Conferma" />
  <Label x:Name="Esito" />
</VerticalStackLayout>
```

```csharp
Azione.Clicked += (_, _) =>
{
    string[] nomi = { "Ada", "Leo", "ADA" };
    int n = nomi.Distinct(StringComparer.OrdinalIgnoreCase).Count();
    Esito.Text = $"Nomi distinti: {n}";
};
```

```uscita
Nomi distinti: 2
```

## Contare le voci per categoria {#gruppi}
sintassi: Azione.Clicked += gestore
cosa: Raggruppa le etichette ripetute e visualizza il conteggio di ciascun gruppo.
cerca: maui groupby categoria conteggio raggruppare righe
livello: medio
concetto: gui.elenco
prova: esegui

Premi Conferma. L’ordinamento esplicito rende confrontabili le righe del riepilogo.

```xml prepara
<VerticalStackLayout Spacing="8">
  <Label Text="Contare le voci per categoria" />
  <Button x:Name="Azione" Text="Conferma" />
  <Label x:Name="Esito" />
</VerticalStackLayout>
```

```csharp
Azione.Clicked += (_, _) =>
{
    string[] voci = { "B", "A", "A" };
    var gruppi = voci.GroupBy(x => x).OrderBy(g => g.Key);
    Esito.Text = string.Join(", ", gruppi.Select(g => $"{g.Key}: {g.Count()}"));
};
```

```uscita
A: 2, B: 1
```

## Calcolare il totale delle righe {#totale}
sintassi: Azione.Clicked += gestore
cosa: Moltiplica quantità e prezzo per ogni riga e visualizza la somma con due decimali.
cerca: maui sum prezzo quantità carrello totale somma decimal
livello: medio
concetto: gui.elenco
prova: esegui

Premi Conferma. La cultura numerica italiana usa la virgola come separatore decimale.

```xml prepara
<VerticalStackLayout Spacing="8">
  <Label Text="Calcolare il totale delle righe" />
  <Button x:Name="Azione" Text="Conferma" />
  <Label x:Name="Esito" />
</VerticalStackLayout>
```

```csharp
Azione.Clicked += (_, _) =>
{
    var righe = new[] { (Qta: 2, Prezzo: 3.50m), (Qta: 1, Prezzo: 2.25m) };
    decimal totale = righe.Sum(r => r.Qta * r.Prezzo);
    Esito.Text = totale.ToString("F2", CultureInfo.GetCultureInfo("it-IT"));
};
```

```uscita
9,25
```

## Trovare un elemento tramite codice {#cerca-id}
sintassi: Azione.Clicked += gestore
cosa: Recupera un nome senza generare un’eccezione quando il codice non esiste.
cerca: maui dictionary chiave id codice lookup TryGetValue
livello: medio
concetto: gui.elenco
prova: esegui

Premi Conferma due volte per cercare prima il codice 7 e poi il codice 8.

```xml prepara
<VerticalStackLayout Spacing="8">
  <Label Text="Trovare un elemento tramite codice" />
  <Button x:Name="Azione" Text="Conferma" />
  <Label x:Name="Esito" />
</VerticalStackLayout>
```

```csharp
int codice = 7;
Azione.Clicked += (_, _) =>
{
    var nomi = new Dictionary<int, string> { [7] = "Ada" };
    Esito.Text = nomi.TryGetValue(codice, out var nome) ? nome : "Non trovato";
    codice++;
};
```

```uscita
Ada
Non trovato
```
