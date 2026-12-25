---
argomento: aspetto
titolo: Stili, tastiera e accessibilità
intro: Rendi riconoscibili i comandi e distingui contenuto, aspetto e comportamento.
---

## Dare un nome a un pulsante con icona {#accessibile}
sintassi: AutomationProperties.Name
cosa: Assegna un nome descrittivo al comando che mostra solo il segno più.
cerca: wpf accessibilità AutomationProperties lettore schermo pulsante nome
livello: medio
concetto: gui.pulsante
prova: esegui

Il nome accessibile descrive l’azione. Controlla poi con il lettore di schermo che il comando abbia anche il ruolo corretto.

```xml prepara
<Button x:Name="Aggiungi" Content="+" AutomationProperties.Name="Aggiungi contatto" />
```

```csharp
Console.WriteLine(System.Windows.Automation.AutomationProperties.GetName(Aggiungi));
```

```uscita
Aggiungi contatto
```

## Impostare il pulsante predefinito {#predefinito}
sintassi: IsDefault="True"
cosa: Indica il comando da attivare con Invio quando il controllo attivo non consuma il tasto.
cerca: wpf pulsante conferma invio enter tastiera default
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
cerca: wpf TextBox readonly sola lettura impedire scrittura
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
sintassi: ToolTip="Apri la rubrica"
cosa: Mostra un chiarimento quando il puntatore si ferma sul comando.
cerca: wpf ToolTip aiuto suggerimento descrizione puntatore mouse
livello: medio
concetto: gui.pulsante
prova: esegui

La prova legge il messaggio assegnato. Mantieni sul pulsante un’etichetta significativa per chi usa tastiera o schermo tattile.

```xml prepara
<Button x:Name="Apri" Content="Rubrica" ToolTip="Apri la rubrica" />
```

```csharp
Console.WriteLine(ToolTipService.GetToolTip(Apri));
```

```uscita
Apri la rubrica
```

## Nascondere un controllo e liberare spazio {#visibilita}
sintassi: Visibility = Visibility.Collapsed
cosa: Nasconde il messaggio di errore quando il campo torna valido.
cerca: wpf visibilità nascondere controllo spazio collassare
livello: medio
concetto: gui.validazione-campo
prova: esegui

Con Visibility.Hidden il posto rimane riservato. In questa prova Collapsed consente invece al pannello di ridisporre i figli.

```xml prepara
<StackPanel>
  <TextBlock x:Name="Errore" Text="Campo obbligatorio" />
  <TextBox Text="Ada" />
</StackPanel>
```

```csharp
Errore.Visibility = Visibility.Collapsed;
Console.WriteLine(Errore.Visibility);
```

```uscita
Collapsed
```

## Riutilizzare una dimensione dalla vista {#risorsa}
sintassi: {StaticResource DimensioneTitolo}
cosa: Definisce un numero in un dizionario di risorse e lo usa per impostare la dimensione del titolo.
cerca: wpf StaticResource risorse dizionario font dimensione testo
livello: medio
concetto: gui.stile
prova: esegui

WPF risolve il tipo Double dal namespace CLR di System. La risorsa deve essere dichiarata prima del suo utilizzo.

```xml prepara
<StackPanel xmlns:sys="clr-namespace:System;assembly=mscorlib">
  <StackPanel.Resources>
    <sys:Double x:Key="DimensioneTitolo">22</sys:Double>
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
sintassi: Style TargetType="Button"
cosa: Definisce una dimensione minima per l’azione principale senza ripetere il valore su ogni controllo.
cerca: wpf stili pulsante stile pulsanti selettore larghezza minima
livello: medio
concetto: gui.stile
prova: esegui

La risorsa è nominata e viene richiesta esplicitamente dal pulsante. Se togli il riferimento allo stile, la larghezza minima torna a quella predefinita.

```xml prepara
<StackPanel>
  <StackPanel.Resources>
    <Style x:Key="Primario" TargetType="Button">
      <Setter Property="MinWidth" Value="140" />
    </Style>
  </StackPanel.Resources>
  <Button x:Name="Salva" Style="{StaticResource Primario}" Content="Salva" />
</StackPanel>
```

```csharp
Console.WriteLine(Salva.MinWidth);
```

```uscita
140
```

## Mostrare un aiuto sul campo vuoto {#segnaposto}
sintassi: Campo.TextChanged += gestore
cosa: Fornisce un suggerimento quando il campo non contiene ancora dati.
cerca: wpf TextBox watermark placeholder segnaposto suggerimento campo vuoto
livello: medio
concetto: gui.campo-testo
prova: esegui

Il testo di aiuto si trova sotto la casella, separato dal valore. La prova inserisce un nome e poi lo rimuove per controllare i due stati.

```xml prepara
<StackPanel>
  <TextBox x:Name="Campo" />
  <TextBlock x:Name="Aiuto" Text="Scrivi un nome" />
</StackPanel>
```

```csharp
Campo.TextChanged += (_, _) =>
{
    Aiuto.Visibility = string.IsNullOrWhiteSpace(Campo.Text)
        ? Visibility.Visible : Visibility.Collapsed;
    Console.WriteLine(Aiuto.Visibility);
};
```

```uscita
Collapsed
Visible
```
