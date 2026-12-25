---
argomento: elenchi
titolo: Elenchi e dati
intro: Collega una raccolta, scegli una voce e aggiorna la vista senza perdere il dato originale.
---

## ComboBox · preselezionare un valore {#menu}
sintassi: Scelta.ItemsSource e SelectedIndex
cosa: Imposta tre alternative ed evidenzia quella centrale. Il valore selezionato è l’oggetto originale.
cerca: wpf ComboBox menu tendina drop down preselezione scelta
livello: medio
concetto: gui.menu-tendina
prova: esegui

Assegna prima ItemsSource. Se cambi la raccolta in seguito, verifica che la selezione sia ancora valida.

```xml prepara
<ComboBox x:Name="Scelta" Margin="12" />
```

```csharp
Scelta.ItemsSource = new[] { "PDF", "CSV", "JSON" };
Scelta.SelectedIndex = 1;
Console.WriteLine(Scelta.SelectedItem);
```

```uscita
CSV
```

## Mostrare i nomi in un elenco {#elenco}
sintassi: Elenco.ItemsSource = nomi
cosa: Visualizza una sequenza di stringhe con ListBox e controlla quante righe sono state create.
cerca: wpf ListBox lista mostrare nomi ItemsSource
livello: medio
concetto: gui.elenco
prova: esegui

Un array è sufficiente quando i dati non cambiano. Per aggiunte e rimozioni successive usa una raccolta osservabile.

```xml prepara
<ListBox x:Name="Elenco" />
```

```csharp
string[] nomi = { "Ada", "Bruno", "Carla" };
Elenco.ItemsSource = nomi;
Console.WriteLine(Elenco.Items.Count);
```

```uscita
3
```

## Gestire una selezione vuota {#nessuna}
sintassi: Elenco.SelectedIndex = -1
cosa: Annulla la scelta corrente e fornisce un testo alternativo quando SelectedItem è null.
cerca: wpf ListBox selezione vuota deselezionare nessuna riga
livello: medio
concetto: gui.elenco
prova: esegui

Evita di usare l’indice -1 per leggere un array. Prima verifica che sia effettivamente selezionata una riga.

```xml prepara
<ListBox x:Name="Elenco" />
```

```csharp
Elenco.ItemsSource = new[] { "Ada", "Bruno" };
Elenco.SelectedIndex = 0;
Elenco.SelectedIndex = -1;
Console.WriteLine(Elenco.SelectedItem as string ?? "Nessuna scelta");
```

```uscita
Nessuna scelta
```

## Aggiungere una riga senza ricreare la lista {#osservabile}
sintassi: ObservableCollection<string>.Add(valore)
cosa: Associa una raccolta osservabile e inserisce un nuovo contatto dopo il collegamento.
cerca: wpf ObservableCollection aggiornare lista dinamica inserire record
livello: medio
concetto: gui.elenco
prova: esegui

Serve System.Collections.ObjectModel. La raccolta segnala l’inserimento, mentre le modifiche a proprietà di oggetti esistenti richiedono notifiche proprie.

```xml prepara
<ListBox x:Name="Contatti" />
```

```csharp
var dati = new ObservableCollection<string> { "Ada" };
Contatti.ItemsSource = dati;
dati.Add("Nora");
Console.WriteLine(Contatti.Items.Count);
```

```uscita
2
```

## Eliminare la riga selezionata {#rimuovi}
sintassi: dati.RemoveAt(indice)
cosa: Rimuove la riga corrispondente all’indice scelto da una raccolta senza ordinamenti intermedi.
cerca: wpf ListBox cancellare riga selezionata duplicati
livello: medio
concetto: gui.elenco
prova: esegui

L’esempio vale quando lista e dati hanno lo stesso ordine. Con viste filtrate o ordinate identifica il record con una chiave stabile.

```xml prepara
<ListBox x:Name="Contatti" />
```

```csharp
var dati = new ObservableCollection<string> { "Ada", "Leo", "Ada" };
Contatti.ItemsSource = dati;
Contatti.SelectedIndex = 2;
int indice = Contatti.SelectedIndex;
if (indice >= 0) dati.RemoveAt(indice);
Console.WriteLine(string.Join(", ", dati));
```

