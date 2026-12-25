---
argomento: eventi
titolo: Eventi e validazione
intro: Prova il clic, la gestione degli errori e il ripristino dello stato su dati sintetici.
---

## Salutare con nome e cognome {#saluto}
sintassi: Conferma.Click += gestore
cosa: Legge due campi al clic, elimina gli spazi esterni e mostra il saluto solo se entrambi i valori sono presenti.
cerca: avalonia salutare nome cognome modulo input TextBox clic
livello: medio
concetto: gui.modulo
prova: esegui

Premi Conferma con il testo iniziale e poi lascia vuoto il cognome. Il secondo clic deve mostrare «Completa i campi».

```xml prepara
<StackPanel Margin="16">
  <TextBox x:Name="Nome" Text=" Ada " />
  <TextBox x:Name="Cognome" Text="Rossi" />
  <Button x:Name="Conferma" Content="Conferma" />
  <TextBlock x:Name="Messaggio" />
</StackPanel>
```

```csharp
Conferma.Click += (_, _) =>
{
    string nome = (Nome.Text ?? "").Trim();
    string cognome = (Cognome.Text ?? "").Trim();
    Messaggio.Text = nome.Length == 0 || cognome.Length == 0
        ? "Completa i campi" : $"Ciao {nome} {cognome}";
    Console.WriteLine(Messaggio.Text);
};
```

```uscita
Ciao Ada Rossi
Completa i campi
```

## Validare una quantità positiva {#intero}
sintassi: int.TryParse(Campo.Text, out int n)
cosa: Distingue un intero positivo da testo, valori negativi e zero senza sollevare eccezioni.
cerca: avalonia validazione numero intero positivo controllo errore quantità
livello: medio
concetto: gui.validazione-campo
prova: esegui

Premi Verifica con 12, poi con 0 e infine con un testo non numerico. Solo il primo valore è accettato.

```xml prepara
<StackPanel>
  <TextBox x:Name="Campo" Text="12" />
  <Button x:Name="Verifica" Content="Verifica" />
  <TextBlock x:Name="Esito" />
</StackPanel>
```

```csharp
Verifica.Click += (_, _) =>
{
    bool valido = int.TryParse(Campo.Text, out int n) && n > 0;
    Esito.Text = valido ? $"Quantità: {n}" : "Inserisci un intero positivo";
    Console.WriteLine(Esito.Text);
};
```

```uscita
Quantità: 12
Inserisci un intero positivo
Inserisci un intero positivo
```

## Contare i clic sul pulsante {#contatore}
sintassi: Conteggio.Click += gestore
cosa: Mantiene il totale in una variabile catturata dal gestore. Aggiorna il contenuto dopo ogni pressione.
cerca: avalonia Button contare clic evento pulsante incremento
livello: medio
concetto: gui.clic
prova: esegui

Premi due volte. Se inizializzi il contatore dentro il gestore, il valore torna a zero a ogni clic.

```xml prepara
<Button x:Name="Conteggio" Content="Premi" />
```

```csharp
int totale = 0;
Conteggio.Click += (_, _) =>
{
    totale++;
    Conteggio.Content = $"Totale {totale}";
    Console.WriteLine(Conteggio.Content);
};
```

```uscita
Totale 1
Totale 2
```

## Scollegare il gestore dopo il primo clic {#una-volta}
sintassi: Avvia.Click -= Esegui
cosa: Registra un metodo locale e lo scollega alla prima esecuzione per evitare una seconda azione.
cerca: avalonia rimuovere evento scollegare gestore click pulsante singolo
livello: medio
concetto: gui.clic
prova: esegui

Premi due volte. La scritta cambia e la console riceve una sola riga perché viene rimosso lo stesso gestore registrato.

```xml prepara
<Button x:Name="Avvia" Content="Avvia" />
```

```csharp
void Esegui(object? mittente, RoutedEventArgs evento)
{
    Avvia.Click -= Esegui;
    Avvia.Content = "Completato";
    Console.WriteLine(Avvia.Content);
}
Avvia.Click += Esegui;
```

```uscita
Completato
```

## Svuotare il modulo e la selezione {#svuota}
sintassi: Campo.Clear()
cosa: Riporta un campo, una casella e un menu allo stato iniziale con un singolo comando.
cerca: avalonia azzerare modulo pulire form resettare campi
livello: medio
concetto: gui.modulo
prova: esegui

Premi Azzera. La lunghezza deve diventare zero, la spunta deve scomparire e il menu deve perdere la selezione.

```xml prepara
<StackPanel>
  <TextBox x:Name="Campo" Text="Ada" />
  <CheckBox x:Name="Attivo" Content="Attivo" IsChecked="True" />
  <ComboBox x:Name="Tipo" />
  <Button x:Name="Azzera" Content="Azzera" />
</StackPanel>
```

```csharp
Tipo.ItemsSource = new[] { "Cliente", "Fornitore" };
Tipo.SelectedIndex = 0;
Azzera.Click += (_, _) =>
{
    Campo.Clear();
    Attivo.IsChecked = false;
    Tipo.SelectedIndex = -1;
    Console.WriteLine($"{Campo.Text?.Length ?? 0} {Attivo.IsChecked} {Tipo.SelectedIndex}");
};
```

```uscita
0 False -1
```

## Cercare mentre si digita {#filtro-live}
sintassi: Ricerca.TextChanged += gestore
cosa: Ricalcola le righe visibili quando cambia il testo e ripristina la lista completa quando il campo torna vuoto.
cerca: avalonia ricerca live filtrare elenco mentre scrivo TextChanged
livello: medio
concetto: gui.filtro-elenco
prova: esegui

Digita prima an, poi zz e infine cancella tutto. Il filtro lavora sempre sui dati originali per poter recuperare anche i nomi già esclusi.

```xml prepara
<StackPanel Margin="12">
  <TextBox x:Name="Ricerca" />
  <ListBox x:Name="Elenco" />
</StackPanel>
```

```csharp
var nomi = new[] { "Anna", "Carlo", "Gianni" };
Elenco.ItemsSource = nomi;
Ricerca.TextChanged += (_, _) =>
{
    string q = (Ricerca.Text ?? "").Trim();
    Elenco.ItemsSource = nomi.Where(x =>
        x.Contains(q, StringComparison.OrdinalIgnoreCase)).ToArray();
};
```

```uscita
2
0
3
```

## Richiedere conferma prima di proseguire {#conferma}
sintassi: Spunta.IsChecked == true
cosa: Verifica lo stato corrente della casella nel momento in cui si preme il comando.
cerca: avalonia conferma richiesta controllare spunta comando
livello: medio
concetto: gui.conferma
prova: esegui

Premi Prosegui senza spuntare, poi seleziona la casella e premi di nuovo. Il valore null viene trattato come mancata conferma.

```xml prepara
<StackPanel>
  <CheckBox x:Name="Spunta" Content="Ho letto il riepilogo" />
  <Button x:Name="Prosegui" Content="Prosegui" />
  <TextBlock x:Name="Esito" />
</StackPanel>
```

```csharp
Prosegui.Click += (_, _) =>
{
    Esito.Text = Spunta.IsChecked == true ? "Confermato" : "Conferma richiesta";
    Console.WriteLine(Esito.Text);
};
```

```uscita
Conferma richiesta
Confermato
```
