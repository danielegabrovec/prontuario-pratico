---
argomento: aspetto
titolo: Stili, tastiera e accessibilità
intro: Rendi riconoscibili i comandi e distingui contenuto, aspetto e comportamento.
---

## Dare un nome a un pulsante con icona {#accessibile}
sintassi: AutomationProperties.Name
cosa: Assegna un nome descrittivo al comando che mostra solo il segno più.
cerca: avalonia accessibilità AutomationProperties lettore schermo pulsante nome
livello: medio
concetto: gui.pulsante
prova: esegui

Il nome accessibile descrive l’azione. Controlla poi con il lettore di schermo che il comando abbia anche il ruolo corretto.

```xml prepara
<Button x:Name="Aggiungi" Content="+" AutomationProperties.Name="Aggiungi contatto" />
```

```csharp
Console.WriteLine(Avalonia.Automation.AutomationProperties.GetName(Aggiungi));
```

```uscita
Aggiungi contatto
```

## Impostare il pulsante predefinito {#predefinito}
sintassi: IsDefault="True"
cosa: Indica il comando da attivare con Invio quando il controllo attivo non consuma il tasto.
cerca: avalonia pulsante conferma invio enter tastiera default
livello: medio
concetto: gui.pulsante
prova: esegui

La prova legge la configurazione dei due comandi. Nella finestra premi Invio con il cursore nel campo per verificare anche la tastiera.

```xml prepara
<StackPanel>
  <TextBox />
  <Button x:Name="Salva" Content="Salva" IsDefault="True" />
  <Button x:Name="Altro" Content="Altro" />
</StackPanel>
```

```csharp
Console.WriteLine($"Salva={Salva.IsDefault} Altro={Altro.IsDefault}");
Salva.Click += (_, _) => Title = "Salvato";
```

```uscita
Salva=True Altro=False
```

## Proteggere il testo dalla digitazione {#sola-lettura}
sintassi: IsReadOnly="True"
cosa: Permette di leggere e selezionare un testo senza modificarlo con la tastiera. Il codice può comunque aggiornarlo.
cerca: avalonia TextBox readonly sola lettura impedire scrittura
livello: medio
concetto: gui.campo-testo
prova: esegui

Nel laboratorio prova a copiare il codice mostrato. La sola lettura limita le modifiche della vista, non autorizza o protegge i dati sottostanti.

```xml prepara
<TextBox x:Name="Riferimento" Text="X1" IsReadOnly="True" />
```

```csharp
Riferimento.Text = "X2";
Console.WriteLine($"{Riferimento.Text} {Riferimento.IsReadOnly}");
```

```uscita
X2 True
```

## Aggiungere un suggerimento contestuale {#suggerimento}
sintassi: ToolTip.Tip="Apri la rubrica"
cosa: Mostra un chiarimento quando il puntatore si ferma sul comando.
cerca: avalonia ToolTip aiuto suggerimento descrizione puntatore mouse
livello: medio
concetto: gui.pulsante
prova: esegui

La prova legge il messaggio assegnato. Mantieni sul pulsante un’etichetta significativa per chi usa tastiera o schermo tattile.

```xml prepara
<Button x:Name="Apri" Content="Rubrica" ToolTip.Tip="Apri la rubrica" />
```

```csharp
Console.WriteLine(ToolTip.GetTip(Apri));
```

```uscita
Apri la rubrica
```

## Nascondere un controllo e liberare spazio {#visibilita}
sintassi: IsVisible = false
cosa: Nasconde il messaggio di errore quando il campo torna valido.
cerca: avalonia visibilità nascondere controllo spazio collassare
livello: medio
concetto: gui.validazione-campo
prova: esegui

IsVisible è un booleano. Per nascondere il contenuto mantenendo lo spazio occorre gestire anche interazione e opacità.

```xml prepara
<StackPanel>
  <TextBlock x:Name="Errore" Text="Campo obbligatorio" />
  <TextBox Text="Ada" />
</StackPanel>
```

```csharp
Errore.IsVisible = false;
Console.WriteLine(Errore.IsVisible);
```

```uscita
False
```

## Riutilizzare una dimensione dalla vista {#risorsa}
sintassi: {StaticResource DimensioneTitolo}
cosa: Definisce un numero in un dizionario di risorse e lo usa per impostare la dimensione del titolo.
cerca: avalonia StaticResource risorse dizionario font dimensione testo
livello: medio
concetto: gui.stile
prova: esegui

In AXAML puoi scrivere un valore numerico con x:Double. Il riferimento StaticResource viene risolto durante la costruzione della vista.

```xml prepara
<StackPanel>
  <StackPanel.Resources>
    <x:Double x:Key="DimensioneTitolo">22</x:Double>
  </StackPanel.Resources>
  <TextBlock x:Name="Titolo" Text="Contatti" FontSize="{StaticResource DimensioneTitolo}" />
</StackPanel>
```

```csharp
Console.WriteLine(Titolo.FontSize);
```

```uscita
22
```

## Applicare uno stile a un pulsante {#stile}
sintassi: Style Selector="Button.primario"
cosa: Definisce una dimensione minima per l’azione principale senza ripetere il valore su ogni controllo.
cerca: avalonia stili pulsante stile pulsanti selettore larghezza minima
livello: medio
concetto: gui.stile
prova: esegui

Assegna la classe primario ai pulsanti da evidenziare. Il selettore richiede sia il tipo sia la classe.

```xml prepara
<StackPanel>
  <StackPanel.Styles>
    <Style Selector="Button.primario">
      <Setter Property="MinWidth" Value="140" />
    </Style>
  </StackPanel.Styles>
  <Button x:Name="Salva" Classes="primario" Content="Salva" />
</StackPanel>
```

```csharp
Salva.ApplyStyling();
Console.WriteLine(Salva.MinWidth);
```

```uscita
140
```

## Mostrare un segnaposto senza inserire testo {#segnaposto}
sintassi: PlaceholderText="Scrivi un nome"
cosa: Fornisce un suggerimento quando il campo non contiene ancora dati.
cerca: avalonia TextBox watermark placeholder segnaposto suggerimento campo vuoto
livello: medio
concetto: gui.campo-testo
prova: esegui

Nel laboratorio Avalonia 12 il testo indicativo è PlaceholderText. Non viene restituito quando si legge Text.

```xml prepara
<TextBox x:Name="Campo" PlaceholderText="Scrivi un nome" />
```

```csharp
Console.WriteLine(Campo.PlaceholderText);
Console.WriteLine(string.IsNullOrEmpty(Campo.Text));
```

```uscita
Scrivi un nome
True
```
