---
argomento: controlli
titolo: Campi e selezioni
intro: Leggi testo e selezioni, collega gli eventi e verifica i valori assenti.
---

## Salutare con nome e cognome {#saluto}
sintassi: Entry.Text · Azione.Clicked += gestore
cosa: Leggi due campi al clic, elimina gli spazi esterni e mostra un messaggio se manca un dato.
cerca: maui saluto nome cognome spazi obbligatorio
livello: base
concetto: gui.modulo
prova: esegui

Premi Conferma, cancella il cognome e premi di nuovo. La stringa di soli spazi va trattata come un campo vuoto.

```xml prepara
<VerticalStackLayout Spacing="8">
  <Entry x:Name="Nome" Text=" Ada " Placeholder="Nome" />
  <Entry x:Name="Cognome" Text="Rossi" Placeholder="Cognome" />
  <Button x:Name="Azione" Text="Conferma" />
  <Label x:Name="Esito" />
</VerticalStackLayout>
```

```csharp
Azione.Clicked += (_, _) =>
{
    string nome = (Nome.Text ?? "").Trim();
    string cognome = (Cognome.Text ?? "").Trim();
    Esito.Text = nome.Length == 0 || cognome.Length == 0
        ? "Completa i campi" : $"Ciao {nome} {cognome}";
};
```

```uscita
Ciao Ada Rossi
Completa i campi
```

## Togliere gli spazi esterni {#testo}
sintassi: Entry.Text · Azione.Clicked += gestore
cosa: Rimuovi gli spazi iniziali e finali mantenendo quello tra le due parole.
cerca: maui entry input textbox trim spazi testo
livello: base
concetto: gui.campo-testo
prova: esegui

Premi Conferma e confronta i caratteri racchiusi tra le parentesi quadre con il valore iniziale.

```xml prepara
<VerticalStackLayout Spacing="8">
  <Entry x:Name="Campo" Text="  Ada Maria  " />
  <Button x:Name="Azione" Text="Conferma" />
  <Label x:Name="Esito" />
</VerticalStackLayout>
```

```csharp
Azione.Clicked += (_, _) =>
    Esito.Text = $"[{(Campo.Text ?? "").Trim()}]";
```

```uscita
[Ada Maria]
```

## Contare i caratteri mentre si scrive {#lunghezza}
sintassi: Campo.TextChanged += gestore
cosa: Aggiorna il conteggio a ogni modifica, anche quando il campo torna vuoto.
cerca: maui oninput textchanged lunghezza caratteri contatore
livello: base
concetto: gui.campo-testo
prova: esegui

Scrivi Ada e poi cancella tutto. Length conta unità UTF-16, quindi alcuni simboli occupano più di una posizione.

```xml prepara
<VerticalStackLayout Spacing="8">
  <Entry x:Name="Campo" Placeholder="Nome" />
  <Label x:Name="Esito" />
</VerticalStackLayout>
```

```csharp
Campo.TextChanged += (_, e) =>
    Esito.Text = (e.NewTextValue?.Length ?? 0).ToString();
```

```uscita
3
0
```

## Contare le righe di una nota {#multiriga}
sintassi: Editor.Text · Azione.Clicked += gestore
cosa: Uniforma i separatori di riga e conta le righe presenti nella nota.
cerca: maui editor textarea newline testo multiriga a capo
livello: base
concetto: gui.area-testo
prova: esegui

Premi Conferma per contare le due righe, poi svuota il campo. La nota vuota vale zero, un a capo finale aggiunge una riga vuota.

```xml prepara
<VerticalStackLayout Spacing="8">
  <Editor x:Name="Campo" HeightRequest="100" />
  <Button x:Name="Azione" Text="Conferma" />
  <Label x:Name="Esito" />
</VerticalStackLayout>
```

```csharp
Campo.Text = "Prima\nSeconda";
Azione.Clicked += (_, _) =>
{
    string t = (Campo.Text ?? "").ReplaceLineEndings("\n");
    Esito.Text = (t.Length == 0 ? 0 : t.Split('\n').Length).ToString();
};
```

```uscita
2
0
```

## Mostrare i caratteri ancora disponibili {#limite}
sintassi: Entry.Text · Campo.TextChanged += gestore
cosa: Leggi il limite di sei caratteri e sottrai la lunghezza del testo inserito.
cerca: maui maxlength limite caratteri residui campo input
livello: base
concetto: gui.campo-testo
prova: esegui