```uscita
Ada, Leo
```

## Filtrare i nomi ignorando maiuscole {#filtro}
sintassi: Where(x => x.Contains(testo, confronto))
cosa: Mostra le sole righe che contengono il testo richiesto, senza modificare la sequenza di partenza.
cerca: wpf ListBox LINQ filtrare nomi cerca maiuscole minuscole
livello: medio
concetto: gui.filtro-elenco
prova: esegui

Prova a cancellare la parola nel campo Ricerca della vista e riesegui. La ricerca vuota include tutte le voci.

```xml prepara
<StackPanel>
  <TextBox x:Name="Ricerca" Text="AN" />
  <ListBox x:Name="Elenco" />
</StackPanel>
```

```csharp
var tutte = new[] { "Anna", "Luca", "Gianni" };
string q = (Ricerca.Text ?? "").Trim();
var visibili = tutte.Where(n => n.Contains(q,
    StringComparison.OrdinalIgnoreCase)).ToArray();
Elenco.ItemsSource = visibili;
Console.WriteLine(string.Join(", ", visibili));
```

```uscita
Anna, Gianni
```

## Ordinare le righe per cognome {#ordina}
sintassi: OrderBy(c => c.Cognome)
cosa: Ordina i record per cognome e poi per nome. La proiezione finale costruisce l’etichetta di ciascuna riga.
cerca: wpf LINQ ordinare elenco cognome ordine alfabetico
livello: medio
concetto: gui.elenco
prova: esegui

Il secondo criterio rende prevedibile la posizione di due persone con lo stesso cognome. Per un archivio reale conserva anche l’identificatore.

```xml prepara
<ListBox x:Name="Elenco" />
```

```csharp
var righe = new[] { (Nome: "Ida", Cognome: "Zeta"), (Nome: "Ada", Cognome: "Alba") };
var testi = righe.OrderBy(x => x.Cognome).ThenBy(x => x.Nome)
    .Select(x => $"{x.Cognome} {x.Nome}").ToArray();
Elenco.ItemsSource = testi;
Console.WriteLine(testi[0]);
```

```uscita
Alba Ada
```

## Collegare una proprietà al testo {#binding}
sintassi: Text="{Binding Nome}"
cosa: La vista legge la proprietà Nome del contesto dati. La logica imposta soltanto il record da mostrare.
cerca: wpf DataContext binding dati proprietà visualizzare etichetta
livello: medio
concetto: gui.etichetta
prova: esegui

La vista viene costruita prima di aprire la finestra. Per leggere subito il valore nella prova, lascia che il dispatcher elabori i collegamenti in attesa.

```xml prepara
<TextBlock x:Name="Etichetta" Text="{Binding Nome}" />
```

```csharp
DataContext = new { Nome = "Giulia" };
Dispatcher.Invoke(() => { }, System.Windows.Threading.DispatcherPriority.ContextIdle);
Console.WriteLine(Etichetta.Text);
```

```uscita
Giulia
```

## Sostituire il record visualizzato {#cambio-contesto}
sintassi: DataContext = nuovoRecord
cosa: Cambia l’intero oggetto associato alla vista. Il collegamento già presente legge il nuovo valore.
cerca: wpf DataContext sostituire record aggiornamento binding
livello: medio
concetto: gui.etichetta
prova: esegui

La sostituzione del record non equivale alla modifica di una sua proprietà. In quest’ultimo caso normalmente serve INotifyPropertyChanged.

```xml prepara
<TextBlock x:Name="Etichetta" Text="{Binding Nome}" />
```

```csharp
DataContext = new { Nome = "Sara" };
Dispatcher.Invoke(() => { }, System.Windows.Threading.DispatcherPriority.ContextIdle);
Console.WriteLine(Etichetta.Text);
DataContext = new { Nome = "Lina" };
Dispatcher.Invoke(() => { }, System.Windows.Threading.DispatcherPriority.ContextIdle);
Console.WriteLine(Etichetta.Text);
```

```uscita
Sara
Lina
```