Scrivi AB12 e poi AB1234. Il limite dell’interfaccia va accompagnato da una verifica del dato al salvataggio.

```xml prepara
<VerticalStackLayout Spacing="8">
  <Entry x:Name="Campo" MaxLength="6" Placeholder="Codice" />
  <Label x:Name="Esito" />
</VerticalStackLayout>
```

```csharp
Campo.TextChanged += (_, e) =>
{
    int usati = e.NewTextValue?.Length ?? 0;
    Esito.Text = Math.Max(0, Campo.MaxLength - usati).ToString();
};
```

```uscita
2
0
```

## Leggere una casella di spunta {#spunta}
sintassi: CheckBox.IsChecked · Azione.Clicked += gestore
cosa: Mostra lo stato di una casella al momento della conferma.
cerca: maui checkbox ischecked checkedchanged casella selezione
livello: base
concetto: gui.casella-spunta
prova: esegui

Premi Conferma con la casella vuota. Selezionala e ripeti per ottenere lo stato opposto.

```xml prepara
<VerticalStackLayout Spacing="8">
  <Label Text="Promemoria" />
  <CheckBox x:Name="Spunta" />
  <Button x:Name="Azione" Text="Conferma" />
  <Label x:Name="Esito" />
</VerticalStackLayout>
```

```csharp
Azione.Clicked += (_, _) =>
    Esito.Text = Spunta.IsChecked ? "Attivo" : "Inattivo";
```

```uscita
Inattivo
Attivo
```

## Attivare le notifiche locali {#interruttore}
sintassi: Switch.IsToggled · Attivo.Toggled += gestore
cosa: Aggiorna un messaggio quando cambia il selettore, senza richiedere un clic di conferma.
cerca: maui switch toggled checkbox evento notifiche stato
livello: base
concetto: gui.casella-spunta
prova: esegui

Attiva e disattiva il controllo. L’esempio mostra una preferenza in memoria, senza inviare notifiche al sistema operativo.

```xml prepara
<VerticalStackLayout Spacing="8">
  <Label Text="Notifiche" />
  <Switch x:Name="Attivo" />
  <Label x:Name="Esito" />
</VerticalStackLayout>
```

```csharp
Attivo.Toggled += (_, e) =>
    Esito.Text = e.Value ? "Notifiche sì" : "Notifiche no";
```

```uscita
Notifiche sì
Notifiche no
```

## Scegliere un valore nel menu {#menu}
sintassi: Picker.SelectedItem · Azione.Clicked += gestore
cosa: Collega tre formati e restituisci il valore selezionato.
cerca: maui picker select menu tendina combobox selectedindex
livello: base
concetto: gui.menu-tendina
prova: esegui

Premi Conferma senza scegliere un formato. Poi scegli CSV e ripeti. Prima della selezione il controllo mostra il titolo e SelectedItem vale null.

```xml prepara
<VerticalStackLayout Spacing="8">
  <Picker x:Name="Scelta" Title="Formato" />
  <Button x:Name="Azione" Text="Conferma" />
  <Label x:Name="Esito" />
</VerticalStackLayout>
```

```csharp
Scelta.ItemsSource = new[] { "PDF", "CSV", "JSON" };
Azione.Clicked += (_, _) =>
    Esito.Text = Scelta.SelectedItem as string ?? "Scegli un formato";
```

```uscita
Scegli un formato
CSV
```

## Leggere una posizione del cursore {#cursore}
sintassi: Slider.Value · Azione.Clicked += gestore
cosa: Usa una scala da zero a cento e visualizza il valore scelto in percentuale.
cerca: maui slider range valore percentuale cursore
livello: base
concetto: gui.cursore
prova: esegui

Premi Conferma per il valore iniziale, sposta il cursore e ripeti. L’arrotondamento riguarda soltanto la scritta.

```xml prepara
<VerticalStackLayout Spacing="8">
  <Slider x:Name="Scala" Minimum="0" Maximum="100" Value="75" />
  <Button x:Name="Azione" Text="Conferma" />
  <Label x:Name="Esito" />
</VerticalStackLayout>
```

```csharp
Azione.Clicked += (_, _) =>
    Esito.Text = $"{Scala.Value:0}%";
```

```uscita
75%
25%
```
